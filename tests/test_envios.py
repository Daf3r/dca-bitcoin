"""116 · Dos trabajadores, pérdida de respuesta y un recibo por intención."""
import os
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
