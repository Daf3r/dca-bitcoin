"""Respaldo consistente de la base SQLite.

Uso:
  python backup.py                una copia ahora
  python backup.py --loop         una copia cada BACKUP_INTERVAL_HOURS (por defecto 24) y, una vez por semana, una
                                  prueba de restauración del último respaldo
  python backup.py --probar       la prueba de restauración ahora (sale con 1 si encuentra algo)
  python backup.py --restaurar [ARCHIVO] [--a RUTA] [--reemplazar]
                                  recupera la base desde un respaldo (por defecto, el más reciente) en RUTA (por defecto
                                  `libro.restaurada.db` junto a la base real). Con --reemplazar, RUTA puede ser la base
                                  real: la actual se guarda antes como `.antes-FECHA`. Pasos completos: README, «Restaurar».
  (el chequeo de salud de docker-compose vive en salud.py)

Cifrado opcional (idea 153): con BACKUP_CLAVE (o BACKUP_CLAVE_ARCHIVO, la ruta de un archivo con la clave) cada respaldo se guarda
cifrado (AES-256-GCM, clave derivada con scrypt) como `libro-FECHA.db.cifrado` y no queda copia en claro. SIN LA CLAVE ESOS RESPALDOS
NO SE PUEDEN ABRIR: guárdala aparte (por ejemplo en tu gestor de contraseñas). `--restaurar` y `--probar` leen la misma variable.

Usa la API de respaldo de SQLite, que produce una copia coherente aunque la
app esté escribiendo, y verifica la copia antes de conservarla.
"""
import glob
import hashlib
import os
import secrets
import shutil
import sqlite3
import sys
import tempfile
import time
from collections.abc import Iterator
from contextlib import closing, contextmanager
from pathlib import Path

DB_PATH = os.environ.get("DB_PATH", "/data/libro.db")
DEST = os.environ.get("BACKUP_DIR", "/data/backups")
KEEP = int(os.environ.get("BACKUP_KEEP", "30"))
INTERVAL = int(os.environ.get("BACKUP_INTERVAL_HOURS", "24")) * 3600


MAGIA = b"LDCA1"  # cabecera de los respaldos cifrados


def _clave_cifrado() -> str | None:
    """La clave de cifrado de los respaldos, de BACKUP_CLAVE o del archivo BACKUP_CLAVE_ARCHIVO; None si no se pidió cifrar."""
    if (c := os.environ.get("BACKUP_CLAVE", "")):
        return c
    if (ruta := os.environ.get("BACKUP_CLAVE_ARCHIVO", "")):
        with open(ruta, encoding="utf-8") as f:
            return f.read().strip() or None
    return None


def cifrar_archivo(origen: str, destino: str, clave: str) -> None:
    """`MAGIA + sal(16) + nonce(12) + AES-256-GCM`; la clave sale de la contraseña con scrypt (n=2^15, r=8, p=1) y la cabecera va autenticada."""
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.scrypt import Scrypt

    sal, nonce = os.urandom(16), os.urandom(12)
    k = Scrypt(salt=sal, length=32, n=2**15, r=8, p=1).derive(clave.encode())
    with open(origen, "rb") as f:
        datos = f.read()
    cifrado = AESGCM(k).encrypt(nonce, datos, MAGIA + sal)
    tmp = destino + ".tmp"
    with open(tmp, "wb") as f:
        f.write(MAGIA + sal + nonce + cifrado)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, destino)


def descifrar_archivo(origen: str, destino: str, clave: str) -> None:
    """Deja en `destino` la base descifrada; ValueError si la clave no es la correcta o el archivo está dañado."""
    from cryptography.exceptions import InvalidTag
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
    from cryptography.hazmat.primitives.kdf.scrypt import Scrypt

    with open(origen, "rb") as f:
        datos = f.read()
    if not datos.startswith(MAGIA) or len(datos) < len(MAGIA) + 28 + 16:
        raise ValueError("no es un respaldo cifrado de Libro DCA")
    sal = datos[len(MAGIA):len(MAGIA) + 16]
    nonce = datos[len(MAGIA) + 16:len(MAGIA) + 28]
    k = Scrypt(salt=sal, length=32, n=2**15, r=8, p=1).derive(clave.encode())
    try:
        claro = AESGCM(k).decrypt(nonce, datos[len(MAGIA) + 28:], MAGIA + sal)
    except InvalidTag:
        raise ValueError("la clave no es la correcta o el respaldo está dañado") from None
    with open(destino, "wb") as f:
        f.write(claro)


