"""Servidor Flask local para las pruebas de navegador: base temporal, exchanges simulados y sin red.

Uso: python tests/servidor_prueba.py PUERTO [ESCENARIO]
Escenarios: hoy (1 compra), bonito (saldo capicúa), cero (vendió todo), aniv (hoy es el aniversario de su primera compra), taldia (hoy hace un año llegó a 1M), eco (80 semanas), dos, tres, orilla (825,000 sats), medio (532,702 sats: cima 1M), nueve, anio (≈1 año de compras semanales), largo, ballena,
milbtc (como ballena, con una compra de 600 BTC: más de 1,000 BTC, para probar las cifras más largas),
mil (1,000 compras en casi seis años, con extras, ventas y traslados), miles o milesN (N compras realistas, 5,000 por defecto: rachas,
huecos y más de la mitad extra amontonadas en las caídas, varias el mismo día; campamentos 57 y 58), vacio (sin compras), sinprecio,
sinhist (sin histórico de precios), sola (una compra de hace dos meses), pocas (doce compras y sin campamento), portafolio (como anio, con Luna y Ana), lectura600 (tabla completa y nota de lectura con Luna y Ana).
Cuentas: Daf3r / clave-de-prueba-12 (admin) y Ana / lectora-de-prueba (lector).
(Campamento 60) El nodo de la casa, simulado en una base ficticia (`MEMPOOL_URL` = http://nodo.prueba/api): `RED` fija cómo está al
arrancar: `al-dia` (por defecto: tranquilo, el último bloque de hace 4 min y nada raro hoy), `sin` (sin nodo: sin `MEMPOOL_URL`), `caido`
(no responde), `502` (reiniciando), `mil` (hoy pasó el bloque 979,000), `ajuste`, `millon`, `halving` y `eco` (el último bloque, de hace
30 s). Desde la página, `GET /prueba/red?altura=…&modo=…&edad=…` cambia el nodo y refresca en el momento (solo existe aquí).
"""
import itertools
import math
import os
import random
import sys
import tempfile
import time
import urllib.error
from datetime import date, datetime, timedelta, timezone
from urllib.parse import parse_qs, urlparse

APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
NODO = "http://nodo.prueba/api"
RED = os.environ.get("RED", "al-dia")
if RED != "sin":
    os.environ["MEMPOOL_URL"] = NODO
else:
    os.environ.pop("MEMPOOL_URL", None)
os.environ["DB_PATH"] = os.path.join(tempfile.mkdtemp(), "libro.db")
os.environ.setdefault("LIMITE_ESCRITURAS", "1000000")  # estas pruebas escriben a toda prisa; el límite (idea 151) se prueba aparte en test_api
os.environ.setdefault("LOG_PETICIONES", "0")
os.environ.setdefault("MUNDO", "valle")  # (656) las pruebas de siempre ven el valle de siempre; el reino, con MUNDO=reino (tests/el_reino.mjs)
# «Hoy» como en producción (America/El_Salvador): si no, entre las 18:00 y las 24:00 allí el día UTC ya es el siguiente.
os.environ["TZ"] = "America/El_Salvador"
if hasattr(time, "tzset"):  # En Windows no existe. El cuadro de lectura también se prueba con NVDA.
    time.tzset()
sys.path.insert(0, APP)
import auth  # noqa: E402
import server  # noqa: E402

puerto = int(sys.argv[1])
esc = sys.argv[2] if len(sys.argv) > 2 else "anio"
DOS_AUTORES = esc == "autores"
if DOS_AUTORES:
    esc = "portafolio"
LECTURA = esc == "lectura600"
ADMIN_MUESTRA = "Luna" if esc == "portafolio" else "Daf3r"
if LECTURA:
    ADMIN_MUESTRA = "Luna"
    esc = "miles1000"
if esc == "portafolio":
    esc = "anio"
