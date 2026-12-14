"""264 · Una invitación para el paisaje no es una cuenta ni una sesión."""
import os
import re
import sqlite3
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch

tmp = tempfile.TemporaryDirectory()
os.environ.update(DB_PATH=tmp.name + "/visitas.db", LOG_PETICIONES="0")
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "app"))
import auth
import server

administrar = "/api/valle/invitacion"
comprobar = "/api/valle/visita"
clave = "la-montaña-de-prueba-41"
with server.connect() as db:
    for nombre, rol in [("Mora", "admin"), ("Sol", "admin"), ("Rio", "lector")]:
        auth.crear_usuario(db, nombre, clave, rol, "pruebas")


def cliente(nombre=None):
    c = server.app.test_client()
    c.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
    if nombre:
        assert c.post("/api/login", json={"usuario": nombre, "clave": clave}).status_code == 200
    return c


def ver(c, pase):
    return c.get(comprobar, headers={"X-Visita": pase})


a, b, lector, invitado = cliente("Mora"), cliente("Sol"), cliente("Rio"), cliente()
for navegador in (invitado, a, lector):
    pagina = navegador.get("/visita")
    assert pagina.status_code == 200
    assert pagina.headers["Cache-Control"] == "no-store"
    assert "noindex" in pagina.headers["X-Robots-Tag"]
    assert pagina.headers["Referrer-Policy"] == "no-referrer"
    assert pagina.headers["X-Frame-Options"] == "DENY"
    assert "Set-Cookie" not in pagina.headers
    assert 'src="/visita.js?v=' in pagina.text and 'id="vv-escena" hidden' in pagina.text
    for privado in ('href="/"', 'src="/app.js', 'href="/estado.js', '/api/login', '/api/compras', 'id="s-saldo"'):
        assert privado not in pagina.text
assert invitado.head("/visita").status_code == 200
assert invitado.post("/visita").status_code != 200

for metodo in ["get", "post", "delete"]:
    ruta = administrar + ("/anterior" if metodo == "delete" else "")
    assert getattr(invitado, metodo)(ruta).status_code == 401
    assert getattr(lector, metodo)(ruta).status_code == 403
assert a.post(administrar, headers={"X-Libro": ""}).status_code == 403
assert a.post(administrar, headers={"Sec-Fetch-Site": "cross-site"}).status_code == 403
assert a.get(administrar).json["activa"] is None

# Dos peticiones no deben generar dos pases ni sustituirse silenciosamente.
otra = cliente("Mora")
with ThreadPoolExecutor(max_workers=2) as pool:
    respuestas = list(pool.map(lambda c: c.post(administrar), (a, otra)))
assert sorted(r.status_code for r in respuestas) == [201, 409]
alta = next(r for r in respuestas if r.status_code == 201)
assert "no-store" in alta.headers["Cache-Control"]
pase, activa = alta.json["pase"], alta.json["activa"]
assert re.fullmatch(r"[a-zA-Z0-9_-]{43}", pase)
assert set(activa) == {"id", "caduca"}
assert 86399 <= activa["caduca"] - alta.json["ahora"] <= 86400
assert a.get(administrar).json["activa"] == activa
assert pase not in a.get(administrar).text and pase not in a.post(administrar).text
assert b.get(administrar).json["activa"] is None
borrar = administrar + "/" + activa["id"]
assert b.delete(borrar).status_code == 404
assert lector.delete(borrar).status_code == 403
assert a.get(administrar).json["activa"] == activa

with server.connect() as db:
    assert all(pase not in linea for linea in db.iterdump())
    sesiones = db.execute("SELECT COUNT(*) FROM sesiones").fetchone()[0]
for cliente_visita in (invitado, a, lector):
    resp = ver(cliente_visita, pase)
    assert resp.status_code == 200 and set(resp.json) == {"segundos"}
    assert 0 < resp.json["segundos"] <= 86400
    assert "Set-Cookie" not in resp.headers and resp.headers["Cache-Control"] == "no-store"
    assert resp.headers["Referrer-Policy"] == "no-referrer"
    assert ver(cliente_visita, activa["id"]).status_code == 404
assert invitado.get(comprobar).status_code == 404
assert invitado.get(comprobar, query_string={"pase": pase}).status_code == 404
for falso in ("", "x" * 43, pase[:-1], pase + "a"):
    assert ver(invitado, falso).status_code == 404
for ruta in ("/", "/ambiente", "/api/compras", "/api/traslados", "/api/yo", "/api/sesiones", administrar):
    r = invitado.get(ruta, headers={"X-Visita": pase})
    assert r.status_code == (401 if ruta.startswith("/api/") else 302)
with server.connect() as db:
    assert db.execute("SELECT COUNT(*) FROM sesiones").fetchone()[0] == sesiones

assert a.delete(borrar).status_code == 200
assert ver(invitado, pase).status_code == 404
assert a.get(administrar).json["activa"] is None
siguiente = a.post(administrar).json
assert pase != siguiente["pase"] and activa["id"] != siguiente["activa"]["id"]
assert a.delete(borrar).status_code == 404
assert ver(invitado, siguiente["pase"]).status_code == 200

with patch.object(server, "_ahora_visita", return_value=siguiente["activa"]["caduca"]):
    assert ver(invitado, siguiente["pase"]).status_code == 404
    assert a.get(administrar).json["activa"] is None
    assert a.post(administrar).status_code == 201

# Un cambio de clave o una desactivación deja inservible el enlace anterior.
pase_b = b.post(administrar).json["pase"]
with server.connect() as db:
    db.execute("UPDATE usuarios SET activo = 0 WHERE nombre = 'Sol'")
    db.execute("UPDATE usuarios SET activo = 1 WHERE nombre = 'Sol'")
assert ver(invitado, pase_b).status_code == 404
pase_b = cliente("Sol").post(administrar).json["pase"]
with server.connect() as db:
    auth.cambiar_clave(db, auth.buscar(db, "Sol")["id"], "otra-prueba-de-nevadas-55", "pruebas")
assert ver(invitado, pase_b).status_code == 404

with server.connect() as db, sqlite3.connect(":memory:") as previa:
    db.backup(previa)
    previa.row_factory = sqlite3.Row
    previa.execute("DROP TABLE pases_valle")
    previa.execute("DROP TRIGGER IF EXISTS invalidar_pase_valle")
    previa.execute("DELETE FROM esquema WHERE version=27")
    previa.commit()
    assert server.migrar(previa) == [27]
    assert server.migrar(previa) == []
    assert previa.execute("SELECT count(*) FROM pases_valle").fetchone()[0] == 0
    assert previa.execute("SELECT count(*) FROM usuarios").fetchone()[0] == 3
print("264 · Dos administradores, lector, visita, una sola alta concurrente, anulación, caducidad y migración 27.")