def respaldos(carpeta: str | None = None) -> list[str]:
    """Los respaldos de la carpeta, del más viejo al más nuevo (en claro o cifrados)."""
    c = carpeta or DEST
    return sorted(glob.glob(os.path.join(c, "libro-*.db")) + glob.glob(os.path.join(c, "libro-*.db.cifrado")), key=os.path.basename)


def _abrible(ruta: str, carpeta_temporal: str) -> str:
    """La ruta de una copia en claro de ese respaldo: él mismo si no está cifrado; si lo está, lo descifra en la carpeta temporal."""
    if not ruta.endswith(".cifrado"):
        return ruta
    clave = _clave_cifrado()
    if not clave:
        raise ValueError("el respaldo está cifrado: define BACKUP_CLAVE (o BACKUP_CLAVE_ARCHIVO) para poder abrirlo")
    claro = os.path.join(carpeta_temporal, "descifrado.db")
    descifrar_archivo(ruta, claro, clave)
    return claro


TABLAS_CLAVE = ("compras", "traslados", "usuarios", "auditoria", "precios", "meta")  # lo que un respaldo debe traer
PRUEBA_CADA = 7 * 24 * 3600  # la prueba de restauración corre una vez por semana
MARCA_PRUEBA = ".restauracion"  # su marca de tiempo (mtime) dice cuándo fue la última


def _huella_auditoria(conn: sqlite3.Connection, hasta_id: int) -> str:
    """Huella de las filas de auditoría hasta cierto id. La tabla es de solo añadir: no puede cambiar entre el respaldo y la base real."""
    h = hashlib.sha256()
    for fila in conn.execute("SELECT * FROM auditoria WHERE id <= ? ORDER BY id", (hasta_id,)):
        h.update(repr(tuple(fila)).encode())
    return h.hexdigest()


def probar_restauracion(respaldo: str | None = None, db_vivo: str | None = None) -> list[str]:
    """Restaura el respaldo más reciente en un archivo temporal y lo compara con la base real.

    Devuelve los problemas encontrados (lista vacía = todo bien). Comprueba que la copia se abre, que pasa su revisión de
    integridad, que trae las tablas clave, que no tiene filas que la base real no tenga y que las filas de auditoría
    (de solo añadir) son idénticas. No toca la base real ni los respaldos: trabaja con una copia en una carpeta temporal.
    """
    db_vivo = db_vivo or DB_PATH
    if respaldo is None:
        archivos = respaldos()
        if not archivos:
            return ["No hay ningún respaldo que probar."]
        respaldo = archivos[-1]
    problemas: list[str] = []
    with tempfile.TemporaryDirectory() as d:
        copia = os.path.join(d, "restaurada.db")
        try:
            shutil.copy2(_abrible(respaldo, d), copia)
        except ValueError as e:
            return [f"No se pudo abrir el respaldo: {e}"]
        try:
            rest = sqlite3.connect(copia)
            vivo = sqlite3.connect(f"file:{db_vivo}?mode=ro", uri=True, timeout=15)
        except sqlite3.Error as e:
            return [f"No se pudo abrir la copia restaurada o la base real: {e}"]
        try:
            try:
                if rest.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                    problemas.append("la copia restaurada no pasa su revisión de integridad")
                tablas = {r[0] for r in rest.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
            except sqlite3.Error as e:
                return [f"La copia restaurada está dañada: {e}"]
            faltan = [t for t in TABLAS_CLAVE if t not in tablas]
            if faltan:
                problemas.append("a la copia le faltan tablas: " + ", ".join(faltan))
            for t in [t for t in ("compras", "traslados", "usuarios", "auditoria") if t in tablas]:
                n_rest = rest.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
                n_vivo = vivo.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0]
                if n_rest > n_vivo:
                    problemas.append(f"el respaldo tiene más filas de {t} ({n_rest}) que la base real ({n_vivo})")
            if "auditoria" in tablas:
                ultimo = rest.execute("SELECT COALESCE(MAX(id), 0) FROM auditoria").fetchone()[0]
                if _huella_auditoria(rest, ultimo) != _huella_auditoria(vivo, ultimo):
                    problemas.append("las filas de auditoría del respaldo no coinciden con las de la base real (esa tabla solo se añade)")
        except sqlite3.Error as e:
            problemas.append(f"error al comparar con la base real: {e}")
        finally:
            rest.close()
            vivo.close()
    return problemas