PRECIO = 77598.24
# `FECHA_PRUEBA` (AAAA-MM-DD) fija el «hoy» de los datos del escenario: un bloque cuyo resultado depende de la cifra exacta del saldo
# (p. ej. si caben o no los osos a 320×568) no cambia con el día de la semana en que corre. Sin ella, el día real.
HOY = date.fromisoformat(os.environ["FECHA_PRUEBA"]) if os.environ.get("FECHA_PRUEBA") else datetime.now(timezone(timedelta(hours=-6))).date()
# Precio diario simulado: interpola (en logaritmo) entre unas anclas de seis años y le añade ruido suave.
ANCLAS = [(-2192, 13800), (-2026, 63000), (-1929, 30000), (-1817, 67000), (-1597, 19000), (-1441, 15800),
          (-1209, 31000), (-1040, 42500), (-964, 71000), (-788, 54000), (-686, 106000), (-574, 77000),
          (-393, 124000), (-271, 70000), (-111, 96000), (0, PRECIO)]
rnd = random.Random(7)
PRECIOS = {}
ruido = 0.0
for (da, pa), (db_, pb) in zip(ANCLAS, ANCLAS[1:], strict=False):
    for i in range(db_ - da):
        f = i / (db_ - da)
        ruido = ruido * 0.93 + (rnd.random() - 0.5) * 0.05
        base = math.exp(math.log(pa) + (math.log(pb) - math.log(pa)) * f)
        PRECIOS[HOY + timedelta(days=da + i)] = base * (1 + ruido * math.sin(math.pi * f) * 1.6)
PRECIOS[HOY] = PRECIO
# Una caída brusca y corta (−38 % durante 16 días, hace ~3.5 meses) para que haya un tramo de «gran caída» en el gráfico.
for i in range(-112, -96):
    PRECIOS[HOY + timedelta(days=i)] *= 0.62


def ts(d: date) -> int:
    return int(datetime(d.year, d.month, d.day, tzinfo=timezone.utc).timestamp())


def _medianoche() -> int:
    return int(datetime.now().replace(hour=0, minute=0, second=0, microsecond=0).timestamp())  # TZ = America/El_Salvador


# (Campamento 60) El nodo simulado: la altura, cuánto hace de cada bloque de la última hora (en segundos, del más nuevo al más viejo), lo
# raro de hoy (altura → hora) y si responde.
NODO_SIM: dict = {"altura": 978409, "edades": [240, 318, 607, 1097, 1804, 2269, 3189, 3260], "raros": {}, "modo": "ok"}
if RED == "mil":
    NODO_SIM.update(altura=979003, raros={979000: "hace30m"})
elif RED == "ajuste":
    NODO_SIM.update(altura=979779, raros={979776: "hace30m"})
elif RED == "millon":
    NODO_SIM.update(altura=1000003, raros={1000000: "hace30m"})
elif RED == "halving":
    NODO_SIM.update(altura=1050002, raros={1050000: "hace30m"})
elif RED == "eco":
    NODO_SIM["edades"] = [30, 318, 607, 1097, 1804, 2269, 3189, 3260]
elif RED in ("caido", "502"):
    NODO_SIM["modo"] = RED


def _ts_raro(v, ahora: int) -> int:
    # «hace30m»: hoy, hace media hora (o, si aún no son las 0:30, en el primer segundo del día); un número: esa hora exacta.
    return max(_medianoche() + 1, ahora - 1800) if v == "hace30m" else int(v)


