"""Libro DCA: API mínima sobre SQLite para registrar compras de Bitcoin."""
from __future__ import annotations

import csv
import gzip
import hashlib
import hmac
import io
import json
import math
import mimetypes
import os
import re
import secrets
import shutil
import sqlite3
import threading
import time
import unicodedata
import urllib.error
import urllib.request
import zipfile
from collections import deque
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from datetime import UTC, date, datetime, timedelta
from functools import lru_cache
from typing import Any

from flask import Flask, Response, g, jsonify, redirect, request
from werkzeug.middleware.proxy_fix import ProxyFix

import auth
import push
import recorte
import ritmo
import salud

DB_PATH = os.environ.get("DB_PATH", "/data/libro.db")
PRICE_TTL = int(os.environ.get("PRICE_TTL", "30"))               # segundos entre consultas al exchange
PRICE_MAX_STALE = int(os.environ.get("PRICE_MAX_STALE", "900"))  # cuánto se sirve un precio viejo si falla la red
HIST_MAX_DIAS = 3660        # el histórico se pide como mucho 10 años atrás
HIST_BLOQUEO_S = 180        # caducidad del candado de descarga (por si un proceso muere a medias)
HIST_ESPERA_FALLO_S = 600   # tras un fallo de los exchanges, nadie reintenta en este tiempo

# Algunas imágenes base no traen el tipo de .woff2 y lo servirían como octet-stream.
mimetypes.add_type("font/woff2", ".woff2")
mimetypes.add_type("application/manifest+json", ".webmanifest")

# (656) Los mapas salen de una sola lista, la que ve la persona: `static/mapa.js: MAPAS`. **Quien no elige ve el primero**; `MUNDO=` en el entorno pone otro sin
# tocar nada. Lo que un mapa retrata distinto va en `static/<mapa>/` con el mismo nombre; lo que no esté ahí es igual en todos.
def mapas_de(lista: str) -> tuple[tuple[str, ...], tuple[str, ...]]:
    """Todos los mapas de la lista y los que se pueden escoger: el que lleva `obra: true` aún se está haciendo y se ve solo con `?mundo=`."""
    filas = re.findall(r"^  \{ id: '([a-z]+)', nombre: '[^']+'(.*)$", lista, re.M)
    return tuple(m for m, _ in filas), tuple(m for m, resto in filas if "obra: true" not in resto)


with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "static", "mapa.js"), encoding="utf-8") as _lista:
    MAPAS, LISTOS = mapas_de(_lista.read())
COOKIE_MAPA = "__Host-mapa"  # (656) lo que eligió este aparato: solo el nombre de un mapa. No da ningún permiso
MUNDO = os.environ.get("MUNDO") or LISTOS[0]
if MUNDO not in MAPAS:
    print(f"aviso: no hay un mapa «{MUNDO}»; se ve «{LISTOS[0]}»", flush=True)
    MUNDO = LISTOS[0]


class Libro(Flask):
    def send_static_file(self, filename: str) -> Response:
        """Una foto se busca primero en la carpeta de su mapa."""
        suya = f"{mapa_pedido()}/{filename}"
        propia = "/" not in filename and filename.endswith((".webp", ".jpg", ".png")) and os.path.isfile(os.path.join(str(self.static_folder), suya))
        return super().send_static_file(suya if propia else filename)


app = Libro(__name__, static_folder="static", static_url_path="")
app.config["MAX_CONTENT_LENGTH"] = 1024 * 1024  # el CSV de importación es lo más grande que llega
# Caddy habla con la app por HTTP local: el esquema real viene en X-Forwarded-Proto.
app.wsgi_app = ProxyFix(app.wsgi_app, x_for=0, x_proto=1, x_host=0)  # type: ignore[method-assign]
COOKIE = "__Host-sesion"
# La IP real solo se cree si Caddy la pone (sobrescribiendo lo que mande el cliente) y así se
# declara; si no, el límite por IP se desactiva en vez de meter a todos en el mismo saco.
CONFIAR_IP = os.environ.get("CONFIAR_X_CLIENTE_IP") == "1"
_scrypt_sem = threading.BoundedSemaphore(2)  # verificaciones simultáneas por proceso
if not CONFIAR_IP:
    print("aviso: CONFIAR_X_CLIENTE_IP no está activo; el límite de intentos por IP queda desactivado", flush=True)

SCHEMA = """
CREATE TABLE IF NOT EXISTS compras (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha  TEXT    NOT NULL CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  monto  REAL    NOT NULL CHECK (monto > 0),
  precio REAL    NOT NULL CHECK (precio > 0),
  creado INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_compras_fecha ON compras (fecha);
CREATE TABLE IF NOT EXISTS precios (
  fecha  TEXT PRIMARY KEY CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  cierre REAL NOT NULL CHECK (cierre > 0)
);
CREATE TABLE IF NOT EXISTS meta (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
-- Caché de la verificación de TXID con el nodo (campamento 60; antes, en un servidor público): una confirmada no cambia, una pendiente se revisa cada minuto.
CREATE TABLE IF NOT EXISTS tx_cache (
  txid   TEXT PRIMARY KEY CHECK (length(txid) = 64),
  estado TEXT NOT NULL CHECK (estado IN ('confirmada', 'pendiente', 'no_encontrada')),
  bloque INTEGER, fee INTEGER, hora INTEGER,
  ts     INTEGER NOT NULL
);
-- Traslados entre el exchange y tu wallet: dónde están los sats. No cambian el saldo total ni el costo promedio.
CREATE TABLE IF NOT EXISTS traslados (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha       TEXT    NOT NULL CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  sats        INTEGER NOT NULL CHECK (sats > 0),
  sentido     TEXT    NOT NULL DEFAULT 'a_wallet' CHECK (sentido IN ('a_wallet', 'a_exchange')),
  txid        TEXT    CHECK (txid IS NULL OR length(txid) = 64),
  nota        TEXT    CHECK (nota IS NULL OR length(nota) <= 120),
  creado      INTEGER NOT NULL,
  anulada_ts  INTEGER,
  anulada_por TEXT
);
"""

MIGRACIONES = (
    ("sats", "ALTER TABLE compras ADD COLUMN sats INTEGER CHECK (sats IS NULL OR sats > 0)"),
    ("anulada_ts", "ALTER TABLE compras ADD COLUMN anulada_ts INTEGER"),
    ("anulada_por", "ALTER TABLE compras ADD COLUMN anulada_por TEXT"),
    ("txid", "ALTER TABLE compras ADD COLUMN txid TEXT CHECK (txid IS NULL OR length(txid) = 64)"),
    ("tipo", "ALTER TABLE compras ADD COLUMN tipo TEXT NOT NULL DEFAULT 'compra' CHECK (tipo IN ('compra', 'venta'))"),
    ("nota", "ALTER TABLE compras ADD COLUMN nota TEXT CHECK (nota IS NULL OR length(nota) <= 120)"),
    # Compra extra (por una caída): se muestra aparte y no cuenta como tu ritmo habitual. Solo compras.
    ("extra", "ALTER TABLE compras ADD COLUMN extra INTEGER NOT NULL DEFAULT 0 CHECK (extra IN (0, 1))"),
)
VIGENTES = "anulada_ts IS NULL"

CSP = (
    "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; "
    "base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
)

COLS = "id, fecha, monto, precio, sats, creado, txid, tipo, nota, extra, etiquetas, destino, wallet_id, revision"
GENESIS = date(2009, 1, 3)
Compra = tuple[str, float, float, int]  # fecha, monto, precio, sats


# ---------------------------------------------------------------- base de datos
def connect() -> sqlite3.Connection:
    # No iniciar un libro vacío si falta la base tras una restauración
    # interrumpida. El primer arranque normal no tiene estas señales.
    if not os.path.exists(DB_PATH) or not os.path.getsize(DB_PATH):
        carpeta, nombre = os.path.split(os.path.abspath(DB_PATH))
        restos = (nombre + ".antes-", f".{nombre}.restaurando-")
        if any(os.path.exists(DB_PATH + s) for s in ("-wal", "-shm", "-journal")) or (
            os.path.isdir(carpeta) and any(f.startswith(restos) for f in os.listdir(carpeta))
        ):
            raise sqlite3.OperationalError("Falta la base y hay restos de una restauración. Revisa el destino antes de arrancar.")
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA synchronous=FULL")  # prioriza no perder datos sobre velocidad
    return conn


# ---- Migraciones versionadas (idea 94): la tabla `esquema` guarda qué versiones de la base ya se aplicaron.
# Cada migración es una función numerada que **debe ser idempotente** (mira si el cambio ya está antes de hacerlo): así una base de
# cualquier edad, con o sin la tabla `esquema`, llega al mismo estado, y una caída a medias se reanuda sin dañar nada. Para cambiar la
# base: añade UNA migración al final con el número siguiente (nunca edites ni reordenes las anteriores) y su prueba en tests/test_api.py.
def _columnas(conn: sqlite3.Connection, tabla: str) -> set[str]:
    return {r["name"] for r in conn.execute(f"PRAGMA table_info({tabla})")}


def _m_tablas_base(conn: sqlite3.Connection) -> None:
    conn.executescript(SCHEMA)
    conn.executescript(auth.SCHEMA)
    conn.executescript(push.SCHEMA)


def _m_columnas_compras(conn: sqlite3.Connection) -> None:
    cols = _columnas(conn, "compras")
    for col, ddl in MIGRACIONES:
        if col not in cols:
            conn.execute(ddl)
    conn.execute("CREATE INDEX IF NOT EXISTS compras_txid ON compras (txid) WHERE txid IS NOT NULL")
    # filas de antes de guardar sats: se estiman con monto y precio
    conn.execute("UPDATE compras SET sats = MAX(1, CAST(ROUND(monto / precio * 100000000) AS INTEGER)) WHERE sats IS NULL")


def _m_pendientes_sus_id(conn: sqlite3.Connection) -> None:
    if "sus_id" not in _columnas(conn, "avisos_pendientes"):
        conn.execute("ALTER TABLE avisos_pendientes ADD COLUMN sus_id INTEGER")


def _m_usuarios_visto(conn: sqlite3.Connection) -> None:
    # «Novedades»: cuándo vio cada persona el resumen por última vez
    if "visto_ts" not in _columnas(conn, "usuarios"):
        conn.execute("ALTER TABLE usuarios ADD COLUMN visto_ts INTEGER")


def _m_usuarios_cambios(conn: sqlite3.Connection) -> None:
    # «Qué hay de nuevo»: las cuentas que ya existen al añadir la columna quedan en '0' (verán el primero); las nuevas, en NULL.
    if "cambios_visto" not in _columnas(conn, "usuarios"):
        conn.execute("ALTER TABLE usuarios ADD COLUMN cambios_visto TEXT")
        conn.execute("UPDATE usuarios SET cambios_visto = '0'")


def _m_compras_etiquetas(conn: sqlite3.Connection) -> None:
    # Etiquetas (idea 56): «cumpleaños», «bono»… guardadas en minúsculas y separadas por coma (un nombre nunca lleva coma).
    if "etiquetas" not in _columnas(conn, "compras"):
        conn.execute("ALTER TABLE compras ADD COLUMN etiquetas TEXT CHECK (etiquetas IS NULL OR length(etiquetas) <= 200)")