@contextmanager
def _directorio(carpeta: str) -> Iterator[int | None]:
    """El mismo cerrojo de directorio que usa el arranque de la app. Se suelta incluso si muere el proceso."""
    os.makedirs(carpeta, exist_ok=True)
    fd = os.open(carpeta, os.O_RDONLY) if os.name == "posix" else None
    try:
        if fd is not None:
            import fcntl
            fcntl.flock(fd, fcntl.LOCK_EX)
        yield fd
    finally:
        if fd is not None:
            os.close(fd)


def _persistir(archivo: str) -> None:
    with open(archivo, "rb") as f:
        os.fsync(f.fileno())


def _guardar_anterior(destino: str, temporal: str, directorio: int | None) -> None:
    """La base original permanece en su ruta. Publicar la copia verificada, con los auxiliares que le corresponden,
    antes de que SQLite consolide el WAL original. La aplicación y avisos deben estar detenidos."""
    sufijos = [s for s in ("-wal", "-shm", "-journal") if os.path.exists(destino + s)]
    if not os.path.exists(destino):
        if sufijos:
            raise OSError("Hay auxiliares sin base. Conserva el directorio y restaura en una ruta nueva con --a.")
        return
    copia = os.path.join(temporal, "anterior.db")
    for sufijo in [*sufijos, ""]:
        shutil.copy2(destino + sufijo, copia + sufijo)
    with closing(sqlite3.connect(Path(copia).as_uri() + "?mode=ro", uri=True)) as previa:
        if previa.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
            raise OSError("No se pudo verificar la base anterior. Restaura en una ruta nueva con --a.")
    marca = time.strftime("%Y%m%d-%H%M%S")
    antes = f"{destino}.antes-{marca}-{secrets.token_hex(4)}"
    # Solo cuando los auxiliares ya están en su sitio aparece el archivo
    # principal. Un enlace nunca reemplaza otra copia del mismo segundo.
    for sufijo in [*sufijos, ""]:
        _persistir(copia + sufijo)
        os.link(copia + sufijo, antes + sufijo)
    if directorio is not None:
        os.fsync(directorio)
    # Pedirle a SQLite que consolide hasta la última página confirmada.
    # El destino ya no depende de un auxiliar al sustituirse de una vez.
    with closing(sqlite3.connect(Path(destino).as_uri() + "?mode=rw", uri=True)) as anterior:
        if anterior.execute("PRAGMA wal_checkpoint(TRUNCATE)").fetchone()[0] or anterior.execute("PRAGMA journal_mode=DELETE").fetchone()[0] != "delete":
            raise OSError("No se pudo cerrar el WAL. Detén la app y los avisos antes de reemplazar la base.")
        anterior.execute("BEGIN EXCLUSIVE")
        anterior.rollback()
    if any(os.path.exists(destino + s) for s in ("-wal", "-shm", "-journal")):
        raise OSError("La base aún tiene archivos auxiliares. No se sustituyó.")
    _persistir(destino)
    if directorio is not None:
        os.fsync(directorio)