def nodo_falso(url: str):
    if NODO_SIM["modo"] == "caido":
        raise urllib.error.URLError("sin red")
    if NODO_SIM["modo"] == "502":
        raise urllib.error.HTTPError(url, 502, "Bad Gateway", {}, None)  # type: ignore[arg-type]
    ruta, ahora, h0 = url[len(NODO):], int(time.time()), NODO_SIM["altura"]
    raros = {h: _ts_raro(v, ahora) for h, v in NODO_SIM["raros"].items()}
    def bloque(h: int) -> dict:
        i = h0 - h
        ts = raros.get(h) or (ahora - NODO_SIM["edades"][i] if i < len(NODO_SIM["edades"]) else ahora - 3700 - (i - len(NODO_SIM["edades"])) * 600)
        return {"height": h, "timestamp": ts, "id": f"{h:064x}"}
    if ruta == "/v1/blocks":
        return [bloque(h0 - i) for i in range(15)]
    if ruta.startswith("/v1/blocks/"):
        h = int(ruta.rsplit("/", 1)[1])
        return [bloque(h - i) for i in range(15)]
    if ruta == "/blocks/tip/height":
        return h0
    if ruta == "/v1/fees/recommended":
        return {"fastestFee": 2, "halfHourFee": 1, "hourFee": 1, "economyFee": 1, "minimumFee": 1}
    if ruta == "/v1/fees/mempool-blocks":  # (campamento 69) tres bloques esperando: el primero casi lleno, el último a medias
        return [{"blockSize": 1_500_000, "blockVSize": 997_000, "nTx": 3120, "totalFees": 9_000_000, "medianFee": 2.4, "feeRange": [1, 2, 3]},
                {"blockSize": 1_400_000, "blockVSize": 996_000, "nTx": 2840, "totalFees": 4_000_000, "medianFee": 1.2, "feeRange": [1, 1, 2]},
                {"blockSize": 600_000, "blockVSize": 410_000, "nTx": 980, "totalFees": 900_000, "medianFee": 1, "feeRange": [1, 1, 1]}]
    if ruta == "/v1/difficulty-adjustment":
        sig = (h0 // 2016 + 1) * 2016
        return {"nextRetargetHeight": sig, "remainingBlocks": sig - h0, "estimatedRetargetDate": (ahora + (sig - h0) * 600) * 1000, "progressPercent": 32.2}
    if ruta.endswith("0123456789abcdef" * 4):
        return {"fee": 2150, "status": {"confirmed": True, "block_height": 850000, "block_time": 1700000000}}
    if ruta.endswith("abcdef0123456789" * 4):  # (campamento 69, idea 54) una que se sigue en vivo: dos veces en la cola y después, en un bloque
        _VIVA[0] += 1
        return {"fee": 640, "status": {"confirmed": False}} if _VIVA[0] <= 2 else {"fee": 640, "status": {"confirmed": True, "block_height": h0, "block_time": 1796278380}}
    if ruta.endswith("fedcba9876543210" * 4):
        return {"fee": 800, "status": {"confirmed": False}}
    raise urllib.error.HTTPError(url, 404, "no", {}, None)  # type: ignore[arg-type]


def falso(url: str, timeout: int = 8):
    """Sustituye a server._get_json: el nodo de la casa y Coinbase simulados; Kraken no existe."""
    if url.startswith(NODO):
        return nodo_falso(url)
    if esc == "sinhist":
        raise OSError("histórico caído")
    q = parse_qs(urlparse(url).query)
    if "granularity=3600" in url:  # (591) las últimas 24 horas: una ola alrededor del precio de hoy
        hora = int(time.time() // 3600) * 3600
        cierre = [round(PRECIO * (1 + 0.018 * math.sin(k * 0.42) + 0.006 * math.sin(k * 1.7)), 2) for k in range(25)]
        return [[hora - k * 3600, min(cierre[k], cierre[k + 1]) * (1 - 0.002 - 0.002 * (k % 3)), max(cierre[k], cierre[k + 1]) * (1.002 + 0.0015 * (k % 4)), cierre[k + 1], cierre[k], 5] for k in range(24)]
    if "coinbase" in url:
        a = date.fromisoformat(q["start"][0][:10])
        b = date.fromisoformat(q["end"][0][:10])
        time.sleep(0.25)  # el relleno tarda: se ve el esqueleto y el sondeo
        out = []
        d = b
        while d >= a:
            if d in PRECIOS:
                out.append([ts(d), 1, 2, 3, PRECIOS[d], 5])
            d -= timedelta(days=1)
        return out
    raise OSError("sin kraken en pruebas")


server._get_json = falso
server.TX_FRESCO_S = 0  # (69 · 54) para seguir una transacción en la prueba sin esperar el minuto
_VIVA = [0]
server.consultar_precio = (lambda: (None, None)) if esc == "sinprecio" else (lambda: (PRECIO, "Coinbase"))

conn = server.connect()


def comprar(d: date, monto: float, sats: int | None = None) -> None:
    p = PRECIOS.get(d, PRECIO)
    s = sats or round(monto / p * 1e8)
    server.insertar(conn, (d.isoformat(), monto, monto * 1e8 / s, s))


if esc in ("hoy", "sinprecio", "sinhist"):
    comprar(HOY - timedelta(days=3), 28.68, 36578)
elif esc == "nueve":
    for k in range(9, 0, -1):
        comprar(HOY - timedelta(days=k * 7 - 3), 25.0)
elif esc == "bonito":  # saldo capicúa: 1,234,321 sats
    comprar(HOY - timedelta(days=10), 500.0, 1_000_000)
    comprar(HOY - timedelta(days=3), 200.0, 234_321)
elif esc == "cero":  # compró y vendió todo: campamento base con el bosque en pie
    comprar(HOY - timedelta(days=24), 25.0, 30_000)
    comprar(HOY - timedelta(days=17), 25.0, 30_000)
    comprar(HOY - timedelta(days=10), 25.0, 30_000)
    comprar(HOY - timedelta(days=5), 25.0, 30_000)
    server.insertar(conn, ((HOY - timedelta(days=2)).isoformat(), 100.0, 100000.0, 120_000), None, "venta", "Gasto", 0)
elif esc == "aniv":  # la primera compra fue hace exactamente un año (hoy es su aniversario) y hay compras semanales desde entonces
    ya = HOY.replace(year=HOY.year - 1, day=28) if (HOY.month == 2 and HOY.day == 29) else HOY.replace(year=HOY.year - 1)
    comprar(ya, 25.0, 30_000)
    for k in range(40, 0, -1):
        comprar(HOY - timedelta(days=3 + k * 7), 25.0, 30_000)
elif esc == "taldia":  # (campamento 23) un día como hoy: hace dos años llegó a 250k y hace un año, al campamento 1M (gana el campamento)
    def hace(anios: int) -> date:
        return HOY.replace(year=HOY.year - anios, day=28) if (HOY.month == 2 and HOY.day == 29) else HOY.replace(year=HOY.year - anios)

    def con_precio(d: date, s: int) -> None:
        comprar(d, round(PRECIOS.get(d, PRECIO) * s / 1e8, 2), s)

    ya2, ya1 = hace(2), hace(1)
    con_precio(ya2 - timedelta(days=30), 200_000)
    con_precio(ya2, 60_000)  # 260k: cruza 250k (principal)
    for k in range(1, 12):
        con_precio(ya2 + timedelta(days=30 * k), 60_000)  # 920k un mes antes del año
    con_precio(ya1, 100_000)  # 1,020,000: cruza el campamento 1M
    for k in range(1, 12):
        con_precio(ya1 + timedelta(days=30 * k), 25_000)
elif esc == "dos":
    comprar(HOY - timedelta(days=10), 25.0)
    comprar(HOY - timedelta(days=3), 28.68, 36578)
elif esc == "sola":  # (809) una sola compra, de hace dos meses: ya es recuerdo y aún no hay campamento
    comprar(HOY - timedelta(days=61), 28.68, 36578)
elif esc == "pocas":  # (809) tres meses de compras chicas: hay de qué acordarse y todavía no se llega al primer campamento
    for k in range(12, 0, -1):
        comprar(HOY - timedelta(days=k * 7 + 3), 4.5, 6_100)
elif esc == "tres":
    comprar(HOY - timedelta(days=17), 30.0)
    comprar(HOY - timedelta(days=10), 25.0)
    comprar(HOY - timedelta(days=3), 28.68, 36578)
elif esc == "orilla":
    comprar(HOY - timedelta(days=3), 412.5, 825_000)
elif esc == "medio":  # (pulido de la tele) 532,702 sats, cima 1M: el saldo con el que el dueño vio «sats» sobre «Tú» en la tele
    for k, s in enumerate((38_000, 41_250, 36_900, 44_100, 39_800, 42_600, 37_700, 40_300, 43_900, 38_400, 41_000, 45_852, 42_900)):
        d = HOY - timedelta(days=3 + (12 - k) * 7)
        comprar(d, round(PRECIOS.get(d, PRECIO) * s / 1e8, 2), s)
elif esc == "mil":
    # 1,000 compras: una cada ~2 días durante casi seis años (el volumen que tendría la app tras mucho tiempo de uso).
    r3 = random.Random(1000)
    for k in range(1000):
        d = HOY - timedelta(days=3 + round((999 - k) * 2.1))
        monto = round(r3.choice([10, 15, 20, 25, 25, 30]) + r3.random() * 5, 2)
        comprar(d, monto)
        if k % 97 == 50:  # alguna compra extra por una caída, con su nota
            conn.execute("UPDATE compras SET extra = 1, nota = 'Caída' WHERE id = (SELECT MAX(id) FROM compras)")
        if k % 40 == 7:  # unas etiquetas para probar el filtro (cumpleaños sale pocas veces; bono más)
            conn.execute("UPDATE compras SET etiquetas = ? WHERE id = (SELECT MAX(id) FROM compras)", ("cumpleaños,bono" if k % 80 == 7 else "bono",))
    for k in range(6):  # unas ventas pequeñas y dos traslados
        server.insertar(conn, ((HOY - timedelta(days=100 + k * 300)).isoformat(), 5.0, 60000.0, 8000), None, "venta", "Gasto", 0)
    for fecha, sentido, sats in ((HOY - timedelta(days=500), "a_wallet", 3_000_000), (HOY - timedelta(days=60), "a_wallet", 1_500_000)):
        conn.execute("INSERT INTO traslados (fecha, sats, sentido, creado) VALUES (?, ?, ?, ?)", (fecha.isoformat(), sats, sentido, 1))
    conn.commit()
elif esc.startswith("miles"):
    # (Campamentos 57 y 58) `miles` o `milesN` (p. ej. `miles1000`; 5,000 por defecto): N compras realistas en 3–5 años: ritmo
    # regular con rachas y huecos, extras en las caídas (varias el mismo día), ventas ocasionales y traslados.
    N = int(esc[5:] or 5000)
    dias = 1095 if N <= 300 else 1825
    rm = random.Random(N)
    reg = int(N * 0.4)
    paso = dias / reg
    huecos = [(rm.randint(100, dias - 100), rm.randint(18, 45)) for _ in range(4)]
    plan = []
    t = 0.0
    while t < dias - 3:
        k = int(t)
        if not any(a <= k < a + b for a, b in huecos):
            plan.append((HOY - timedelta(days=dias - k), False))
        t += paso * (0.6 + rm.random() * 0.8)
    # caída respecto al máximo de 60 días: ahí caen las extras
    peso = []
    for k in range(dias - 2):
        d = HOY - timedelta(days=dias - k)
        mx = max(PRECIOS.get(d - timedelta(days=j), PRECIO) for j in range(0, 60, 3))
        c = max(0.0, 1 - PRECIOS.get(d, PRECIO) / mx)
        peso.append((c ** 2.2) * (1.6 if rm.random() < 0.25 else 0.4) + 0.0004)
    for k in rm.choices(range(dias - 2), weights=peso, k=N - len(plan)):
        plan.append((HOY - timedelta(days=dias - k), True))
    plan.sort(key=lambda x: x[0])
    for i, (d, ex) in enumerate(plan):
        monto = round((rm.choice([20, 25, 25, 30]) if ex else rm.choice([10, 10, 15, 15, 20])) + rm.random() * 3, 2)
        comprar(d, monto)
        if ex:
            conn.execute("UPDATE compras SET extra = 1" + (", nota = 'Caída'" if i % 23 == 0 else "") + " WHERE id = (SELECT MAX(id) FROM compras)")
        elif i % 57 == 5:
            conn.execute("UPDATE compras SET etiquetas = ? WHERE id = (SELECT MAX(id) FROM compras)", ("cumpleaños,bono" if i % 114 == 5 else "bono",))
    if LECTURA:
        # Una fecha propia evita empates al ordenar las filas de la tabla.
        comprar(HOY - timedelta(days=1), 25.0)
        nota = "Prueba de lectura del movimiento. El sendero sigue junto al lago hasta la puerta del refugio. Fin de la nota."
        conn.execute("UPDATE compras SET nota = ? WHERE id = (SELECT id FROM compras ORDER BY fecha DESC, id DESC LIMIT 1)", (nota,))
    for k in range(max(2, N // 250)):
        server.insertar(conn, ((HOY - timedelta(days=40 + k * (dias - 80) // max(2, N // 250))).isoformat(), 40.0, 60000.0, 60000), None, "venta", "Gasto", 0)
    for k in range(6):
        conn.execute("INSERT INTO traslados (fecha, sats, sentido, creado) VALUES (?, ?, ?, ?)", ((HOY - timedelta(days=60 + k * 280)).isoformat(), 2_000_000, "a_wallet", 1))
    conn.commit()
    print("miles", N, "compras", len(plan), "extras", sum(1 for _, e in plan if e), file=sys.stderr)
elif esc in ("anio", "eco", "largo", "ballena", "milbtc"):
    semanas = {"anio": 52, "eco": 80, "largo": 300, "ballena": 300, "milbtc": 300}[esc]
    r2 = random.Random(len(esc) * 13)
    for k in range(semanas - 1, -1, -1):
        if r2.random() < 0.06:
            continue
        ref = HOY - timedelta(days=3 + k * 7)
        # Un día antes como mucho, pero sin salirse de la semana (lunes a domingo) de `ref`: si no, los jueves
        # —cuando HOY - 3 cae en lunes— la compra pasaba a la semana anterior y la racha se rompía sola.
        d = ref - timedelta(days=r2.randint(0, 1) if ref.weekday() > 0 else (r2.randint(0, 1) and 0))
        base = 14 if esc in ("anio", "eco") else 12 + (semanas - k) * 0.05
        if esc in ("ballena", "milbtc"):
            base *= 2500
        comprar(d, round(base + r2.random() * base * 0.8, 2))
    if esc == "milbtc":  # cifras largas (campamento 20): una compra de 600 BTC deja el saldo por encima de 1,000 BTC
        comprar(HOY - timedelta(days=10), round(PRECIOS[HOY - timedelta(days=10)] * 600, 2), 60_000_000_000)
if esc == "eco":  # la semana en una línea (campamento 18): la compra de hace un año lleva su nota, y el Diario la trae de vuelta
    ya = HOY.replace(year=HOY.year - 1, day=28) if (HOY.month == 2 and HOY.day == 29) else HOY.replace(year=HOY.year - 1)
    semana_ya = ((ya - timedelta(days=6)).isoformat(), ya.isoformat())
    if conn.execute("SELECT 1 FROM compras WHERE fecha BETWEEN ? AND ?", semana_ya).fetchone() is None:  # esa semana pudo quedar sin compra
        comprar(ya - timedelta(days=2), 20.0)
    conn.execute("UPDATE compras SET nota = 'Sofi perdió su primer diente' WHERE id = (SELECT id FROM compras WHERE fecha BETWEEN ? AND ? ORDER BY fecha DESC, id DESC LIMIT 1)", semana_ya)
auth.crear_usuario(conn, ADMIN_MUESTRA, "clave-de-prueba-12", "admin", "prueba")
auth.crear_usuario(conn, "Ana", "lectora-de-prueba", "lector", "prueba")
if DOS_AUTORES:
    auth.crear_usuario(conn, "Sol", "clave-de-prueba-12", "admin", "prueba")
if esc in ("anio", "largo"):  # una carta que ya se abrió (campamento 15A), para probar cómo se lee
    conn.execute("INSERT INTO capsulas (texto, abre_fecha, creado, autor) VALUES (?, ?, ?, ?)",
                 ("Querida familia:\n\nSi leen esto, ya llegamos lejos.\nCon cariño, papá", (HOY - timedelta(days=20)).isoformat(), 1_700_000_000, ADMIN_MUESTRA))
if esc == "mil":  # (campamento 69) la bandeja: avisos que ya le llegaron a cada cuenta (los de la lectora no los ve el admin)
    import time as _t
    _ids = {r[1]: r[0] for r in conn.execute("SELECT id, nombre FROM usuarios")}
    for quien, cat, texto, hace in (("Ana", "movimiento", "Se anotó una compra de 25,000 sats. El valle amaneció despejado.", 3 * 86400),
                                    ("Ana", "hito", "El libro cruzó la etapa de 3.5M sats.", 26 * 3600),
                                    ("Ana", "diario", "Ya está el Diario del domingo.", 2 * 3600),
                                    (ADMIN_MUESTRA, "recordatorio", "Esta semana aún no hay compra anotada.", 5 * 3600)):
        conn.execute("INSERT INTO avisos_enviados (usuario_id, categoria, texto, ts) VALUES (?, ?, ?, ?)", (_ids[quien], cat, texto, int(_t.time()) - hace))
conn.commit()
conn.close()
if os.environ.get("PRUEBA_RESTAURAR") == "1":
    # Arranca la misma app con una restauración real de esta base temporal.
    # La original y las copias viven exclusivamente en el directorio de prueba.
    import backup

    carpeta = os.path.dirname(os.environ["DB_PATH"])
    backup.DB_PATH = os.environ["DB_PATH"]
    backup.DEST = os.path.join(carpeta, "copias")
    restaurada = os.path.join(carpeta, "restaurada.db")
    if not backup.run():
        raise RuntimeError("No se pudo respaldar la base de prueba")
    _, problemas = backup.restaurar(destino=restaurada)
    if problemas:
        raise RuntimeError(problemas)
    server.DB_PATH = restaurada
# (Campamento 61) Con varias pruebas a la vez, dos servidores podrían pedir el mismo puerto: el segundo no arranca y su prueba hablaría
# con el del otro. Con `PRUEBA_ID`, cada respuesta dice de quién es, y quien lo arrancó lo comprueba en /healthz.
if os.environ.get("PRUEBA_ID"):
    _id = os.environ["PRUEBA_ID"]

    @server.app.after_request
    def _quien(r):  # type: ignore[no-untyped-def]
        r.headers["X-Prueba-Id"] = _id
        return r


# Solo en este servidor de pruebas. Chromium puede notificar el mismo 200
# desde disco. Cada entrega HTTP lleva un número que la caché conserva.
_entregas_insignias = itertools.count(1)


@server.app.after_request
def _marcar_insignias(r):  # type: ignore[no-untyped-def]
    if server.request.path == "/insignias.webp":
        r.headers["X-Prueba-Entrega"] = str(next(_entregas_insignias))
    return r


@server.app.get("/prueba/red")
def _prueba_red():  # type: ignore[no-untyped-def]
    """(Campamento 60) Solo en las pruebas: cambia el nodo simulado y refresca en el momento (sin esperar los 45 s del servidor)."""
    q = server.request.args
    if "altura" in q:
        NODO_SIM["altura"] = int(q["altura"])
    if "modo" in q:
        NODO_SIM["modo"] = q["modo"]
    if "edad" in q:
        NODO_SIM["edades"] = [int(q["edad"]), *NODO_SIM["edades"][1:]]
    if "raro" in q:  # altura:hora (segundos; «hace30m»: hoy, hace media hora)
        h, _, v = q["raro"].partition(":")
        NODO_SIM["raros"][int(h)] = v
    if "viejo" in q:  # el dato del servidor, de hace N segundos (nadie preguntaba)
        with server._red_lock:
            server._red["ts"] -= int(q["viejo"]); server._red["intento"] -= int(q["viejo"])
        return server.jsonify(ok=True)
    server._refrescar_red()
    return server.jsonify({k: v for k, v in server.estado_red().items() if not k.startswith("_")})


server.app.run(port=puerto, threaded=True)