def _m_metricas(conn: sqlite3.Connection) -> None:
    # Métricas simples (idea 96): por día y ruta (la regla, no la URL), con tope de 14 días. Cada proceso suma lo suyo.
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS metricas (
      dia      TEXT    NOT NULL,
      ruta     TEXT    NOT NULL,
      n        INTEGER NOT NULL DEFAULT 0,
      errores  INTEGER NOT NULL DEFAULT 0,
      lentas   INTEGER NOT NULL DEFAULT 0,
      ms_total REAL    NOT NULL DEFAULT 0,
      ms_max   REAL    NOT NULL DEFAULT 0,
      PRIMARY KEY (dia, ruta)
    );""")


def _m_errores_js(conn: sqlite3.Connection) -> None:
    # Errores del navegador (idea 74): solo mensaje y pantalla, agrupados (un mismo error repetido suma, no llena la tabla).
    conn.executescript("""
    CREATE TABLE IF NOT EXISTS errores_js (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      primero  INTEGER NOT NULL,
      ultimo   INTEGER NOT NULL,
      pantalla TEXT    NOT NULL,
      mensaje  TEXT    NOT NULL,
      agente   TEXT    NOT NULL,
      usuario  TEXT,
      n        INTEGER NOT NULL DEFAULT 1,
      UNIQUE (pantalla, mensaje, agente)
    );""")


def _m_sesiones_compartida(conn: sqlite3.Connection) -> None:
    # Dispositivo compartido (idea 105): esa sesión se cierra sola (tope de 4 h y 1 h sin usarse).
    if "compartida" not in _columnas(conn, "sesiones"):
        conn.execute("ALTER TABLE sesiones ADD COLUMN compartida INTEGER NOT NULL DEFAULT 0")


def _m_tokens_api(conn: sqlite3.Connection) -> None:
    # Enlaces de solo lectura para hojas de cálculo (idea 159): solo se guarda el SHA-256 del token, nunca el token.
    conn.execute("""CREATE TABLE IF NOT EXISTS tokens_api (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        hash       TEXT    NOT NULL UNIQUE,
        nombre     TEXT    NOT NULL,
        creado     INTEGER NOT NULL,
        ultimo_uso INTEGER,
        revocado   INTEGER
    )""")


def _m_wallets(conn: sqlite3.Connection) -> None:
    # Varias wallets (idea 156): la principal («Mi wallet») es `traslados.wallet_id IS NULL`; las demás viven en `wallets`.
    conn.execute("""CREATE TABLE IF NOT EXISTS wallets (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        nombre    TEXT    NOT NULL CHECK (length(nombre) BETWEEN 1 AND 24),
        creado    INTEGER NOT NULL,
        archivada INTEGER
    )""")
    if "wallet_id" not in _columnas(conn, "traslados"):
        conn.execute("ALTER TABLE traslados ADD COLUMN wallet_id INTEGER REFERENCES wallets(id)")


def _m_mensajes_bandera(conn: sqlite3.Connection) -> None:
    # Mensaje en la bandera (idea 16): una frase del dueño por campamento (100k, 1M, 10M…), que sale al tocar esa bandera.
    conn.execute("""CREATE TABLE IF NOT EXISTS mensajes_bandera (
        hito        INTEGER PRIMARY KEY,
        texto       TEXT    NOT NULL CHECK (length(texto) BETWEEN 1 AND 160),
        actualizado INTEGER NOT NULL,
        por         TEXT    NOT NULL
    )""")


def _m_capsulas(conn: sqlite3.Connection) -> None:
    # Cápsula sellada (idea 33): una carta que solo se abre en una fecha o al llegar a cierto saldo. Anular conserva la fila.
    conn.execute("""CREATE TABLE IF NOT EXISTS capsulas (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        texto       TEXT    NOT NULL CHECK (length(texto) BETWEEN 1 AND 1000),
        abre_fecha  TEXT,
        abre_sats   INTEGER,
        creado      INTEGER NOT NULL,
        autor       TEXT    NOT NULL,
        abierta_ts  INTEGER,
        anulada_ts  INTEGER,
        CHECK ((abre_fecha IS NULL) <> (abre_sats IS NULL))
    )""")


def _m_piedritas(conn: sqlite3.Connection) -> None:
    # Apacheta (idea 47): una piedrita por persona y compra, que deja un lector. Sin texto: un toque.
    conn.execute("""CREATE TABLE IF NOT EXISTS piedritas (
        compra_id  INTEGER NOT NULL REFERENCES compras(id),
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        creado     INTEGER NOT NULL,
        PRIMARY KEY (compra_id, usuario_id)
    )""")


def _m_usuarios_cumple(conn: sqlite3.Connection) -> None:
    # Farol por cumpleaños (idea 49): mes y día («MM-DD»), opcional; cada persona pone el suyo.
    if "cumple" not in _columnas(conn, "usuarios"):
        conn.execute("ALTER TABLE usuarios ADD COLUMN cumple TEXT")


def _m_firmas(conn: sqlite3.Connection) -> None:
    # Libro de cumbre (campamento 19, idea 18): una firma por persona y campamento ya alcanzado (hasta 80 caracteres, una línea).
    conn.execute("""CREATE TABLE IF NOT EXISTS firmas (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        hito       INTEGER NOT NULL,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        texto      TEXT    NOT NULL CHECK (length(texto) BETWEEN 1 AND 80),
        creado     INTEGER NOT NULL,
        editado    INTEGER,
        UNIQUE (hito, usuario_id)
    )""")


def _m_codigos_tv(conn: sqlite3.Connection) -> None:
    # Entrar en la tele con un código (campamento 21B, idea 43): el admin lo crea en su teléfono para una cuenta lectora y se teclea en la
    # tele. Solo se guarda el SHA-256 del código; caduca a los 5 minutos, sirve una vez y 5 fallos lo anulan (`caduca` pasa a «ahora»).
    conn.execute("""CREATE TABLE IF NOT EXISTS codigos_tv (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        hash       TEXT    NOT NULL,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        creado     INTEGER NOT NULL,
        caduca     INTEGER NOT NULL,
        usado_ts   INTEGER,
        fallos     INTEGER NOT NULL DEFAULT 0,
        creado_por INTEGER REFERENCES usuarios(id)
    )""")


def _m_medidas_aparato(conn: sqlite3.Connection) -> None:
    # «Medir este aparato» (campamento 24, idea 44): cuánto tardó en verse el saldo y cuántos fotogramas por segundo dio al deslizar,
    # en el aparato donde el admin lo midió. Solo números, ajustes de la pantalla y el agente resumido («Safari · iPhone»): ni la cuenta,
    # ni la IP, ni el texto del agente. Se guardan las últimas 50 (el tope lo pone `POST /api/medidas`).
    conn.execute("""CREATE TABLE IF NOT EXISTS medidas_aparato (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        creado      INTEGER NOT NULL,
        agente      TEXT    NOT NULL,
        instalada   INTEGER NOT NULL DEFAULT 0,
        saldo_ms    INTEGER NOT NULL,
        red_ms      INTEGER,
        fps         REAL    NOT NULL,
        fps_escena  REAL,
        fps_peor    REAL    NOT NULL,
        fps_p5      REAL    NOT NULL,
        tirones     INTEGER NOT NULL,
        hz          INTEGER NOT NULL,
        duracion_ms INTEGER NOT NULL,
        recorrido   INTEGER NOT NULL,
        efectos     TEXT    NOT NULL CHECK (efectos IN ('todos', 'esenciales', 'ninguno')),
        ligero      INTEGER NOT NULL DEFAULT 0,
        tema        TEXT    NOT NULL CHECK (tema IN ('claro', 'oscuro')),
        ancho       INTEGER NOT NULL,
        alto        INTEGER NOT NULL,
        dpr         REAL    NOT NULL,
        memoria     REAL,
        nucleos     INTEGER,
        carga       TEXT    NOT NULL DEFAULT 'otra'
    )""")


def _m_hitos_celebrados(conn: sqlite3.Connection) -> None:
    # La fiesta del hito (campamento 59): cada etapa (meta, en sats) que ya tuvo su fiesta, el día de El Salvador en que se anotó la compra
    # que la cruzó y esa compra. Así la fiesta no se repite (si vendes y vuelves a cruzar 1M, no hay otra) y la familia sabe que «hoy hubo
    # fiesta» (el farol del hito hasta la medianoche). No guarda quién la vio ni cuándo se abrió la app: solo el hecho del libro. Anular la
    # compra quita su fila (`DELETE /api/compras`), para que volver a anotarla la celebre.
    conn.execute("""CREATE TABLE IF NOT EXISTS hitos_celebrados (
        meta      INTEGER PRIMARY KEY,
        dia       TEXT    NOT NULL,
        compra_id INTEGER NOT NULL REFERENCES compras(id)
    )""")


def _m_avisos_enviados(conn: sqlite3.Connection) -> None:
    # La bandeja de avisos (campamento 69, idea 66): lo último que se le mandó a cada cuenta por push (la categoría, el mismo texto que
    # sonó en su teléfono y cuándo), para leerlo dentro de la app. Cada cuenta ve solo lo suyo; no guarda si se abrió ni en qué aparato,
    # ni secretos (el texto es el del aviso, que nunca los lleva). Se queda con los últimos `push.MAX_BANDEJA` por cuenta.
    conn.execute("""CREATE TABLE IF NOT EXISTS avisos_enviados (
        id         INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        categoria  TEXT    NOT NULL,
        texto      TEXT    NOT NULL,
        ts         INTEGER NOT NULL
    )""")
    conn.execute("CREATE INDEX IF NOT EXISTS avisos_enviados_usuario ON avisos_enviados (usuario_id, id)")


def _m_compras_destino(conn: sqlite3.Connection) -> None:
    # Método de compra (Quantfury o billetera): dónde quedan los sats de una compra. 'exchange' (Quantfury, como siempre: hasta que se
    # traslada) o 'billetera' (cuentan en «Mi wallet» desde el día de la compra, sin traslado aparte). Las filas de antes quedan en
    # 'exchange'. Que solo una compra pueda ir a la billetera lo dice el código (`parse_destino`), como `extra`.
    if "destino" not in _columnas(conn, "compras"):
        conn.execute("ALTER TABLE compras ADD COLUMN destino TEXT NOT NULL DEFAULT 'exchange' CHECK (destino IN ('exchange', 'billetera'))")


def _m_compras_wallet(conn: sqlite3.Connection) -> None:
    # Compras y ventas con su wallet (encargo del dueño, 8 dic 2026): `destino` dice dónde están los sats de un movimiento, en una compra
    # dónde quedaron y en una venta o gasto de dónde salieron: 'exchange' (Quantfury) o 'billetera' con `wallet_id` (NULL = «Mi wallet»,
    # la principal; un id, una de `wallets`). Lo de antes no cambia de significado: una compra 'billetera' sigue en «Mi wallet» (NULL) y
    # una venta sigue saliendo de Quantfury ('exchange'). Una fila en el exchange no lleva wallet (CHECK). Idempotente.
    if "wallet_id" not in _columnas(conn, "compras"):
        conn.execute("ALTER TABLE compras ADD COLUMN wallet_id INTEGER REFERENCES wallets(id) CHECK (wallet_id IS NULL OR destino = 'billetera')")


TRASLADOS_22 = """CREATE TABLE {nombre} (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha             TEXT    NOT NULL CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'),
  sats              INTEGER NOT NULL CHECK (sats > 0),
  sentido           TEXT    NOT NULL DEFAULT 'a_wallet' CHECK (sentido IN ('a_wallet', 'a_exchange', 'entre_wallets')),
  txid              TEXT    CHECK (txid IS NULL OR length(txid) = 64),
  nota              TEXT    CHECK (nota IS NULL OR length(nota) <= 120),
  creado            INTEGER NOT NULL,
  anulada_ts        INTEGER,
  anulada_por       TEXT,
  wallet_id         INTEGER REFERENCES wallets(id),
  wallet_destino_id INTEGER REFERENCES wallets(id),
  comision          INTEGER CHECK (comision IS NULL OR comision > 0),
  comision_id       INTEGER REFERENCES compras(id),
  CHECK (sentido = 'entre_wallets' OR (wallet_destino_id IS NULL AND comision IS NULL)),
  CHECK (sentido != 'entre_wallets' OR COALESCE(wallet_id, 0) != COALESCE(wallet_destino_id, 0)),
  CHECK ((comision IS NULL) = (comision_id IS NULL))
)"""


def _m_traslados_entre_wallets(conn: sqlite3.Connection) -> None:
    # Traslados entre wallets (encargo del dueño, 5 dic 2026): un tercer sentido, 'entre_wallets', de `wallet_id` (el origen) a
    # `wallet_destino_id` (NULL = «Mi wallet» en los dos), con su comisión de red opcional (`comision`, en sats, sale del origen) y el
    # gasto que la descuenta del saldo (`comision_id`, una venta de `compras`). El CHECK de `sentido` no admitía un valor nuevo, así que
    # la tabla se rehace: en UNA transacción (BEGIN IMMEDIATE aquí y el COMMIT de `migrar` junto con su fila de `esquema`), con los mismos
    # ids, las filas anuladas y el contador de AUTOINCREMENT; idempotente (mira si el CHECK nuevo ya está) y reanudable (una tabla
    # temporal que quedara de un intento a medias se borra antes). Lo ya anotado no cambia. Volver a un código anterior contaría mal
    # una fila 'entre_wallets' (como un retiro al exchange): no se vuelve atrás sin anular antes esas filas.
    if not conn.in_transaction:
        conn.execute("BEGIN IMMEDIATE")
    actual = conn.execute("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'traslados'").fetchone()
    if actual and "entre_wallets" in actual["sql"]:
        return
    conn.execute("DROP TABLE IF EXISTS traslados_22")
    conn.execute(TRASLADOS_22.format(nombre="traslados_22"))
    if actual:
        extras = [r["sql"] for r in conn.execute("SELECT sql FROM sqlite_master WHERE tbl_name = 'traslados' AND type IN ('index', 'trigger') AND sql IS NOT NULL")]
        seq = conn.execute("SELECT seq FROM sqlite_sequence WHERE name = 'traslados'").fetchone()
        cols = "id, fecha, sats, sentido, txid, nota, creado, anulada_ts, anulada_por, wallet_id"
        conn.execute(f"INSERT INTO traslados_22 ({cols}) SELECT {cols} FROM traslados")
        conn.execute("DROP TABLE traslados")
        conn.execute("ALTER TABLE traslados_22 RENAME TO traslados")
        for sql in extras:
            conn.execute(sql)
        if seq:
            conn.execute("UPDATE sqlite_sequence SET seq = MAX(seq, ?) WHERE name = 'traslados'", (seq["seq"],))
            if not conn.execute("SELECT 1 FROM sqlite_sequence WHERE name = 'traslados'").fetchone():
                conn.execute("INSERT INTO sqlite_sequence (name, seq) VALUES ('traslados', ?)", (seq["seq"],))
    else:
        conn.execute("ALTER TABLE traslados_22 RENAME TO traslados")


def _m_envios(conn: sqlite3.Connection) -> None:
    # Un recibo por alta con clave. No contiene importes, notas ni una copia de la respuesta.
    conn.execute("""CREATE TABLE IF NOT EXISTS envios (
        usuario_id INTEGER NOT NULL, clave TEXT NOT NULL, huella TEXT NOT NULL, fila_id INTEGER NOT NULL,
        PRIMARY KEY(usuario_id, clave))""")


def _m_consultas_envio(conn: sqlite3.Connection) -> None:
    # 225 · La consulta es independiente del reintento. Al caducar este
    # índice se conserva la protección contra duplicados de la versión 24.
    conn.execute("""CREATE TABLE IF NOT EXISTS consultas_envio (
        usuario_id INTEGER NOT NULL, consulta TEXT NOT NULL, traslado INTEGER NOT NULL CHECK (traslado IN (0, 1)),
        fila_id INTEGER NOT NULL, vence_ts INTEGER NOT NULL, PRIMARY KEY(usuario_id, consulta))""")
    conn.execute("CREATE INDEX IF NOT EXISTS consultas_envio_vence ON consultas_envio(vence_ts)")


def _m_recibos_retiro(conn: sqlite3.Connection) -> None:
    # 226 · Solo relaciona las filas de una misma petición. Los retiros
    # anteriores y los gastos anotados a mano quedan como están.
    conn.execute("""CREATE TABLE IF NOT EXISTS recibos_retiro (
        traslado_id INTEGER PRIMARY KEY REFERENCES traslados(id),
        gasto_id INTEGER NOT NULL UNIQUE REFERENCES compras(id))""")


def _m_pases_valle(conn: sqlite3.Connection) -> None:
    # La dirección de la visita solo contiene una clave aleatoria. La
    # referencia de gestión es otra, independiente de la que recibe la visita.
    conn.execute("""CREATE TABLE IF NOT EXISTS pases_valle (
        usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
        referencia TEXT NOT NULL UNIQUE,
        huella TEXT NOT NULL UNIQUE,
        creado INTEGER NOT NULL,
        caduca INTEGER NOT NULL CHECK (caduca > creado)
    )""")
    # También cubre los cambios de clave y de estado hechos desde usuarios.py.
    # Reactivar una cuenta no resucita el enlace que tenía.
    conn.execute("""CREATE TRIGGER IF NOT EXISTS invalidar_pase_valle
        AFTER UPDATE OF activo, rol, hash ON usuarios
        WHEN NEW.activo = 0 OR NEW.rol <> 'admin' OR NEW.hash <> OLD.hash
        BEGIN
            DELETE FROM pases_valle WHERE usuario_id = OLD.id;
        END""")


def _m_ositos(conn: sqlite3.Connection) -> None:
    # El osito de cada quien (campamento 574): a qué vecino del pueblo escogió cada persona, de qué color se viste y dónde vive. Uno por persona, y un
    # vecino es de una sola. No guarda cuándo lo escogió.
    conn.execute("""CREATE TABLE IF NOT EXISTS ositos (
        usuario_id INTEGER PRIMARY KEY REFERENCES usuarios(id),
        quien      TEXT NOT NULL UNIQUE,
        ropa       TEXT NOT NULL,
        casa       TEXT NOT NULL
    )""")


def _m_revisiones(conn: sqlite3.Connection) -> None:
    if "revision" not in _columnas(conn, "compras"):
        conn.execute("ALTER TABLE compras ADD COLUMN revision INTEGER NOT NULL DEFAULT 0")
    for tabla in ("compras", "traslados"):
        if "reponer_de" not in _columnas(conn, tabla):
            conn.execute(f"ALTER TABLE {tabla} ADD COLUMN reponer_de INTEGER REFERENCES {tabla}(id)")
        conn.execute(f"CREATE UNIQUE INDEX IF NOT EXISTS {tabla}_repuesto ON {tabla}(reponer_de) WHERE reponer_de IS NOT NULL")
    _revisar_hitos(conn)


def _m_nombres_wallet(conn: sqlite3.Connection) -> None:
    # SQLite no pliega el caso de las vocales acentuadas. Los duplicados
    # históricos siguen separados por id: nunca fusionar ni cambiar su saldo.
    if "nombre_clave" not in _columnas(conn, "wallets"):
        conn.execute("ALTER TABLE wallets ADD COLUMN nombre_clave TEXT")
    conn.execute("CREATE UNIQUE INDEX IF NOT EXISTS wallets_nombre_clave ON wallets(nombre_clave) WHERE nombre_clave IS NOT NULL")
    for r in conn.execute("SELECT id, nombre FROM wallets WHERE nombre_clave IS NULL ORDER BY id").fetchall():
        conn.execute("UPDATE OR IGNORE wallets SET nombre_clave = ? WHERE id = ?", (_clave_wallet(r["nombre"]), r["id"]))


def _m_referencias_csv(conn: sqlite3.Connection) -> None:
    # Los identificadores locales de dos libros pueden coincidir. Una referencia
    # aleatoria viaja con la fila y permanece al restaurarla en otro libro.
    for tabla in ("compras", "traslados", "wallets"):
        if "referencia" not in _columnas(conn, tabla):
            conn.execute(f"ALTER TABLE {tabla} ADD COLUMN referencia TEXT")
        conn.execute(f"UPDATE {tabla} SET referencia = lower(hex(randomblob(16))) WHERE referencia IS NULL")
        alcance = "" if tabla == "wallets" else f" WHERE {VIGENTES}"
        conn.execute(f"CREATE UNIQUE INDEX IF NOT EXISTS {tabla}_ref ON {tabla}(referencia){alcance}")
        # También las altas desde herramientas que usan el esquema anterior.
        conn.execute(f"""CREATE TRIGGER IF NOT EXISTS {tabla}_referencia AFTER INSERT ON {tabla}
                         WHEN NEW.referencia IS NULL
                         BEGIN UPDATE {tabla} SET referencia = lower(hex(randomblob(16))) WHERE id = NEW.id; END""")
    if "archivar_pendiente" not in _columnas(conn, "wallets"):
        conn.execute("ALTER TABLE wallets ADD COLUMN archivar_pendiente INTEGER NOT NULL DEFAULT 0")
    if "comision_de" not in _columnas(conn, "compras"):
        conn.execute("ALTER TABLE compras ADD COLUMN comision_de TEXT")
    # Solo enlaces explícitos: ningún gasto se adjudica por su importe.
    conn.execute("UPDATE compras SET comision_de = (SELECT referencia FROM traslados WHERE comision_id = compras.id) "
                 "WHERE comision_de IS NULL AND id IN (SELECT comision_id FROM traslados WHERE comision_id IS NOT NULL)")


def _marcar_comision(conn: sqlite3.Connection, cid: int, tid: int) -> None:
    conn.execute("UPDATE compras SET comision_de = (SELECT referencia FROM traslados WHERE id = ?) WHERE id = ?", (tid, cid))


def _m_turnos_tx(conn: sqlite3.Connection) -> None:
    if "ultimo_turno" not in _columnas(conn, "tx_vigilados"):
        conn.execute("ALTER TABLE tx_vigilados ADD COLUMN ultimo_turno INTEGER")


MIGRACIONES_ESQUEMA: tuple[tuple[int, str, Callable[[sqlite3.Connection], None]], ...] = (
    (1, "tablas base (compras, precios, traslados, cuentas, avisos)", _m_tablas_base),
    (2, "columnas de compras (sats, anulación, txid, tipo, nota, extra) e índice de TXID", _m_columnas_compras),
    (3, "avisos_pendientes.sus_id", _m_pendientes_sus_id),
    (4, "usuarios.visto_ts", _m_usuarios_visto),
    (5, "usuarios.cambios_visto", _m_usuarios_cambios),
    (6, "compras.etiquetas", _m_compras_etiquetas),
    (7, "metricas por día y ruta", _m_metricas),
    (8, "errores_js (errores del navegador)", _m_errores_js),
    (9, "sesiones.compartida", _m_sesiones_compartida),
    (10, "tokens_api (enlaces de solo lectura para hojas de cálculo)", _m_tokens_api),
    (11, "wallets y traslados.wallet_id (varias wallets)", _m_wallets),
    (12, "mensajes_bandera (una frase por campamento)", _m_mensajes_bandera),
    (13, "capsulas (cartas selladas que se abren en una fecha o con un saldo)", _m_capsulas),
    (14, "piedritas (la apacheta: una por persona y compra)", _m_piedritas),
    (15, "usuarios.cumple (farol por cumpleaños)", _m_usuarios_cumple),
    (16, "firmas (el libro de cumbre: una por persona y campamento)", _m_firmas),
    (17, "codigos_tv (entrar en la tele con un código de un solo uso)", _m_codigos_tv),
    (18, "medidas_aparato (medir este aparato: tiempo hasta el saldo y fotogramas al deslizar)", _m_medidas_aparato),
    (19, "hitos_celebrados (la fiesta del hito: una vez por etapa)", _m_hitos_celebrados),
    (20, "avisos_enviados (la bandeja: los últimos avisos de cada cuenta)", _m_avisos_enviados),
    (21, "compras.destino (método de compra: Quantfury o billetera)", _m_compras_destino),
    (22, "traslados entre wallets (sentido entre_wallets, wallet_destino_id y su comisión)", _m_traslados_entre_wallets),
    (23, "compras.wallet_id (compras y ventas con su wallet)", _m_compras_wallet),
    (24, "envios (recuperar una anotación tras una desconexión)", _m_envios),
    (25, "consultas_envio (confirmación de un alta sin repetirla)", _m_consultas_envio),
    (26, "recibos_retiro (retiro y gasto en una transacción)", _m_recibos_retiro),
    (27, "pases_valle (invitaciones temporales al paisaje)", _m_pases_valle),
    (28, "ositos (el vecino del pueblo que escogió cada persona)", _m_ositos),
    (29, "revisiones y origen único de cada reposición", _m_revisiones),
    (30, "nombre normalizado de la wallet", _m_nombres_wallet),
    (31, "referencias de movimientos y wallets para la copia CSV", _m_referencias_csv),
    (32, "turnos de revisión de transacciones", _m_turnos_tx),
)
VERSION_ESQUEMA = MIGRACIONES_ESQUEMA[-1][0]


def version_esquema(conn: sqlite3.Connection) -> int:
    """La versión más alta aplicada a esta base (0 si aún no tiene la tabla `esquema`)."""
    try:
        return int(conn.execute("SELECT COALESCE(MAX(version), 0) FROM esquema").fetchone()[0])
    except sqlite3.OperationalError:
        return 0


def migrar(conn: sqlite3.Connection) -> list[int]:
    """Aplica las migraciones que falten, en orden, y devuelve los números aplicados."""
    conn.execute("CREATE TABLE IF NOT EXISTS esquema (version INTEGER PRIMARY KEY, nombre TEXT NOT NULL, aplicada INTEGER NOT NULL)")
    hechas = {r["version"] for r in conn.execute("SELECT version FROM esquema")}
    if hechas and max(hechas) > VERSION_ESQUEMA:  # una base más nueva que este código (p. ej. tras volver a una versión anterior)
        print(f"esquema: la base está en la versión {max(hechas)} y este código conoce hasta la {VERSION_ESQUEMA}; sigue funcionando "
              "porque las migraciones solo añaden", flush=True)
    aplicadas = []
    for numero, nombre, fn in MIGRACIONES_ESQUEMA:
        if numero in hechas:
            continue
        fn(conn)
        conn.execute("INSERT INTO esquema (version, nombre, aplicada) VALUES (?, ?, ?)", (numero, nombre, int(time.time())))
        conn.commit()
        aplicadas.append(numero)
        print(f"esquema: aplicada la migración {numero} ({nombre})", flush=True)
    return aplicadas


def init_db() -> None:
    carpeta = os.path.dirname(DB_PATH) or "."
    os.makedirs(carpeta, exist_ok=True)
    # En el contenedor arrancan dos workers y también puede arrancar avisos.
    # Serializar desde ANTES de activar WAL hasta la última migración, que puede
    # hacer sus propios commits. Cerrar el descriptor (o morir) suelta el cerrojo.
    # Se usa el directorio local, sin interferir con los bloqueos del propio SQLite.
    directorio = os.open(carpeta, os.O_RDONLY) if os.name == "posix" else None
    try:
        if directorio is not None:
            import fcntl
            fcntl.flock(directorio, fcntl.LOCK_EX)
        conn = connect()
        try:
            migrar(conn)
        finally:
            conn.close()
    finally:
        if directorio is not None:
            os.close(directorio)
    try:
        push.asegurar_clave()
    except Exception as e:  # noqa: BLE001 — sin la librería o sin permisos, la app sigue; solo no hay avisos
        print(f"push: sin clave VAPID, los avisos no estarán disponibles ({type(e).__name__}: {e})", flush=True)


def db() -> sqlite3.Connection:
    if "db" not in g:
        g.db = connect()
    return g.db


@app.teardown_appcontext
def _close_db(_exc: BaseException | None) -> None:
    conn = g.pop("db", None)
    if conn is not None:
        conn.close()


def fila(row: sqlite3.Row) -> dict[str, Any]:
    return {**{k: row[k] for k in ("id", "fecha", "monto", "precio", "sats", "creado", "txid", "tipo", "nota", "revision")}, "extra": bool(row["extra"]),
            "etiquetas": [e for e in (row["etiquetas"] or "").split(",") if e], "destino": row["destino"] or "exchange",
            "wallet_id": row["wallet_id"] if row["destino"] == "billetera" else None}


def insertar(conn: sqlite3.Connection, c: Compra, txid: str | None = None, tipo: str = "compra", nota: str | None = None,
             extra: int = 0, etiquetas: str | None = None, destino: str = "exchange", wallet_id: int | None = None) -> int:
    fecha, monto, precio, sats = c
    cur = conn.execute(
        "INSERT INTO compras (fecha, monto, precio, sats, creado, txid, tipo, nota, extra, etiquetas, destino, wallet_id) "
        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (fecha, monto, precio, sats, int(time.time() * 1000), txid, tipo, nota, extra, etiquetas, destino, wallet_id if destino == "billetera" else None),
    )
    return int(cur.lastrowid or 0)


# Un movimiento es una compra (suma sats) o una venta o gasto (resta sats). Mismo orden que el frontend:
# por fecha y, dentro del mismo día, las compras antes que las ventas.
Mov = tuple[str, int, str, int]  # fecha, id, tipo, sats


def movimientos(conn: sqlite3.Connection) -> list[Mov]:
    return [(r["fecha"], r["id"], r["tipo"], r["sats"]) for r in
            conn.execute(f"SELECT fecha, id, tipo, sats FROM compras WHERE {VIGENTES}")]


def saldo_negativo(movs: list[Mov]) -> str | None:
    """Fecha del primer movimiento que deja el saldo en negativo, o None si todo cuadra."""
    saldo = 0
    for fecha, _id, tipo, sats in sorted(movs, key=lambda m: (m[0], m[2] == "venta", m[1])):
        saldo += -sats if tipo == "venta" else sats
        if saldo < 0:
            return fecha
    return None


# ------------------------------------------------------------------ traslados
# Un traslado mueve sats entre el exchange y tu wallet, o de una wallet a otra (`entre_wallets`, campamento 70). `sats` es lo que
# LLEGÓ a destino: si pagaste comisión de red, en un traslado con el exchange se anota aparte como un gasto (lo hace la hoja); en uno
# entre wallets va en el traslado (`comision`: sale de la wallet de origen) y su gasto lo crea el servidor en la misma transacción.
# Dónde están los sats = lo trasladado a tus wallets (neto) frente al saldo total.
Tras = tuple[str, int, str, int, int]  # fecha, id, sentido, sats, wallet (0 = «Mi wallet», la principal)
# Un traslado entre wallets cuenta como dos piernas con el mismo id: «sale» del origen (llegaron + comisión) y «llega» al destino.
# «llega» suma a su wallet como «a_wallet», pero no se compara con el total (no saca nada del exchange).
SUMAN = ("a_wallet", "llega")
SENTIDOS = ("a_wallet", "a_exchange", "entre_wallets")


def parse_sentido(v: Any) -> str:
    if v is None or v == "":
        return "a_wallet"
    if v not in SENTIDOS:
        raise ValueError("Sentido inválido: a_wallet, a_exchange o entre_wallets.")
    return str(v)


def parse_comision(v: Any) -> int | None:
    """La comisión de red de un traslado entre wallets, en sats: vacía o 0 = sin comisión."""
    if v is None or v == "" or v == 0:
        return None
    try:
        return parse_sats(v)
    except ValueError:
        raise ValueError("Comisión inválida. Usa un número entero de sats.") from None


def parse_fecha(v: Any) -> str:
    if not isinstance(v, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", v):
        raise ValueError("Fecha inválida.")
    try:
        d = date.fromisoformat(v)
    except ValueError:
        raise ValueError("Fecha inválida.") from None
    if d > ritmo.hoy_sv():  # el mismo día del libro que hoyISO en la hoja
        raise ValueError("La fecha no puede ser futura.")
    if d < GENESIS:
        raise ValueError("La fecha es anterior a bitcoin.")
    return v


def parse_sats(v: Any) -> int:
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    if isinstance(v, bool) or not isinstance(v, int) or not 0 < v < 10**13:
        raise ValueError("Sats inválidos. Usa un número entero positivo.")
    return v


TRAS_CAMPOS = ("id", "fecha", "sats", "sentido", "txid", "nota", "creado", "wallet_id", "wallet_destino_id", "comision", "comision_id")
TRAS_COLS = ", ".join(TRAS_CAMPOS)
PRINCIPAL = "Mi wallet"  # el nombre de la wallet de siempre (la que no tiene fila en `wallets`)
MAX_WALLETS = 5  # además de la principal


def fila_traslado(row: sqlite3.Row) -> dict[str, Any]:
    return {k: row[k] for k in TRAS_CAMPOS}


def piernas(fecha: str, tid: int, sentido: str, sats: int, wid: int | None, destino: int | None = None, comision: int | None = None) -> list[Tras]:
    """Cómo cuenta un traslado en las cuentas de ubicación: uno con el exchange es una sola pierna; uno entre wallets, dos."""
    if sentido == "entre_wallets":
        return [(fecha, tid, "sale", sats + (comision or 0), wid or 0), (fecha, tid, "llega", sats, destino or 0)]
    return [(fecha, tid, sentido, sats, wid or 0)]


def traslados_vigentes(conn: sqlite3.Connection) -> list[Tras]:
    """Los traslados vigentes y, además, una pierna **virtual** por cada compra o venta vigente con destino billetera (método de compra):
    una compra suma a su wallet («a_wallet») y una venta o gasto resta de la suya («venta»), en su fecha y con sus sats, con id negativo
    (−id del movimiento: nunca choca con un traslado). Así todas las cuentas de ubicación los ven igual que `lib.trasladosEfectivos`.
    El orden dentro de un día lo da `orden_tras`."""
    reales = [p for r in conn.execute("SELECT fecha, id, sentido, sats, wallet_id, wallet_destino_id, comision FROM traslados WHERE anulada_ts IS NULL")
              for p in piernas(r["fecha"], r["id"], r["sentido"], r["sats"], r["wallet_id"], r["wallet_destino_id"], r["comision"])]
    return reales + compras_a_billetera(conn)


def compras_a_billetera(conn: sqlite3.Connection) -> list[Tras]:
    """La pierna virtual de cada compra que quedó en una wallet («a_wallet») y de cada venta o gasto que salió de una («venta»): ver
    `traslados_vigentes`. Una venta desde una wallet baja esa wallet y el saldo a la vez, así que el exchange no cambia."""
    return [(r["fecha"], -r["id"], "venta" if r["tipo"] == "venta" else "a_wallet", r["sats"], r["wallet_id"] or 0) for r in
            conn.execute(f"SELECT id, fecha, sats, tipo, wallet_id FROM compras WHERE {VIGENTES} AND destino = 'billetera'")]


def orden_tras(t: Tras) -> tuple[str, int, int]:
    """El orden de las piernas dentro de un día (igual en `lib.movimientosDeWallet`): primero las compras a una wallet, después los
    traslados anotados por id y al final las ventas desde una wallet (lo que entra ese día, antes de lo que sale)."""
    fecha, tid, sentido, _s, _w = t
    return fecha, 2 if sentido == "venta" else 0 if tid < 0 else 1, abs(tid)


def saldos_wallets(tras: list[Tras]) -> dict[int, int]:
    """Cuánto hay hoy en cada wallet (0 = la principal), solo las que tienen o tuvieron traslados."""
    out: dict[int, int] = {}
    for _f, _i, sentido, sats, w in tras:
        out[w] = out.get(w, 0) + (sats if sentido in SUMAN else -sats)
    return out


def nombres_wallets(conn: sqlite3.Connection) -> dict[int, str]:
    return {0: PRINCIPAL, **{r["id"]: r["nombre"] for r in conn.execute("SELECT id, nombre FROM wallets")}}


def _clave_wallet(nombre: str) -> str:
    return unicodedata.normalize("NFC", " ".join(nombre.split())).casefold()


def parse_nombre_wallet(v: Any) -> str:
    if not isinstance(v, str):
        raise ValueError("Ponle un nombre a la wallet.")
    nombre = unicodedata.normalize("NFC", " ".join(v.split()))
    if not 1 <= len(nombre) <= 24:
        raise ValueError("El nombre de la wallet debe tener de 1 a 24 caracteres.")
    if not re.fullmatch(r"[\w .\-]+", nombre):
        raise ValueError("El nombre solo puede llevar letras, números, espacios, puntos y guiones.")
    return nombre


class WalletNoDisponible(ValueError):
    """La wallet elegida ya no está en la lista de opciones activas."""


def parse_wallet_id(conn: sqlite3.Connection, v: Any) -> int | None:
    """None = la principal. Un id debe ser de una wallet que existe y no está archivada."""
    if v is None or v == "" or v == 0:
        return None
    if isinstance(v, bool) or not isinstance(v, int):
        raise ValueError("Wallet inválida.")
    f = conn.execute("SELECT archivada FROM wallets WHERE id = ?", (v,)).fetchone()
    if not f:
        raise WalletNoDisponible("Esa wallet no existe.")
    if f["archivada"]:
        raise WalletNoDisponible("Esa wallet está archivada. Elige otra.")
    return v


def wallet_por_nombre(conn: sqlite3.Connection, nombre: str) -> sqlite3.Row | None:
    clave = _clave_wallet(nombre)
    # Comprobar también las filas de versiones anteriores sin clave.
    return next((r for r in conn.execute("SELECT id, nombre, archivada FROM wallets WHERE nombre_clave = ? OR nombre_clave IS NULL ORDER BY id",
                                        (clave,)) if _clave_wallet(r["nombre"]) == clave), None)


def sats_en_exchange(conn: sqlite3.Connection) -> int:
    """Sats que hoy están en el exchange: el saldo total menos lo que hay en la wallet (recortado a [0, saldo]), igual que `lib.ubicacionSats`."""
    saldo = sum(-s if tipo == "venta" else s for _f, _i, tipo, s in movimientos(conn))
    wallet = sum(max(0, v) for v in saldos_wallets(traslados_vigentes(conn)).values())
    return max(0, saldo - max(0, min(saldo, wallet)))


def _cambios_exchange(conn: sqlite3.Connection) -> dict[str, tuple[int, int]]:
    """Compras y ventas del exchange, por día. Las ventas de wallet y las comisiones entre wallets
    salen de su origen al recorrer las piernas, nunca del exchange. Un gasto de retiro sí sale de él."""
    cambios: dict[str, tuple[int, int]] = {}
    for r in conn.execute(f"SELECT c.fecha, c.tipo, c.sats FROM compras c WHERE c.{VIGENTES} AND c.destino = 'exchange' "
                          "AND c.id NOT IN (SELECT comision_id FROM traslados WHERE anulada_ts IS NULL AND comision_id IS NOT NULL)"):
        compras, ventas = cambios.get(r["fecha"], (0, 0))
        if r["tipo"] == "venta":
            ventas += r["sats"]
        else:
            compras += r["sats"]
        cambios[r["fecha"]] = compras, ventas
    return cambios


def _saldo_archivado(conn: sqlite3.Connection, antes: list[Tras], despues: list[Tras]) -> str | None:
    """Una corrección o anulación no puede mover fondos a una wallet que ya no se puede elegir."""
    previos, nuevos = saldos_wallets(antes), saldos_wallets(despues)
    for r in conn.execute("SELECT id, nombre FROM wallets WHERE archivada IS NOT NULL ORDER BY id"):
        saldo = nuevos.get(r["id"], 0)
        if saldo and saldo != previos.get(r["id"], 0):
            return f"«{r['nombre']}» quedaría con saldo y está archivada. Reactívala antes de hacer este cambio."
    return None


def falla_traslados(conn: sqlite3.Connection, tras: list[Tras]) -> str | None:
    """Mensaje de error si los traslados no cuadran: ninguna wallet puede quedar en negativo y entre todas no pueden tener más sats
    de los que posees en total ese día. None si todo cuadra."""
    fallas = fallas_traslados(conn, tras, todas=False)
    return fallas[0] if fallas else None


def fallas_traslados(conn: sqlite3.Connection, tras: list[Tras], todas: bool = True) -> list[str]:
    """Lo que no cuadra, por orden de fecha: la primera vez que cada wallet baja de cero y la primera vez que entre todas pasan del total
    (con `todas=False`, solo la primera de todas). Así un cambio se puede medir aparte de lo que ya no cuadraba (`_falla_con_cambio`)."""
    cambios = _cambios_exchange(conn)
    dias: dict[str, list[Tras]] = {}
    for t in sorted(tras, key=orden_tras):
        dias.setdefault(t[0], []).append(t)
    exchange = 0
    nombres = nombres_wallets(conn)
    saldos: dict[int, int] = {}
    fallas: dict[int | str, str] = {}
    for fecha in sorted(cambios.keys() | dias.keys()):
        # (892) Como en las wallets, primero las compras, luego los traslados en orden y al cierre las ventas.
        # Una devolución puede pagar la comisión de un segundo retiro sin restársela al primero.
        compras, ventas = cambios.get(fecha, (0, 0))
        exchange += compras
        retiro = False
        for _, tid, sentido, sats, w in dias.get(fecha, []):
            habia = saldos.get(w, 0)
            saldos[w] = habia + (sats if sentido in SUMAN else -sats)
            if tid >= 0 and sentido == "a_exchange":
                exchange += sats
            elif tid >= 0 and sentido == "a_wallet":
                retiro = True
                exchange -= sats
            if saldos[w] < 0 and w not in fallas:
                cuanto = f": había {habia:,}" if habia > 0 else ": no había nada"
                if w == 0:  # «tu wallet» si es la única; con otras, por su nombre (también al salir de ella hacia otra wallet)
                    fallas[w] = (f"No tienes tantos sats en tu wallet (el {fecha}{cuanto})." if len(nombres) == 1
                                 else f"No tienes tantos sats en «{PRINCIPAL}» (el {fecha}{cuanto}).")
                else:
                    fallas[w] = f"No tienes tantos sats en «{nombres.get(w, 'la wallet')}» (el {fecha}{cuanto})."
            elif sentido == "a_wallet" and tid >= 0 and exchange < 0:
                # Tampoco se puede adelantar una devolución que aún no se hizo.
                fallas.setdefault("total", f"No tienes tantos sats en total (el {fecha}).")
            if fallas and not todas:
                return list(fallas.values())
        exchange -= ventas
        if retiro and exchange < 0:
            fallas.setdefault("total", f"No tienes tantos sats en total (el {fecha}).")
            if not todas:
                break
    return list(fallas.values())


def _error_saldo(fecha: str) -> str:
    return f"No alcanzan los sats: el {fecha} el saldo quedaría negativo."


def _rechazo_saldo(mensaje: str, *, estado: int = 400) -> tuple[Response, int]:
    """La hoja puede tener saldos anteriores a una operación en otro equipo."""
    return jsonify(error=mensaje, revisar_saldos=True), estado


NOTA_COMISION_RED = "Comisión de red"  # (70) la nota del gasto que crea un traslado entre wallets con comisión


def txid_en_traslado(conn: sqlite3.Connection, txid: str | None) -> list[int]:
    """Ids de traslados vigentes con ese TXID (se avisa, no se rechaza): la transacción de un retiro es un traslado, no una compra."""
    if not txid:
        return []
    return [r["id"] for r in conn.execute("SELECT id FROM traslados WHERE txid = ? AND anulada_ts IS NULL ORDER BY id", (txid,))]


def txid_en_compra(conn: sqlite3.Connection, txid: str | None) -> list[int]:
    """Ids de compras o ventas vigentes con ese TXID (al anotar un traslado se avisa, no se rechaza)."""
    if not txid:
        return []
    return [r["id"] for r in conn.execute(f"SELECT id FROM compras WHERE txid = ? AND {VIGENTES} ORDER BY id", (txid,))]


def _falla_con_cambio(conn: sqlite3.Connection, aplicar: Callable[[], Any]) -> str | None:
    """¿Dejarían de cuadrar los traslados y las wallets con este cambio? Se mide con el cambio puesto dentro de un SAVEPOINT y se
    deshace. Solo cuenta un fallo que trae el cambio: una base que ya no cuadraba (idea 46) no bloquea lo que no la cambia."""
    previos = traslados_vigentes(conn)
    antes = fallas_traslados(conn, previos)
    conn.execute("SAVEPOINT prueba_edicion")
    try:
        aplicar()
        propuestos = traslados_vigentes(conn)
        despues = fallas_traslados(conn, propuestos)
    finally:
        conn.execute("ROLLBACK TO prueba_edicion")
        conn.execute("RELEASE prueba_edicion")
    if aviso := _saldo_archivado(conn, previos, propuestos):
        return aviso
    nueva = next((f for f in despues if f not in antes), None)
    if nueva or not despues:
        return nueva
    # Una wallet ya descuadrada puede empeorar en fechas posteriores sin
    # cambiar el texto de la primera incidencia. Comparar los dos cierres.
    dias: dict[tuple[str, int], list[int]] = {}
    for lado, serie in enumerate((previos, propuestos)):
        for fecha, _, sentido, sats, w in serie:
            dias.setdefault((fecha, w), [0, 0])[lado] += sats if sentido in SUMAN else -sats
    saldos: dict[int, tuple[int, int]] = {}
    for (fecha, w), (a, b) in sorted(dias.items()):
        previo, nuevo = saldos.get(w, (0, 0))
        saldos[w] = previo + a, nuevo + b
        if nuevo + b < min(0, previo + a):
            nombre = nombres_wallets(conn).get(w, PRINCIPAL)
            return f"En «{nombre}» faltarían {-(nuevo + b):,} sats el {fecha}."
    return None


def _falla_con_edicion(conn: sqlite3.Connection, cid: int, fecha: str | None, sats: int, tipo: str, destino: str,
                       wallet_id: int | None = None) -> str | None:
    """¿Dejarían de cuadrar los traslados y las wallets si el movimiento `cid` cambiara así (o se anulara: destino «anulada»)?"""
    if destino == "anulada":
        return _falla_con_cambio(conn, lambda: conn.execute("UPDATE compras SET anulada_ts = 0 WHERE id = ?", (cid,)))
    return _falla_con_cambio(conn, lambda: conn.execute("UPDATE compras SET fecha = ?, sats = ?, tipo = ?, destino = ?, wallet_id = ? WHERE id = ?",
                                                        (fecha, sats, tipo, destino, wallet_id if destino == "billetera" else None, cid)))


def txid_repetido(conn: sqlite3.Connection, txid: str | None, excepto: int = 0) -> list[int]:
    """Ids de otras compras vigentes con el mismo TXID (se avisa, no se rechaza)."""
    if not txid:
        return []
    return [r["id"] for r in conn.execute(
        f"SELECT id FROM compras WHERE txid = ? AND id != ? AND {VIGENTES} ORDER BY id", (txid, excepto))]


# ------------------------------------------------------------------ validación
def _num(v: Any, nombre: str) -> float:
    # Comparar antes de convertir también descarta enteros JSON que no caben en un float.
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not 0 < v < 1e9:
        raise ValueError(f"{nombre} inválido.")
    valor = round(float(v), 8)
    if not 0 < valor < 1e9:
        raise ValueError(f"{nombre} inválido.")
    return valor


def parse_compra(body: Any) -> Compra:
    """Valida {fecha, monto, sats} o, por compatibilidad, {fecha, monto, precio}."""
    if not isinstance(body, dict):
        raise ValueError("Solicitud inválida.")
    fecha = parse_fecha(body.get("fecha"))
    monto = _num(body.get("monto"), "Monto")
    if body.get("sats") is not None:
        s = parse_sats(body["sats"])
        precio = monto * 1e8 / s
        if not 0 < precio < 1e9:
            raise ValueError("Esos sats no cuadran con el monto.")
        return fecha, monto, precio, s
    precio = _num(body.get("precio"), "Precio")
    return fecha, monto, precio, parse_sats(round(monto / precio * 1e8))


def parse_txid(v: Any) -> str | None:
    """TXID opcional: 64 caracteres hexadecimales. También se acepta pegar un enlace de un explorador
    (mempool.space, blockstream…): se saca el TXID de la dirección. Vacío o None = sin TXID."""
    if v is None:
        return None
    if not isinstance(v, str) or len(v) > 400:
        raise ValueError("TXID inválido.")
    t = v.strip()
    if not t:
        return None
    if re.match(r"https?://", t, re.I):
        m = re.search(r"(?<![0-9a-fA-F])[0-9a-fA-F]{64}(?![0-9a-fA-F])", t)
        if m:
            t = m.group(0)
    t = t.lower()
    if not re.fullmatch(r"[0-9a-f]{64}", t):
        raise ValueError("El TXID debe tener 64 caracteres hexadecimales (0-9 y a-f).")
    return t


def parse_tipo(v: Any) -> str:
    if v is None or v == "":
        return "compra"
    if v not in ("compra", "venta"):
        raise ValueError("Tipo inválido: compra o venta.")
    return str(v)


DESTINOS = ("exchange", "billetera")


def parse_destino(v: Any) -> str:
    """Dónde están los sats de un movimiento: 'exchange' (Quantfury, por defecto) o 'billetera' (una wallet, con `wallet_id`). En una
    compra, dónde quedaron; en una venta o gasto, de dónde salieron. En el CSV también valen «quantfury» y «wallet»."""
    if isinstance(v, str):
        v = v.strip().lower() or None
        if v:
            v = {"quantfury": "exchange", "wallet": "billetera"}.get(v, v)
    if v is None or v == "exchange":
        return "exchange"
    if v == "billetera":
        return "billetera"
    raise ValueError("Destino inválido: exchange (Quantfury) o billetera.")


def parse_wallet_mov(conn: sqlite3.Connection, v: Any, destino: str, conservar: int | None = None) -> int | None:
    """La wallet de una compra o venta en la billetera (None = «Mi wallet»; en el exchange, siempre None). Como `parse_wallet_id`, pero
    al editar se conserva una wallet archivada si ya era la de ese movimiento (`conservar`)."""
    if destino != "billetera":
        return None
    if conservar and v == conservar:
        return conservar
    return parse_wallet_id(conn, v)


def parse_extra(v: Any, tipo: str = "compra") -> int:
    """¿Compra extra (por una caída)? Acepta true/false, 1/0 y, en el CSV, 1/si/sí/true/x. Solo las compras pueden serlo."""
    if isinstance(v, str):
        v = v.strip().lower()
        v = True if v in ("1", "si", "sí", "true", "x") else False if v in ("", "0", "no", "false") else v
    if v is None or v is False or (not isinstance(v, bool) and isinstance(v, (int, float)) and v == 0):
        return 0
    if v is True or (not isinstance(v, bool) and isinstance(v, (int, float)) and v == 1):
        if tipo != "compra":
            raise ValueError("Solo una compra puede ser extra.")
        return 1
    raise ValueError("Extra inválido: sí o no.")


def parse_nota(v: Any) -> str | None:
    """Nota opcional (hasta 120 caracteres, sin saltos de línea ni caracteres de control)."""
    if v is None:
        return None
    if not isinstance(v, str):
        raise ValueError("Nota inválida.")
    t = " ".join("".join(ch for ch in v if ch.isprintable() or ch in "\t\n").split())
    if len(t) > 120:
        raise ValueError("La nota admite hasta 120 caracteres.")
    return t or None


MAX_ETIQUETAS = 5
_RE_ETIQUETA = re.compile(r"[0-9a-záéíóúüñ][0-9a-záéíóúüñ \-]{0,23}")


def parse_etiquetas(v: Any) -> str | None:
    """Etiquetas opcionales (idea 56): una lista o un texto separado por comas o punto y coma. Se guardan en minúsculas, sin `#`,
    sin repetidas, hasta 5 de 1 a 24 caracteres (letras, números, espacios y guion). Devuelve «a,b,c» o None."""
    if v is None or v == "":
        return None
    if isinstance(v, str):
        piezas: list[Any] = re.split(r"[,;]", v)
    elif isinstance(v, list):
        piezas = v
    else:
        raise ValueError("Etiquetas inválidas.")
    salida: list[str] = []
    for p in piezas:
        if not isinstance(p, str):
            raise ValueError("Etiquetas inválidas.")
        t = " ".join(p.replace("#", " ").split()).lower()
        if not t:
            continue
        if not _RE_ETIQUETA.fullmatch(t):
            raise ValueError("Cada etiqueta admite hasta 24 letras, números, espacios o guiones.")
        if t not in salida:
            salida.append(t)
    if len(salida) > MAX_ETIQUETAS:
        raise ValueError(f"Hasta {MAX_ETIQUETAS} etiquetas por movimiento.")
    return ",".join(salida) or None


def _decimal(v: str | None, nombre: str) -> float:
    try:
        return float((v or "").strip())
    except ValueError:
        raise ValueError(f"{nombre} inválido.") from None


def _referencia_csv(v: str | None) -> str | None:
    referencia = (v or "").strip().lower()
    if not referencia:
        return None
    if not re.fullmatch("[a-f0-9]{32}", referencia):
        raise ValueError("referencia inválida")
    return referencia


def _wallet_del_csv(conn: sqlite3.Connection, row: dict[str, str], creadas: list[str], campo: str = "wallet") -> int | None:
    """La referencia distingue dos wallets antiguas homónimas. Sin ella, resolver por nombre solo si es inequívoco."""
    nombre = " ".join((row.get(campo) or "").split())
    referencia = _referencia_csv(row.get(campo + "_ref"))
    estado = (row.get(campo + "_archivada") or "").strip()
    if estado not in ("", "0", "1") or (estado == "1" and not referencia):
        raise ValueError("estado de archivo de wallet inválido")
    archivar = estado == "1"
    if not nombre or _clave_wallet(nombre) == _clave_wallet(PRINCIPAL):
        if referencia:
            raise ValueError("la wallet principal no lleva referencia")
        return None
    nombre = parse_nombre_wallet(nombre)
    if referencia:
        existente = conn.execute("SELECT id, archivada FROM wallets WHERE referencia = ?", (referencia,)).fetchone()
    else:
        opciones = [f for f in conn.execute("SELECT id, nombre, archivada FROM wallets") if _clave_wallet(f["nombre"]) == _clave_wallet(nombre)]
        if len(opciones) > 1:
            raise ValueError(f"hay más de una wallet «{nombre}». Aclara su nombre antes de importar")
        existente = opciones[0] if opciones else None
    if existente:
        if existente["archivada"] is not None and not archivar:
            raise ValueError(f"la wallet «{nombre}» está archivada")
        return int(existente["id"])
    if not archivar and conn.execute("SELECT COUNT(*) FROM wallets WHERE archivada IS NULL AND archivar_pendiente = 0").fetchone()[0] >= MAX_WALLETS:
        raise ValueError(f"ya hay {MAX_WALLETS} wallets además de la principal; no se crea «{nombre}»")
    # Dos referencias distintas nunca comparten un saldo. El nombre nuevo
    # queda visible en el resumen y en la auditoría de la importación.
    base, numero = nombre, 1
    while wallet_por_nombre(conn, nombre) or _clave_wallet(nombre) == _clave_wallet(PRINCIPAL):
        numero += 1
        sufijo = f" {numero}"
        nombre = base[:24-len(sufijo)].rstrip() + sufijo
    creadas.append(nombre)
    cur = conn.execute("INSERT INTO wallets (nombre, nombre_clave, creado, referencia, archivar_pendiente) VALUES (?, ?, ?, ?, ?)",
                       (nombre, _clave_wallet(nombre), int(time.time()), referencia, int(archivar)))
    return int(cur.lastrowid or 0)


def _cerrar_archivos_csv(conn: sqlite3.Connection, antes: list[Tras], creadas: list[str], cambios: bool) -> dict[str, list[str]]:
    # Entre los dos CSV puede haber fondos a la espera de su traslado. Hasta
    # conciliar la salida, la wallet importada sigue a la vista y se puede usar.
    despues = traslados_vigentes(conn)
    if fallo := _saldo_archivado(conn, antes, despues):
        conn.rollback()
        raise ValueError(fallo)
    saldos = saldos_wallets(despues)
    pendientes: list[str] = []
    archivadas: list[str] = []
    for f in conn.execute("SELECT id, nombre FROM wallets WHERE archivar_pendiente = 1 ORDER BY id").fetchall():
        if saldos.get(f["id"]) or not cambios:
            pendientes.append(f["nombre"])
        else:
            conn.execute("UPDATE wallets SET archivada = ?, archivar_pendiente = 0 WHERE id = ?", (int(time.time()), f["id"]))
            archivadas.append(f["nombre"])
    return {k: v for k, v in (("wallets_creadas", creadas), ("wallets_archivadas", archivadas), ("pendientes_archivo", pendientes)) if v}


@contextmanager
def _linea_csv(conn: sqlite3.Connection, n: int, omitidas: list[str], creadas: list[str]) -> Iterator[None]:
    # Nombre y saldo son una sola operación. Omitir una fila no deja ni la
    # primera de dos wallets, ni un alta fantasma en el resumen y la auditoría.
    comienzo = len(creadas)
    conn.execute("SAVEPOINT linea_csv")
    try:
        yield
    except ValueError as e:
        conn.execute("ROLLBACK TO linea_csv")
        del creadas[comienzo:]
        omitidas.append(f"Línea {n}: {e}")
    finally:
        conn.execute("RELEASE linea_csv")


class _CoincidenciasCSV:
    """Con referencias prima la identidad. En CSV antiguos cada coincidencia previa se consume una vez.
    Las líneas idénticas sin identidad dentro del propio CSV conservan la regla anterior de repetición."""

    def __init__(self, conn: sqlite3.Connection, tabla: str):
        self.conn, self.tabla = conn, tabla
        self.limite = conn.execute(f"SELECT COALESCE(MAX(id), 0) FROM {tabla}").fetchone()[0]
        self.usadas: set[int] = set()
        self.vistas: set[tuple[Any, ...]] = set()

    def repetida(self, referencia: str | None, datos: dict[str, Any], *, precio: float | None = None) -> bool:
        if referencia:
            previa = self.conn.execute(f"SELECT * FROM {self.tabla} WHERE referencia = ? AND {VIGENTES}", (referencia,)).fetchone()
            if not previa:
                return False
            if any(previa[k] != v for k, v in datos.items()):
                raise ValueError("la referencia ya existe con otros datos. Revisa el archivo antes de importar")
            return True
        clave = tuple(datos.items())
        if clave in self.vistas:
            return True
        # Solo cuentan las filas que ya estaban en el libro y no se han emparejado.
        # Dos operaciones distintas del propio archivo pueden tener el mismo importe.
        previas = self.conn.execute(f"SELECT * FROM {self.tabla} WHERE fecha = ? AND id <= ? AND {VIGENTES} ORDER BY id",
                                   (datos["fecha"], self.limite))
        campos = ("tipo", "monto", "sats") if self.tabla == "compras" else ("sats", "sentido", "wallet_id", "wallet_destino_id", "comision")
        candidatas = [f for f in previas if f["id"] not in self.usadas and all(
            f[k] == datos[k] or (k == "monto" and abs(f[k] - datos[k]) < 1e-6) or
            (k == "sats" and precio is not None and abs(f["precio"] - precio) < 1e-6 * precio) for k in campos)]
        if not candidatas:
            return False
        # Los CSV de antes podían omitir TXID, nota o etiquetas incluso si
        # ya constaban en el libro. Preferir primero coincidencias completas.
        detalles = datos.keys() - campos - {"fecha"}
        for parcial in (False, True):
            coincidencias = [f for f in candidatas if all(
                f[k] == datos[k] or (parcial and datos[k] is None and k in ("txid", "nota", "etiquetas")) for k in detalles)]
            if not coincidencias:
                continue
            if len({tuple(f[k] for k in datos) for f in coincidencias}) > 1:
                raise ValueError("coincidencia ambigua en un archivo antiguo. Completa el TXID o la nota")
            self.usadas.add(coincidencias[0]["id"])
            self.vistas.add(clave)
            return True
        iguales = "fecha, tipo, monto y sats" if self.tabla == "compras" else "fecha, sats, sentido, wallets y comisión"
        raise ValueError(f"coinciden {iguales} con el libro, pero cambian otros datos. Sin referencia podría duplicarse la operación")

    def registrar(self, referencia: str | None, datos: dict[str, Any]) -> None:
        if not referencia:
            self.vistas.add(tuple(datos.items()))


def importar_csv(conn: sqlite3.Connection, texto: str, usuario: str = "cli", ip: str | None = None) -> dict[str, Any]:
    """Las compras y gastos entran primero. La ubicación por wallet se completa con traslados.csv."""
    lector = csv.DictReader(io.StringIO(texto.lstrip("\ufeff")))
    campos = {c.strip() for c in lector.fieldnames or []}
    if "fecha" not in campos or not campos & {"monto_usd", "monto"}:
        raise ValueError("El CSV necesita las columnas fecha y monto_usd.")
    conn.execute("BEGIN IMMEDIATE")
    antes = traslados_vigentes(conn)
    coincidencias = _CoincidenciasCSV(conn, "compras")
    repetidas = 0
    omitidas: list[str] = []
    ids: list[int] = []
    creadas: list[str] = []
    for n, row in enumerate(lector, start=2):
        row = {(k or "").strip(): v for k, v in row.items()}
        with _linea_csv(conn, n, omitidas, creadas):
            body: dict[str, Any] = {
                "fecha": (row.get("fecha") or "").strip(),
                "monto": _decimal(row.get("monto_usd") or row.get("monto"), "Monto"),
            }
            if (row.get("sats") or "").strip():
                body["sats"] = _decimal(row["sats"], "Sats")
            else:
                body["precio"] = _decimal(row.get("precio_btc_usd") or row.get("precio"), "Precio")
            c = parse_compra(body)
            txid = parse_txid(row.get("txid"))
            tipo = parse_tipo((row.get("tipo") or "").strip().lower() or None)
            nota = parse_nota(row.get("nota"))
            extra = parse_extra(row.get("extra"), tipo)
            etiquetas = parse_etiquetas(row.get("etiquetas"))
            destino = parse_destino(row.get("destino"))
            referencia = _referencia_csv(row.get("referencia"))
            comision_de = _referencia_csv(row.get("comision_de"))
            if comision_de and not (referencia and tipo == "venta" and destino == "exchange"):
                raise ValueError("la referencia de comisión no corresponde a un gasto")
            wid = _wallet_del_csv(conn, row, creadas) if destino == "billetera" else None
            datos = dict(fecha=c[0], monto=c[1], sats=c[3], tipo=tipo, txid=txid, nota=nota, extra=extra, etiquetas=etiquetas,
                         destino=destino, wallet_id=wid)
            if referencia:
                datos["comision_de"] = comision_de
            if coincidencias.repetida(referencia, datos, precio=None if "sats" in body else c[2]):
                repetidas += 1
                continue
            cid = insertar(conn, c, txid, tipo, nota, extra, etiquetas, destino, wid)
            if referencia:
                conn.execute("UPDATE compras SET referencia = ?, comision_de = ? WHERE id = ?", (referencia, comision_de, cid))
            ids.append(cid)
            coincidencias.registrar(referencia, datos)
    if ids and (falla := saldo_negativo(movimientos(conn))):
        conn.rollback()
        raise ValueError(_error_saldo(falla))
    wallets = _cerrar_archivos_csv(conn, antes, creadas, bool(ids))
    if ids:
        resumen = {"nuevas": len(ids), "repetidas": repetidas, "omitidas": len(omitidas), "ids": ids[:500], **wallets}
        auth.auditar(conn, usuario, "importacion", "compra", None, None, resumen, ip)
    conn.commit()
    return {"nuevas": len(ids), "repetidas": repetidas, "omitidas": omitidas, **wallets}


def _comision_csv(conn: sqlite3.Connection, fecha: str, sats: int, referencia: str | None, comision_ref: str | None) -> int:
    gastos = conn.execute(f"SELECT id, referencia, comision_de, nota FROM compras WHERE {VIGENTES} AND tipo = 'venta' AND destino = 'exchange' "
                          "AND fecha = ? AND sats = ? AND id NOT IN "
                          "(SELECT comision_id FROM traslados WHERE comision_id IS NOT NULL AND anulada_ts IS NULL)",
                          (fecha, sats)).fetchall()
    if referencia or comision_ref:
        if referencia and comision_ref:
            for gasto in gastos:
                if gasto["referencia"] == comision_ref and gasto["comision_de"] == referencia:
                    return int(gasto["id"])
        raise ValueError("falta el vínculo con el gasto de comisión. Revisa el archivo e importa primero las compras")
    if not gastos:
        raise ValueError(f"falta el gasto de su comisión ({sats:,} sats el {fecha}); importa primero las compras")
    if len(gastos) != 1 or gastos[0]["nota"] != NOTA_COMISION_RED or gastos[0]["comision_de"]:
        raise ValueError("comisión ambigua en un archivo antiguo. Revisa el gasto antes de vincularlo")
    return int(gastos[0]["id"])


def importar_traslados_csv(conn: sqlite3.Connection, texto: str, usuario: str = "cli", ip: str | None = None) -> dict[str, Any]:
    """Los traslados apuntan a los gastos ya importados. Un saldo inválido revierte el archivo completo."""
    lector = csv.DictReader(io.StringIO(texto.lstrip("\ufeff")))
    campos = {c.strip() for c in lector.fieldnames or []}
    if not {"fecha", "sats"} <= campos:
        raise ValueError("El CSV necesita las columnas fecha y sats.")
    conn.execute("BEGIN IMMEDIATE")
    antes = traslados_vigentes(conn)
    coincidencias = _CoincidenciasCSV(conn, "traslados")
    repetidos = 0
    omitidos: list[str] = []
    ids: list[int] = []
    creadas: list[str] = []
    for n, row in enumerate(lector, start=2):
        row = {(k or "").strip(): v for k, v in row.items()}
        with _linea_csv(conn, n, omitidos, creadas):
            fecha = parse_fecha((row.get("fecha") or "").strip())
            sats = parse_sats(_decimal(row.get("sats"), "Sats"))
            sentido = parse_sentido((row.get("sentido") or "").strip().lower() or None)
            txid = parse_txid(row.get("txid"))
            nota = parse_nota(row.get("nota"))
            referencia = _referencia_csv(row.get("referencia"))
            comision_ref = _referencia_csv(row.get("comision_ref"))
            wid = _wallet_del_csv(conn, row, creadas)
            did, comision = None, None
            if sentido == "entre_wallets":
                comision = parse_comision(_decimal(row.get("comision"), "Comisión") if (row.get("comision") or "").strip() else None)
                did = _wallet_del_csv(conn, row, creadas, "wallet_destino")
                if wid == did:
                    raise ValueError("de dónde salen y a dónde llegan es la misma wallet")
            if comision_ref and not comision:
                raise ValueError("solo un traslado entre wallets con comisión lleva referencia de gasto")
            datos = dict(fecha=fecha, sats=sats, sentido=sentido, txid=txid, nota=nota, wallet_id=wid, wallet_destino_id=did, comision=comision)
            if coincidencias.repetida(referencia, datos):
                if referencia and comision and not conn.execute(
                    f"SELECT 1 FROM traslados t JOIN compras c ON t.comision_id = c.id WHERE t.{VIGENTES} AND c.{VIGENTES} "
                    "AND t.referencia = ? AND c.referencia = ? AND c.comision_de = t.referencia", (referencia, comision_ref)
                ).fetchone():
                    raise ValueError("la referencia de la comisión no coincide")
                repetidos += 1
                continue
            cid = _comision_csv(conn, fecha, comision, referencia, comision_ref) if comision else None
            cur = conn.execute("INSERT INTO traslados (fecha, sats, sentido, txid, nota, creado, wallet_id, wallet_destino_id, comision, comision_id, referencia) "
                               "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                               (fecha, sats, sentido, txid, nota, int(time.time() * 1000), wid, did, comision, cid, referencia))
            tid = int(cur.lastrowid or 0)
            if cid:
                _marcar_comision(conn, cid, tid)
            ids.append(tid)
            coincidencias.registrar(referencia, datos)
    if ids and (falla := falla_traslados(conn, traslados_vigentes(conn))):
        conn.rollback()
        raise ValueError(f"{falla} No se importó nada: importa primero las compras y revisa el orden de los traslados.")
    wallets = _cerrar_archivos_csv(conn, antes, creadas, bool(ids))
    if ids:
        resumen = {"nuevos": len(ids), "repetidos": repetidos, "omitidos": len(omitidos), "ids": ids[:500], **wallets}
        auth.auditar(conn, usuario, "importacion", "traslado", None, None, resumen, ip)
    conn.commit()
    return {"nuevos": len(ids), "repetidos": repetidos, "omitidos": omitidos, **wallets}


# ------------------------------------------------------------------------ rutas
ESCRITURA = ("POST", "PUT", "DELETE", "PATCH")
PUBLICAS = {"/healthz", "/login", "/api/login", "/api/login/codigo", "/api/estado"}  # entrar con un código es entrar (campamento 21B)
# El código de la página no es secreto: módulos, estilos, fuentes e icono se sirven sin sesión.
DIBUJOS_SVG = ("curvas", "relieve", "orillas", "tiendas")
RECURSO_PUBLICO = re.compile(rf"/(?:[\w-]+\.js|(?:{'|'.join(MAPAS)})\.bin|(?:inicio|entrada|styles|lente|tipos)\.css|manifest\.webmanifest|(?:icon-[\w-]+|apple-touch-icon|grano)\.png|arranque-\d+x\d+\.jpg|(?:{'|'.join(DIBUJOS_SVG)})\.svg|(?:latveria|observatorio-polar)(?:-mini)?\.webp|insignias\.webp|(?:foto-(?:entrada|espera|porton)|porton-(?:hojas|marco))(?:-alta)?-(?:dia|tarde|noche|alba)\.webp|(?:osito-entrada|oso-[a-z-]+)\.webp|fonts/[\w.-]+)")


# ------------------------------------------- registros estructurados, métricas y errores del navegador (ideas 95, 96, 74)
LOG_PETICIONES = os.environ.get("LOG_PETICIONES", "1") != "0"
LENTA_MS = 1000       # una petición que tarda más de esto cuenta como «lenta»
MET_CADA = 60         # cada cuántos segundos cada proceso vuelca sus contadores a la base
MET_DIAS = 14
_MET_LOCK = threading.Lock()
_MET: dict[tuple[str, str], list[float]] = {}  # (día, ruta) -> [n, errores, lentas, ms_total, ms_max]
_MET_ULTIMO = [time.time()]


def registrar(nivel: str, evento: str, **campos: Any) -> None:
    """Una línea de registro en JSON (para `docker compose logs app`). Nunca lleva contraseñas, cuerpos, consultas ni IP."""
    print(json.dumps({"t": datetime.now(UTC).isoformat(timespec="seconds"), "nivel": nivel, "evento": evento, **campos}, ensure_ascii=False), flush=True)


def _ruta_de_la_peticion() -> str | None:
    """La regla de la ruta («/api/compras/<int:cid>»), no la URL con sus datos; None para los archivos estáticos y /healthz."""
    if request.path == "/healthz" or request.path.endswith(".css") or RECURSO_PUBLICO.fullmatch(request.path):
        return None
    regla = request.url_rule.rule if request.url_rule else None
    if regla in (None, "/<path:filename>"):
        return "otras" if not request.path.startswith("/api/") else "api: no existe"
    return regla


def registrar_metrica(ruta: str, estado: int, ms: float) -> None:
    clave = (ritmo.hoy_sv().isoformat(), ruta)
    with _MET_LOCK:
        m = _MET.setdefault(clave, [0, 0, 0, 0.0, 0.0])
        m[0] += 1
        m[1] += 1 if estado >= 500 else 0
        m[2] += 1 if ms >= LENTA_MS else 0
        m[3] += ms
        m[4] = max(m[4], ms)


def vaciar_metricas(conn: sqlite3.Connection | None = None) -> None:
    """Suma lo contado en este proceso a la tabla `metricas` (los dos procesos de gunicorn suman sobre las mismas filas)."""
    with _MET_LOCK:
        pendientes = dict(_MET)
        _MET.clear()
    _MET_ULTIMO[0] = time.time()
    if not pendientes:
        return
    c = conn or connect()
    try:
        for (dia, ruta), (n, e, lentas, tot, mx) in pendientes.items():
            c.execute("INSERT INTO metricas (dia, ruta, n, errores, lentas, ms_total, ms_max) VALUES (?, ?, ?, ?, ?, ?, ?) "
                      "ON CONFLICT (dia, ruta) DO UPDATE SET n = n + excluded.n, errores = errores + excluded.errores, "
                      "lentas = lentas + excluded.lentas, ms_total = ms_total + excluded.ms_total, ms_max = MAX(ms_max, excluded.ms_max)",
                      (dia, ruta, int(n), int(e), int(lentas), tot, mx))
        c.execute("DELETE FROM metricas WHERE dia < ?", ((ritmo.hoy_sv() - timedelta(days=MET_DIAS)).isoformat(),))
        c.commit()
    except sqlite3.Error as e:  # las métricas son un extra: nunca rompen una petición
        registrar("aviso", "metricas_sin_guardar", error=type(e).__name__)
    finally:
        if conn is None:
            c.close()


@app.before_request
def iniciar_peticion() -> None:
    g.t0 = time.perf_counter()
    rid = request.headers.get("X-Request-ID", "")
    g.rid = rid if re.fullmatch(r"[\w-]{8,64}", rid) else secrets.token_hex(6)


@app.after_request
def cerrar_peticion(resp: Response) -> Response:
    """Pone el identificador de la petición, la cuenta en las métricas y deja una línea de registro en JSON."""
    rid = g.get("rid")
    if rid:
        resp.headers["X-Request-ID"] = rid
    ruta = _ruta_de_la_peticion()
    t0 = g.get("t0")
    if ruta is not None and t0 is not None:
        ms = (time.perf_counter() - t0) * 1000
        registrar_metrica(ruta, resp.status_code, ms)
        if LOG_PETICIONES:
            u = g.get("usuario")
            registrar("error" if resp.status_code >= 500 else "info", "peticion", rid=rid, m=request.method, ruta=ruta, st=resp.status_code,
                      ms=round(ms), u=u["nombre"] if u else None)
        if time.time() - _MET_ULTIMO[0] > MET_CADA:
            vaciar_metricas()
    return resp


def _agente_corto(ua: str) -> str:
    """«Safari · iPhone»: solo el navegador y el sistema, nunca el texto completo del agente. La app instalada en el iPhone no lleva
    «Safari/» en su agente (solo «AppleWebKit/… Mobile/…»): también es Safari (campamento 24; antes salía «otro · iPhone»)."""
    nav = next((n for k, n in (("Edg/", "Edge"), ("OPR/", "Opera"), ("Firefox/", "Firefox"), ("Chrome/", "Chrome"), ("Safari/", "Safari"),
                               ("AppleWebKit/", "Safari")) if k in ua), "otro")
    so = next((n for k, n in (("iPhone", "iPhone"), ("iPad", "iPad"), ("Android", "Android"), ("Windows", "Windows"), ("Macintosh", "Mac"), ("Linux", "Linux")) if k in ua), "otro")
    return f"{nav} · {so}"


def _limpiar_mensaje(m: Any) -> str:
    """El mensaje de un error del navegador sin nada que identifique: sin enlaces, correos ni números largos, en una línea y corto."""
    if not isinstance(m, str):
        return ""
    t = re.sub(r"https?://\S+", "<enlace>", m)
    t = re.sub(r"[\w.+-]+@[\w-]+\.[\w.-]+", "<correo>", t)
    t = re.sub(r"\d{6,}", "<número>", t)
    t = re.sub(r"[0-9a-fA-F]{32,}", "<código>", t)
    return " ".join("".join(ch for ch in t if ch.isprintable()).split())[:160]


_ERR_RECIENTES: dict[str, deque[float]] = {}
ERR_MAX, ERR_VENTANA, ERR_FILAS = 20, 600, 100  # por cuenta y proceso: 20 reportes cada 10 minutos; se guardan como mucho 100 errores distintos


@app.post("/api/errores")
def reportar_error() -> Any:
    """Un error de JavaScript en cualquier dispositivo (también de un lector): solo la pantalla y el mensaje, con límites estrictos."""
    cuerpo: Any = request.get_json(silent=True)
    if not isinstance(cuerpo, dict):
        return jsonify(error="Datos inválidos."), 400
    mensaje = _limpiar_mensaje(cuerpo.get("mensaje"))
    pantalla = cuerpo.get("pantalla") if isinstance(cuerpo.get("pantalla"), str) and re.fullmatch(r"/[a-z0-9/_-]{0,30}", cuerpo["pantalla"]) else "/"
    if not mensaje:
        return jsonify(error="Falta el mensaje."), 400
    ahora = time.time()
    cola = _ERR_RECIENTES.setdefault(quien(), deque())
    while cola and ahora - cola[0] > ERR_VENTANA:
        cola.popleft()
    if len(cola) >= ERR_MAX:
        return jsonify(error="Demasiados reportes."), 429
    cola.append(ahora)
    conn = db()
    agente = _agente_corto(request.headers.get("User-Agent", ""))
    conn.execute("INSERT INTO errores_js (primero, ultimo, pantalla, mensaje, agente, usuario) VALUES (?, ?, ?, ?, ?, ?) "
                 "ON CONFLICT (pantalla, mensaje, agente) DO UPDATE SET ultimo = excluded.ultimo, n = n + 1, usuario = excluded.usuario",
                 (int(ahora), int(ahora), pantalla, mensaje, agente, quien()))
    conn.execute("DELETE FROM errores_js WHERE id NOT IN (SELECT id FROM errores_js ORDER BY ultimo DESC LIMIT ?)", (ERR_FILAS,))
    conn.commit()
    return "", 204


@app.delete("/api/errores")
def limpiar_errores() -> Any:
    if g.usuario["rol"] != "admin":  # la ruta está abierta a lectores para reportar; borrar es solo del admin
        return jsonify(error="Solo el admin limpia la lista."), 403
    conn = db()
    n = conn.execute("DELETE FROM errores_js").rowcount
    conn.commit()
    return jsonify(quitados=n)


# ------------------------------------- modo solo lectura de emergencia y límite de escrituras (ideas 150, 151)
SOLO_LECTURA = os.environ.get("SOLO_LECTURA", "0") == "1"
LIMITE_ESCRITURAS = int(os.environ.get("LIMITE_ESCRITURAS", "120"))  # escrituras por cuenta y por minuto (por proceso)
_ESCRITURAS: dict[str, deque[float]] = {}


@app.before_request
def modo_mantenimiento() -> Any:
    """Con `SOLO_LECTURA=1` la app se sigue viendo entera pero ninguna escritura entra (salvo entrar y salir)."""
    if SOLO_LECTURA and request.method in ESCRITURA and request.path not in ("/api/login", "/api/login/codigo", "/api/logout", "/api/mapa"):
        return jsonify(error="La app está en mantenimiento: por ahora solo se puede mirar, no anotar.", mantenimiento=True), 503
    return None


def _demasiadas_escrituras(nombre: str) -> bool:
    """Un tope holgado por cuenta (120 por minuto) contra un navegador que repite peticiones sin parar o un uso malicioso. Importar un
    CSV grande es UNA escritura, así que el uso normal queda lejos."""
    ahora = time.time()
    cola = _ESCRITURAS.setdefault(nombre, deque())
    while cola and ahora - cola[0] > 60:
        cola.popleft()
    if len(cola) >= LIMITE_ESCRITURAS:
        return True
    cola.append(ahora)
    return False


@app.before_request
def mismo_origen() -> Any:
    if request.method not in ESCRITURA:
        return None
    # Defensa contra CSRF: el navegador marca las peticiones de otros sitios, y una cabecera
    # propia obliga a un preflight CORS que el servidor nunca concede.
    if request.headers.get("Sec-Fetch-Site", "same-origin") not in ("same-origin", "none"):
        return jsonify(error="Origen no permitido."), 403
    if request.headers.get("X-Libro") != "1":
        return jsonify(error="Solicitud no permitida."), 403
    return None


def ip_real() -> str | None:
    if not CONFIAR_IP:
        return None
    ip = (request.headers.get("X-Cliente-IP") or "").strip()
    return ip if re.fullmatch(r"[0-9a-fA-F:.]{3,45}", ip) else None


def quien() -> str:
    u = g.get("usuario")
    return u["nombre"] if u else "?"


@app.before_request
def exigir_sesion() -> Any:
    ruta = request.path
    if ruta in PUBLICAS or (request.method in ("GET", "HEAD") and RECURSO_PUBLICO.fullmatch(ruta)):
        return None
    if request.method in ("GET", "HEAD") and ruta in ("/visita", "/api/valle/visita"):
        return None  # solo la portada y la validación del pase. /ambiente conserva su sesión
    if request.method in ("GET", "HEAD") and ruta.startswith("/api/token/"):
        return None  # el enlace de solo lectura se autentica con su propio token (ver `leer_con_token`), no con la cookie
    api = ruta.startswith("/api/")
    conn = db()
    if not auth.hay_usuarios(conn):
        # Sin cuentas no se abre nada: la pantalla de entrada explica cómo crear el primer admin.
        return (jsonify(error="Aún no hay cuentas. Crea el primer admin en el servidor."), 503) if api else redirect("/login")
    u = auth.sesion(conn, request.cookies.get(COOKIE), actividad=request.headers.get("X-Libro-Actividad") == "1")
    if not u:
        return (jsonify(error="Inicia sesión."), 401) if api else redirect("/login")
    g.usuario = u
    if request.method in ESCRITURA and ruta not in ("/api/logout", "/api/errores") and _demasiadas_escrituras(u["nombre"]):
        resp = jsonify(error="Demasiadas operaciones seguidas. Espera un minuto.")
        resp.headers["Retry-After"] = "60"
        return resp, 429
    if request.method in ESCRITURA and u["rol"] != "admin" and ruta not in ("/api/logout", "/api/clave", "/api/visto", "/api/cambios-visto", "/api/errores", "/api/mapa") \
            and not ruta.startswith(("/api/push/", "/api/sesiones/", "/api/piedritas/", "/api/yo/", "/api/firmas/", "/api/capsulas")):
        return jsonify(error="Tu cuenta es de solo lectura."), 403
    return None


# ------------------------------------------------------- estáticos versionados
# Sin build: al servir, index.html, los módulos y el CSS llevan ?v=<hash del contenido> en sus
# referencias. Así una caché intermedia (Cloudflare) nunca mezcla HTML nuevo con JS o CSS viejos.
# Y salen sin sus comentarios (recorte.py): en el código se quedan, porque son su documentación.
ESTATICOS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "static")
# (También `import('./x.js')`: sin su versión, el navegador cargaría el módulo dos veces, cada una con su estado.)
_REF_JS = re.compile(r"""((?:from\s*|import\s*\(?\s*)['"]\./[\w-]+\.js)(['"])""")
_REF_HTML = re.compile(r"""((?:href|src)="/(?:[\w-]+\.(?:js|css|webp|svg)|fonts/[\w-]+\.woff2))(")""")
# En el CSS, las fuentes y las imágenes de fondo (`/grano.png`, `curvas.svg`): con la versión vigente van `immutable` (ver `cabeceras`).
_REF_CSS = re.compile(r"""(url\("(?:/fonts/[\w-]+\.woff2|/?[\w-]+\.(?:png|svg|webp)))("\))""")
# Lo que, pedido con `?v=` de la versión vigente, no puede cambiar: la versión es el hash de todos los estáticos.
_VERSIONADO = re.compile(r"/(?:fonts/[\w.-]+|[\w-]+\.(?:png|svg|webp))")


def _version() -> str:
    h = hashlib.sha256()
    for raiz, _, archivos in sorted(os.walk(ESTATICOS)):
        for nombre in sorted(archivos):
            ruta = os.path.join(raiz, nombre)
            h.update(os.path.relpath(ruta, ESTATICOS).encode())
            with open(ruta, "rb") as f:
                h.update(f.read())
    # Lo que se sirve depende también de cómo se recorta y se versiona: si cambia una regla, cambia la versión (los recursos con la
    # versión vigente van `immutable`: sin esto, un navegador o Cloudflare se quedarían un año con lo servido antes).
    with open(recorte.__file__, "rb") as f:
        h.update(f.read())
    for p in (_REF_JS, _REF_HTML, _REF_CSS):
        h.update(p.pattern.encode())
    return h.hexdigest()[:12]


VERSION = _version()


@lru_cache(maxsize=16)
def _version_de(version: str, mapa: str) -> str:
    return version if mapa == "valle" else hashlib.sha256(f"{version} {mapa}".encode()).hexdigest()[:12]


def version_de(mapa: str) -> str:
    """(656) El `?v=` de cada mapa. Con él, la página de un mapa y todo lo que pide tienen su propia dirección: una caché no puede dar la foto del otro."""
    return _version_de(VERSION, mapa)


def mapa_pedido() -> str:
    """(656) De qué mapa es lo que se pide. Un recurso lo lleva en su dirección (`?v=`); una página, `?mundo=` si se está probando en esa pestaña, si no lo que
    eligió el aparato (la cookie) y, si no eligió o trae otra cosa, el de la familia."""
    v = request.args.get("v")
    if v:
        for m in MAPAS:
            if v == version_de(m):
                return m
    g.segun_cookie = True  # y la respuesta lo dice (`Vary`, en `cabeceras`)
    prueba, elegido = request.args.get("mundo"), request.cookies.get(COOKIE_MAPA)
    return prueba if prueba in MAPAS else elegido if elegido in LISTOS else MUNDO


def _leer_version_git(v: str) -> str:
    """El commit desplegado (README, «Actualizar»): solo hex de 4 a 40; cualquier otra cosa (o nada) queda vacía."""
    v = v.strip()
    return v if re.fullmatch(r"[0-9a-f]{4,40}", v) else ""


VERSION_GIT = _leer_version_git(os.environ.get("VERSION_GIT", ""))


# Lo servido de cada archivo, una vez por proceso y versión: el texto limpio (sin comentarios y con `?v=`) y, si alguien lo pidió así,
# su gzip. Antes se leía el archivo y se pasaba la sustitución en cada petición.
_TEXTO_CACHE: dict[tuple[str, str], str] = {}
_GZ_CACHE: dict[tuple[str, str], bytes] = {}


def _cuerpo(nombre: str, patron: re.Pattern[str] | None, mapa: str) -> bytes:
    if nombre.endswith(".bin"):  # (650) las mallas de un mapa: van tal cual
        with open(os.path.join(ESTATICOS, nombre), "rb") as f:
            return f.read()
    return _texto_servido(nombre, patron, mapa).encode()


def _texto_servido(nombre: str, patron: re.Pattern[str] | None, mapa: str = MUNDO) -> str:
    clave = (version_de(mapa), nombre)
    if clave not in _TEXTO_CACHE:
        fuente = "styles.css" if nombre in ("inicio.css", "entrada.css") else nombre
        ruta = os.path.join(ESTATICOS, fuente)
        if nombre == "foto-camino.js" and os.path.isfile(os.path.join(ESTATICOS, mapa, nombre)):  # (692) por dónde va el camino en la foto de cada mapa
            ruta = os.path.join(ESTATICOS, mapa, nombre)
        with open(ruta, encoding="utf-8") as f:
            texto = f.read()
        medidas = os.path.join(ESTATICOS, mapa, "medidas.css")  # (656) lo que en ese mapa mide otra cosa, porque sale de su foto
        if fuente == "styles.css" and os.path.isfile(medidas):
            with open(medidas, encoding="utf-8") as f:
                texto = texto.replace(":root { --fin-estilos: 1; }", f.read() + ":root { --fin-estilos: 1; }")
        if nombre == "inicio.css":
            texto = recorte.estilos_apertura(texto)
        elif nombre == "entrada.css":
            piezas = []
            for n in ("login.html", "login.js", "porton.js"):  # las clases que pone el portón cuentan igual que las de la página
                with open(os.path.join(ESTATICOS, n), encoding="utf-8") as f:
                    piezas.append(f.read())
            texto = recorte.estilos_entrada(texto, "\n".join(piezas))
        elif nombre.endswith(".html") and mapa != "valle":  # efectos.js lo lee antes de pintar: qué valle en 3D se baja
            obra = "" if mapa in LISTOS else "data-obra "  # (661) aún no tiene sus fotos: donde no hay 3D se ve el dibujo
            texto = texto.replace("<html ", f'<html data-mundo="{mapa}" {obra}', 1)
        # Los dibujos no contienen importaciones. Sus referencias internas
        # (#id) y sus trazos se conservan sin ninguna transformación.
        _TEXTO_CACHE[clave] = texto if patron is None else patron.sub(rf"\1?v={clave[0]}\2", recorte.sin_comentarios(texto, nombre))
    return _TEXTO_CACHE[clave]


def _servir_versionado(nombre: str, tipo: str, patron: re.Pattern[str] | None, cache: str) -> Any:
    # Un acierto de la caché comprimida no necesita volver a convertir
    # todo el texto a UTF-8 ni construir una primera respuesta sin comprimir.
    comprimido = request.accept_encodings["gzip"] > 0
    mapa = mapa_pedido()
    version = version_de(mapa)
    etag = f"{version}-{nombre}"
    if comprimido:
        clave = (version, nombre)
        if clave not in _GZ_CACHE:
            _GZ_CACHE[clave] = gzip.compress(_cuerpo(nombre, patron, mapa), compresslevel=9, mtime=0)
        resp = Response(_GZ_CACHE[clave], mimetype=tipo)
        resp.headers["Content-Encoding"] = "gzip"
        etag += "-gz"
    else:
        resp = Response(_cuerpo(nombre, patron, mapa), mimetype=tipo)
    resp.headers["Cache-Control"] = cache
    resp.vary.add("Accept-Encoding")
    resp.set_etag(etag)
    if tipo == "image/svg+xml":
        return resp.make_conditional(request, accept_ranges=True, complete_length=resp.content_length)
    return resp.make_conditional(request)


def _cache_recurso() -> str:
    # Con la versión vigente en la URL el contenido no cambia nunca; sin ella, se revalida.
    return "public, max-age=31536000, immutable" if _vigente() else "no-cache"


def _vigente() -> bool:
    return request.args.get("v") in [version_de(m) for m in MAPAS]


@app.get("/")
def inicio() -> Response:
    return _servir_versionado("index.html", "text/html", _REF_HTML, "no-cache")


@app.post("/api/mapa")
def elegir_mapa() -> Any:
    """(656) Qué mapa se ve en este aparato. La respuesta solo pone la cookie: ni la base ni la auditoría se enteran. La pone el servidor porque Safari borra a
    los siete días las que escribe la página."""
    cuerpo: Any = request.get_json(silent=True)
    mapa = cuerpo.get("mapa") if isinstance(cuerpo, dict) else None
    if not isinstance(mapa, str) or mapa not in LISTOS:
        return jsonify(error="Ese mapa no existe."), 400
    resp = jsonify(mapa=mapa, version=version_de(mapa))
    resp.set_cookie(COOKIE_MAPA, mapa, max_age=400 * 86400, path="/", secure=True, httponly=True, samesite="Lax")
    return resp


@app.get("/<nombre>.js")
def modulo(nombre: str) -> Any:
    if not re.fullmatch(r"[\w-]+", nombre) or not os.path.isfile(os.path.join(ESTATICOS, f"{nombre}.js")):
        return jsonify(error="No existe."), 404
    return _servir_versionado(f"{nombre}.js", "text/javascript", _REF_JS, _cache_recurso())


@app.get("/<nombre>.bin")
def mallas(nombre: str) -> Any:
    """(650) La montaña de un mapa ya esculpida (valle3d/cuece.mjs). Es forma, no datos: la piden también las visitas, que no tienen sesión."""
    if nombre not in MAPAS or not os.path.isfile(os.path.join(ESTATICOS, f"{nombre}.bin")):
        return jsonify(error="No existe."), 404
    return _servir_versionado(f"{nombre}.bin", "application/octet-stream", None, _cache_recurso())


@app.get(f"/<any({','.join(DIBUJOS_SVG)}):nombre>.svg")
def dibujo(nombre: str) -> Response:
    """Las mismas ilustraciones públicas, con una copia gzip por versión y proceso."""
    return _servir_versionado(f"{nombre}.svg", "image/svg+xml", None, _cache_recurso())


@app.get("/tipos.css")
def estilos_tipos() -> Response:
    return _servir_versionado("tipos.css", "text/css", _REF_CSS, _cache_recurso())


@app.get("/entrada.css")
def estilos_entrada() -> Response:
    return _servir_versionado("entrada.css", "text/css", _REF_CSS, _cache_recurso())


@app.get("/inicio.css")
def estilos_apertura() -> Response:
    return _servir_versionado("inicio.css", "text/css", _REF_CSS, _cache_recurso())


@app.get("/lente.css")
def estilos_lente() -> Response:
    return _servir_versionado("lente.css", "text/css", _REF_CSS, _cache_recurso())


@app.get("/calendario.css")
def estilos_calendario() -> Response:
    return _servir_versionado("calendario.css", "text/css", _REF_CSS, _cache_recurso())


@app.get("/graficos-vivos.css")
def estilos_vivos() -> Response:
    return _servir_versionado("graficos-vivos.css", "text/css", _REF_CSS, _cache_recurso())


@app.get("/styles.css")
def estilos() -> Response:
    return _servir_versionado("styles.css", "text/css", _REF_CSS, _cache_recurso())


# ---------------------------------------------------------------- cuentas
@app.get("/login")
def pantalla_login() -> Any:
    if u := auth.sesion(db(), request.cookies.get(COOKIE)):
        g.usuario = u
        return redirect("/")
    return _servir_versionado("login.html", "text/html", _REF_HTML, "no-store")


@app.get("/visita")
def visita_valle() -> Any:
    """Portada del paisaje sin sesión. La dirección solicitada nunca necesita la clave."""
    resp = _servir_versionado("visita.html", "text/html", _REF_HTML, "no-store")
    resp.headers["X-Robots-Tag"] = "noindex, nofollow"
    return resp


@app.get("/ambiente")
def pantalla_ambiente() -> Response:
    """Paisaje para visitas. No carga el libro, incluso al recargar o durante el descanso."""
    return _servir_versionado("ambiente.html", "text/html", _REF_HTML, "no-store")


@app.get("/ambiente/tv")
def paisaje_tv() -> Response:
    """Único documento enmarcable desde el mismo origen. No importa el libro ni pide sus datos."""
    return pantalla_ambiente()


@app.get("/guia")
def pantalla_guia() -> Any:
    """La guía de estilo viva (idea 90): una página para quien mantiene la app. No está enlazada; solo el admin la abre."""
    if g.usuario["rol"] != "admin":
        return Response("No existe.", status=404, mimetype="text/plain")
    return _servir_versionado("guia.html", "text/html", _REF_HTML, "no-store")


@app.get("/medir")
def pantalla_medir() -> Any:
    """«Medir este aparato» (campamento 24, idea 44): la app de siempre (el mismo index.html) que, abierta por aquí, mide cuánto tardó en
    verse el saldo y ofrece la prueba de desplazamiento (medir.js). Solo el admin; un lector recibe 404, como en /guia. Sin enlace en la
    app salvo el botón de «Estado del sistema»."""
    if g.usuario["rol"] != "admin":
        return Response("No existe.", status=404, mimetype="text/plain")
    return _servir_versionado("index.html", "text/html", _REF_HTML, "no-store")


@app.get("/api/estado")
def estado() -> Response:
    # Lo único público: si ya hay cuentas. No dice cuántas ni cuáles.
    return jsonify(abierto=auth.hay_usuarios(db()))


def _poner_cookie(resp: Response, token: str, duracion: int = auth.SESION_DESLIZANTE) -> None:
    resp.set_cookie(COOKIE, token, max_age=duracion, path="/", secure=True, httponly=True, samesite="Lax")


@app.post("/api/login")
def login() -> Any:
    body: Any = request.get_json(silent=True)
    nombre = body.get("usuario") if isinstance(body, dict) else None
    clave = body.get("clave") if isinstance(body, dict) else None
    if not isinstance(nombre, str) or not isinstance(clave, str) or not 0 < len(nombre) <= 64 or not 0 < len(clave) <= 256:
        return jsonify(error="Escribe usuario y contraseña."), 400
    conn = db()
    ip = ip_real()
    claves = [auth.clave_usuario(nombre)] + ([f"ip:{ip}"] if ip else [])
    auth.limpiar(conn)
    # Bloqueado: se responde sin calcular scrypt, así un ataque no cuesta CPU.
    if (seg := auth.espera(conn, claves)):
        conn.commit()
        r = jsonify(error="Demasiados intentos. Espera unos minutos.")
        r.headers["Retry-After"] = str(seg)
        return r, 429
    if not _scrypt_sem.acquire(timeout=1):
        return jsonify(error="El servidor está ocupado. Intenta en unos segundos."), 503
    try:
        u = auth.buscar(conn, nombre.strip())
        ok, rehacer = auth.verificar(clave, u["hash"] if u else auth.RELLENO)
        ok = ok and u is not None and u["activo"] == 1
    finally:
        _scrypt_sem.release()
    ipr = auth.ip_resumida(ip)
    if not ok:
        # Solo se audita el primer fallo de la ventana y los bloqueos, y solo para cuentas que
        # existen (o por IP): un bucle de intentos no puede llenar la auditoría.
        for clave_i in claves:
            _, primero, bloqueo = auth.fallo(conn, clave_i)
            sujeto = u["nombre"] if (u and clave_i.startswith("u:")) else None
            if clave_i.startswith("ip:"):
                sujeto = "?"
            if sujeto and (primero or bloqueo):
                auth.auditar(conn, sujeto, "bloqueo" if bloqueo else "login_fallido",
                             "ip" if clave_i.startswith("ip:") else "usuario", u["id"] if u and clave_i.startswith("u:") else None,
                             None, None, ipr)
        conn.commit()
        return jsonify(error="Usuario o contraseña incorrectos."), 401
    assert u is not None  # arriba ya se rechazó al que no existe o no acierta
    auth.acierto(conn, claves)
    if rehacer:
        conn.execute("UPDATE usuarios SET hash = ? WHERE id = ?", (auth.hashear(clave), u["id"]))
    auth.cerrar_sesion(conn, request.cookies.get(COOKIE))  # la cookie anterior, si había, deja de valer
    compartido = isinstance(body, dict) and body.get("compartido") is True
    token = auth.crear_sesion(conn, u["id"], ip, _agente_corto(request.headers.get("User-Agent", "")), compartido)
    auth.auditar(conn, u["nombre"], "login", "usuario", u["id"], None, {"compartido": True} if compartido else None, ipr)
    conn.commit()
    resp = jsonify(usuario=u["nombre"], rol=u["rol"], compartido=compartido)
    _poner_cookie(resp, token, auth.SESION_COMPARTIDA_TOPE if compartido else auth.SESION_DESLIZANTE)
    return resp


@app.post("/api/logout")
def logout() -> Any:
    body = request.get_json(silent=True) or {}
    conn = db()
    u = g.usuario
    if isinstance(body, dict) and body.get("todas"):
        auth.cerrar_todas(conn, u["id"])
        auth.auditar(conn, u["nombre"], "logout_todas", "usuario", u["id"], ip=auth.ip_resumida(ip_real()))
    else:
        auth.cerrar_sesion(conn, request.cookies.get(COOKIE))
        auth.auditar(conn, u["nombre"], "logout", "usuario", u["id"], ip=auth.ip_resumida(ip_real()))
    conn.commit()
    resp = jsonify(ok=True)
    resp.delete_cookie(COOKIE, path="/", secure=True, httponly=True, samesite="Lax")
    return resp


@app.get("/api/yo")
def yo() -> Response:
    fila = db().execute("SELECT visto_ts, cambios_visto, cumple, creado FROM usuarios WHERE id = ?", (g.usuario["id"],)).fetchone()
    # 214 · Espacio local por autor. No es una credencial ni concede acceso.
    borradores = None
    if fila and g.usuario["rol"] == "admin":
        autor = f"borrador:{g.usuario['id']}:{fila['creado']}"
        # Se cuentan también las cuentas desactivadas. Un borrador sin autor
        # de versiones anteriores solo se puede atribuir si hubo un único autor.
        otro = db().execute("SELECT 1 FROM usuarios WHERE rol = 'admin' AND id <> ? LIMIT 1", (g.usuario["id"],)).fetchone()
        borradores = {"espacio": hashlib.sha256(autor.encode()).hexdigest()[:24], "unico": otro is None}
    plan = _leer_plan(db(), g.usuario["id"]) if borradores else None
    # Solo el libro interactivo solicita una clave para separar las huellas
    # del navegador. No cambia la respuesta de consultas anteriores de /yo.
    lectura: dict[str, Any] = {}
    if g.usuario["compartida"]:
        caduca = g.usuario["caduca"]
        lectura.update(compartida=True, caduca=caduca, restante=max(0, caduca - int(time.time())))
    if fila and request.headers.get("X-Libro-Lectura") == "1":
        autor_local = f"lectura:{g.usuario['id']}:{fila['creado']}"
        lectura["espacio_lectura"] = hashlib.sha256(autor_local.encode()).hexdigest()[:24]
    return jsonify(usuario=g.usuario["nombre"], rol=g.usuario["rol"], visto=fila["visto_ts"] if fila else None,
                   cambios=fila["cambios_visto"] if fila else None, cumple=fila["cumple"] if fila else None, mantenimiento=SOLO_LECTURA,
                   familia=familia_valle(), **lectura, **({"borradores": borradores} if borradores else {}), **({"plan": plan} if plan else {}))


def familia_valle() -> dict[str, Any]:
    """Lo mínimo que necesita el valle (campamento 22): cuántas cuentas activas hay (una ventana encendida y una piscucha por persona) y
    sus iniciales, ordenadas (van grabadas en la roca las noches de luna llena). Ni nombres ni quién entra ni cuándo: solo con sesión."""
    nombres = [r["nombre"] for r in db().execute("SELECT nombre FROM usuarios WHERE activo = 1").fetchall()]
    iniciales = sorted((n.strip()[:1] or "?").upper() for n in nombres)
    return {"personas": len(nombres), "iniciales": "".join(iniciales)}


@app.get("/api/avisos")
def bandeja_avisos() -> Response:
    """(Campamento 69) Los últimos avisos enviados a quien pregunta (también un lector): solo los suyos, del más nuevo al más viejo."""
    return jsonify({"avisos": push.bandeja(db(), g.usuario["id"])})


# 264 · El pase del valle no inicia sesión. Solo se usa en una ruta
# pública de lectura que responde cuánto tiempo de paisaje le queda.
VIDA_VISITA = 24 * 3600


def _ahora_visita() -> int:
    return int(time.time())


def _huella_visita(pase: str) -> str:
    return hashlib.sha256(("valle:" + pase).encode("ascii")).hexdigest()


@app.get("/api/valle/invitacion")
def invitacion_valle() -> Any:
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo quien administra puede compartir el valle."), 403
    ahora = _ahora_visita()
    f = db().execute("SELECT referencia, caduca FROM pases_valle WHERE usuario_id = ? AND caduca > ?",
                     (g.usuario["id"], ahora)).fetchone()
    activa = {"id": f["referencia"], "caduca": f["caduca"]} if f else None
    return jsonify(ahora=ahora, activa=activa)


@app.post("/api/valle/invitacion")
def crear_invitacion_valle() -> Any:
    # El permiso de escritura y el origen ya se verificaron en before_request.
    conn = db()
    uid = g.usuario["id"]
    ahora = _ahora_visita()
    caduca = ahora + VIDA_VISITA
    pase = secrets.token_urlsafe(32)
    referencia = secrets.token_hex(16)
    # La condición se aplica dentro de la escritura. No hay intervalo entre
    # leer y crear en el que dos pestañas puedan llevarse dos claves distintas.
    with conn:
        cur = conn.execute("""INSERT INTO pases_valle(usuario_id, referencia, huella, creado, caduca)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(usuario_id) DO UPDATE SET referencia=excluded.referencia, huella=excluded.huella,
                creado=excluded.creado, caduca=excluded.caduca
            WHERE pases_valle.caduca <= excluded.creado""",
                           (uid, referencia, _huella_visita(pase), ahora, caduca))
        if not cur.rowcount:
            return jsonify(error="Ya hay una invitación activa. Anúlala antes de crear otra."), 409
        auth.auditar(conn, quien(), "valle_invitado", "usuario", uid, None, {"caduca": caduca}, auth.ip_resumida(ip_real()))
    return jsonify(ahora=ahora, activa={"id": referencia, "caduca": caduca}, pase=pase), 201


@app.delete("/api/valle/invitacion/<referencia>")
def anular_invitacion_valle(referencia: str) -> Any:
    uid = g.usuario["id"]
    conn = db()
    with conn:
        cur = conn.execute("DELETE FROM pases_valle WHERE usuario_id = ? AND referencia = ?", (uid, referencia))
        if not cur.rowcount:
            return jsonify(error="Esa invitación ya no está activa."), 404
        auth.auditar(conn, quien(), "valle_anulado", "usuario", uid, ip=auth.ip_resumida(ip_real()))
    return jsonify(ok=True)


@app.get("/api/valle/visita")
def comprobar_visita_valle() -> Any:
    """Nunca recibe la clave en la ruta. Ignora por completo las sesiones."""
    pase = request.headers.get("X-Visita", "")
    if re.fullmatch(r"[a-zA-Z0-9_-]{43}", pase):
        ahora = _ahora_visita()
        fila = db().execute("""SELECT p.caduca FROM pases_valle p JOIN usuarios u ON p.usuario_id = u.id
            WHERE p.huella = ? AND p.creado <= ? AND p.caduca > ? AND u.activo = 1 AND u.rol = 'admin'""",
                            (_huella_visita(pase), ahora, ahora)).fetchone()
        if fila:
            return jsonify(segundos=fila["caduca"] - ahora)
    return jsonify(error="La invitación no está disponible."), 404


@app.get("/api/sesiones")
def listar_sesiones() -> Response:
    """Las sesiones abiertas de quien pregunta (idea 152), también un lector: solo las suyas, sin tokens."""
    lista = auth.sesiones_de(db(), g.usuario["id"], g.usuario["hash"])
    for x in lista:  # las anteriores a este cambio guardaban el texto del navegador, no el resumen
        if " · " not in x["agente"]:
            x["agente"] = _agente_corto(x["agente"])
    return jsonify(lista)


@app.delete("/api/sesiones/<sid>")
def cerrar_una_sesion(sid: str) -> Any:
    conn = db()
    if not auth.cerrar_una(conn, g.usuario["id"], sid, g.usuario["hash"]):
        return jsonify(error="Esa sesión ya no existe (o es la de este dispositivo: usa Salir)."), 404
    auth.auditar(conn, g.usuario["nombre"], "sesion_cerrada", "usuario", g.usuario["id"], ip=auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


# ------------------------------------------------- conectar una tele con un código (campamento 21B, idea 43)
# Al revés que un «apruébalo en el teléfono»: desde la tele nadie pide nada (no hay una puerta pública que cree filas ni un «aprobar» que
# alguien pueda pedir con engaños). El admin crea en su teléfono un código de 8 cifras para una cuenta **lectora** («Tu cuenta → Sesiones
# abiertas → Conectar una tele»), lo ve una sola vez y lo teclea en la tele («Entrar con un código»). Caduca a los 5 minutos, sirve una vez,
# crear otro anula el que hubiera vivo y 5 fallos anulan los vivos; además, 10 intentos por minuto y proceso (429). En la base solo queda
# su SHA-256 y la auditoría nunca lo lleva. Da una sesión normal de esa cuenta (90 días, como cualquier otra), que se ve en sus
# «Sesiones abiertas» como «Tele · …».
CODIGO_TV_VIDA = 300
CODIGO_TV_FALLOS = 5
CODIGO_TV_POR_MINUTO = 10
_CODIGO_TV_INTENTOS: deque[float] = deque()  # instantes de los últimos intentos (por proceso)
CODIGO_TV_ERROR = "Ese código no sirve. Pide uno nuevo en «Tu cuenta → Sesiones abiertas → Conectar una tele»."


def _hash_codigo(codigo: str) -> str:
    return hashlib.sha256(codigo.encode()).hexdigest()


def _estado_codigo(f: sqlite3.Row, ahora: int) -> str:
    if f["usado_ts"]:
        return "usado"
    if f["fallos"] >= CODIGO_TV_FALLOS:
        return "anulado"
    return "vivo" if f["caduca"] > ahora else "caducado"


@app.get("/api/tv/codigo")
def ver_codigo_tv() -> Any:
    """Para «Conectar una tele» (solo admin): las cuentas lectoras y cómo va el último código que creó (vivo, usado…). Nunca el código."""
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo quien administra el libro conecta una tele."), 403
    conn = db()
    ahora = int(time.time())
    lectores = [r["nombre"] for r in conn.execute("SELECT nombre FROM usuarios WHERE rol = 'lector' AND activo = 1 ORDER BY nombre COLLATE NOCASE")]
    f = conn.execute("SELECT c.id, c.creado, c.caduca, c.usado_ts, c.fallos, u.nombre FROM codigos_tv c JOIN usuarios u ON u.id = c.usuario_id "
                     "WHERE c.creado_por = ? AND c.creado > ? ORDER BY c.id DESC LIMIT 1", (g.usuario["id"], ahora - 3600)).fetchone()
    codigo = {"id": f["id"], "usuario": f["nombre"], "caduca": f["caduca"], "usado": f["usado_ts"], "estado": _estado_codigo(f, ahora)} if f else None
    return jsonify(lectores=lectores, codigo=codigo, vida=CODIGO_TV_VIDA)


@app.post("/api/tv/codigo")
def crear_codigo_tv() -> Any:
    """Crea el código para que una tele entre con una cuenta lectora (nunca con la de un admin). Se muestra esta única vez."""
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo quien administra el libro conecta una tele."), 403
    body = request.get_json(silent=True)
    nombre = body.get("usuario") if isinstance(body, dict) else None
    if not isinstance(nombre, str) or not 0 < len(nombre.strip()) <= 64:
        return jsonify(error="Elige con qué cuenta entra la tele."), 400
    conn = db()
    u = auth.buscar(conn, nombre.strip())
    if not u or u["activo"] != 1:
        return jsonify(error="Esa cuenta no existe."), 400
    if u["rol"] != "lector":
        return jsonify(error="La tele solo entra con una cuenta de solo lectura: con una que anota se podría escribir desde la sala."), 400
    ahora = int(time.time())
    codigo = f"{secrets.randbelow(10**8):08d}"  # texto: los ceros de delante cuentan
    if conn.in_transaction:
        conn.commit()
    conn.execute("BEGIN IMMEDIATE")
    anulados = conn.execute("UPDATE codigos_tv SET caduca = ? WHERE usado_ts IS NULL AND caduca > ?", (ahora, ahora)).rowcount  # solo uno vivo
    cur = conn.execute("INSERT INTO codigos_tv (hash, usuario_id, creado, caduca, creado_por) VALUES (?, ?, ?, ?, ?)",
                       (_hash_codigo(codigo), u["id"], ahora, ahora + CODIGO_TV_VIDA, g.usuario["id"]))
    auth.auditar(conn, g.usuario["nombre"], "tele_codigo", "usuario", u["id"], None,
                 {"usuario": u["nombre"], "caduca": ahora + CODIGO_TV_VIDA, **({"anulados": anulados} if anulados else {})}, auth.ip_resumida(ip_real()))
    conn.commit()
    return jsonify(id=cur.lastrowid, codigo=codigo, usuario=u["nombre"], caduca=ahora + CODIGO_TV_VIDA, vida=CODIGO_TV_VIDA), 201


@app.post("/api/login/codigo")
def login_codigo() -> Any:
    """Entrar en la tele con el código. Pública como /api/login, con sus mismas defensas (Sec-Fetch-Site y X-Libro: `mismo_origen`).
    Un único mensaje de error: no dice si el código caducó, ya se usó o nunca existió."""
    ahora_f = time.time()
    while _CODIGO_TV_INTENTOS and ahora_f - _CODIGO_TV_INTENTOS[0] > 60:
        _CODIGO_TV_INTENTOS.popleft()
    if len(_CODIGO_TV_INTENTOS) >= CODIGO_TV_POR_MINUTO:  # el freno se mira antes de hacer ningún trabajo
        resp = jsonify(error="Demasiados intentos. Espera un minuto.")
        resp.headers["Retry-After"] = str(max(1, int(61 - (ahora_f - _CODIGO_TV_INTENTOS[0]))))
        return resp, 429
    _CODIGO_TV_INTENTOS.append(ahora_f)
    body = request.get_json(silent=True)
    crudo = body.get("codigo") if isinstance(body, dict) else None
    codigo = re.sub(r"[\s-]", "", crudo) if isinstance(crudo, str) and len(crudo) <= 32 else ""
    if not re.fullmatch(r"\d{8}", codigo):
        return jsonify(error="Escribe las 8 cifras del código."), 400
    conn = db()
    ahora, h = int(ahora_f), _hash_codigo(codigo)
    if conn.in_transaction:
        conn.commit()
    conn.execute("BEGIN IMMEDIATE")  # buscar, marcarlo usado y crear la sesión van juntos: dos teles con el mismo código, solo entra una
    acierto = None
    for f in conn.execute("SELECT id, hash, usuario_id FROM codigos_tv WHERE usado_ts IS NULL AND caduca > ?", (ahora,)).fetchall():
        if hmac.compare_digest(f["hash"], h) and acierto is None:  # se comparan todos, en tiempo constante
            acierto = f
    u = conn.execute("SELECT id, nombre, rol, activo FROM usuarios WHERE id = ?", (acierto["usuario_id"],)).fetchone() if acierto else None
    if not acierto or not u or u["activo"] != 1 or u["rol"] != "lector" \
            or conn.execute("UPDATE codigos_tv SET usado_ts = ? WHERE id = ? AND usado_ts IS NULL AND caduca > ?", (ahora, acierto["id"], ahora)).rowcount != 1:
        # Un fallo cuenta contra los códigos vivos: al quinto se anulan (aunque alguien adivinara, tendría 5 intentos entre 100 millones).
        conn.execute("UPDATE codigos_tv SET fallos = fallos + 1 WHERE usado_ts IS NULL AND caduca > ?", (ahora,))
        conn.execute("UPDATE codigos_tv SET caduca = ? WHERE usado_ts IS NULL AND caduca > ? AND fallos >= ?", (ahora, ahora, CODIGO_TV_FALLOS))
        conn.commit()
        return jsonify(error=CODIGO_TV_ERROR), 401
    auth.cerrar_sesion(conn, request.cookies.get(COOKIE))  # la cookie anterior, si había, deja de valer (como al entrar con contraseña)
    ip = ip_real()
    token = auth.crear_sesion(conn, u["id"], ip, f"Tele · {_agente_corto(request.headers.get('User-Agent', ''))}")
    auth.auditar(conn, u["nombre"], "tele_entro", "usuario", u["id"], None, {"codigo_id": acierto["id"]}, auth.ip_resumida(ip))
    conn.commit()
    resp = jsonify(usuario=u["nombre"], rol=u["rol"])
    _poner_cookie(resp, token)
    return resp


@app.post("/api/visto")
def visto() -> Response:
    """Marca que esta persona ya vio las novedades (hasta ahora). Cualquiera puede, también un lector;
    no se audita: solo guarda cuándo, para no mostrar dos veces lo mismo."""
    ahora = int(time.time() * 1000)
    conn = db()
    conn.execute("UPDATE usuarios SET visto_ts = ? WHERE id = ?", (ahora, g.usuario["id"]))
    conn.commit()
    return jsonify(visto=ahora)


_ID_CAMBIOS = re.compile(r"[0-9a-z.\-]{1,40}")


@app.post("/api/cambios-visto")
def cambios_visto() -> Response | tuple[Response, int]:
    """Marca que esta persona ya vio el aviso «Qué hay de nuevo» con ese `id` (el de la última entrada de `cambios.js`).
    Cualquiera puede, también un lector; no se audita (solo evita mostrar dos veces lo mismo)."""
    datos = request.get_json(silent=True) or {}
    ident = datos.get("id") if isinstance(datos, dict) else None
    if not isinstance(ident, str) or not _ID_CAMBIOS.fullmatch(ident):
        return jsonify(error="Identificador de cambios no válido."), 400
    conn = db()
    conn.execute("UPDATE usuarios SET cambios_visto = ? WHERE id = ?", (ident, g.usuario["id"]))
    conn.commit()
    return jsonify(cambios=ident)


# ----------------------------------------------------------------- avisos push
# Cada persona (también un lector) activa o apaga los avisos de SU dispositivo: solo toca sus propias suscripciones.
def _resp_push(prefs: dict[str, bool] | None, rol: str, horario: dict[str, int] | None = None, umbral: int | None = None) -> Response:
    cats = [{"id": c, "nombre": push.CATEGORIAS[c]["nombre"], "ayuda": push.CATEGORIAS[c]["ayuda"], "activo": prefs[c]}
            for c in push.categorias_de(rol)] if prefs is not None else []
    if prefs is None:
        return jsonify(suscrito=False, categorias=[])
    return jsonify(suscrito=True, categorias=cats, horario=horario or push.horario_defecto(), horario_defecto=push.horario_defecto(),
                   umbral_wallet=umbral or 0)


def _cuerpo_push() -> dict[str, Any] | None:
    body: Any = request.get_json(silent=True)
    return body if isinstance(body, dict) else None


@app.get("/api/push/clave")
def push_clave() -> Any:
    try:
        return jsonify(clave=push.clave_publica())
    except Exception:  # noqa: BLE001
        return jsonify(error="Los avisos no están disponibles en este servidor."), 503


@app.post("/api/push/estado")
def push_estado() -> Any:
    body = _cuerpo_push() or {}
    u = g.usuario
    return _resp_push(push.estado(db(), u["id"], u["rol"], body.get("endpoint")), u["rol"],
                      push.horario_dispositivo(db(), u["id"], body.get("endpoint")), push.umbral_dispositivo(db(), u["id"], body.get("endpoint")))


@app.post("/api/push/suscribir")
def push_suscribir() -> Any:
    body = _cuerpo_push()
    if body is None:
        return jsonify(error="Datos inválidos."), 400
    u = g.usuario
    try:
        prefs = push.suscribir(db(), u["id"], u["rol"], body.get("suscripcion"))
        s = body.get("suscripcion")
        ep = s.get("endpoint") if isinstance(s, dict) else None
        return _resp_push(prefs, u["rol"], push.horario_dispositivo(db(), u["id"], ep), push.umbral_dispositivo(db(), u["id"], ep))
    except ValueError as e:
        return jsonify(error=str(e)), 400


@app.put("/api/push/prefs")
def push_prefs() -> Any:
    body = _cuerpo_push()
    if body is None:
        return jsonify(error="Datos inválidos."), 400
    u = g.usuario
    try:
        endpoint = body.get("endpoint")
        if "horario" in body:  # el horario de este dispositivo (y, si vienen, también las categorías)
            push.guardar_horario(db(), u["id"], endpoint, body.get("horario"))
        if "umbral_wallet" in body:  # el monto de «retirar a tu wallet» (solo el admin tiene esa categoría)
            if u["rol"] != "admin":
                return jsonify(error="Solo el admin elige ese monto."), 403
            push.guardar_umbral(db(), u["id"], endpoint, body.get("umbral_wallet"))
        prefs = push.guardar_prefs(db(), u["id"], u["rol"], endpoint, body["prefs"]) if "prefs" in body \
            else push.estado(db(), u["id"], u["rol"], endpoint)
        return _resp_push(prefs, u["rol"], push.horario_dispositivo(db(), u["id"], endpoint), push.umbral_dispositivo(db(), u["id"], endpoint))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    except LookupError as e:
        return jsonify(error=str(e)), 404


@app.post("/api/push/prueba")
def push_prueba() -> Any:
    """Manda un aviso de prueba solo al dispositivo que lo pide (idea 143), con un mínimo de 30 s entre uno y otro."""
    body = _cuerpo_push() or {}
    try:
        return jsonify(push.probar(db(), g.usuario["id"], body.get("endpoint")))
    except LookupError as e:
        return jsonify(error=str(e)), 404
    except PermissionError as e:
        resp = jsonify(error=f"Espera {e} segundos antes de pedir otra prueba.")
        resp.headers["Retry-After"] = str(e)
        return resp, 429


@app.post("/api/push/baja")
def push_baja() -> Any:
    body = _cuerpo_push() or {}
    push.baja(db(), g.usuario["id"], body.get("endpoint"))
    return "", 204


# La voz del libro (idea 48): al avisar de una compra, una frase del paisaje. Rota por el id de la compra (no al azar: cada compra
# siempre dice la misma, y se puede probar). Nada de «compra ahora»: solo describe la montaña.
FRASES_PAISAJE = (
    "Hay un pino más al pie de la montaña.",
    "El sendero sube un poco más.",
    "Un farol más cerca en el camino.",
    "La montaña guarda otro paso.",
    "El campamento queda un poco más cerca.",
    "Los osos de la cumbre dan un saltito.",
)


def frase_paisaje(cid: int) -> str:
    return FRASES_PAISAJE[cid % len(FRASES_PAISAJE)]


def _avisar_movimiento(conn: sqlite3.Connection, antes: list[Mov], cid: int, nueva: dict[str, Any]) -> None:
    """Avisa de un movimiento nuevo a quien tenga esa categoría (y, en una compra, de la etapa o constancia que cruce)."""
    try:
        sats, quien_ = nueva["sats"], quien()
        if nueva["tipo"] == "venta":
            if nueva.get("nota") != "Comisión de retiro":  # la comisión de un traslado no es una novedad para la familia
                push.notificar(conn, "movimiento", "Libro DCA", f"{quien_} anotó una venta o gasto de {sats:,} sats", f"mov-{cid}",
                               bandeja=f"Se anotó una venta o gasto de {sats:,} sats.")
            return
        extra = "extra " if nueva.get("extra") else ""
        push.notificar(conn, "movimiento", "Libro DCA", f"{quien_} anotó una compra {extra}de {sats:,} sats. {frase_paisaje(cid)}", f"mov-{cid}",
                       bandeja=f"Se anotó una compra {extra}de {sats:,} sats. {frase_paisaje(cid)}")  # (69) la bandeja no dice quién
        saldo = sum(-s if tipo == "venta" else s for _f, _i, tipo, s in antes)
        if (m := ritmo.etapa_celebrada(saldo, saldo + sats)) is not None:
            # La destacada si fueron varias (un campamento o una principal antes que una intermedia; campamento 21), como la celebración.
            # Telegrama (idea 59): el aviso de etapa llega como en los viejos telegramas.
            push.notificar(conn, "hito", "Libro DCA", f"LLEGÓ A {ritmo.nombre_hito(m)} STOP SIGUE EL SENDERO STOP", f"hito-{cid}")
        fechas = [f for f, _i, tipo, _s in antes if tipo == "compra"]
        for k, (clase, valor) in enumerate(ritmo.constancia_cruzada(fechas, [*fechas, nueva["fecha"]])):
            que = f"{valor} compras" if clase == "compras" else ritmo.nombre_hito_meses(valor)
            push.notificar(conn, "hito", "Libro DCA", f"Constancia: {que}.", f"constancia-{cid}-{k}")
    except Exception as e:  # noqa: BLE001 — avisar es secundario: nunca debe romper la compra
        print(f"push: no se pudo preparar el aviso ({type(e).__name__}: {e})", flush=True)


@app.post("/api/clave")
def nueva_clave() -> Any:
    body: Any = request.get_json(silent=True)
    actual = body.get("actual") if isinstance(body, dict) else None
    nueva = body.get("nueva") if isinstance(body, dict) else None
    if not isinstance(actual, str) or not isinstance(nueva, str) or len(actual) > 256:
        return jsonify(error="Escribe la contraseña actual y la nueva."), 400
    conn = db()
    u = g.usuario
    claves = [auth.clave_usuario(u["nombre"])]
    if auth.espera(conn, claves):
        return jsonify(error="Demasiados intentos. Espera unos minutos."), 429
    if not _scrypt_sem.acquire(timeout=1):
        return jsonify(error="El servidor está ocupado. Intenta en unos segundos."), 503
    try:
        ok, _ = auth.verificar(actual, conn.execute("SELECT hash FROM usuarios WHERE id = ?", (u["id"],)).fetchone()["hash"])
    finally:
        _scrypt_sem.release()
    if not ok:
        auth.fallo(conn, claves[0])
        conn.commit()
        return jsonify(error="La contraseña actual no es correcta."), 400
    try:
        auth.cambiar_clave(conn, u["id"], nueva, u["nombre"], conservar=u["hash"])
    except ValueError as e:
        return jsonify(error=str(e)), 400
    return jsonify(ok=True)


# ------------------------------------------------------------- estado del sistema (ideas 53, 145, 46, 96, 74)
def chequeo_contable(conn: sqlite3.Connection) -> list[str]:
    """Reglas contables que deben cumplirse siempre (idea 46). Devuelve lo que NO cuadra, en texto; lista vacía = todo bien.
    Solo avisa: nunca corrige nada por su cuenta. El servidor valida los traslados al crearlos o anularlos, pero una venta, anular
    o editar una compra después pueden dejar la wallet con más sats de los que hay: aquí se detecta."""
    problemas: list[str] = []
    if fecha := saldo_negativo(movimientos(conn)):
        problemas.append(f"El saldo queda en negativo el {fecha}: hay ventas o gastos que no alcanzan con lo comprado hasta entonces.")
    tras = traslados_vigentes(conn)
    if falla := falla_traslados(conn, tras):
        problemas.append(f"Los traslados no cuadran con las compras. {falla}")
    if archivo := _saldo_archivado(conn, [], tras):
        problemas.append(archivo)
    # El saldo que se muestra en el reparto está acotado a cero. Aquí hace
    # falta el saldo real, también cuando la última operación fue una venta.
    cambios = {f: entradas - salidas for f, (entradas, salidas) in _cambios_exchange(conn).items()}
    for fecha, tid, sentido, sats, _wid in tras:
        if tid >= 0 and sentido in ("a_exchange", "a_wallet"):
            cambios[fecha] = cambios.get(fecha, 0) + (sats if sentido == "a_exchange" else -sats)
    saldo, inicio = 0, ""
    for dia, cambio in sorted(cambios.items()):
        saldo += cambio
        inicio = (inicio or dia) if saldo < 0 else ""
    if saldo < 0:
        problemas.append(f"En Quantfury faltan {-saldo:,} sats. Hay una diferencia sin conciliar desde el {inicio}.")
    # (70) La comisión de un traslado entre wallets sale de la wallet y del saldo a la vez: su gasto debe seguir ahí, con los mismos sats.
    for r in conn.execute(f"SELECT t.fecha, t.comision FROM traslados t LEFT JOIN compras c ON c.id = t.comision_id AND c.{VIGENTES} "
                          "AND c.tipo = 'venta' AND c.sats = t.comision WHERE t.anulada_ts IS NULL AND t.comision IS NOT NULL AND c.id IS NULL"):
        problemas.append(f"El traslado entre wallets del {r['fecha']} pagó {r['comision']:,} sats de comisión, pero su gasto ya no está.")
    return problemas


_TIPO_PUSH = (("fcm.googleapis.com", "Google (Chrome o Android)"), ("push.apple.com", "Apple (iPhone o Safari)"),
              ("push.services.mozilla.com", "Mozilla (Firefox)"), ("notify.windows.com", "Windows (Edge)"))


def _tipo_dispositivo(endpoint: str) -> str:
    return next((nombre for host, nombre in _TIPO_PUSH if host in endpoint), "otro")


def estado_sistema(conn: sqlite3.Connection) -> dict[str, Any]:
    """Todo lo que ve el admin en «Estado del sistema». Solo estados y fechas: ni claves, ni endpoints, ni contenido de las compras."""
    ahora = int(time.time())
    carpeta = os.environ.get("BACKUP_DIR", "/data/backups")
    ultimo = salud.ultimo_respaldo(carpeta)
    prueba = None
    try:
        marca = os.path.join(carpeta, ".restauracion")
        with open(marca) as f:
            prueba = {"ts": int(os.path.getmtime(marca)), "bien": " bien" in f.read()}
    except OSError:
        pass
    latido = _meta(conn, "avisos_latido")
    integ = (_meta(conn, "aviso_integridad") or "").split(":", 1)
    uso = shutil.disk_usage(os.path.dirname(DB_PATH) or ".")
    vaciar_metricas(conn)  # incluye lo que este proceso lleva contado
    desde = (ritmo.hoy_sv() - timedelta(days=6)).isoformat()
    metricas = [{"ruta": r["ruta"], "n": r["n"], "errores": r["errores"], "lentas": r["lentas"], "ms_medio": round(r["ms_total"] / r["n"]) if r["n"] else 0,
                 "ms_max": round(r["ms_max"])} for r in conn.execute(
        "SELECT ruta, SUM(n) AS n, SUM(errores) AS errores, SUM(lentas) AS lentas, SUM(ms_total) AS ms_total, MAX(ms_max) AS ms_max "
        "FROM metricas WHERE dia >= ? GROUP BY ruta ORDER BY n DESC LIMIT 20", (desde,))]
    return {
        "ahora": ahora, "version": VERSION, "commit": VERSION_GIT[:12], "esquema": version_esquema(conn),
        "respaldo": {"ultimo": int(ultimo) if ultimo else None, "ok": ultimo is not None and ahora - ultimo < 36 * 3600, "prueba": prueba},
        "avisos": {"latido": int(latido) if latido else None, "vivo": latido is not None and ahora - int(latido) < salud.LATIDO_MAX_SEGUNDOS},
        "integridad": {"estado": integ[0] if integ[0] in ("ok", "mal") else None, "cuando": integ[1] if len(integ) > 1 else None},
        "disco": {"libre": uso.free, "total": uso.total, "pct_libre": round(uso.free / uso.total * 100, 1) if uso.total else None},
        "cuentas": chequeo_contable(conn),
        "dispositivos": [{"usuario": r["nombre"], "tipo": _tipo_dispositivo(r["endpoint"]), "creado": r["creado"], "ultimo_ok": r["ultimo_ok"], "fallos": r["fallos"],
                          "categorias": [c for c, on in push.prefs_efectivas(r["prefs"], r["rol"]).items() if on]}
                         for r in conn.execute("SELECT u.nombre, u.rol, s.endpoint, s.creado, s.ultimo_ok, s.fallos, s.prefs FROM suscripciones s "
                                               "JOIN usuarios u ON u.id = s.usuario_id ORDER BY u.nombre, s.id")],
        "metricas": metricas,
        "errores": [dict(r) for r in conn.execute("SELECT ultimo, pantalla, mensaje, agente, usuario, n FROM errores_js ORDER BY ultimo DESC LIMIT 20")],
        "medidas": [_medida_json(r) for r in conn.execute(f"SELECT {MEDIDA_COLS} FROM medidas_aparato ORDER BY id DESC LIMIT ?", (MEDIDAS_MAX,))],
        "resguardo": resguardo(conn),
        "nodo": _nodo_sistema(),
    }


def _nodo_sistema() -> dict[str, Any]:
    """(Campamento 60) La fila «Nodo» de «Estado del sistema» (la del proceso `app`): si está configurado, si respondió el último intento,
    cuánto tardó, la altura y la edad del dato. Nunca la dirección ni las cabeceras."""
    e = estado_red()
    if not e["configurado"]:
        return {"configurado": False}
    return {"configurado": True, "responde": e["_responde"], "ms": e["_ms"], "altura": (e.get("bloque") or {}).get("altura"), "edad": e["edad"]}


@app.get("/api/sistema")
def ver_sistema() -> Any:
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo el admin ve el estado del sistema."), 403
    return jsonify(estado_sistema(db()))


# ------------------------------------------------- medir este aparato (campamento 24, idea 44)
# El admin abre /medir en un aparato (el iPhone, sobre todo): la app mide cuánto tardó en verse el saldo y, al pedirlo, cuántos fotogramas
# por segundo da al deslizar. Aquí solo se valida y se guarda: números en sus rangos, tres textos de una lista y el agente resumido que
# saca el servidor (nunca el texto completo, ni la IP, ni la cuenta). No se audita, como los errores del navegador y las métricas: es un
# dato del aparato, no del libro, y el Historial es para lo que cambia el libro o el acceso. Cuenta para el límite de escrituras.
MEDIDAS_MAX = 50
MEDIDA_COLS = ("id, creado, agente, instalada, saldo_ms, red_ms, fps, fps_escena, fps_peor, fps_p5, tirones, hz, duracion_ms, recorrido, "
               "efectos, ligero, tema, ancho, alto, dpr, memoria, nucleos, carga")
# (campo, entero?, mínimo, máximo, opcional)
_MEDIDA_NUMEROS: tuple[tuple[str, bool, float, float, bool], ...] = (
    ("saldo_ms", True, 0, 120_000, False), ("red_ms", True, 0, 120_000, True),
    ("fps", False, 0.5, 1000, False), ("fps_escena", False, 0.5, 1000, True), ("fps_peor", False, 0.1, 1000, False), ("fps_p5", False, 0.1, 1000, False),
    ("tirones", True, 0, 100_000, False), ("hz", True, 1, 1000, False), ("duracion_ms", True, 1000, 60_000, False), ("recorrido", True, 0, 1_000_000, False),
    ("ancho", True, 100, 20_000, False), ("alto", True, 100, 20_000, False), ("dpr", False, 0.25, 10, False),
    ("memoria", False, 0.1, 4096, True), ("nucleos", True, 1, 1024, True),
)
_MEDIDA_TEXTOS = {"efectos": ("todos", "esenciales", "ninguno"), "tema": ("claro", "oscuro"), "carga": ("navegar", "recargar", "historial", "otra")}


def parse_medida(body: Any) -> dict[str, Any]:
    """Valida una medida; ValueError con el motivo (en español) si algo no está en su rango."""
    if not isinstance(body, dict):
        raise ValueError("Medida inválida.")
    out: dict[str, Any] = {}
    for campo, entero, lo, hi, opcional in _MEDIDA_NUMEROS:
        v = body.get(campo)
        if v is None and opcional:
            out[campo] = None
            continue
        if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v) or not lo <= v <= hi or (entero and not float(v).is_integer()):
            raise ValueError(f"Medida inválida: «{campo}» debe ser {'un entero' if entero else 'un número'} entre {lo:g} y {hi:g}.")
        out[campo] = int(v) if entero else round(float(v), 2)
    for campo, valores in _MEDIDA_TEXTOS.items():
        v = body.get(campo, "otra" if campo == "carga" else None)
        if v not in valores:
            raise ValueError(f"Medida inválida: «{campo}» debe ser {', '.join(valores)}.")
        out[campo] = v
    for campo in ("ligero", "instalada"):
        v = body.get(campo, False)
        if not isinstance(v, bool):
            raise ValueError(f"Medida inválida: «{campo}» debe ser verdadero o falso.")
        out[campo] = int(v)
    return out


def _medida_json(r: sqlite3.Row) -> dict[str, Any]:
    return {**dict(r), "instalada": bool(r["instalada"]), "ligero": bool(r["ligero"])}


@app.post("/api/medidas")
def guardar_medida() -> Any:
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo quien administra el libro mide los aparatos."), 403
    try:
        m = parse_medida(request.get_json(silent=True))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    conn = db()
    m.update(creado=int(time.time()), agente=_agente_corto(request.headers.get("User-Agent", "")))
    cols = [c.strip() for c in MEDIDA_COLS.split(",") if c.strip() != "id"]
    cur = conn.execute(f"INSERT INTO medidas_aparato ({', '.join(cols)}) VALUES ({', '.join('?' * len(cols))})", [m[c] for c in cols])
    conn.execute("DELETE FROM medidas_aparato WHERE id NOT IN (SELECT id FROM medidas_aparato ORDER BY id DESC LIMIT ?)", (MEDIDAS_MAX,))
    conn.commit()
    return jsonify(_medida_json(conn.execute(f"SELECT {MEDIDA_COLS} FROM medidas_aparato WHERE id = ?", (cur.lastrowid,)).fetchone())), 201


@app.delete("/api/medidas")
def borrar_medidas() -> Any:
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo quien administra el libro borra las medidas."), 403
    conn = db()
    n = conn.execute("DELETE FROM medidas_aparato").rowcount
    conn.commit()
    return jsonify(quitados=n)


# ------------------------------------------------- revisión tranquila del respaldo (campamento 24, idea 36)
# Cada 180 días, una pregunta al admin (categoría push `resguardo`, apagada): ¿el respaldo de la wallet y la nota para la familia siguen
# donde los dejó? Revisar es mirarlo él mismo: la app NUNCA pide ni guarda la frase ni nada de la wallet, solo la fecha en que tocó
# «Revisado». Todo vive en `meta` (sin migración): `resguardo_revisado` (la última revisión), `resguardo_inicio` (cuándo se encendió el
# aviso en algún dispositivo; lo pone y lo quita `avisos._resguardo`; solo cuenta si nunca se revisó) y `aviso_resguardo` (el último
# aviso). Las fechas salen de
# `push.ahora()` (hora de El Salvador), así las pruebas pueden mover el reloj.
RESGUARDO_DIAS = 180
TEXTO_RESGUARDO = ("¿Tu respaldo de la wallet y la nota para tu familia siguen donde los dejaste? Cuando puedas, míralo tú y marca "
                   "«Revisado» en «Estado del sistema». La app no guarda nada de eso.")


def _ts_meta(conn: sqlite3.Connection, clave: str) -> int | None:
    v = _meta(conn, clave)
    try:
        return int(v) if v else None
    except ValueError:
        return None


def _dia_sv(ts: int) -> date:
    return datetime.fromtimestamp(ts, ritmo.ZONA).date()


def resguardo(conn: sqlite3.Connection) -> dict[str, Any]:
    """La regla de la revisión del respaldo, la misma para «Estado del sistema» y para el aviso (así la fecha que se ve es la que suena).
    El próximo aviso llega 180 días después del último «Revisado» (o del último aviso, si es más reciente: nunca más de uno cada 180 días).
    Si nunca se tocó «Revisado», en lugar de la revisión cuenta el día en que se encendió el aviso: así no suena el día del despliegue (viene
    apagado) ni el día en que se enciende. Sin ningún dispositivo con la categoría encendida no hay próximo aviso (`proximo` None)."""
    ahora = push.ahora()
    hoy = ritmo.hoy_sv(ahora)
    revisado = _ts_meta(conn, "resguardo_revisado")
    encendido = bool(push.destinatarios(conn, "resguardo"))
    # Solo sin ninguna revisión cuenta el día en que se encendió. Antes de la primera pasada de `avisos` (cada 2 minutos) aún no está
    # anotado: se cuenta desde ahora, que es lo que va a anotar.
    inicio = (_ts_meta(conn, "resguardo_inicio") or int(ahora.timestamp())) if encendido and not revisado else None
    base = max((t for t in (revisado, inicio, _ts_meta(conn, "aviso_resguardo")) if t), default=None)
    proximo = _dia_sv(base) + timedelta(days=RESGUARDO_DIAS) if encendido and base else None
    dias = (hoy - _dia_sv(revisado)).days if revisado else None
    return {"revisado": _dia_sv(revisado).isoformat() if revisado else None, "dias": dias, "cada": RESGUARDO_DIAS,
            "al_dia": dias is not None and dias < RESGUARDO_DIAS, "encendido": encendido, "proximo": proximo.isoformat() if proximo else None,
            "toca": proximo is not None and hoy >= proximo}


@app.post("/api/resguardo")
def marcar_resguardo() -> Any:
    """«Revisado»: anota (y audita) que hoy el admin miró su respaldo. Tocarlo otra vez el mismo día no cambia nada ni se audita dos veces.
    Lo que ya estaba guardado de noche para este aviso se descarta: no llega después de revisar."""
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo quien lleva el libro anota la revisión del respaldo."), 403
    conn = db()
    ahora = push.ahora()
    hoy = ritmo.hoy_sv(ahora)
    previo = _ts_meta(conn, "resguardo_revisado")
    antes = _dia_sv(previo) if previo else None
    if antes != hoy:
        _meta_poner(conn, "resguardo_revisado", str(int(ahora.timestamp())))
        conn.execute("DELETE FROM avisos_pendientes WHERE categoria = 'resguardo'")
        auth.auditar(conn, quien(), "resguardo_revisado", "libro", None, {"fecha": antes.isoformat()} if antes else None, {"fecha": hoy.isoformat()},
                     auth.ip_resumida(ip_real()))
        conn.commit()
    return jsonify({**resguardo(conn), "ya": antes == hoy})


@app.get("/api/auditoria")
def ver_auditoria() -> Any:
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo el admin ve el historial."), 403
    antes = request.args.get("antes", type=int) or 2**62
    rows = db().execute("SELECT * FROM auditoria WHERE id < ? ORDER BY id DESC LIMIT 100", (antes,)).fetchall()
    return jsonify([{**dict(r), "antes": json.loads(r["antes"]) if r["antes"] else None,
                     "despues": json.loads(r["despues"]) if r["despues"] else None} for r in rows])


def pico_saldo(movs: list[Mov]) -> int:
    """El saldo más alto que tuvo el libro, en el orden de las fechas (0 sin movimientos)."""
    saldo = pico = 0
    for _fecha, _id, tipo, sats in sorted(movs, key=lambda m: (m[0], m[2] == "venta", m[1])):
        saldo += -sats if tipo == "venta" else sats
        pico = max(pico, saldo)
    return pico


def _revisar_hitos(conn: sqlite3.Connection) -> None:
    # Al corregir también puede cambiar el saldo anterior a otra compra.
    # Retirar marcas imposibles, sin celebrar desde una edición ni confundir
    # una venta posterior con una corrección del máximo que ya se alcanzó.
    conn.execute(f"DELETE FROM hitos_celebrados WHERE meta > ? OR compra_id NOT IN "
                 f"(SELECT id FROM compras WHERE {VIGENTES} AND tipo = 'compra')", (pico_saldo(movimientos(conn)),))


def marcar_hito(conn: sqlite3.Connection, antes: list[Mov], cid: int, sats: int) -> dict[str, Any] | None:
    """(Campamento 59) Si la compra `cid` cruza por primera vez la etapa destacada, la marca (con las demás que cruce por primera vez) y
    devuelve la fiesta ({meta, rango}); si no, None. «Por primera vez»: ni ya marcada ni por debajo del saldo más alto que tuvo el libro
    antes (lo que se cruzó antes de existir la tabla, o con una venta de por medio). Va en la misma transacción que la compra."""
    saldo = sum(-s if tipo == "venta" else s for _f, _i, tipo, s in antes)
    m = ritmo.etapa_celebrada(saldo, saldo + sats)
    if m is None:
        return None
    pico, hechas = pico_saldo(antes), {r[0] for r in conn.execute("SELECT meta FROM hitos_celebrados")}
    nuevas = [x for x in ritmo.etapas_cruzadas(saldo, saldo + sats) if x > pico and x not in hechas]
    hoy = ritmo.hoy_sv().isoformat()
    conn.executemany("INSERT OR IGNORE INTO hitos_celebrados (meta, dia, compra_id) VALUES (?, ?, ?)", [(x, hoy, cid) for x in nuevas])
    return {"meta": m, "rango": ritmo.rango_etapa(m)} if m in nuevas else None


@app.get("/healthz")
def healthz() -> Response:
    db().execute("SELECT 1").fetchone()
    return jsonify(ok=True)


@app.get("/api/compras")
def listar() -> Response:
    rows = db().execute(f"SELECT {COLS} FROM compras WHERE {VIGENTES} ORDER BY fecha, id").fetchall()
    return jsonify([fila(r) for r in rows])


DURACION_RECIBO = 7 * 86400


def _consulta_envio(codigo: str) -> str:
    return hashlib.sha256(("consulta-envio:" + codigo).encode()).hexdigest()


@app.get("/api/envios/estado")
def estado_envio() -> Any:
    """Un comprobante de esta cuenta. Una ausencia no descarta un envío en curso."""
    if g.usuario["rol"] != "admin" or request.headers.get("X-Libro") != "1":
        return jsonify(error="Consulta no permitida."), 403
    codigo = request.headers.get("X-Recibo", "")
    if not re.fullmatch(r"[a-f0-9]{32}", codigo):
        return jsonify(error="Recibo inválido."), 400
    # Una sola lectura también distingue una anulación posterior. Compras
    # y traslados tienen contadores de filas independientes y pueden coincidir.
    fila = db().execute("""
        SELECT COALESCE(c.id, t.id) AS existe, COALESCE(c.anulada_ts, t.anulada_ts) AS anulada,
               r.gasto_id, g.anulada_ts AS gasto_anulado
        FROM consultas_envio q
        LEFT JOIN compras c ON q.traslado = 0 AND c.id = q.fila_id
        LEFT JOIN traslados t ON q.traslado = 1 AND t.id = q.fila_id
        LEFT JOIN recibos_retiro r ON r.traslado_id = t.id
        LEFT JOIN compras g ON g.id = r.gasto_id
        WHERE q.usuario_id = ? AND q.consulta = ? AND q.vence_ts > ?
    """, (g.usuario["id"], _consulta_envio(codigo), int(time.time()))).fetchone()
    if not fila or fila["existe"] is None:
        return jsonify(estado="sin-confirmar")
    anulado = fila["anulada"] is not None
    if fila["gasto_id"] and (fila["gasto_anulado"] is not None) != anulado:
        return jsonify(estado="parcial")
    return jsonify(estado="anulado" if anulado else "confirmado")


def _recuperar_envio(conn: sqlite3.Connection, cuerpo: Any, traslado: bool = False) -> Any:
    """Una misma intención de la misma cuenta. La reserva y el alta comparten transacción.
    Los clientes sin clave mantienen la API anterior. Una respuesta repetida no
    dispara otra vez avisos ni celebraciones. Se lee la fila vigente del libro."""
    clave = request.headers.get("Idempotency-Key")
    codigo = request.headers.get("X-Recibo")
    if codigo is not None and (not clave or not re.fullmatch(r"[a-f0-9]{32}", codigo) or clave == codigo):
        return jsonify(error="Recibo inválido."), 400
    if clave is None:
        # También sin clave, dos clientes no pueden gastar el mismo saldo entre la lectura y el alta.
        conn.execute("BEGIN IMMEDIATE")
        return None
    if not re.fullmatch(r"[a-f0-9]{32}", clave):
        return jsonify(error="Clave de envío inválida."), 400
    datos = json.dumps([request.path, cuerpo], sort_keys=True, separators=(",", ":"))
    huella = hashlib.sha256(datos.encode()).hexdigest()
    usuario = g.usuario["id"]
    conn.execute("BEGIN IMMEDIATE")
    recibo = conn.execute("SELECT huella, fila_id FROM envios WHERE usuario_id = ? AND clave = ?", (usuario, clave)).fetchone()
    if not recibo:
        if codigo:
            consulta = _consulta_envio(codigo)
            if conn.execute("SELECT 1 FROM consultas_envio WHERE usuario_id = ? AND consulta = ?", (usuario, consulta)).fetchone():
                return jsonify(error="Este recibo ya se usó. Revisa Movimientos."), 409
            g.consulta_envio = (usuario, consulta, int(traslado))
        g.envio = (usuario, clave, huella)
        return None
    if recibo["huella"] != huella:
        return jsonify(error="Este envío ya se usó con otros datos. Revisa Movimientos."), 409
    if traslado:
        row = conn.execute(f"SELECT {TRAS_COLS} FROM traslados WHERE id = ? AND {VIGENTES}", (recibo["fila_id"],)).fetchone()
    else:
        row = conn.execute(f"SELECT {COLS} FROM compras WHERE id = ? AND {VIGENTES}", (recibo["fila_id"],)).fetchone()
    if not row:
        return jsonify(error="Se guardó y luego se anuló. Revisa Movimientos."), 409
    resultado = fila_traslado(row) if traslado else fila(row)
    if traslado:
        cid = row["comision_id"]
        if isinstance(cuerpo, dict) and cuerpo.get("gasto_retiro"):
            vinculo = conn.execute("SELECT gasto_id FROM recibos_retiro WHERE traslado_id = ?", (row["id"],)).fetchone()
            if not vinculo:
                return jsonify(error="Comprueba el retiro y su comisión en Movimientos."), 409
            cid = vinculo["gasto_id"]
        if cid:
            gasto = conn.execute(f"SELECT {COLS} FROM compras WHERE id = ? AND {VIGENTES}", (cid,)).fetchone()
            if not gasto:
                return jsonify(error="La comisión se anuló. Revisa Movimientos."), 409
            resultado["gasto"] = fila(gasto)
    return jsonify(resultado), 200


def _guardar_envio(conn: sqlite3.Connection, identificador: int) -> None:
    if g.get("envio"):
        conn.execute("INSERT INTO envios(usuario_id, clave, huella, fila_id) VALUES (?,?,?,?)", (*g.envio, identificador))
    if g.get("consulta_envio"):
        ahora = int(time.time())
        conn.execute("DELETE FROM consultas_envio WHERE vence_ts <= ?", (ahora,))
        conn.execute("INSERT INTO consultas_envio(usuario_id, consulta, traslado, fila_id, vence_ts) VALUES (?,?,?,?,?)",
                     (*g.consulta_envio, identificador, ahora + DURACION_RECIBO))


def _origen_reposicion(conn: sqlite3.Connection, body: dict[str, Any], datos: dict[str, Any], *, traslado: bool = False) -> sqlite3.Row | None:
    """El botón Deshacer repone una anulación específica. Una nueva alta normal puede ser idéntica.
    La lectura, la validación y el alta comparten la reserva de escritura de _recuperar_envio."""
    if "reponer_de" not in body:
        return None
    anterior = body["reponer_de"]
    if type(anterior) is not int or not 0 < anterior < 2**63:
        raise ValueError("El movimiento de origen no es válido.")
    tabla = "traslados" if traslado else "compras"
    origen = conn.execute(f"SELECT * FROM {tabla} WHERE id = ? AND anulada_ts IS NOT NULL", (anterior,)).fetchone()
    if origen is None or conn.execute(f"SELECT 1 FROM {tabla} WHERE reponer_de = ?", (anterior,)).fetchone():
        raise ValueError("Ya no se puede deshacer esta anulación. Revisa Movimientos.")
    if conn.execute(f"SELECT 1 FROM {tabla} WHERE referencia = ? AND {VIGENTES}", (origen["referencia"],)).fetchone():
        raise ValueError("Ese movimiento ya se repuso. Revisa Movimientos.")
    if not traslado and conn.execute("SELECT 1 FROM traslados WHERE comision_id = ?", (anterior,)).fetchone():
        raise ValueError("La comisión se repone junto con su traslado.")
    if any(origen[k] != valor for k, valor in datos.items()):
        raise ValueError("Los datos cambiaron. Revisa Movimientos antes de volver a anotar.")
    return origen


def _vincular_reposicion(conn: sqlite3.Connection, nueva: dict[str, Any], origen: sqlite3.Row | None, *, traslado: bool = False) -> dict[str, Any]:
    """Guardar la relación en la propia fila y en la auditoría. El índice único protege también las reposiciones anuladas."""
    if origen is None:
        return nueva
    tabla = "traslados" if traslado else "compras"
    conn.execute(f"UPDATE {tabla} SET reponer_de = ?, referencia = ? WHERE id = ?", (origen["id"], origen["referencia"], nueva["id"]))
    return {**nueva, "reponer_de": origen["id"]}


@app.post("/api/compras")
def crear() -> Any:
    body: Any = request.get_json(silent=True)
    if (respuesta := _recuperar_envio(db(), body)) is not None:
        return respuesta
    try:
        c = parse_compra(body)
        txid = parse_txid(body.get("txid"))
        tipo = parse_tipo(body.get("tipo"))
        nota = parse_nota(body.get("nota"))
        extra = parse_extra(body.get("extra"), tipo)
        etiquetas = parse_etiquetas(body.get("etiquetas"))
        destino = parse_destino(body.get("destino"))
        conn = db()
        wid = parse_wallet_mov(conn, body.get("wallet_id"), destino)
    except WalletNoDisponible as e:
        return _rechazo_saldo(str(e))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    try:
        origen = _origen_reposicion(conn, body, dict(fecha=c[0], monto=c[1], sats=c[3], tipo=tipo, nota=nota, txid=txid,
                                                     extra=extra, etiquetas=etiquetas, destino=destino, wallet_id=wid))
    except ValueError as e:
        return jsonify(error=str(e)), 409
    if origen:
        c = (c[0], c[1], origen["precio"], c[3])  # también compras antiguas introducidas por precio
    if tipo == "venta" and (falla := saldo_negativo(movimientos(conn) + [(c[0], 10**12, "venta", c[3])])):
        return _rechazo_saldo(_error_saldo(falla))
    # Una venta o gasto desde una wallet no puede dejarla en negativo, ni ese día ni después (los traslados que salen de ella siguen).
    if tipo == "venta" and destino == "billetera" and (falla_w := _falla_con_cambio(conn, lambda: insertar(conn, c, None, "venta", None, 0, None, destino, wid))):
        return _rechazo_saldo(falla_w)
    antes = movimientos(conn)
    cid = insertar(conn, c, txid, tipo, nota, extra, etiquetas, destino, wid)
    nueva = fila(conn.execute(f"SELECT {COLS} FROM compras WHERE id = ?", (cid,)).fetchone())
    _guardar_envio(conn, cid)
    auth.auditar(conn, quien(), "alta", "compra", cid, None, _vincular_reposicion(conn, nueva, origen), auth.ip_resumida(ip_real()))
    fiesta = marcar_hito(conn, antes, cid, c[3]) if tipo == "compra" else None  # (59) la marca, en la misma transacción que la compra
    conn.commit()
    push.vigilar_tx(conn, txid)
    _avisar_movimiento(conn, antes, cid, nueva)
    rep = txid_repetido(conn, txid, cid)
    tras = txid_en_traslado(conn, txid)
    return jsonify({**nueva, **({"txid_repetido": rep} if rep else {}), **({"txid_en_traslado": tras} if tras else {}),
                    **({"fiesta": fiesta} if fiesta else {})}), 201


def _comprobar_revision(body: Any, previa: sqlite3.Row) -> Any:
    # Los clientes anteriores no enviaban revisión. Una vez presente, nunca
    # aceptar una revisión mal formada como si no se hubiera enviado.
    if not isinstance(body, dict):
        return jsonify(error="Solicitud inválida."), 400
    if "revision" not in body:
        return None
    if type(body["revision"]) is not int or body["revision"] < 0:
        return jsonify(error="Revisión inválida."), 400
    if body["revision"] != previa["revision"]:
        return jsonify(error="Este movimiento cambió en otro dispositivo. Ábrelo de nuevo antes de guardar."), 409
    return None


@app.patch("/api/compras/<int:cid>")
def editar_nota(cid: int) -> Any:
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or set(body) != {"nota", "nota_anterior"}:
        return jsonify(error="Indica solo la nota y su valor anterior."), 400
    try:
        nota = parse_nota(body["nota"])
        anterior = parse_nota(body["nota_anterior"])
    except ValueError as e:
        return jsonify(error=str(e)), 400
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    previa = conn.execute(f"SELECT {COLS} FROM compras WHERE id = ? AND {VIGENTES}", (cid,)).fetchone()
    if not previa:
        return jsonify(error="La compra no existe."), 404
    if anterior != previa["nota"]:
        return jsonify(error="La nota cambió en otro dispositivo. Vuelve a abrirla."), 409
    if nota == anterior:
        return jsonify(fila(previa))
    conn.execute("UPDATE compras SET nota = ?, revision = revision + 1 WHERE id = ?", (nota, cid))
    nueva = fila(conn.execute(f"SELECT {COLS} FROM compras WHERE id = ?", (cid,)).fetchone())
    auth.auditar(conn, quien(), "edicion", "compra", cid, fila(previa), nueva, auth.ip_resumida(ip_real()))
    conn.commit()
    return jsonify(nueva)


@app.put("/api/compras/<int:cid>")
def editar(cid: int) -> Any:
    body: Any = request.get_json(silent=True)
    try:
        fecha, monto, precio, sats = parse_compra(body)
        txid = parse_txid(body.get("txid")) if "txid" in body else None
        tipo = parse_tipo(body.get("tipo")) if "tipo" in body else None
        nota = parse_nota(body.get("nota")) if "nota" in body else None
        extra = parse_extra(body.get("extra"), tipo or "compra") if "extra" in body else None
        etiquetas = parse_etiquetas(body.get("etiquetas")) if "etiquetas" in body else None
        destino = parse_destino(body.get("destino")) if "destino" in body else None
    except ValueError as e:
        return jsonify(error=str(e)), 400
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    previa = conn.execute(f"SELECT {COLS} FROM compras WHERE id = ? AND {VIGENTES}", (cid,)).fetchone()
    if not previa:
        return jsonify(error="La compra no existe."), 404
    if (error := _comprobar_revision(body, previa)) is not None:
        return error
    if destino is None:  # un cliente que no manda el campo conserva dónde están los sats
        destino = previa["destino"] or "exchange"
    # La wallet: la que venga; si no viene, la de antes mientras siga en la billetera (cambiar a la billetera sin decir cuál es «Mi wallet»).
    # Al editar, una wallet archivada que ya era la de este movimiento se conserva.
    previa_w = previa["wallet_id"] if previa["destino"] == "billetera" else None
    try:
        wid = (parse_wallet_mov(conn, body.get("wallet_id"), destino, previa_w) if "wallet_id" in body
               else previa_w if destino == "billetera" and previa["destino"] == "billetera" else None)
    except WalletNoDisponible as e:
        return _rechazo_saldo(str(e))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    if "txid" not in body:  # un cliente que no manda el campo no borra el TXID guardado
        txid = previa["txid"]
    if tipo is None:
        tipo = previa["tipo"]
    if "nota" not in body:
        nota = previa["nota"]
    if extra is None:
        extra = previa["extra"]
    if "etiquetas" not in body:  # un cliente que no manda el campo no borra las etiquetas guardadas
        etiquetas = previa["etiquetas"]
    # (70) La comisión de red de un traslado entre wallets ya sale de su wallet por la pierna del traslado: su gasto sigue en el exchange
    # (si saliera también de una wallet, contaría dos veces) y su fecha y sus sats son los del traslado.
    if (fecha, sats, tipo, destino, wid) != (previa["fecha"], previa["sats"], previa["tipo"], previa["destino"] or "exchange", previa_w) and traslado_de_comision(conn, cid):
        return jsonify(error="Este gasto es la comisión de red de un traslado entre wallets: su fecha, sus sats y de dónde salen son los del "
                             "traslado (anula el traslado y anótalo otra vez)."), 400
    if tipo == "venta":
        if extra and "extra" in body:
            return jsonify(error="Solo una compra puede ser extra."), 400
        extra = 0  # una venta nunca es extra
    otros = [m for m in movimientos(conn) if m[1] != cid]
    if falla := saldo_negativo(otros + [(fecha, cid, tipo, sats)]):
        return _rechazo_saldo(_error_saldo(falla))
    if (previa["destino"] == "billetera" or destino == "billetera") and (falla_t := _falla_con_edicion(conn, cid, fecha, sats, tipo, destino, wid)):
        return _rechazo_saldo(f"No se puede cambiar así: una wallet se quedaría sin sats. {falla_t}")
    conn.execute("UPDATE compras SET fecha = ?, monto = ?, precio = ?, sats = ?, txid = ?, tipo = ?, nota = ?, extra = ?, etiquetas = ?, destino = ?, "
                 "wallet_id = ?, revision = revision + 1 WHERE id = ?", (fecha, monto, precio, sats, txid, tipo, nota, extra, etiquetas, destino, wid, cid))
    if (fecha, tipo, sats) != (previa["fecha"], previa["tipo"], previa["sats"]):
        _revisar_hitos(conn)
    nueva = fila(conn.execute(f"SELECT {COLS} FROM compras WHERE id = ?", (cid,)).fetchone())
    auth.auditar(conn, quien(), "edicion", "compra", cid, fila(previa), nueva, auth.ip_resumida(ip_real()))
    conn.commit()
    push.vigilar_tx(conn, txid)
    rep = txid_repetido(conn, txid, cid)
    tras = txid_en_traslado(conn, txid)
    return jsonify({**nueva, **({"txid_repetido": rep} if rep else {}), **({"txid_en_traslado": tras} if tras else {})})


@app.get("/api/traslados")
def listar_traslados() -> Response:
    rows = db().execute(f"SELECT {TRAS_COLS} FROM traslados WHERE anulada_ts IS NULL ORDER BY fecha, id").fetchall()
    return jsonify([fila_traslado(r) for r in rows])


@app.get("/api/anulados")
def listar_anulados() -> Any:
    """(481) El baúl: lo anulado, de lo último a lo primero. La comisión de un traslado anulado va con él, no aparte. Solo quien anota."""
    if (e := _solo_admin()) is not None:
        return e
    conn = db()
    compras = conn.execute(f"SELECT {COLS}, anulada_ts FROM compras WHERE anulada_ts IS NOT NULL AND id NOT IN "
                           "(SELECT comision_id FROM traslados WHERE comision_id IS NOT NULL) ORDER BY anulada_ts DESC, id DESC LIMIT 300").fetchall()
    traslados = conn.execute(f"SELECT {TRAS_COLS}, anulada_ts FROM traslados WHERE anulada_ts IS NOT NULL ORDER BY anulada_ts DESC, id DESC LIMIT 300").fetchall()
    return jsonify(compras=[{**fila(r), "anulada_ts": r["anulada_ts"]} for r in compras],
                   traslados=[{**fila_traslado(r), "anulada_ts": r["anulada_ts"]} for r in traslados])


@app.get("/api/wallets")
def listar_wallets() -> Response:
    """Las wallets además de la principal (también las archivadas, para poder nombrar traslados viejos). Las ven todos, como los traslados."""
    conn = db()
    saldos = saldos_wallets(traslados_vigentes(conn))
    return jsonify([{"id": r["id"], "nombre": r["nombre"], "archivada": bool(r["archivada"]), "sats": max(0, saldos.get(r["id"], 0))}
                    for r in conn.execute("SELECT id, nombre, archivada FROM wallets ORDER BY id")])


@app.post("/api/wallets")
def crear_wallet() -> Any:
    if (e := _solo_admin()) is not None:
        return e
    body = request.get_json(silent=True)
    try:
        nombre = parse_nombre_wallet(body.get("nombre") if isinstance(body, dict) else None)
    except ValueError as err:
        return jsonify(error=str(err)), 400
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    if _clave_wallet(nombre) == _clave_wallet(PRINCIPAL) or wallet_por_nombre(conn, nombre):
        return jsonify(error="Ya tienes una wallet con ese nombre."), 400
    if conn.execute("SELECT COUNT(*) FROM wallets WHERE archivada IS NULL").fetchone()[0] >= MAX_WALLETS:
        return jsonify(error=f"Ya tienes {MAX_WALLETS} wallets además de la principal. Archiva alguna antes de añadir otra."), 400
    cur = conn.execute("INSERT INTO wallets (nombre, nombre_clave, creado) VALUES (?, ?, ?)", (nombre, _clave_wallet(nombre), int(time.time())))
    wid = int(cur.lastrowid or 0)
    auth.auditar(conn, quien(), "wallet_creada", "wallet", wid, None, {"nombre": nombre}, auth.ip_resumida(ip_real()))
    conn.commit()
    return jsonify(id=wid, nombre=nombre, archivada=False, sats=0), 201


@app.patch("/api/wallets/<int:wid>")
def renombrar_wallet(wid: int) -> Any:
    """Renombrar o reactivar sin cambiar el id que sigue la historia."""
    if (e := _solo_admin()) is not None:
        return e
    body = request.get_json(silent=True)
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    if isinstance(body, dict) and set(body) == {"archivada"} and body["archivada"] is False:
        f = conn.execute("SELECT nombre, archivada FROM wallets WHERE id = ?", (wid,)).fetchone()
        if not f:
            return jsonify(error="Esa wallet no existe."), 404
        if f["archivada"] is not None:
            if conn.execute("SELECT COUNT(*) FROM wallets WHERE archivada IS NULL").fetchone()[0] >= MAX_WALLETS:
                return jsonify(error=f"Ya tienes {MAX_WALLETS} wallets activas. Archiva una antes de reactivar esta."), 409
            conn.execute("UPDATE wallets SET archivada = NULL WHERE id = ?", (wid,))
            auth.auditar(conn, quien(), "wallet_reactivada", "wallet", wid, {"archivada": True},
                         {"nombre": f["nombre"], "archivada": False}, auth.ip_resumida(ip_real()))
        saldo = saldos_wallets(traslados_vigentes(conn)).get(wid, 0)
        conn.commit()
        return jsonify(id=wid, nombre=f["nombre"], archivada=False, sats=max(0, saldo))
    try:
        nombre = parse_nombre_wallet(body.get("nombre") if isinstance(body, dict) else None)
    except ValueError as err:
        return jsonify(error=str(err)), 400
    f = conn.execute("SELECT id, nombre FROM wallets WHERE id = ? AND archivada IS NULL", (wid,)).fetchone()
    if not f:
        return jsonify(error="Esa wallet no existe o ya está archivada."), 404
    otra = wallet_por_nombre(conn, nombre)
    if _clave_wallet(nombre) == _clave_wallet(PRINCIPAL) or (otra and otra["id"] != wid):
        return jsonify(error="Ya tienes una wallet con ese nombre."), 400
    if nombre != f["nombre"]:
        conn.execute("UPDATE wallets SET nombre = ?, nombre_clave = ? WHERE id = ?", (nombre, _clave_wallet(nombre), wid))
        auth.auditar(conn, quien(), "wallet_renombrada", "wallet", wid, {"nombre": f["nombre"]}, {"nombre": nombre}, auth.ip_resumida(ip_real()))
        conn.commit()
    return jsonify(id=wid, nombre=nombre)


@app.delete("/api/wallets/<int:wid>")
def archivar_wallet(wid: int) -> Any:
    """Archivar: deja de recibir traslados, pero su historia se conserva. Solo si ya no tiene sats."""
    if (e := _solo_admin()) is not None:
        return e
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    f = conn.execute("SELECT id, nombre FROM wallets WHERE id = ? AND archivada IS NULL", (wid,)).fetchone()
    if not f:
        return jsonify(error="Esa wallet no existe o ya está archivada."), 404
    queda = saldos_wallets(traslados_vigentes(conn)).get(wid, 0)
    if queda < 0:
        return jsonify(error=f"En «{f['nombre']}» faltan {-queda:,} sats. Cuadra el saldo antes de archivarla."), 409
    if queda > 0:
        return jsonify(error=f"«{f['nombre']}» todavía tiene {queda:,} sats. Anota un traslado de vuelta al exchange o a otra wallet antes de archivarla."), 409
    conn.execute("UPDATE wallets SET archivada = ?, archivar_pendiente = 0 WHERE id = ?", (int(time.time()), wid))
    auth.auditar(conn, quien(), "wallet_archivada", "wallet", wid, {"nombre": f["nombre"]}, None, auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


# ------------------------------------------------- mensajes en la bandera y cápsulas selladas (campamento 15)
HITOS_MENSAJE = tuple(10**n for n in range(5, 13))  # los campamentos: 100k, 1M, 10M… 1,000 BTC
MAX_MENSAJE, MAX_CARTA, MAX_CAPSULAS = 160, 1000, 20
MAX_SATS = 21_000_000 * 10**8


def saldo_actual(conn: sqlite3.Connection) -> int:
    return max(0, sum(-s if tipo == "venta" else s for _f, _i, tipo, s in movimientos(conn)))


def parse_mensaje(v: Any) -> str:
    """Una frase de hasta 160 caracteres, en una sola línea. Vacía = borrar el mensaje."""
    if v is None:
        return ""
    if not isinstance(v, str):
        raise ValueError("Mensaje inválido.")
    t = " ".join("".join(ch for ch in v if ch.isprintable() or ch in "\t\n").split())
    if len(t) > MAX_MENSAJE:
        raise ValueError(f"El mensaje admite hasta {MAX_MENSAJE} caracteres.")
    return t


def parse_carta(v: Any) -> str:
    """El texto de una carta: hasta 1,000 caracteres; se conservan los saltos de línea (pero no más de uno en blanco seguido)."""
    if not isinstance(v, str):
        raise ValueError("Escribe la carta.")
    lineas = ["".join(ch for ch in ln if ch.isprintable() or ch == "\t").rstrip() for ln in v.replace("\r", "").split("\n")]
    t = re.sub(r"\n{3,}", "\n\n", "\n".join(lineas)).strip()
    if not t:
        raise ValueError("Escribe la carta.")
    if len(t) > MAX_CARTA:
        raise ValueError(f"La carta admite hasta {MAX_CARTA} caracteres.")
    return t


@app.get("/api/mensajes")
def listar_mensajes() -> Response:
    """Las frases de las banderas. Las ven todos, pero la de un campamento que aún no alcanzas llega sellada (sin texto): es una sorpresa."""
    conn = db()
    admin = g.usuario["rol"] == "admin"
    saldo = saldo_actual(conn)
    out = []
    for r in conn.execute("SELECT hito, texto, por FROM mensajes_bandera ORDER BY hito"):
        visible = admin or saldo >= r["hito"]
        out.append({"hito": r["hito"], "sellado": not visible, "texto": r["texto"] if visible else None, "por": r["por"]})
    return jsonify(out)


@app.put("/api/mensajes/<int:hito>")
def guardar_mensaje(hito: int) -> Any:
    if (e := _solo_admin()) is not None:
        return e
    if hito not in HITOS_MENSAJE:
        return jsonify(error="Ese campamento no existe."), 400
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or "texto" not in body:
        return jsonify(error="Falta el mensaje. Envía el campo vacío para quitarlo."), 400
    try:
        texto = parse_mensaje(body["texto"])
        if not texto and body["texto"]:
            raise ValueError("Escribe un mensaje o pulsa «Quitar».")
    except ValueError as err:
        return jsonify(error=str(err)), 400
    conn = db()
    antes = conn.execute("SELECT texto FROM mensajes_bandera WHERE hito = ?", (hito,)).fetchone()
    if not texto:
        conn.execute("DELETE FROM mensajes_bandera WHERE hito = ?", (hito,))
    else:
        conn.execute("INSERT INTO mensajes_bandera (hito, texto, actualizado, por) VALUES (?, ?, ?, ?) "
                     "ON CONFLICT(hito) DO UPDATE SET texto = excluded.texto, actualizado = excluded.actualizado, por = excluded.por",
                     (hito, texto, int(time.time()), quien()))
    auth.auditar(conn, quien(), "mensaje_bandera", "campamento", hito, {"texto": antes["texto"]} if antes else None, {"texto": texto} if texto else None,
                 auth.ip_resumida(ip_real()))
    conn.commit()
    return jsonify(hito=hito, texto=texto or None)


# (573) Cada quien, también un lector, sella la suya y solo quien la selló la anula. Mientras está sellada, el texto no sale de aquí para nadie: ni para quien
# la escribió. `mia` y `anota` (si la escribió quien lleva el libro) es todo lo que la página necesita saber de su autor.
_SQL_CAPSULA = """SELECT c.id, c.texto, c.abre_fecha, c.abre_sats, c.creado, c.autor, c.abierta_ts, c.anulada_ts, COALESCE(u.rol = 'admin', 0) AS anota
    FROM capsulas c LEFT JOIN usuarios u ON u.nombre = c.autor"""
VUELVE_A_SELLAR = 600  # segundos para arrepentirse de haberla anulado


def _capsula_json(r: sqlite3.Row, saldo: int, hoy: str) -> dict[str, Any]:
    abierta = bool(r["abierta_ts"]) or (r["abre_fecha"] is not None and hoy >= r["abre_fecha"]) or (r["abre_sats"] is not None and saldo >= r["abre_sats"])
    return {"id": r["id"], "abre_fecha": r["abre_fecha"], "abre_sats": r["abre_sats"], "creado": r["creado"], "autor": r["autor"], "mia": r["autor"] == quien(),
            "anota": bool(r["anota"]), "abierta": abierta, "abierta_ts": r["abierta_ts"], "texto": r["texto"] if abierta else None}


@app.get("/api/capsulas")
def listar_capsulas() -> Response:
    """Las cartas selladas. Las ven todos; el texto solo llega cuando la carta ya se abrió, también a quien la escribió."""
    conn = db()
    saldo, hoy = saldo_actual(conn), ritmo.hoy_sv().isoformat()
    out = []
    for r in conn.execute(f"{_SQL_CAPSULA} WHERE c.anulada_ts IS NULL ORDER BY c.id").fetchall():
        c = _capsula_json(r, saldo, hoy)
        if c["abierta"] and not r["abierta_ts"]:  # primera vez que se ve abierta: queda abierta aunque el saldo luego baje
            ahora = int(time.time())
            conn.execute("UPDATE capsulas SET abierta_ts = ? WHERE id = ? AND abierta_ts IS NULL", (ahora, r["id"]))
            c["abierta_ts"] = ahora
        out.append(c)
    conn.commit()
    return jsonify(out)


def _abre_despues(conn: sqlite3.Connection, fecha: Any, sats: Any) -> None:
    """Cuándo se abre una carta: una fecha futura o un saldo por alcanzar, una de las dos."""
    if (fecha is None) == (sats is None):
        raise ValueError("Elige cuándo se abre: una fecha o un saldo.")
    if fecha is not None:
        if not isinstance(fecha, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", fecha):
            raise ValueError("Fecha inválida.")
        d = date.fromisoformat(fecha)
        if d <= ritmo.hoy_sv():
            raise ValueError("La fecha tiene que ser futura.")
        if d > ritmo.hoy_sv() + timedelta(days=366 * 40):
            raise ValueError("Esa fecha queda demasiado lejos.")
        return
    if isinstance(sats, bool) or not isinstance(sats, int) or sats <= 0 or sats > MAX_SATS:
        raise ValueError("Saldo inválido.")
    if sats <= saldo_actual(conn):
        raise ValueError("El libro ya tiene ese saldo: elige uno más arriba.")


def _sella(conn: sqlite3.Connection, texto: str, fecha: str | None, sats: int | None) -> Any:
    if conn.execute("SELECT COUNT(*) FROM capsulas WHERE anulada_ts IS NULL AND abierta_ts IS NULL AND autor = ?", (quien(),)).fetchone()[0] >= MAX_CAPSULAS:
        return jsonify(error=f"Ya tienes {MAX_CAPSULAS} cartas selladas. Espera a que se abra alguna."), 400
    cur = conn.execute("INSERT INTO capsulas (texto, abre_fecha, abre_sats, creado, autor) VALUES (?, ?, ?, ?, ?)", (texto, fecha, sats, int(time.time()), quien()))
    cid = int(cur.lastrowid or 0)
    auth.auditar(conn, quien(), "capsula_sellada", "capsula", cid, None, {"abre_fecha": fecha, "abre_sats": sats, "largo": len(texto)}, auth.ip_resumida(ip_real()))
    conn.commit()
    r = conn.execute(f"{_SQL_CAPSULA} WHERE c.id = ?", (cid,)).fetchone()
    return jsonify(_capsula_json(r, saldo_actual(conn), ritmo.hoy_sv().isoformat())), 201


@app.post("/api/capsulas")
def sellar_capsula() -> Any:
    """Cada quien sella la suya, también un lector."""
    body: Any = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify(error="Datos inválidos."), 400
    conn = db()
    try:
        texto = parse_carta(body.get("texto"))
        _abre_despues(conn, body.get("abre_fecha"), body.get("abre_sats"))
    except ValueError as err:
        return jsonify(error=str(err)), 400
    return _sella(conn, texto, body.get("abre_fecha"), body.get("abre_sats"))


@app.post("/api/capsulas/<int:cid>/sellar")
def volver_a_sellar(cid: int) -> Any:
    """«Deshacer» tras anular: se sella otra igual sin que el texto viaje. Solo quien la escribió y solo un rato."""
    conn = db()
    r = conn.execute(f"{_SQL_CAPSULA} WHERE c.id = ? AND c.autor = ? AND c.anulada_ts > ? AND c.abierta_ts IS NULL", (cid, quien(), int(time.time()) - VUELVE_A_SELLAR)).fetchone()
    if not r:
        return jsonify(error="Esa carta ya no se puede volver a sellar."), 404
    try:
        _abre_despues(conn, r["abre_fecha"], r["abre_sats"])
    except ValueError as err:
        return jsonify(error=str(err)), 400
    return _sella(conn, r["texto"], r["abre_fecha"], r["abre_sats"])


@app.delete("/api/capsulas/<int:cid>")
def anular_capsula(cid: int) -> Any:
    """Una carta aún sellada la anula quien la escribió (queda la fila). Una ya abierta es parte de la historia: no."""
    conn = db()
    r = conn.execute(f"{_SQL_CAPSULA} WHERE c.id = ? AND c.anulada_ts IS NULL", (cid,)).fetchone()
    if not r:
        return jsonify(error="Esa carta no existe."), 404
    if r["autor"] != quien():
        return jsonify(error="Esa carta es de otra persona: solo quien la selló puede anularla."), 403
    if _capsula_json(r, saldo_actual(conn), ritmo.hoy_sv().isoformat())["abierta"]:
        return jsonify(error="Esa carta ya se abrió: es parte de la historia y no se borra."), 409
    conn.execute("UPDATE capsulas SET anulada_ts = ? WHERE id = ?", (int(time.time()), cid))
    auth.auditar(conn, quien(), "capsula_anulada", "capsula", cid, {"abre_fecha": r["abre_fecha"], "abre_sats": r["abre_sats"]}, None, auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


# ------------------------------------------------- la apacheta y los cumpleaños (campamento 15B)
@app.get("/api/piedritas")
def listar_piedritas() -> Response:
    """Las piedritas que los lectores dejaron en las compras vigentes. Las ven todos (quién la dejó y cuándo)."""
    rows = db().execute("""SELECT p.compra_id, u.nombre AS quien, p.creado FROM piedritas p
        JOIN usuarios u ON u.id = p.usuario_id JOIN compras c ON c.id = p.compra_id
        WHERE c.anulada_ts IS NULL AND c.tipo = 'compra' ORDER BY p.creado, p.compra_id""").fetchall()
    return jsonify([dict(r) for r in rows])


@app.post("/api/piedritas/<int:cid>")
def dejar_piedrita(cid: int) -> Any:
    """Un lector deja una piedrita en una compra (una por persona y compra; repetirla no hace nada). Es su primera escritura: un toque, sin texto."""
    u = g.usuario
    if u["rol"] == "admin":
        return jsonify(error="Las piedritas las dejan los demás en tus compras."), 403
    conn = db()
    c = conn.execute("SELECT id, fecha FROM compras WHERE id = ? AND anulada_ts IS NULL AND tipo = 'compra'", (cid,)).fetchone()
    if not c:
        return jsonify(error="Esa compra no existe."), 404
    cur = conn.execute("INSERT OR IGNORE INTO piedritas (compra_id, usuario_id, creado) VALUES (?, ?, ?)", (cid, u["id"], int(time.time())))
    nueva = cur.rowcount > 0
    conn.commit()
    if nueva:
        try:
            push.notificar(conn, "piedrita", "Libro DCA", f"{u['nombre']} dejó una piedrita en tu compra del {c['fecha']}.", f"piedrita-{cid}-{u['id']}")
        except Exception as e:  # noqa: BLE001 — avisar es secundario
            print(f"push: no se pudo avisar de la piedrita ({type(e).__name__}: {e})", flush=True)
    r = conn.execute("SELECT creado FROM piedritas WHERE compra_id = ? AND usuario_id = ?", (cid, u["id"])).fetchone()
    return jsonify(compra_id=cid, quien=u["nombre"], creado=r["creado"]), 201 if nueva else 200


@app.delete("/api/piedritas/<int:cid>")
def quitar_piedrita(cid: int) -> Any:
    conn = db()
    cur = conn.execute("DELETE FROM piedritas WHERE compra_id = ? AND usuario_id = ?", (cid, g.usuario["id"]))
    conn.commit()
    return ("", 204) if cur.rowcount else (jsonify(error="No dejaste una piedrita ahí."), 404)


def parse_cumple(v: Any) -> str | None:
    """«MM-DD» (el 29 de febrero vale) o None para quitarlo."""
    if v is None or v == "":
        return None
    if not isinstance(v, str) or not re.fullmatch(r"\d{2}-\d{2}", v):
        raise ValueError("Elige el mes y el día de tu cumpleaños.")
    try:
        date.fromisoformat(f"2024-{v}")  # 2024 es bisiesto: el 29 de febrero es válido
    except ValueError:
        raise ValueError("Ese día no existe.") from None
    return v


@app.put("/api/yo/cumple")
def guardar_cumple() -> Any:
    """Cada persona pone su cumpleaños (mes y día), también un lector. Sirve para el saludo y el farol de ese día."""
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or "cumple" not in body:
        return jsonify(error="Falta el cumpleaños. Envía el campo vacío para quitarlo."), 400
    try:
        cumple = parse_cumple(body["cumple"])
    except ValueError as err:
        return jsonify(error=str(err)), 400
    conn = db()
    conn.execute("UPDATE usuarios SET cumple = ? WHERE id = ?", (cumple, g.usuario["id"]))
    conn.commit()
    return jsonify(cumple=cumple)


@app.get("/api/cumples")
def listar_cumples() -> Response:
    """Los cumpleaños que la familia puso (solo nombre, mes y día) de las cuentas activas."""
    rows = db().execute("SELECT nombre, cumple FROM usuarios WHERE activo = 1 AND cumple IS NOT NULL ORDER BY nombre").fetchall()
    return jsonify([dict(r) for r in rows])


# ------------------------------------------------- el osito de cada quien (campamento 574, idea 22)
# Los nombres cortos son los de `ositos-familia.js` (test_api compara las dos listas). No hay fechas ni auditoría: es una preferencia que ve la familia,
# como el cumpleaños, y no dice quién abrió la app.
OSITOS = {"panadera": "La panadera", "abuela": "La abuela", "maestra": "La maestra", "osezna": "La osezna", "osezno": "El osezno", "cartero": "El cartero",
          "musico": "El músico", "globero": "El globero", "pescador": "El pescador"}
ROPAS = ("suya", "rojo", "rosa", "miel", "verde", "mar", "azul", "lila", "cafe")
CASAS = ("panaderia", "plaza", "libreria", "amarilla", "blanca", "menta", "celeste", "rosada")


@app.get("/api/ositos")
def listar_ositos() -> Response:
    """Quién es quién en el pueblo: el vecino que escogió cada cuenta activa, su ropa y su casa."""
    rows = db().execute("SELECT u.nombre, o.quien, o.ropa, o.casa FROM ositos o JOIN usuarios u ON u.id = o.usuario_id WHERE u.activo = 1 ORDER BY u.id").fetchall()
    return jsonify([dict(r) for r in rows])


@app.put("/api/yo/osito")
def guardar_osito() -> Any:
    """Cada persona escoge el suyo, también un lector. `{"quien": null}` lo deja libre. Un vecino que ya es de alguien no se puede tomar."""
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or "quien" not in body:
        return jsonify(error="Escoge un osito."), 400
    conn, yo, quien = db(), g.usuario["id"], body["quien"]
    if quien is None:
        conn.execute("DELETE FROM ositos WHERE usuario_id = ?", (yo,))
        conn.commit()
        return jsonify(quien=None)
    ropa, casa = body.get("ropa", "suya"), body.get("casa")
    if not isinstance(quien, str) or quien not in OSITOS:
        return jsonify(error="Escoge un osito de la lista."), 400
    if ropa not in ROPAS or casa not in CASAS:
        return jsonify(error="Escoge su ropa y su casa de la lista."), 400
    # El de una cuenta que ya no está activa queda libre.
    conn.execute("DELETE FROM ositos WHERE quien = ? AND usuario_id IN (SELECT id FROM usuarios WHERE activo = 0)", (quien,))
    try:
        conn.execute("INSERT INTO ositos (usuario_id, quien, ropa, casa) VALUES (?, ?, ?, ?) "
                     "ON CONFLICT(usuario_id) DO UPDATE SET quien = excluded.quien, ropa = excluded.ropa, casa = excluded.casa", (yo, quien, ropa, casa))
    except sqlite3.IntegrityError:
        conn.rollback()
        otro = conn.execute("SELECT u.nombre FROM ositos o JOIN usuarios u ON u.id = o.usuario_id WHERE o.quien = ?", (quien,)).fetchone()
        return jsonify(error=f"{OSITOS[quien]} ya es de {otro['nombre'] if otro else 'alguien más'}. Escoge otro osito."), 409
    conn.commit()
    return jsonify(quien=quien, ropa=ropa, casa=casa)


# ------------------------------------------------- el libro de cumbre (campamento 19, idea 18)
# Una firma por persona y campamento ya alcanzado: también la deja un lector (es su segunda escritura, después de las piedritas). Las
# firmas las lee toda la familia siempre: solo se escriben en un campamento al que el libro ya llegó, así que no hay sorpresa que guardar
# (si el saldo luego baja, lo firmado se queda; para firmar o reescribir, el libro tiene que volver a estar ahí). Cada cambio va a la
# auditoría; reescribir la propia no avisa a nadie, la primera firma de alguien más avisa al dueño («Piedritas y firmas de tu familia»).
MAX_FIRMA = 80
FIRMA_MAX, FIRMA_VENTANA = 20, 600  # por cuenta y proceso: 20 firmas (o cambios) cada 10 minutos
_FIRMAS_RECIENTES: dict[str, deque[float]] = {}


def parse_firma(v: Any) -> str:
    """La firma: hasta 80 caracteres en una sola línea, sin caracteres de control. No puede ir vacía (para quitarla está «Borrar»)."""
    if not isinstance(v, str):
        raise ValueError("Escribe tu firma.")
    t = " ".join("".join(ch for ch in v if ch.isprintable() or ch in "\t\n").split())
    if not t:
        raise ValueError("Escribe tu firma.")
    if len(t) > MAX_FIRMA:
        raise ValueError(f"La firma admite hasta {MAX_FIRMA} caracteres.")
    return t


def _demasiadas_firmas(nombre: str) -> bool:
    ahora = time.time()
    cola = _FIRMAS_RECIENTES.setdefault(nombre, deque())
    while cola and ahora - cola[0] > FIRMA_VENTANA:
        cola.popleft()
    if len(cola) >= FIRMA_MAX:
        return True
    cola.append(ahora)
    return False


def _firma_json(r: sqlite3.Row, uid: int) -> dict[str, Any]:
    return {"id": r["id"], "hito": r["hito"], "quien": r["quien"], "texto": r["texto"], "creado": r["creado"], "editado": r["editado"], "mia": r["usuario_id"] == uid}


_SQL_FIRMAS = "SELECT f.id, f.hito, f.usuario_id, u.nombre AS quien, f.texto, f.creado, f.editado FROM firmas f JOIN usuarios u ON u.id = f.usuario_id"


@app.get("/api/firmas")
def listar_firmas() -> Response:
    """Todas las firmas de los libros de cumbre, en el orden en que se firmaron. `mia` dice cuál es de quien pregunta."""
    uid = g.usuario["id"]
    return jsonify([_firma_json(r, uid) for r in db().execute(f"{_SQL_FIRMAS} ORDER BY f.hito, f.creado, f.id")])


@app.put("/api/firmas/<int:hito>")
def firmar(hito: int) -> Any:
    """Firma (o reescribe la propia firma) el libro de cumbre de un campamento al que el libro ya llegó."""
    u = g.usuario
    if hito not in HITOS_MENSAJE:
        return jsonify(error="Ese campamento no existe."), 400
    body = request.get_json(silent=True)
    try:
        texto = parse_firma(body.get("texto") if isinstance(body, dict) else None)
    except ValueError as err:
        return jsonify(error=str(err)), 400
    conn = db()
    if saldo_actual(conn) < hito:
        return jsonify(error="El libro todavía no llega a este campamento: su libro de cumbre se firma al llegar."), 400
    if _demasiadas_firmas(u["nombre"]):
        resp = jsonify(error="Demasiadas firmas seguidas. Espera unos minutos.")
        resp.headers["Retry-After"] = str(FIRMA_VENTANA)
        return resp, 429
    if conn.in_transaction:
        conn.commit()
    conn.execute("BEGIN IMMEDIATE")  # leer la firma de antes y escribir la nueva van juntas (la auditoría dice lo que había de verdad)
    antes = conn.execute("SELECT texto FROM firmas WHERE hito = ? AND usuario_id = ?", (hito, u["id"])).fetchone()
    ahora = int(time.time())
    if antes and antes["texto"] == texto:
        conn.commit()  # lo mismo que ya estaba: nada que guardar ni que auditar
    else:
        conn.execute("INSERT INTO firmas (hito, usuario_id, texto, creado) VALUES (?, ?, ?, ?) "
                     "ON CONFLICT (hito, usuario_id) DO UPDATE SET texto = excluded.texto, editado = excluded.creado", (hito, u["id"], texto, ahora))
        auth.auditar(conn, u["nombre"], "firma", "campamento", hito, {"texto": antes["texto"]} if antes else None, {"texto": texto}, auth.ip_resumida(ip_real()))
        conn.commit()
    nueva = antes is None
    if nueva and u["rol"] != "admin":  # al dueño se le avisa de la primera firma de alguien más (no de las suyas ni de reescribir)
        try:
            push.notificar(conn, "piedrita", "Libro DCA", f"{u['nombre']} firmó el libro de cumbre del campamento {ritmo.nombre_hito(hito).replace(' sats', '')}.",
                           f"firma-{hito}-{u['id']}")
        except Exception as e:  # noqa: BLE001 — avisar es secundario
            print(f"push: no se pudo avisar de la firma ({type(e).__name__}: {e})", flush=True)
    r = conn.execute(f"{_SQL_FIRMAS} WHERE f.hito = ? AND f.usuario_id = ?", (hito, u["id"])).fetchone()
    return jsonify({**_firma_json(r, u["id"]), "nueva": nueva}), 201 if nueva else 200


@app.delete("/api/firmas/<int:hito>/<int:fid>")
def borrar_firma(hito: int, fid: int) -> Any:
    """Quita una firma: la propia, cualquiera; la de otra persona, solo el admin (403 para un lector). Queda en la auditoría."""
    u = g.usuario
    conn = db()
    r = conn.execute(f"{_SQL_FIRMAS} WHERE f.id = ? AND f.hito = ?", (fid, hito)).fetchone()
    if not r:
        return jsonify(error="Esa firma ya no está."), 404
    if r["usuario_id"] != u["id"] and u["rol"] != "admin":
        return jsonify(error="Solo puedes borrar tu propia firma."), 403
    conn.execute("DELETE FROM firmas WHERE id = ?", (fid,))
    auth.auditar(conn, u["nombre"], "firma_borrada", "campamento", hito, {"texto": r["texto"], "de": r["quien"]}, None, auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


# ------------------------------------------------- bautizar la montaña (campamento 19, idea 21)
# Solo el nombre (la bandera de la cumbre no se elige). Lo pone el dueño; lo lee toda la familia en el Diario, el certificado y la tele.
# Nunca sale en la entrada: esta ruta pide sesión como todas (no está en PUBLICAS) y la entrada no la llama.
MAX_NOMBRE_MONTANA = 32


def parse_nombre_montana(v: Any) -> str:
    """Hasta 32 caracteres en una línea, sin caracteres de control. Vacío (o None) = quitar el nombre."""
    if v is None:
        return ""
    if not isinstance(v, str):
        raise ValueError("Nombre inválido.")
    t = " ".join("".join(ch for ch in v if ch.isprintable() or ch in "\t\n").split())
    if len(t) > MAX_NOMBRE_MONTANA:
        raise ValueError(f"El nombre admite hasta {MAX_NOMBRE_MONTANA} caracteres.")
    return t


def _fecha_conf(v: str) -> str | None:
    """Una fecha AAAA-MM-DD de la configuración, o None si falta o no es una fecha (nunca rompe el arranque)."""
    v = (v or "").strip()
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", v):
        return None
    try:
        return date.fromisoformat(v).isoformat()
    except ValueError:
        return None


# (Campamento 59) El día del próximo halving, si el dueño lo escribe (`HALVING_FECHA`, AAAA-MM-DD, hora de El Salvador). (Campamento 60)
# Desde el nodo, el halving sale de la altura (`/api/red`, `hoy`); la variable se queda vacía, de respaldo manual por si ese día el nodo
# estuviera caído. Las dos fuentes comparten la marca del aparato (`red#<altura>`): nunca hay dos fiestas.
HALVING_FECHA = _fecha_conf(os.environ.get("HALVING_FECHA", ""))


def _altura_halving() -> int:
    """El bloque del halving de `HALVING_FECHA`: el de hoy si el nodo ya lo vio, si no el siguiente que conoce, o el 1,050,000."""
    with _red_lock:
        d = _red["dato"]
    if d:
        if h := next((x["altura"] for x in d.get("hoy") or [] if x["tipo"] == "halving"), None):
            return int(h)
        if d.get("halving"):
            return int(d["halving"]["altura"])
    return 1_050_000


@app.get("/api/fiesta")
def fiesta_de_hoy() -> Response:
    """(Campamento 59) La fiesta de hoy para toda la familia (también quien solo mira y la tele): la etapa destacada que se cruzó hoy por
    primera vez (con el id de su compra, que el aparato recuerda para no repetirla) y si hoy es el halving. Solo lee: no guarda quién
    la pidió ni cuándo. Nunca sale en la entrada (pide sesión, como todo lo que no está en PUBLICAS)."""
    conn, hoy = db(), ritmo.hoy_sv().isoformat()
    filas = conn.execute(f"SELECT h.meta, h.compra_id FROM hitos_celebrados h JOIN compras c ON c.id = h.compra_id WHERE h.dia = ? AND c.{VIGENTES}",
                         (hoy,)).fetchall()
    m = ritmo.etapa_destacada([r["meta"] for r in filas])
    hito = next(({"meta": m, "rango": ritmo.rango_etapa(m), "id": r["compra_id"]} for r in filas if r["meta"] == m), None) if m else None
    halving = hoy == HALVING_FECHA
    return jsonify(dia=hoy, hito=hito, halving=halving, **({"halving_altura": _altura_halving()} if halving else {}))


# El plan de compras pertenece a una cuenta que anota. No se copia a los
# movimientos, a la familia, a la exportación ni a los avisos.
def _leer_plan(conn: sqlite3.Connection, usuario: int) -> dict[str, Any] | None:
    valor = _meta(conn, f"plan_personal:{usuario}")
    return json.loads(valor) if valor else None


def en_pausa(conn: sqlite3.Connection, usuario: int, dia: date) -> bool:
    dato = _leer_plan(conn, usuario)
    if not dato or not dato["plan"]:
        return False
    pausa = dato["plan"]["pausa"]
    return bool(pausa and pausa["desde"] <= dia.isoformat() <= pausa["hasta"])


def _plan_valido(plan: Any) -> bool:
    if not isinstance(plan, dict) or set(plan) != {"semanal", "dia", "extras", "pausa"}:
        return False
    if any(type(plan[k]) is not int for k in ("semanal", "dia", "extras")):
        return False
    # Centavos enteros, incluidos los extras reservados para todo el mes.
    if not (0 <= plan["dia"] <= 6 and 1 <= plan["semanal"] <= 100_000_000 and 0 <= plan["extras"] <= 100_000_000):
        return False
    pausa = plan["pausa"]
    if pausa is None:
        return True
    if not isinstance(pausa, dict) or set(pausa) != {"desde", "hasta"}:
        return False
    try:
        desde, hasta = date.fromisoformat(pausa["desde"]), date.fromisoformat(pausa["hasta"])
    except (TypeError, ValueError):
        return False
    return (GENESIS <= desde <= hasta <= date(9998, 12, 31)
            and desde.isoformat() == pausa["desde"] and hasta.isoformat() == pausa["hasta"])


@app.put("/api/plan")
def guardar_plan() -> Any:
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or set(body) != {"revision", "plan"} or not isinstance(body["revision"], str):
        return jsonify(error="Revisa la versión del presupuesto."), 400
    plan = body["plan"]
    if plan is not None and not _plan_valido(plan):
        return jsonify(error="Revisa las cantidades, el día y las fechas de la pausa."), 400
    conn, usuario = db(), g.usuario["id"]
    with conn:
        conn.execute("BEGIN IMMEDIATE")
        actual = _leer_plan(conn, usuario) or {"revision": "", "plan": None}
        if body["revision"] != actual["revision"]:
            return jsonify(error="El presupuesto cambió en otra sesión. Revísalo antes de guardar."), 409
        if actual["plan"] == plan:
            return jsonify(actual)
        # Conservar la revisión al borrar evita que otra pestaña lo restaure.
        nuevo = {"revision": secrets.token_hex(12), "plan": plan}
        _meta_poner(conn, f"plan_personal:{usuario}", json.dumps(nuevo))
    return jsonify(nuevo)


# Dos cumbres del mapa, independientes de la escala financiera y de la cotización.
# Los identificadores de usuario son AUTOINCREMENT y la clave se deriva de la sesión.
def _clave_cumbre(familia: bool) -> str:
    return "cumbre_familia" if familia else f"cumbre_personal:{g.usuario['id']}"


def _leer_cumbre(conn: sqlite3.Connection, clave: str) -> dict[str, Any]:
    guardada = _meta(conn, clave)
    return json.loads(guardada) if guardada else {"revision": "", "meta": None}


@app.get("/api/yo/metas")
def cumbres_del_mapa() -> Response:
    conn = db()
    return jsonify(personal=_leer_cumbre(conn, _clave_cumbre(False)), familia=_leer_cumbre(conn, _clave_cumbre(True)))


def _guardar_cumbre(familia: bool) -> Any:
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or set(body) != {"revision", "meta"} or not isinstance(body["revision"], str):
        return jsonify(error="Revisa la versión y la meta."), 400
    meta = body["meta"]
    if meta is not None:
        campos = {"nombre", "sats", "bandera"}
        if not isinstance(meta, dict) or set(meta) not in (campos, campos | {"lugar"}):
            return jsonify(error="Faltan el nombre, los sats o la bandera."), 400
        try:
            if "lugar" in meta and meta["lugar"] not in ("mirador", "lago", "pinar", "estacion"):
                return jsonify(error="Elige un lugar del valle."), 400
            nombre = parse_nombre_montana(meta["nombre"])
        except ValueError as err:
            return jsonify(error=str(err)), 400
        if not nombre or meta["bandera"] not in ("sol", "luna", "pino", "flor"):
            return jsonify(error="Escribe un nombre y elige una bandera."), 400
        if type(meta["sats"]) is not int or not 1 <= meta["sats"] <= 21_000_000 * 100_000_000:
            return jsonify(error="Escribe una cantidad entera de sats entre 1 y 2,100,000,000,000,000."), 400
        meta["nombre"] = nombre
    conn = db()
    clave = _clave_cumbre(familia)
    with conn:
        conn.execute("BEGIN IMMEDIATE")
        actual = _leer_cumbre(conn, clave)
        if actual["revision"] != body["revision"]:
            # Solo la clave autorizada de esta petición. Se compara contra la
            # misma versión que detuvo la escritura, sin una segunda lectura.
            return jsonify(error="La meta cambió en otra sesión. Vuelve a abrirla para ver la versión actual.", actual=actual), 409
        if actual["meta"] == meta:
            return jsonify(actual)
        # Al quitarla también se renueva la revisión para evitar sobrescribir otra sesión.
        nueva = {"revision": secrets.token_hex(12), "meta": meta}
        _meta_poner(conn, clave, json.dumps(nueva, ensure_ascii=False))
        if familia:
            auth.auditar(conn, quien(), "cumbre_familia", "libro", None, actual["meta"], meta, auth.ip_resumida(ip_real()))
    return jsonify(nueva)


@app.put("/api/yo/meta")
def guardar_cumbre_personal() -> Any:
    return _guardar_cumbre(False)


@app.put("/api/meta-familiar")
def guardar_cumbre_familiar() -> Any:
    if (e := _solo_admin()) is not None:
        return e
    return _guardar_cumbre(True)


@app.get("/api/montana")
def ver_nombre_montana() -> Response:
    return jsonify(nombre=_meta(db(), "nombre_montana"))


@app.put("/api/montana")
def bautizar_montana() -> Any:
    if (e := _solo_admin()) is not None:
        return e
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or "nombre" not in body:
        return jsonify(error="Falta el nombre (vacío lo quita)."), 400
    try:
        nombre = parse_nombre_montana(body["nombre"])
        if not nombre and body["nombre"]:
            raise ValueError("Escribe un nombre o pulsa «Quitar el nombre».")
    except ValueError as err:
        return jsonify(error=str(err)), 400
    conn = db()
    antes = _meta(conn, "nombre_montana")
    if (antes or "") != nombre:  # el mismo nombre otra vez no cambia nada ni se audita
        if nombre:
            _meta_poner(conn, "nombre_montana", nombre)
        else:
            conn.execute("DELETE FROM meta WHERE clave = 'nombre_montana'")
        auth.auditar(conn, quien(), "montana_nombre", "libro", None, {"nombre": antes} if antes else None, {"nombre": nombre} if nombre else None,
                     auth.ip_resumida(ip_real()))
        conn.commit()
    return jsonify(nombre=nombre or None)


@app.post("/api/traslados")
def crear_traslado() -> Any:
    body: Any = request.get_json(silent=True)
    if (respuesta := _recuperar_envio(db(), body, traslado=True)) is not None:
        return respuesta
    if not isinstance(body, dict):
        return jsonify(error="Datos inválidos."), 400
    did: int | None = None
    comision: int | None = None
    gasto_c: Compra | None = None
    try:
        fecha = parse_fecha(body.get("fecha"))
        sats = parse_sats(body.get("sats"))
        sentido = parse_sentido(body.get("sentido"))
        txid = parse_txid(body.get("txid"))
        nota = parse_nota(body.get("nota"))
        conn = db()
        wid = parse_wallet_id(conn, body.get("wallet_id"))
        retiro = body.get("gasto_retiro", False)
        if retiro is not False and (retiro is not True or sentido != "a_wallet" or not g.get("consulta_envio")):
            raise ValueError("El gasto de retiro requiere un traslado a tu wallet con recibo.")
        if sentido == "entre_wallets":  # (70) de una wallet a otra: el exchange no cambia
            did = parse_wallet_id(conn, body.get("wallet_destino_id"))
            if (wid or 0) == (did or 0):
                raise ValueError("Elige dos wallets distintas: de dónde salen y a dónde llegan.")
        elif body.get("wallet_destino_id") not in (None, "", 0) or (not retiro and body.get("comision") not in (None, "", 0)):
            raise ValueError("Solo un traslado entre wallets lleva wallet de destino o comisión.")
        if sentido == "entre_wallets" or retiro:
            importe = parse_comision(body.get("comision"))
            if retiro and not importe:
                raise ValueError("Faltan los sats de la comisión de retiro.")
            if importe:
                try:
                    gasto_c = parse_compra({"fecha": fecha, "monto": body.get("comision_monto"), "sats": importe})
                except ValueError:
                    raise ValueError("Faltan los dólares de la comisión (sin precio no se puede anotar).") from None
                if not retiro:
                    comision = importe
    except WalletNoDisponible as e:
        return _rechazo_saldo(str(e))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    try:
        origen = _origen_reposicion(conn, body, dict(fecha=fecha, sats=sats, sentido=sentido, txid=txid, nota=nota,
                                                     wallet_id=wid, wallet_destino_id=did, comision=comision), traslado=True)
    except ValueError as e:
        return jsonify(error=str(e)), 409
    if origen and retiro:
        return jsonify(error="El gasto de retiro se conserva aparte al anular un traslado."), 409
    gasto_anterior = None
    if origen and comision:
        gasto_anterior = conn.execute("SELECT * FROM compras WHERE id = ? AND anulada_ts IS NOT NULL", (origen["comision_id"],)).fetchone()
        if not gasto_anterior or not gasto_c or gasto_c[1] != gasto_anterior["monto"]:
            return jsonify(error="No coincide la comisión de este traslado. Revisa Movimientos."), 409
        if conn.execute(f"SELECT 1 FROM compras WHERE referencia = ? AND {VIGENTES}", (gasto_anterior["referencia"],)).fetchone():
            return jsonify(error="La comisión ya está en el libro. Revisa Movimientos."), 409
    gasto: dict[str, Any] | None = None
    cid: int | None = None
    if gasto_c:  # (70) la comisión de red baja el saldo: un gasto, en la misma transacción que el traslado (nunca uno sin el otro)
        if falla_s := saldo_negativo(movimientos(conn) + [(fecha, 10**12, "venta", gasto_c[3])]):
            return _rechazo_saldo(_error_saldo(falla_s))
        # Al retirar, el gasto se queda en el exchange. Entre wallets
        # ya se descuenta de la de origen al calcular sus movimientos.
        if gasto_anterior:
            cid = insertar(conn, gasto_c, gasto_anterior["txid"], "venta", gasto_anterior["nota"], etiquetas=gasto_anterior["etiquetas"])
        else:
            cid = insertar(conn, gasto_c, None, "venta", "Comisión de retiro" if retiro else NOTA_COMISION_RED, destino="exchange")
        gasto = fila(conn.execute(f"SELECT {COLS} FROM compras WHERE id = ?", (cid,)).fetchone())
    cur = conn.execute("INSERT INTO traslados (fecha, sats, sentido, txid, nota, creado, wallet_id, wallet_destino_id, comision, comision_id) "
                       "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)", (fecha, sats, sentido, txid, nota, int(time.time() * 1000), wid, did, comision, None if retiro else cid))
    tid = int(cur.lastrowid or 0)
    # La comprobación ya ve el vínculo entre el traslado y su gasto.
    if falla := falla_traslados(conn, traslados_vigentes(conn)):
        conn.rollback()
        return _rechazo_saldo(falla)
    if retiro:
        conn.execute("INSERT INTO recibos_retiro (traslado_id, gasto_id) VALUES (?, ?)", (tid, cid))
    nuevo = fila_traslado(conn.execute(f"SELECT {TRAS_COLS} FROM traslados WHERE id = ?", (tid,)).fetchone())
    _guardar_envio(conn, tid)
    if gasto:
        auth.auditar(conn, quien(), "alta", "compra", cid, None, _vincular_reposicion(conn, gasto, gasto_anterior), auth.ip_resumida(ip_real()))
    auth.auditar(conn, quien(), "alta", "traslado", tid, None, _vincular_reposicion(conn, nuevo, origen, traslado=True), auth.ip_resumida(ip_real()))
    if cid and not retiro:
        _marcar_comision(conn, cid, tid)
    conn.commit()
    push.vigilar_tx(conn, txid)
    en_compra = txid_en_compra(conn, txid)
    return jsonify({**nuevo, **({"gasto": gasto} if gasto else {}), **({"txid_en_compra": en_compra} if en_compra else {})}), 201


@app.delete("/api/traslados/<int:tid>")
def anular_traslado(tid: int) -> Any:
    # Igual que las compras: anular conserva la fila y su historia; las cuentas dejan de contarla.
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    previa = conn.execute(f"SELECT {TRAS_COLS} FROM traslados WHERE id = ? AND anulada_ts IS NULL", (tid,)).fetchone()
    if not previa:
        return jsonify(error="El traslado no existe."), 404
    antes = traslados_vigentes(conn)
    ahora = int(time.time())
    conn.execute("UPDATE traslados SET anulada_ts = ?, anulada_por = ? WHERE id = ?", (ahora, quien(), tid))
    # (70) Su comisión de red se anula con él (el gasto que la descontaba del saldo), en la misma transacción: la wallet de origen
    # recupera llegaron + comisión y el saldo, la comisión; el exchange no cambia.
    gasto = conn.execute(f"SELECT {COLS} FROM compras WHERE id = ? AND {VIGENTES}", (previa["comision_id"],)).fetchone() if previa["comision_id"] else None
    if gasto:
        conn.execute("UPDATE compras SET anulada_ts = ?, anulada_por = ? WHERE id = ?", (ahora, quien(), gasto["id"]))
    despues = traslados_vigentes(conn)
    if falla := _saldo_archivado(conn, antes, despues) or falla_traslados(conn, despues):
        conn.rollback()
        return jsonify(error=f"No se puede anular el traslado. {falla}"), 409
    if gasto:
        auth.auditar(conn, quien(), "anulacion", "compra", gasto["id"], fila(gasto), None, auth.ip_resumida(ip_real()))
    auth.auditar(conn, quien(), "anulacion", "traslado", tid, fila_traslado(previa), None, auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


def traslado_de_comision(conn: sqlite3.Connection, cid: int) -> int | None:
    """(70) El traslado entre wallets vigente cuya comisión de red es el gasto `cid`, si lo hay."""
    r = conn.execute("SELECT id FROM traslados WHERE comision_id = ? AND anulada_ts IS NULL", (cid,)).fetchone()
    return int(r["id"]) if r else None


ERROR_COMISION = "Este gasto es la comisión de red de un traslado entre wallets: anula el traslado y se anula con él."


@app.delete("/api/compras/<int:cid>")
def borrar(cid: int) -> Any:
    # Borrar es anular: la fila y su historia se quedan; listados, export y cálculos la excluyen.
    conn = db()
    conn.execute("BEGIN IMMEDIATE")
    previa = conn.execute(f"SELECT {COLS} FROM compras WHERE id = ? AND {VIGENTES}", (cid,)).fetchone()
    if not previa:
        return jsonify(error="La compra no existe."), 404
    body = request.get_json(silent=True) if request.get_data() else {}
    if (error := _comprobar_revision(body, previa)) is not None:
        return error
    if traslado_de_comision(conn, cid):
        return jsonify(error=ERROR_COMISION), 409
    if falla := saldo_negativo([m for m in movimientos(conn) if m[1] != cid]):
        return _rechazo_saldo(f"No se puede anular. El saldo quedaría negativo el {falla}.", estado=409)
    if previa["destino"] == "billetera" and (falla_t := _falla_con_edicion(conn, cid, None, 0, "compra", "anulada")):
        return _rechazo_saldo(f"No se puede anular. {falla_t}", estado=409)
    conn.execute("UPDATE compras SET anulada_ts = ?, anulada_por = ? WHERE id = ?", (int(time.time()), quien(), cid))
    _revisar_hitos(conn)
    auth.auditar(conn, quien(), "anulacion", "compra", cid, fila(previa), None, auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


def _fmt(x: float) -> str:
    # 15 cifras significativas: sin el ruido de coma flotante de los montos grandes.
    s = f"{x:.15g}"
    if float(s) != x:
        s = repr(x)
    return s if "e" not in s else f"{x:.8f}".rstrip("0").rstrip(".")


def csv_compras(conn: sqlite3.Connection) -> str:
    rows = conn.execute(f"SELECT c.*, w.nombre, w.referencia AS wallet_ref, w.archivada, w.archivar_pendiente FROM compras c "
                        f"LEFT JOIN wallets w ON w.id = c.wallet_id WHERE c.{VIGENTES} ORDER BY c.fecha, c.id")
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    w.writerow(["fecha", "monto_usd", "precio_btc_usd", "sats", "btc", "txid", "tipo", "nota", "extra", "etiquetas", "destino", "wallet",
                "referencia", "wallet_ref", "wallet_archivada", "comision_de"])
    for r in rows:
        bill = r["destino"] == "billetera" and r["wallet_id"]
        w.writerow([r["fecha"], _fmt(r["monto"]), _fmt(r["precio"]), r["sats"], f'{r["sats"] / 1e8:.8f}', r["txid"] or "", r["tipo"], r["nota"] or "",
                    "1" if r["extra"] else "", (r["etiquetas"] or "").replace(",", ", "), r["destino"] or "exchange", r["nombre"] if bill else "",
                    r["referencia"], r["wallet_ref"] if bill else "", "1" if bill and (r["archivada"] or r["archivar_pendiente"]) else "", r["comision_de"]])
    return out.getvalue()


def csv_traslados(conn: sqlite3.Connection) -> str:
    rows = conn.execute("SELECT t.*, o.nombre AS origen, o.referencia AS origen_ref, o.archivada OR o.archivar_pendiente AS origen_archivada, "
                        "d.nombre AS destino, d.referencia AS destino_ref, d.archivada OR d.archivar_pendiente AS destino_archivada, "
                        "c.referencia AS comision_ref FROM traslados t LEFT JOIN wallets o ON o.id = t.wallet_id "
                        "LEFT JOIN wallets d ON d.id = t.wallet_destino_id LEFT JOIN compras c ON c.id = t.comision_id "
                        "WHERE t.anulada_ts IS NULL ORDER BY t.fecha, t.id")
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\n")
    w.writerow(["fecha", "sats", "sentido", "txid", "nota", "wallet", "wallet_destino", "comision",
                "referencia", "wallet_ref", "wallet_archivada", "wallet_destino_ref", "wallet_destino_archivada", "comision_ref"])
    for r in rows:
        entre = r["sentido"] == "entre_wallets"
        w.writerow([r["fecha"], r["sats"], r["sentido"], r["txid"] or "", r["nota"] or "", r["origen"] or (PRINCIPAL if entre else ""),
                    (r["destino"] or PRINCIPAL) if entre else "", r["comision"] or "", r["referencia"], r["origen_ref"], "1" if r["origen_archivada"] else "",
                    r["destino_ref"], "1" if r["destino_archivada"] else "", r["comision_ref"]])
    return out.getvalue()


@app.get("/api/export.csv")
def exportar() -> Response:
    return Response(
        csv_compras(db()),
        mimetype="text/csv",
        headers={"Content-Disposition": f'attachment; filename="compras-btc-{date.today().isoformat()}.csv"'},
    )


@app.get("/api/traslados.csv")
def exportar_traslados() -> Response:
    """Los traslados como CSV (idea 47): `fecha,sats,sentido,txid,nota`. Los ven todos, igual que la lista."""
    return Response(
        csv_traslados(db()),
        mimetype="text/csv",
        headers={"Content-Disposition": f'attachment; filename="traslados-btc-{date.today().isoformat()}.csv"'},
    )


LEEME_ZIP = """Libro DCA: copia de tus datos
==============================
compras.csv     compras, ventas y gastos (fecha, monto_usd, precio_btc_usd, sats, btc, txid, tipo, nota, extra, etiquetas,
                destino, wallet; destino «exchange» es Quantfury y «billetera» una wallet: la de «wallet», en blanco «Mi wallet»;
                en una compra, dónde quedaron los sats; en una venta o gasto, de dónde salieron)
traslados.csv   traslados entre el exchange y tus wallets y de una wallet a otra (fecha, sats, sentido, txid, nota, wallet,
                wallet_destino, comision; la wallet en blanco es «Mi wallet»; entre wallets, «wallet» es de dónde salen y su
                comisión de red también está en compras.csv, como un gasto «Comisión de red»)

Conserva las columnas de referencia al editar una copia. Distinguen movimientos de igual importe y wallets de igual nombre.
La columna comision_ref de cada traslado y comision_de de su gasto enlazan las dos filas. Las columnas de archivo indican
qué wallets deben volver al archivo al quedar vacías. Si una wallet queda pendiente, completa la carga de traslados.

Se abren en cualquier hoja de cálculo. Para volver a cargarlos en la app usa «Importar CSV» (compras) y «Importar traslados»
(traslados): saltan lo repetido, así que importar dos veces el mismo archivo no duplica nada. Primero las compras y después
los traslados (la wallet no puede tener más sats de los que posees ese día).
Solo lo vigente: lo anulado queda en la base y en el historial, no aquí.
"""


@app.get("/api/todo.zip")
def descargar_todo() -> Any:
    """Todo tu historial en un solo archivo (idea 107): compras y traslados en CSV más un LEEME. Solo el admin."""
    if g.usuario["rol"] != "admin":
        return jsonify(error="Solo el admin descarga todo."), 403
    conn = db()
    # WAL ofrece una instantánea común sin reservar la escritura. La
    # compresión y el envío empiezan una vez cerrada la transacción.
    with conn:
        conn.execute("BEGIN")
        compras, traslados = csv_compras(conn), csv_traslados(conn)
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
        for nombre, texto in (("LEEME.txt", LEEME_ZIP), ("compras.csv", compras), ("traslados.csv", traslados)):
            info = zipfile.ZipInfo(nombre, date_time=time.gmtime()[:6])  # fecha fija por archivo: sin atributos raros del servidor
            info.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(info, texto.encode("utf-8"))
    return Response(buf.getvalue(), mimetype="application/zip",
                    headers={"Content-Disposition": f'attachment; filename="libro-dca-{date.today().isoformat()}.zip"'})


# --- Enlaces de solo lectura para hojas de cálculo (idea 159)
# Un enlace `…/api/token/<token>/compras.csv` que `=IMPORTDATA("…")` de Google Sheets (o cualquier programa) puede leer sin iniciar sesión.
# El token son 32 bytes al azar, se enseña UNA vez al crearlo y en la base solo queda su SHA-256. Solo da los dos CSV (nada de escribir, cuentas ni
# historial). Hay un máximo de 5 activos; el admin los revoca cuando quiera. OJO: la dirección completa viaja en la URL, así que puede quedar en los
# registros de Caddy o de Cloudflare: es una llave, no la pegues en chats ni en documentos que otros vean.
MAX_TOKENS = 5
_TOKEN_FALLOS: list[float] = []  # instantes de los últimos intentos con un token que no existe (por proceso)
TOKEN_FALLOS_MAX = 30  # por minuto y por proceso


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def crear_token(conn: sqlite3.Connection, nombre: str, usuario: str, ip: str | None = None) -> tuple[int, str]:
    nombre = " ".join(nombre.split())[:40]
    if not nombre:
        raise ValueError("Ponle un nombre al enlace (por ejemplo «Mi hoja de Google»).")
    if conn.execute("SELECT COUNT(*) FROM tokens_api WHERE revocado IS NULL").fetchone()[0] >= MAX_TOKENS:
        raise ValueError(f"Ya hay {MAX_TOKENS} enlaces activos. Revoca alguno antes de crear otro.")
    token = secrets.token_urlsafe(32)
    cur = conn.execute("INSERT INTO tokens_api (hash, nombre, creado) VALUES (?, ?, ?)", (_hash_token(token), nombre, int(time.time())))
    auth.auditar(conn, usuario, "token_creado", "token", cur.lastrowid, None, {"nombre": nombre}, ip)
    conn.commit()
    return int(cur.lastrowid or 0), token


def _token_activo(conn: sqlite3.Connection, token: str) -> sqlite3.Row | None:
    if not re.fullmatch(r"[A-Za-z0-9_-]{20,64}", token):
        return None
    return conn.execute("SELECT id, nombre FROM tokens_api WHERE hash = ? AND revocado IS NULL", (_hash_token(token),)).fetchone()


@app.get("/api/token/<token>/<archivo>")
def leer_con_token(token: str, archivo: str) -> Any:
    if archivo not in ("compras.csv", "traslados.csv"):
        return jsonify(error="No existe."), 404
    ahora = time.time()
    _TOKEN_FALLOS[:] = [t for t in _TOKEN_FALLOS if ahora - t < 60]
    if len(_TOKEN_FALLOS) >= TOKEN_FALLOS_MAX:
        resp = jsonify(error="Demasiados intentos. Espera un minuto.")
        resp.headers["Retry-After"] = "60"
        return resp, 429
    conn = db()
    if not auth.hay_usuarios(conn):
        return jsonify(error="No existe."), 404
    fila = _token_activo(conn, token)
    if not fila:
        _TOKEN_FALLOS.append(ahora)
        return jsonify(error="No existe."), 404  # el mismo mensaje con un token mal escrito, revocado o inexistente
    conn.execute("UPDATE tokens_api SET ultimo_uso = ? WHERE id = ?", (int(ahora), fila["id"]))
    conn.commit()
    texto = csv_compras(conn) if archivo == "compras.csv" else csv_traslados(conn)
    return Response(texto, mimetype="text/csv", headers={"X-Robots-Tag": "noindex", "Referrer-Policy": "no-referrer"})


def _solo_admin() -> Any:
    return None if g.usuario["rol"] == "admin" else (jsonify(error="Solo el admin maneja estos enlaces."), 403)


@app.get("/api/tokens")
def listar_tokens() -> Any:
    if (e := _solo_admin()) is not None:
        return e
    filas = db().execute("SELECT id, nombre, creado, ultimo_uso, revocado FROM tokens_api ORDER BY id DESC LIMIT 50").fetchall()
    return jsonify([{k: f[k] for k in ("id", "nombre", "creado", "ultimo_uso", "revocado")} for f in filas])


@app.post("/api/tokens")
def nuevo_token() -> Any:
    if (e := _solo_admin()) is not None:
        return e
    body = request.get_json(silent=True)
    if not isinstance(body, dict) or not isinstance(body.get("nombre"), str):
        return jsonify(error="Ponle un nombre al enlace."), 400
    try:
        tid, token = crear_token(db(), body["nombre"], quien(), auth.ip_resumida(ip_real()))
    except ValueError as e:
        return jsonify(error=str(e)), 400
    # El token se muestra esta única vez: no se puede volver a pedir.
    return jsonify(id=tid, token=token, rutas={"compras": f"/api/token/{token}/compras.csv", "traslados": f"/api/token/{token}/traslados.csv"}), 201


@app.delete("/api/tokens/<int:tid>")
def revocar_token(tid: int) -> Any:
    if (e := _solo_admin()) is not None:
        return e
    conn = db()
    f = conn.execute("SELECT id, nombre FROM tokens_api WHERE id = ? AND revocado IS NULL", (tid,)).fetchone()
    if not f:
        return jsonify(error="Ese enlace no existe o ya estaba revocado."), 404
    conn.execute("UPDATE tokens_api SET revocado = ? WHERE id = ?", (int(time.time()), tid))
    auth.auditar(conn, quien(), "token_revocado", "token", tid, {"nombre": f["nombre"]}, None, auth.ip_resumida(ip_real()))
    conn.commit()
    return "", 204


@app.post("/api/traslados/import")
def importar_traslados() -> Any:
    if request.mimetype != "text/csv":
        return jsonify(error="Envía el archivo como text/csv."), 415
    try:
        return jsonify(importar_traslados_csv(db(), request.get_data(as_text=True), quien(), auth.ip_resumida(ip_real())))
    except ValueError as e:
        return jsonify(error=str(e)), 400


@app.post("/api/import")
def importar() -> Any:
    # Exigir text/csv obliga a un preflight CORS si otro sitio intenta enviarlo.
    if request.mimetype != "text/csv":
        return jsonify(error="Envía el archivo como text/csv."), 415
    try:
        return jsonify(importar_csv(db(), request.get_data(as_text=True), quien(), auth.ip_resumida(ip_real())))
    except ValueError as e:
        return jsonify(error=str(e)), 400


# ------------------------------------------------------------ precio de Bitcoin
FUENTES: tuple[tuple[str, str, Callable[[Any], float]], ...] = (
    ("Coinbase", "https://api.coinbase.com/v2/prices/BTC-USD/spot", lambda j: float(j["data"]["amount"])),
    ("Kraken", "https://api.kraken.com/0/public/Ticker?pair=XBTUSD", lambda j: float(next(iter(j["result"].values()))["c"][0])),
)
_precio: dict[str, Any] = {"precio": None, "ts": 0.0, "fuente": None}
_candado = threading.Lock()


def _get_json(url: str, timeout: float = 8, cabeceras: dict[str, str] | None = None) -> Any:
    """Lee JSON de un servicio de fuera (exchanges y el nodo). `cabeceras`: las de más que pide el nodo (`MEMPOOL_CABECERAS`); solo se
    pasa si las hay, así los simulacros de las pruebas que no las conocen siguen valiendo."""
    h = {"User-Agent": "libro-dca/1.0", "Accept": "application/json"}
    if cabeceras:
        h.update(cabeceras)
    with urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=timeout) as r:
        return json.load(r)


def consultar_precio() -> tuple[float | None, str | None]:
    for nombre, url, extraer in FUENTES:
        try:
            p = extraer(_get_json(url, timeout=5))
            if math.isfinite(p) and p > 0:
                return p, nombre
        except Exception:
            continue
    return None, None


# ------------------------------------------------- el nodo de la casa (campamento 60)
# Una sola fuente: el nodo del dueño (una instancia propia de mempool, con Bitcoin Core), en `MEMPOOL_URL`. De ahí salen la altura, la
# última hora, las comisiones, el ajuste y la verificación de los TXID; nada se le pregunta a un servidor público. Sin la variable no hay
# nodo: ni tarjeta, ni campana, ni comprobación de TXID (`/api/tx` da 503). Solo el servidor habla con el nodo (el navegador nunca) y el
# nodo solo ve la IP del servidor: ni quién pregunta ni desde dónde. La dirección y las cabeceras no salen nunca: ni en el registro, ni en
# la auditoría, ni en ninguna respuesta.
def _leer_base(v: str | None) -> str | None:
    """`MEMPOOL_URL`: la base de la API del nodo, con `/api` y sin barra final. Solo http(s); otra cosa se ignora (se avisa una vez en el
    registro, sin escribir el valor)."""
    v = (v or "").strip()
    if not v:
        return None
    if not re.fullmatch(r"https?://[A-Za-z0-9.\-]+(?::\d{1,5})?(?:/[A-Za-z0-9._~\-/]*)?", v):
        registrar("aviso", "mempool_url_ignorada", motivo="no es una dirección http(s) válida")
        return None
    return v.rstrip("/")


def _leer_cabeceras(v: str | None) -> dict[str, str]:
    """`MEMPOOL_CABECERAS`: un objeto JSON de cabeceras de más (p. ej. las de Cloudflare Access). Son secretos: nunca se escriben. JSON mal
    escrito o con algo que no sea texto = se ignora entero."""
    v = (v or "").strip()
    if not v:
        return {}
    try:
        j = json.loads(v)
    except ValueError:
        j = None
    if not isinstance(j, dict) or not all(isinstance(k, str) and re.fullmatch(r"[A-Za-z0-9\-]{1,64}", k) and isinstance(x, str) and "\n" not in x and "\r" not in x
                                          for k, x in j.items()):
        registrar("aviso", "mempool_cabeceras_ignoradas", motivo="no es un objeto JSON de cabeceras de texto")
        return {}
    return dict(j)


MEMPOOL_URL = _leer_base(os.environ.get("MEMPOOL_URL"))
MEMPOOL_CABECERAS = _leer_cabeceras(os.environ.get("MEMPOOL_CABECERAS"))
NODO_ESPERA_S = 5         # tiempo de espera de cada petición al nodo
RED_TTL = 45              # cada cuánto se refresca el dato (si alguien pregunta)
RED_FRESCO = 180          # un dato de hasta 3 min, con el último intento bueno, está «al día»
RED_ESPERA_FALLO = 20     # tras un fallo, nadie vuelve a intentar en este tiempo (sin ráfagas)
RED_REINTENTO_S = 2       # un solo reintento tras un 5xx (el nodo reiniciando), con esta espera
ALTURA_MIN, ALTURA_MAX = 800_000, 10_000_000
HALVING_CADA = 210_000
BLOQUE_S = 600            # para estimar una fecha lejana: 10 minutos por bloque, siempre «aprox.»


class SinNodo(ConnectionError):
    """No hay `MEMPOOL_URL`: no se le pregunta a nadie."""


def _nodo(ruta: str, timeout: float = NODO_ESPERA_S) -> Any:
    """GET de `ruta` en el nodo. Las cabeceras de más solo se pasan si las hay."""
    if not MEMPOOL_URL:
        raise SinNodo("sin nodo")
    url = f"{MEMPOOL_URL}{ruta}"
    return _get_json(url, timeout=timeout, cabeceras=MEMPOOL_CABECERAS) if MEMPOOL_CABECERAS else _get_json(url, timeout=timeout)


def _dormir(s: float) -> None:
    time.sleep(s)  # (las pruebas lo cambian por nada)


def _entero(v: Any) -> int | None:
    return v if isinstance(v, int) and not isinstance(v, bool) else None


def _numero(v: Any) -> float | None:
    return float(v) if isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) else None


def tipo_bloque(h: int) -> str:
    """Qué es un bloque (lib.js: `tipoBloque`, la misma precedencia): el millón › el halving › el ajuste › el múltiplo de 1,000 › nada.
    1,008,000 es a la vez ajuste y múltiplo de 1,000: manda el ajuste."""
    if h <= 0:
        return ""
    if h == 1_000_000:
        return "millon"
    if h % HALVING_CADA == 0:
        return "halving"
    if h % 2016 == 0:
        return "ajuste"
    return "mil" if h % 1000 == 0 else ""


_red_lock = threading.Lock()
# El último dato bueno de este proceso (en memoria: nada va a la base), cuándo llegó, cómo salió el último intento y si hay uno en marcha.
_red: dict[str, Any] = {"dato": None, "ts": 0.0, "intento": 0.0, "fallo": False, "ms": None, "refrescando": False}
_raros_ts: dict[int, int] = {}  # la hora de cada bloque raro ya consultado (no cambia)


def _pedir_bloques() -> list[dict[str, int]] | None:
    """Los últimos 15 bloques (`/v1/blocks`): [{height, timestamp}], de la punta hacia atrás. Un 5xx se reintenta una vez a los 2 s. Si la
    ruta no existe (404) o trae otra cosa, None (se usa la reserva); si el nodo no responde, la excepción sigue."""
    for intento in (0, 1):
        try:
            j = _nodo("/v1/blocks")
            break
        except urllib.error.HTTPError as e:
            if e.code >= 500 and intento == 0:
                _dormir(RED_REINTENTO_S)
                continue
            if e.code >= 500:
                raise
            return None
    if not isinstance(j, list):
        return None
    out = [{"height": h, "timestamp": t} for b in j if isinstance(b, dict) and (h := _entero(b.get("height"))) is not None and (t := _entero(b.get("timestamp"))) is not None]
    return out or None


def _ts_de_bloque(h: int, bloques: list[dict[str, int]]) -> int | None:
    """La hora de un bloque: de los 15 de la punta o, si ya no está, del nodo (`/v1/blocks/<h>`, una vez; se guarda)."""
    for b in bloques:
        if b["height"] == h:
            return b["timestamp"]
    if h in _raros_ts:
        return _raros_ts[h]
    try:
        j = _nodo(f"/v1/blocks/{h}")
    except Exception:  # noqa: BLE001 — sin esa hora, ese bloque raro no sale hoy (se vuelve a mirar en el siguiente refresco)
        return None
    for b in j if isinstance(j, list) else []:
        if isinstance(b, dict) and _entero(b.get("height")) == h and (t := _entero(b.get("timestamp"))) is not None:
            _raros_ts[h] = t
            return t
    return None


def _raros_de_hoy(altura: int, bloques: list[dict[str, int]], ahora: float) -> list[dict[str, Any]]:
    """Los bloques raros de hoy (día de El Salvador), del más alto al más bajo: los candidatos a menos de 300 bloques de la punta y su hora.
    El halving y el millón valen también al día siguiente si llegaron después de las 18:00. No hace falta tabla: el nodo recuerda la hora."""
    hoy = datetime.fromtimestamp(ahora, ritmo.ZONA).date()
    candidatos = sorted({h for h in range(altura - altura % 1000, altura - 300, -1000) if h > altura - 300}
                        | {h for h in range(altura - altura % 2016, altura - 300, -2016) if h > altura - 300}
                        | {h for h in range(altura - altura % HALVING_CADA, altura - 300, -HALVING_CADA) if h > altura - 300}
                        | ({1_000_000} if altura - 300 < 1_000_000 <= altura else set()), reverse=True)
    out = []
    for h in candidatos:
        tipo = tipo_bloque(h)
        if not tipo or (t := _ts_de_bloque(h, bloques)) is None:
            continue
        cuando = datetime.fromtimestamp(t, ritmo.ZONA)
        if cuando.date() == hoy or (tipo in ("halving", "millon") and cuando.date() == hoy - timedelta(days=1) and cuando.hour >= 18):
            out.append({"tipo": tipo, "altura": h, "ts": t})
    return out


def _estimar(faltan: int, ajuste: dict[str, Any] | None, ahora: float) -> int:
    """La hora aproximada de un bloque lejano: desde el ajuste que estima el nodo (si lo hay), a 10 minutos por bloque."""
    if ajuste and ajuste.get("ts"):
        return int(ajuste["ts"] + (faltan - ajuste["faltan"]) * BLOQUE_S)
    return int(ahora + faltan * BLOQUE_S)


def _leer_red(ahora: float, ultima: int | None) -> dict[str, Any]:
    """Una tanda de consultas al nodo (como mucho tres, más la hora de algún bloque raro). Cada parte se valida por separado: lo que no
    valga queda None y no rompe lo demás. Sin una altura válida, la tanda falla entera (ValueError)."""
    bloques = _pedir_bloques()
    altura: int | None
    if bloques:
        altura = max(b["height"] for b in bloques)
    else:  # la reserva: solo la altura (la tarjeta sale sin «hace» ni «la última hora»)
        altura = _entero(_nodo("/blocks/tip/height"))
        bloques = []
    if altura is None or not ALTURA_MIN <= altura <= ALTURA_MAX or (ultima is not None and altura < ultima - 6):
        raise ValueError("altura inválida")
    ts_punta = next((b["timestamp"] for b in bloques if b["height"] == altura), None)
    # La última hora: las horas de los bloques de los últimos 60 minutos (una hora adelantada hasta 2 h, lo que la red admite, se dibuja
    # en «ahora»: la pone quien mina y la punta suele venir unos minutos por delante del reloj), del más alto al más bajo.
    # El orden lo da la altura. Puede haber huecos tras filtrar, o dos marcas de tiempo idénticas.
    tramo = [b for b in sorted(bloques, key=lambda b: -b["height"]) if ahora - 3600 <= b["timestamp"] <= ahora + 7200]
    hora = [b["timestamp"] for b in tramo] if bloques else None
    alturas_hora = [b["height"] for b in tramo] if bloques else None
    comisiones = None
    try:
        c = _nodo("/v1/fees/recommended")
        v = [_numero(c.get(k)) for k in ("fastestFee", "halfHourFee", "hourFee")] if isinstance(c, dict) else []
        if len(v) == 3 and all(x is not None and 0 < x <= 100_000 for x in v):
            comisiones = dict(zip(("pronto", "media", "hora"), (round(x, 1) if x % 1 else int(x) for x in v if x is not None), strict=True))
    except Exception:  # noqa: BLE001 — sin comisiones, la tarjeta esconde esa columna
        comisiones = None
    # (Campamento 69, ideas 55 y 59) Lo que espera: los próximos bloques que el nodo ya tiene armados con lo pendiente (hasta cuatro, con
    # la comisión mediana de cada uno y cuánto llevan lleno) y cuántos bloques hay en la cola. Si el nodo no lo da o da basura, null.
    cola = None
    try:
        mb = _nodo("/v1/fees/mempool-blocks")
        if isinstance(mb, list) and len(mb) <= 64:
            pr = []
            for b in mb[:4]:
                med, vs, ntx = (_numero(b.get("medianFee")), _numero(b.get("blockVSize")), _entero(b.get("nTx"))) if isinstance(b, dict) else (None, None, None)
                if med is None or vs is None or ntx is None or not 0 < med <= 100_000 or not 0 <= vs <= 4_000_000 or not 0 <= ntx <= 1_000_000:
                    raise ValueError("bloque pendiente inválido")
                pr.append({"mediana": round(med, 1) if med % 1 else int(med), "lleno": round(min(1.0, vs / 1_000_000), 2), "tx": ntx})
            # El nodo arma como mucho ocho; el último junta todo lo que sobra: su tamaño dice cuántos bloques más son.
            total = len(mb)
            if total >= 8 and isinstance(mb[-1], dict):
                resto = _numero(mb[-1].get("blockVSize"))
                if resto is not None and 1_000_000 < resto <= 10_000_000_000:
                    total += math.ceil(resto / 1_000_000) - 1
            cola = {"bloques": pr, "total": total}
    except Exception:  # noqa: BLE001 — sin la cola, la tarjeta no enseña esa parte
        cola = None
    ajuste = None
    try:
        a = _nodo("/v1/difficulty-adjustment")
        sig, est = (_entero(a.get("nextRetargetHeight")), _numero(a.get("estimatedRetargetDate"))) if isinstance(a, dict) else (None, None)
        if sig is not None and sig % 2016 == 0 and 0 <= sig - altura <= 2016:
            faltan = sig - altura
            ajuste = {"altura": sig, "faltan": faltan, "ts": int(est / 1000) if est and est > 1e12 else None, "tramo": round(1 - faltan / 2016, 4)}
    except Exception:  # noqa: BLE001
        ajuste = None
    millon = None
    hoy = _raros_de_hoy(altura, bloques, ahora) if bloques else []
    if altura < 1_000_000:
        millon = {"altura": 1_000_000, "faltan": 1_000_000 - altura, "ts": _estimar(1_000_000 - altura, ajuste, ahora), "tramo": round(altura / 1_000_000, 4)}
    elif m := next((x for x in hoy if x["tipo"] == "millon"), None):  # el día que pasa, la fila se queda con «hoy»; al día siguiente se va
        millon = {"altura": 1_000_000, "faltan": 0, "ts": m["ts"], "tramo": 1.0}
    sig_h = (altura // HALVING_CADA + 1) * HALVING_CADA
    halving = {"altura": sig_h, "faltan": sig_h - altura, "ts": _estimar(sig_h - altura, ajuste, ahora), "tramo": round((altura % HALVING_CADA) / HALVING_CADA, 4)}
    return {"bloque": {"altura": altura, "ts": ts_punta}, "hora": hora, "alturas_hora": alturas_hora,
            "comisiones": comisiones, "cola": cola, "ajuste": ajuste, "millon": millon, "halving": halving, "hoy": hoy}


def _refrescar_red() -> None:
    """Pregunta al nodo y deja el resultado en memoria. Corre en un hilo aparte (nunca dentro de una petición); el candado no se retiene
    mientras se habla con el nodo. Las pruebas lo llaman directamente."""
    with _red_lock:
        ultima = _red["dato"]["bloque"]["altura"] if _red["dato"] else None
    t0 = time.time()
    try:
        dato = _leer_red(t0, ultima)
    except Exception:  # noqa: BLE001 — espera agotada, 5xx, sin altura válida: «sin conexión» con el último dato bueno
        dato = None
    fin = time.time()
    with _red_lock:
        _red.update(intento=fin, refrescando=False, fallo=dato is None)
        if dato is not None:
            _red.update(dato=dato, ts=fin, ms=round((fin - t0) * 1000))
            if (h := dato["bloque"]["altura"]) > _punta["altura"]:
                _punta.update(altura=h, ts=fin)


def _lanzar_red() -> None:
    threading.Thread(target=_refrescar_red, name="red", daemon=True).start()


def estado_red() -> dict[str, Any]:
    """Lo que hay en memoria y, si está viejo, lanza **un** refresco en segundo plano (una bandera bajo el candado: nunca dos a la vez)."""
    if not MEMPOOL_URL:
        return {"configurado": False}
    ahora = time.time()
    with _red_lock:
        r = dict(_red)
        edad = ahora - r["ts"] if r["dato"] else None
        viejo = edad is None or edad > RED_TTL
        lanzar = viejo and not r["refrescando"] and (not r["fallo"] or ahora - r["intento"] >= RED_ESPERA_FALLO)
        if lanzar:
            _red["refrescando"] = True
    if lanzar:
        _lanzar_red()
    if r["fallo"]:
        estado = "sin-conexion"
    elif r["dato"] is None or (edad is not None and edad > RED_FRESCO):
        estado = "cargando"
    else:
        estado = "al-dia"
    d = r["dato"] or {}
    return {"configurado": True, "estado": estado, "ahora": int(ahora), "edad": int(edad) if edad is not None else None,
            **{k: d.get(k) for k in ("bloque", "hora", "alturas_hora", "comisiones", "cola", "ajuste", "millon", "halving")}, "hoy": d.get("hoy") or [],
            "_ms": r["ms"], "_responde": None if not r["intento"] else not r["fallo"]}


@app.get("/api/red")
def ver_red() -> Response:
    """(Campamento 60) «Pulso de la red»: lectura para cualquier cuenta con sesión (también quien solo mira y la tele), siempre 200. No
    escribe, no audita y no guarda quién preguntó. Nunca en la entrada (no está en PUBLICAS)."""
    e = estado_red()
    return jsonify({k: v for k, v in e.items() if not k.startswith("_")})


# ------------------------------------------------- verificación de TXID (con el nodo)
# Solo el servidor habla con el nodo (el navegador nunca), con un TXID ya validado y registrado en una compra: no es un proxy abierto.
_punta = {"altura": 0, "ts": 0.0}


def _altura_punta() -> int:
    """La altura de la punta para contar confirmaciones: la de `/api/red` si es fresca; si no, se le pregunta al nodo."""
    if not _punta["altura"] or time.time() - _punta["ts"] > 120:
        h = _nodo("/blocks/tip/height")
        if isinstance(h, bool) or not isinstance(h, int) or h <= 0:
            raise ValueError("altura de bloque inválida")
        _punta.update(altura=h, ts=time.time())
    return int(_punta["altura"])


def _tx_dict(txid: str, f: sqlite3.Row, desactualizado: bool = False) -> dict[str, Any]:
    conf = None
    if f["estado"] == "confirmada" and f["bloque"]:
        try:
            conf = max(1, _altura_punta() - int(f["bloque"]) + 1)
        except Exception:
            conf = None  # sin la altura actual no se inventa el número
    out: dict[str, Any] = {"txid": txid, "estado": f["estado"], "confirmaciones": conf, "bloque": f["bloque"],
                           "comision": f["fee"], "hora": f["hora"], "verificado": f["ts"]}
    if desactualizado:
        out["desactualizado"] = True
    return out


TX_FRESCO_S = 60  # lo que vale la respuesta de una transacción sin confirmar antes de volver a preguntarle al nodo


def verificar_tx(conn: sqlite3.Connection, txid: str) -> dict[str, Any]:
    ahora = int(time.time())
    f = conn.execute("SELECT estado, bloque, fee, hora, ts FROM tx_cache WHERE txid = ?", (txid,)).fetchone()
    if f and (f["estado"] == "confirmada" or ahora - f["ts"] < TX_FRESCO_S):
        return _tx_dict(txid, f)
    if not MEMPOOL_URL:  # sin nodo no se le pregunta a nadie: lo guardado (marcado) o nada
        return _fallo_tx(txid, f)
    try:
        j = _nodo(f"/tx/{txid}")
        if not isinstance(j, dict):
            raise ValueError("respuesta inesperada")
    except urllib.error.HTTPError as e:
        if e.code != 404:
            return _fallo_tx(txid, f)
        estado, bloque, fee, hora = "no_encontrada", None, None, None
    except Exception:
        return _fallo_tx(txid, f)
    else:
        st: dict[str, Any] = j["status"] if isinstance(j.get("status"), dict) else {}
        fee = _entero(j.get("fee"))
        if st.get("confirmed") is True and isinstance(st.get("block_height"), int):
            estado, bloque = "confirmada", st["block_height"]
            hora = st.get("block_time") if isinstance(st.get("block_time"), int) else None
        else:
            estado, bloque, hora = "pendiente", None, None
    # Una consulta más lenta no debe sustituir una confirmación recibida
    # desde otra petición mientras el nodo respondía.
    conn.execute("INSERT INTO tx_cache (txid, estado, bloque, fee, hora, ts) VALUES (?, ?, ?, ?, ?, ?) "
                 "ON CONFLICT(txid) DO UPDATE SET estado=excluded.estado, bloque=excluded.bloque, fee=excluded.fee, hora=excluded.hora, ts=excluded.ts "
                 "WHERE tx_cache.estado <> 'confirmada' AND (excluded.estado = 'confirmada' OR excluded.ts >= tx_cache.ts)",
                 (txid, estado, bloque, fee, hora, ahora))
    conn.commit()
    return _tx_dict(txid, conn.execute("SELECT estado, bloque, fee, hora, ts FROM tx_cache WHERE txid = ?", (txid,)).fetchone())


def _fallo_tx(txid: str, f: sqlite3.Row | None) -> dict[str, Any]:
    """El nodo no respondió (o no hay nodo): se sirve lo guardado marcado como desactualizado, o se avisa."""
    if f:
        return _tx_dict(txid, f, desactualizado=True)
    raise SinNodo("sin nodo") if not MEMPOOL_URL else ConnectionError("el nodo no respondió")


@app.get("/api/tx/<txid>")
def estado_tx(txid: str) -> Any:
    if not re.fullmatch(r"[0-9a-f]{64}", txid):
        return jsonify(error="TXID inválido."), 400
    conn = db()
    if not (conn.execute(f"SELECT 1 FROM compras WHERE txid = ? AND {VIGENTES} LIMIT 1", (txid,)).fetchone()
            or conn.execute("SELECT 1 FROM traslados WHERE txid = ? AND anulada_ts IS NULL LIMIT 1", (txid,)).fetchone()):
        return jsonify(error="Ese TXID no está en ninguna compra ni traslado."), 404
    try:
        return jsonify(verificar_tx(conn, txid))
    except ConnectionError:
        # Nadie tiene la culpa (no se nombra a nadie). `sin_nodo`: esta casa no tiene nodo y la lista no enseña estado.
        return jsonify(error="No se pudo comprobar ahora.", sin_nodo=not MEMPOOL_URL), 503


@app.get("/api/precio")
def precio() -> Any:
    ahora = time.time()
    with _candado:
        if not _precio["precio"] or ahora - _precio["ts"] >= PRICE_TTL:
            p, fuente = consultar_precio()
            if p:
                _precio.update(precio=p, ts=time.time(), fuente=fuente)
        edad = ahora - _precio["ts"]
        if not _precio["precio"] or edad > PRICE_MAX_STALE:
            return jsonify(error="No se pudo obtener el precio."), 503
        return jsonify(
            precio=_precio["precio"],
            fuente=_precio["fuente"],
            ts=int(_precio["ts"] * 1000),
            viejo=edad >= PRICE_TTL * 3,
        )


# ------------------------------------------------------- histórico de precios
# Cierres diarios en UTC (así vienen las velas). Se descargan en un hilo de fondo:
# el primer relleno son varias peticiones y no debe bloquear a los workers.
CB_VELAS = "https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400&start={a}T00:00:00Z&end={b}T23:59:59Z"
KR_VELAS = "https://api.kraken.com/0/public/OHLC?pair=XBTUSD&interval=1440&since={ts}"
_hist_hilo = threading.Lock()


def _hoy_utc() -> date:
    return datetime.now(UTC).date()


def _dia_utc(ts: float) -> str:
    return datetime.fromtimestamp(ts, UTC).date().isoformat()


def _meta(conn: sqlite3.Connection, clave: str) -> str | None:
    row = conn.execute("SELECT valor FROM meta WHERE clave = ?", (clave,)).fetchone()
    return row["valor"] if row else None


def _meta_poner(conn: sqlite3.Connection, clave: str, valor: str) -> None:
    conn.execute("INSERT INTO meta (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor", (clave, valor))


def velas_coinbase(a: date, b: date) -> list[tuple[str, float]]:
    out = []
    ini = a
    while ini <= b:  # Coinbase devuelve como mucho 300 velas por petición
        fin = min(b, ini + timedelta(days=299))
        for v in _get_json(CB_VELAS.format(a=ini.isoformat(), b=fin.isoformat())):
            out.append((_dia_utc(v[0]), float(v[4])))
        ini = fin + timedelta(days=1)
    return out


def velas_kraken(a: date, b: date) -> list[tuple[str, float]]:
    # Kraken solo da las últimas 720 velas: sirve de reserva para lo reciente.
    j = _get_json(KR_VELAS.format(ts=int(datetime(a.year, a.month, a.day, tzinfo=UTC).timestamp())))
    if j.get("error"):
        raise ValueError(str(j["error"]))
    filas = next(v for k, v in j["result"].items() if k != "last")
    desde, hasta = a.isoformat(), b.isoformat()
    return [(d, float(f[4])) for f in filas if desde <= (d := _dia_utc(f[0])) <= hasta]


def descargar_velas(a: date, b: date) -> tuple[list[tuple[str, float]], bool]:
    """Velas del tramo y si el tramo quedó completo (Kraken solo llega a ~2 años atrás)."""
    try:
        return velas_coinbase(a, b), True
    except Exception:
        filas = velas_kraken(a, b)
        return filas, bool(filas) and filas[0][0] <= (a + timedelta(days=3)).isoformat()


def huecos_historico(conn: sqlite3.Connection, desde: date, hoy: date) -> list[tuple[date, date]]:
    cubierto, dia = _meta(conn, "hist_desde"), _meta(conn, "hist_dia")
    if not cubierto or not dia:
        return [(desde, hoy)]
    out = []
    c = date.fromisoformat(cubierto)
    if desde < c:
        out.append((desde, c - timedelta(days=1)))
    if dia != hoy.isoformat():  # la vela de hoy cambia: se repasan los últimos días
        out.append((date.fromisoformat(dia) - timedelta(days=2), hoy))
    return out


def _tomar_candado() -> str:
    """Devuelve 'tomado', 'ocupado' (otro proceso descarga) o 'espera' (falló hace poco)."""
    conn = connect()
    try:
        conn.execute("BEGIN IMMEDIATE")  # serializa a todos los workers sobre la misma base
        ahora = time.time()
        if float(_meta(conn, "hist_bloqueo") or 0) > ahora:
            conn.rollback()
            return "ocupado"
        if float(_meta(conn, "hist_fallo") or 0) > ahora:
            conn.rollback()
            return "espera"
        _meta_poner(conn, "hist_bloqueo", str(ahora + HIST_BLOQUEO_S))
        conn.commit()
        return "tomado"
    finally:
        conn.close()


def _rellenar(desde: date) -> None:
    """Corre en un hilo: cualquier error se anota como fallo y el candado se suelta siempre."""
    conn = None
    completo = False
    try:
        conn = connect()
        hoy = _hoy_utc()
        cubre = desde
        completo = True
        for a, b in huecos_historico(conn, desde, hoy):
            filas, tramo_completo = descargar_velas(a, b)
            conn.executemany(
                "INSERT INTO precios (fecha, cierre) VALUES (?, ?) ON CONFLICT(fecha) DO UPDATE SET cierre = excluded.cierre",
                [f for f in filas if f[1] > 0 and math.isfinite(f[1])],
            )
            conn.commit()
            if not tramo_completo:
                # Solo se da por cubierto lo que de verdad llegó; el resto se reintenta más tarde.
                completo = False
                cubre = max(cubre, date.fromisoformat(filas[0][0])) if filas else max(cubre, b + timedelta(days=1))
        cubierto = _meta(conn, "hist_desde")
        _meta_poner(conn, "hist_desde", min(cubre.isoformat(), cubierto or cubre.isoformat()))
        _meta_poner(conn, "hist_dia", hoy.isoformat())
        conn.commit()
    except Exception:
        completo = False
    finally:
        try:
            c = conn or connect()
            if not completo:
                _meta_poner(c, "hist_fallo", str(time.time() + HIST_ESPERA_FALLO_S))
            _meta_poner(c, "hist_bloqueo", "0")
            c.commit()
            c.close()
        except Exception:
            pass  # sin base no hay nada que soltar: el candado caduca solo


def _lanzar_relleno(desde: date) -> str:
    with _hist_hilo:
        estado = _tomar_candado()
        if estado == "tomado":
            threading.Thread(target=_rellenar, args=(desde,), daemon=True).start()
        return estado


@app.get("/api/historico")
def historico() -> Any:
    hoy = _hoy_utc()
    txt = request.args.get("desde") or (hoy - timedelta(days=365)).isoformat()
    try:
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", txt):
            raise ValueError
        desde = date.fromisoformat(txt)
    except ValueError:
        return jsonify(error="Fecha inválida. Usa AAAA-MM-DD."), 400
    if desde > hoy:
        return jsonify(error="La fecha no puede ser futura."), 400
    if (hoy - desde).days > HIST_MAX_DIAS:
        return jsonify(error="Como mucho 10 años de histórico."), 400
    conn = db()
    cargando = False
    pendiente = bool(huecos_historico(conn, desde, hoy))
    if pendiente:
        cargando = _lanzar_relleno(desde) in ("tomado", "ocupado")
    rows = conn.execute("SELECT fecha, cierre FROM precios WHERE fecha >= ? ORDER BY fecha", (desde.isoformat(),)).fetchall()
    if not rows and not cargando:
        return jsonify(error="El histórico de precios no está disponible ahora."), 503
    resp = jsonify(
        desde=desde.isoformat(),
        precios=[[r["fecha"], round(r["cierre"], 2)] for r in rows],
        cargando=cargando,
        desactualizado=pendiente and not cargando,
    )
    if not pendiente:
        resp.headers["Cache-Control"] = "private, max-age=600"
    return resp


# ------------------------------------------------------- las últimas 24 horas (591, «El reloj del precio»)
# Una vela por hora, solo en memoria: cada proceso guarda la suya. Se piden cuando alguien llega al reloj, en segundo plano y de una en una;
# valen diez minutos y, tras un fallo, se espera antes de volver a intentar. La hora que falte, falta: no se rellena.
CB_HORAS = "https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=3600&start={a}&end={b}"
KR_HORAS = "https://api.kraken.com/0/public/OHLC?pair=XBTUSD&interval=60&since={ts}"
HORAS_TTL = 600
HORAS_ESPERA_FALLO_S = 300
_horas: dict[str, Any] = {"velas": [], "ts": 0.0, "fallo": 0.0, "pidiendo": False}
_horas_candado = threading.Lock()


def _vela(ts: Any, abre: Any, minimo: Any, maximo: Any, cierra: Any) -> list[float] | None:
    """[hora en que empieza, abre, mínimo, máximo, cierra], o nada si algún número no se entiende."""
    cifras = [float(x) for x in (abre, minimo, maximo, cierra)]
    if not all(math.isfinite(x) and x > 0 for x in cifras):
        return None
    return [int(ts), *(round(x, 2) for x in cifras)]


def descargar_horas(ahora: float) -> list[list[float]]:
    """Las 24 velas que acaban en la hora en curso, de la más vieja a la más nueva."""
    desde = int(ahora // 3600 - 23) * 3600
    try:
        a, b = (datetime.fromtimestamp(t, UTC).strftime("%Y-%m-%dT%H:%M:%SZ") for t in (desde, ahora))
        filas = [_vela(v[0], v[3], v[1], v[2], v[4]) for v in _get_json(CB_HORAS.format(a=a, b=b))]
    except Exception:
        filas = []
    if not any(filas):
        j = _get_json(KR_HORAS.format(ts=desde - 1))
        if j.get("error"):
            raise ValueError(str(j["error"]))
        filas = [_vela(f[0], f[1], f[3], f[2], f[4]) for f in next(v for k, v in j["result"].items() if k != "last")]
    velas = {v[0]: v for v in filas if v and desde <= v[0] <= ahora}
    if not velas:
        raise ValueError("sin velas")
    return [velas[k] for k in sorted(velas)]


def _traer_horas() -> None:
    try:
        velas = descargar_horas(time.time())
        with _horas_candado:
            _horas.update(velas=velas, ts=time.time())
    except Exception:
        with _horas_candado:
            _horas["fallo"] = time.time()
    finally:
        _horas["pidiendo"] = False


@app.get("/api/precio/horas")
def precio_horas() -> Any:
    ahora = time.time()
    with _horas_candado:
        toca = ahora - _horas["ts"] >= HORAS_TTL and ahora - _horas["fallo"] >= HORAS_ESPERA_FALLO_S
        if toca and not _horas["pidiendo"]:
            _horas["pidiendo"] = True
            threading.Thread(target=_traer_horas, daemon=True).start()
        cargando = _horas["pidiendo"]
        velas = [v for v in _horas["velas"] if v[0] >= (ahora // 3600 - 23) * 3600]
    if not velas and not cargando:
        return jsonify(error="Las últimas 24 horas no están disponibles ahora."), 503
    return jsonify(velas=velas, cargando=cargando)


@app.errorhandler(404)
@app.errorhandler(405)
@app.errorhandler(413)
@app.errorhandler(500)
def error_http(e: Any) -> Any:
    # En la API, errores en JSON y sin detalles internos; en el resto, el texto estándar.
    codigo = getattr(e, "code", 500) or 500
    if not request.path.startswith("/api/"):
        return e if codigo != 500 else ("Error interno.", 500)
    mensajes = {404: "No existe.", 405: "Método no permitido.", 413: "El envío es demasiado grande.", 500: "Error interno."}
    return jsonify(error=mensajes.get(codigo, "Error.")), codigo


_CON_ETAG = {"/api/compras", "/api/traslados", "/api/historico"}  # lecturas grandes que casi nunca cambian entre dos consultas


def _etag_condicional(resp: Response) -> None:
    """ETag del cuerpo y «304 sin cambios» si el navegador ya lo tiene (la app lo manda a mano: la API sigue en `no-store`)."""
    etag = '"' + hashlib.sha1(resp.get_data(), usedforsecurity=False).hexdigest()[:20] + '"'
    resp.headers["ETag"] = etag
    previos = [x.strip().removeprefix("W/") for x in request.headers.get("If-None-Match", "").split(",")]
    if etag in previos:
        resp.status_code = 304
        resp.set_data(b"")
        resp.headers.pop("Content-Length", None)


@app.after_request
def cabeceras(resp: Response) -> Response:
    # La cookie de una sesión normal (también la tele) vence junto al
    # servidor. Nunca sobrescribir la orden de salir.
    u = g.get("usuario")
    if u and u["renovar_cookie"] and request.path != "/api/logout":
        _poner_cookie(resp, request.cookies[COOKIE], max(0, u["caduca"] - int(time.time())))
    if request.method == "GET" and request.path in _CON_ETAG and resp.status_code == 200 and not resp.direct_passthrough:
        _etag_condicional(resp)
    # La TV mantiene el documento que posee la pantalla completa. Solo la
    # variante sin datos del paisaje se deja incluir desde el propio origen.
    paisaje = request.endpoint == "paisaje_tv" and resp.status_code == 200
    politica = CSP
    if request.endpoint == "inicio":
        politica = CSP.replace("img-src 'self'", "img-src 'self' blob:") + "; frame-src 'self'"
    elif paisaje:
        politica = CSP.replace("frame-ancestors 'none'", "frame-ancestors 'self'")
    resp.headers["Content-Security-Policy"] = politica
    resp.headers["X-Content-Type-Options"] = "nosniff"
    resp.headers["X-Frame-Options"] = "SAMEORIGIN" if paisaje else "DENY"
    resp.headers["Referrer-Policy"] = "no-referrer"
    resp.headers["Cross-Origin-Opener-Policy"] = "same-origin"
    resp.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=(), payment=()"
    if _vigente() and resp.status_code == 200 and _VERSIONADO.fullmatch(request.path):
        resp.headers["Cache-Control"] = "public, max-age=31536000, immutable"
    elif request.path in {"/", "/login"}:
        resp.headers["Cache-Control"] = "no-store"
    elif "Cache-Control" not in resp.headers:
        resp.headers["Cache-Control"] = "no-store" if request.path.startswith("/api/") else "no-cache"
    if request.path == "/" or request.path.startswith("/api/") or g.get("segun_cookie"):
        resp.vary.add("Cookie")
    return resp


init_db()