def restaurar(respaldo: str | None = None, destino: str | None = None, reemplazar: bool = False) -> tuple[str | None, list[str]]:
    """Recupera la base en una ruta nueva o, con --reemplazar, tras verificar y conservar el destino previo.
    Para sustituir la base real primero hay que detener la app y los avisos."""
    if respaldo is None:
        archivos = respaldos()
        if not archivos:
            return None, ["No hay ningún respaldo que restaurar."]
        respaldo = archivos[-1]
    if not os.path.isfile(respaldo):
        return respaldo, [f"No existe el respaldo {respaldo}."]
    destino = os.path.abspath(destino or os.path.join(os.path.dirname(DB_PATH) or ".", "libro.restaurada.db"))
    carpeta = os.path.dirname(destino)
    try:
        with _directorio(carpeta) as directorio:
            if os.path.exists(destino) and not reemplazar:
                return respaldo, [f"Ya existe {destino}; usa --reemplazar para guardarla como .antes y restaurar encima."]
            if os.path.exists(destino) and os.path.samefile(respaldo, destino):
                return respaldo, ["El respaldo y el destino son el mismo archivo."]
            with tempfile.TemporaryDirectory(prefix=f".{os.path.basename(destino)}.restaurando-", dir=carpeta) as temporal:
                origen = _abrible(respaldo, temporal)
                return respaldo, _restaurar_desde(origen, destino, temporal, directorio)
    except ValueError as e:
        return respaldo, [str(e)]
    except sqlite3.DatabaseError as e:
        return respaldo, [f"No se pudo verificar la base o el respaldo ({e})."]
    except OSError as e:
        return respaldo, [f"No se pudo completar la restauración ({e}). Revisa el destino y la copia .antes antes de continuar."]


def _restaurar_desde(respaldo: str, destino: str, temporal: str, directorio: int | None) -> list[str]:
    nuevo = os.path.join(temporal, "nueva.db")
    with closing(sqlite3.connect(Path(respaldo).absolute().as_uri() + "?mode=ro", uri=True)) as src:
        if src.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
            return ["El respaldo no pasa la revisión de integridad: no se restauró nada."]
        faltan = [t for t in TABLAS_CLAVE if not src.execute("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?", (t,)).fetchone()]
        if faltan:
            return [f"Al respaldo le faltan tablas ({', '.join(faltan)}): no se restauró nada."]
        with closing(sqlite3.connect(nuevo)) as dst:
            src.backup(dst)
            if dst.execute("PRAGMA journal_mode=DELETE").fetchone()[0] != "delete" or dst.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
                return ["La copia restaurada no pasó la revisión de integridad: no se restauró nada."]
    _persistir(nuevo)
    _guardar_anterior(destino, temporal, directorio)
    os.replace(nuevo, destino)
    if directorio is not None:
        os.fsync(directorio)
    return []


def prueba_semanal(ahora: float | None = None) -> list[str] | None:
    """Corre la prueba de restauración si pasó una semana desde la última. None si todavía no tocaba."""
    marca = os.path.join(DEST, MARCA_PRUEBA)
    ahora = ahora or time.time()
    if os.path.exists(marca) and ahora - os.path.getmtime(marca) < PRUEBA_CADA:
        return None
    problemas = probar_restauracion()
    os.makedirs(DEST, exist_ok=True)
    with open(marca, "w") as f:
        f.write(time.strftime("%Y-%m-%d %H:%M:%S") + (" con problemas" if problemas else " bien") + "\n")
    return problemas


def avisar_fallo(texto: str = "El respaldo diario falló. Revisa el servidor.") -> None:
    """Avisa por push al admin de que el respaldo falló. Es secundario: si no se puede avisar, solo se registra."""
    try:
        import push  # misma imagen que la app; sin suscripciones simplemente no hay a quién avisar

        conn = sqlite3.connect(DB_PATH, timeout=15)
        conn.row_factory = sqlite3.Row
        try:
            push.notificar(conn, "respaldo", "Libro DCA", texto, "respaldo")
        finally:
            conn.close()
    except Exception as e:  # noqa: BLE001
        print(f"backup: no se pudo avisar del fallo ({type(e).__name__}: {e})", file=sys.stderr, flush=True)


def _publicar(archivo: str, cifrado: bool) -> tuple[str, int]:
    """Solo se ven las copias verificadas. El contador conserva el orden aunque haya más de una por segundo."""
    with _directorio(DEST) as directorio:
        nombre = time.strftime("libro-%Y%m%d-%H%M%S")
        anteriores = [os.path.basename(f).removesuffix(".cifrado").removesuffix(".db") for f in respaldos()]
        numero = 0
        for base in anteriores:
            sufijo = base.removeprefix(nombre + "_")
            if base == nombre:
                numero = max(numero, 1)
            elif base.startswith(nombre + "_") and sufijo.isdecimal() and len(sufijo) <= 9:
                numero = max(numero, int(sufijo) + 1)
        extension = ".db.cifrado" if cifrado else ".db"
        while True:
            final = os.path.join(DEST, nombre + (f"_{numero:06}" if numero else "") + extension)
            try:
                os.link(archivo, final)
                break
            except FileExistsError:
                numero += 1
        if directorio is not None:
            os.fsync(directorio)
        todas = respaldos()
        for f in todas[:-KEEP]:
            os.remove(f)
        return final, len(todas[-KEEP:])


