"""116 · Dos trabajadores, pérdida de respuesta y un recibo por intención."""
import os
import sqlite3
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

tmp = tempfile.TemporaryDirectory()
os.environ.update(DB_PATH=tmp.name + "/libro.db", LOG_PETICIONES="0")
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
import auth
import server

clave = "libro-de-prueba-2026"
with server.connect() as db:
    for nombre, rol in [("Ada", "admin"), ("Sol", "admin"), ("Leo", "lector")]:
        auth.crear_usuario(db, nombre, clave, rol, "prueba")


def cliente(nombre):
    c = server.app.test_client()
    c.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
    assert c.post("/api/login", json={"usuario": nombre, "clave": clave}).status_code == 200
    return c


def enviar(c, numero, datos, ruta="compras"):
    return c.post("/api/" + ruta, json=datos, headers={"Idempotency-Key": f"{numero:032x}"})


a, b, otro, lector = [cliente(nombre) for nombre in ["Ada", "Ada", "Sol", "Leo"]]
compra = {"sats": 100000, "monto": 100, "fecha": "2026-01-03"}
with ThreadPoolExecutor(max_workers=2) as pool:
    respuestas = list(pool.map(lambda c: enviar(c, 1, compra), [a, b]))
assert sorted(r.status_code for r in respuestas) == [200, 201]
assert len({r.json["id"] for r in respuestas}) == 1
assert len(a.get("/api/compras").json) == 1
assert enviar(lector, 1, compra).status_code == 403
assert enviar(otro, 1, compra).status_code == 201
assert enviar(a, 1, {**compra, "sats": 99000}).status_code == 409
assert enviar(a, 2, compra).status_code == 201
assert len(a.get("/api/compras").json) == 3
assert enviar(a, 3, {**compra, "tipo": "venta", "sats": 800000}).status_code == 400
venta = {**compra, "tipo": "venta"}
tras = {"fecha": "2026-01-04", "sentido": "a_wallet", "sats": 75000}
assert enviar(a, 1, tras, "traslados").status_code == 409
wid = a.post("/api/wallets", json={"nombre": "Campo"}).json["id"]
entre = {**tras, "sentido": "entre_wallets", "wallet_destino_id": wid, "sats": 25000, "comision": 1000, "comision_monto": 1}
for n, datos, ruta in [(3, venta, "compras"), (4, tras, "traslados"), (5, entre, "traslados")]:
    original = enviar(a, n, datos, ruta)
    reintento = enviar(b, n, datos, ruta)
    assert original.status_code == 201 and reintento.status_code == 200, original.json
    assert original.json == reintento.json
assert len(a.get("/api/compras").json) == 5
assert len(a.get("/api/traslados").json) == 2
assert a.delete("/api/traslados/" + str(original.json["id"])).status_code == 204
assert enviar(a, 5, entre, "traslados").status_code == 409
with server.connect() as db:
    assert db.execute("SELECT COUNT(*) FROM envios").fetchone()[0] == 6
print("116 · Altas concurrentes, dos cuentas, venta, comisión, anulación y reenvío verificados.")

# Actualización de una copia en memoria con los seis envíos de la versión 24.

with server.connect() as original, sqlite3.connect(":memory:") as previa:
    original.backup(previa)
    previa.row_factory = sqlite3.Row
    previa.execute("DROP TABLE consultas_envio")
    previa.execute("DELETE FROM esquema WHERE version = 25")
    previa.commit()
    anteriores = previa.execute("SELECT * FROM envios ORDER BY rowid").fetchall()
    assert server.version_esquema(previa) == 24
    assert server.migrar(previa) == [25] and server.migrar(previa) == []
    assert not previa.execute("SELECT * FROM consultas_envio").fetchall()
    assert previa.execute("SELECT * FROM envios ORDER BY rowid").fetchall() == anteriores

# 225 · Consultar no reenvía la operación ni revela datos del libro.
RUTA = "/api/envios/estado"


def con_recibo(c, numero, codigo, cuerpo, ruta="compras"):
    return c.post("/api/" + ruta, json=cuerpo, headers={"Idempotency-Key": f"{numero:032x}", "X-Recibo": codigo})