def run() -> bool:
    if not os.path.exists(DB_PATH):
        print("backup: todavía no existe la base, nada que copiar", flush=True)
        return True
    os.makedirs(DEST, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".copia-", dir=DEST) as temporal:
        tmp = os.path.join(temporal, "libro.db")
        with closing(sqlite3.connect(Path(DB_PATH).absolute().as_uri() + "?mode=ro", uri=True, timeout=30)) as src, closing(sqlite3.connect(tmp)) as dst:
            src.backup(dst)
            ok = dst.execute("PRAGMA journal_mode=DELETE").fetchone()[0] == "delete" and dst.execute("PRAGMA integrity_check").fetchone()[0] == "ok"
            filas = dst.execute("SELECT COUNT(*) FROM compras").fetchone()[0]
        if not ok:
            print("backup: la copia no pasó la verificación, se descartó", file=sys.stderr, flush=True)
            return False
        clave = _clave_cifrado()
        archivo = tmp
        if clave:
            archivo = tmp + ".cifrado"
            cifrar_archivo(tmp, archivo, clave)
            prueba = os.path.join(temporal, "prueba.db")
            try:
                descifrar_archivo(archivo, prueba, clave)
                with open(prueba, "rb") as a, open(tmp, "rb") as b:
                    igual = hashlib.sha256(a.read()).digest() == hashlib.sha256(b.read()).digest()
            except ValueError:
                igual = False
            if not igual:
                print("backup: el respaldo cifrado no se pudo descifrar de vuelta, se descartó", file=sys.stderr, flush=True)
                return False
        _persistir(archivo)
        final, cantidad = _publicar(archivo, bool(clave))
    print(f"backup: {final} ({filas} compras{', cifrado' if clave else ''}), copias guardadas: {cantidad}", flush=True)
    return True


if __name__ == "__main__":
    if "--restaurar" in sys.argv:
        args = sys.argv[sys.argv.index("--restaurar") + 1:]
        destino_arg = args[args.index("--a") + 1] if "--a" in args and args.index("--a") + 1 < len(args) else None
        sueltos = [a for i, a in enumerate(args) if not a.startswith("--") and not (i > 0 and args[i - 1] == "--a")]
        usado, problemas = restaurar(sueltos[0] if sueltos else None, destino_arg, "--reemplazar" in args)
        if problemas:
            print("backup: " + "; ".join(problemas), file=sys.stderr, flush=True)
            sys.exit(1)
        print(f"backup: restaurado {usado} en {destino_arg or os.path.join(os.path.dirname(DB_PATH) or '.', 'libro.restaurada.db')}", flush=True)
        sys.exit(0)
    if "--probar" in sys.argv:
        problemas = probar_restauracion()
        print("backup: la prueba de restauración encontró problemas: " + "; ".join(problemas) if problemas else "backup: la prueba de restauración salió bien", flush=True)
        sys.exit(1 if problemas else 0)
    if "--loop" in sys.argv:
        while True:
            try:
                if not run():
                    avisar_fallo()
            except Exception as e:  # el ciclo no debe morir por un fallo puntual
                print(f"backup: error: {e}", file=sys.stderr, flush=True)
                avisar_fallo()
            try:
                semanal = prueba_semanal()
                if semanal:
                    print("backup: la prueba de restauración encontró problemas: " + "; ".join(semanal), file=sys.stderr, flush=True)
                    avisar_fallo("La prueba semanal de restauración del respaldo encontró un problema: " + semanal[0])
                elif semanal is not None:
                    print("backup: la prueba de restauración semanal salió bien", flush=True)
            except Exception as e:  # noqa: BLE001
                print(f"backup: error en la prueba de restauración: {e}", file=sys.stderr, flush=True)
            time.sleep(INTERVAL)
    else:
        ok = run()
        if not ok:
            avisar_fallo()
        sys.exit(0 if ok else 1)