def estado(c, codigo):
    r = c.get(RUTA, headers={"X-Recibo": codigo})
    assert r.status_code == 200 and set(r.json) == {"estado"}
    assert r.cache_control.no_store and "Cookie" in r.vary
    assert "ETag" not in r.headers
    return r.json["estado"]


uno, dos, tres, cuatro, cinco, seis = (f"{i:032x}" for i in range(100, 106))
assert server.app.test_client().get(RUTA, headers={"X-Recibo": uno}).status_code == 401
assert lector.get(RUTA, headers={"X-Recibo": uno}).status_code == 403
assert a.get(RUTA, query_string={"recibo": uno}).status_code == 400
assert a.post("/api/compras", headers={"X-Recibo": uno}, json=compra).status_code == 400
for invalido in ["", "a" * 31, "f" * 33, "g" * 32, "?" * 32]:
    assert a.get(RUTA, headers={"X-Recibo": invalido}).status_code == 400
    assert con_recibo(a, 6, invalido, compra).status_code == 400
assert con_recibo(a, 6, f"{6:032x}", compra).status_code == 400
assert estado(a, uno) == "sin-confirmar"
assert con_recibo(a, 6, uno, {**compra, "sats": -1}).status_code == 400
assert estado(a, uno) == "sin-confirmar"
with ThreadPoolExecutor(max_workers=2) as pool:
    respuestas = list(pool.map(lambda c: con_recibo(c, 6, uno, compra), [a, b]))
assert sorted(r.status_code for r in respuestas) == [200, 201]
primera = respuestas[0].json["id"]
assert estado(b, uno) == "confirmado"
assert estado(otro, uno) == estado(a, dos) == "sin-confirmar"
assert estado(a, f"{6:032x}") == "sin-confirmar"
# Dos compras de idénticos importes. Solo se anula la primera.
assert con_recibo(a, 7, uno, compra).status_code == 409
segunda = con_recibo(a, 7, dos, compra)
assert segunda.status_code == 201 and primera != segunda.json["id"]
assert a.delete(f"/api/compras/{primera}").status_code == 204
assert estado(b, uno) == "anulado"
assert estado(a, dos) == "confirmado"
assert con_recibo(otro, 6, uno, compra).status_code == 201
assert estado(otro, uno) == "confirmado" and estado(a, uno) == "anulado"
# La referencia de consulta no puede reasignarse al repetir el envío.
assert con_recibo(a, 7, tres, compra).status_code == 200
assert estado(a, tres) == "sin-confirmar" and estado(a, dos) == "confirmado"
assert con_recibo(a, 8, tres, venta).status_code == 201
assert estado(a, tres) == "confirmado"
retiro = con_recibo(a, 9, cuatro, tras, "traslados")
assert retiro.status_code == 201 and estado(a, cuatro) == "confirmado"
assert a.delete("/api/traslados/" + str(retiro.json["id"])).status_code == 204
assert estado(a, cuatro) == "anulado" and estado(a, tres) == "confirmado"
assert estado(a, cinco) == "sin-confirmar"

with server.connect() as db:
    filas = db.execute("SELECT * FROM consultas_envio").fetchall()
    assert len(filas) == 5 and not any(uno in str(tuple(r)) for r in filas)
    assert all(0 < r["vence_ts"] - int(server.time.time()) <= 7 * 86400 for r in filas)
    # Se fuerza la caducidad sin esperar ni modificar envios.
    db.execute("UPDATE consultas_envio SET vence_ts = ?", (int(server.time.time()),))
    db.commit()
assert estado(a, dos) == estado(a, uno) == "sin-confirmar"
with server.connect() as db:
    assert db.execute("SELECT COUNT(*) FROM consultas_envio").fetchone()[0] == 5
assert con_recibo(a, 7, dos, compra).status_code == 200
assert estado(a, dos) == "sin-confirmar"
assert con_recibo(a, 10, seis, compra).status_code == 201
with server.connect() as db:
    assert db.execute("SELECT COUNT(*) FROM consultas_envio").fetchone()[0] == 1
    assert db.execute("SELECT COUNT(*) FROM envios").fetchone()[0] == 12
print("225 · Estado por autor, consulta sin datos, caducidad independiente y reintento concurrente verificados.")
