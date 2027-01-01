"""Pruebas de la API con el cliente de Flask y una base temporal. Sin red.

Uso (con Flask instalado): python tests/test_api.py
"""
import os; os.environ["LOG_PETICIONES"] = "0"; os.environ["LIMITE_ESCRITURAS"] = "1000000"; os.environ["MUNDO"] = "valle"  # las pruebas escriben a toda prisa; el límite se prueba aparte
import re, sys, sqlite3, tempfile, importlib, json, subprocess, shutil, hashlib
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
from datetime import date, timedelta
tmp = tempfile.mkdtemp()
dbp = os.path.join(tmp, "libro.db")
# base vieja: sin columna sats
c = sqlite3.connect(dbp)
c.executescript("""CREATE TABLE compras (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, monto REAL NOT NULL CHECK (monto>0), precio REAL NOT NULL CHECK (precio>0), creado INTEGER NOT NULL);
INSERT INTO compras (fecha,monto,precio,creado) VALUES ('2024-01-05',50,42000,1),('2024-02-05',50,45000.5,2);""")
c.commit(); c.close()
os.environ["DB_PATH"] = dbp
sys.path.insert(0, APP)
import server
import auth
ok = 0
def check(cond, msg):
    global ok
    assert cond, msg
    ok += 1

# Sin cuentas la app no se abre: todo 503 y la entrada lo explica.
anon = server.app.test_client()
check(anon.get("/api/compras").status_code == 503 and anon.get("/api/estado").get_json() == {"abierto": False}, "sin cuentas: cerrado")
check(anon.get("/").status_code == 302 and anon.get("/").headers["Location"].endswith("/login"), "sin cuentas: a /login")
CLAVE_ADMIN = "montaña-de-sats-2026"
_c = server.connect(); auth.crear_usuario(_c, "Daf3r", CLAVE_ADMIN, "admin", "prueba"); _c.close()

def cliente(nombre="Daf3r", clave=CLAVE_ADMIN):
    c = server.app.test_client()
    c.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
    r = c.post("/api/login", json={"usuario": nombre, "clave": clave})
    assert r.status_code == 200, r.data
    return c

cl = cliente()
TOKEN = cl.get_cookie("__Host-sesion").value

r = cl.get("/api/compras"); rows = r.get_json()
check(r.status_code == 200 and len(rows) == 2, "listar")
check(rows[0]["sats"] == round(50/42000*1e8), f"migración sats {rows[0]}")
check(all(r_["sats"] for r_ in rows), "sats llenos")
# init_db idempotente
server.init_db(); check(len(cl.get("/api/compras").get_json()) == 2, "init idempotente")

today = server.ritmo.hoy_sv().isoformat()
r = cl.post("/api/compras", json={"fecha": today, "monto": 50, "sats": 74627})
check(r.status_code == 201, r.data); j = r.get_json()
check(abs(j["precio"] - 50*1e8/74627) < 1e-6 and j["sats"] == 74627, "precio derivado")
r = cl.post("/api/compras", json={"fecha": today, "monto": 25, "precio": 60000})
check(r.status_code == 201 and r.get_json()["sats"] == round(25/60000*1e8), "compat precio")
r = cl.post("/api/compras", json={"fecha": today, "monto": 10, "sats": 1000.0})
check(r.status_code == 201 and r.get_json()["sats"] == 1000, "sats float entero")
cid = j["id"]

bad = [
  ({"fecha": "2024-13-01", "monto": 1, "sats": 1}, "Fecha"),
  ({"fecha": "hoy", "monto": 1, "sats": 1}, "Fecha"),
  ({"fecha": (date.today()+timedelta(days=5)).isoformat(), "monto": 1, "sats": 1}, "futura"),
  ({"fecha": (server.ritmo.hoy_sv()+timedelta(days=1)).isoformat(), "monto": 1, "sats": 1}, "futura"),
  ({"fecha": today, "monto": 1e-12, "sats": 1}, "Monto"),
  ({"fecha": today, "monto": 10**400, "sats": 1}, "Monto"),
  ({"fecha": today, "monto": 1, "precio": 1e-12}, "Precio"),
  ({"fecha": today, "monto": 0, "sats": 1}, "Monto"),
  ({"fecha": today, "monto": True, "sats": 1}, "Monto"),
  ({"fecha": today, "monto": "50", "sats": 1}, "Monto"),
  ({"fecha": today, "monto": 1e10, "sats": 1}, "Monto"),
  ({"fecha": today, "monto": 50, "sats": 1.5}, "Sats"),
  ({"fecha": today, "monto": 50, "sats": -3}, "Sats"),
  ({"fecha": today, "monto": 50, "sats": True}, "Sats"),
  ({"fecha": today, "monto": 50, "sats": 10**13}, "Sats"),
  ({"fecha": today, "monto": 1e8, "sats": 1}, "cuadran"),
  ({"fecha": today, "monto": 50}, "Precio"),
  ({"fecha": today, "monto": 50, "precio": float("inf")}, "Precio"),
]
for body, frag in bad:
    r = cl.post("/api/compras", data=json.dumps(body), content_type="application/json")
    check(r.status_code == 400 and frag in r.get_json()["error"], f"{body} -> {r.status_code} {r.data}")
r = cl.post("/api/compras", data="[]", content_type="application/json"); check(r.status_code == 400, "lista")
r = cl.post("/api/compras", data="x", content_type="text/plain"); check(r.status_code == 400, "no json")
r = cl.post("/api/compras", data=json.dumps({"fecha": today, "monto": 1, "sats": 1}), content_type="text/plain"); check(r.status_code == 400, "json con text/plain rechazado")

r = cl.put(f"/api/compras/{cid}", json={"fecha": "2024-03-01", "monto": 60, "sats": 80000})
check(r.status_code == 200 and r.get_json()["fecha"] == "2024-03-01" and r.get_json()["sats"] == 80000, "editar")
check(cl.put("/api/compras/9999", json={"fecha": today, "monto": 1, "sats": 1}).status_code == 404, "editar 404")
check(cl.put(f"/api/compras/{cid}", json={"fecha": today, "monto": -1, "sats": 1}).status_code == 400, "editar 400")
check(cl.delete(f"/api/compras/{cid}").status_code == 204, "borrar")
check(cl.delete(f"/api/compras/{cid}").status_code == 404, "borrar 404")

# CSRF guard
r = cl.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 1}, headers={"Sec-Fetch-Site": "cross-site"})
check(r.status_code == 403, "cross-site")
r = cl.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 100}, headers={"Sec-Fetch-Site": "same-origin"})
check(r.status_code == 201, "same-origin"); cl.delete(f"/api/compras/{r.get_json()['id']}")

# export
r = cl.get("/api/export.csv"); txt = r.get_data(as_text=True)
check(r.status_code == 200 and txt.startswith("fecha,monto_usd,precio_btc_usd,sats,btc,txid,tipo,nota,extra,etiquetas,destino,wallet,referencia,wallet_ref,wallet_archivada,comision_de\n"), txt[:80])
check("attachment" in r.headers["Content-Disposition"], "disposition")
n_antes = len(cl.get("/api/compras").get_json())
# reimportar el export: todo repetido
r = cl.post("/api/import", data=txt, content_type="text/csv")
check(r.status_code == 200 and r.get_json()["nuevas"] == 0 and r.get_json()["repetidas"] == n_antes, r.data)
# CSV viejo (sin sats) con BOM y una línea mala
viejo = "﻿fecha,monto_usd,precio_btc_usd\n2024-01-05,50,42000\n2024-04-01,20,61000\n2024-04-02,abc,1\n2099-01-01,5,5\n2024-05-01,10,\n"
r = cl.post("/api/import", data=viejo.encode(), content_type="text/csv; charset=utf-8"); j = r.get_json()
check(r.status_code == 200 and j["nuevas"] == 1 and j["repetidas"] == 1 and len(j["omitidas"]) == 3, j)
check(j["omitidas"][0].startswith("Línea 4"), j["omitidas"])
r = cl.post("/api/import", data=viejo.encode(), content_type="text/csv"); check(r.get_json()["nuevas"] == 0, "idempotente")
check(cl.post("/api/import", data="a,b\n1,2\n", content_type="text/csv").status_code == 400, "sin columnas")
check(cl.post("/api/import", data=txt, content_type="text/plain").status_code == 415, "mimetype")
check(cl.post("/api/import", data=txt, content_type="text/csv", headers={"Sec-Fetch-Site": "cross-site"}).status_code == 403, "import csrf")
# sats no entero en CSV
r = cl.post("/api/import", data="fecha,monto_usd,sats\n2024-06-01,10,12.5\n2024-06-02,10,12000\n", content_type="text/csv")
check(r.get_json()["nuevas"] == 1 and len(r.get_json()["omitidas"]) == 1, r.get_json())
# demasiado grande
check(cl.post("/api/import", data="x"*(1024*1024+10), content_type="text/csv").status_code == 413, "413")


# --- casos añadidos en la pasada final
r = cl.post("/api/compras", json={"fecha": today, "monto": 999999999.99, "sats": 9999999999999})
check(r.status_code == 201 and r.get_json()["sats"] == 9999999999999, "límites altos")
big = r.get_json()["id"]
exp = cl.get("/api/export.csv").get_data(as_text=True)
check(any(l.startswith(today + ",999999999.99,") and ",9999999999999," in l for l in exp.splitlines()), "export conserva cifras grandes")
cl.delete(f"/api/compras/{big}")
# ida y vuelta: exportar, vaciar, importar -> mismos sats exactos
antes = sorted((c["fecha"], c["monto"], c["sats"]) for c in cl.get("/api/compras").get_json())
exp = cl.get("/api/export.csv").get_data(as_text=True)
for c in cl.get("/api/compras").get_json(): cl.delete(f"/api/compras/{c['id']}")
r = cl.post("/api/import", data=exp, content_type="text/csv")
despues = sorted((c["fecha"], c["monto"], c["sats"]) for c in cl.get("/api/compras").get_json())
check(r.get_json()["nuevas"] == len(antes) and antes == despues, "ida y vuelta exacta")
# filas idénticas dentro del mismo archivo: la segunda cuenta como repetida
r = cl.post("/api/import", data="fecha,monto_usd,sats\n2023-03-03,10,20000\n2023-03-03,10,20000\n", content_type="text/csv")
check(r.get_json()["nuevas"] == 1 and r.get_json()["repetidas"] == 1, r.get_json())
# columnas con espacios y en otro orden
r = cl.post("/api/import", data=" sats , fecha , monto_usd \n30000,2023-04-04,15\n", content_type="text/csv")
check(r.get_json()["nuevas"] == 1, r.get_json())
# CSV vacío con cabecera válida
r = cl.post("/api/import", data="fecha,monto_usd,sats\n", content_type="text/csv")
check(r.status_code == 200 and r.get_json() == {"nuevas": 0, "repetidas": 0, "omitidas": []}, r.get_json())
# id no numérico -> 404 de Flask, no 500
check(cl.delete("/api/compras/abc").status_code in (404, 405), "id no numérico")

# cabeceras
r = cl.get("/")
check(r.status_code == 200 and "script-src 'self'" in r.headers["Content-Security-Policy"] and "unsafe" not in r.headers["Content-Security-Policy"], "csp")
check(cl.get("/app.js").mimetype in ("text/javascript", "application/javascript"), cl.get("/app.js").mimetype)
check(cl.get("/api/compras").headers["Cache-Control"] == "no-store", "no-store")
r = cl.get("/fonts/fraunces.woff2")
check(r.status_code == 200 and r.mimetype == "font/woff2", "fuente servida desde self")
check("font-src 'self'" in r.headers["Content-Security-Policy"], "csp font-src")
check(cl.get("/healthz").get_json() == {"ok": True}, "healthz")

# precio con fuentes simuladas
calls = []
def fake(): calls.append(1); return (70000.0, "Coinbase")
server.consultar_precio = fake
r = cl.get("/api/precio"); check(r.get_json()["precio"] == 70000.0 and not r.get_json()["viejo"], r.data)
cl.get("/api/precio"); check(len(calls) == 1, "caché")
server._precio["ts"] -= 100
server.consultar_precio = lambda: (None, None)
r = cl.get("/api/precio"); check(r.status_code == 200 and r.get_json()["viejo"], "viejo")
server._precio["ts"] -= 1000
check(cl.get("/api/precio").status_code == 503, "503")


# --- histórico de precios, con los exchanges simulados
import threading as _th
import time as _t
from datetime import datetime as _dt, timezone as _tz
from urllib.parse import urlparse, parse_qs

llamadas = []
modo = {"cb": "ok", "kr": "ok", "lento": 0.0}


def _dias(a, b):
    d = a
    while d <= b:
        yield d
        d += timedelta(days=1)


def _ts(d):
    return int(_dt(d.year, d.month, d.day, tzinfo=_tz.utc).timestamp())


def falso_get_json(url, timeout=8):
    q = parse_qs(urlparse(url).query)
    if "coinbase" in url:
        a = date.fromisoformat(q["start"][0][:10]); b = date.fromisoformat(q["end"][0][:10])
        llamadas.append(("cb", a, b))
        _t.sleep(modo["lento"])
        if modo["cb"] != "ok":
            raise OSError("coinbase caído")
        assert (b - a).days < 300, "ventana de más de 300 días"
        return [[_ts(d), 1, 2, 3, 30000 + d.toordinal() % 1000, 5] for d in reversed(list(_dias(a, b)))]
    if "kraken" in url:
        a = _dt.fromtimestamp(int(q["since"][0]), _tz.utc).date()
        llamadas.append(("kr", a, None))
        if modo["kr"] != "ok":
            raise OSError("kraken caído")
        hoy_ = _dt.now(_tz.utc).date()
        a = max(a, hoy_ - timedelta(days=719))  # como el real: solo las últimas 720 velas
        return {"error": [], "result": {"XXBTZUSD": [[_ts(d), "1", "2", "3", str(40000 + d.toordinal() % 1000), "0", "0", 1] for d in _dias(a, hoy_)], "last": 0}}
    raise AssertionError(url)


server._get_json = falso_get_json
hoy_utc = _dt.now(_tz.utc).date()


def hist(desde=None):
    return cl.get("/api/historico" + (f"?desde={desde}" if desde else ""))


def esperar(desde):
    for _ in range(100):
        r = hist(desde)
        if not r.get_json().get("cargando"):
            return r
        _t.sleep(0.05)
    raise AssertionError("el relleno no terminó")


check(hist("2024-13-01").status_code == 400, "desde mal formado")
check(hist("ayer").status_code == 400, "desde no fecha")
check(hist((hoy_utc + timedelta(days=2)).isoformat()).status_code == 400, "desde futuro")
check(hist((hoy_utc - timedelta(days=4000)).isoformat()).status_code == 400, "más de 10 años")

# Primer relleno lento: la respuesta no espera a la descarga.
desde900 = (hoy_utc - timedelta(days=900)).isoformat()
modo["lento"] = 0.15
t0 = _t.time(); r = hist(desde900); dt_ = _t.time() - t0
j = r.get_json()
check(r.status_code == 200 and j["cargando"] and j["precios"] == [] and dt_ < 0.12, f"no bloquea ({dt_:.3f}s) {j}")
# Peticiones simultáneas mientras descarga: una sola descarga.
res = []
def _copia():
    c = server.app.test_client(); c.set_cookie("__Host-sesion", TOKEN); return c
clientes = [_copia() for _ in range(4)]
hilos = [_th.Thread(target=lambda c=c: res.append(c.get(f"/api/historico?desde={desde900}").get_json())) for c in clientes]
[h.start() for h in hilos]; [h.join() for h in hilos]
check(all(x["cargando"] for x in res), "simultáneas ven la descarga en curso")
r = esperar(desde900); j = r.get_json()
inicios = [c for c in llamadas if c[0] == "cb" and c[1].isoformat() == desde900]
check(len(inicios) == 1, f"una sola descarga ({len(inicios)})")
check(len([c for c in llamadas if c[0] == "cb"]) == 4, f"paginación de 300 en 300: {len(llamadas)} llamadas")
check(len(j["precios"]) == 901 and j["precios"][0][0] == desde900 and j["precios"][-1][0] == hoy_utc.isoformat(), "relleno completo")
check(not j["desactualizado"] and r.headers["Cache-Control"] == "private, max-age=600", "caché http")
modo["lento"] = 0.0
n = len(llamadas)
r = hist(desde900)
check(len(llamadas) == n and not r.get_json()["cargando"], "segunda petición sale de la caché")
check(len(hist((hoy_utc - timedelta(days=30)).isoformat()).get_json()["precios"]) == 31, "subrango sin descargar")

# Actualización diaria perezosa: solo los últimos días.
c2 = server.connect(); server._meta_poner(c2, "hist_dia", (hoy_utc - timedelta(days=1)).isoformat()); c2.commit(); c2.close()
n = len(llamadas)
esperar(desde900)
nuevas = llamadas[n:]
check(len(nuevas) == 1 and nuevas[0][1] == hoy_utc - timedelta(days=3), f"refresco corto {nuevas}")

# Reserva a Kraken cuando Coinbase falla: lo reciente sí se completa.
modo["cb"] = "caido"
c2 = server.connect(); server._meta_poner(c2, "hist_dia", (hoy_utc - timedelta(days=1)).isoformat()); c2.commit(); c2.close()
n = len(llamadas)
r = esperar(desde900); j = r.get_json()
check(any(c[0] == "kr" for c in llamadas[n:]) and not j["desactualizado"], "refresco reciente por Kraken")
# Un hueco antiguo que Kraken no alcanza no se da por cubierto: se sirve lo que hay y se reintenta luego.
desde1000 = (hoy_utc - timedelta(days=1000)).isoformat()
r = esperar(desde1000); j = r.get_json()
c2 = server.connect(); cub = server._meta(c2, "hist_desde"); c2.close()
check(cub == desde900 and j["precios"][0][0] == desde900 and j["desactualizado"], f"hueco antiguo pendiente ({cub})")
c2 = server.connect(); c2.execute("DELETE FROM meta WHERE clave = 'hist_fallo'"); c2.commit(); c2.close()

# Fallo total con caché: sirve lo guardado marcado como desactualizado y espera antes de reintentar.
modo["kr"] = "caido"
c2 = server.connect(); server._meta_poner(c2, "hist_dia", (hoy_utc - timedelta(days=1)).isoformat()); c2.commit(); c2.close()
esperar(desde900)
n = len(llamadas)
r = hist(desde900); j = r.get_json()
check(r.status_code == 200 and j["desactualizado"] and not j["cargando"] and len(j["precios"]) == 901, "sirve caché si fallan")
check(len(llamadas) == n and "max-age" not in r.headers["Cache-Control"], "no reintenta durante la espera")

# Fallo total sin caché: error claro.
c2 = server.connect(); c2.execute("DELETE FROM precios"); c2.execute("DELETE FROM meta"); c2.commit(); c2.close()
r = esperar(desde900)
check(r.status_code == 503 and "error" in r.get_json(), "503 sin datos")
c2 = server.connect(); c2.execute("DELETE FROM meta"); c2.commit(); c2.close()
modo["cb"] = modo["kr"] = "ok"

# --- (591) las últimas 24 horas, vela por hora, con los exchanges simulados
from urllib.parse import parse_qs as _pq, urlparse as _up
_era_json, esta_hora = server._get_json, int(_t.time() // 3600) * 3600
pedidos: list = []
faltan: set = set()
red = {"cb": "ok", "kr": "ok", "lento": 0.0}
def falso_horas(url, timeout=8):
    pedidos.append(url)
    _t.sleep(red["lento"])
    quien = "cb" if "api.exchange.coinbase.com" in url else "kr"
    check("granularity=3600" in url or "interval=60" in url, url)
    if red[quien] != "ok":
        raise OSError("sin red")
    horas = [esta_hora - k * 3600 for k in range(26) if k not in faltan]
    if quien == "cb":
        q = _pq(_up(url).query)
        check(q["start"][0] == _dt.fromtimestamp(esta_hora - 23 * 3600, _tz.utc).strftime("%Y-%m-%dT%H:%M:%SZ") and q["end"][0].endswith("Z"), url)
        return [[h, 100, 400, 200, 300 + (esta_hora - h) / 3600, 9] for h in horas]  # la más nueva primero, como la de verdad
    return {"error": [], "result": {"XXBTZUSD": [[h, "210", "410", "110", "310", "0", "0", 1] for h in reversed(horas)], "last": 0}}
server._get_json = falso_horas
def de_cero(): server._horas.update(velas=[], ts=0.0, fallo=0.0, pidiendo=False); pedidos.clear(); faltan.clear()
def las_horas():
    for _ in range(100):
        r = cl.get("/api/precio/horas")
        if r.status_code != 200 or not r.get_json()["cargando"]:
            return r
        _t.sleep(0.02)
    raise AssertionError("las horas no llegaron")
de_cero(); red["lento"] = 0.15
t0 = _t.time(); r = cl.get("/api/precio/horas"); dt_ = _t.time() - t0
check(r.status_code == 200 and r.get_json() == {"velas": [], "cargando": True} and dt_ < 0.12, f"591 · no espera a la descarga ({dt_:.3f}s)")
check(cl.get("/api/precio/horas").get_json()["cargando"] and len(pedidos) <= 1, "591 · un solo pedido a la vez")
red["lento"] = 0.0
j = las_horas().get_json()
check(len(j["velas"]) == 24 and j["velas"][0][0] == esta_hora - 23 * 3600 and j["velas"][-1] == [esta_hora, 200, 100, 400, 300], f"591 · 24 velas en orden {j['velas'][-1]}")
las_horas(); check(len(pedidos) == 1, "591 · vale diez minutos")
server._horas["ts"] -= 601; las_horas(); _t.sleep(0.05); check(len(pedidos) == 2, "591 · pasados diez, se vuelve a pedir")
# Sin Coinbase, Kraken; y la hora que falta queda en hueco.
de_cero(); red["cb"] = "caido"; faltan.update((4, 5))
j = las_horas().get_json()
check(len(j["velas"]) == 22 and j["velas"][-1] == [esta_hora, 210, 110, 410, 310] and esta_hora - 4 * 3600 not in [v[0] for v in j["velas"]], "591 · Kraken de reserva, con sus huecos")
# Sin red: lo que había sigue, lo que ya salió de las 24 horas no, y se espera antes de volver a intentar.
red["kr"] = "caido"; server._horas["ts"] -= 601; server._horas["velas"][0][0] -= 7200
n = len(pedidos); r = las_horas(); _t.sleep(0.05)
check(r.status_code == 200 and len(cl.get("/api/precio/horas").get_json()["velas"]) == 21 and len(pedidos) == n + 2, "591 · sin red, lo guardado y una sola vuelta")
de_cero(); cl.get("/api/precio/horas"); _t.sleep(0.05); r = las_horas()
check(r.status_code == 503 and "error" in r.get_json() and len(pedidos) == 2, "591 · sin nada, se dice")
check(server.app.test_client().get("/api/precio/horas").status_code == 401, "591 · con el mismo permiso que el precio")
de_cero(); red.update(cb="ok", kr="ok"); server._get_json = _era_json

# --- robustez y seguridad
r = cl.get("/api/nada")
check(r.status_code == 404 and r.is_json and r.get_json()["error"], "404 de la API en JSON")
r = cl.post("/api/precio")
check(r.status_code == 405 and r.is_json, "405 de la API en JSON")
check(cl.post("/api/compras", json={"fecha": "2008-12-31", "monto": 10, "sats": 1000}).status_code == 400, "fecha anterior a bitcoin")
r = cl.get("/")
check(r.headers["Cross-Origin-Opener-Policy"] == "same-origin" and "camera=()" in r.headers["Permissions-Policy"], "cabeceras extra")
# El hilo del histórico ante una excepción: anota el fallo y suelta el candado.
orig = server.huecos_historico
llamadas_huecos = []
def explota(*a):
    llamadas_huecos.append(1)
    if len(llamadas_huecos) > 1:  # la primera es la del request; la segunda, la del hilo
        raise RuntimeError("boom")
    return orig(*a)
server.huecos_historico = explota
c2 = server.connect(); server._meta_poner(c2, "hist_dia", (hoy_utc - timedelta(days=1)).isoformat()); c2.commit(); c2.close()
hist(desde900)
for _ in range(60):
    c2 = server.connect(); bl, fa = server._meta(c2, "hist_bloqueo"), server._meta(c2, "hist_fallo"); c2.close()
    if bl == "0":
        break
    _t.sleep(0.05)
check(bl == "0" and float(fa or 0) > _t.time(), "el hilo suelta el candado y anota el fallo")
server.huecos_historico = orig
c2 = server.connect(); c2.execute("DELETE FROM meta"); c2.commit(); c2.close()

# --- estáticos versionados y caché
V = server.VERSION
r = cl.get("/")
html = r.get_data(as_text=True)
check("img-src 'self' blob:" in r.headers["Content-Security-Policy"] and
      r.headers["Content-Security-Policy"].replace(" blob:", "") == server.CSP + "; frame-src 'self'" and
      cl.get("/cartas-luz.js").headers["Content-Security-Policy"] == server.CSP,
      "las cartas permiten blob únicamente en las imágenes del documento principal")
fondo_tv = cl.get("/ambiente/tv")
check(fondo_tv.status_code == 200 and fondo_tv.data == cl.get("/ambiente").data and
      fondo_tv.headers["X-Frame-Options"] == "SAMEORIGIN" and fondo_tv.headers["Cache-Control"] == "no-store" and
      fondo_tv.headers["Content-Security-Policy"] == server.CSP.replace("frame-ancestors 'none'", "frame-ancestors 'self'"),
      "(374) en la TV se incluye solo el mismo paisaje independiente, con origen restringido")
for protegido in ["/", "/ambiente", "/visita", "/login", "/api/yo", "/api/compras", "/api/traslados", "/api/auditoria"]:
    pagina = cl.get(protegido)
    check(pagina.headers["X-Frame-Options"] == "DENY" and "frame-ancestors 'none'" in pagina.headers["Content-Security-Policy"],
          f"(374) {protegido} continúa sin permitir marcos")
check(r.headers["Cache-Control"] == "no-store" and f"/app.js?v={V}" in html and f"/styles.css?v={V}" in html and f"/fonts/bricolage.woff2?v={V}" in html, "index con versión y sin caché")
r = cl.get("/pintar.js")
t = r.get_data(as_text=True)
check(r.mimetype == "text/javascript" and f"./lib.js?v={V}'" in t and f"./montana.js?v={V}'" in t and r.headers["Cache-Control"] == "no-cache", "módulos con imports versionados")
check(f"./lib.js?v={V}'" in cl.get("/grafico.js").get_data(as_text=True), "también en los módulos importados")
check(not [m for m in sorted(os.listdir(server.ESTATICOS)) if m.endswith(".js") and re.search(r"""import\s*\(\s*['"]\./[\w-]+\.js['"]""", cl.get(f"/{m}").get_data(as_text=True))],
      "(483) y en los que se piden después, con import('./x.js')")
check(cl.get(f"/app.js?v={V}").headers["Cache-Control"] == "public, max-age=31536000, immutable", "inmutable con la versión vigente")
check(cl.get("/app.js?v=vieja").headers["Cache-Control"] == "no-cache", "versión vieja: se revalida")
_tipos = anon.get("/tipos.css").get_data(as_text=True)
check(all(f'url("/fonts/{nombre}.woff2?v={V}")' in _tipos for nombre in ("fraunces", "bricolage")), "fuentes versionadas en el CSS común")
r = cl.get(f"/fonts/bricolage.woff2?v={V}")
check(r.status_code == 200 and r.mimetype == "font/woff2" and "immutable" in r.headers["Cache-Control"], "fuente inmutable")
# Las imágenes de fondo del CSS también van con su versión (antes se revalidaban en cada carga) y, con ella, no cambian nunca
_css0 = cl.get("/styles.css").get_data(as_text=True)
check(f'url("/grano.png?v={V}")' in _css0 and f'url("curvas.svg?v={V}")' in _css0 and f'url("relieve.svg?v={V}")' in _css0 and not re.search(r"""url\(\s*["']?[^"')#?]*\.(?:png|svg|webp|woff2)["']?\s*\)""", _css0), "las imágenes del CSS van versionadas (y nada sin versión)")
# La precarga del acceso debe usar las mismas URL que el CSS: de otro modo el navegador pide la letra otra vez al terminar de leer la hoja.
_acceso = anon.get("/login").get_data(as_text=True)
for _fuente in ("fraunces", "bricolage"):
    _ref = f"/fonts/{_fuente}.woff2?v={V}"
    check(f'href="{_ref}" as="font" type="font/woff2" crossorigin' in _acceso and f'url("{_ref}")' in _tipos, f"entrada y tipos comparten {_fuente} versionada")
_dibujos = []
for _img, _tipo in (("/grano.png", "image/png"), ("/curvas.svg", "image/svg+xml"), ("/relieve.svg", "image/svg+xml"), ("/orillas.svg", "image/svg+xml"), ("/tiendas.svg", "image/svg+xml"), ("/insignias.webp", "image/webp"), ("/capitulos.webp", "image/webp")):
    if _tipo == "image/svg+xml":
        _dibujos.append(_img)
    r = cl.get(f"{_img}?v={V}")
    check(r.status_code == 200 and r.mimetype == _tipo and r.headers["Cache-Control"] == "public, max-age=31536000, immutable", f"{_img} con la versión vigente: inmutable")
    check(cl.get(_img).headers["Cache-Control"] == "no-cache" and cl.get(f"{_img}?v=vieja").headers["Cache-Control"] == "no-cache", f"{_img} sin versión o con otra: se revalida")
check(cl.get("/icon-pestana.png").headers["Cache-Control"] == "no-cache", "resto de estáticos revalida")
# --- PWA: manifiesto e iconos públicos (el navegador los pide sin cookie), con su tipo y CSP
import re
import json as _json, struct as _struct
anon = server.app.test_client()
r = anon.get("/manifest.webmanifest")
check(r.status_code == 200 and r.mimetype == "application/manifest+json", "manifiesto público con su tipo")
mf = _json.loads(r.get_data(as_text=True))
check(mf["display"] == "standalone" and mf["start_url"] == "/" and mf["scope"] == "/" and mf["name"] == "Libro DCA", "manifiesto: standalone desde /")
check("manifest-src 'self'" in r.headers["Content-Security-Policy"], "CSP permite el manifiesto")
check(all(i["type"] == "image/png" for i in mf["icons"]) and {i["purpose"] for i in mf["icons"]} == {"any", "maskable"}, "manifiesto: iconos any y maskable")
for ic in mf["icons"]:
    r = anon.get(ic["src"])
    ancho, alto = _struct.unpack(">II", r.data[16:24])
    check(r.status_code == 200 and r.mimetype == "image/png" and f"{ancho}x{alto}" == ic["sizes"], f"icono {ic['src']} sirve y mide {ic['sizes']}")
r = anon.get("/apple-touch-icon.png")
check(r.status_code == 200 and _struct.unpack(">II", r.data[16:24]) == (180, 180), "apple-touch-icon 180x180 público")
for pagina in ("/", "/login"):
    h = cl.get(pagina).get_data(as_text=True) if pagina == "/" else anon.get(pagina).get_data(as_text=True)
    check('rel="manifest" href="/manifest.webmanifest"' in h and 'rel="apple-touch-icon"' in h and 'apple-mobile-web-app-capable' in h, f"{pagina} enlaza manifiesto e icono de Apple")
# --- Imágenes de arranque del iPhone (campamento 7): cada <link> apunta a una foto pública con las medidas de su nombre y su media query
for pagina in ("/", "/login"):
    h = cl.get(pagina).get_data(as_text=True) if pagina == "/" else anon.get(pagina).get_data(as_text=True)
    arr = re.findall(r'<link rel="apple-touch-startup-image" href="(/arranque-(\d+)x(\d+)\.jpg)" media="\(device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\)', h)
    check(len(arr) == 12, f"{pagina}: 12 imágenes de arranque enlazadas")
    for href, w, a, dw, dh, d in arr:
        r = anon.get(href)
        _sof = re.search(rb"\xff[\xc0\xc2]..\x08(..)(..)", r.data, re.S)  # alto y ancho del JPEG
        check(r.status_code == 200 and r.mimetype == "image/jpeg" and _sof is not None and tuple(_struct.unpack(">H", x)[0] for x in _sof.groups()) == (int(a), int(w))
              and int(dw) * int(d) == int(w) and int(dh) * int(d) == int(a), f"{href} público, mide lo que dice y coincide con su media query")
check(anon.get("/icon-pestana.png").mimetype == "image/png", "el icono de la pestaña es público")
# Iconos de pestaña con la luna del día (ocho fases, normal y dorada) y curvas de nivel: públicos
check(all(anon.get(f"/icon-{t}-{k}.png").status_code == 200 for t in ("luna", "oro") for k in range(8)), "los 16 iconos de pestaña con luna son públicos")
check(anon.get("/curvas.svg").status_code == 200, "curvas.svg (fondo del tema claro) es público")
check(anon.get("/tiendas.svg").status_code == 200, "los toldos del valle son públicos")
check(anon.get("/orillas.svg").status_code == 200, "el dibujo compartido de las orillas es público")
check(anon.get("/insignias.webp").status_code == 200, "las insignias de los oficios del valle son públicas")
check(all(anon.get(f"/{f}.webp").status_code == 200 for f in ("osito-entrada", "foto-entrada-dia", "foto-porton-alta-noche", "porton-marco-tarde", "porton-hojas-alta-dia")) and anon.get("/foto-anotar-dia.webp").status_code != 200, "la entrada con el valle en 3D es pública; las demás fotos, no (447)")
# --- Tema claro/oscuro: tema.js público (lo piden también la entrada y el HTML), bloqueante en <head> y sin inline
r = anon.get("/tema.js")
check(r.status_code == 200 and r.mimetype == "text/javascript" and "libro.tema" in r.get_data(as_text=True), "tema.js público")
for pagina in ("/", "/login"):
    h = cl.get(pagina).get_data(as_text=True) if pagina == "/" else anon.get(pagina).get_data(as_text=True)
    check(re.search(r'<script src="/tema\.js\?v=[0-9a-f]+"></script>', h) is not None, f"{pagina} carga tema.js versionado, sin defer ni module")
    check(h.index("/tema.js") < h.index("/styles.css" if pagina == "/" else "/entrada.css"), f"{pagina}: tema.js va antes del CSS (sin parpadeo)")
check("prefers-color-scheme" not in cl.get("/styles.css").get_data(as_text=True), "el CSS ya no depende de la consulta del sistema")
check(anon.get("/icon-evil.js").status_code == 404 and anon.get("/api/compras").status_code == 401, "lo público no abre nada más")
check(cl.get("/app.js", headers={"If-None-Match": f'"{V}-app.js"'}).status_code == 304, "304 con ETag")
import gzip as _gz
from unittest.mock import patch as _parche
for _ruta in ("/app.js", "/inicio.css", "/styles.css", "/tipos.css", *_dibujos):  # los estáticos salen comprimidos si el navegador lo acepta, con la misma versión y su propio ETag
    _plano = cl.get(_ruta).get_data(as_text=True)
    _zz = cl.get(_ruta, headers={"Accept-Encoding": "gzip, br"})
    check(_zz.headers.get("Content-Encoding") == "gzip" and "Accept-Encoding" in _zz.headers["Vary"] and _gz.decompress(_zz.get_data()).decode() == _plano and len(_zz.get_data()) < len(_plano) / 2, f"{_ruta}: gzip íntegro y más chico")
    check(cl.get(_ruta, headers={"Accept-Encoding": "gzip", "If-None-Match": _zz.headers["ETag"]}).status_code == 304 and "Content-Encoding" not in cl.get(_ruta).headers, f"{_ruta}: 304 con el ETag comprimido y sin gzip sale plano")
check("gzip" in cl.get("/", headers={"Accept-Encoding": "gzip"}).headers.get("Content-Encoding", "") and "Cookie" in cl.get("/", headers={"Accept-Encoding": "gzip"}).headers["Vary"], "la página también sale comprimida y conserva Vary: Cookie")
for _ruta in _dibujos:
    with open(os.path.join(APP, "static", _ruta[1:]), "rb") as _f:
        _origen = _f.read()
    _imagen = anon.get(f"{_ruta}?v={V}", headers={"Accept-Encoding": "gzip"})
    check(_imagen.status_code == 200 and _gz.decompress(_imagen.data) == _origen and _imagen.mimetype == "image/svg+xml", f"{_ruta}: mismos bytes del dibujo original")
    check("immutable" in _imagen.headers["Cache-Control"] and "Accept-Encoding" in _imagen.vary, f"{_ruta}: la variante comprimida es inmutable")
    _entera = anon.get(_ruta, headers={"Accept-Encoding": "gzip;q=0", "If-None-Match": _imagen.headers["ETag"]})
    check(_entera.status_code == 200 and _entera.data == _origen and _entera.headers["ETag"] != _imagen.headers["ETag"], f"{_ruta}: el ETag distingue variantes")
    _parte = anon.get(_ruta, headers={"Range": "bytes=0-11"})
    check(_parte.status_code == 206 and _parte.data == _origen[:12], f"{_ruta}: se conserva la petición parcial")
_zz = cl.get("/tipos.css", headers={"Accept-Encoding": "gzip"})
with _parche.object(server, "_texto_servido", side_effect=AssertionError("el gzip ya está en caché")):
    _otra = cl.get("/tipos.css", headers={"Accept-Encoding": "br, gzip"})
    check(_otra.data == _zz.data and _otra.headers["ETag"] == _zz.headers["ETag"], "la versión comprimida se reutiliza directamente")
# (650, 661) La peña de cada mapa ya esculpida: la piden también las visitas, así que sale sin sesión. Es forma, no datos.
for _de in ("reino", "remiendo"):
    with open(os.path.join(APP, "static", f"{_de}.bin"), "rb") as _f:
        _malla = _f.read()
    _pena, _pena_z = anon.get(f"/{_de}.bin"), anon.get(f"/{_de}.bin?v={V}", headers={"Accept-Encoding": "gzip"})
    check(_pena.status_code == 200 and _pena.mimetype == "application/octet-stream" and _pena.get_data() == _malla, f"/{_de}.bin: entera y sin sesión")
    check(_pena_z.headers.get("Content-Encoding") == "gzip" and _gz.decompress(_pena_z.get_data()) == _malla and "immutable" in _pena_z.headers["Cache-Control"], f"/{_de}.bin: comprimida e inmutable con la versión vigente")
check(cl.get("/otro.bin").status_code == 404, "solo la peña de un mapa que existe")
check(cl.get("/styles.css", headers={"Accept-Encoding": "gzip;q=0, identity"}).headers.get("Content-Encoding") is None, "respeta gzip deshabilitado explícitamente")
check(cl.get("/../server.js").status_code == 404 and cl.get("/nada.js").status_code == 404, "solo módulos existentes")
# --- Pulido D: los comentarios se quedan en el código y no viajan (recorte.py; tests/comprobar_recorte.mjs compara el código en el CI)
import recorte
import glob as _glob0
from html.parser import HTMLParser
def _fuente(n):
    with open(os.path.join(server.ESTATICOS, n), encoding="utf-8") as f:
        return f.read()
_m = cl.get("/montana.js").get_data(as_text=True)
check(not re.search(r"^[ \t]*(//|/\*)", _m, re.M) and f"./lib.js?v={V}'" in _m and len(_m) < len(_fuente("montana.js")) * 0.9, "un módulo servido no trae líneas de comentario y sigue versionado")
_css = cl.get("/styles.css").get_data(as_text=True)
check("/*" not in _css + _tipos and f'url("/fonts/bricolage.woff2?v={V}")' in _tipos and len(_css) < len(_fuente("styles.css")) * 0.9, "el CSS servido no trae comentarios y sigue versionado")
_idx = cl.get("/").get_data(as_text=True)
check(re.findall(r"<!--[^>]*-->", _idx) == re.findall(r"<!-- arranque:(?:inicio|fin)[^>]*-->", _fuente("index.html")) and f"/app.js?v={V}" in _idx,
      "la página no trae comentarios, salvo los marcadores que lee scripts/generar-arranque.mjs")
check(re.findall(r"<!--[^>]*-->", anon.get("/login").get_data(as_text=True)) == re.findall(r"<!-- arranque:(?:inicio|fin)[^>]*-->", _fuente("login.html")), "la entrada tampoco")
# Lo servido es exactamente el recorte más el `?v=`, para cada archivo (así lo que compara comprobar_recorte.mjs es lo que sale)
for _f in sorted(_glob0.glob(os.path.join(server.ESTATICOS, "*.js"))):
    _n = os.path.basename(_f)
    check(cl.get("/" + _n).get_data(as_text=True) == server._REF_JS.sub(rf"\1?v={V}\2", recorte.sin_comentarios(_fuente(_n), _n)), f"{_n}: se sirve el recorte con su versión")
check(_css == server._REF_CSS.sub(rf"\1?v={V}\2", recorte.sin_comentarios(_fuente("styles.css"), "styles.css")), "styles.css: se sirve el recorte con su versión")
_inicio = anon.get("/inicio.css").get_data(as_text=True)
_bloques = re.findall(r"/\* @apertura \*/(.*?)/\* @fin-apertura \*/", _fuente("styles.css"), re.S)
check(len(_bloques) == _fuente("styles.css").count("/* @apertura */") == _fuente("styles.css").count("/* @fin-apertura */") > 0, "inicio.css: todos los bloques se cierran")
check(all(b.count("{") == b.count("}") for b in _bloques), "inicio.css: los bloques son reglas completas")
check(_inicio == server._REF_CSS.sub(rf"\1?v={V}\2", recorte.sin_comentarios("\n".join(_bloques), "inicio.css")), "inicio.css: mismas reglas, orden y versión que en el libro")
# (506) La entrada carga solo sus reglas. Una llave de más en styles.css deja sin efecto la regla siguiente, y aquí descuadraría el recorte.
_entrada = anon.get("/entrada.css").get_data(as_text=True)
check(all(x in _entrada for x in (".pag-login", "#l-oso", ".pt-hoja", f"foto-porton-dia.webp?v={V}")) and "#d-almanaque" not in _entrada and len(_entrada) < len(_css) / 5, "entrada.css: las reglas de la entrada, y nada más")
check(not [x for x, _ in recorte._reglas(_css) if "}" in x], "styles.css: ninguna llave de más")
check(recorte.estilos_entrada('.a, .b .c { x: 1 } :is(.a, .z) i { x: 2 } @media print { .a { y: "}" } .c { y: 3 } } @keyframes k { from { z: 1 } } @keyframes j { from { z: 1 } } .c { animation: j 1s }', '<i class="b c" id="d">')
      == '.a, .b .c { x: 1 }\n:is(.a, .z) i { x: 2 }\n@media print {\n.c { y: 3 }\n}\n@keyframes j { from { z: 1 } }\n.c { animation: j 1s }', "entrada.css: quita solo lo que nombra algo que la página no tiene")
for _pagina_fuentes in ("index", "login", "visita", "ambiente", "guia"):
    check(_fuente(_pagina_fuentes + ".html").count('rel="stylesheet" href="/tipos.css"') == 1, f"{_pagina_fuentes}: una sola declaración de las fuentes")
check("@font-face" not in _inicio + _css and _tipos.count("@font-face") == 4 and f'/tipos.css?v={V}' in _idx, "la portada conserva las dos fuentes y sus reservas al sustituir inicio.css")
check(_tipos == server._REF_CSS.sub(rf"\1?v={V}\2", recorte.sin_comentarios(_fuente("tipos.css"), "tipos.css")), "tipos.css: se sirve el recorte con su versión")
check(len(_inicio) + len(_tipos) < (len(_css) + len(_tipos)) / 5 and all(x in _inicio for x in ("#s-ocultar", "#d-privado", ".pestanas", ".saldo")), "inicio.css: la cabecera y la cubierta llegan con menos de una quinta parte del CSS")
# La página: el mismo árbol de HTML sin sus comentarios (etiquetas, atributos y texto; los espacios seguidos cuentan como uno)
class _Arbol(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False); self.ev = []
    def _txt(self, t):
        if self.ev and self.ev[-1][0] == "t":
            self.ev[-1] = ("t", self.ev[-1][1] + t)
        else:
            self.ev.append(("t", t))
    def handle_starttag(self, tag, attrs): self.ev.append(("<", tag, attrs))
    def handle_startendtag(self, tag, attrs): self.ev.append(("<>", tag, attrs))
    def handle_endtag(self, tag): self.ev.append((">", tag))
    def handle_data(self, data): self._txt(data)
    def handle_entityref(self, name): self._txt(f"&{name};")
    def handle_charref(self, name): self._txt(f"&#{name};")
    def handle_decl(self, decl): self.ev.append(("!", decl))
    def handle_comment(self, data):
        if data.strip().startswith("arranque:"):  # los únicos que se quedan
            self.ev.append(("c", data))
def _html(t):
    a = _Arbol(); a.feed(t); a.close()
    return [("t", re.sub(r"\s+", " ", e[1])) if e[0] == "t" else e for e in a.ev]
for _pag, _cli, _arch in (("/", cl, "index.html"), ("/login", anon, "login.html"), ("/guia", cl, "guia.html")):
    _serv = _cli.get(_pag).get_data(as_text=True).replace(f"?v={V}", "")
    check(_html(_serv) == _html(_fuente(_arch)), f"{_arch}: el mismo árbol de HTML sin sus comentarios")
# Cambiar el contenido cambia la versión y el ETag (con una copia de los estáticos; los de verdad no se tocan)
_estat, _vers = server.ESTATICOS, server.VERSION
_copia = os.path.join(tmp, "estaticos")
shutil.copytree(_estat, _copia)
try:
    server.ESTATICOS = _copia
    _et0 = cl.get("/lib.js", headers={"Accept-Encoding": "gzip"}).headers["ETag"]
    with open(os.path.join(_copia, "lib.js"), "a", encoding="utf-8") as _fh:
        _fh.write("\nexport const PRUEBA_RECORTE = 1;\n")
    server.VERSION = server._version()
    _r1 = cl.get("/lib.js", headers={"Accept-Encoding": "gzip"})
    check(server.VERSION != _vers and _r1.headers["ETag"] != _et0 and b"PRUEBA_RECORTE" in _gz.decompress(_r1.get_data()), "otro contenido: otra versión, otro ETag y lo nuevo, también comprimido")
    check(cl.get("/lib.js", headers={"Accept-Encoding": "gzip", "If-None-Match": _et0}).status_code == 200 and cl.get("/lib.js", headers={"Accept-Encoding": "gzip", "If-None-Match": _r1.headers["ETag"]}).status_code == 304,
          "con el ETag de antes manda lo nuevo; con el nuevo, 304")
    # …y cambiar una regla del recorte también (los recursos con versión van `immutable`: nadie se queda con lo recortado de antes)
    _rec = os.path.join(tmp, "recorte_otro.py")
    with open(recorte.__file__, encoding="utf-8") as _fh, open(_rec, "w", encoding="utf-8") as _fo:
        _fo.write(_fh.read() + "\n# otra regla\n")
    _orig_rec, recorte.__file__ = recorte.__file__, _rec
    try:
        check(server._version() != server.VERSION, "cambiar el recorte cambia la versión de los estáticos")
    finally:
        recorte.__file__ = _orig_rec
finally:
    server.ESTATICOS, server.VERSION = _estat, _vers
check(cl.get("/lib.js", headers={"Accept-Encoding": "gzip"}).headers["ETag"] == _et0 and b"PRUEBA_RECORTE" not in cl.get("/lib.js").get_data(), "y de vuelta, lo de siempre")

# --- Fase A: cuentas, sesiones, roles y auditoría
import time as _tt
def audit(accion=None):
    c = server.connect()
    q = "SELECT * FROM auditoria" + (" WHERE accion = ?" if accion else "")
    rows = c.execute(q, (accion,) if accion else ()).fetchall(); c.close(); return rows
def sql(q, args=()):
    c = server.connect()
    try:
        r = c.execute(q, args); c.commit(); return r.fetchall()
    finally:
        c.close()
def nuevo():
    c = server.app.test_client(); c.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"}); return c

check(anon.get("/api/estado").get_json() == {"abierto": True}, "estado solo dice abierto")
check(anon.get("/api/compras").status_code == 401 and anon.get("/").status_code == 302, "sin sesión: 401 y redirección")
check(anon.get("/app.js").status_code == 200 and anon.get("/login").status_code == 200, "recursos y login públicos")
check(anon.get("/index.html").status_code == 302, "index.html directo exige sesión")
# Cookie con sus atributos
c1 = nuevo(); r = c1.post("/api/login", json={"usuario": "daf3r", "clave": CLAVE_ADMIN})
sc = r.headers["Set-Cookie"]
check(r.status_code == 200 and r.get_json() == {"usuario": "Daf3r", "rol": "admin", "compartido": False}, "login sin distinguir mayúsculas")
check(sc.startswith("__Host-sesion=") and "Secure" in sc and "HttpOnly" in sc and "SameSite=Lax" in sc and "Path=/" in sc and "Domain" not in sc, sc)
check(c1.get("/api/yo").get_json()["rol"] == "admin", "yo")
_espacio = c1.get("/api/yo").get_json()["borradores"]["espacio"]
check(len(_espacio) == 24 and _espacio == c1.get("/api/yo").get_json()["borradores"]["espacio"], "borradores: mismo espacio durante la sesión")
r = c1.get("/api/compras"); check(r.headers["Cache-Control"] == "no-store" and "Cookie" in r.headers["Vary"], "no-store y Vary")
# Sin X-Libro la escritura se rechaza
sin = server.app.test_client(); sin.set_cookie("__Host-sesion", TOKEN)
check(sin.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 1000}).status_code == 403, "escritura sin X-Libro")
check(sin.post("/api/login", json={"usuario": "x", "clave": "y"}).status_code == 403, "login sin X-Libro")
check(sin.post("/api/traslados", json={"fecha": today, "sats": 1}).status_code == 403, "traslado sin X-Libro")
check(sin.delete("/api/traslados/1").status_code == 403, "anular un traslado sin X-Libro")
# Rotación: entrar con una cookie vieja la invalida
viejo = c1.get_cookie("__Host-sesion").value
c1.post("/api/login", json={"usuario": "Daf3r", "clave": CLAVE_ADMIN})
v2 = server.app.test_client(); v2.set_cookie("__Host-sesion", viejo)
check(v2.get("/api/compras").status_code == 401 and c1.get("/api/compras").status_code == 200, "rotación de token")
# Caducidad deslizante y tope
th = auth._h(c1.get_cookie("__Host-sesion").value)
ahora = int(_tt.time())
sql("UPDATE sesiones SET ultima = ?, caduca = ? WHERE hash = ?", (ahora - 2 * 86400, ahora + 10, th))
c1.get("/api/yo")
check(sql("SELECT caduca FROM sesiones WHERE hash = ?", (th,))[0][0] > ahora + 80 * 86400, "caducidad deslizante")
sql("UPDATE sesiones SET creada = ? WHERE hash = ?", (ahora - 181 * 86400, th))
check(c1.get("/api/yo").status_code == 401, "tope de 180 días")
c1 = cliente()
th = auth._h(c1.get_cookie("__Host-sesion").value)
sql("UPDATE sesiones SET caduca = ? WHERE hash = ?", (ahora - 1, th))
check(c1.get("/api/yo").status_code == 401, "sesión caducada")
# Lector: lee y exporta; no escribe
c2 = server.connect(); auth.crear_usuario(c2, "Ana", "lectora-de-la-familia", "lector", "prueba"); c2.close()
lec = cliente("Ana", "lectora-de-la-familia")
check(lec.get("/api/compras").status_code == 200 and lec.get("/api/export.csv").status_code == 200, "lector lee y exporta")
cid_l = cl.get("/api/compras").get_json()[0]["id"]
check(all(x.status_code == 403 for x in [lec.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 1000}),
       lec.put(f"/api/compras/{cid_l}", json={"fecha": today, "monto": 1, "sats": 1000}), lec.delete(f"/api/compras/{cid_l}"),
       lec.post("/api/import", data="fecha,monto_usd,sats\n2024-01-01,1,1000\n", content_type="text/csv"),
       lec.get("/api/auditoria")]), "lector no escribe ni ve auditoría")
# Contraseña de la UI: actual incorrecta, demasiado corta, y cambio que cierra las demás sesiones
otra = cliente("Ana", "lectora-de-la-familia")
check(lec.post("/api/clave", json={"actual": "mal-mal-mal-mal", "nueva": "otra-clave-larga-1"}).status_code == 400, "clave actual mala")
check(lec.post("/api/clave", json={"actual": "lectora-de-la-familia", "nueva": "corta"}).status_code == 400, "clave corta")
check(lec.post("/api/clave", json={"actual": "lectora-de-la-familia", "nueva": "otra-clave-larga-1"}).status_code == 200, "cambio de clave")
check(lec.get("/api/yo").status_code == 200 and otra.get("/api/yo").status_code == 401, "cierra las demás sesiones")
# Campamento 22 · el valle vivo: /api/yo trae lo mínimo del valle (cuántas cuentas activas y sus iniciales), sin nombres y solo con sesión
_c = server.connect(); _act = [r["nombre"] for r in _c.execute("SELECT nombre FROM usuarios WHERE activo = 1").fetchall()]; _c.close()
_fam = lec.get("/api/yo").get_json()["familia"]
check("borradores" not in lec.get("/api/yo").get_json(), "borradores: el lector no recibe espacio de escritura")
check(_fam == {"personas": len(_act), "iniciales": "".join(sorted(x.strip()[:1].upper() for x in _act))} and _fam["personas"] >= 2, f"valle: /api/yo trae cuántas cuentas activas hay y sus iniciales ({_fam})")
check(not any(x in str(_fam) for x in _act if len(x) > 1), "valle: sin nombres")
check(cliente().get("/api/yo").get_json()["familia"] == _fam, "valle: lo mismo para quien anota")
check("familia" not in str(server.app.test_client().get("/api/estado").get_json()) and server.app.test_client().get("/api/yo").status_code == 401, "valle: la entrada no lo dice y sin sesión no se ve")
# Salir y salir en todos
a1, a2 = cliente(), cliente()
a1.post("/api/logout", json={})
check(a1.get("/api/yo").status_code == 401 and a2.get("/api/yo").status_code == 200, "salir")
a3 = cliente(); a3.post("/api/logout", json={"todas": True})
check(a2.get("/api/yo").status_code == 401 and cl.get("/api/yo").status_code == 401, "salir en todos")
cl = cliente(); TOKEN = cl.get_cookie("__Host-sesion").value
# Fuerza bruta: espera creciente, sin scrypt al estar bloqueado, auditoría acotada
llamadas_scrypt = []
_orig_verificar = auth.verificar
def _contar(*a): llamadas_scrypt.append(1); return _orig_verificar(*a)
auth.verificar = _contar
n_audit = len(audit())
atac = nuevo()
# Reloj congelado durante el ataque: el bloqueo es de 1 s y, en una máquina lenta, expiraría a mitad del bucle (prueba intermitente).
_reloj_real = _tt.time; _t0 = _reloj_real(); _tt.time = lambda: _t0
codigos = [atac.post("/api/login", json={"usuario": "Daf3r", "clave": f"intento-{i}-xxxxx"}).status_code for i in range(40)]
check(codigos[:5] == [401] * 5 and codigos[5] == 429 and set(codigos[5:]) == {429}, codigos)
check(len(llamadas_scrypt) == 5, f"scrypt solo antes del bloqueo ({len(llamadas_scrypt)})")
fallidas = [r for r in audit()[n_audit:] if r["usuario"] == "Daf3r"]
check(len(fallidas) == 2 and {r["accion"] for r in fallidas} == {"login_fallido", "bloqueo"}, [dict(r) for r in fallidas])
check(cl.get("/api/yo").status_code == 200, "una sesión válida no se ve afectada por el bloqueo")
check(atac.post("/api/login", json={"usuario": "Daf3r", "clave": CLAVE_ADMIN}).status_code == 429, "bloqueado incluso con la clave buena")
_tt.time = _reloj_real
# Nombres inexistentes: sin auditoría, misma respuesta; sin IP real no hay bloqueo global
n_audit = len(audit())
r1 = atac.post("/api/login", json={"usuario": "nadie-xyz", "clave": "loquesea-1234"})
check(r1.status_code == 401 and r1.get_json() == {"error": "Usuario o contraseña incorrectos."}, "mismo mensaje")
for i in range(30):
    atac.post("/api/login", json={"usuario": f"azar{i}", "clave": "loquesea-1234"}, headers={"X-Cliente-IP": "203.0.113.7"})
check(len(audit()) == n_audit, "inexistentes no inflan la auditoría")
check(lec.post("/api/logout", json={}).status_code == 200 and cliente("Ana", "otra-clave-larga-1"), "sin IP real nadie queda bloqueado por IP")
# Tiempos parecidos exista o no el usuario
def t(nombre):
    t0 = _tt.perf_counter(); nuevo().post("/api/login", json={"usuario": nombre, "clave": "otra-cosa-123456"}); return _tt.perf_counter() - t0
sql("DELETE FROM intentos")
ta = min(t("Ana") for _ in range(3)); tn = min(t("fantasma") for _ in range(3))
check(0.5 < ta / tn < 2, f"tiempos parecidos ({ta:.3f} / {tn:.3f})")
sql("DELETE FROM intentos")
auth.verificar = _orig_verificar
# Con IP real (Caddy configurado): bloqueo por IP tras 20 fallos, auditado una vez
server.CONFIAR_IP = True
n_audit = len(audit())
for i in range(21):
    nuevo().post("/api/login", json={"usuario": f"azar{i}", "clave": "loquesea-1234"}, headers={"X-Cliente-IP": "198.51.100.9"})
check(nuevo().post("/api/login", json={"usuario": "Daf3r", "clave": CLAVE_ADMIN}, headers={"X-Cliente-IP": "198.51.100.9"}).status_code == 429, "bloqueo por IP")
check(nuevo().post("/api/login", json={"usuario": "Daf3r", "clave": CLAVE_ADMIN}, headers={"X-Cliente-IP": "198.51.100.10"}).status_code == 200, "otra IP entra")
check([r["accion"] for r in audit()[n_audit:] if r["entidad"] == "ip"] == ["login_fallido", "bloqueo"], "auditoría de IP acotada")
server.CONFIAR_IP = False
sql("DELETE FROM intentos")
# Semáforo: con dos verificaciones en curso, 503 sin esperar
server._scrypt_sem.acquire(); server._scrypt_sem.acquire()
check(nuevo().post("/api/login", json={"usuario": "Daf3r", "clave": CLAVE_ADMIN}).status_code == 503, "semáforo lleno: 503")
server._scrypt_sem.release(); server._scrypt_sem.release()
# Auditoría inmutable
for q in ("UPDATE auditoria SET usuario = 'x'", "DELETE FROM auditoria"):
    try:
        sql(q); check(False, q)
    except sqlite3.DatabaseError:
        check(True, q)
# Anular: la fila queda, la lista y el export la excluyen, el importador permite volver a meterla
r = cl.post("/api/compras", json={"fecha": "2024-07-07", "monto": 77, "sats": 99999})
assert r.status_code == 201, (r.status_code, r.data)
cid_a = r.get_json()["id"]
check(cl.delete(f"/api/compras/{cid_a}").status_code == 204, "anular")
check(sql("SELECT anulada_por FROM compras WHERE id = ?", (cid_a,))[0][0] == "Daf3r", "fila anulada se conserva")
check(all(c["id"] != cid_a for c in cl.get("/api/compras").get_json()) and "99999" not in cl.get("/api/export.csv").get_data(as_text=True), "excluida")
check(cl.put(f"/api/compras/{cid_a}", json={"fecha": "2024-07-07", "monto": 77, "sats": 99999}).status_code == 404, "no se edita anulada")
r = cl.post("/api/import", data="fecha,monto_usd,sats\n2024-07-07,77,99999\n", content_type="text/csv")
check(r.get_json()["nuevas"] == 1, "importar una anulada la vuelve a crear")
acc = [r["accion"] for r in audit() if r["entidad"] == "compra"]
check({"alta", "edicion", "anulacion", "importacion"} <= set(acc), acc)
h = cl.get("/api/auditoria").get_json()
check(len(h) <= 100 and h[0]["id"] > h[-1]["id"] and cl.get(f"/api/auditoria?antes={h[-1]['id']}").status_code == 200, "historial admin paginado")
# --- Fase B: TXID opcional y enlace a mempool.space
adm = cliente()
TX1 = "a" * 63 + "1"
TX2 = "0123456789abcdef" * 4
r = adm.post("/api/compras", json={"fecha": "2024-08-01", "monto": 30, "sats": 50000, "txid": TX2.upper()})
check(r.status_code == 201 and r.get_json()["txid"] == TX2 and "txid_repetido" not in r.get_json(), f"TXID válido, en minúsculas {r.data}")
tid = r.get_json()["id"]
check(next(c for c in adm.get("/api/compras").get_json() if c["id"] == tid)["txid"] == TX2, "el listado devuelve el TXID")
# Sin TXID: nulo, y las compras viejas siguen igual
r = adm.post("/api/compras", json={"fecha": "2024-08-02", "monto": 30, "sats": 50000})
check(r.status_code == 201 and r.get_json()["txid"] is None, "sin TXID es nulo")
sin_tx = r.get_json()["id"]
# Inválidos: corto, no hexadecimal, tipo raro, demasiado largo
for malo in ("abc", "g" * 64, "a" * 65, 12345, "a" * 500, {"x": 1}, True):
    r = adm.post("/api/compras", json={"fecha": "2024-08-03", "monto": 30, "sats": 50000, "txid": malo})
    check(r.status_code == 400 and "TXID" in r.get_json()["error"], f"TXID inválido {malo!r}: {r.status_code}")
# Pegar un enlace de un explorador: se saca el TXID
r = adm.post("/api/compras", json={"fecha": "2024-08-04", "monto": 30, "sats": 50000, "txid": f"https://mempool.space/es/tx/{TX1}?mode=details"})
check(r.status_code == 201 and r.get_json()["txid"] == TX1, f"TXID desde un enlace {r.data}")
check(adm.post("/api/compras", json={"fecha": "2024-08-04", "monto": 30, "sats": 50000, "txid": "https://mempool.space/tx/" + "b" * 62}).status_code == 400, "enlace sin TXID completo")
# Repetido: se guarda pero se avisa con el id de la otra compra
r = adm.post("/api/compras", json={"fecha": "2024-08-05", "monto": 30, "sats": 50000, "txid": TX1})
check(r.status_code == 201 and len(r.get_json()["txid_repetido"]) == 1, f"TXID repetido avisa {r.data}")
repetida = r.get_json()["id"]
# Editar: poner, cambiar, no tocarlo (cliente viejo sin el campo) y quitarlo
r = adm.put(f"/api/compras/{sin_tx}", json={"fecha": "2024-08-02", "monto": 30, "sats": 50000, "txid": TX2})
check(r.status_code == 200 and r.get_json()["txid"] == TX2 and r.get_json()["txid_repetido"] == [tid], f"editar pone el TXID {r.data}")
r = adm.put(f"/api/compras/{sin_tx}", json={"fecha": "2024-08-02", "monto": 31, "sats": 50000})
check(r.status_code == 200 and r.get_json()["txid"] == TX2, "sin el campo, el TXID se conserva")
r = adm.put(f"/api/compras/{sin_tx}", json={"fecha": "2024-08-02", "monto": 31, "sats": 50000, "txid": ""})
check(r.status_code == 200 and r.get_json()["txid"] is None, "TXID vacío lo quita")
# La auditoría guarda el TXID antes y después
ed = [x for x in audit("edicion") if x["entidad_id"] == sin_tx]
check(any(TX2 in (x["despues"] or "") for x in ed) and any(TX2 in (x["antes"] or "") for x in ed), "auditoría registra el TXID")
# La base rechaza un TXID corrupto aunque alguien se salte la validación
try:
    sql("UPDATE compras SET txid = 'corto' WHERE id = ?", (tid,)); check(False, "CHECK de txid")
except sqlite3.IntegrityError:
    check(True, "CHECK de txid")
# Export con TXID e importación ida y vuelta
txt = adm.get("/api/export.csv").get_data(as_text=True)
check(",txid," in txt.splitlines()[0] and TX2 in txt and TX1 in txt, "export incluye txid")
sql("UPDATE compras SET anulada_ts = 1 WHERE txid IS NOT NULL")
r = adm.post("/api/import", data=txt, content_type="text/csv"); j = r.get_json()
check(r.status_code == 200 and j["nuevas"] >= 2, f"reimportar con txid {j}")
check(any(c["txid"] == TX2 for c in adm.get("/api/compras").get_json()), "el TXID sobrevive al CSV")
r = adm.post("/api/import", data="fecha,monto_usd,sats,txid\n2024-09-01,10,1000,malo\n2024-09-02,10,1000,\n", content_type="text/csv"); j = r.get_json()
check(j["nuevas"] == 1 and len(j["omitidas"]) == 1 and "TXID" in j["omitidas"][0], f"CSV con TXID malo omite la fila {j}")

# --- Fase C: ventas y gastos (restan sats; el saldo nunca queda negativo)
bal = sum(c["sats"] for c in adm.get("/api/compras").get_json() if c["tipo"] == "compra") - sum(c["sats"] for c in adm.get("/api/compras").get_json() if c["tipo"] == "venta")
check(all(c["tipo"] == "compra" and c["nota"] is None for c in adm.get("/api/compras").get_json()), "las compras viejas son compras sin nota")
r = adm.post("/api/compras", json={"fecha": today, "monto": 7.5, "sats": 10000, "tipo": "venta", "nota": "  gasté   en renta  "})
check(r.status_code == 201 and r.get_json()["tipo"] == "venta" and r.get_json()["nota"] == "gasté en renta", f"venta con nota {r.data}")
vid = r.get_json()["id"]
r = adm.post("/api/compras", json={"fecha": today, "monto": 9, "sats": bal, "tipo": "venta"})
check(r.status_code == 400 and "saldo" in r.get_json()["error"], f"venta sin saldo suficiente {r.data}")
for malo in ({"tipo": "regalo"}, {"nota": "x" * 121}, {"nota": 5}):
    r = adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 100, **malo})
    check(r.status_code == 400, f"campo inválido {malo}: {r.status_code}")
r = adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 100, "tipo": "venta", "nota": "a\x00b\x07c"})
check(r.status_code == 201 and r.get_json()["nota"] == "abc", "caracteres de control fuera de la nota")
adm.delete(f"/api/compras/{r.get_json()['id']}")
check(any(c["id"] == vid and c["tipo"] == "venta" for c in adm.get("/api/compras").get_json()), "la lista devuelve la venta")
txt = adm.get("/api/export.csv").get_data(as_text=True)
check("venta,gasté en renta" in txt, "export con tipo y nota")
# Orden: compra primero, venta después, aunque la venta se anote antes de la compra el mismo día no cuenta como error
A = adm.post("/api/compras", json={"fecha": "2019-01-01", "monto": 5, "sats": 5000}).get_json()["id"]
V = adm.post("/api/compras", json={"fecha": "2019-01-02", "monto": 4, "sats": 4000, "tipo": "venta"}).get_json()["id"]
r = adm.put(f"/api/compras/{A}", json={"fecha": "2019-01-01", "monto": 3, "sats": 3000})
check(r.status_code == 400, f"editar una compra que deja una venta sin sats {r.data}")
r = adm.delete(f"/api/compras/{A}")
check(r.status_code == 409 and "2019-01-02" in r.get_json()["error"] and r.get_json()["revisar_saldos"], f"anular compra con venta posterior {r.data}")
r = adm.put(f"/api/compras/{V}", json={"fecha": "2019-01-02", "monto": 6, "sats": 6000})
check(r.status_code == 400, "editar la venta para que pase del saldo")
r = adm.put(f"/api/compras/{V}", json={"fecha": "2019-01-02", "monto": 5, "sats": 5000, "nota": "todo"})
check(r.status_code == 200 and r.get_json()["tipo"] == "venta" and r.get_json()["nota"] == "todo", f"vender exactamente todo el saldo de ese día {r.data}")
r = adm.put(f"/api/compras/{V}", json={"fecha": "2018-12-31", "monto": 5, "sats": 5000})
check(r.status_code == 400, "una venta no puede quedar antes de la compra")
r = adm.put(f"/api/compras/{V}", json={"fecha": "2019-01-02", "monto": 5, "sats": 5000})
check(r.get_json()["nota"] == "todo", "sin el campo, la nota se conserva")
check(adm.delete(f"/api/compras/{V}").status_code == 204 and adm.delete(f"/api/compras/{A}").status_code == 204, "anular la venta y luego la compra")
# Mismo día: las compras van antes que las ventas
C1 = adm.post("/api/compras", json={"fecha": "2019-02-01", "monto": 7, "sats": 700}).get_json()["id"]
r = adm.post("/api/compras", json={"fecha": "2019-02-01", "monto": 7, "sats": 700, "tipo": "venta"})
check(r.status_code == 201, "vender el mismo día de la compra")
adm.delete(f"/api/compras/{r.get_json()['id']}"); adm.delete(f"/api/compras/{C1}")
# Importar: una venta sin saldo rechaza todo el archivo; con saldo se importa, y sin columna tipo todo son compras
antes_n = len(adm.get("/api/compras").get_json())
r = adm.post("/api/import", data="fecha,monto_usd,sats,tipo,nota\n2019-03-01,1,100,compra,\n2019-03-02,5,999999,venta,mucho\n", content_type="text/csv")
check(r.status_code == 400 and "saldo" in r.get_json()["error"] and len(adm.get("/api/compras").get_json()) == antes_n, f"importación con venta sin saldo no importa nada {r.data}")
r = adm.post("/api/import", data="fecha,monto_usd,sats,tipo,nota\n2019-03-02,1,50,venta,\n2019-03-01,1,100,compra,\n", content_type="text/csv")
check(r.status_code == 200 and r.get_json()["nuevas"] == 2, f"importar venta y compra desordenadas {r.data}")
check(adm.post("/api/import", data="fecha,monto_usd,sats,tipo\n2019-03-02,1,50,venta\n", content_type="text/csv").get_json()["repetidas"] == 1, "una venta repetida se detecta")
check(adm.post("/api/import", data="fecha,monto_usd,sats,tipo\n2019-03-04,1,50,regalo\n", content_type="text/csv").get_json()["omitidas"], "tipo inválido omite la fila")
try:
    sql("UPDATE compras SET tipo = 'otro' WHERE id = ?", (vid,)); check(False, "CHECK de tipo")
except sqlite3.IntegrityError:
    check(True, "CHECK de tipo")
check(any(x["accion"] == "alta" and '"venta"' in (x["despues"] or "") for x in audit()), "la auditoría guarda el tipo de la venta")

# --- Novedades: cuándo vio cada persona el resumen (un lector también puede marcarlo)
_c = server.connect(); auth.crear_usuario(_c, "Luz", "clave-de-luz-2026", "lector", "prueba"); _c.close()
luz = cliente("Luz", "clave-de-luz-2026")
check({k: v for k, v in luz.get("/api/yo").get_json().items() if k != "familia"} == {"usuario": "Luz", "rol": "lector", "visto": None, "cambios": None, "cumple": None, "mantenimiento": False}, "sin visita ni cambios vistos al principio")
def _lectura_local(cuenta):
    return cuenta.get("/api/yo", headers={"X-Libro-Lectura": "1"}).get_json()["espacio_lectura"]
_espacio_luz = _lectura_local(luz)
check(_espacio_luz == _lectura_local(luz) and len(_espacio_luz) == 24 and _espacio_luz != _lectura_local(cliente()),
      "solo el libro que lo pide recibe una referencia opaca distinta por cuenta para la visita local")
check("visto_ts" in [r[1] for r in sql("PRAGMA table_info(usuarios)")], "columna visto_ts")
r = luz.post("/api/visto"); v1 = r.get_json()["visto"]
check(r.status_code == 200 and isinstance(v1, int) and abs(v1 - _tt.time() * 1000) < 5000, f"un lector puede marcar que vio las novedades {r.data}")
check(luz.get("/api/yo").get_json()["visto"] == v1, "yo devuelve la última visita")
check(adm.get("/api/yo").get_json()["visto"] is None, "la visita es por persona")
check(luz.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 100}).status_code == 403, "pero un lector sigue sin poder escribir")
check(anon.post("/api/visto", headers={"X-Libro": "1"}).status_code == 401, "sin sesión no se marca")
check(not [x for x in audit() if x["accion"] == "visto"], "no se audita cada visita")
nolibro = server.app.test_client(); nolibro.set_cookie("__Host-sesion", luz.get_cookie("__Host-sesion").value)
check(nolibro.post("/api/visto").status_code == 403, "sin X-Libro se rechaza")

# --- «Qué hay de nuevo»: el último aviso de cambios que vio cada persona (un lector también puede marcarlo)
check("cambios_visto" in [r[1] for r in sql("PRAGMA table_info(usuarios)")], "columna cambios_visto")
r = luz.post("/api/cambios-visto", json={"id": "2026-11-b"})
check(r.status_code == 200 and r.get_json() == {"cambios": "2026-11-b"}, f"un lector marca los cambios vistos {r.data}")
check(luz.get("/api/yo").get_json()["cambios"] == "2026-11-b", "yo devuelve el último aviso de cambios visto")
check(adm.get("/api/yo").get_json()["cambios"] is None, "los cambios vistos son por persona")
for malo in ({}, {"id": ""}, {"id": 5}, {"id": "a b"}, {"id": "x" * 41}, {"id": "Mayus"}, {"id": "<b>"}):
    check(luz.post("/api/cambios-visto", json=malo).status_code == 400, f"id de cambios no válido {malo}")
check(luz.get("/api/yo").get_json()["cambios"] == "2026-11-b", "un id inválido no cambia lo guardado")
check(anon.post("/api/cambios-visto", json={"id": "x"}, headers={"X-Libro": "1"}).status_code == 401, "sin sesión no se marcan cambios")
check(nolibro.post("/api/cambios-visto", json={"id": "x"}).status_code == 403, "sin X-Libro se rechaza")
check(not [x for x in audit() if "cambios" in x["accion"]], "no se audita")
# Migración: una base anterior (sin la columna) deja a las cuentas que ya existen en '0' (verán el primer aviso)
sql("ALTER TABLE usuarios DROP COLUMN cambios_visto")
sql("DELETE FROM esquema WHERE version = 5")  # la base «vuelve» a una versión anterior
server.init_db()
check({r[0] for r in sql("SELECT cambios_visto FROM usuarios")} == {"0"}, "la migración deja las cuentas existentes en '0'")
check(luz.get("/api/yo").get_json()["cambios"] == "0", "yo lo refleja tras migrar")
server.init_db()
check({r[0] for r in sql("SELECT cambios_visto FROM usuarios")} == {"0"}, "la migración no se repite")

# --- Migraciones versionadas (idea 94): una base de cualquier edad llega al mismo estado y no se repite nada
# Un libro previo puede tener traslados y comisiones independientes. Jamás
# se reconstruyen enlaces ni recibos comparando cifras en la migración.
with sqlite3.connect(":memory:") as copia, server.connect() as original:
    original.backup(copia)
    copia.row_factory = sqlite3.Row
    copia.execute("DROP TABLE recibos_retiro")
    copia.execute("DROP TABLE consultas_envio")
    copia.execute("DELETE FROM esquema WHERE version >= 25")
    copia.commit()
    check(server.migrar(copia) == [25, 26, 27, 28, 29, 30, 31, 32], "desde la versión 24 migran también las referencias y turnos")
    check("ultimo_turno" in server._columnas(copia, "tx_vigilados"), "la migración 32 permite rotar las consultas")
    for tabla in ("wallets", "compras", "traslados"):
        check("referencia" in server._columnas(copia, tabla) and not copia.execute(f"SELECT id FROM {tabla} WHERE referencia IS NULL").fetchall(),
              f"la migración 31 asigna identidad a todas las filas de {tabla}")
    check("nombre_clave" in server._columnas(copia, "wallets"), "la migración 30 añade la clave de nombre de cada wallet")
    check({"revision", "reponer_de"} <= server._columnas(copia, "compras") and "reponer_de" in server._columnas(copia, "traslados"),
          "la migración 29 añade revisión y origen sin sustituir las filas")
    check(copia.execute("SELECT COUNT(*) FROM compras WHERE reponer_de IS NOT NULL").fetchone()[0] == 0,
          "las anotaciones anteriores siguen siendo independientes")
    check(server.migrar(copia) == [], "las migraciones de recibos son idempotentes")
    check(not copia.execute("SELECT * FROM consultas_envio").fetchall() and not copia.execute("SELECT * FROM recibos_retiro").fetchall(),
          "la actualización no fabrica recibos para envíos anteriores")
check(server.version_esquema(server.connect()) == server.VERSION_ESQUEMA, "la base de las pruebas está en la última versión")
check([r[0] for r in sql("SELECT version FROM esquema ORDER BY version")] == [n for n, _x, _f in server.MIGRACIONES_ESQUEMA], "una fila por migración")
check([n for n, _x, _f in server.MIGRACIONES_ESQUEMA] == list(range(1, server.VERSION_ESQUEMA + 1)), "los números de migración son 1, 2, 3… sin huecos")
_conn = server.connect()
try:
    check(server.migrar(_conn) == [], "volver a migrar no aplica nada")
finally:
    _conn.close()
# En el primer arranque pueden coincidir varios procesos antes incluso de activar WAL.
if os.name == "posix":
    from concurrent.futures import ThreadPoolExecutor
    from threading import Barrier
    _salida = Barrier(6, timeout=10)
    def _arrancar():
        _salida.wait()
        server.init_db()
    server.DB_PATH = os.path.join(tmp, "arranque", "libro.db")
    try:
        with ThreadPoolExecutor(max_workers=6) as _grupo:
            _arranques = [_grupo.submit(_arrancar) for _ in range(6)]
            for _arranque in _arranques:
                _arranque.result(timeout=20)
        _nueva = server.connect()
        try:
            check([r[0] for r in _nueva.execute("SELECT version FROM esquema ORDER BY version")] ==
                  list(range(1, server.VERSION_ESQUEMA + 1)), "arranque simultáneo sin repetir migraciones")
            check(_nueva.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "base íntegra tras arranque simultáneo")
        finally:
            _nueva.close()
    finally:
        server.DB_PATH = dbp

def _base_vieja(nombre, sql_inicial):
    """Una base temporal «de antes», migrada con el código de hoy; devuelve su conexión."""
    ruta = os.path.join(tmp, nombre)
    c0 = sqlite3.connect(ruta); c0.executescript(sql_inicial); c0.commit(); c0.close()
    anterior = server.DB_PATH
    server.DB_PATH = ruta
    try:
        server.init_db()
        return server.connect()
    finally:
        server.DB_PATH = anterior
# (a) la más vieja: solo compras sin sats, sin tabla de usuarios, sin esquema
v0 = _base_vieja("v0.db", """CREATE TABLE compras (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha TEXT NOT NULL, monto REAL NOT NULL CHECK (monto>0), precio REAL NOT NULL CHECK (precio>0), creado INTEGER NOT NULL);
INSERT INTO compras (fecha,monto,precio,creado) VALUES ('2024-01-05',50,42000,1);""")
check(server.version_esquema(v0) == server.VERSION_ESQUEMA, "una base de la época sin sats migra hasta la última versión")
check(v0.execute("SELECT sats, tipo, extra FROM compras").fetchone()[:] == (119048, "compra", 0), "la compra vieja conserva sus datos y recibe sats, tipo y extra")
check({"anulada_ts", "txid", "nota"} <= server._columnas(v0, "compras"), "las columnas nuevas de compras están")
v0.close()
# (b) con todas las columnas pero sin la tabla `esquema` (la base de producción de antes de las migraciones versionadas)
v1 = _base_vieja("v1.db", server.SCHEMA + auth.SCHEMA + server.push.SCHEMA)
check(server.version_esquema(v1) == server.VERSION_ESQUEMA, "una base completa sin tabla esquema solo anota las versiones")
v1.close()
# (c) a medias: aplicada hasta la 3; se completan solo las que faltan y los datos de usuarios se respetan
ruta_c = os.path.join(tmp, "v3.db")
shutil.copy(dbp, ruta_c)
cc = sqlite3.connect(ruta_c); cc.execute("DELETE FROM esquema WHERE version > 3"); cc.execute("ALTER TABLE usuarios DROP COLUMN cambios_visto"); cc.commit(); cc.close()
_ant = server.DB_PATH; server.DB_PATH = ruta_c
try:
    _cx = server.connect()
    check(server.migrar(_cx) == list(range(4, server.VERSION_ESQUEMA + 1)), "una base en la versión 3 aplica solo de la 4 en adelante")
    check({r[0] for r in _cx.execute("SELECT cambios_visto FROM usuarios")} == {"0"}, "y la migración 5 deja las cuentas existentes en '0'")
    _cx.close()
finally:
    server.DB_PATH = _ant
# (d) una base más nueva que el código: no falla
_cn = server.connect()
try:
    _cn.execute("INSERT INTO esquema (version, nombre, aplicada) VALUES (?, 'del futuro', 0)", (server.VERSION_ESQUEMA + 5,)); _cn.commit()
    check(server.migrar(_cn) == [], "una base más nueva que el código no aplica nada ni falla")
    _cn.execute("DELETE FROM esquema WHERE nombre = 'del futuro'"); _cn.commit()
finally:
    _cn.close()

# --- Guía de estilo (solo admin) y paridad del sprite de iconos con index.html
import re as _re
r = adm.get("/guia")
check(r.status_code == 200 and "Guía de estilo" in r.get_data(as_text=True), f"el admin abre la guía de estilo {r.status_code}")
check(all(f"?v={server.VERSION}" in r.get_data(as_text=True) for _ in [0]) and r.headers["Cache-Control"] == "no-store", "la guía va versionada y sin caché")
check(luz.get("/guia").status_code == 404, "un lector no ve la guía de estilo")
check(anon.get("/guia", follow_redirects=False).status_code == 302, "sin sesión la guía lleva a la entrada")
def _simbolos(nombre):
    with open(os.path.join(server.ESTATICOS, nombre), encoding="utf-8") as f:
        return _re.findall(r'<symbol id="(i-[\w-]+)"[^>]*>(.*?)</symbol>', f.read(), _re.S)
check(_simbolos("guia.html") == _simbolos("index.html") and len(_simbolos("index.html")) >= 8, "el sprite de la guía es idéntico al de index.html")
check(not _re.search(r'/guia', open(os.path.join(server.ESTATICOS, "index.html"), encoding="utf-8").read()), "la guía no está enlazada desde la app")

# --- Verificación de TXID (campamento 60: solo con el nodo de la casa, `MEMPOOL_URL`; con la red simulada)
import urllib.error as _ue
NODO = "http://nodo.prueba/api"
server.MEMPOOL_URL = NODO
TXV, TXP, TXN, TXE = "1" * 64, "2" * 64, "3" * 64, "4" * 64
for tx_, d_ in ((TXV, "2024-10-01"), (TXP, "2024-10-02"), (TXN, "2024-10-03")):
    assert adm.post("/api/compras", json={"fecha": d_, "monto": 5, "sats": 5000, "txid": tx_}).status_code == 201
llamadas_tx = []
estado_red = {"caida": False}
def falso_mempool(url, timeout=8):
    llamadas_tx.append(url)
    if estado_red["caida"]:
        raise _ue.URLError("sin red")
    if url.endswith("/blocks/tip/height"):
        return 850010
    if url.endswith(TXV):
        return {"fee": 1234, "status": {"confirmed": True, "block_height": 850000, "block_time": 1700000000}}
    if url.endswith(TXP):
        return {"fee": 500, "status": {"confirmed": False}}
    if url.endswith(TXN):
        raise _ue.HTTPError(url, 404, "no", {}, None)
    raise AssertionError(url)
_get_real = server._get_json; server._get_json = falso_mempool
check(adm.get("/api/tx/abc").status_code == 400, "TXID inválido")
check(adm.get(f"/api/tx/{TXE}").status_code == 404 and not llamadas_tx, "un TXID que no está en ninguna compra no se consulta (no es un proxy abierto)")
check(anon.get(f"/api/tx/{TXV}").status_code == 401, "sin sesión no se consulta")
r = adm.get(f"/api/tx/{TXV}"); j = r.get_json()
check(r.status_code == 200 and j["estado"] == "confirmada" and j["confirmaciones"] == 11 and j["comision"] == 1234 and j["bloque"] == 850000, f"confirmada {j}")
check(llamadas_tx and all(u.startswith(NODO + "/") for u in llamadas_tx), "solo habla con el nodo de la casa")
n_antes = len(llamadas_tx)
check(adm.get(f"/api/tx/{TXV}").get_json()["estado"] == "confirmada" and len(llamadas_tx) == n_antes, "una confirmada se guarda y no se vuelve a consultar")
check(luz.get(f"/api/tx/{TXV}").status_code == 200, "un lector también puede verificar")
j = adm.get(f"/api/tx/{TXP}").get_json()
check(j["estado"] == "pendiente" and j["confirmaciones"] is None and j["comision"] == 500, f"pendiente {j}")
n_antes = len(llamadas_tx)
adm.get(f"/api/tx/{TXP}")
check(len(llamadas_tx) == n_antes, "una pendiente no se consulta otra vez antes de un minuto")
j = adm.get(f"/api/tx/{TXN}").get_json()
check(j["estado"] == "no_encontrada" and j["comision"] is None, f"no encontrada {j}")
# Una pendiente pasa a confirmada pasado un minuto
_real_t = _tt.time; _tt.time = lambda: _real_t() + 61
falso_viejo = falso_mempool
def falso_ya_confirmada(url, timeout=8):
    if url.endswith(TXP):
        llamadas_tx.append(url); return {"fee": 500, "status": {"confirmed": True, "block_height": 850005, "block_time": 1700000600}}
    return falso_viejo(url, timeout)
server._get_json = falso_ya_confirmada
j = adm.get(f"/api/tx/{TXP}").get_json()
check(j["estado"] == "confirmada" and j["confirmaciones"] == 6, f"la pendiente se confirma {j}")
# Red caída: sin caché, 503; con caché vieja, se sirve marcada como desactualizada
estado_red["caida"] = True
_tt.time = lambda: _real_t() + 200
j = adm.get(f"/api/tx/{TXN}").get_json()
check(j["estado"] == "no_encontrada" and j.get("desactualizado") is True, f"red caída con caché: {j}")
sql("DELETE FROM tx_cache WHERE txid = ?", (TXN,))
r = adm.get(f"/api/tx/{TXN}")
check(r.status_code == 503 and r.get_json() == {"error": "No se pudo comprobar ahora.", "sin_nodo": False}, f"nodo caído sin caché: 503 sin nombrar a nadie {r.data}")
check(all(u.startswith(NODO + "/") for u in llamadas_tx), "también con el nodo caído, solo se le pregunta al nodo")
# Sin `MEMPOOL_URL` no se le pregunta a nadie: lo guardado (marcado) o 503 con `sin_nodo`
estado_red["caida"] = False
server.MEMPOOL_URL = None
n_antes = len(llamadas_tx)
r = adm.get(f"/api/tx/{TXN}")
check(r.status_code == 503 and r.get_json() == {"error": "No se pudo comprobar ahora.", "sin_nodo": True}, f"sin nodo y sin nada guardado: 503 {r.data}")
sql("INSERT INTO tx_cache (txid, estado, ts) VALUES (?, 'pendiente', 1)", (TXN,))
j = adm.get(f"/api/tx/{TXN}").get_json()
check(j["estado"] == "pendiente" and j.get("desactualizado") is True, f"sin nodo, lo guardado sale marcado {j}")
check(adm.get(f"/api/tx/{TXP}").get_json()["estado"] == "confirmada", "una confirmada guardada se sigue enseñando")
check(len(llamadas_tx) == n_antes, "sin nodo, `_get_json` no se llama ni una vez al verificar un TXID")
server.MEMPOOL_URL = NODO
_tt.time = _real_t; server._get_json = _get_real
try:
    sql("INSERT INTO tx_cache (txid, estado, ts) VALUES (?, 'rara', 1)", ("5" * 64,)); check(False, "CHECK de estado")
except sqlite3.IntegrityError:
    check(True, "CHECK de estado")

# CLI: generar, mínimo de 12 y desbloquear
import usuarios, getpass as _gp
g = auth.generar_clave()
check(len(g) == 19 and g.count("-") == 3 and not set(g) & set("0O1lI"), g)
_resp = iter(["corta", "una-clave-buena-1", "una-clave-buena-1"])
_gp.getpass = lambda prompt="": next(_resp)
check(usuarios.main(["crear", "Beto", "--rol", "lector"]) == 0 and auth.buscar(server.connect(), "Beto")["rol"] == "lector", "CLI crear")
for i in range(6): nuevo().post("/api/login", json={"usuario": "Beto", "clave": f"mala-{i}-xxxxxxx"})
# El 5.º fallo bloquea solo 1 s: se alarga para no depender del borde del segundo (prueba determinista).
_c = server.connect(); _c.execute("UPDATE intentos SET bloqueado_hasta = ? WHERE clave = 'u:beto'", (int(_t.time()) + 60,)); _c.commit(); _c.close()
check(nuevo().post("/api/login", json={"usuario": "Beto", "clave": "una-clave-buena-1"}).status_code == 429, "Beto bloqueado")
check(usuarios.main(["desbloquear", "Beto"]) == 0 and cliente("Beto", "una-clave-buena-1"), "CLI desbloquear")
bet = cliente("Beto", "una-clave-buena-1")
check(usuarios.main(["desactivar", "Beto"]) == 0 and bet.get("/api/yo").status_code == 401, "CLI desactivar cierra sesiones")
check({r["accion"] for r in audit() if r["usuario"] == "cli"} >= {"cuenta_creada", "desbloqueo", "cuenta_desactivada"}, "CLI auditada")
# Los respaldos solo guardan hashes de token: una cookie no se puede reconstruir
check(all(len(x[0]) == 64 for x in sql("SELECT hash FROM sesiones")) and TOKEN not in str(sql("SELECT * FROM sesiones")), "solo hashes de token")

# CLI importar
p = os.path.join(tmp, "c.csv"); open(p, "w").write(txt)
out = subprocess.run([sys.executable, os.path.join(APP, "importar.py"), p], capture_output=True, text=True, env={**os.environ}, cwd=APP)
check(out.returncode == 0 and "importadas: 0" in out.stdout, out.stdout + out.stderr)

# --- Compra extra (por una caída): marca opcional, solo compras, con su nota, en CSV y en la auditoría
check("extra" in {r[1] for r in sqlite3.connect(dbp).execute("PRAGMA table_info(compras)")}, "la migración añade la columna extra a bases anteriores")
r = adm.post("/api/compras", json={"fecha": "2018-05-01", "monto": 25, "sats": 40000})
check(r.status_code == 201 and r.get_json()["extra"] is False, "por defecto una compra no es extra")
EX0 = r.get_json()["id"]
r = adm.post("/api/compras", json={"fecha": "2018-05-02", "monto": 250, "sats": 400000, "extra": True, "nota": "cayó 20 %"})
check(r.status_code == 201 and r.get_json()["extra"] is True and r.get_json()["nota"] == "cayó 20 %", f"compra extra con su nota {r.data}")
EX1 = r.get_json()["id"]
check({c["id"]: c["extra"] for c in adm.get("/api/compras").get_json()}[EX1] is True, "el listado devuelve extra")
check(adm.post("/api/compras", json={"fecha": "2018-05-03", "monto": 5, "sats": 8000, "extra": "tal vez"}).status_code == 400, "extra inválido da 400")
r = adm.post("/api/compras", json={"fecha": "2018-05-03", "monto": 5, "sats": 100, "tipo": "venta", "extra": True})
check(r.status_code == 400 and "compra puede ser extra" in r.get_json()["error"], f"una venta no puede ser extra {r.data}")
r = adm.put(f"/api/compras/{EX0}", json={"fecha": "2018-05-01", "monto": 25, "sats": 40000, "extra": True})
check(r.status_code == 200 and r.get_json()["extra"] is True, "se puede marcar una compra como extra al editar")
r = adm.put(f"/api/compras/{EX0}", json={"fecha": "2018-05-01", "monto": 25, "sats": 40000})
check(r.get_json()["extra"] is True, "un PUT que no manda extra conserva la marca")
r = adm.put(f"/api/compras/{EX0}", json={"fecha": "2018-05-01", "monto": 25, "sats": 40000, "extra": False})
check(r.get_json()["extra"] is False, "extra: false la quita")
# Auditoría: queda en la alta y en la edición
au = adm.get("/api/auditoria").get_json()
alta = next(a for a in au if a["accion"] == "alta" and a["entidad_id"] == EX1)
check(alta["despues"]["extra"] is True, "la auditoría guarda la marca de extra")
ed = next(a for a in au if a["accion"] == "edicion" and a["entidad_id"] == EX0)
check(ed["antes"]["extra"] is True and ed["despues"]["extra"] is False, "la edición audita el cambio de extra")
# CSV: la columna extra sale y vuelve a entrar; un CSV sin esa columna sigue entrando
txt = adm.get("/api/export.csv").get_data(as_text=True)
check(any(l.startswith("2018-05-02,") and l.rsplit(",", 4)[0].endswith(",1,,exchange,") for l in txt.splitlines()), "el export marca la compra extra con 1")
check(any(l.startswith("2018-05-01,") and l.rsplit(",", 4)[0].endswith(",,exchange,") for l in txt.splitlines()), "el export deja vacío extra en las normales")
r = adm.post("/api/import", data="fecha,monto_usd,sats,tipo,nota,extra\n2018-06-01,100,160000,compra,por caída,1\n2018-06-02,25,40000,compra,,\n", content_type="text/csv")
check(r.get_json()["nuevas"] == 2, f"importar con columna extra {r.data}")
imp = {c["fecha"]: c for c in adm.get("/api/compras").get_json()}
check(imp["2018-06-01"]["extra"] is True and imp["2018-06-02"]["extra"] is False, "la importación respeta extra")
check(adm.post("/api/import", data="fecha,monto_usd,sats\n2018-06-03,25,40000\n", content_type="text/csv").get_json()["nuevas"] == 1, "un CSV sin la columna extra sigue entrando")
r = adm.post("/api/import", data="fecha,monto_usd,sats,tipo,extra\n2018-06-04,1,10,venta,1\n", content_type="text/csv")
check(r.get_json()["omitidas"], "una venta marcada extra en el CSV se omite")
lec_ex = cliente("Ana", "otra-clave-larga-1").get("/api/compras").get_json()
check(isinstance(lec_ex, list) and all("extra" in c for c in lec_ex) and any(c["extra"] for c in lec_ex), "el lector también ve la marca extra")
for i in (EX0, EX1):
    adm.delete(f"/api/compras/{i}")

# --- Traslados: dónde están los sats (exchange o wallet); no cambian el saldo total
check("traslados" in {r[0] for r in sqlite3.connect(dbp).execute("SELECT name FROM sqlite_master WHERE type='table'")}, "la tabla traslados se crea sola en bases anteriores")
check(adm.get("/api/traslados").get_json() == [], "sin traslados al principio")
TB = adm.post("/api/compras", json={"fecha": "2017-01-01", "monto": 100, "sats": 5000000}).get_json()["id"]
TXT = "5" * 64
compras_antes = adm.get("/api/compras").get_json()
r = adm.post("/api/traslados", json={"fecha": "2017-02-01", "sats": 3000000, "txid": TXT, "nota": "a mi wallet"})
check(r.status_code == 201 and r.get_json()["sentido"] == "a_wallet" and r.get_json()["txid"] == TXT, f"traslado a la wallet {r.data}")
T1 = r.get_json()["id"]
check([x["id"] for x in adm.get("/api/traslados").get_json()] == [T1], "el listado devuelve el traslado")
lec_t = cliente("Ana", "otra-clave-larga-1")
check([x["id"] for x in lec_t.get("/api/traslados").get_json()] == [T1], "el lector ve los traslados")
check(lec_t.post("/api/traslados", json={"fecha": "2017-02-02", "sats": 1}).status_code == 403, "el lector no puede anotar un traslado")
check(lec_t.delete(f"/api/traslados/{T1}").status_code == 403, "el lector no puede anular un traslado")
# El saldo total no cambia con un traslado
check(adm.get("/api/compras").get_json() == compras_antes, "anotar un traslado no cambia ninguna compra, ni el saldo total")
# Validaciones
for cuerpo, motivo in [({"fecha": "2017-02-02", "sats": 0}, "sats cero"), ({"fecha": "2017-02-02", "sats": 1.5}, "sats con decimales"),
                       ({"fecha": "2017-02-02", "sats": "5"}, "sats como texto"), ({"fecha": "2017-02-02", "sats": 10, "sentido": "otro"}, "sentido inválido"),
                       ({"fecha": "2099-01-01", "sats": 10}, "fecha futura"), ({"fecha": "ayer", "sats": 10}, "fecha mala"),
                       ({"fecha": "2005-01-01", "sats": 10}, "fecha anterior a bitcoin"), ({"fecha": "2017-02-02", "sats": 10, "txid": "xyz"}, "TXID inválido")]:
    check(adm.post("/api/traslados", json=cuerpo).status_code == 400, f"traslado inválido: {motivo}")
check(adm.post("/api/traslados", data="no es json", content_type="text/plain").status_code == 400, "cuerpo que no es JSON da 400")
# La wallet no puede tener más de lo que posees ni quedar en negativo
r = adm.post("/api/traslados", json={"fecha": "2017-02-01", "sats": 3000000})
check(r.status_code == 400 and "en total" in r.get_json()["error"], f"no puedes mandar a la wallet más de lo que tienes {r.data}")
r = adm.post("/api/traslados", json={"fecha": "2017-03-01", "sats": 4000000, "sentido": "a_exchange"})
check(r.status_code == 400 and "en tu wallet" in r.get_json()["error"], f"no puedes sacar de la wallet más de lo que hay {r.data}")
check(adm.post("/api/traslados", json={"fecha": "2016-12-01", "sats": 100}).status_code == 400, "no puedes trasladar sats antes de haberlos comprado")
r = adm.post("/api/traslados", json={"fecha": "2017-03-01", "sats": 1000000, "sentido": "a_exchange", "nota": "para vender"})
check(r.status_code == 201 and r.get_json()["sentido"] == "a_exchange", f"traslado de la wallet al exchange {r.data}")
T2 = r.get_json()["id"]
# Anular
r = adm.delete(f"/api/traslados/{T1}")
check(r.status_code == 409 and "tu wallet" in r.get_json()["error"] and "2017-03-01" in r.get_json()["error"],
      f"no se anula si un traslado posterior se queda sin sats, se indican la wallet y el día {r.data}")
check(adm.delete(f"/api/traslados/{T2}").status_code == 204, "anular el traslado de vuelta")
check(adm.delete(f"/api/traslados/{T1}").status_code == 204, "ahora sí se anula el primero")
check(adm.get("/api/traslados").get_json() == [] and adm.delete(f"/api/traslados/{T1}").status_code == 404, "anulados no salen y no se anulan dos veces")
# (481) El baúl: lo anulado, de lo último a lo primero y con su momento; solo para quien anota
_baul = adm.get("/api/anulados").get_json()
check([t["id"] for t in _baul["traslados"]][:2] == [T1, T2] or {T1, T2} <= {t["id"] for t in _baul["traslados"]}, f"el baúl tiene los traslados anulados {_baul['traslados'][:3]}")
check(all(isinstance(m["anulada_ts"], int) for l in _baul.values() for m in l) and not ({c["id"] for c in _baul["compras"]} & {c["id"] for c in adm.get("/api/compras").get_json()}),
      "el baúl y el libro no se cruzan")
check(server.app.test_client().get("/api/anulados").status_code == 401, "el baúl pide sesión")
# Auditoría (alta y anulación) y TXID verificable
au = adm.get("/api/auditoria").get_json()
check(any(a["accion"] == "alta" and a["entidad"] == "traslado" and a["despues"]["sats"] == 3000000 for a in au), "la auditoría guarda el alta del traslado")
check(any(a["accion"] == "anulacion" and a["entidad"] == "traslado" and a["antes"]["id"] == T1 for a in au), "la auditoría guarda la anulación del traslado")
adm.post("/api/traslados", json={"fecha": "2017-02-01", "sats": 100, "txid": TXT})  # vuelve a existir un traslado con ese TXID
_get_antes = server._get_json
def _sin_red(url, timeout=8):
    raise OSError("sin red en pruebas")
server._get_json = _sin_red
check(adm.get(f"/api/tx/{TXT}").status_code == 503, "el TXID de un traslado se puede verificar (no da 404)")
check(adm.get(f"/api/tx/{'6' * 64}").status_code == 404, "un TXID que no está en compras ni traslados sigue dando 404")
server._get_json = _get_antes
for x in adm.get("/api/traslados").get_json():
    adm.delete(f"/api/traslados/{x['id']}")
adm.delete(f"/api/compras/{TB}")

# --- Avisos push: suscripciones, categorías, horario, recordatorio, TXID confirmado, respaldo y service worker
import base64 as _b64
import random as _rnd
import types as _types
import push, ritmo, avisos
from datetime import datetime as _dtm, timedelta as _td

enviados = []
class _Muerto(Exception):
    response = _types.SimpleNamespace(status_code=410)
def _enviar_falso(sub, payload):
    if "muerto" in sub["endpoint"]:
        raise _Muerto()
    enviados.append((sub["endpoint"], json.loads(payload)))
push._enviar_uno = _enviar_falso
push.SINCRONO = True
_de_dia = lambda: _dtm(2026, 11, 6, 12, 0, tzinfo=ritmo.ZONA)      # viernes, a mediodía
_de_noche = lambda: _dtm(2026, 11, 6, 23, 0, tzinfo=ritmo.ZONA)
_manana = lambda: _dtm(2026, 11, 7, 8, 30, tzinfo=ritmo.ZONA)
push.ahora = _de_dia

EP_LUZ = "https://fcm.googleapis.com/fcm/send/luz-telefono"
EP_ANA = "https://web.push.apple.com/ana-iphone"
EP_ADM = "https://updates.push.services.mozilla.com/wpush/v2/admin-pc"
def _sus(ep):
    return {"suscripcion": {"endpoint": ep, "keys": {"p256dh": "B" + "x" * 86, "auth": "a" * 22}}}
def _a_quien():
    return sorted(e for e, _ in enviados)

# Sin sesión no hay clave ni suscripción
anon = server.app.test_client(); anon.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
check(anon.get("/api/push/clave").status_code == 401 and anon.post("/api/push/suscribir", json=_sus(EP_LUZ)).status_code == 401, "los avisos exigen sesión")
# La clave pública VAPID: punto sin comprimir de 65 bytes en base64url
clave_v = adm.get("/api/push/clave").get_json()["clave"]
_raw = _b64.urlsafe_b64decode(clave_v + "=" * (-len(clave_v) % 4))
check(len(_raw) == 65 and _raw[0] == 4, "clave pública VAPID de 65 bytes")
check(os.path.exists(push.ruta_clave()) and oct(os.stat(push.ruta_clave()).st_mode & 0o777) == "0o600", "la clave privada queda en la carpeta de datos, solo para la app")

# Validación del endpoint (el servidor le habla a esa dirección: solo servicios de push conocidos)
luz = cliente("Luz", "clave-de-luz-2026")
ana = cliente("Ana", "otra-clave-larga-1")
for malo in ("https://evil.example/x", "http://fcm.googleapis.com/x", "https://127.0.0.1/x", "https://fcm.googleapis.com.evil.com/x",
             "https://usuario@fcm.googleapis.com/x", "https://fcm.googleapis.com:8443/x", "ftp://fcm.googleapis.com/x", "https://" + "a" * 700):
    check(luz.post("/api/push/suscribir", json=_sus(malo)).status_code == 400, f"endpoint rechazado: {malo[:40]}")
check(luz.post("/api/push/suscribir", json={"suscripcion": {"endpoint": EP_LUZ}}).status_code == 400, "sin claves, 400")
check(luz.post("/api/push/suscribir", json={"suscripcion": {"endpoint": EP_LUZ, "keys": {"p256dh": "no valido!", "auth": "a" * 22}}}).status_code == 400, "claves mal formadas, 400")
check(luz.post("/api/push/suscribir", json=[1]).status_code == 400, "cuerpo que no es objeto, 400")

# Un lector sí puede suscribirse (su dispositivo, sus avisos) y ve solo sus categorías
r = luz.post("/api/push/suscribir", json=_sus(EP_LUZ))
check(r.status_code == 200 and r.get_json()["suscrito"] is True, f"un lector se suscribe {r.data}")
cats = r.get_json()["categorias"]
check([(c["id"], c["activo"]) for c in cats] == [("movimiento", True), ("hito", False), ("diario", False)], f"categorías del lector y sus valores por defecto {cats}")
check(all(c["nombre"] and c["ayuda"] for c in cats), "cada categoría trae nombre y ayuda")
r = adm.post("/api/push/suscribir", json=_sus(EP_ADM))
check([(c["id"], c["activo"]) for c in r.get_json()["categorias"]] == [("recordatorio", True), ("txid", True), ("respaldo", True), ("resguardo", False), ("caida", True), ("piedrita", True), ("diario", False), ("wallet", False)], "categorías del admin")
check(luz.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 100}).status_code == 403, "suscribirse no da permiso de escribir")

# Estado por dispositivo: solo el dueño ve el suyo
check(luz.post("/api/push/estado", json={"endpoint": EP_LUZ}).get_json()["suscrito"] is True, "estado: suscrito")
check(luz.post("/api/push/estado", json={"endpoint": "https://fcm.googleapis.com/otro"}).get_json() == {"suscrito": False, "categorias": []}, "estado: otro dispositivo no")
check(ana.post("/api/push/estado", json={"endpoint": EP_LUZ}).get_json()["suscrito"] is False, "estado: el dispositivo de otra cuenta no se ve")

# Preferencias
check(luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "prefs": {"recordatorio": True}}).status_code == 400, "un lector no elige categorías de admin")
check(luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "prefs": {"movimiento": "si"}}).status_code == 400, "preferencia que no es booleana, 400")
check(luz.put("/api/push/prefs", json={"endpoint": "https://fcm.googleapis.com/otro", "prefs": {"movimiento": False}}).status_code == 404, "prefs de un dispositivo sin avisos, 404")
check(ana.put("/api/push/prefs", json={"endpoint": EP_LUZ, "prefs": {"movimiento": False}}).status_code == 404, "nadie cambia las prefs de otra cuenta")

# Movimiento nuevo: avisa a los lectores, no al admin, y solo al crear
enviados.clear()
r = adm.post("/api/compras", json={"fecha": today, "monto": 10, "sats": 25000})
CN = r.get_json()["id"]
check(_a_quien() == [EP_LUZ] and enviados[0][1]["cuerpo"] == f"Daf3r anotó una compra de 25,000 sats. {server.frase_paisaje(CN)}" and enviados[0][1]["etiqueta"] == f"mov-{CN}",
      f"una compra avisa al lector {enviados}")
check(enviados[0][1]["url"] == "/" and enviados[0][1]["titulo"] == "Libro DCA", "el aviso lleva título y a dónde abrir")
# (Campamento 69) En la bandeja queda el mismo aviso, sin el nombre de quien anotó, y solo para quien lo recibe
_b69a = luz.get("/api/avisos").get_json()["avisos"]
check(_b69a and _b69a[0]["categoria"] == "movimiento" and _b69a[0]["texto"] == f"Se anotó una compra de 25,000 sats. {server.frase_paisaje(CN)}" and not any("Daf3r" in a["texto"] for a in _b69a),
      f"la bandeja del lector guarda el aviso sin decir quién anotó {_b69a[:1]}")
check(not any(a["categoria"] == "movimiento" and "25,000" in a["texto"] for a in adm.get("/api/avisos").get_json()["avisos"]), "y la del admin (a quien no se le avisa de lo suyo) no lo tiene")
check({server.frase_paisaje(i) for i in range(10)} == set(server.FRASES_PAISAJE) and server.frase_paisaje(7) == server.frase_paisaje(7 + len(server.FRASES_PAISAJE))
      and not any(w in f.lower() for f in server.FRASES_PAISAJE for w in ("compra ", "compre", "ahora")), "la voz del libro rota por id, es la misma por compra y no recomienda")
check("Los osos de la cumbre dan un saltito." in server.FRASES_PAISAJE and {server.frase_paisaje(i) for i in range(len(server.FRASES_PAISAJE))} == set(server.FRASES_PAISAJE),
      "la voz del libro también cuenta a los osos de la cumbre (campamento 25), y todas las frases salen")
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 10, "sats": 25000, "extra": True, "nota": "caída"})
check(enviados and "compra extra de 25,000 sats" in enviados[0][1]["cuerpo"] and "caída" not in enviados[0][1]["cuerpo"], "una compra extra lo dice y no cuenta la nota")
enviados.clear()
VN = adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 700, "tipo": "venta"}).get_json()["id"]
check(enviados and enviados[0][1]["cuerpo"] == "Daf3r anotó una venta o gasto de 700 sats", f"una venta o gasto avisa {enviados}")
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 300, "tipo": "venta", "nota": "Comisión de retiro"})
check(not enviados, "la comisión de un traslado no es una novedad para la familia")
enviados.clear()
adm.put(f"/api/compras/{CN}", json={"fecha": today, "monto": 11, "sats": 26000})
adm.delete(f"/api/compras/{VN}")
adm.post("/api/import", data="fecha,monto_usd,sats\n2016-05-05,5,50000\n", headers={"Content-Type": "text/csv"})
check(not enviados, "editar, anular o importar no avisa")
check(not any(e == EP_ADM for e, _ in enviados), "el admin no recibe avisos de lo que anota él")

# Categorías apagadas no reciben; «hito» está apagada por defecto y se enciende por dispositivo
r = luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "prefs": {"movimiento": False}})
check(r.status_code == 200 and [c["activo"] for c in r.get_json()["categorias"]] == [False, False, False], "se apaga una categoría")
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 10, "sats": 1000})
check(not enviados, "con «movimiento» apagado no llega nada")
luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "prefs": {"movimiento": True, "hito": True}})
_saldo = sum(r_["sats"] if r_["tipo"] == "compra" else -r_["sats"] for r_ in adm.get("/api/compras").get_json())
_sig = next(m for m in ritmo.etapas_hasta(10**12) if m > _saldo)
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 10, "sats": _sig - _saldo})
_txt = [p["cuerpo"] for e, p in enviados]
check(any(("LLEGÓ A" in t and "STOP" in t) and ritmo.nombre_hito(_sig) in t for t in _txt), f"cruzar una etapa avisa a quien lo encendió {_txt}")
# Campamento 21: una compra que cruza varias etapas manda UN telegrama, con la destacada (una principal o un campamento antes que una intermedia)
_pr = next(m for m in ritmo.etapas_hasta(10**12) if m > _sig and ritmo.rango_etapa(m) != "intermedia")
_desp = ritmo.etapa_siguiente(_pr)
_cel = ritmo.etapa_celebrada(_sig, _desp)
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 10, "sats": _desp - _sig})
_tel = [p["cuerpo"] for e, p in enviados if "STOP" in p["cuerpo"]]
check(len(ritmo.etapas_cruzadas(_sig, _desp)) >= 2 and ritmo.rango_etapa(_cel) != "intermedia" and _tel == [f"LLEGÓ A {ritmo.nombre_hito(_cel)} STOP SIGUE EL SENDERO STOP"],
      f"cruzar varias etapas: un solo telegrama con la destacada ({_tel}, {_cel})")

# Horario: de noche se guarda y sale por la mañana (varios de una categoría, en uno solo)
push.ahora = _de_noche
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 111})
luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "prefs": {"hito": False}})
_pend = sqlite3.connect(dbp).execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0]
check(not enviados and _pend >= 1, f"de noche no suena: queda pendiente ({_pend})")
push.ahora = _manana
cx = server.connect(); n_env = push.vaciar_pendientes(cx); cx.close()
check(n_env >= 1 and _a_quien() and set(_a_quien()) == {EP_LUZ}, "por la mañana salen los pendientes")
check(sqlite3.connect(dbp).execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 0, "los pendientes se vacían")
push.ahora = _de_noche
enviados.clear()
for _ in range(3):
    adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 112})
push.ahora = _manana
cx = server.connect(); push.vaciar_pendientes(cx); cx.close()
check(len(enviados) == 1 and enviados[0][1]["cuerpo"] == "Tienes 3 avisos nuevos del libro.", f"varios de la noche salen juntos {enviados}")
push.ahora = _de_dia

# Un dispositivo que ya no existe (410) se borra solo
EP_MUERTO = "https://fcm.googleapis.com/fcm/send/muerto-1"
luz.post("/api/push/suscribir", json=_sus(EP_MUERTO))
enviados.clear()
adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 113})
check(sqlite3.connect(dbp).execute("SELECT COUNT(*) FROM suscripciones WHERE endpoint = ?", (EP_MUERTO,)).fetchone()[0] == 0, "el 410 borra la suscripción")
check(EP_LUZ in _a_quien(), "y un dispositivo roto no frena a los demás")

# Cambiar de cuenta en el mismo dispositivo, límite por persona y baja
r = ana.post("/api/push/suscribir", json=_sus(EP_LUZ))
check(r.status_code == 200 and luz.post("/api/push/estado", json={"endpoint": EP_LUZ}).get_json()["suscrito"] is False, "el dispositivo pasa a la otra cuenta")
push.MAX_POR_USUARIO = 2
ana.post("/api/push/suscribir", json=_sus("https://fcm.googleapis.com/fcm/send/ana-2"))
check(ana.post("/api/push/suscribir", json=_sus("https://fcm.googleapis.com/fcm/send/ana-3")).status_code == 400, "límite de dispositivos por persona")
push.MAX_POR_USUARIO = 10
check(luz.post("/api/push/baja", json={"endpoint": EP_LUZ}).status_code == 204 and ana.post("/api/push/estado", json={"endpoint": EP_LUZ}).get_json()["suscrito"] is True,
      "nadie da de baja el dispositivo de otra cuenta")
check(ana.post("/api/push/baja", json={"endpoint": EP_LUZ}).status_code == 204 and ana.post("/api/push/estado", json={"endpoint": EP_LUZ}).get_json()["suscrito"] is False, "baja propia")
# Una cuenta desactivada deja de recibir
luz.post("/api/push/suscribir", json=_sus(EP_LUZ))
cx = server.connect(); cx.execute("UPDATE usuarios SET activo = 0 WHERE nombre = 'Luz'"); cx.commit()
check(EP_LUZ not in [d["endpoint"] for d in push.destinatarios(cx, "movimiento")], "una cuenta desactivada no recibe avisos")
cx.execute("UPDATE usuarios SET activo = 1 WHERE nombre = 'Luz'"); cx.commit(); cx.close()

# Recordatorio: reglas puras (semana a semana, quincena, ya compraste, <3 compras)
def _f(hoy_, dias):
    return [(hoy_ - _td(days=d)).isoformat() for d in dias]
vie = ritmo.hoy_sv(_dtm(2026, 11, 6, 12, tzinfo=ritmo.ZONA))        # viernes
semanal = _f(vie, [7 * k + 11 for k in range(8)])                    # compras cada semana, la última el lunes de la semana pasada
check(ritmo.recordatorio(semanal, vie)["estado"] == "toca" and ritmo.recordatorio(semanal, vie)["dias_restantes"] == 2, "viernes sin comprar esta semana: recordar")
check(ritmo.recordatorio(semanal, vie - _td(days=1)) is None, "jueves aún no (faltan 3 días)")
check(ritmo.recordatorio(semanal, vie + _td(days=2))["estado"] == "ultimo", "domingo: último día")
check(ritmo.recordatorio(semanal + [vie.isoformat()], vie) is None and ritmo.recordatorio(semanal + [(vie - _td(days=4)).isoformat()], vie) is None,
      "si ya compraste esta semana (aunque sea días antes) no se avisa")
check(ritmo.recordatorio(semanal, vie + _td(days=3)) is None and ritmo.toca_comprar(semanal, vie + _td(days=3))["estado"] == "perdida", "pasada la semana ya no se recuerda (sin reproche)")
check(ritmo.recordatorio(semanal[:2], vie) is None, "con menos de 3 compras no hay recordatorio")
quincenal = _f(vie, [14 * k + 11 for k in range(8)])                 # cada 14 días, la última hace 11 días
check(ritmo.toca_comprar(quincenal, vie)["paso"] == 2 and ritmo.recordatorio(quincenal, vie) is None, "quincenal con semana de margen: aún no")
check(ritmo.recordatorio(quincenal, vie + _td(days=7))["estado"] == "toca", "quincenal: en la semana límite sí")
check("Te quedan 2 días" in ritmo.texto_recordatorio(ritmo.recordatorio(semanal, vie)) and "racha de 8 semanas" in ritmo.texto_recordatorio(ritmo.recordatorio(semanal, vie)), "texto del recordatorio")
check("Mañana domingo" in ritmo.texto_recordatorio(ritmo.recordatorio(semanal, vie + _td(days=1))) and "Hoy vence" in ritmo.texto_recordatorio(ritmo.recordatorio(semanal, vie + _td(days=2))), "textos del sábado y el domingo")

# Paridad con lib.js (las mismas reglas en el navegador y en el servidor)
import shutil as _sh
if _sh.which("node"):
    _r = _rnd.Random(7)
    casos_toca = []
    for _ in range(80):
        base = date(2026, 3, 1) + _td(days=_r.randrange(0, 200))
        paso_d = _r.choice([3, 5, 7, 7, 9, 14, 14, 21])
        fechas_ = sorted({(base + _td(days=paso_d * k + _r.randrange(0, 3))).isoformat() for k in range(_r.randrange(0, 14))})
        hoy_ = base + _td(days=_r.randrange(0, 120))
        casos_toca.append({"fechas": fechas_, "hoy": hoy_.isoformat()})
    for _ in range(60):  # compradores con la última compra en la semana anterior (o la anterior a esa): «toca», «aldia», «perdida»
        hoy_ = date(2026, 6, 1) + _td(days=_r.randrange(0, 200))
        lunes_pasado = hoy_ - _td(days=hoy_.weekday() + 7)
        paso_d = _r.choice([7, 7, 14])
        fechas_ = sorted({(lunes_pasado - _td(days=paso_d * k - _r.randrange(0, 3 if k else 1))).isoformat() for k in range(_r.randrange(2, 10))})
        casos_toca.append({"fechas": fechas_, "hoy": hoy_.isoformat()})
    casos_etapas = [[a, a + _r.choice([1, 500, 90000, 260000, 3000000, 90000000])] for a in (_r.randrange(0, 4 * 10**8) for _ in range(60))] + [[0, 100000], [99999, 100000], [5, 4]]
    # Campamento 21: subidas que cruzan varias etapas de rangos distintos (la destacada no siempre es la más alta) y bordes exactos.
    casos_etapas += [[2_400_000, 3_100_000], [90_000, 260_000], [740_000, 1_300_000], [9_900_000, 12_600_000], [1_249_999, 1_250_000], [1_250_000, 1_250_001],
                     [4_400_000, 5_600_000], [99_000_000, 130_000_000], [700_000, 760_000], [0, 1]]
    casos_const = [{"antes": [a], "despues": [a, b]} for a, b in
                   [("2024-02-29", "2025-02-27"), ("2024-02-29", "2025-02-28"), ("2025-08-31", "2026-02-28")]]
    for _ in range(60):
        n = _r.randrange(0, 60)
        ff = sorted({(date(2025, 1, 1) + _td(days=_r.randrange(0, 700))).isoformat() for _ in range(n)})
        nueva = (date(2025, 1, 1) + _td(days=_r.randrange(0, 760))).isoformat()
        casos_const.append({"antes": ff, "despues": sorted([*ff, nueva]) if _r.random() < 0.8 else [*ff, nueva]})
    casos_const += [{"antes": [f"2026-01-{d:02d}" for d in range(1, 10)], "despues": [f"2026-01-{d:02d}" for d in range(1, 11)]}]
    nombres = [100000, 250000, 500000, 750000, 1000000, 1250000, 1750000, 2250000, 2500000, 5000000, 10000000, 12500000, 17500000, 22500000, 100000000, 125000000, 225000000,
               250000000, 1000000000000, *ritmo.etapas_hasta(10**11)]
    casos_caida = []
    for _ in range(120):
        hoy_ = date(2026, 1, 1) + _td(days=_r.randrange(0, 300))
        base_ = _r.uniform(20000, 100000)
        hist_ = [[(hoy_ - _td(days=d)).isoformat(), round(base_ * _r.uniform(0.7, 1.15), 2)] for d in range(_r.randrange(0, 45)) if _r.random() < 0.9]
        casos_caida.append({"historico": hist_, "vivo": round(base_ * _r.uniform(0.6, 1.1), 2), "hoy": hoy_.isoformat()})
    casos_caida += [{"historico": [["2026-03-%02d" % d, 100000] for d in range(1, 9)], "vivo": 85000, "hoy": "2026-03-10"},   # exactamente 15 %
                    {"historico": [["2026-03-%02d" % d, 100000] for d in range(1, 9)], "vivo": 85001, "hoy": "2026-03-10"},
                    {"historico": [["2026-03-%02d" % d, 100000] for d in range(1, 4)], "vivo": 50000, "hoy": "2026-03-10"}]   # muy poco histórico
    casos_repo = []
    for _ in range(80):
        movs_ = []
        for i in range(_r.randrange(0, 30)):
            precio_ = _r.uniform(20000, 100000)
            monto_ = round(_r.uniform(4, 220), 2)
            movs_.append({"fecha": (date(2025, 6, 1) + _td(days=i * _r.randrange(1, 9))).isoformat(), "monto": monto_, "sats": max(1, round(monto_ / precio_ * 1e8)),
                          "tipo": "venta" if _r.random() < 0.15 else "compra", "extra": _r.random() < 0.2})
        casos_repo.append({"movs": movs_, "vivo": round(_r.uniform(40000, 100000), 2), "hoy": "2026-11-01"})
    # El Diario del domingo (campamento 19): de qué fue la semana (etapa · una · varias · tranquila) y su titular sin cifras.
    casos_diario = []
    for _ in range(220):
        hoy_ = date(2026, 1, 4) + _td(days=_r.randrange(0, 330))
        movs_ = []
        for i in range(_r.randrange(0, 16)):
            movs_.append({"id": i + 1, "fecha": (hoy_ - _td(days=_r.randrange(0, 45))).isoformat(), "tipo": "venta" if _r.random() < 0.15 else "compra",
                          "sats": _r.choice([700, 30000, 60000, 150000, 240000, 900000, 2400000, 7000000])})
        casos_diario.append({"movs": movs_, "hoy": hoy_.isoformat()})
    for salida in (5_000, 20_000, 60_000):
        casos_diario.append({"hoy": "2026-11-15", "movs": [
            {"id": 1, "fecha": "2026-10-01", "tipo": "compra", "sats": 60_000},
            {"id": 2, "fecha": "2026-11-11", "tipo": "compra", "sats": 20_000},
            {"id": 3, "fecha": "2026-11-12", "tipo": "venta", "sats": salida}]})
    # Campamento 21: una compra de 60k sobre 1.2M cruza 1.25M (una etapa intermedia) a 5 días: es «etapa» (con la escalera de antes era «una»)
    casos_diario.append({"movs": [{"id": 1, "fecha": "2026-10-01", "tipo": "compra", "sats": 1_200_000}, {"id": 2, "fecha": "2026-11-10", "tipo": "compra", "sats": 60_000}], "hoy": "2026-11-15"})
    casos_diario += [{"movs": [], "hoy": "2026-11-15"}, {"movs": [{"id": 1, "fecha": "2026-11-10", "tipo": "venta", "sats": 5}], "hoy": "2026-11-15"},
                     {"movs": [{"id": 1, "fecha": "2026-11-01", "tipo": "compra", "sats": 99000}, {"id": 2, "fecha": "2026-11-08", "tipo": "compra", "sats": 1000}], "hoy": "2026-11-15"},  # cruzó 100k hace 7 días
                     {"movs": [{"id": 1, "fecha": "2026-11-01", "tipo": "compra", "sats": 99000}, {"id": 2, "fecha": "2026-11-01", "tipo": "compra", "sats": 1000}], "hoy": "2026-11-15"},  # hace 14 días: ya no es etapa ni compra de la semana
                     {"movs": [{"id": 1, "fecha": "2026-10-01", "tipo": "compra", "sats": 5000}, {"id": 2, "fecha": "2026-11-08", "tipo": "compra", "sats": 1000}], "hoy": "2026-11-15"},   # hace 7 días exactos: fuera
                     {"movs": [{"id": 1, "fecha": "2026-10-01", "tipo": "compra", "sats": 5000}, {"id": 2, "fecha": "2026-11-09", "tipo": "compra", "sats": 1000}], "hoy": "2026-11-15"}]
    entrada = {"toca": casos_toca, "etapas": casos_etapas, "constancia": casos_const, "nombres": nombres, "caida": casos_caida, "reposicion": casos_repo, "diario": casos_diario, "escalera": 10**12}
    p_ = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "paridad_ritmo.mjs")], input=json.dumps(entrada), capture_output=True, text=True)
    check(p_.returncode == 0, f"node calcula la paridad: {p_.stderr[:200]}")
    js = json.loads(p_.stdout)
    mal = []
    for caso, esperado in zip(casos_toca, js["toca"], strict=True):
        t = ritmo.toca_comprar(caso["fechas"], date.fromisoformat(caso["hoy"]))
        mio = {"estado": t["estado"], "racha": t["racha"], "paso": t["paso"]} if t else None
        if mio != esperado:
            mal.append((caso, mio, esperado))
    check(not mal, f"«te toca comprar» igual que lib.js ({len(mal)} casos distintos de {len(casos_toca)}): {mal[:1]}")
    check([ritmo.etapas_cruzadas(a, b) for a, b in casos_etapas] == js["etapas"], "etapas cruzadas igual que lib.js")
    check([[m, ritmo.rango_etapa(m)] for m in ritmo.etapas_hasta(10**12)] == js["escalera"], "la escalera de etapas y el rango de cada una igual que lib.js")
    check([ritmo.etapa_celebrada(a, b) for a, b in casos_etapas] == js["celebrada"], "la etapa que se celebra al cruzar varias igual que lib.js")
    check(ritmo.etapa_celebrada(2_400_000, 3_100_000) == 2_500_000 and ritmo.etapa_celebrada(740_000, 1_300_000) == 1_000_000, "al cruzar varias se celebra la de más rango")
    check(ritmo.etapas_hasta(10**7) == [100_000, 250_000, 500_000, 750_000, 1_000_000, 1_250_000, 1_500_000, 1_750_000, 2_000_000, 2_250_000, 2_500_000,
                                         3_000_000, 3_500_000, 4_000_000, 4_500_000, 5_000_000, 6_000_000, 7_000_000, 8_000_000, 9_000_000, 10_000_000],
          "la escalera cercana: cada 250k hasta 2.5M, cada 500k hasta 5M, cada 1M hasta 10M")
    check([[list(x) for x in ritmo.constancia_cruzada(c["antes"], c["despues"])] for c in casos_const] == js["constancia"], "constancia cruzada igual que lib.js")
    check([ritmo.nombre_hito(m).replace(" sats", "") for m in nombres] == js["nombres"], "nombre del hito igual que lib.js")
    check(sum(1 for x in js["toca"] if x and x["estado"] in ("toca", "ultimo")) > 5, "la paridad prueba casos de «toca» de verdad")
    mal_c = []
    for caso, esperado in zip(casos_caida, js["caida"], strict=True):
        mio = ritmo.caida_grande([(f, c_) for f, c_ in caso["historico"]], caso["vivo"], date.fromisoformat(caso["hoy"]))
        if (mio is None) != (esperado is None) or (mio and (abs(mio["caida"] - esperado["caida"]) > 1e-9 or abs(mio["max"] - esperado["max"]) > 1e-6)):
            mal_c.append((caso, mio, esperado))
    check(not mal_c, f"gran caída igual que lib.js ({len(mal_c)} distintos de {len(casos_caida)}): {mal_c[:1]}")
    check(sum(1 for x in js["caida"] if x) > 10 and sum(1 for x in js["caida"] if not x) > 10, "la paridad de la gran caída prueba casos con y sin caída")
    mal_r = []
    for caso, esperado in zip(casos_repo, js["reposicion"], strict=True):
        movs_p = [(m["fecha"], i + 1, m["tipo"], m["monto"], m["sats"], 1 if m["extra"] and m["tipo"] == "compra" else 0) for i, m in enumerate(caso["movs"])]
        # lib.js lee `extra` tal cual venga; el servidor guarda extra=0 en las ventas, así que el caso lo normaliza igual
        r_ = ritmo.reposicion(movs_p, caso["vivo"])
        inv_, sats_ = ritmo.invertido_y_sats(movs_p)
        ok_r = ritmo.monto_habitual(movs_p) == esperado["habitual"] and abs(inv_ - esperado["inv"]) < 1e-6 and sats_ == esperado["sats"]
        ok_r = ok_r and ((r_ is None) == (esperado["r"] is None)) and (r_ is None or all(abs(r_[k] - esperado["r"][k]) < 1e-6 for k in ("monto", "antes", "despues")))
        if not ok_r:
            mal_r.append((caso, r_, esperado))
    check(not mal_r, f"monto habitual y reposición igual que lib.js ({len(mal_r)} distintos de {len(casos_repo)}): {mal_r[:1]}")
    check(sum(1 for x in js["reposicion"] if x["r"]) > 20, "la paridad de la reposición prueba casos con resultado")
    mal_d = []
    for caso, esperado in zip(casos_diario, js["diario"], strict=True):
        clase_ = ritmo.clase_diario([(m["fecha"], m["id"], m["tipo"], m["sats"]) for m in caso["movs"]], date.fromisoformat(caso["hoy"]))
        mio = {"clase": clase_, "aviso": ritmo.AVISO_DIARIO[clase_]} if clase_ else None
        if mio != esperado:
            mal_d.append((caso, mio, esperado))
    check(not mal_d, f"el titular del Diario igual que lib.js ({len(mal_d)} distintos de {len(casos_diario)}): {mal_d[:1]}")
    check({x["clase"] for x in js["diario"] if x} == {"etapa", "una", "varias", "movimientos", "tranquila"} and js["diario"][-6] is None and js["diario"][-5] is None,
          "la paridad del Diario prueba las cinco clases y la semana sin Diario")
    check([x["clase"] for x in js["diario"][-4:]] == ["etapa", "tranquila", "tranquila", "una"], f"el Diario mira 14 días para la etapa y 7 para las compras {js['diario'][-4:]}")
    check(js["diario"][-7] == {"clase": "etapa", "aviso": "Llegamos a una nueva etapa"} and ritmo.clase_diario([(m["fecha"], m["id"], m["tipo"], m["sats"]) for m in casos_diario[-7]["movs"]], date(2026, 11, 15)) == "etapa",
          f"el Diario cuenta una etapa intermedia reciente como etapa (campamento 21) {js['diario'][-7]}")
else:
    print("(sin node: se omite la paridad con lib.js)")

# El servicio de recordatorios: una vez al día, desde las 9:00, solo si toca
cx = server.connect()
_ori = ritmo.recordatorio
ritmo.recordatorio = lambda f, h: {"estado": "toca", "racha": 8, "paso": 1, "dias_restantes": 2}
push.ahora = lambda: _dtm(2026, 11, 6, 8, 30, tzinfo=ritmo.ZONA)
enviados.clear()
check(avisos._recordatorio(cx) is False and not enviados, "antes de las 9:00 no se avisa")
push.ahora = lambda: _dtm(2026, 11, 6, 9, 5, tzinfo=ritmo.ZONA)
check(avisos._recordatorio(cx) is True and _a_quien() == [EP_ADM] and enviados[0][1]["etiqueta"] == "recordatorio"
      and "Te quedan 2 días" in enviados[0][1]["cuerpo"], f"el recordatorio llega al admin y a nadie más {enviados}")
check(avisos._recordatorio(cx) is False and len(enviados) == 1, "una vez al día")
push.ahora = lambda: _dtm(2026, 11, 7, 9, 5, tzinfo=ritmo.ZONA)
check(avisos._recordatorio(cx) is True and len(enviados) == 2, "al día siguiente vuelve a avisar")
ritmo.recordatorio = lambda f, h: None
push.ahora = lambda: _dtm(2026, 11, 8, 9, 5, tzinfo=ritmo.ZONA)
check(avisos._recordatorio(cx) is False and len(enviados) == 2, "si ya compraste (o no toca) no avisa")
# Una compra extra no cubre la semana: el recordatorio no la cuenta como «ya compraste»
_vistas: list[list[str]] = []
ritmo.recordatorio = lambda f, h: (_vistas.append(list(f)), {"estado": "toca", "racha": 8, "paso": 1, "dias_restantes": 2})[1]
_id_extra = server.insertar(cx, ("2099-01-01", 20.0, 50000.0, 40000), None, "compra", None, 1)
_id_normal = server.insertar(cx, ("2099-01-02", 20.0, 50000.0, 40000), None, "compra", None, 0)
cx.commit()
push.ahora = lambda: _dtm(2026, 12, 30, 9, 5, tzinfo=ritmo.ZONA)
avisos._recordatorio(cx)
check(_vistas and "2099-01-02" in _vistas[-1] and "2099-01-01" not in _vistas[-1], f"el recordatorio ignora las compras extra {_vistas[-1:] and _vistas[-1][-3:]}")
cx.execute("DELETE FROM compras WHERE id IN (?, ?)", (_id_extra, _id_normal))
cx.commit()
ritmo.recordatorio = _ori

# --- Horario propio de cada dispositivo (idea 103): desde, hasta y hora del recordatorio
_HDEF = {"desde": 8, "hasta": 21, "recordatorio": 9}
r = adm.post("/api/push/estado", json={"endpoint": EP_ADM}).get_json()
check(r["horario"] == _HDEF and r["horario_defecto"] == _HDEF, f"el horario por defecto es el de siempre {r}")
check(luz.post("/api/push/estado", json={"endpoint": "https://fcm.googleapis.com/otro"}).get_json() == {"suscrito": False, "categorias": []}, "sin suscribir no hay horario")
r = adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": {"desde": 6, "hasta": 23, "recordatorio": 7}})
check(r.status_code == 200 and r.get_json()["horario"] == {"desde": 6, "hasta": 23, "recordatorio": 7}, f"se guarda el horario del dispositivo {r.data}")
check([c["id"] for c in r.get_json()["categorias"]] == ["recordatorio", "txid", "respaldo", "resguardo", "caida", "piedrita", "diario", "wallet"], "guardar el horario no cambia las categorías")
r = adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"caida": False}})
check(r.get_json()["horario"] == {"desde": 6, "hasta": 23, "recordatorio": 7}, "elegir categorías no borra el horario")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"caida": True}})
check(adm.post("/api/push/estado", json={"endpoint": EP_ADM}).get_json()["horario"]["desde"] == 6, "el horario se recuerda")
# Validación: ventana de al menos 2 horas, horas de 0 a 24, recordatorio dentro de la ventana, enteros
for malo in ({"desde": 10, "hasta": 11, "recordatorio": 10}, {"desde": 10, "hasta": 10}, {"desde": 12, "hasta": 8}, {"desde": -1, "hasta": 20, "recordatorio": 9},
             {"desde": 8, "hasta": 25}, {"desde": 23, "hasta": 24}, {"desde": 8, "hasta": 21, "recordatorio": 21}, {"desde": 8, "hasta": 21, "recordatorio": 7},
             {"desde": "ocho", "hasta": 21}, {"desde": True, "hasta": 21}, {"desde": None, "hasta": None}, [8, 21], "8-21"):
    check(adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": malo}).status_code == 400, f"horario inválido rechazado: {malo}")
check(adm.post("/api/push/estado", json={"endpoint": EP_ADM}).get_json()["horario"] == {"desde": 6, "hasta": 23, "recordatorio": 7}, "un horario inválido no cambia el guardado")
check(adm.put("/api/push/prefs", json={"endpoint": "https://fcm.googleapis.com/otro", "horario": _HDEF}).status_code == 404, "horario de un dispositivo sin avisos, 404")
check(ana.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": _HDEF}).status_code == 404, "nadie cambia el horario de otra cuenta")
check(adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": {"desde": 7, "hasta": 22}}).get_json()["horario"] == {"desde": 7, "hasta": 22, "recordatorio": 9},
      "sin recordatorio se toma el de siempre ajustado a la ventana")
check(adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": {"desde": 11, "hasta": 22}}).get_json()["horario"]["recordatorio"] == 11,
      "y si el de siempre queda antes de la ventana, empieza con ella")
# Sin horario guardado (o con el JSON roto) vale el de siempre
check(push.horario_de(None) == _HDEF and push.horario_de("no es json") == _HDEF and push.horario_de('{"horario": {"desde": 20, "hasta": 3}}') == _HDEF
      and push.horario_de('{"horario": 7}') == _HDEF, "un horario ausente o dañado vuelve al de siempre")

# El recordatorio sale a la hora de cada dispositivo: uno que lo quiere a las 7:00 no espera al de las 9:00
EP_ADM2 = "https://updates.push.services.mozilla.com/wpush/v2/admin-telefono"
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": {"desde": 6, "hasta": 23, "recordatorio": 7}})
check(adm.post("/api/push/suscribir", json=_sus(EP_ADM2)).status_code == 200, "el admin suma un segundo dispositivo")
check(adm.post("/api/push/estado", json={"endpoint": EP_ADM2}).get_json()["horario"] == _HDEF, "el dispositivo nuevo arranca con el horario de siempre")
cxh = server.connect()
ritmo.recordatorio = lambda f, h: {"estado": "toca", "racha": 8, "paso": 1, "dias_restantes": 2}
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 9, 6, 30, tzinfo=ritmo.ZONA)
check(avisos._recordatorio(cxh) is False and not enviados, "6:30: ninguno de los dos quiere aún el recordatorio")
push.ahora = lambda: _dtm(2026, 11, 9, 7, 5, tzinfo=ritmo.ZONA)

# 287 y 293. El plan no crea compras y no silencia recordatorios de otra cuenta.
_plan_url = "/api/plan"
_pausa = {"desde": "2026-11-09", "hasta": "2026-11-10"}
_semana = {"semanal": 5000, "extras": 10000, "dia": 1, "pausa": _pausa}
_ajuste = {"revision": "", "plan": _semana}
check("plan" not in adm.get("/api/yo").get_json(), "una cuenta sin plan conserva el contrato")
check(luz.put(_plan_url, json=_ajuste).status_code == 403, "lectura no puede guardar un plan")
for _mal in (None, {}, {**_ajuste, "de": 2}, {**_ajuste, "revision": None}, *(
        {**_ajuste, "plan": {**_semana, **d}} for d in (
            {"semanal": False}, {"semanal": 0}, {"semanal": 1.2}, {"extras": -1}, {"extras": 10**16},
            {"dia": 7}, {"dia": True}, {"usuario": "ana"}, {"pausa": []}, {"pausa": {"desde": "2026-10-25"}},
            {"pausa": {**_pausa, "desde": "2026-02-29"}}, {"pausa": {**_pausa, "hasta": None}},
            {"pausa": {**_pausa, "hasta": "2026-11-08"}}, {"pausa": {**_pausa, "hasta": "20261115"}}))):
    check(adm.put(_plan_url, json=_mal).status_code == 400, "rechaza importes, días, pausas o usuarios no válidos")
def _guardar_plan(cambio):
    _respuesta = adm.put(_plan_url, json=cambio)
    check(_respuesta.status_code == 200, "guardar el plan de esta cuenta")
    return _respuesta.get_json()
_pa = _guardar_plan(_ajuste)
check(_pa["plan"] == _semana and _pa["revision"] and adm.get("/api/yo").get_json()["plan"] == _pa, "solo el titular recupera el plan")
check(all("plan" not in u.get("/api/yo").get_json() for u in (ana, luz)), "el plan es personal")
check(adm.put(_plan_url, json=_ajuste).status_code == 409 and _guardar_plan(_pa) == _pa, "no pisar otro plan ni duplicar el guardado")
check(not avisos._recordatorio(cxh) and not enviados, "en pausa, no envía ni marca el día")
_reanudar = _guardar_plan({**_pa, "plan": {**_semana, "pausa": None}})
check(_reanudar["revision"] != _pa["revision"], "reanudar actualiza la revisión")
_borrado = _guardar_plan({**_reanudar, "plan": None})
check(_borrado["plan"] is None and _borrado["revision"] and adm.get("/api/yo").get_json()["plan"] == _borrado,
      "borrar el presupuesto sin dejar una revisión obsoleta")

check(avisos._recordatorio(cxh) is True and _a_quien() == [EP_ADM], f"7:05: llega al que lo quiere a las 7:00 (aunque el horario de siempre empiece a las 8:00) {_a_quien()}")
check(avisos._recordatorio(cxh) is False and len(enviados) == 1, "7:10: una vez al día por dispositivo")
push.ahora = lambda: _dtm(2026, 11, 9, 9, 5, tzinfo=ritmo.ZONA)
check(avisos._recordatorio(cxh) is True and _a_quien() == sorted([EP_ADM, EP_ADM2]) and len(enviados) == 2, f"9:05: llega al otro, que no lo había recibido {_a_quien()}")
check(avisos._recordatorio(cxh) is False, "9:10: los dos ya lo recibieron hoy")
push.ahora = lambda: _dtm(2026, 11, 10, 23, 30, tzinfo=ritmo.ZONA)
enviados.clear()
check(avisos._recordatorio(cxh) is False and not enviados, "23:30: fuera del horario de los dos no suena")
push.ahora = lambda: _dtm(2026, 11, 10, 9, 5, tzinfo=ritmo.ZONA)
check(avisos._recordatorio(cxh) is True and _a_quien() == sorted([EP_ADM, EP_ADM2]), "al día siguiente vuelve a avisar a los dos")
ritmo.recordatorio = _ori

# --- Campamento 9: aviso de prueba (143), botón en el recordatorio (144) y «retirar a tu wallet» (146)
push.ahora = _de_dia
enviados.clear()
r = adm.post("/api/push/prueba", json={"endpoint": EP_ADM})
check(r.status_code == 200 and r.get_json()["ok"] is True and "enviado" in r.get_json()["mensaje"], f"aviso de prueba enviado {r.data}")
check(len(enviados) == 1 and enviados[0][0] == EP_ADM and enviados[0][1]["etiqueta"] == "prueba" and "acciones" not in enviados[0][1],
      "la prueba llega solo a ese dispositivo y sin botones")
r = adm.post("/api/push/prueba", json={"endpoint": EP_ADM})
check(r.status_code == 429 and r.headers.get("Retry-After") and len(enviados) == 1, "otra prueba enseguida: 429 con Retry-After")
check(adm.post("/api/push/prueba", json={"endpoint": EP_ADM2}).status_code == 200 and len(enviados) == 2, "el límite es por dispositivo")
check(adm.post("/api/push/prueba", json={"endpoint": "https://fcm.googleapis.com/otro"}).status_code == 404, "prueba de un dispositivo sin avisos, 404")
check(ana.post("/api/push/prueba", json={"endpoint": EP_ADM}).status_code == 404, "nadie prueba el dispositivo de otra cuenta")
check(adm.post("/api/push/prueba", json={}).status_code == 404 and adm.post("/api/push/prueba", json=[1]).status_code in (400, 404), "sin endpoint no hay prueba")
check(anon.post("/api/push/prueba", json={"endpoint": EP_ADM}).status_code == 401, "la prueba exige sesión")
check(luz.post("/api/push/prueba", json={"endpoint": EP_LUZ}).status_code == 200, "un lector también prueba sus propios avisos")
# Con el límite vencido, un dispositivo que el servicio ya no reconoce se quita y se explica; un fallo de red también
cxp = server.connect()
cxp.execute("UPDATE meta SET valor = '0' WHERE clave LIKE 'prueba_aviso:%'")
cxp.commit()
EP_MUERTO2 = "https://fcm.googleapis.com/fcm/send/muerto-prueba"
adm.post("/api/push/suscribir", json=_sus(EP_MUERTO2))
r = adm.post("/api/push/prueba", json={"endpoint": EP_MUERTO2}).get_json()
check(r["ok"] is False and "vuelve a activar" in r["mensaje"] and adm.post("/api/push/estado", json={"endpoint": EP_MUERTO2}).get_json()["suscrito"] is False,
      f"410: se dice y el dispositivo se quita {r}")
class _Rechazo(Exception):
    response = _types.SimpleNamespace(status_code=403)
def _rechaza(sub, payload):
    raise _Rechazo()
def _sin_red(sub, payload):
    raise OSError("sin red")
cxp.execute("UPDATE meta SET valor = '0' WHERE clave LIKE 'prueba_aviso:%'")
cxp.commit()
push._enviar_uno = _rechaza
r = adm.post("/api/push/prueba", json={"endpoint": EP_ADM}).get_json()
check(r["ok"] is False and "403" in r["mensaje"] and adm.post("/api/push/estado", json={"endpoint": EP_ADM}).get_json()["suscrito"] is True, f"otro código: se explica y no se borra {r}")
cxp.execute("UPDATE meta SET valor = '0' WHERE clave LIKE 'prueba_aviso:%'")
cxp.commit()
push._enviar_uno = _sin_red
r = adm.post("/api/push/prueba", json={"endpoint": EP_ADM}).get_json()
check(r["ok"] is False and "conexión" in r["mensaje"], f"sin red: mensaje de conexión {r}")
push._enviar_uno = _enviar_falso

# 144: solo el recordatorio lleva el botón «Anotar compra»
enviados.clear()
push.enviar_ahora(cxp, "recordatorio", "Libro DCA", "Te toca", "recordatorio")
check(enviados and all(p.get("acciones") == ["anotar"] for _e, p in enviados), f"el recordatorio trae la acción anotar {enviados}")
enviados.clear()
push.enviar_ahora(cxp, "caida", "Libro DCA", "Caída", "caida")
check(enviados and all("acciones" not in p for _e, p in enviados), "los demás avisos no traen botones")

# 146: el monto de «retirar a tu wallet» es de cada dispositivo, solo del admin y validado
est = adm.post("/api/push/estado", json={"endpoint": EP_ADM}).get_json()
check(est["umbral_wallet"] == 0 and ("wallet", False) in [(c["id"], c["activo"]) for c in est["categorias"]], "la categoría nace apagada y sin monto")
check(luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "umbral_wallet": 1000}).status_code == 403, "un lector no elige ese monto")
for malo in (-1, 1.5, "mucho", None, True, 10**10 + 1, [5]):
    check(adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "umbral_wallet": malo}).status_code == 400, f"monto inválido rechazado: {malo}")
check(adm.put("/api/push/prefs", json={"endpoint": "https://fcm.googleapis.com/otro", "umbral_wallet": 5}).status_code == 404, "monto de un dispositivo sin avisos, 404")
cxw = server.connect()
exch = server.sats_en_exchange(cxw)
check(exch > 0, f"hay sats en el exchange para probar ({exch})")
r = adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "umbral_wallet": exch - 1})
check(r.status_code == 200 and r.get_json()["umbral_wallet"] == exch - 1, "se guarda el monto")
r = adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"caida": False}})
check(r.get_json()["umbral_wallet"] == exch - 1, "elegir categorías no borra el monto")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"caida": True}})
r = adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": {"desde": 6, "hasta": 23, "recordatorio": 7}})
check(r.get_json()["umbral_wallet"] == exch - 1 and r.get_json()["horario"]["desde"] == 6, "guardar el horario no borra el monto ni al revés")
check(adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "umbral_wallet": exch - 1}).get_json()["horario"]["desde"] == 6, "guardar el monto no borra el horario")
# sin la categoría encendida no avisa
enviados.clear()
check(avisos._wallet(cxw) == 0 and not enviados, "con la categoría apagada no avisa aunque pase del monto")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"wallet": True}})
push.ahora = lambda: _dtm(2026, 11, 12, 23, 30, tzinfo=ritmo.ZONA)
check(avisos._wallet(cxw) == 0 and not enviados, "de noche (fuera de su horario) espera")
push.ahora = lambda: _dtm(2026, 11, 13, 10, 0, tzinfo=ritmo.ZONA)
check(avisos._wallet(cxw) == 1 and _a_quien() == [EP_ADM] and enviados[0][1]["etiqueta"] == "wallet" and f"{exch:,}" in enviados[0][1]["cuerpo"]
      and "recordatorio" in enviados[0][1]["cuerpo"], f"avisa una vez al pasar del monto {enviados}")
check(avisos._wallet(cxw) == 0 and len(enviados) == 1, "no repite mientras siga arriba")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "umbral_wallet": exch + 5})
check(avisos._wallet(cxw) == 0 and server._meta(cxw, f"aviso_wallet:{cxw.execute('SELECT id FROM suscripciones WHERE endpoint = ?', (EP_ADM,)).fetchone()[0]}") is None,
      "al quedar debajo del monto se quita la marca")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "umbral_wallet": exch - 1})
check(avisos._wallet(cxw) == 1 and len(enviados) == 2, "al volver a pasarlo avisa otra vez")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "umbral_wallet": 0})
check(avisos._wallet(cxw) == 0, "con monto 0 no avisa")
# la marca de un dispositivo que ya no existe se limpia
cxw.execute("INSERT OR REPLACE INTO meta (clave, valor) VALUES ('aviso_wallet:99999', '1'), ('prueba_aviso:99999', '1')")
cxw.commit()
avisos.limpiar(cxw)
check(cxw.execute("SELECT COUNT(*) FROM meta WHERE clave IN ('aviso_wallet:99999', 'prueba_aviso:99999')").fetchone()[0] == 0, "la limpieza quita las marcas de dispositivos que ya no existen")
push.ahora = _de_dia

# De noche cada dispositivo espera su hora: lo que cae mientras duerme queda guardado solo para él
EP_ANA2 = "https://web.push.apple.com/ana-horario"
luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "horario": {"desde": 10, "hasta": 20, "recordatorio": 10}})
check(ana.post("/api/push/suscribir", json=_sus(EP_ANA2)).status_code == 200, "Ana suma un dispositivo con el horario de siempre")
cxh.execute("DELETE FROM avisos_pendientes"); cxh.execute("DELETE FROM avisos_enviados"); cxh.commit()
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 10, 20, 30, tzinfo=ritmo.ZONA)
push.notificar(cxh, "movimiento", "Libro DCA", "Daf3r anotó una compra de 25,000 sats", "mov-horario", bandeja="Se anotó una compra de 25,000 sats.")
# (Campamento 69) la bandeja: una fila por cuenta en el momento del aviso, también para quien duerme, y con el texto sin nombre
_n69 = lambda: cxh.execute("SELECT usuario_id, texto FROM avisos_enviados ORDER BY usuario_id").fetchall()  # noqa: E731
_antes69 = [tuple(r) for r in _n69()]
check(len(_antes69) == len({u for u, _t in _antes69}) >= 2 and all(t == "Se anotó una compra de 25,000 sats." for _u, t in _antes69),
      f"la bandeja: una fila por cuenta (despierta o dormida), sin el nombre {_antes69}")
check(EP_ANA2 in _a_quien() and EP_LUZ not in _a_quien(), f"20:30: le llega a quien está despierto y no al que duerme desde las 20:00 {_a_quien()}")
_luz_id = cxh.execute("SELECT id FROM suscripciones WHERE endpoint = ?", (EP_LUZ,)).fetchone()[0]
check(cxh.execute("SELECT COUNT(*) FROM avisos_pendientes WHERE sus_id = ?", (_luz_id,)).fetchone()[0] == 1, "para el que duerme queda uno guardado, a su nombre")
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 11, 9, 30, tzinfo=ritmo.ZONA)
check(push.vaciar_pendientes(cxh) == 0 and not enviados and cxh.execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 1, "9:30: todavía duerme, sigue guardado")
push.ahora = lambda: _dtm(2026, 11, 11, 10, 30, tzinfo=ritmo.ZONA)
check(push.vaciar_pendientes(cxh) == 1 and _a_quien() == [EP_LUZ] and cxh.execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 0, f"10:30: sale solo a su dueño {_a_quien()}")
check([tuple(r) for r in _n69()] == _antes69, "al salir lo guardado, la bandeja no lo repite")
# Varios para el mismo dispositivo salen juntos; un dispositivo dado de baja pierde los suyos sin errores
push.ahora = lambda: _dtm(2026, 11, 11, 20, 30, tzinfo=ritmo.ZONA)
enviados.clear()
for _i in range(3):
    push.notificar(cxh, "movimiento", "Libro DCA", f"aviso {_i}", f"mov-h{_i}")
push.ahora = lambda: _dtm(2026, 11, 12, 10, 30, tzinfo=ritmo.ZONA)
enviados.clear()
push.vaciar_pendientes(cxh)
check([(e, p["cuerpo"]) for e, p in enviados] == [(EP_LUZ, "Tienes 3 avisos nuevos del libro.")], f"varios guardados salen como uno {enviados}")
push.ahora = lambda: _dtm(2026, 11, 12, 20, 30, tzinfo=ritmo.ZONA)
push.notificar(cxh, "movimiento", "Libro DCA", "para un dispositivo que se irá", "mov-baja")
luz.post("/api/push/baja", json={"endpoint": EP_LUZ})
push.ahora = lambda: _dtm(2026, 11, 13, 10, 30, tzinfo=ritmo.ZONA)
enviados.clear()
check(push.vaciar_pendientes(cxh) == 0 and not enviados and cxh.execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 0, "los avisos de un dispositivo dado de baja se descartan")
luz.post("/api/push/suscribir", json=_sus(EP_LUZ))
# Los avisos guardados de antes de los horarios propios (sin dispositivo) salen con el horario de siempre
cxh.execute("INSERT INTO avisos_pendientes (categoria, titulo, cuerpo, etiqueta, creado) VALUES ('movimiento', 'Libro DCA', 'de antes', 'viejo', ?)", (int(_tt.time()),))
cxh.commit()
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 13, 7, 30, tzinfo=ritmo.ZONA)
check(push.vaciar_pendientes(cxh) == 0 and cxh.execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 1, "los de antes esperan al horario de siempre (7:30 aún no)")
push.ahora = lambda: _dtm(2026, 11, 13, 8, 30, tzinfo=ritmo.ZONA)
check(push.vaciar_pendientes(cxh) >= 1 and cxh.execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 0, "y salen a las 8:30")
# «Alguien despierto»: ni una consulta de precio de más cuando todos duermen
push.ahora = lambda: _dtm(2026, 11, 13, 5, 0, tzinfo=ritmo.ZONA)
check(push.alguien_despierto(cxh) is False, "5:00 con todos dormidos")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": {"desde": 4, "hasta": 23, "recordatorio": 5}})
check(push.alguien_despierto(cxh) is True, "5:00 con un dispositivo que despierta a las 4:00")
# Dejamos los dispositivos como estaban
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "horario": _HDEF})
luz.put("/api/push/prefs", json={"endpoint": EP_LUZ, "horario": _HDEF})
adm.post("/api/push/baja", json={"endpoint": EP_ADM2})
ana.post("/api/push/baja", json={"endpoint": EP_ANA2})
cxh.close()
push.ahora = _de_dia
enviados.clear()

# TXID: solo avisa si se vio pendiente y luego se confirmó
TXP, TXC = "a1" * 32, "b2" * 32
adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 150, "txid": TXP})
adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 151, "txid": TXC})
check(sqlite3.connect(dbp).execute("SELECT COUNT(*) FROM tx_vigilados WHERE txid IN (?, ?)", (TXP, TXC)).fetchone()[0] == 2, "un TXID nuevo se vigila")
estados = {TXP: "pendiente", TXC: "confirmada"}
_ver = server.verificar_tx
server.verificar_tx = lambda conn, txid: {"estado": estados.get(txid, "no_encontrada")}
push.ahora = _de_dia
enviados.clear()
avisos._txid(cx)
check(not enviados, "pendiente y confirmada-desde-el-inicio no avisan")
estados[TXP] = "confirmada"
avisos._txid(cx)
check(_a_quien() == [EP_ADM] and "ya está confirmada" in enviados[0][1]["cuerpo"] and TXP[:6] in enviados[0][1]["cuerpo"], f"el pendiente que se confirma avisa al admin {enviados}")
avisos._txid(cx)
check(len(enviados) == 1, "y avisa una sola vez")
cx.execute("INSERT OR REPLACE INTO tx_vigilados (txid, creado) VALUES (?, ?)", ("c3" * 32, int(_tt.time()) - 15 * 86400)); cx.commit()
avisos._txid(cx)
check(cx.execute("SELECT COUNT(*) FROM tx_vigilados WHERE txid = ?", ("c3" * 32,)).fetchone()[0] == 0, "tras dos semanas se deja de vigilar")
server.verificar_tx = _ver
cx.close()

# Gran caída: una vez por caída, no de noche, y se reinicia al recuperarse a menos de 10 %
cx = server.connect()
cx.execute("DELETE FROM precios WHERE fecha >= '2026-10-01'")
for d in range(20, 30):
    cx.execute("INSERT INTO precios (fecha, cierre) VALUES (?, ?)", (f"2026-10-{d:02d}", 100000.0))
cx.execute("DELETE FROM meta WHERE clave IN ('aviso_caida', 'aviso_caida_chequeo')"); cx.commit()
_vivo = {"p": 100000.0}
_cp = server.consultar_precio
server.consultar_precio = lambda: (_vivo["p"], "prueba")
push.ahora = _de_dia
enviados.clear()
check(avisos._caida(cx, cada=0) is False and not enviados, "sin caída no avisa")
_vivo["p"] = 86000.0   # −14 %: aún no
check(avisos._caida(cx, cada=0) is False and not enviados, "−14 % todavía no es una gran caída")
_vivo["p"] = 78000.0   # −22 %
check(avisos._caida(cx, cada=0) is True and _a_quien() == [EP_ADM] and enviados[0][1]["etiqueta"] == "caida", f"−22 % avisa al admin y a nadie más {enviados}")
_txt = enviados[0][1]["cuerpo"]
check(_txt.startswith("BTC está 22% por debajo de su máximo de los últimos 30 días.") and "Es opcional." in _txt and "compra ahora" not in _txt.lower(), f"texto informativo, sin recomendar {_txt}")
check("Si decides reponer con una compra como las tuyas ($" in _txt, "con la reposición cuando hay compras habituales")
_vivo["p"] = 60000.0   # sigue cayendo: no repite
check(avisos._caida(cx, cada=0) is False and len(enviados) == 1, "si sigue cayendo no vuelve a avisar")
_vivo["p"] = 88000.0   # −12 %: aún no se considera recuperada
avisos._caida(cx, cada=0); _vivo["p"] = 70000.0
check(avisos._caida(cx, cada=0) is False and len(enviados) == 1, "oscilar por encima de −10 % no reinicia la caída (no suena dos veces)")
_vivo["p"] = 95000.0   # −5 %: recuperada
avisos._caida(cx, cada=0)
_vivo["p"] = 79000.0
check(avisos._caida(cx, cada=0) is True and len(enviados) == 2, "recuperada y con una caída nueva, vuelve a avisar")
# De noche no suena y no gasta el aviso: si por la mañana sigue la caída, sale entonces
cx.execute("INSERT OR REPLACE INTO meta (clave, valor) VALUES ('aviso_caida', '0')"); cx.commit()
push.ahora = _de_noche
check(avisos._caida(cx, cada=0) is False and len(enviados) == 2, "de noche no avisa")
push.ahora = _manana
check(avisos._caida(cx, cada=0) is True and len(enviados) == 3, "por la mañana, si sigue la caída, sale")
# Se limita la frecuencia de las consultas, y sin datos o con pocas compras no hace nada
cx.execute("INSERT OR REPLACE INTO meta (clave, valor) VALUES ('aviso_caida', '0')"); cx.commit()
check(avisos._caida(cx, cada=300) is False and len(enviados) == 3, "no consulta el precio más de una vez cada 5 minutos")
cx.execute("DELETE FROM precios WHERE fecha >= '2026-10-24'"); cx.commit()
check(avisos._caida(cx, cada=0) is False and len(enviados) == 3, "con menos de 5 días de histórico no dice nada")
for d in range(24, 30):
    cx.execute("INSERT INTO precios (fecha, cierre) VALUES (?, ?)", (f"2026-10-{d:02d}", 100000.0))
cx.commit()
# Apagada en «Tu cuenta», no llega
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"caida": False}})
push.ahora = _de_dia
check(avisos._caida(cx, cada=0) is True and len(enviados) == 3, "con la categoría apagada se evalúa pero no llega nada")
adm.put("/api/push/prefs", json={"endpoint": EP_ADM, "prefs": {"caida": True}})
server.consultar_precio = _cp
cx.close()

# Vigilantes: «sigo vivo», respaldo atrasado, integridad de la base y espacio en disco
import salud, collections as _col
cx = server.connect()
push.ahora = _de_dia
cx.execute("DELETE FROM meta WHERE clave IN ('avisos_latido', 'avisos_primer_pase', 'aviso_respaldo_viejo_dia', 'aviso_integridad', 'aviso_disco_dia')"); cx.commit()
check(salud.avisos(db_path=dbp) is False, "sin marca de «sigo vivo», el servicio no está sano")
_t_ori, _c_ori = avisos._txid, avisos._caida
avisos._txid, avisos._caida = (lambda conn: 0), (lambda conn: False)
_bk = os.path.join(tmp, "bk-vigilantes"); os.makedirs(_bk, exist_ok=True)
os.environ["BACKUP_DIR"] = _bk
_pasada = avisos.una_pasada()
check(set(_pasada) >= {"pendientes", "recordatorio", "txid", "caida", "respaldo", "integridad", "disco"}, f"la pasada incluye los vigilantes {_pasada}")
check(salud.avisos(db_path=dbp) is True and salud.avisos(ahora=_tt.time() + 700, db_path=dbp) is False, "la marca de «sigo vivo» dice sano y, pasados 10 minutos, no")
avisos._txid, avisos._caida = _t_ori, _c_ori

# Respaldo atrasado
enviados.clear()
_viejo = os.path.join(_bk, "libro-20260101-000000.db"); open(_viejo, "wb").close()
os.utime(_viejo, (_tt.time() - 40 * 3600, _tt.time() - 40 * 3600))
check(avisos._respaldo_viejo(cx) is True and _a_quien() == [EP_ADM] and enviados[0][1]["etiqueta"] == "respaldo-viejo" and "Hace 40 horas" in enviados[0][1]["cuerpo"], f"respaldo de hace 40 h avisa al admin {enviados}")
check(avisos._respaldo_viejo(cx) is False and len(enviados) == 1, "el aviso del respaldo atrasado sale una vez al día")
cx.execute("DELETE FROM meta WHERE clave = 'aviso_respaldo_viejo_dia'"); cx.commit()
_nuevo = os.path.join(_bk, "libro-20260106-000000.db"); open(_nuevo, "wb").close()
check(avisos._respaldo_viejo(cx) is False and len(enviados) == 1, "con un respaldo reciente no avisa")
check(salud.ultimo_respaldo(_bk) == os.path.getmtime(_nuevo), "el último respaldo es el más reciente")
check(salud.respaldo(db_path=dbp) is True, "con un respaldo reciente, el servicio de respaldos está sano")
for _f in (_viejo, _nuevo):
    os.utime(_f, (_tt.time() - 50 * 3600, _tt.time() - 50 * 3600))
check(salud.respaldo(db_path=dbp) is False, "con el último respaldo de hace 50 h (más de 1.5 intervalos), no está sano")
check(salud.respaldo(db_path="/no/existe.db") is True, "mientras no exista la base, no se exige respaldo")
# Sin ningún respaldo: avisa pasadas 36 horas desde que se empezó a vigilar
os.remove(_viejo); os.remove(_nuevo)
cx.execute("DELETE FROM meta WHERE clave = 'aviso_respaldo_viejo_dia'"); cx.execute("INSERT OR REPLACE INTO meta (clave, valor) VALUES ('avisos_primer_pase', ?)", (str(int(_tt.time()) - 40 * 3600),)); cx.commit()
enviados.clear()
check(avisos._respaldo_viejo(cx) is True and "Todavía no hay ningún respaldo" in enviados[0][1]["cuerpo"], "sin ningún respaldo desde hace más de 36 h, avisa")

# Integridad de la base
check(avisos._resultado_integridad(cx) == ["ok"], "la base de las pruebas pasa su revisión de integridad")
enviados.clear()
check(avisos._integridad(cx) is False and not enviados, "una base sana no avisa")
_llamadas = []
_res_ori = avisos._resultado_integridad
avisos._resultado_integridad = lambda conn: _llamadas.append(1) or ["ok"]
check(avisos._integridad(cx) is False and not _llamadas, "ya revisada esta semana, no se vuelve a revisar")
cx.execute("DELETE FROM meta WHERE clave = 'aviso_integridad'"); cx.commit()
avisos._resultado_integridad = lambda conn: ["*** in database main ***", "Page 3: never used"]
check(avisos._integridad(cx) is True and enviados[-1][1]["etiqueta"] == "integridad" and _a_quien() == [EP_ADM], f"una base con problemas avisa al admin {enviados}")
check(avisos._integridad(cx) is False, "el mismo día no vuelve a revisar ni a avisar")
avisos._resultado_integridad = _res_ori

# Espacio en disco
_du = _col.namedtuple("uso", "total used free")
_disco_ori = avisos.shutil.disk_usage
enviados.clear()
avisos.shutil.disk_usage = lambda ruta: _du(100 * 1024**3, 50 * 1024**3, 50 * 1024**3)
check(avisos._disco(cx) is False and not enviados, "con espacio de sobra no avisa")
server._meta_poner(cx, "aviso_disco_dia", ""); cx.commit()  # (69) si el disco de la máquina de pruebas anda justo, un ciclo anterior ya dejó la marca de hoy
avisos.shutil.disk_usage = lambda ruta: _du(100 * 1024**3, 100 * 1024**3 - 500 * 1024**2, 500 * 1024**2)
check(avisos._disco(cx) is True and enviados[0][1]["etiqueta"] == "disco" and "500 MB" in enviados[0][1]["cuerpo"], f"con 500 MB libres avisa {enviados}")
check(avisos._disco(cx) is False and len(enviados) == 1, "el aviso de disco sale una vez al día")
avisos.shutil.disk_usage = _disco_ori
cx.close()
os.environ["BACKUP_DIR"] = os.path.join(tmp, "bk")

# Servicio de worker y archivos del navegador
r = anon.get("/sw.js")
check(r.status_code == 200 and "javascript" in r.content_type and r.headers["Cache-Control"] == "no-cache", "sw.js es público y se revalida siempre")
check("worker-src 'self'" in r.headers["Content-Security-Policy"], "la CSP permite el service worker")
cuerpo_sw = r.get_data(as_text=True)
check("showNotification" in cuerpo_sw and "'push'" in cuerpo_sw and "notificationclick" in cuerpo_sw, "el service worker muestra avisos y atiende el toque")
check("addEventListener('fetch'" not in cuerpo_sw and "caches." not in cuerpo_sw, "sin fetch ni caché: no puede servir JS viejo")
check("./avisos.js?v=" in adm.get("/cuenta.js").get_data(as_text=True), "cuenta.js importa avisos.js con su versión")
_app_js = adm.get("/app.js").get_data(as_text=True)
check("import './cuaderno.js?v=" in _app_js and "from './tresd.js?v=" in _app_js and "from './estado.js?v=" in _app_js, "app.js (la entrada) versiona también las importaciones sin nombres")
import glob as _glob
for _f in sorted(_glob.glob(os.path.join(server.ESTATICOS, "*.js"))):
    _n = os.path.basename(_f)
    if _n in ("sw.js", "tema.js"):  # scripts clásicos, sin importaciones
        continue
    _txt = adm.get("/" + _n).get_data(as_text=True)
    _sin = re.findall(r"(?:from|import)\s*['\"]\./[\w-]+\.js['\"]", _txt)
    check(not _sin, f"{_n}: todas sus importaciones llevan ?v= ({_sin[:2]})")

# backup
os.environ["BACKUP_DIR"] = os.path.join(tmp, "bk")
import backup; importlib.reload(backup)
check(backup.run() and len(os.listdir(os.environ["BACKUP_DIR"])) == 1, "backup")
# Si el respaldo falla, el admin se entera (por push, sin romper nada si no hay a quién avisar)
push.ahora = _de_dia
enviados.clear()
backup.DB_PATH = dbp
backup.avisar_fallo()
check(_a_quien() == [EP_ADM] and enviados[0][1]["etiqueta"] == "respaldo" and "respaldo" in enviados[0][1]["cuerpo"], f"el fallo del respaldo avisa al admin {enviados}")
backup.DB_PATH = "/no/existe/libro.db"
backup.avisar_fallo()  # sin base no hay a quién avisar: solo se registra, no lanza
check(len(enviados) == 1, "avisar_fallo nunca rompe el respaldo")
# Prueba de restauración del respaldo (la que corre cada semana en el servicio de respaldos)
backup.DB_PATH = dbp
backup.DEST = os.environ["BACKUP_DIR"]
check(backup.probar_restauracion() == [], f"un respaldo recién hecho se restaura bien {backup.probar_restauracion()}")
adm.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 777})
check(backup.probar_restauracion() == [], "con la base real más nueva que el respaldo, también está bien")
_ultimo = sorted(os.listdir(backup.DEST))[-1]
_ruta_bk = os.path.join(backup.DEST, _ultimo)
def _copia(nombre):
    d = os.path.join(tmp, "rest-" + nombre); shutil.copy2(_ruta_bk, d); return d
# 1) auditoría alterada en el respaldo (se le quitan los triggers para poder cambiarla)
_c1 = _copia("auditoria"); _cx = sqlite3.connect(_c1)
for (_n,) in _cx.execute("SELECT name FROM sqlite_master WHERE type = 'trigger'").fetchall():
    _cx.execute(f"DROP TRIGGER {_n}")
_cx.execute("UPDATE auditoria SET accion = 'alterada' WHERE id = (SELECT MIN(id) FROM auditoria)"); _cx.commit(); _cx.close()
_pr = backup.probar_restauracion(respaldo=_c1)
check(len(_pr) == 1 and "auditoría" in _pr[0], f"una auditoría alterada en el respaldo se detecta {_pr}")
# 2) le falta una tabla
_c2 = _copia("sintabla"); _cx = sqlite3.connect(_c2); _cx.execute("DROP TABLE traslados"); _cx.commit(); _cx.close()
_pr = backup.probar_restauracion(respaldo=_c2)
check(any("faltan tablas: traslados" in x for x in _pr), f"una tabla que falta se detecta {_pr}")
# 3) archivo dañado
_c3 = os.path.join(tmp, "rest-dañada"); open(_c3, "wb").write(b"esto no es una base de datos" * 50)
_pr = backup.probar_restauracion(respaldo=_c3)
check(len(_pr) == 1 and "dañada" in _pr[0], f"un archivo dañado se detecta {_pr}")
# 4) el respaldo tiene filas que la base real no tiene
_c4 = _copia("masfilas"); _cx = sqlite3.connect(_c4)
_cx.execute("INSERT INTO compras (fecha, monto, precio, sats, creado, tipo, extra) VALUES ('2020-01-01', 1, 50000, 2000, 1, 'compra', 0)"); _cx.commit(); _cx.close()
_vivo_n = sqlite3.connect(dbp).execute("SELECT COUNT(*) FROM compras").fetchone()[0]
_cx = sqlite3.connect(_c4); _cx.execute("INSERT INTO compras (fecha, monto, precio, sats, creado, tipo, extra) VALUES ('2020-01-02', 1, 50000, 2000, 1, 'compra', 0)")
for _i in range(5):
    _cx.execute("INSERT INTO compras (fecha, monto, precio, sats, creado, tipo, extra) VALUES ('2020-01-03', 1, 50000, 2000, 1, 'compra', 0)")
_cx.commit(); _cx.close()
_pr = backup.probar_restauracion(respaldo=_c4)
check(any("más filas de compras" in x for x in _pr), f"un respaldo con filas que la base real no tiene se detecta {_pr}")
# 5) sin respaldos
_dest_ori = backup.DEST
backup.DEST = os.path.join(tmp, "vacio"); os.makedirs(backup.DEST)
check(backup.probar_restauracion() == ["No hay ningún respaldo que probar."], "sin ningún respaldo, la prueba lo dice")
# 6) la marca semanal
check(backup.prueba_semanal() == ["No hay ningún respaldo que probar."] and os.path.exists(os.path.join(backup.DEST, backup.MARCA_PRUEBA)), "la primera vez corre y deja su marca")
check(backup.prueba_semanal() is None, "pasado menos de una semana no vuelve a correr")
check(backup.prueba_semanal(ahora=_tt.time() + 8 * 86400) is not None, "pasada una semana vuelve a correr")
backup.DEST = _dest_ori
check(subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app", "backup.py"), "--probar"],
                     env={**os.environ, "DB_PATH": dbp, "BACKUP_DIR": backup.DEST}, capture_output=True, text=True).returncode == 0, "backup.py --probar sale con 0 cuando todo está bien")

# --- CSV de traslados y «descargar todo» (ideas 47 y 107)
_adm = cliente()
_c3 = server.connect(); auth.crear_usuario(_c3, "Lola", "lectora-nueva-123", "lector", "prueba"); _c3.close()
_ana = cliente("Lola", "lectora-nueva-123")
sql("DELETE FROM traslados")
_adm.post("/api/compras", json={"fecha": "2026-03-01", "monto": 100, "sats": 200000}); _adm.post("/api/compras", json={"fecha": "2026-03-10", "monto": 50, "sats": 100000})
t1 = _adm.post("/api/traslados", json={"fecha": "2026-03-05", "sats": 150000, "sentido": "a_wallet", "txid": "ab" * 32, "nota": "primer, retiro"}); check(t1.status_code == 201, f"traslado de prueba {t1.data}")
t2 = _adm.post("/api/traslados", json={"fecha": "2026-03-12", "sats": 40000, "sentido": "a_exchange"}); check(t2.status_code == 201, "segundo traslado de prueba")
t3 = _adm.post("/api/traslados", json={"fecha": "2026-03-20", "sats": 1000, "sentido": "a_wallet"}); _adm.delete(f"/api/traslados/{t3.get_json()['id']}")  # uno anulado
r = _adm.get("/api/traslados.csv")
check(r.status_code == 200 and r.mimetype == "text/csv" and "traslados-btc-" in r.headers["Content-Disposition"], "traslados.csv se descarga como CSV")
_lineas = r.get_data(as_text=True).splitlines()
check(_lineas[0] == "fecha,sats,sentido,txid,nota,wallet,wallet_destino,comision,referencia,wallet_ref,wallet_archivada,wallet_destino_ref,wallet_destino_archivada,comision_ref" and len(_lineas) == 3, f"cabecera y solo los traslados vigentes {_lineas}")
check(_lineas[1].rsplit(",", 6)[0] == f'2026-03-05,150000,a_wallet,{"ab" * 32},"primer, retiro",,,' and _lineas[2].rsplit(",", 6)[0] == "2026-03-12,40000,a_exchange,,,,,", f"las filas salen en orden y con la nota entre comillas {_lineas[1:]}")
check(nuevo().get("/api/traslados.csv").status_code == 401, "sin sesión no se exporta")
_csv = r.get_data(as_text=True)
# importar el mismo archivo: nada nuevo, todo repetido
_h = {"Content-Type": "text/csv"}
r = _adm.post("/api/traslados/import", data=_csv, headers=_h)
check(r.status_code == 200 and r.get_json() == {"nuevos": 0, "repetidos": 2, "omitidos": []}, f"importar lo mismo no duplica {r.get_json()}")
# un archivo nuevo: filas válidas, repetidas e inválidas
_mas = "fecha,sats,sentido,txid,nota\n2026-03-15,20000,a_wallet,,otro\n2026-03-05,150000,a_wallet,,\n2099-01-01,5,a_wallet,,\n2026-03-16,0,a_wallet,,\n2026-03-16,abc,a_wallet,,\n2026-03-16,100,raro,,\n"
r = _adm.post("/api/traslados/import", data=_mas, headers=_h)
_j = r.get_json()
check(r.status_code == 200 and _j["nuevos"] == 1 and _j["repetidos"] == 1 and len(_j["omitidos"]) == 4, f"importa lo bueno, salta repetidos e inválidos {_j}")
check(len(_adm.get("/api/traslados").get_json()) == 3, "ahora hay tres traslados vigentes")
check([x for x in audit() if x["accion"] == "importacion" and x["entidad"] == "traslado"], "la importación de traslados se audita")
# la wallet no puede quedar negativa ni con más de lo que posees: se rechaza TODO el archivo
_antes_n = len(_adm.get("/api/traslados").get_json())
r = _adm.post("/api/traslados/import", data="fecha,sats,sentido\n2026-03-21,1000,a_wallet\n2026-03-22,999999999,a_wallet\n", headers=_h)
check(r.status_code == 400 and "No se importó nada" in r.get_json()["error"] and len(_adm.get("/api/traslados").get_json()) == _antes_n, "un archivo que pasaría de lo que tienes se rechaza entero y no deja nada a medias")
r = _adm.post("/api/traslados/import", data="fecha,sats,sentido\n2026-03-23,200000,a_exchange\n", headers=_h)
check(r.status_code == 400 and len(_adm.get("/api/traslados").get_json()) == _antes_n, "sacar más de lo que hay en la wallet también se rechaza")
check(_adm.post("/api/traslados/import", data="a,b\n1,2\n", headers=_h).status_code == 400, "sin las columnas fecha y sats se rechaza")
check(_adm.post("/api/traslados/import", data=_csv).status_code == 415, "hay que mandarlo como text/csv")
check(nuevo().post("/api/traslados/import", data=_csv, headers={**_h, "X-Libro": "1"}).status_code == 401, "sin sesión no se importa")
if _ana:
    check(_ana.post("/api/traslados/import", data=_csv, headers=_h).status_code == 403, "una lectora no importa traslados")
    check(_ana.get("/api/traslados.csv").status_code == 200, "una lectora sí ve el CSV de traslados (los ve todos)")
    check(_ana.get("/api/todo.zip").status_code == 403, "una lectora no descarga todo")
# el ZIP
import zipfile, io as _io
r = _adm.get("/api/todo.zip")
check(r.status_code == 200 and r.mimetype == "application/zip" and "libro-dca-" in r.headers["Content-Disposition"], "todo.zip se descarga")
_z = zipfile.ZipFile(_io.BytesIO(r.data))
check(sorted(_z.namelist()) == ["LEEME.txt", "compras.csv", "traslados.csv"] and _z.testzip() is None, f"el ZIP trae LEEME, compras y traslados {_z.namelist()}")
check(_z.read("compras.csv").decode() == _adm.get("/api/export.csv").get_data(as_text=True), "compras.csv del ZIP es igual al export de compras")
check(_z.read("traslados.csv").decode() == _adm.get("/api/traslados.csv").get_data(as_text=True), "traslados.csv del ZIP es igual al export de traslados")
check(nuevo().get("/api/todo.zip").status_code == 401, "sin sesión no se descarga")
# ida y vuelta: borrar los traslados y volver a cargarlos desde el ZIP deja lo mismo
_antes_f = [(x["fecha"], x["sats"], x["sentido"], x["txid"], x["nota"]) for x in _adm.get("/api/traslados").get_json()]
sql("UPDATE traslados SET anulada_ts = 1, anulada_por = 'prueba'")
r = _adm.post("/api/traslados/import", data=_z.read("traslados.csv").decode(), headers=_h)
check(r.status_code == 200 and r.get_json()["nuevos"] == 3, f"el CSV exportado se puede volver a importar {r.get_json()}")
check(sorted((x["fecha"], x["sats"], x["sentido"], x["txid"], x["nota"]) for x in _adm.get("/api/traslados").get_json()) == sorted(_antes_f), "y deja exactamente los mismos traslados")

# --- Etiquetas en las compras (idea 56): minúsculas, hasta 5, en el CSV, la auditoría y el importador; editar sin mandarlas las conserva
_ad = cliente()
r = _ad.post("/api/compras", json={"fecha": "2026-04-01", "monto": 25, "sats": 30000, "etiquetas": ["Cumpleaños", " #BONO ", "cumpleaños", "dca mensual"]})
check(r.status_code == 201 and r.get_json()["etiquetas"] == ["cumpleaños", "bono", "dca mensual"], f"se normalizan: minúsculas, sin # ni repetidas {r.get_json().get('etiquetas')}")
_ide = r.get_json()["id"]
check(_ad.post("/api/compras", json={"fecha": "2026-04-02", "monto": 25, "sats": 30000, "etiquetas": "regalo, extra casa;cumple"}).get_json()["etiquetas"] == ["regalo", "extra casa", "cumple"], "también acepta un texto con comas o punto y coma")
_sin = _ad.post("/api/compras", json={"fecha": "2026-04-03", "monto": 25, "sats": 30000}); check(_sin.get_json()["etiquetas"] == [], "sin etiquetas es una lista vacía")
for malo, msg in ((["a", "b", "c", "d", "e", "f"], "seis etiquetas"), (["x" * 25], "una de 25 caracteres"), (["a@b"], "con símbolos"), ([1], "un número"), ({"a": 1}, "un objeto")):
    check(_ad.post("/api/compras", json={"fecha": "2026-04-04", "monto": 25, "sats": 30000, "etiquetas": malo}).status_code == 400, f"se rechaza {msg}")
r = _ad.put(f"/api/compras/{_ide}", json={"fecha": "2026-04-01", "monto": 25, "sats": 30000})
check(r.status_code == 200 and r.get_json()["etiquetas"] == ["cumpleaños", "bono", "dca mensual"], "editar sin mandar etiquetas las conserva")
r = _ad.put(f"/api/compras/{_ide}", json={"fecha": "2026-04-01", "monto": 25, "sats": 30000, "etiquetas": ["bono"]})
check(r.get_json()["etiquetas"] == ["bono"], "editar con etiquetas las reemplaza")
ed = [x for x in audit("edicion") if json.loads(x["despues"] or "{}").get("id") == _ide][-1]
check(json.loads(ed["antes"])["etiquetas"] == ["cumpleaños", "bono", "dca mensual"] and json.loads(ed["despues"])["etiquetas"] == ["bono"], "la auditoría guarda las etiquetas de antes y de después")
r = _ad.put(f"/api/compras/{_ide}", json={"fecha": "2026-04-01", "monto": 25, "sats": 30000, "etiquetas": []})
check(r.get_json()["etiquetas"] == [], "mandar una lista vacía las quita")
_ad.put(f"/api/compras/{_ide}", json={"fecha": "2026-04-01", "monto": 25, "sats": 30000, "etiquetas": ["bono", "dca mensual"]})
v = _ad.post("/api/compras", json={"fecha": "2026-04-05", "tipo": "venta", "monto": 5, "sats": 1000, "etiquetas": ["gasto"]}); check(v.status_code == 201 and v.get_json()["etiquetas"] == ["gasto"], "una venta o gasto también se etiqueta")
_csvt = _ad.get("/api/export.csv").get_data(as_text=True)
check('"bono, dca mensual"' in _csvt and _csvt.splitlines()[0].endswith(",etiquetas,destino,wallet,referencia,wallet_ref,wallet_archivada,comision_de"), "el CSV trae la columna etiquetas")
# ida y vuelta por el importador: se anula y se vuelve a importar
_ad.delete(f"/api/compras/{_ide}")
r = _ad.post("/api/import", data=_csvt, headers={"Content-Type": "text/csv"}).get_json()
check(r["nuevas"] == 1 and r["repetidas"] >= 1, f"el importador recupera la compra anulada {r}")
_vuelta = [x for x in _ad.get("/api/compras").get_json() if x["fecha"] == "2026-04-01"][0]
check(_vuelta["etiquetas"] == ["bono", "dca mensual"], "y con sus etiquetas")
r = _ad.post("/api/import", data="fecha,monto_usd,sats,etiquetas\n2026-04-06,10,10000,\"uno, dos, tres, cuatro, cinco, seis\"\n2026-04-07,10,10000,\"ok\"\n", headers={"Content-Type": "text/csv"}).get_json()
check(r["nuevas"] == 1 and len(r["omitidas"]) == 1, f"un CSV con demasiadas etiquetas en una fila la omite {r}")
check(_ad.post("/api/import", data="fecha,monto_usd,sats\n2026-04-08,10,10000\n", headers={"Content-Type": "text/csv"}).get_json()["nuevas"] == 1, "un CSV sin la columna etiquetas entra igual")
check(server.parse_etiquetas(None) is None and server.parse_etiquetas("") is None and server.parse_etiquetas(["  "]) is None, "sin etiquetas: None")
check(server.version_esquema(server.connect()) >= 6, "la migración 6 está aplicada")

# --- Estado del sistema (ideas 53, 145, 46, 96, 74, 95)
_ad = cliente(); _lc2 = cliente("Lola", "lectora-nueva-123")
check(nuevo().get("/api/sistema").status_code == 401, "sin sesión no hay estado del sistema")
check(_lc2.get("/api/sistema").status_code == 403, "una lectora no ve el estado del sistema")
_e = _ad.get("/api/sistema"); _est = _e.get_json()
check(_e.status_code == 200 and {"version", "esquema", "respaldo", "avisos", "integridad", "disco", "cuentas", "dispositivos", "metricas", "errores"} <= set(_est), f"el admin ve el estado {sorted(_est)}")
check(_est["version"] == server.VERSION and _est["esquema"] == server.VERSION_ESQUEMA and _est["disco"]["libre"] > 0, "versión, esquema y disco")
check(_est["respaldo"]["ultimo"] is not None and _est["respaldo"]["ok"], "el último respaldo (el de las pruebas) aparece y está al día")
check(not any(k in json.dumps(_est) for k in ("p256dh", "endpoint", "auth\"", "vapid", "hash")), "el estado no trae claves, endpoints ni hashes")
# dispositivos: solo estados
_ep_sis = "https://fcm.googleapis.com/fcm/send/sistema-prueba"
_ad.post("/api/push/suscribir", json=_sus(_ep_sis))
_dv = [d for d in _ad.get("/api/sistema").get_json()["dispositivos"] if d["tipo"].startswith("Google") and d["usuario"] == "Daf3r"]
check(_dv and set(_dv[0]) == {"usuario", "tipo", "creado", "ultimo_ok", "fallos", "categorias"} and "recordatorio" in _dv[0]["categorias"], f"dispositivos con avisos: usuario, tipo, fechas y categorías {_dv[:1]}")
_ad.post("/api/push/baja", json={"endpoint": _ep_sis})
# Idea 46: el chequeo contable detecta lo que no cuadra y no corrige nada
check(server.chequeo_contable(server.connect()) == [] and _ad.get("/api/sistema").get_json()["cuentas"] == [], "con las cuentas bien, el chequeo no dice nada")
_cc = server.connect()
_cv = _cc.execute("INSERT INTO compras (fecha, monto, precio, sats, creado, tipo) VALUES ('2026-05-02', 5, 100000, 100000000000, 2, 'venta')").lastrowid  # una venta imposible, metida «por fuera»
_cc.commit()
_pb = server.chequeo_contable(_cc)
check(len(_pb) >= 1 and "negativo" in _pb[0], f"detecta el saldo negativo {_pb}")
check(_ad.get("/api/sistema").get_json()["cuentas"] == _pb, "y el estado lo muestra")
_antes = _cc.execute("SELECT COUNT(*) FROM compras WHERE anulada_ts IS NULL").fetchone()[0]
server.chequeo_contable(_cc); check(_cc.execute("SELECT COUNT(*) FROM compras WHERE anulada_ts IS NULL").fetchone()[0] == _antes, "el chequeo nunca modifica nada")
_cc.execute("DELETE FROM compras WHERE id = ?", (_cv,)); _cc.commit()
check(server.chequeo_contable(_cc) == [], "al arreglarlo el chequeo vuelve a no decir nada")
# traslado de más: una venta que baja el total por debajo de lo que hay en la wallet
_n_sin = _cc.execute("SELECT COUNT(*) FROM traslados WHERE anulada_ts IS NULL").fetchone()[0]
_cc.execute("INSERT INTO traslados (fecha, sats, sentido, creado) VALUES ('2026-05-01', 100000000000, 'a_wallet', 1)"); _cc.commit()
check(any("traslados" in x.lower() for x in server.chequeo_contable(_cc)), "detecta una wallet con más sats de los que hay")
_cc.execute("DELETE FROM traslados WHERE sats = 100000000000"); _cc.commit()
check(server.chequeo_contable(_cc) == [], "al arreglar los traslados el chequeo vuelve a no decir nada")
_cc.close()
# Avisos push por cuentas que no cuadran (una vez por problema, no corrige)
_ccn = server.connect()
_ccn.execute("DELETE FROM meta WHERE clave = 'aviso_cuentas'"); _ccn.commit()
_enviados2: list = []
_orig_not = avisos.push.notificar
avisos.push.notificar = lambda c, cat, t, cu, et: _enviados2.append((cat, cu, et)) or 1
try:
    check(avisos._cuentas(_ccn) is False and not _enviados2, "cuentas bien: no avisa")
    _ccn.execute("INSERT INTO traslados (fecha, sats, sentido, creado) VALUES ('2026-05-01', 100000000000, 'a_wallet', 1)"); _ccn.commit()
    check(avisos._cuentas(_ccn) is True and len(_enviados2) == 1 and _enviados2[0][0] == "respaldo" and "no cuadra" in _enviados2[0][1], "un problema nuevo avisa al admin")
    check(avisos._cuentas(_ccn) is False and len(_enviados2) == 1, "el mismo problema no vuelve a avisar")
    _ccn.execute("DELETE FROM traslados WHERE sats = 100000000000"); _ccn.commit()
    check(avisos._cuentas(_ccn) is False and len(_enviados2) == 1, "si se arregla, se anota en silencio")
finally:
    avisos.push.notificar = _orig_not
    _ccn.close()
# Idea 96: métricas por ruta (la regla, no la URL) y X-Request-ID (idea 95)
server.vaciar_metricas()
_r = _ad.get("/api/compras"); _rid = _r.headers.get("X-Request-ID")
check(_rid and re.fullmatch(r"[0-9a-f]{12}", _rid), f"cada respuesta lleva su X-Request-ID {_rid}")
check(_ad.get("/api/compras", headers={"X-Request-ID": "mi-id-de-prueba-123"}).headers["X-Request-ID"] == "mi-id-de-prueba-123", "respeta el identificador que manda Caddy")
check(_ad.get("/api/compras", headers={"X-Request-ID": "<script>"}).headers["X-Request-ID"] != "<script>", "uno raro se reemplaza")
_ad.get("/api/no-existe-esta-ruta"); _ad.get("/api/tx/" + "ab" * 32)
_m = {x["ruta"]: x for x in _ad.get("/api/sistema").get_json()["metricas"]}
check(_m["/api/compras"]["n"] >= 3 and _m["/api/compras"]["ms_max"] >= _m["/api/compras"]["ms_medio"] >= 0, f"cuenta las peticiones por ruta {_m.get('/api/compras')}")
check("api: no existe" in _m and "/api/tx/<txid>" in _m or "/api/tx/<txid>" in str(_m), f"usa la regla de la ruta, no la URL con datos {sorted(_m)}")
check(not any("ab" * 16 in r for r in _m) and "/healthz" not in _m and not any(r.endswith(".js") for r in _m), "sin TXID, sin /healthz y sin archivos estáticos")
check(server.version_esquema(server.connect()) == server.VERSION_ESQUEMA, "el esquema incluye las tablas de métricas y errores")
# Idea 74: errores del navegador (también de un lector), con límites
_c0 = server.connect(); _c0.execute("DELETE FROM errores_js"); _c0.commit(); _c0.close()
server._ERR_RECIENTES.clear()
r = _lc2.post("/api/errores", json={"pantalla": "/", "mensaje": "TypeError: x is undefined en https://dca.polarzero.dev/app.js?v=abc123 con 123456789 y yo@correo.com"},
              headers={"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Version/17.0 Safari/604.1"})
check(r.status_code == 204, "un lector puede reportar un error")
_er = _ad.get("/api/sistema").get_json()["errores"]
check(len(_er) == 1 and "dca.polarzero.dev" not in _er[0]["mensaje"] and "123456789" not in _er[0]["mensaje"] and "yo@correo.com" not in _er[0]["mensaje"], f"el mensaje se guarda sin enlaces, correos ni números largos {_er}")
check(_er[0]["agente"] == "Safari · iPhone" and _er[0]["pantalla"] == "/" and _er[0]["usuario"] == "Lola" and _er[0]["n"] == 1, f"agente corto, pantalla y quién {_er[0]}")
_lc2.post("/api/errores", json={"pantalla": "/", "mensaje": "TypeError: x is undefined en https://otro.example/x.js con 987654321 y otra@correo.com"},
          headers={"User-Agent": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Version/17.0 Safari/604.1"})
check(_ad.get("/api/sistema").get_json()["errores"][0]["n"] == 2, "el mismo error repetido suma, no llena la tabla")
check(_lc2.post("/api/errores", json={"pantalla": "/<script>", "mensaje": "raro"}).status_code == 204 and any(e["pantalla"] == "/" for e in _ad.get("/api/sistema").get_json()["errores"]), "una pantalla rara se guarda como «/»")
for malo in ({}, {"mensaje": ""}, {"mensaje": 5}, {"mensaje": "   "}):
    check(_lc2.post("/api/errores", json=malo).status_code == 400, f"se rechaza {malo}")
check(nuevo().post("/api/errores", json={"mensaje": "x"}, headers={"X-Libro": "1"}).status_code == 401, "sin sesión no se reporta")
check(_lc2.delete("/api/errores").status_code == 403, "una lectora no limpia la lista")
server._ERR_RECIENTES.clear()
_cod = [_lc2.post("/api/errores", json={"mensaje": f"error distinto {i}"}).status_code for i in range(25)]
check(_cod[:20] == [204] * 20 and _cod[20:] == [429] * 5, f"pasadas 20 en 10 minutos se frena a esa cuenta {_cod[18:22]}")
check(len(_ad.get("/api/sistema").get_json()["errores"]) <= 20, "el estado trae como mucho 20")
_c0 = server.connect(); check(_c0.execute("SELECT COUNT(*) FROM errores_js").fetchone()[0] <= server.ERR_FILAS, "la tabla guarda como mucho 100"); _c0.close()
r = _ad.delete("/api/errores"); check(r.status_code == 200 and r.get_json()["quitados"] >= 20 and _ad.get("/api/sistema").get_json()["errores"] == [], "el admin limpia la lista")
server._ERR_RECIENTES.clear()
check(server._agente_corto("Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537 Edg/120") == "Edge · Windows" and server._agente_corto("x") == "otro · otro", "agente corto")

# --- Sesiones abiertas (152), dispositivo compartido (105), límite de escrituras (151), solo lectura (150)
def _entrar(nombre, clave, ua=None, **extra):
    c = nuevo(); h = {"User-Agent": ua} if ua else {}
    r = c.post("/api/login", json={"usuario": nombre, "clave": clave, **extra}, headers=h); assert r.status_code == 200, r.data
    return c, r
_UA_IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1"
_UA_PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36"
sql("DELETE FROM sesiones WHERE usuario_id = (SELECT id FROM usuarios WHERE nombre = 'Lola')")
l1, _ = _entrar("Lola", "lectora-nueva-123", _UA_IPHONE)
l2, _ = _entrar("Lola", "lectora-nueva-123", _UA_PC)   # entrar invalida solo la cookie de ESTE cliente, no la del otro
ss = l1.get("/api/sesiones").get_json()
check(len(ss) == 2 and sum(x["actual"] for x in ss) == 1, f"dos sesiones abiertas, una marcada como la de este dispositivo {ss}")
check(sorted(x["agente"] for x in ss) == ["Chrome · Windows", "Safari · iPhone"], "el dispositivo se resume («Chrome · Windows»), no se guarda el texto del navegador")
check(all(set(x) == {"id", "actual", "creada", "ultima", "caduca", "agente", "compartida"} and re.fullmatch(r"[0-9a-f]{12}", x["id"]) for x in ss), "solo id corto, fechas y agente: nada que sirva para robar una sesión")
check(not any(len(str(v)) >= 40 for x in ss for v in x.values()), "ningún valor largo (ni token ni hash completo)")
check(nuevo().get("/api/sesiones").status_code == 401, "sin sesión no se ve la lista")
check(len(_adm.get("/api/sesiones").get_json()) >= 1 and all(x["agente"] for x in _adm.get("/api/sesiones").get_json()), "cada cuenta ve solo las suyas")
actual = [x for x in ss if x["actual"]][0]; otra = [x for x in ss if not x["actual"]][0]
check(l1.delete(f"/api/sesiones/{actual['id']}").status_code == 404, "la sesión de este dispositivo no se cierra por aquí (para eso está Salir)")
check(l1.delete("/api/sesiones/xxxxxxxxxxxx").status_code == 404 and l1.delete("/api/sesiones/" + "0" * 12).status_code == 404, "un id raro o inexistente da 404")
check(_adm.delete(f"/api/sesiones/{otra['id']}").status_code == 404, "no se puede cerrar la sesión de otra persona")
check(l2.get("/api/yo").status_code == 200, "antes de cerrarla, la otra sesión funciona")
r = l1.delete(f"/api/sesiones/{otra['id']}")
check(r.status_code == 204 and l2.get("/api/yo").status_code == 401 and l1.get("/api/yo").status_code == 200, "cerrar una sesión ajena la deja sin acceso y no toca la actual")
check(len(l1.get("/api/sesiones").get_json()) == 1, "la lista se actualiza")
check([x for x in audit() if x["accion"] == "sesion_cerrada"], "cerrar una sesión se audita")
check(nuevo().delete(f"/api/sesiones/{otra['id']}", headers={"X-Libro": "1"}).status_code == 401, "sin sesión no se cierra nada")
# dispositivo compartido
c_comp, r = _entrar("Lola", "lectora-nueva-123", _UA_PC, compartido=True)
check(r.get_json()["compartido"] is True and "Max-Age=14400" in r.headers["Set-Cookie"], f"la cookie de un dispositivo compartido dura 4 horas {r.headers['Set-Cookie'][:120]}")
_hc = [x for x in c_comp.get("/api/sesiones").get_json() if x["actual"]][0]
check(_hc["compartida"] is True and _hc["caduca"] - _hc["creada"] <= auth.SESION_COMPARTIDA_INACTIVA, "la sesión compartida caduca en una hora sin usarse")
check(c_comp.get("/api/yo").status_code == 200, "una sesión compartida funciona")
import time as _tt2
_ahora = int(_tt2.time())
sql("UPDATE sesiones SET creada = ?, ultima = ?, caduca = ? WHERE substr(hash, 1, 12) = ?", (_ahora - 5 * 3600, _ahora - 60, _ahora + 3000, _hc["id"]))
check(c_comp.get("/api/yo").status_code == 401, "pasadas 4 horas desde que entró, se cierra aunque la usen (tope duro)")
c_comp, _ = _entrar("Lola", "lectora-nueva-123", _UA_PC, compartido=True); _hc = [x for x in c_comp.get("/api/sesiones").get_json() if x["actual"]][0]
sql("UPDATE sesiones SET ultima = ?, caduca = ? WHERE substr(hash, 1, 12) = ?", (_ahora - 4000, _ahora - 400, _hc["id"]))
check(c_comp.get("/api/yo").status_code == 401, "una hora sin usarse la cierra")
c_comp, _ = _entrar("Lola", "lectora-nueva-123", _UA_PC, compartido=True); _hc = [x for x in c_comp.get("/api/sesiones").get_json() if x["actual"]][0]
sql("UPDATE sesiones SET ultima = ?, caduca = ? WHERE substr(hash, 1, 12) = ?", (_ahora - 400, _ahora + 3200, _hc["id"]))
_pasiva = c_comp.get("/api/yo").get_json()
check(_pasiva["compartida"] and _pasiva["caduca"] == _ahora + 3200 and 0 < _pasiva["restante"] <= 3200,
      "la lectura automática sin cabecera informa del vencimiento original y no lo aplaza")
_uso = c_comp.get("/api/yo", headers={"X-Libro-Actividad": "1"}).get_json()
_nueva = [x for x in c_comp.get("/api/sesiones").get_json() if x["actual"]][0]
check(_nueva["caduca"] - _ahora >= 3500 and _nueva["caduca"] <= _nueva["creada"] + auth.SESION_COMPARTIDA_TOPE, "usarla la renueva (cada 5 min) sin pasar del tope de 4 horas")
check(_uso["caduca"] == _nueva["caduca"], "una interacción devuelve al cliente el plazo nuevo")
from unittest.mock import patch as _reloj769
for _minuto in range(1, 61):
    with _reloj769("auth.time.time", return_value=_nueva["ultima"] + 60 * _minuto):
        _lectura = c_comp.get("/api/compras", headers={"X-Libro-Actividad": "0"} if _minuto % 2 else {})
        check(_lectura.status_code == (200 if _minuto < 60 else 401), "los refrescos cada minuto no mantienen abierta la cuenta")
c_norm, r = _entrar("Lola", "lectora-nueva-123", _UA_PC, compartido="si")
check(r.get_json()["compartido"] is False and "Max-Age=7776000" in r.headers["Set-Cookie"], "sin marcar la casilla (o con un valor raro) la sesión es la de siempre: 90 días")
_hn = [x for x in c_norm.get("/api/sesiones").get_json() if x["actual"]][0]
check(_hn["compartida"] is False and _hn["caduca"] - _hn["creada"] >= 80 * 86400, "la normal sigue en 90 días deslizantes")
def _verificar_plazo_normal_769(cuenta):
    origen = next(x["creada"] for x in cuenta.get("/api/sesiones").get_json() if x["actual"])
    for dia, limite in ((89, 179), (178, 180), (179, 180)):
        with _reloj769("auth.time.time", return_value=origen + dia * auth.DIA):
            respuesta = cuenta.get("/api/yo")
            plazo = next(x["caduca"] for x in cuenta.get("/api/sesiones").get_json() if x["actual"])
            check(respuesta.status_code == 200 and plazo == origen + limite * auth.DIA, "plazo del servidor con tope absoluto a los 180 días")
            if dia < 179:
                cookie = respuesta.headers.get("Set-Cookie", "")
                check(all(f in cookie for f in ("Secure", "HttpOnly", "SameSite=Lax", "Path=/", f"Max-Age={(limite-dia)*auth.DIA}")),
                      "la cookie acompaña a su sesión incluso antes del tope")
            check("Set-Cookie" not in cuenta.get("/api/yo").headers, "sin nueva prórroga no se toca la cookie")
    with _reloj769("auth.time.time", return_value=origen + 180 * auth.DIA):
        check(cuenta.get("/api/yo").status_code == 401, "el tope del servidor es firme")
_verificar_plazo_normal_769(cliente())
# Límite de escrituras por cuenta (151)
_lim = server.LIMITE_ESCRITURAS
try:
    server.LIMITE_ESCRITURAS = 5; server._ESCRITURAS.clear()
    _cod = [c_norm.post("/api/visto", json={}).status_code for _ in range(8)]
    check(_cod == [200] * 5 + [429] * 3, f"pasado el límite por minuto se frena a esa cuenta {_cod}")
    r = c_norm.post("/api/visto", json={})
    check(r.headers.get("Retry-After") == "60" and "Demasiadas" in r.get_json()["error"], "con su Retry-After y un mensaje claro")
    check(c_norm.get("/api/yo").status_code == 200 and c_norm.get("/api/compras").status_code == 200, "las lecturas nunca se frenan")
    check(_adm.post("/api/visto", json={}).status_code == 200, "las otras cuentas no se ven afectadas")
    check(c_norm.post("/api/logout", json={}).status_code == 200, "salir nunca se frena")
    server._ESCRITURAS["Lola"].clear() if "Lola" in server._ESCRITURAS else None
finally:
    server.LIMITE_ESCRITURAS = _lim; server._ESCRITURAS.clear()
# Modo solo lectura de emergencia (150)
_ant_sl = server.SOLO_LECTURA
try:
    server.SOLO_LECTURA = True
    n_antes = len(_adm.get("/api/compras").get_json())
    r = _adm.post("/api/compras", json={"fecha": "2026-05-05", "monto": 10, "sats": 10000})
    check(r.status_code == 503 and r.get_json()["mantenimiento"] is True and "mantenimiento" in r.get_json()["error"], f"con SOLO_LECTURA no se escribe {r.status_code}")
    check(_adm.put("/api/compras/1", json={"fecha": "2026-05-05", "monto": 10, "sats": 10000}).status_code == 503 and _adm.delete("/api/compras/1").status_code == 503, "ni editar ni anular")
    check(_adm.post("/api/traslados", json={"fecha": "2026-05-05", "sats": 10}).status_code == 503 and _adm.post("/api/import", data="fecha,monto_usd,sats\n2026-05-05,1,100\n", headers={"Content-Type": "text/csv"}).status_code == 503, "ni traslados ni importar")
    check(_adm.post("/api/visto", json={}).status_code == 503 and _adm.post("/api/errores", json={"mensaje": "x"}).status_code == 503, "ni siquiera las marcas menores")
    check(len(_adm.get("/api/compras").get_json()) == n_antes and _adm.get("/api/export.csv").status_code == 200 and _adm.get("/api/sistema").status_code == 200, "todo lo demás se puede mirar")
    check(_adm.get("/api/yo").get_json()["mantenimiento"] is True, "/api/yo lo dice (la pantalla lo avisa)")
    c_nuevo, r = _entrar("Daf3r", CLAVE_ADMIN)
    check(r.status_code == 200 and c_nuevo.post("/api/logout", json={}).status_code == 200, "entrar y salir siguen funcionando")
    check(nuevo().post("/api/login", json={"usuario": "Daf3r", "clave": "mala-mala-mala"}).status_code == 401, "y un login mal sigue dando 401, no 503")
finally:
    server.SOLO_LECTURA = _ant_sl
check(_adm.get("/api/yo").get_json()["mantenimiento"] is False and _adm.post("/api/visto", json={}).status_code == 200, "al quitarlo, todo vuelve a la normalidad")

# --- Respaldos cifrados (idea 153)
import hashlib as _hl
_bk_dir = os.path.join(tmp, "bk-cifrado"); os.makedirs(_bk_dir)
_dest0, _db0, _env0 = backup.DEST, backup.DB_PATH, os.environ.get("BACKUP_CLAVE")
try:
    backup.DEST = _bk_dir; backup.DB_PATH = dbp
    os.environ["BACKUP_CLAVE"] = "clave-larga-de-pruebas-153"
    check(backup.run() is True, "un respaldo con clave se hace")
    _arch = sorted(os.listdir(_bk_dir))
    check(len(_arch) == 1 and _arch[0].endswith(".db.cifrado") and not any(f.endswith(".db") or f.endswith(".tmp") for f in _arch), f"queda solo la copia cifrada, sin la de en claro {_arch}")
    _crudo = open(os.path.join(_bk_dir, _arch[0]), "rb").read()
    check(_crudo.startswith(backup.MAGIA) and b"SQLite format" not in _crudo and b"Daf3r" not in _crudo, "el archivo no contiene la base ni nombres en claro")
    check(salud.ultimo_respaldo(_bk_dir) is not None and backup.respaldos(_bk_dir) == [os.path.join(_bk_dir, _arch[0])], "salud y la lista de respaldos lo ven")
    check(backup.probar_restauracion() == [], f"la prueba de restauración abre el cifrado con la clave {backup.probar_restauracion()}")
    _dd = os.path.join(tmp, "desc.db"); backup.descifrar_archivo(os.path.join(_bk_dir, _arch[0]), _dd, "clave-larga-de-pruebas-153")
    check(sqlite3.connect(_dd).execute("SELECT COUNT(*) FROM compras").fetchone()[0] > 0, "descifrado, es una base con sus compras")
    try:
        backup.descifrar_archivo(os.path.join(_bk_dir, _arch[0]), _dd, "otra-clave"); _mal = False
    except ValueError as e:
        _mal = "clave" in str(e)
    check(_mal, "con otra clave no se abre (y lo dice)")
    # alterar un byte: se detecta
    _alt = bytearray(_crudo); _alt[-5] ^= 1; open(os.path.join(tmp, "alt.db.cifrado"), "wb").write(_alt)
    try:
        backup.descifrar_archivo(os.path.join(tmp, "alt.db.cifrado"), _dd, "clave-larga-de-pruebas-153"); _mal = False
    except ValueError:
        _mal = True
    check(_mal, "un archivo alterado no se descifra (GCM autentica)")
    # restaurar desde el cifrado
    _rd = os.path.join(tmp, "restaurada-cifrada.db")
    _u, _p = backup.restaurar(None, _rd)
    check(_p == [] and os.path.exists(_rd), f"restaurar desde un respaldo cifrado {_p}")
    check(sqlite3.connect(_rd).execute("SELECT COUNT(*) FROM compras").fetchone()[0] > 0, "y la base restaurada trae las compras")
    # sin la clave: no se puede abrir y lo explica
    del os.environ["BACKUP_CLAVE"]
    _p = backup.restaurar(None, os.path.join(tmp, "sin-clave.db"))[1]
    check(_p and "BACKUP_CLAVE" in _p[0] and not os.path.exists(os.path.join(tmp, "sin-clave.db")), "sin la clave no restaura nada y dice qué falta")
    check(backup.probar_restauracion() and "BACKUP_CLAVE" in backup.probar_restauracion()[0], "la prueba semanal también lo dice")
    # clave en archivo
    _kf = os.path.join(tmp, "clave.txt"); open(_kf, "w").write("clave-larga-de-pruebas-153\n"); os.environ["BACKUP_CLAVE_ARCHIVO"] = _kf
    check(backup.probar_restauracion() == [], "la clave también puede venir de un archivo")
    del os.environ["BACKUP_CLAVE_ARCHIVO"]
    # sin clave: respaldo en claro como siempre, y conviven en la carpeta
    _tt2.sleep(1.1)
    check(backup.run() is True and len(backup.respaldos(_bk_dir)) == 2 and any(f.endswith(".db") for f in os.listdir(_bk_dir)), "sin clave se respalda en claro y conviven con los cifrados")
    _keep0 = backup.KEEP; backup.KEEP = 1
    _tt2.sleep(1.1)
    backup.run()
    check(len(backup.respaldos(_bk_dir)) == 1, "la retención cuenta cifrados y en claro por igual")
    backup.KEEP = _keep0
finally:
    backup.DEST, backup.DB_PATH = _dest0, _db0
    os.environ.pop("BACKUP_CLAVE_ARCHIVO", None)
    if _env0 is None: os.environ.pop("BACKUP_CLAVE", None)
    else: os.environ["BACKUP_CLAVE"] = _env0

# --- Commit desplegado (idea 97): VERSION_GIT llega del build y se muestra en «Estado del sistema»; nada raro entra
check(server._leer_version_git("1d736a6") == "1d736a6" and server._leer_version_git(" abcdef0123456789abcdef0123456789abcdef01\n") == "abcdef0123456789abcdef0123456789abcdef01", "un commit válido pasa")
check(all(server._leer_version_git(x) == "" for x in ("", "abc", "XYZ123", "1d736a6; rm -rf /", "<script>", "g" * 12, "a" * 41)), "lo que no es un hash corto o largo queda vacío")
check(_ad.get("/api/sistema").get_json()["commit"] == server.VERSION_GIT[:12], "el estado del sistema trae el commit (vacío si no se desplegó con VERSION_GIT)")

# --- Restaurar de verdad (idea 48): del respaldo a una base nueva, con todo igual, y reemplazando una base con su WAL viejo
def _todo(ruta):
    """Todas las filas de todas las tablas de una base, para compararlas tal cual."""
    c0 = sqlite3.connect(ruta)
    try:
        tablas = [r[0] for r in c0.execute("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name")]
        return {t: c0.execute(f"SELECT * FROM {t} ORDER BY rowid").fetchall() for t in tablas}
    finally:
        c0.close()
_bk = sorted(os.path.join(backup.DEST, f) for f in os.listdir(backup.DEST) if f.startswith("libro-"))[-1]
_dst = os.path.join(tmp, "restauradas", "libro.db")
_usado, _prob = backup.restaurar(_bk, _dst)
check(_usado == _bk and _prob == [] and os.path.exists(_dst), f"restaurar deja la base en el destino {_prob}")
check(_todo(_dst) == _todo(_bk), "la base restaurada tiene exactamente las mismas filas que el respaldo, tabla por tabla")
_cr = sqlite3.connect(_dst); check(_cr.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "la restaurada pasa la revisión de integridad"); _cr.close()
_ant = server.DB_PATH; server.DB_PATH = _dst
try:
    server.init_db(); _cr = server.connect()
    check(server.version_esquema(_cr) == server.VERSION_ESQUEMA and _cr.execute("SELECT COUNT(*) FROM compras").fetchone()[0] > 0, "la app abre la base restaurada y su esquema está al día")
    _cr.close()
finally:
    server.DB_PATH = _ant
check(backup.restaurar(_bk, _dst)[1] and "--reemplazar" in backup.restaurar(_bk, _dst)[1][0], "sin --reemplazar no pisa una base que ya existe")
# reemplazar: la actual se guarda como .antes (con su WAL) y no queda nada del WAL viejo junto a la nueva
open(_dst + "-wal", "wb").write(b"basura de una sesion anterior"); open(_dst + "-shm", "wb").write(b"x")
check(backup.restaurar(_bk, _dst, reemplazar=True)[1] == [], "con --reemplazar restaura encima")
_antes = [f for f in os.listdir(os.path.dirname(_dst)) if ".antes-" in f]
check(len(_antes) == 3 and not os.path.exists(_dst + "-wal") and not os.path.exists(_dst + "-shm"), f"la anterior se guarda como .antes (con -wal y -shm) y el WAL viejo no se queda junto a la nueva {_antes}")
check(_todo(_dst) == _todo(_bk), "tras reemplazar la base vuelve a ser igual al respaldo")
# respaldos malos no tocan nada
_malo = os.path.join(tmp, "malo.db"); open(_malo, "wb").write(b"esto no es una base de datos" * 50)
_d2 = os.path.join(tmp, "restauradas", "otra.db")
check(backup.restaurar(_malo, _d2)[1] and not os.path.exists(_d2), "un archivo que no es una base no restaura nada")
_sin = os.path.join(tmp, "sin-tablas.db"); _cs = sqlite3.connect(_sin); _cs.execute("CREATE TABLE x (a)"); _cs.commit(); _cs.close()
check("faltan tablas" in backup.restaurar(_sin, _d2)[1][0] and not os.path.exists(_d2), "un respaldo sin las tablas clave no restaura nada")
check(backup.restaurar(os.path.join(tmp, "nada.db"), _d2)[1] and not os.path.exists(_d2), "un respaldo que no existe se dice y no hace nada")
_dest_v = backup.DEST; backup.DEST = os.path.join(tmp, "vacio")
check(backup.restaurar(None, _d2)[1] == ["No hay ningún respaldo que restaurar."], "sin ningún respaldo se dice")
backup.DEST = _dest_v
# la línea de comandos: por defecto el más reciente y un destino explícito
_r = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app", "backup.py"), "--restaurar", "--a", _d2],
                    env={**os.environ, "DB_PATH": dbp, "BACKUP_DIR": backup.DEST}, capture_output=True, text=True)
check(_r.returncode == 0 and os.path.exists(_d2) and "restaurado" in _r.stdout, f"backup.py --restaurar --a RUTA restaura el último respaldo {_r.stderr}")
_r = subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app", "backup.py"), "--restaurar", "--a", _d2],
                    env={**os.environ, "DB_PATH": dbp, "BACKUP_DIR": backup.DEST}, capture_output=True, text=True)
check(_r.returncode == 1 and "--reemplazar" in _r.stderr, "y si ya existe, sale con 1 y explica")

# --- ETag en las lecturas grandes (idea 165): «304 sin cambios» y la API sigue en no-store
ce = cliente()
for ruta in ("/api/compras", "/api/traslados"):
    r1 = ce.get(ruta)
    et = r1.headers.get("ETag")
    check(r1.status_code == 200 and et and et.startswith('"') and r1.headers["Cache-Control"] == "no-store", f"{ruta}: trae ETag y sigue en no-store")
    r2 = ce.get(ruta, headers={"If-None-Match": et})
    check(r2.status_code == 304 and r2.data == b"" and r2.headers["ETag"] == et and r2.headers["Cache-Control"] == "no-store", f"{ruta}: con el mismo ETag contesta 304 sin cuerpo")
    check(ce.get(ruta, headers={"If-None-Match": '"otro"'}).status_code == 200, f"{ruta}: con otro ETag manda todo")
    check(ce.get(ruta, headers={"If-None-Match": f"W/{et}"}).status_code == 304, f"{ruta}: acepta el ETag débil")
r1 = ce.get("/api/compras")
nuevo = ce.post("/api/compras", json={"fecha": "2026-01-05", "monto": 10, "sats": 10000})
check(nuevo.status_code == 201, "ETag: una compra nueva se guarda")
r3 = ce.get("/api/compras", headers={"If-None-Match": r1.headers["ETag"]})
check(r3.status_code == 200 and r3.headers["ETag"] != r1.headers["ETag"] and any(x["id"] == nuevo.get_json()["id"] for x in r3.get_json()), "ETag: tras un cambio el ETag viejo ya no vale y llega la lista nueva")
ce.delete(f"/api/compras/{nuevo.get_json()['id']}")
check(ce.get("/api/estado").headers.get("ETag") is None, "ETag: solo las lecturas grandes lo llevan")
check(anon.get("/api/compras", headers={"If-None-Match": r1.headers["ETag"]}).status_code in (401, 503), "ETag: sin sesión no se saca nada con el ETag de otro")

# --- Limpieza automática de tablas que solo crecen (idea 50): quita lo viejo sin tocar compras, traslados, cuentas ni auditoría
_lc = server.connect()
try:
    _ya = 2_000_000_000
    _viejo = _ya - 100 * 86400
    _tx_vivo, _tx_huerfano, _tx_cerrado, _tx_abierto = ("1f" * 32, "2e" * 32, "3d" * 32, "4c" * 32)
    _lc.execute("DELETE FROM tx_vigilados"); _lc.execute("DELETE FROM tx_cache"); _lc.execute("DELETE FROM avisos_pendientes"); _lc.execute("DELETE FROM suscripciones"); _lc.execute("DELETE FROM meta WHERE clave LIKE 'aviso_recordatorio_dia:%'")
    _lc.execute("INSERT INTO compras (fecha, monto, precio, sats, creado, txid) VALUES ('2026-01-02', 10, 100000, 10000, 1, ?)", (_tx_vivo,))
    for t in (_tx_vivo, _tx_huerfano):
        _lc.execute("INSERT INTO tx_cache (txid, estado, ts) VALUES (?, 'confirmada', ?)", (t, _viejo))
    _lc.execute("INSERT INTO tx_vigilados (txid, creado, cerrado) VALUES (?, ?, 1)", (_tx_cerrado, _viejo))
    _lc.execute("INSERT INTO tx_vigilados (txid, creado, cerrado) VALUES (?, ?, 0)", (_tx_abierto, _viejo))
    _lc.execute("INSERT INTO tx_vigilados (txid, creado, cerrado) VALUES (?, ?, 1)", ("5b" * 32, _ya - 86400))
    _lc.execute("INSERT INTO avisos_pendientes (categoria, titulo, cuerpo, etiqueta, creado) VALUES ('movimiento','t','c','e',?)", (_viejo,))
    _lc.execute("INSERT INTO avisos_pendientes (categoria, titulo, cuerpo, etiqueta, creado) VALUES ('movimiento','t','c','e',?)", (_ya - 3600,))
    _uid = _lc.execute("SELECT id FROM usuarios LIMIT 1").fetchone()[0]
    _lc.execute("DELETE FROM codigos_tv")  # (los de las pruebas de la tele, más abajo; aquí solo uno viejo y uno de hace poco)
    for _cr in (_viejo, _ya - 3600):
        _lc.execute("INSERT INTO codigos_tv (hash, usuario_id, creado, caduca) VALUES ('x', ?, ?, ?)", (_uid, _cr, _cr + 300))
    for ep, fallos, ult, creado in (("https://fcm.googleapis.com/muerto", 5, _viejo, _viejo), ("https://fcm.googleapis.com/sano-sin-envios", 0, None, _viejo),
                                    ("https://fcm.googleapis.com/falla-reciente", 5, _ya - 86400, _viejo), ("https://fcm.googleapis.com/nunca-respondio", 4, None, _viejo)):
        _lc.execute("INSERT INTO suscripciones (usuario_id, endpoint, p256dh, auth, prefs, creado, ultimo_ok, fallos) VALUES (?, ?, 'k', 'a', '{}', ?, ?, ?)", (_uid, ep, creado, ult, fallos))
    _sid = _lc.execute("SELECT id FROM suscripciones WHERE endpoint LIKE '%sano-sin-envios'").fetchone()[0]
    _lc.execute("DELETE FROM meta WHERE clave LIKE 'prueba_aviso:%' OR clave LIKE 'aviso_wallet:%'")  # restos de las pruebas de arriba (ya probadas aparte)
    server._meta_poner(_lc, f"aviso_recordatorio_dia:{_sid}", "2026-01-01"); server._meta_poner(_lc, "aviso_recordatorio_dia:99999", "2026-01-01")
    _lc.commit()
    _compras_antes = _lc.execute("SELECT COUNT(*) FROM compras").fetchone()[0]
    _aud_antes = _lc.execute("SELECT COUNT(*) FROM auditoria").fetchone()[0]
    _usr_antes = _lc.execute("SELECT COUNT(*) FROM usuarios").fetchone()[0]
    _n = avisos.limpiar(_lc, ahora=_ya)
    check(_n == {"tx_vigilados": 1, "tx_cache": 1, "avisos_pendientes": 1, "codigos_tv": 1, "suscripciones": 2, "meta": 1}, f"la limpieza quita solo lo viejo e inútil {_n}")
    check({r[0] for r in _lc.execute("SELECT txid FROM tx_cache")} == {_tx_vivo}, "la caché conserva el TXID de un movimiento que sigue ahí")
    check({r[0] for r in _lc.execute("SELECT txid FROM tx_vigilados")} == {_tx_abierto, "5b" * 32}, "un TXID abierto o cerrado hace poco se conserva")
    check([r[0].rsplit("/", 1)[1] for r in _lc.execute("SELECT endpoint FROM suscripciones ORDER BY endpoint")] == ["falla-reciente", "sano-sin-envios"],
          "se van los dispositivos con fallos y sin envíos en 90 días; el sano que no ha recibido nada se queda")
    check(_lc.execute("SELECT COUNT(*) FROM avisos_pendientes").fetchone()[0] == 1, "un aviso pendiente reciente se conserva")
    check([r[0] for r in _lc.execute("SELECT clave FROM meta WHERE clave LIKE 'aviso_recordatorio_dia:%'")] == [f"aviso_recordatorio_dia:{_sid}"], "la marca de un dispositivo que ya no existe se va")
    check((_lc.execute("SELECT COUNT(*) FROM compras").fetchone()[0], _lc.execute("SELECT COUNT(*) FROM auditoria").fetchone()[0],
           _lc.execute("SELECT COUNT(*) FROM usuarios").fetchone()[0]) == (_compras_antes, _aud_antes, _usr_antes), "compras, auditoría y cuentas no se tocan")
    check(avisos.limpiar(_lc, ahora=_ya) == {"tx_vigilados": 0, "tx_cache": 0, "avisos_pendientes": 0, "codigos_tv": 0, "suscripciones": 0, "meta": 0}, "una segunda limpieza no encuentra nada")
    check(_lc.execute("SELECT COUNT(*) FROM codigos_tv WHERE creado > ?", (_ya - 86400,)).fetchone()[0] == 1, "un código para la tele de hace poco se conserva (los de hace más de un mes se van)")
    server._meta_poner(_lc, "limpieza_dia", ""); _lc.commit()
    check(avisos._limpieza(_lc) is not None and avisos._limpieza(_lc) is None, "la limpieza corre una vez al día")
    _lc.execute("DELETE FROM compras WHERE txid = ?", (_tx_vivo,)); _lc.execute("DELETE FROM suscripciones"); _lc.commit()
finally:
    _lc.close()

# --- Campamento 9: enlace de solo lectura para hojas de cálculo (idea 159)
adm_t = adm
check(adm_t.get("/api/tokens").get_json() == [], "al principio no hay enlaces")
check(luz.get("/api/tokens").status_code == 403 and luz.post("/api/tokens", json={"nombre": "x"}).status_code == 403, "un lector no maneja los enlaces")
check(anon.get("/api/tokens").status_code == 401 and anon.post("/api/tokens", json={"nombre": "x"}).status_code == 401, "sin sesión tampoco")
check(adm_t.post("/api/tokens", json={}).status_code == 400 and adm_t.post("/api/tokens", json={"nombre": "   "}).status_code == 400
      and adm_t.post("/api/tokens", json={"nombre": 5}).status_code == 400, "el enlace pide un nombre")
r = adm_t.post("/api/tokens", json={"nombre": "  Mi   hoja de Google  "})
tk = r.get_json()
check(r.status_code == 201 and len(tk["token"]) >= 40 and tk["rutas"]["compras"] == f"/api/token/{tk['token']}/compras.csv", f"se crea y el token se muestra una vez {r.status_code}")
lista = adm_t.get("/api/tokens").get_json()
check(len(lista) == 1 and lista[0]["nombre"] == "Mi hoja de Google" and "token" not in lista[0] and "hash" not in lista[0] and lista[0]["ultimo_uso"] is None
      and tk["token"] not in json.dumps(lista), "la lista no trae el token ni su huella")
cxt = server.connect()
fila = cxt.execute("SELECT hash FROM tokens_api").fetchone()
check(fila[0] == hashlib.sha256(tk["token"].encode()).hexdigest() and tk["token"] not in fila[0], "en la base solo queda el SHA-256")
check(not any(tk["token"] in (str(v) if v is not None else "") for f in cxt.execute("SELECT antes, despues, ip FROM auditoria") for v in f), "la auditoría no guarda el token")
check(any(a["accion"] == "token_creado" for a in adm_t.get("/api/auditoria").get_json()), "crear un enlace queda en el historial")
# Lo lee cualquiera con el enlace, sin sesión, y es el mismo CSV que la exportación
r = anon.get(tk["rutas"]["compras"])
check(r.status_code == 200 and r.mimetype == "text/csv" and r.data.decode() == adm_t.get("/api/export.csv").data.decode(), "con el enlace se lee el CSV de compras, sin sesión")
check(r.headers.get("X-Robots-Tag") == "noindex" and "no-store" in r.headers.get("Cache-Control", ""), "no se indexa ni se guarda en caché")
r = anon.get(tk["rutas"]["traslados"])
check(r.status_code == 200 and r.data.decode() == adm_t.get("/api/traslados.csv").data.decode(), "y el de traslados")
check(adm_t.get("/api/tokens").get_json()[0]["ultimo_uso"] is not None, "queda anotado el último uso")
# Solo esos dos archivos, solo lectura
for malo in (f"/api/token/{tk['token']}/todo.zip", f"/api/token/{tk['token']}/compras", f"/api/token/{tk['token']}/yo", f"/api/token/{tk['token']}/../export.csv"):
    check(anon.get(malo).status_code == 404, f"el enlace no da más que los dos CSV: {malo[-20:]}")
check(anon.post(tk["rutas"]["compras"], json={}, headers={"X-Libro": "1"}).status_code in (401, 405), "el enlace no sirve para escribir")
check(anon.get("/api/compras").status_code == 401 and anon.get("/api/yo").status_code == 401, "y el resto de la API sigue pidiendo sesión")
# Un token que no existe responde igual que uno revocado, sin pistas
check(anon.get("/api/token/" + "a" * 43 + "/compras.csv").status_code == 404 and anon.get("/api/token/corto/compras.csv").status_code == 404, "token inexistente o mal formado: 404")
check(adm_t.delete(f"/api/tokens/{lista[0]['id']}").status_code == 204, "se revoca")
check(anon.get(tk["rutas"]["compras"]).status_code == 404, "un enlace revocado deja de funcionar al instante")
check(adm_t.delete(f"/api/tokens/{lista[0]['id']}").status_code == 404 and adm_t.delete("/api/tokens/99999").status_code == 404, "revocar dos veces o uno que no existe: 404")
check(luz.delete(f"/api/tokens/{lista[0]['id']}").status_code == 403, "un lector no revoca")
check(adm_t.get("/api/tokens").get_json()[0]["revocado"] is not None and any(a["accion"] == "token_revocado" for a in adm_t.get("/api/auditoria").get_json()), "se ve como revocado y queda en el historial")
# Máximo 5 activos
for i in range(5):
    check(adm_t.post("/api/tokens", json={"nombre": f"hoja {i}"}).status_code == 201, f"enlace {i + 1} de 5")
r = adm_t.post("/api/tokens", json={"nombre": "uno más"})
check(r.status_code == 400 and "5" in r.get_json()["error"], "el sexto se rechaza")
activos = [t for t in adm_t.get("/api/tokens").get_json() if not t["revocado"]]
adm_t.delete(f"/api/tokens/{activos[0]['id']}")
check(adm_t.post("/api/tokens", json={"nombre": "otra vez"}).status_code == 201, "al revocar uno se libera un lugar")
# Las llaves no se cuentan por URL en las métricas ni en el registro: solo la regla de la ruta
hojas = [r.rule for r in server.app.url_map.iter_rules() if r.rule.endswith(".css")]
check(len(hojas) > 5 and all(adm_t.get(h).status_code == 200 for h in hojas), f"las hojas de estilos se sirven {hojas}")
server.vaciar_metricas()
rutas_met = [r[0] for r in server.connect().execute("SELECT ruta FROM metricas")]
check("/api/token/<token>/<archivo>" in rutas_met and not any("a" * 20 in x or tk["token"] in x for x in rutas_met), f"las métricas usan la regla, no el token {rutas_met}")
check(not any(x.endswith(".css") for x in rutas_met), "una hoja de estilos no ocupa un lugar entre las rutas")
# Frenar a quien prueba tokens al azar (por proceso y por minuto)
server._TOKEN_FALLOS.clear()
for i in range(server.TOKEN_FALLOS_MAX):
    anon.get(f"/api/token/{'b' * 40}{i:03d}/compras.csv")
r = anon.get("/api/token/" + "c" * 43 + "/compras.csv")
check(r.status_code == 429 and r.headers.get("Retry-After") == "60", "demasiados intentos con tokens que no existen: 429")
server._TOKEN_FALLOS.clear()
# Modo solo lectura de emergencia: el enlace (una lectura) sigue funcionando; crear o revocar no
_tk_vivo = next(t for t in adm_t.get("/api/tokens").get_json() if not t["revocado"])
_tk2 = adm_t.post("/api/tokens", json={"nombre": "emergencia"})
check(_tk2.status_code == 400, "(ya hay 5 activos: sirve para el siguiente paso)")
adm_t.delete(f"/api/tokens/{_tk_vivo['id']}")
_tk3 = adm_t.post("/api/tokens", json={"nombre": "emergencia"}).get_json()
_ant_sl2 = server.SOLO_LECTURA
try:
    server.SOLO_LECTURA = True
    check(anon.get(_tk3["rutas"]["compras"]).status_code == 200, "con SOLO_LECTURA el enlace se sigue leyendo")
    check(adm_t.post("/api/tokens", json={"nombre": "x"}).status_code == 503, "pero no se crean enlaces")
    check(adm_t.delete(f"/api/tokens/{_tk_vivo['id']}").status_code == 503, "ni se revocan")
finally:
    server.SOLO_LECTURA = _ant_sl2

# --- Campamento 9: varias wallets (idea 156)
cxv = server.connect()
check(adm.get("/api/wallets").get_json() == [] and luz.get("/api/wallets").status_code == 200 and anon.get("/api/wallets").status_code == 401, "al principio no hay más wallets; la ven todos con sesión")
check(luz.post("/api/wallets", json={"nombre": "Ledger"}).status_code == 403 and luz.delete("/api/wallets/1").status_code == 403, "un lector no crea ni archiva wallets")
for malo in ({}, {"nombre": ""}, {"nombre": "   "}, {"nombre": 5}, {"nombre": "x" * 25}, {"nombre": "<b>x</b>"}, {"nombre": "mi WALLET"}):
    check(adm.post("/api/wallets", json=malo).status_code == 400, f"nombre de wallet rechazado: {malo}")
r = adm.post("/api/wallets", json={"nombre": "  Ledger   frío "})
wl = r.get_json()
check(r.status_code == 201 and wl["nombre"] == "Ledger frío" and wl["sats"] == 0 and wl["archivada"] is False, f"se crea una wallet {r.data}")
check(adm.post("/api/wallets", json={"nombre": "LEDGER FRÍO"}).status_code == 400, "no se repite el nombre (sin importar mayúsculas)")
_E0 = server.sats_en_exchange(cxv)
_p0 = server.saldos_wallets(server.traslados_vigentes(cxv)).get(0, 0)
check(_E0 > 5000, f"hay sats suficientes en el exchange para probar ({_E0})")
r = adm.post("/api/traslados", json={"fecha": today, "sats": 1000, "sentido": "a_wallet", "wallet_id": wl["id"]})
check(r.status_code == 201 and r.get_json()["wallet_id"] == wl["id"], f"traslado a la otra wallet {r.data}")
tr_l = r.get_json()
check(next(t for t in adm.get("/api/traslados").get_json() if t["id"] == tr_l["id"])["wallet_id"] == wl["id"]
      and all(t["wallet_id"] is None for t in adm.get("/api/traslados").get_json() if t["id"] != tr_l["id"]), "la lista de traslados dice a qué wallet va cada uno (null = la principal)")
check(adm.get("/api/wallets").get_json()[0]["sats"] == 1000, "la wallet muestra lo que tiene")
check(server.sats_en_exchange(cxv) == _E0 - 1000, "el exchange baja con lo que hay en cualquier wallet")
for malo in (99999, "x", 1.5, True, [1]):
    check(adm.post("/api/traslados", json={"fecha": today, "sats": 1, "wallet_id": malo}).status_code == 400, f"wallet_id inválido: {malo!r}")
# cada wallet se valida sola: no se saca de una lo que hay en otra
r = adm.post("/api/traslados", json={"fecha": today, "sats": _p0 + 1, "sentido": "a_exchange"})
check(r.status_code == 400 and "«Mi wallet»" in r.get_json()["error"], f"la principal no puede sacar más de lo que tiene aunque la otra tenga {r.data}")
r = adm.post("/api/traslados", json={"fecha": today, "sats": 1001, "sentido": "a_exchange", "wallet_id": wl["id"]})
check(r.status_code == 400 and "Ledger frío" in r.get_json()["error"], f"y la otra tampoco, con su nombre en el mensaje {r.data}")
r = adm.post("/api/traslados", json={"fecha": today, "sats": _E0, "sentido": "a_wallet", "wallet_id": wl["id"]})
check(r.status_code == 400 and "en total" in r.get_json()["error"], f"entre todas las wallets no hay más sats que el saldo {r.data}")
check(lec_t.post("/api/traslados", json={"fecha": today, "sats": 1, "wallet_id": wl["id"]}).status_code == 403, "un lector no anota traslados")
# renombrar: solo el admin; no se repite el nombre (ni el de la principal); los traslados la siguen por su id
check(luz.patch(f"/api/wallets/{wl['id']}", json={"nombre": "Otro"}).status_code == 403, "un lector no renombra wallets")
check(adm.patch(f"/api/wallets/{wl['id']}", json={"nombre": ""}).status_code == 400 and adm.patch(f"/api/wallets/{wl['id']}", json={"nombre": "<b>"}).status_code == 400, "un nombre inválido no se acepta al renombrar")
check(adm.patch(f"/api/wallets/{wl['id']}", json={"nombre": "mi WALLET"}).status_code == 400, "no se puede llamar como la principal")
check(adm.patch("/api/wallets/9999", json={"nombre": "Nada"}).status_code == 404, "renombrar una wallet que no existe")
r = adm.patch(f"/api/wallets/{wl['id']}", json={"nombre": "  Ledger   Frío 2 "})
check(r.status_code == 200 and r.get_json()["nombre"] == "Ledger Frío 2" and [w["nombre"] for w in adm.get("/api/wallets").get_json()][0] == "Ledger Frío 2", f"se renombra {r.data}")
check(adm.patch(f"/api/wallets/{wl['id']}", json={"nombre": "LEDGER FRÍO 2"}).status_code == 200, "cambiar solo mayúsculas de su propio nombre sí se puede")
check(adm.patch(f"/api/wallets/{wl['id']}", json={"nombre": "Ledger frío"}).status_code == 200, "vuelve a su nombre")
check("wallet_renombrada" in {a["accion"] for a in adm.get("/api/auditoria").get_json()}, "renombrar queda en el historial")
# archivar: solo sin sats; luego ya no recibe traslados, pero su historia se queda
r = adm.delete(f"/api/wallets/{wl['id']}")
check(r.status_code == 409 and "1,000" in r.get_json()["error"], f"con sats no se archiva {r.data}")
check(adm.post("/api/traslados", json={"fecha": today, "sats": 1000, "sentido": "a_exchange", "wallet_id": wl["id"]}).status_code == 201, "se devuelven los sats al exchange")
check(adm.delete(f"/api/wallets/{wl['id']}").status_code == 204 and adm.delete(f"/api/wallets/{wl['id']}").status_code == 404, "ahora sí se archiva (una sola vez)")
r = adm.post("/api/traslados", json={"fecha": today, "sats": 1, "wallet_id": wl["id"]})
check(r.status_code == 400 and r.get_json().get("revisar_saldos") is True, "una wallet archivada ya no recibe traslados y se actualizan las opciones")
check(adm.get("/api/wallets").get_json()[0]["archivada"] is True, "pero se sigue viendo (para nombrar sus traslados viejos)")
# anular un traslado a otra wallet del que no dependen otros funciona; y el chequeo contable sigue limpio
check(server.chequeo_contable(cxv) == [], "el chequeo contable no ve problemas con varias wallets")
check({a["accion"] for a in adm.get("/api/auditoria").get_json()} >= {"wallet_creada", "wallet_archivada"}, "crear y archivar wallets quedan en el historial")
# CSV: la columna wallet sale y entra; una wallet nueva en el archivo se crea; repetir no duplica
_csvw = adm.get("/api/traslados.csv").get_data(as_text=True)
check(_csvw.splitlines()[0].endswith(",wallet,wallet_destino,comision,referencia,wallet_ref,wallet_archivada,wallet_destino_ref,wallet_destino_archivada,comision_ref") and "Ledger frío" in _csvw, "el CSV de traslados lleva la wallet")
_h2 = {"Content-Type": "text/csv"}
_mas = "fecha,sats,sentido,txid,nota,wallet\n" + f"{today},700,a_wallet,,del archivo,Trezor\n{today},300,a_wallet,,otro,mi wallet\n{today},50,a_wallet,,,Ledger frío\n"
r = adm.post("/api/traslados/import", data=_mas, headers=_h2)
_j = r.get_json()
check(r.status_code == 200 and _j["nuevos"] == 2 and _j["wallets_creadas"] == ["Trezor"] and len(_j["omitidos"]) == 1 and "archivada" in _j["omitidos"][0], f"importa con wallets: crea Trezor, la principal por nombre y omite la archivada {_j}")
r = adm.post("/api/traslados/import", data=_mas, headers=_h2)
check(r.get_json()["nuevos"] == 0 and r.get_json()["repetidos"] == 2, f"importar de nuevo no duplica {r.get_json()}")
check([w["nombre"] for w in adm.get("/api/wallets").get_json()] == ["Ledger frío", "Trezor"] and adm.get("/api/wallets").get_json()[1]["sats"] == 700, "Trezor existe y tiene 700")
# un CSV sin columna wallet entra como siempre (a la principal)
r = adm.post("/api/traslados/import", data=f"fecha,sats,sentido,txid,nota\n{today},11,a_wallet,,vieja\n", headers=_h2)
check(r.get_json()["nuevos"] == 1 and next(t for t in adm.get("/api/traslados").get_json() if t["nota"] == "vieja")["wallet_id"] is None, "un CSV de antes (sin wallet) entra en la principal")
# si el archivo deja alguna wallet en negativo, se rechaza entero y no deja wallets a medias
r = adm.post("/api/traslados/import", data=f"fecha,sats,sentido,txid,nota,wallet\n{today},5000,a_exchange,,,Nueva rara\n", headers=_h2)
check(r.status_code == 400 and "No se importó nada" in r.get_json()["error"] and "Nueva rara" not in [w["nombre"] for w in adm.get("/api/wallets").get_json()], "un archivo que no cuadra no crea wallets")
# tope de wallets (5 activas además de la principal)
for i in range(3, 7):  # Trezor + estas cuatro = 5 activas (la archivada no cuenta)
    check(adm.post("/api/wallets", json={"nombre": f"Extra {i}"}).status_code == 201, f"wallet activa {i - 1} de 5")
check(adm.post("/api/wallets", json={"nombre": "Extra 7"}).status_code == 400, "la sexta activa se rechaza")
r = adm.post("/api/traslados/import", data=f"fecha,sats,sentido,txid,nota,wallet\n{today},10,a_wallet,,,Otra más\n", headers=_h2)
check(r.get_json()["nuevos"] == 0 and "no se crea" in r.get_json()["omitidos"][0], "importar tampoco pasa del tope")
check("wallet_id" in {r[1] for r in cxv.execute("PRAGMA table_info(traslados)")}, "la migración añadió traslados.wallet_id")

# --- Carga rápida: la página pide por adelantado (modulepreload) todos los módulos que va a importar, cada uno con su versión
import re as _re2
def _grafo_js(raiz):
    visto, cola = [], [raiz]
    while cola:
        f = cola.pop(0)
        if f in visto:
            continue
        visto.append(f)
        cola += _re2.findall(r"""(?:from|import)\s*['"]\./([\w-]+\.js)['"]""", open(os.path.join(server.ESTATICOS, f)).read())
    return visto
check(anon.get("/ambiente").status_code == 302, "la pantalla de visitas respeta la sesión")
_amb = adm.get("/ambiente")
check(_amb.status_code == 200 and "no-store" in _amb.headers["Cache-Control"], "el paisaje se sirve con sesión y sin caché")
for _pantalla in ("ambiente.js", "visita.js"):
    check(not set(_grafo_js(_pantalla)).intersection({"app.js", "estado.js", "cuenta.js", "tv.js", "datos.js"}),
          f"{_pantalla} no importa el libro")
for _pag, _raiz in (("/", "app.js"), ("/login", "login.js"), ("/ambiente", "ambiente.js"), ("/visita", "visita.js")):
    _cl = anon if _pag in ("/login", "/visita") else adm
    _html = _cl.get(_pag).get_data(as_text=True)
    _pre = _re2.findall(r'<link rel="modulepreload" href="/([\w-]+\.js)\?v=[0-9a-f]+">', _html)
    check(sorted(_pre) == sorted(m for m in _grafo_js(_raiz) if m != _raiz), f"{_pag}: modulepreload de todos los módulos con su versión ({len(_pre)})")
# Lo primero que corre (la cifra) no espera por las cuentas grandes: basta con el módulo pequeño.
check("lib.js" not in _grafo_js("saldo.js"), "la cifra se pinta sin bajar lib.js")

# --- Campamento 15A: mensajes en la bandera y cartas selladas
check(len(sql("SELECT name FROM sqlite_master WHERE name IN ('mensajes_bandera', 'capsulas')")) == 2, "las tablas de mensajes y cápsulas existen (migraciones 12 y 13)")
_saldo = server.saldo_actual(server.connect())
_arriba = next(10**n for n in range(5, 13) if 10**n > _saldo)   # un campamento que aún no alcanzas
_abajo = next(10**n for n in range(5, 13) if 10**(n + 1) > _saldo and 10**n <= _saldo)  # uno que ya pasaste
check(adm.get("/api/mensajes").get_json() == [] and luz.get("/api/mensajes").status_code == 200 and anon.get("/api/mensajes").status_code == 401, "al principio no hay mensajes; los ven todos con sesión")
check(luz.put(f"/api/mensajes/{_abajo}", json={"texto": "hola"}).status_code == 403, "un lector no escribe mensajes")
for malo in (5, 100001, 10**13, 0):
    check(adm.put(f"/api/mensajes/{malo}", json={"texto": "hola"}).status_code == 400, f"campamento inválido: {malo}")
check(adm.put(f"/api/mensajes/{_abajo}", json={"texto": "x" * 161}).status_code == 400 and adm.put(f"/api/mensajes/{_abajo}", json={"texto": 5}).status_code == 400, "mensaje demasiado largo o no es texto")
r = adm.put(f"/api/mensajes/{_abajo}", json={"texto": "  Para   mis hijos:\n  sigan subiendo  "})
check(r.status_code == 200 and r.get_json()["texto"] == "Para mis hijos: sigan subiendo", f"se guarda en una línea y sin espacios de sobra {r.data}")
for sin_texto in ({}, [], {"incompleto": True}, {"texto": "\u200b"}):
    check(adm.put(f"/api/mensajes/{_abajo}", json=sin_texto).status_code == 400, "un envío incompleto no puede borrar el mensaje de la bandera")
check(adm.put(f"/api/mensajes/{_arriba}", json={"texto": "Sorpresa para cuando llegues"}).status_code == 200, "un mensaje en un campamento por alcanzar")
_m_adm = {m["hito"]: m for m in adm.get("/api/mensajes").get_json()}
_m_luz = {m["hito"]: m for m in luz.get("/api/mensajes").get_json()}
check(_m_adm[_arriba]["texto"] == "Sorpresa para cuando llegues" and _m_adm[_arriba]["sellado"] is False, "el dueño ve todo")
check(_m_luz[_abajo]["texto"] == "Para mis hijos: sigan subiendo" and _m_luz[_abajo]["sellado"] is False, "un lector ve el de un campamento ya alcanzado")
check(_m_luz[_arriba]["texto"] is None and _m_luz[_arriba]["sellado"] is True and "Sorpresa" not in luz.get("/api/mensajes").get_data(as_text=True), "pero el de uno por alcanzar llega sellado: sin texto")
check(len(audit("mensaje_bandera")) == 2, "los mensajes quedan en la auditoría")
check(adm.put(f"/api/mensajes/{_arriba}", json={"texto": ""}).status_code == 200 and _arriba not in {m["hito"] for m in adm.get("/api/mensajes").get_json()}, "un mensaje vacío lo borra")

check(adm.get("/api/capsulas").get_json() == [] and luz.get("/api/capsulas").status_code == 200 and anon.get("/api/capsulas").status_code == 401, "al principio no hay cartas; las ven todos con sesión")
_fut = (date.today() + timedelta(days=30)).isoformat()
check(anon.post("/api/capsulas", json={"texto": "hola", "abre_fecha": _fut}).status_code == 401 and luz.delete("/api/capsulas/1").status_code == 404, "sin sesión no se sella nada, y no se anula lo que no hay")
for malo in ({}, {"texto": "hola"}, {"texto": "hola", "abre_fecha": _fut, "abre_sats": _saldo + 5}, {"texto": "", "abre_fecha": _fut}, {"texto": "   ", "abre_fecha": _fut},
             {"texto": 5, "abre_fecha": _fut}, {"texto": "x" * 1001, "abre_fecha": _fut}, {"texto": "hola", "abre_fecha": today},
             {"texto": "hola", "abre_fecha": "2020-01-01"}, {"texto": "hola", "abre_fecha": "ayer"}, {"texto": "hola", "abre_fecha": (date.today() + timedelta(days=366 * 41)).isoformat()},
             {"texto": "hola", "abre_sats": _saldo}, {"texto": "hola", "abre_sats": True}, {"texto": "hola", "abre_sats": "9"}, {"texto": "hola", "abre_sats": 21_000_000 * 10**8 + 1}):
    check(adm.post("/api/capsulas", json=malo).status_code == 400, f"carta rechazada: {str(malo)[:60]}")
_carta = "Querida familia:\n\n\n\nSi leen esto, ya llegamos lejos.\nCon cariño, papá"
r = adm.post("/api/capsulas", json={"texto": _carta, "abre_fecha": _fut})
c_f = r.get_json()
check(r.status_code == 201 and c_f["abierta"] is False and c_f["texto"] is None and c_f["mia"] and c_f["anota"], f"se sella una carta con fecha {r.data}")
r = adm.post("/api/capsulas", json={"texto": "Para cuando llegues a esa altura", "abre_sats": _saldo + 1000})
c_s = r.get_json()
check(r.status_code == 201 and c_s["abierta"] is False and c_s["abre_sats"] == _saldo + 1000, f"y otra con un saldo {r.data}")
_l = {c["id"]: c for c in luz.get("/api/capsulas").get_json()}
check(_l[c_f["id"]]["texto"] is None and _l[c_s["id"]]["texto"] is None and _l[c_f["id"]]["abierta"] is False, "un lector ve que hay cartas selladas pero no lo que dicen")
check("querida familia" not in luz.get("/api/capsulas").get_data(as_text=True).lower() and "Para cuando llegues" not in luz.get("/api/capsulas").get_data(as_text=True), "el texto no viaja en la respuesta")
check(all(c["texto"] is None for c in adm.get("/api/capsulas").get_json()) and "familia" not in adm.get("/api/capsulas").get_data(as_text=True), "ni a quien la escribió: sellada está sellada (573)")
_g = sql("SELECT texto FROM capsulas WHERE id = ?", (c_f["id"],))[0][0]
check(_g.count("\n\n\n") == 0 and "Con cariño" in _g, "y se guarda entera, sin renglones vacíos de más")
_au = [dict(a) for a in audit("capsula_sellada")]
check(len(_au) == 2 and all("largo" in a["despues"] and "Querida" not in a["despues"] for a in _au), "la auditoría guarda el largo, no la carta")
# una carta que ya llegó a su fecha, y otra a cuyo saldo ya llegaste, se abren y se leen
_cx = server.connect()
_cx.execute("INSERT INTO capsulas (texto, abre_fecha, creado, autor) VALUES ('Ya es hora', '2020-01-01', 1, 'Daf3r')")
_cx.execute("INSERT INTO capsulas (texto, abre_sats, creado, autor) VALUES ('Llegaste', 1, 1, 'Daf3r')")
_cx.commit(); _cx.close()
_l = luz.get("/api/capsulas").get_json()
_ab = {c["texto"]: c for c in _l if c["abierta"]}
check(set(_ab) == {"Ya es hora", "Llegaste"} and all(c["abierta_ts"] for c in _ab.values()), "las cartas cuya fecha o saldo ya llegó se abren para todos y queda anotado cuándo")
check(adm.delete(f"/api/capsulas/{next(c['id'] for c in _l if c['texto'] == 'Ya es hora')}").status_code == 409, "una carta ya abierta no se anula (es parte de la historia)")
check(adm.delete("/api/capsulas/99999").status_code == 404, "anular una carta que no existe")
check(adm.delete(f"/api/capsulas/{c_f['id']}").status_code == 204 and c_f["id"] not in {c["id"] for c in adm.get("/api/capsulas").get_json()}, "una carta aún sellada sí se anula")
check(sql("SELECT anulada_ts FROM capsulas WHERE id = ?", (c_f["id"],))[0][0] is not None and len(audit("capsula_anulada")) == 1, "queda la fila y el rastro")
# (573) cada quien con la suya: un lector sella, y solo quien la selló la anula y la vuelve a sellar
r = luz.post("/api/capsulas", json={"texto": "Una carta de la lectora", "abre_fecha": _fut})
c_l = r.get_json()
check(r.status_code == 201 and c_l["mia"] and not c_l["anota"] and c_l["texto"] is None, f"un lector sella la suya {r.data}")
_v = {c["id"]: c for c in adm.get("/api/capsulas").get_json()}
check(_v[c_l["id"]]["mia"] is False and _v[c_l["id"]]["autor"] == c_l["autor"] and "lectora" not in adm.get("/api/capsulas").get_data(as_text=True), "los demás ven de quién es, no lo que dice")
check(adm.delete(f"/api/capsulas/{c_l['id']}").status_code == 403 and luz.delete(f"/api/capsulas/{c_s['id']}").status_code == 403, "nadie anula la de otro, tampoco el dueño")
check(luz.delete(f"/api/capsulas/{c_l['id']}").status_code == 204, "la suya sí")
check(adm.post(f"/api/capsulas/{c_l['id']}/sellar").status_code == 404 and luz.post(f"/api/capsulas/{c_s['id']}/sellar").status_code == 404, "ni la vuelve a sellar otro, ni se repite una que no se anuló")
r = luz.post(f"/api/capsulas/{c_l['id']}/sellar")
check(r.status_code == 201 and r.get_json()["id"] != c_l["id"] and r.get_json()["texto"] is None and r.get_json()["abre_fecha"] == _fut, "deshacer: se sella otra igual sin que el texto viaje")
check(sql("SELECT texto FROM capsulas WHERE id = ?", (r.get_json()["id"],))[0][0] == "Una carta de la lectora", "con el mismo texto")
_cx = server.connect()
_cx.execute("UPDATE capsulas SET anulada_ts = anulada_ts - 700 WHERE id = ?", (c_l["id"],))
_cx.commit(); _cx.close()
check(luz.post(f"/api/capsulas/{c_l['id']}/sellar").status_code == 404, "pasado un rato ya no")
check(luz.delete(f"/api/capsulas/{r.get_json()['id']}").status_code == 204, "y se anula otra vez")
# el tope de cartas selladas a la vez
_n = 0
while _n < 30:
    r = adm.post("/api/capsulas", json={"texto": f"carta {_n}", "abre_fecha": _fut})
    if r.status_code != 201:
        break
    _n += 1
check(r.status_code == 400 and "selladas" in r.get_json()["error"] and 15 <= _n <= server.MAX_CAPSULAS, f"hay un tope de cartas selladas a la vez ({_n})")
check(luz.post("/api/capsulas", json={"texto": "otra", "abre_fecha": _fut}).status_code == 201, "el tope es de cada quien")
check(server.version_esquema(server.connect()) >= 13, "la base está al menos en la migración 13")

# --- Campamento 15B: la apacheta (piedritas de los lectores) y los cumpleaños
check(len(sql("SELECT name FROM sqlite_master WHERE name = 'piedritas'")) == 1 and "cumple" in [r[1] for r in sql("PRAGMA table_info(usuarios)")], "la tabla de piedritas y la columna del cumpleaños existen (migraciones 14 y 15)")
_vig = [c for c in adm.get("/api/compras").get_json() if c["tipo"] == "compra"]
_c1, _c2 = _vig[-1]["id"], _vig[-2]["id"]
_venta = next((c["id"] for c in adm.get("/api/compras").get_json() if c["tipo"] == "venta"), None)
check(adm.get("/api/piedritas").get_json() == [] and luz.get("/api/piedritas").status_code == 200 and anon.get("/api/piedritas").status_code == 401, "al principio no hay piedritas; las ven todos con sesión")
check(adm.post(f"/api/piedritas/{_c1}").status_code == 403, "el dueño no se deja piedritas a sí mismo")
check(anon.post(f"/api/piedritas/{_c1}").status_code in (401, 403), "sin sesión no se deja una piedrita")
check(luz.post("/api/piedritas/999999").status_code == 404, "una compra que no existe")
if _venta:
    check(luz.post(f"/api/piedritas/{_venta}").status_code == 404, "una venta o gasto no recibe piedritas")
r = luz.post(f"/api/piedritas/{_c1}")
check(r.status_code == 201 and r.get_json()["quien"] == "Luz" and r.get_json()["compra_id"] == _c1, f"un lector deja una piedrita {r.data}")
check(luz.post(f"/api/piedritas/{_c1}").status_code == 200, "repetirla no hace nada (una por persona y compra)")
check([p["quien"] for p in adm.get("/api/piedritas").get_json()] == ["Luz"] and len(luz.get("/api/piedritas").get_json()) == 1, "la ven todos, con quién la dejó")
check(luz.post(f"/api/piedritas/{_c2}").status_code == 201 and len(adm.get("/api/piedritas").get_json()) == 2, "una piedrita en otra compra")
check(luz.delete(f"/api/piedritas/{_c2}").status_code == 204 and luz.delete(f"/api/piedritas/{_c2}").status_code == 404 and len(adm.get("/api/piedritas").get_json()) == 1, "se puede quitar la propia (una sola vez)")
check(adm.delete(f"/api/piedritas/{_c1}").status_code == 404, "el dueño no quita las de otros desde ahí")
# una compra anulada ya no muestra sus piedritas
_cx = adm.post("/api/compras", json={"fecha": today, "monto": 10, "sats": 15000}).get_json()["id"]
luz.post(f"/api/piedritas/{_cx}")
check(any(p["compra_id"] == _cx for p in adm.get("/api/piedritas").get_json()), "la piedrita de una compra nueva aparece")
adm.delete(f"/api/compras/{_cx}")
check(not any(p["compra_id"] == _cx for p in adm.get("/api/piedritas").get_json()), "al anular la compra, su piedrita deja de verse")
# el aviso push al dueño (categoría «piedrita»)
check("piedrita" in push.categorias_de("admin") and "piedrita" not in push.categorias_de("lector"), "«Piedritas de tu familia» es un aviso del dueño")
# cumpleaños
check(adm.get("/api/cumples").get_json() == [] and luz.get("/api/cumples").status_code == 200, "al principio nadie puso su cumpleaños")
for malo in ("3-14", "13-01", "02-30", "00-10", "xx", 314, "2026-03-14", "03/14"):
    check(luz.put("/api/yo/cumple", json={"cumple": malo}).status_code == 400, f"cumpleaños rechazado: {malo!r}")
r = luz.put("/api/yo/cumple", json={"cumple": "03-14"})
check(r.status_code == 200 and r.get_json()["cumple"] == "03-14" and luz.get("/api/yo").get_json()["cumple"] == "03-14", f"un lector pone su cumpleaños {r.data}")
for sin_campo in ({}, [], {"dia": 12}):
    check(luz.put("/api/yo/cumple", json=sin_campo).status_code == 400, "un envío incompleto no puede quitar el cumpleaños")
check(luz.get("/api/yo").get_json()["cumple"] == "03-14", "el cumpleaños se mantiene hasta que se quite expresamente")
check(adm.put("/api/yo/cumple", json={"cumple": "02-29"}).status_code == 200, "el 29 de febrero vale")
check(adm.get("/api/cumples").get_json() == [{"nombre": "Daf3r", "cumple": "02-29"}, {"nombre": "Luz", "cumple": "03-14"}] and anon.get("/api/cumples").status_code == 401, "la familia ve los cumpleaños (solo nombre, mes y día)")
check(luz.put("/api/yo/cumple", json={"cumple": None}).status_code == 200 and luz.get("/api/yo").get_json()["cumple"] is None and len(adm.get("/api/cumples").get_json()) == 1, "se puede quitar")
check(server.version_esquema(server.connect()) >= 15, "la base está al menos en la migración 15")

# --- Campamento 574: el osito de cada quien (idea 22). Cada persona escoge un vecino del pueblo, su ropa y su casa; un vecino es de una sola.
_js_o = open(os.path.join(server.ESTATICOS, "ositos-familia.js"), encoding="utf-8").read()
def _claves(nombre: str) -> list[str]:
    return re.findall(r"(\w+): (?:\[|')", re.search(rf"export const {nombre} = \{{(.*?)\n\}};", _js_o, re.S).group(1))
check(_claves("OSITOS") == list(server.OSITOS) and _claves("ROPAS") == list(server.ROPAS) and _claves("CASAS") == list(server.CASAS), "(574) el servidor y la app conocen los mismos ositos, ropas y casas")
check(adm.get("/api/ositos").get_json() == [] and anon.get("/api/ositos").status_code == 401 and anon.put("/api/yo/osito", json={"quien": "abuela"}).status_code == 401, "(574) al principio nadie escogió, y sin sesión no se ve")
_o = {"quien": "maestra", "ropa": "lila", "casa": "rosada"}
for malo in ({}, [], {"ropa": "lila"}, {**_o, "quien": "guia"}, {**_o, "quien": 3}, {**_o, "quien": ["maestra"]}, {**_o, "ropa": "<b>"}, {**_o, "ropa": None}, {**_o, "ropa": ["lila"]}, {**_o, "casa": "iglesia"}, {"quien": "maestra"}):
    check(luz.put("/api/yo/osito", json=malo).status_code == 400, f"(574) osito rechazado: {malo!r}")
r = luz.put("/api/yo/osito", json=_o)
check(r.status_code == 200 and r.get_json() == _o and adm.get("/api/ositos").get_json() == [{"nombre": "Luz", **_o}], f"(574) una lectora escoge el suyo y lo ve la familia {r.data}")
r = adm.put("/api/yo/osito", json={"quien": "maestra", "casa": "blanca"})
check(r.status_code == 409 and r.get_json()["error"] == "La maestra ya es de Luz. Escoge otro osito." and len(adm.get("/api/ositos").get_json()) == 1, f"(574) un vecino es de una sola persona {r.data}")
check(adm.put("/api/yo/osito", json={"quien": "cartero", "casa": "rosada"}).get_json() == {"quien": "cartero", "ropa": "suya", "casa": "rosada"}, "(574) sin ropa, la de siempre; y una casa puede ser de dos")
check(luz.put("/api/yo/osito", json={**_o, "quien": "osezna"}).status_code == 200 and [x["quien"] for x in adm.get("/api/ositos").get_json()] == ["cartero", "osezna"], "(574) se cambia de osito sin dejar el anterior ocupado")
check(luz.put("/api/yo/osito", json={**_o, "quien": "cartero"}).status_code == 409 and [x["quien"] for x in adm.get("/api/ositos").get_json()] == ["cartero", "osezna"], "(574) si el nuevo ya es de alguien, conserva el suyo")
_cx = server.connect(); _cx.execute("UPDATE usuarios SET activo = 0 WHERE nombre = 'Luz'"); _cx.commit()
check([x["nombre"] for x in adm.get("/api/ositos").get_json()] == ["Daf3r"], "(574) una cuenta inactiva no sale en el pueblo")
check(adm.put("/api/yo/osito", json={"quien": "osezna", "casa": "plaza"}).status_code == 200, "(574) y su osito queda libre")
_cx.execute("UPDATE usuarios SET activo = 1 WHERE nombre = 'Luz'"); _cx.commit()
check(sql("PRAGMA table_info(ositos)") and [c[1] for c in sql("PRAGMA table_info(ositos)")] == ["usuario_id", "quien", "ropa", "casa"] and not [x for x in audit() if "osito" in x["accion"]], "(574) no se guarda cuándo se escogió")
check(adm.put("/api/yo/osito", json={"quien": None}).get_json() == {"quien": None} and adm.get("/api/ositos").get_json() == [], "(574) se puede dejar libre")
_cx.execute("DROP TABLE ositos"); _cx.execute("DELETE FROM esquema WHERE version = 28"); _cx.commit()
check(server.migrar(_cx) == [28] and server.migrar(_cx) == [] and adm.get("/api/ositos").get_json() == [], "(574) la migración 28 es idempotente"); _cx.close()

# --- Campamento 19 (1/4): el Diario llega el domingo (idea 20). Para todos, apagado por defecto, a las 18:00 del domingo y sin cifras.
check("diario" in push.categorias_de("lector") and "diario" in push.categorias_de("admin") and push.CATEGORIAS["diario"]["defecto"] is False,
      "«El Diario del domingo» es para toda la familia y nace apagado")
EP_D1 = "https://fcm.googleapis.com/fcm/send/diario-luz"                   # lectora, con el Diario
EP_D2 = "https://updates.push.services.mozilla.com/wpush/v2/diario-admin"  # el dueño, con el Diario
EP_D3 = "https://fcm.googleapis.com/fcm/send/diario-apagado"               # lectora, sin el Diario
EP_D4 = "https://fcm.googleapis.com/fcm/send/diario-dormido"               # lectora, con el Diario, pero a las 18:00 sus avisos duermen
for _c, _ep in ((luz, EP_D1), (adm, EP_D2), (luz, EP_D3), (luz, EP_D4)):
    _r = _c.post("/api/push/suscribir", json=_sus(_ep))
    check(_r.status_code == 200 and ("diario", False) in [(x["id"], x["activo"]) for x in _r.get_json()["categorias"]], f"el Diario sale apagado al suscribirse {_ep[-14:]}")
check(luz.put("/api/push/prefs", json={"endpoint": EP_D1, "prefs": {"diario": True}}).status_code == 200
      and adm.put("/api/push/prefs", json={"endpoint": EP_D2, "prefs": {"diario": True}}).status_code == 200, "una lectora y el dueño encienden el Diario")
check(luz.put("/api/push/prefs", json={"endpoint": EP_D4, "horario": {"desde": 6, "hasta": 17}, "prefs": {"diario": True}}).status_code == 200, "y otra con avisos de 6:00 a 17:00")
_cx = server.connect()
_cx.execute("DELETE FROM meta WHERE clave = 'aviso_diario'"); _cx.execute("DELETE FROM avisos_pendientes"); _cx.commit()
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 14, 18, 30, tzinfo=ritmo.ZONA)  # sábado
check(avisos._diario(_cx) is False and not enviados, "el sábado no sale el Diario")
push.ahora = lambda: _dtm(2026, 11, 15, 17, 59, tzinfo=ritmo.ZONA)  # domingo, un minuto antes
check(avisos._diario(_cx) is False and not enviados, "el domingo antes de las 18:00 tampoco")
push.ahora = lambda: _dtm(2026, 11, 15, 18, 2, tzinfo=ritmo.ZONA)
check(avisos._diario(_cx) is True and _a_quien() == sorted([EP_D1, EP_D2]), f"el domingo a las 18:00 llega a quien lo encendió y está despierto {_a_quien()}")
_pd = enviados[0][1]
_movs = [(r["fecha"], r["id"], r["tipo"], r["sats"]) for r in _cx.execute(f"SELECT fecha, id, tipo, sats FROM compras WHERE {server.VIGENTES}")]
check(_pd["titulo"] == "El Diario del domingo" and _pd["cuerpo"] == ritmo.aviso_diario(_movs, date(2026, 11, 15)) and _pd["etiqueta"] == "diario-2026-11-15",
      f"dice el titular del Diario de ese domingo {_pd}")
check(not re.search(r"\d", _pd["titulo"] + _pd["cuerpo"]) and all(not re.search(r"\d", t) for t in ritmo.AVISO_DIARIO.values()), "el aviso no lleva ninguna cifra")
check("acciones" not in _pd, "el Diario no trae botones")
_sid4 = sql("SELECT id FROM suscripciones WHERE endpoint = ?", (EP_D4,))[0][0]
check([tuple(r) for r in sql("SELECT categoria, sus_id, cuerpo FROM avisos_pendientes")] == [("diario", _sid4, _pd["cuerpo"])], "al que duerme se le guarda, a su nombre")
enviados.clear()
check(avisos._diario(_cx) is False and not enviados, "una sola vez por domingo")
push.ahora = lambda: _dtm(2026, 11, 15, 23, 50, tzinfo=ritmo.ZONA)
check(avisos._diario(_cx) is False and not enviados, "tampoco más tarde ese domingo")
push.ahora = lambda: _dtm(2026, 11, 16, 6, 5, tzinfo=ritmo.ZONA)  # lunes: el dormido despierta
push.vaciar_pendientes(_cx)
check(_a_quien() == [EP_D4] and enviados[0][1]["cuerpo"] == _pd["cuerpo"], f"el que dormía lo recibe al despertar {enviados}")
check(avisos._diario(_cx) is False, "el lunes no hay Diario nuevo")
# El domingo siguiente vuelve; quien apagó la categoría mientras dormía no lo recibe (lo guardado se descarta)
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 22, 18, 0, tzinfo=ritmo.ZONA)
check(avisos._diario(_cx) is True and _a_quien() == sorted([EP_D1, EP_D2]), "el domingo siguiente sale otra vez")
luz.put("/api/push/prefs", json={"endpoint": EP_D4, "prefs": {"diario": False}})
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 23, 6, 5, tzinfo=ritmo.ZONA)
push.vaciar_pendientes(_cx)
check(not enviados and not sql("SELECT 1 FROM avisos_pendientes WHERE categoria = 'diario'"), "si apagó el Diario mientras dormía, lo guardado se descarta")
# Sin compras no hay Diario ni aviso
check(ritmo.aviso_diario([], date(2026, 11, 15)) is None and ritmo.aviso_diario([("2026-11-10", 1, "venta", 5)], date(2026, 11, 15)) is None, "sin compras no hay Diario")
_orig_av = ritmo.aviso_diario
ritmo.aviso_diario = lambda movs, hoy: None
enviados.clear()
push.ahora = lambda: _dtm(2026, 11, 29, 18, 0, tzinfo=ritmo.ZONA)
check(avisos._diario(_cx) is False and not enviados and server._meta(_cx, "aviso_diario") == "2026-11-29", "una semana sin Diario no avisa (y no lo vuelve a intentar)")
ritmo.aviso_diario = _orig_av
_cx.close()
push.ahora = _de_dia

# --- Campamento 19 (3/4): el libro de cumbre (idea 18). Una firma por persona y campamento alcanzado; también la deja un lector.
check(len(sql("SELECT name FROM sqlite_master WHERE name = 'firmas'")) == 1 and server.version_esquema(server.connect()) >= 16, "la tabla del libro de cumbre existe (migración 16)")
_cx = server.connect(); server._m_firmas(_cx); server._m_firmas(_cx); _cx.commit()
check({r[1] for r in _cx.execute("PRAGMA table_info(firmas)")} == {"id", "hito", "usuario_id", "texto", "creado", "editado"}, "la migración 16 es idempotente (dos veces, la misma tabla)")
_cx.close()
_sal = server.saldo_actual(server.connect())
_ab = max(m for m in server.HITOS_MENSAJE if m <= _sal)   # un campamento al que el libro ya llegó
_ar = min(m for m in server.HITOS_MENSAJE if m > _sal)    # uno por alcanzar
check(adm.get("/api/firmas").get_json() == [] and luz.get("/api/firmas").status_code == 200 and anon.get("/api/firmas").status_code == 401, "al principio no hay firmas; las leen todos con sesión")
check(anon.put(f"/api/firmas/{_ab}", json={"texto": "hola"}).status_code in (401, 403), "sin sesión no se firma")
for _malo in (5, 250000, 10**13, 0):
    check(luz.put(f"/api/firmas/{_malo}", json={"texto": "hola"}).status_code == 400, f"campamento que no existe: {_malo}")
for _malo in ({}, {"texto": ""}, {"texto": "   \n "}, {"texto": 5}, {"texto": None}, {"texto": "x" * 81}, {"texto": "🙂" * 81}, [1]):
    check(luz.put(f"/api/firmas/{_ab}", json=_malo).status_code == 400, f"firma rechazada: {str(_malo)[:40]}")
_r = luz.put(f"/api/firmas/{_ar}", json={"texto": "Ya casi"})
check(_r.status_code == 400 and "todavía no llega" in _r.get_json()["error"], "un campamento por alcanzar no se firma")
enviados.clear()
_r = luz.put(f"/api/firmas/{_ab}", json={"texto": "  Qué orgullo,\n  hijo  "})
_f = _r.get_json()
check(_r.status_code == 201 and _f["texto"] == "Qué orgullo, hijo" and _f["nueva"] is True and _f["mia"] is True and _f["quien"] == "Luz" and _f["hito"] == _ab,
      f"una lectora firma, en una línea y sin espacios de sobra {_r.data}")
_txt_push = [p["cuerpo"] for _e, p in enviados]
check(any(t == f"Luz firmó el libro de cumbre del campamento {ritmo.nombre_hito(_ab).replace(' sats', '')}." for t in _txt_push)
      and all(_e not in (EP_D1, EP_D3, EP_D4) for _e, _p in enviados), f"la primera firma de alguien avisa al dueño, y solo al dueño {_txt_push}")
check(all("Qué orgullo" not in t for t in _txt_push), "el aviso no lleva el texto de la firma")
enviados.clear()
_r = luz.put(f"/api/firmas/{_ab}", json={"texto": "Qué orgullo, hijo"})
check(_r.status_code == 200 and _r.get_json()["nueva"] is False and len(audit("firma")) == 1 and not enviados, "firmar igual otra vez no hace nada (ni audita ni avisa)")
_r = luz.put(f"/api/firmas/{_ab}", json={"texto": "Qué orgullo, hijo. Sigue así."})
_au = [dict(a) for a in audit("firma")]
check(_r.status_code == 200 and _r.get_json()["editado"] and len(_au) == 2 and json.loads(_au[-1]["antes"]) == {"texto": "Qué orgullo, hijo"}
      and json.loads(_au[-1]["despues"]) == {"texto": "Qué orgullo, hijo. Sigue así."} and _au[-1]["usuario"] == "Luz" and _au[-1]["entidad_id"] == _ab,
      "se puede reescribir la propia; la auditoría guarda lo de antes y lo de después")
check(not enviados, "reescribir no avisa a nadie")
check(sql("SELECT COUNT(*) FROM firmas WHERE usuario_id = (SELECT id FROM usuarios WHERE nombre = 'Luz')")[0][0] == 1, "una sola firma por persona y campamento")
# Otra lectora y el dueño también firman; cada quien ve cuál es la suya
check(ana.put(f"/api/firmas/{_ab}", json={"texto": "Aquí estuve 🙂"}).status_code == 201, "otra lectora firma el mismo campamento")
enviados.clear()
check(adm.put(f"/api/firmas/{_ab}", json={"texto": "Gracias por subir conmigo"}).status_code == 201 and not any("Daf3r firmó" in p["cuerpo"] for _e, p in enviados),
      "el dueño también firma (y no se avisa a sí mismo)")
_l = luz.get("/api/firmas").get_json()
check([f["quien"] for f in _l] == ["Luz", "Ana", "Daf3r"] and [f["mia"] for f in _l] == [True, False, False], f"las firmas, en el orden en que se firmaron, con la propia marcada {_l}")
check([f["mia"] for f in adm.get("/api/firmas").get_json()] == [False, False, True], "el dueño ve la suya marcada")
check(set(_l[0]) == {"id", "hito", "quien", "texto", "creado", "editado", "mia"}, "la firma no lleva datos de la cuenta (solo el nombre)")
# Caracteres raros: se guardan como texto (se pintan con textContent) y sin caracteres invisibles de control
_r = ana.put(f"/api/firmas/{_ab}", json={"texto": "<b>hola</b> ‮​mundo \U0001F642" + "x" * 3})
check(_r.status_code == 200 and _r.get_json()["texto"] == "<b>hola</b> mundo \U0001F642xxx", f"los caracteres de control se quitan y el resto queda como texto {_r.get_json()['texto']!r}")
check(ana.put(f"/api/firmas/{_ab}", json={"texto": "🙂" * 80}).status_code == 200, "80 caracteres (aunque sean emojis) valen")
# Borrar: la propia sí; la de otra persona, solo el dueño
_ids = {f["quien"]: f["id"] for f in luz.get("/api/firmas").get_json()}
check(ana.delete(f"/api/firmas/{_ab}/{_ids['Luz']}").status_code == 403, "una lectora no borra la firma de otra persona")
check(luz.delete(f"/api/firmas/{_ab}/{_ids['Daf3r']}").status_code == 403, "ni la del dueño")
check(luz.delete(f"/api/firmas/{_ar}/{_ids['Luz']}").status_code == 404, "la firma tiene que ser de ese campamento")
check(luz.delete(f"/api/firmas/{_ab}/{_ids['Luz']}").status_code == 204 and luz.delete(f"/api/firmas/{_ab}/{_ids['Luz']}").status_code == 404, "la propia se borra (una vez)")
check(adm.delete(f"/api/firmas/{_ab}/{_ids['Ana']}").status_code == 204, "el dueño quita la de otra persona")
_au = [dict(a) for a in audit("firma_borrada")]
check(len(_au) == 2 and json.loads(_au[0]["antes"])["de"] == "Luz" and _au[0]["usuario"] == "Luz" and json.loads(_au[1]["antes"]) == {"texto": "🙂" * 80, "de": "Ana"}
      and _au[1]["usuario"] == "Daf3r" and _au[1]["despues"] is None, "cada borrado queda en la auditoría, con de quién era y quién la quitó")
check([f["quien"] for f in luz.get("/api/firmas").get_json()] == ["Daf3r"], "quedan las que no se borraron")
check(luz.put(f"/api/firmas/{_ab}", json={"texto": "Volví a firmar"}).status_code == 201, "tras borrarla se puede firmar de nuevo")
# Dos personas a la vez, y la misma persona dos veces a la vez: nunca dos firmas suyas en el mismo campamento
import threading as _th
_otro = next(m for m in sorted(server.HITOS_MENSAJE) if m <= _sal and m != _ab) if any(m <= _sal and m != _ab for m in server.HITOS_MENSAJE) else _ab
_res = []
_barrera = _th.Barrier(4)
def _firma_hilo(c_, t_):
    _barrera.wait()
    _res.append(c_.put(f"/api/firmas/{_otro}", json={"texto": t_}).status_code)
_hs = [_th.Thread(target=_firma_hilo, args=a_) for a_ in ((cliente("Luz", "clave-de-luz-2026"), "uno"), (cliente("Luz", "clave-de-luz-2026"), "dos"), (cliente("Ana", "otra-clave-larga-1"), "tres"), (cliente(), "cuatro"))]
for h_ in _hs: h_.start()
for h_ in _hs: h_.join()
_en = [r[0] for r in sql("SELECT u.nombre FROM firmas f JOIN usuarios u ON u.id = f.usuario_id WHERE f.hito = ?", (_otro,))]
check(all(s_ in (200, 201) for s_ in _res) and sorted(_en).count("Luz") == 1 and "Ana" in _en and "Daf3r" in _en, f"a la vez: una firma por persona ({_res}, {_en})")
# Si el saldo baja de un campamento ya firmado, lo firmado se lee pero no se firma ni se reescribe hasta volver
_cx = server.connect()
_cx.execute("INSERT INTO firmas (hito, usuario_id, texto, creado) VALUES (?, (SELECT id FROM usuarios WHERE nombre = 'Luz'), 'Estuve antes de la venta', 1)", (_ar,)); _cx.commit(); _cx.close()
check(any(f["hito"] == _ar and f["texto"] == "Estuve antes de la venta" for f in ana.get("/api/firmas").get_json()), "las firmas de un campamento que el saldo ya no alcanza se siguen leyendo")
check(luz.put(f"/api/firmas/{_ar}", json={"texto": "otra"}).status_code == 400, "pero no se reescriben hasta que el libro vuelva")
_idar = next(f["id"] for f in luz.get("/api/firmas").get_json() if f["hito"] == _ar)
check(luz.delete(f"/api/firmas/{_ar}/{_idar}").status_code == 204, "borrar la propia sí se puede siempre")
# Límite propio de firmas (además del de escrituras): 20 cada 10 minutos por cuenta
server._FIRMAS_RECIENTES.clear()
_lim = server.FIRMA_MAX
server.FIRMA_MAX = 3
for _k in range(3):
    luz.put(f"/api/firmas/{_ab}", json={"texto": f"firma {_k}"})
_r = luz.put(f"/api/firmas/{_ab}", json={"texto": "una más"})
check(_r.status_code == 429 and _r.headers.get("Retry-After") and ana.put(f"/api/firmas/{_ab}", json={"texto": "la mía"}).status_code in (200, 201), "demasiadas firmas seguidas: 429 para esa cuenta, no para las demás")
server.FIRMA_MAX = _lim
server._FIRMAS_RECIENTES.clear()
check(push.CATEGORIAS["piedrita"]["nombre"] == "Piedritas y firmas de tu familia" and "firma" in push.CATEGORIAS["piedrita"]["ayuda"], "la categoría del dueño ahora habla también de las firmas")

# --- Campamento 83. Las dos cumbres son preferencias, sin cambios en los movimientos.
_personal, _compartida, _cumbres = "/api/yo/meta", "/api/meta-familiar", "/api/yo/metas"
_plan = {"nombre": " Jardín  de   Ana ", "bandera": "sol", "sats": 1250000}
_crear = {"revision": "", "meta": _plan}
_libro_antes = sql("SELECT * FROM compras ORDER BY id")
check(anon.get(_cumbres).status_code == 401 and anon.put(_personal, json=_crear).status_code in (401, 403), "las cumbres necesitan sesión")
check(luz.put(_compartida, json=_crear).status_code == 403, "solo administración escribe la cumbre de la familia")
for _dato in (None, {}, {"revision": ""}, {**_crear, "usuario": 2}, {**_crear, "revision": None},
              *({**_crear, "meta": {**_plan, **_v}} for _v in (
                  {"nombre": "  "}, {"nombre": "a"*33}, {"bandera": "otra"}, {"sats": 2.5}, {"sats": True},
                  {"sats": 0}, {"sats": 2100000000000001}, {"sats": "53"}, {"persona": 2}))):
    check(luz.put(_personal, json=_dato).status_code == 400, f"no guarda una meta inválida {_dato!r}")
_privada = luz.put(_personal, json=_crear).get_json()
check(_privada["meta"]["nombre"] == "Jardín de Ana" and luz.get(_cumbres).get_json()["personal"] == _privada, "una cuenta lectora conserva su propia cumbre")
check(all(_c.get(_cumbres).get_json()["personal"]["meta"] is None for _c in (adm, ana)), "no se expone la meta a las demás cuentas")
for _lugar in ("torre-de-otra-cuenta", True, None, ["tren"]):
    check(ana.put(_personal, json={"revision": "", "meta": {**_plan, "lugar": _lugar}}).status_code == 400, "el lugar de una cumbre es del valle")
_sitio = ana.put(_personal, json={"revision": "", "meta": {**_plan, "lugar": "lago"}}).get_json()
check(_sitio.get("meta", {}).get("lugar") == "lago" and ana.get(_cumbres).get_json()["personal"] == _sitio, "el lago se guarda en la meta")
check(ana.put(_personal, json={"revision": _sitio["revision"], "meta": None}).status_code == 200, "se retira la meta y el lugar")
_conjunta = adm.put(_compartida, json={"revision": "", "meta": {**_plan, "nombre": "Los tres"}}).get_json()
check(luz.get(_cumbres).get_json() == {"personal": _privada, "familia": _conjunta}, "personal y familiar se mantienen separadas")
for _cuenta, _destino, _vigente in ((adm, _compartida, _conjunta), (luz, _personal, _privada)):
    _conflicto = _cuenta.put(_destino, json=_crear)
    check(_conflicto.status_code == 409 and _conflicto.get_json()["actual"] == _vigente,
          "una revisión antigua solo recibe la meta autorizada y no la sobrescribe")
check("actual" not in luz.put(_compartida, json=_crear).get_json(), "sin permiso de edición no hay comparación de la cumbre familiar")
check(adm.put(_compartida, json=_conjunta).get_json() == _conjunta and len(audit("cumbre_familia")) == 1, "un mismo guardado solo se registra una vez")
_quitar = {"revision": _conjunta["revision"], "meta": None}
check(adm.put(_compartida, json=_quitar).get_json()["meta"] is None and adm.put(_compartida, json=_crear).status_code == 409, "al quitarla tampoco se reutiliza la revisión")
check(luz.put(_personal, json={"revision": _privada["revision"], "meta": None}).status_code == 200 and sql("SELECT * FROM compras ORDER BY id") == _libro_antes, "las metas no alteran las compras")

# --- Campamento 19 (4/4): bautizar la montaña (idea 21). Solo el nombre; lo pone el dueño; nunca sale en la entrada.
check(adm.get("/api/montana").get_json() == {"nombre": None} and luz.get("/api/montana").get_json() == {"nombre": None}, "al principio la montaña no tiene nombre; lo leen todos con sesión")
check(anon.get("/api/montana").status_code == 401 and anon.put("/api/montana", json={"nombre": "x"}).status_code in (401, 403), "sin sesión ni se lee ni se cambia")
check(luz.put("/api/montana", json={"nombre": "La Ceiba"}).status_code == 403, "una lectora no bautiza la montaña")
for _malo in ({}, {"otro": "La Ceiba"}, {"nombre": 5}, {"nombre": ["La Ceiba"]}, {"nombre": "x" * 33}, {"nombre": "🙂" * 33}, [1]):
    check(adm.put("/api/montana", json=_malo).status_code == 400, f"nombre rechazado: {str(_malo)[:40]}")
_r = adm.put("/api/montana", json={"nombre": "  La   Ceiba\n de ‮Abajo "})
check(_r.status_code == 200 and _r.get_json() == {"nombre": "La Ceiba de Abajo"}, f"se guarda en una línea, sin espacios de sobra ni caracteres de control {_r.data}")
check(luz.get("/api/montana").get_json() == {"nombre": "La Ceiba de Abajo"} and sql("SELECT valor FROM meta WHERE clave = 'nombre_montana'")[0][0] == "La Ceiba de Abajo", "lo lee toda la familia (vive en meta.nombre_montana)")
check(adm.put("/api/montana", json={"nombre": "\u200b"}).status_code == 400 and luz.get("/api/montana").get_json()["nombre"] == "La Ceiba de Abajo", "el nombre sobrevive a un envío de solo caracteres invisibles")
check(adm.put("/api/montana", json={"nombre": "🙂" * 32}).status_code == 200 and adm.put("/api/montana", json={"nombre": "<b>Volcán</b> & «Cía»"}).get_json()["nombre"] == "<b>Volcán</b> & «Cía»",
      "32 caracteres valen (aunque sean emojis) y los raros se guardan como texto")
_au = [dict(a) for a in audit("montana_nombre")]
check(len(_au) == 3 and _au[0]["antes"] is None and json.loads(_au[0]["despues"]) == {"nombre": "La Ceiba de Abajo"} and json.loads(_au[-1]["antes"]) == {"nombre": "🙂" * 32}
      and _au[-1]["usuario"] == "Daf3r", "cada nombre queda en la auditoría, con el de antes")
check(adm.put("/api/montana", json={"nombre": "<b>Volcán</b> & «Cía»"}).status_code == 200 and len(audit("montana_nombre")) == 3, "poner el mismo nombre no audita nada")
# Nunca en la entrada: ni la página de entrada ni lo público lo dicen
_pub = anon.get("/login").get_data(as_text=True) + anon.get("/login.js").get_data(as_text=True)
check("Volcán" not in _pub and "/api/montana" not in _pub and anon.get("/api/estado").get_json() == {"abierto": True}, "la entrada nunca pide ni enseña el nombre de la montaña")
check(adm.put("/api/montana", json={"nombre": ""}).get_json() == {"nombre": None} and adm.get("/api/montana").get_json() == {"nombre": None}
      and not sql("SELECT 1 FROM meta WHERE clave = 'nombre_montana'") and json.loads(audit("montana_nombre")[-1]["despues"] or "null") is None, "vacío lo quita (y queda en la auditoría)")
check(adm.put("/api/montana", json={"nombre": None}).status_code == 200 and len(audit("montana_nombre")) == 4, "quitarlo dos veces no audita dos veces")

# --- Campamento 21B (idea 43): entrar en la tele con un código. El admin lo crea para una cuenta lectora; se teclea en la tele.
check(len(sql("SELECT name FROM sqlite_master WHERE name = 'codigos_tv'")) == 1 and server.version_esquema(server.connect()) >= 17, "la tabla de los códigos de la tele existe (migración 17)")
_cx = server.connect(); server._m_codigos_tv(_cx); server._m_codigos_tv(_cx); _cx.commit()
check({r[1] for r in _cx.execute("PRAGMA table_info(codigos_tv)")} == {"id", "hash", "usuario_id", "creado", "caduca", "usado_ts", "fallos", "creado_por"}, "la migración 17 es idempotente (dos veces, la misma tabla)")
_cx.close()
server._CODIGO_TV_INTENTOS.clear()
def _tele():
    c_ = server.app.test_client()
    c_.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1", "HTTP_USER_AGENT": "Mozilla/5.0 (X11; Linux x86_64) Chrome/130.0 Safari/537.36"})
    return c_
def _canjear(c_, codigo):
    return c_.post("/api/login/codigo", json={"codigo": codigo})
def _codigo(usuario="Ana"):
    r_ = adm.post("/api/tv/codigo", json={"usuario": usuario})
    assert r_.status_code == 201, r_.data
    return r_.get_json()
# Quién puede: solo el admin crea y ve; nadie sin sesión
check(anon.get("/api/tv/codigo").status_code == 401 and luz.get("/api/tv/codigo").status_code == 403 and luz.post("/api/tv/codigo", json={"usuario": "Ana"}).status_code == 403,
      "solo el admin conecta una tele (lectora 403, sin sesión 401)")
_v = adm.get("/api/tv/codigo").get_json()
check("Ana" in _v["lectores"] and "Luz" in _v["lectores"] and "Daf3r" not in _v["lectores"] and _v["vida"] == 300, f"elige entre las cuentas lectoras activas {_v}")
for _malo in ({}, {"usuario": ""}, {"usuario": 5}, {"usuario": "nadie-asi"}, [1]):
    check(adm.post("/api/tv/codigo", json=_malo).status_code == 400, f"código rechazado: {str(_malo)[:30]}")
_r = adm.post("/api/tv/codigo", json={"usuario": "Daf3r"})
check(_r.status_code == 400 and "solo lectura" in _r.get_json()["error"], "nunca para una cuenta admin (400)")
# Crear uno: 8 cifras, una sola vez; en la base solo su huella; la auditoría sin el código
_c1 = _codigo("Ana")
check(re.fullmatch(r"\d{8}", _c1["codigo"]) is not None and _c1["usuario"] == "Ana" and _c1["caduca"] - int(_tt.time()) in range(295, 302), f"el código: 8 cifras, para Ana, vive 5 minutos {_c1}")
_fila = dict(sql("SELECT * FROM codigos_tv WHERE id = ?", (_c1["id"],))[0])
check(_fila["hash"] == hashlib.sha256(_c1["codigo"].encode()).hexdigest() and _c1["codigo"] not in json.dumps(_fila), "en la base solo queda su SHA-256")
_v = adm.get("/api/tv/codigo").get_json()
check(_v["codigo"]["estado"] == "vivo" and _v["codigo"]["usuario"] == "Ana" and _c1["codigo"] not in json.dumps(_v) and _fila["hash"] not in json.dumps(_v), "el admin ve que está vivo, sin el código ni su huella")
# CSRF como /api/login: sin X-Libro o desde otro sitio, 403; con el formato mal, 400 (sin gastar un fallo)
_sinx = server.app.test_client(); _sinx.environ_base.update({"wsgi.url_scheme": "https"})
check(_sinx.post("/api/login/codigo", json={"codigo": _c1["codigo"]}).status_code == 403 and _tele().post("/api/login/codigo", json={"codigo": _c1["codigo"]}, headers={"Sec-Fetch-Site": "cross-site"}).status_code == 403,
      "entrar con un código pide X-Libro y el mismo sitio (como /api/login)")
for _malo in (None, 12345678, "1234", "abcdefgh", "1" * 40):
    check(_canjear(_tele(), _malo).status_code == 400, f"formato rechazado: {str(_malo)[:20]}")
check(sql("SELECT fallos FROM codigos_tv WHERE id = ?", (_c1["id"],))[0][0] == 0, "un formato mal escrito no gasta ningún fallo")
server._CODIGO_TV_INTENTOS.clear()
# Un código mal escrito: un único mensaje (no dice si existe, caducó o se usó)
_r = _canjear(_tele(), "00000000" if _c1["codigo"] != "00000000" else "11111111")
check(_r.status_code == 401 and _r.get_json()["error"] == server.CODIGO_TV_ERROR, "un código que no es: 401 con el mensaje de siempre")
# El bueno (con espacio, como se dicta: «1234 5678»): sesión normal de Ana, que sale en sus sesiones como «Tele · …»
_t1 = _tele()
_r = _canjear(_t1, f"{_c1['codigo'][:4]} {_c1['codigo'][4:]}")
_sc = _r.headers.get("Set-Cookie", "")
check(_r.status_code == 200 and _r.get_json() == {"usuario": "Ana", "rol": "lector"} and _sc.startswith("__Host-sesion=") and "HttpOnly" in _sc and "Secure" in _sc and "Max-Age=7776000" in _sc,
      f"con el código, la tele entra como Ana con una sesión normal (90 días) {_sc[:90]}")
check(_t1.get("/api/yo").get_json()["usuario"] == "Ana" and _t1.post("/api/compras", json={"fecha": today, "monto": 1, "sats": 1000}).status_code == 403, "y es de solo lectura (no anota)")
_ses = [x for x in ana.get("/api/sesiones").get_json() if x["agente"].startswith("Tele · ")]
check(len(_ses) == 1 and _ses[0]["agente"] == "Tele · Chrome · Linux" and _ses[0]["compartida"] is False, f"aparece en las sesiones abiertas de Ana como «Tele · …» {_ses}")
check(adm.get("/api/tv/codigo").get_json()["codigo"]["estado"] == "usado", "el admin ve que la tele ya entró")
# Un solo uso
_r = _canjear(_tele(), _c1["codigo"])
check(_r.status_code == 401 and _r.get_json()["error"] == server.CODIGO_TV_ERROR, "un código ya usado no vuelve a servir (mismo mensaje)")
# La auditoría: tele_codigo (quién lo creó, para quién) y tele_entro, nunca con el código ni su huella
_au_c, _au_e = [dict(a) for a in audit("tele_codigo")], [dict(a) for a in audit("tele_entro")]
check(len(_au_c) >= 1 and _au_c[-1]["usuario"] == "Daf3r" and json.loads(_au_c[-1]["despues"])["usuario"] == "Ana" and len(_au_e) == 1 and _au_e[0]["usuario"] == "Ana",
      "se audita quién creó el código, para quién, y que la tele entró")
_todo_aud = json.dumps([dict(a) for a in audit()], ensure_ascii=False)
check(_c1["codigo"] not in _todo_aud and _fila["hash"] not in _todo_aud, "ninguna fila de la auditoría lleva el código ni su huella")
# Caduca a los 5 minutos (mismo mensaje)
_c2 = _codigo("Luz")
sql("UPDATE codigos_tv SET creado = creado - 400, caduca = caduca - 400 WHERE id = ?", (_c2["id"],))
_r = _canjear(_tele(), _c2["codigo"])
check(_r.status_code == 401 and _r.get_json()["error"] == server.CODIGO_TV_ERROR and adm.get("/api/tv/codigo").get_json()["codigo"]["estado"] == "caducado", "pasados 5 minutos no sirve (mismo mensaje) y el admin lo ve caducado")
# Crear uno nuevo anula el anterior
_c3 = _codigo("Luz"); _c4 = _codigo("Ana")
check(json.loads(audit("tele_codigo")[-1]["despues"]).get("anulados") == 1, "la auditoría dice que anuló el anterior")
check(_canjear(_tele(), _c3["codigo"]).status_code == 401 and _canjear(_tele(), _c4["codigo"]).status_code == 200, "crear otro anula el que estaba vivo; el nuevo sí sirve")
# Cinco fallos anulan los códigos vivos
server._CODIGO_TV_INTENTOS.clear()
_c5 = _codigo("Luz")
for _k in range(1, 6):
    _canjear(_tele(), f"{(int(_c5['codigo']) + _k) % 10**8:08d}")
server._CODIGO_TV_INTENTOS.clear()
check(_canjear(_tele(), _c5["codigo"]).status_code == 401 and adm.get("/api/tv/codigo").get_json()["codigo"]["estado"] == "anulado", "5 fallos anulan el código vivo (ni el bueno sirve ya)")
check(len(sql("SELECT id FROM codigos_tv")) <= 12, "los intentos no crean filas (solo hay los códigos que se crearon)")
# Límite: 10 intentos por minuto y proceso (429 con Retry-After), mirado antes de hacer nada
server._CODIGO_TV_INTENTOS.clear()
_lim = server.CODIGO_TV_POR_MINUTO
server.CODIGO_TV_POR_MINUTO = 3
try:
    _c6 = _codigo("Ana")
    _res = [_canjear(_tele(), "99999999" if _c6["codigo"] != "99999999" else "88888888").status_code for _ in range(3)]
    _r = _canjear(_tele(), _c6["codigo"])
    check(_res == [401, 401, 401] and _r.status_code == 429 and int(_r.headers["Retry-After"]) >= 1 and "Demasiados" in _r.get_json()["error"], f"pasado el tope, 429 con Retry-After {_res}")
    check(sql("SELECT fallos FROM codigos_tv WHERE id = ?", (_c6["id"],))[0][0] == 3, "un intento frenado no cuenta como fallo (el freno va antes que todo)")
finally:
    server.CODIGO_TV_POR_MINUTO = _lim
    server._CODIGO_TV_INTENTOS.clear()
# Una cuenta que se desactiva (o deja de ser lectora) después de crear el código: ya no entra
_c7 = _codigo("Luz")
sql("UPDATE usuarios SET activo = 0 WHERE nombre = 'Luz'")
check(_canjear(_tele(), _c7["codigo"]).status_code == 401, "si la cuenta se desactivó, el código no sirve")
sql("UPDATE usuarios SET activo = 1 WHERE nombre = 'Luz'")
_c8 = _codigo("Luz")
sql("UPDATE usuarios SET rol = 'admin' WHERE nombre = 'Luz'")
check(_canjear(_tele(), _c8["codigo"]).status_code == 401, "si la cuenta pasó a admin, el código no sirve")
sql("UPDATE usuarios SET rol = 'lector' WHERE nombre = 'Luz'")
server._CODIGO_TV_INTENTOS.clear()
# Los ceros de delante cuentan (el código es texto)
_rb = server.secrets.randbelow
server.secrets.randbelow = lambda n: 42
try:
    _c9 = _codigo("Ana")
finally:
    server.secrets.randbelow = _rb
check(_c9["codigo"] == "00000042" and _canjear(_tele(), "0000 0042").status_code == 200, "un código con ceros delante: «0000 0042»")
# Si la tele ya tenía una sesión (otra cuenta), esa cookie deja de valer
_t2 = cliente("Luz", "clave-de-luz-2026")
_viejo_tok = _t2.get_cookie("__Host-sesion").value
_c10 = _codigo("Ana")
check(_canjear(_t2, _c10["codigo"]).status_code == 200 and _t2.get("/api/yo").get_json()["usuario"] == "Ana", "la tele que ya tenía sesión pasa a la cuenta del código")
_v2 = server.app.test_client(); _v2.set_cookie("__Host-sesion", _viejo_tok)
check(_v2.get("/api/yo").status_code == 401, "y la cookie anterior ya no vale")
_verificar_plazo_normal_769(_t2)
# Tres teles con el mismo código a la vez: solo entra una
import threading as _th2
_c11 = _codigo("Ana")
_resultados = []
_barr = _th2.Barrier(3)
def _a_la_vez():
    c_ = _tele(); _barr.wait(); _resultados.append(_canjear(c_, _c11["codigo"]).status_code)
_hs2 = [_th2.Thread(target=_a_la_vez) for _ in range(3)]
for h_ in _hs2: h_.start()
for h_ in _hs2: h_.join()
check(sorted(_resultados) == [200, 401, 401], f"tres teles con el mismo código a la vez: solo entra una {_resultados}")
server._CODIGO_TV_INTENTOS.clear()
# La entrada y lo público no dicen nada (ni el nombre de la montaña, ni las cuentas, ni el código)
adm.put("/api/montana", json={"nombre": "La Ceiba"})
_pub = anon.get("/login").get_data(as_text=True) + anon.get("/login.js").get_data(as_text=True)
check("La Ceiba" not in _pub and "Ana" not in _pub and "Luz" not in _pub and "/api/tv/codigo" not in _pub and anon.get("/api/estado").get_json() == {"abierto": True},
      "la entrada (también con «Entrar con un código») no enseña ningún dato: ni la montaña ni las cuentas")
check("/api/login/codigo" in anon.get("/login.js").get_data(as_text=True), "la entrada sabe entrar con un código")
adm.put("/api/montana", json={"nombre": ""})
# Modo solo lectura: entrar con un código sigue (es entrar), crear códigos no (es escribir)
_c12 = _codigo("Ana")
_ant_sl3 = server.SOLO_LECTURA
try:
    server.SOLO_LECTURA = True
    check(_canjear(_tele(), _c12["codigo"]).status_code == 200, "con SOLO_LECTURA la tele entra con un código (es entrar)")
    _r = adm.post("/api/tv/codigo", json={"usuario": "Ana"})
    check(_r.status_code == 503 and _r.get_json()["mantenimiento"] is True, "pero no se crean códigos (es escribir): 503")
finally:
    server.SOLO_LECTURA = _ant_sl3
server._CODIGO_TV_INTENTOS.clear()

# --- Campamento 24: medir este aparato (idea 44)
check(len(sql("SELECT name FROM sqlite_master WHERE name = 'medidas_aparato'")) == 1 and server.version_esquema(server.connect()) >= 18, "la tabla de las medidas existe (migración 18)")
_cx = server.connect(); server._m_medidas_aparato(_cx); server._m_medidas_aparato(_cx); _cx.commit()
_cols_med = {r[1] for r in _cx.execute("PRAGMA table_info(medidas_aparato)")}
check(_cols_med == {"id", "creado", "agente", "instalada", "saldo_ms", "red_ms", "fps", "fps_escena", "fps_peor", "fps_p5", "tirones", "hz", "duracion_ms", "recorrido",
                    "efectos", "ligero", "tema", "ancho", "alto", "dpr", "memoria", "nucleos", "carga"}, f"la migración 18 es idempotente (dos veces, la misma tabla) {sorted(_cols_med)}")
check(not _cols_med & {"usuario", "ip", "ua", "user_agent"}, "las medidas no guardan la cuenta, la IP ni el texto del agente")
_cx.close()
# Una base sin la migración 18 (vuelta a la 17): al arrancar se aplica solo esa
_ruta_m = os.path.join(tmp, "sin18.db")
_src = server.connect(); _cm = sqlite3.connect(_ruta_m); _src.backup(_cm); _src.close()  # (una copia completa, con lo que haya en el WAL)
_cm.execute("DROP TABLE medidas_aparato"); _cm.execute("DELETE FROM esquema WHERE version = 18"); _cm.commit(); _cm.close()
_ant_db = server.DB_PATH
try:
    server.DB_PATH = _ruta_m
    _cm = server.connect()
    check(server.migrar(_cm) == [18] and server.version_esquema(_cm) == server.VERSION_ESQUEMA and _cm.execute("SELECT COUNT(*) FROM medidas_aparato").fetchone()[0] == 0,
          "una base en la versión 17 aplica solo la 18")
    _cm.close()
finally:
    server.DB_PATH = _ant_db
_UA_APP = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148"
check(server._agente_corto(_UA_APP) == "Safari · iPhone", "la app instalada del iPhone (sin «Safari/» en su agente) es Safari · iPhone")
check(server._agente_corto("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1") == "Safari · iPhone"
      and server._agente_corto("Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36") == "Chrome · Android",
      "Chrome en iPhone sigue siendo Safari (WebKit) y Chrome en Android sigue siendo Chrome")
# La página /medir: la app de siempre, solo para el admin
r = adm.get("/medir")
check(r.status_code == 200 and 'id="d-medir"' in r.get_data(as_text=True) and f"/medir.js?v={server.VERSION}" in r.get_data(as_text=True) and r.headers["Cache-Control"] == "no-store",
      "el admin abre /medir: la app, versionada y sin caché")
check(luz.get("/medir").status_code == 404, "un lector no tiene /medir (404, como la guía)")
_sin = server.app.test_client(); _sin.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
check(_sin.get("/medir", follow_redirects=False).status_code == 302, "sin sesión, /medir lleva a la entrada")
check(not _re.search(r'href="/medir[?#"]', open(os.path.join(server.ESTATICOS, "index.html"), encoding="utf-8").read()), "/medir no está enlazada en la página (solo la abre el botón de «Estado del sistema»)")
# Guardar una medida
_MED = {"saldo_ms": 840, "red_ms": 120, "fps": 58.3, "fps_escena": 54.1, "fps_peor": 41.2, "fps_p5": 47.5, "tirones": 3, "hz": 60, "duracion_ms": 7000, "recorrido": 2532,
        "efectos": "todos", "ligero": False, "tema": "oscuro", "ancho": 390, "alto": 844, "dpr": 3, "memoria": None, "nucleos": 6, "instalada": True, "carga": "navegar"}
sql("DELETE FROM medidas_aparato")
_aud0 = sql("SELECT COUNT(*) FROM auditoria")[0][0]
r = adm.post("/api/medidas", json=_MED, headers={"User-Agent": _UA_APP})
_m = r.get_json()
check(r.status_code == 201 and _m["agente"] == "Safari · iPhone" and _m["instalada"] is True and _m["fps"] == 58.3 and _m["memoria"] is None and _m["ligero"] is False and isinstance(_m["id"], int),
      f"el admin guarda una medida con el agente resumido por el servidor {r.status_code} {_m}")
check(abs(_m["creado"] - __import__("time").time()) < 30, "con su fecha")
check(sql("SELECT COUNT(*) FROM auditoria")[0][0] == _aud0, "guardar una medida no se audita (es un dato del aparato, no del libro)")
_sm = adm.get("/api/sistema").get_json()
check(_sm["medidas"][0]["id"] == _m["id"] and _sm["medidas"][0]["fps_escena"] == 54.1, "«Estado del sistema» trae las medidas")
check(set(_sm["medidas"][0]) == _cols_med - {"usuario"} and "ip" not in _sm["medidas"][0], "cada medida trae solo sus números, sus ajustes y el agente resumido")
_r2 = adm.post("/api/medidas", json={k: v for k, v in _MED.items() if k not in ("carga", "ligero", "instalada", "red_ms", "fps_escena", "memoria", "nucleos")})
check(_r2.status_code == 201 and _r2.get_json()["carga"] == "otra" and _r2.get_json()["red_ms"] is None and _r2.get_json()["instalada"] is False, "los opcionales pueden faltar")
# Validación: 400 con el motivo
for _campo, _malo in (("fps", True), ("fps", "58"), ("fps", 0), ("fps", 5000), ("fps", float("nan")), ("fps", float("inf")), ("saldo_ms", 1.5), ("saldo_ms", -1),
                      ("saldo_ms", 200_000), ("saldo_ms", None), ("tirones", 2.5), ("hz", 0), ("duracion_ms", 10), ("ancho", 50), ("dpr", 0), ("dpr", 20),
                      ("efectos", "mucho"), ("efectos", None), ("tema", "rosa"), ("carga", "x"), ("ligero", "sí"), ("instalada", 1), ("nucleos", 0), ("memoria", -2)):
    r = adm.post("/api/medidas", data=json.dumps({**_MED, _campo: _malo}), content_type="application/json")
    check(r.status_code == 400 and _campo in r.get_json()["error"], f"medida con {_campo}={_malo!r}: 400 que lo dice ({r.status_code} {r.get_data(as_text=True)[:120]})")
for _cuerpo in ("[]", "x", "null"):
    check(adm.post("/api/medidas", data=_cuerpo, content_type="application/json").status_code == 400, f"cuerpo {_cuerpo}: 400")
# Permisos: un lector no mide ni borra; sin sesión, nada
check(luz.post("/api/medidas", json=_MED).status_code == 403 and luz.delete("/api/medidas").status_code == 403, "un lector no guarda ni borra medidas (403)")
check(_sin.post("/api/medidas", json=_MED).status_code == 401 and _sin.delete("/api/medidas").status_code == 401, "sin sesión: 401")
check(server.app.test_client().post("/api/medidas", json=_MED, environ_base={"wsgi.url_scheme": "https"}).status_code == 403, "sin la cabecera X-Libro: 403 (CSRF)")
# Tope de 50: se van las más viejas
for i in range(55):
    adm.post("/api/medidas", json={**_MED, "tirones": i})
_ids = [r_[0] for r_ in sql("SELECT id FROM medidas_aparato ORDER BY id")]
check(len(_ids) == server.MEDIDAS_MAX == 50 and sql("SELECT MAX(tirones) FROM medidas_aparato")[0][0] == 54 and _m["id"] not in _ids, "se guardan las últimas 50 (las más viejas se van)")
_sm = adm.get("/api/sistema").get_json()["medidas"]
check(len(_sm) == 50 and [x["id"] for x in _sm] == sorted(_ids, reverse=True), "«Estado del sistema» las da de la más nueva a la más vieja")
# Solo lectura: medir es una escritura (503); la página se sigue abriendo
_ant_sl4 = server.SOLO_LECTURA
try:
    server.SOLO_LECTURA = True
    r = adm.post("/api/medidas", json=_MED)
    check(r.status_code == 503 and r.get_json()["mantenimiento"] is True and adm.delete("/api/medidas").status_code == 503, "con SOLO_LECTURA no se guardan ni borran medidas (503)")
    check(adm.get("/medir").status_code == 200, "pero /medir se abre (es mirar)")
finally:
    server.SOLO_LECTURA = _ant_sl4
# Borrar todas
_aud1 = sql("SELECT COUNT(*) FROM auditoria")[0][0]
r = adm.delete("/api/medidas")
check(r.status_code == 200 and r.get_json()["quitados"] == 50 and adm.get("/api/sistema").get_json()["medidas"] == [] and sql("SELECT COUNT(*) FROM auditoria")[0][0] == _aud1,
      "el admin borra las medidas (sin auditoría)")
# Nada de esto sale fuera de la sesión del admin
_pub = anon.get("/login").get_data(as_text=True) + anon.get("/login.js").get_data(as_text=True)
check("medid" not in _pub.lower() and "/medir" not in _pub and anon.get("/api/estado").get_json() == {"abierto": True}, "la entrada y /api/estado no dicen nada de las medidas")

# --- Campamento 24 · Confianza (idea 36): la revisión tranquila del respaldo. Categoría `resguardo` (admin, apagada); cada 180 días desde lo
# más reciente de «Revisado», el último aviso o el día en que se encendió; una vez por ciclo; con el horario de cada dispositivo. Solo `meta`.
check(push.CATEGORIAS["resguardo"]["rol"] == "admin" and push.CATEGORIAS["resguardo"]["defecto"] is False and "resguardo" in push.categorias_de("admin")
      and "resguardo" not in push.categorias_de("lector"), "«Revisión tranquila del respaldo» es solo del admin y nace apagada")
check("no guarda" in push.CATEGORIAS["resguardo"]["ayuda"] and "180" in push.CATEGORIAS["resguardo"]["ayuda"], "su ayuda dice cada cuánto y que la app no guarda nada de la wallet")
check(server.version_esquema(server.connect()) == server.VERSION_ESQUEMA >= 18, "sin migración nueva: todo vive en `meta` (la 19 es del campamento 59)")
_T = server.TEXTO_RESGUARDO
check(not re.search(r"\d", _T) and "sats" not in _T.lower() and "frase" not in _T.lower() and "«Revisado»" in _T and "no guarda" in _T and _T.startswith("¿"),
      f"el aviso pregunta con calma, sin cifras ni datos de la wallet, y dice dónde marcar «Revisado» ({_T})")
# Pizarra limpia: solo los dispositivos de este bloque (es el último de las pruebas)
sql("DELETE FROM suscripciones"); sql("DELETE FROM avisos_pendientes"); sql("DELETE FROM meta WHERE clave LIKE 'resguardo_%' OR clave = 'aviso_resguardo'")
EP_R1 = "https://updates.push.services.mozilla.com/wpush/v2/resguardo-pc"    # el dueño, con la revisión, horario de siempre (8–21)
EP_R2 = "https://web.push.apple.com/resguardo-iphone"                         # el dueño, con la revisión, avisos de 14:00 a 20:00
EP_R3 = "https://fcm.googleapis.com/fcm/send/resguardo-apagado"               # el dueño, sin la revisión
EP_RL = "https://fcm.googleapis.com/fcm/send/resguardo-lectora"               # una lectora
for _c, _ep in ((adm, EP_R1), (adm, EP_R2), (adm, EP_R3), (luz, EP_RL)):
    _r = _c.post("/api/push/suscribir", json=_sus(_ep))
    check(_r.status_code == 200, f"se suscribe {_ep[-18:]}")
_cats_adm = [(x["id"], x["activo"]) for x in adm.post("/api/push/estado", json={"endpoint": EP_R3}).get_json()["categorias"]]
check(("resguardo", False) in _cats_adm and [c_ for c_, _ in _cats_adm].index("resguardo") == [c_ for c_, _ in _cats_adm].index("respaldo") + 1, f"el admin la ve apagada, junto a «Fallo del respaldo» {_cats_adm}")
check("resguardo" not in [x["id"] for x in luz.post("/api/push/estado", json={"endpoint": EP_RL}).get_json()["categorias"]], "una lectora no la ve")
check(luz.put("/api/push/prefs", json={"endpoint": EP_RL, "prefs": {"resguardo": True}}).status_code == 400, "una lectora no la puede encender (400)")
_cx = server.connect()
_D0 = _dtm(2026, 11, 17, 10, 0, tzinfo=ritmo.ZONA)
_en = lambda dias, h=10, m=0: (lambda: (_D0 + _td(days=dias)).replace(hour=h, minute=m))
_dia = lambda dias: (_D0 + _td(days=dias)).date().isoformat()
push.ahora = _en(0)
enviados.clear()
check(avisos._resguardo(_cx) is False and server._meta(_cx, "resguardo_inicio") is None and not enviados, "con la categoría apagada en todos, no hay ciclo ni aviso")
_rs = adm.get("/api/sistema").get_json()["resguardo"]
check(_rs == {"revisado": None, "dias": None, "cada": 180, "al_dia": False, "encendido": False, "proximo": None, "toca": False}, f"«Estado del sistema»: nunca revisado y sin recordatorio {_rs}")
# Se enciende (el día del despliegue o cuando sea): no suena ese día; el ciclo empieza ahí
check(adm.put("/api/push/prefs", json={"endpoint": EP_R1, "prefs": {"resguardo": True}}).status_code == 200, "el dueño la enciende en un dispositivo")
check(adm.put("/api/push/prefs", json={"endpoint": EP_R2, "horario": {"desde": 14, "hasta": 20}, "prefs": {"resguardo": True}}).status_code == 200, "y en otro, con avisos de 14:00 a 20:00")
_rs = adm.get("/api/sistema").get_json()["resguardo"]
check(_rs["encendido"] is True and _rs["proximo"] == _dia(180) and _rs["toca"] is False, f"antes de la primera pasada de avisos ya dice el próximo: 180 días desde hoy {_rs}")
check(avisos._resguardo(_cx) is False and server._meta(_cx, "resguardo_inicio") == str(int(_D0.timestamp())) and not enviados, "la primera pasada anota el inicio y no avisa (nunca el día en que se enciende)")
check(avisos._resguardo(_cx) is False and not enviados, "ni en la pasada siguiente")
check(adm.get("/api/sistema").get_json()["resguardo"]["proximo"] == _dia(180), "y el próximo sigue siendo el mismo")
push.ahora = _en(179, 20)
check(avisos._resguardo(_cx) is False and not enviados, "a los 179 días, nada")
push.ahora = _en(180, 3)
check(avisos._resguardo(_cx) is False and not enviados and not sql("SELECT 1 FROM avisos_pendientes"), "a los 180 días de madrugada, nada (todos duermen): espera a la mañana")
push.ahora = _en(180, 9, 30)
check(adm.get("/api/sistema").get_json()["resguardo"]["toca"] is True, "«Estado del sistema» dice que toca hoy")
check(avisos._resguardo(_cx) is True and _a_quien() == [EP_R1], f"a los 180 días, por la mañana, avisa al dispositivo despierto {_a_quien()}")
_pr = enviados[0][1]
check(_pr == {"titulo": "Libro DCA", "cuerpo": _T, "etiqueta": "resguardo", "url": "/"}, f"el aviso es la pregunta, sin botones ni nada más {_pr}")
_sidR2 = sql("SELECT id FROM suscripciones WHERE endpoint = ?", (EP_R2,))[0][0]
check([tuple(r_) for r_ in sql("SELECT categoria, sus_id FROM avisos_pendientes")] == [("resguardo", _sidR2)], "al que duerme (de 14:00 a 20:00) se le guarda, a su nombre")
check(server._meta(_cx, "aviso_resguardo") == str(int(_en(180, 9, 30)().timestamp())), "queda anotado el aviso")
enviados.clear()
check(avisos._resguardo(_cx) is False and not enviados, "una sola vez por ciclo")
push.ahora = _en(181, 12)
check(avisos._resguardo(_cx) is False and not enviados, "tampoco al día siguiente")
# «Revisado» antes de que despierte el otro: lo guardado de este aviso se descarta
push.ahora = _en(181, 13)
_aud0 = sql("SELECT COUNT(*) FROM auditoria WHERE accion = 'resguardo_revisado'")[0][0]
r = adm.post("/api/resguardo", json={})
_rv = r.get_json()
check(r.status_code == 200 and _rv["revisado"] == _dia(181) and _rv["dias"] == 0 and _rv["al_dia"] is True and _rv["ya"] is False and _rv["proximo"] == _dia(361),
      f"«Revisado» anota la fecha de hoy y el próximo, a 180 días de hoy {_rv}")
check(not sql("SELECT 1 FROM avisos_pendientes WHERE categoria = 'resguardo'"), "y descarta el aviso guardado para quien dormía: no llega después de revisar")
push.ahora = _en(181, 15)
push.vaciar_pendientes(_cx)
check(not enviados, "el que dormía ya no lo recibe")
_au = adm.get("/api/auditoria").get_json()
_ar = [a for a in _au if a["accion"] == "resguardo_revisado"]
check(len(_ar) == _aud0 + 1 and _ar[0]["usuario"] == "Daf3r" and _ar[0]["entidad"] == "libro" and _ar[0]["antes"] is None and _ar[0]["despues"] == {"fecha": _dia(181)},
      f"se audita «resguardo_revisado» con la fecha (y nada de la wallet) {_ar[:1]}")
r = adm.post("/api/resguardo", json={})
check(r.status_code == 200 and r.get_json()["ya"] is True and sql("SELECT COUNT(*) FROM auditoria WHERE accion = 'resguardo_revisado'")[0][0] == _aud0 + 1,
      "tocarlo otra vez el mismo día no cambia nada ni se audita dos veces")
push.ahora = _en(182, 11)
r = adm.post("/api/resguardo", json={})
_ar = [a for a in adm.get("/api/auditoria").get_json() if a["accion"] == "resguardo_revisado"]
check(r.get_json()["ya"] is False and _ar[0]["antes"] == {"fecha": _dia(181)} and _ar[0]["despues"] == {"fecha": _dia(182)} and r.get_json()["proximo"] == _dia(362),
      "al día siguiente sí: guarda la de antes y la nueva")
_rs = adm.get("/api/sistema").get_json()["resguardo"]
check(_rs["revisado"] == _dia(182) and _rs["dias"] == 0 and _rs["al_dia"] is True, "«Estado del sistema» lo ve al día")
push.ahora = _en(361, 12)
check(adm.get("/api/sistema").get_json()["resguardo"] == {"revisado": _dia(182), "dias": 179, "cada": 180, "al_dia": True, "encendido": True, "proximo": _dia(362), "toca": False},
      "a los 179 días de la revisión sigue al día")
check(avisos._resguardo(_cx) is False and not enviados, "y no avisa")
push.ahora = _en(362, 12)
check(avisos._resguardo(_cx) is True and _a_quien() == [EP_R1] and sql("SELECT COUNT(*) FROM avisos_pendientes WHERE categoria = 'resguardo'")[0][0] == 1,
      "a los 180 días de la última revisión, otra vez (el despierto ahora; el otro, a su hora)")
_rs = adm.get("/api/sistema").get_json()["resguardo"]
check(_rs["al_dia"] is False and _rs["dias"] == 180 and _rs["proximo"] == _dia(542) and _rs["toca"] is False, f"sin tocar «Revisado», el siguiente llega 180 días después de este aviso, nunca antes {_rs}")
push.ahora = _en(362, 14, 5)
enviados.clear()
push.vaciar_pendientes(_cx)
check(_a_quien() == [EP_R2] and enviados[0][1]["cuerpo"] == _T, "el que dormía lo recibe al despertar")
enviados.clear()
for _d in (392, 422, 452, 541):  # 30, 60, 90 y 179 días después: no insiste
    push.ahora = _en(_d, 12)
    check(avisos._resguardo(_cx) is False and not enviados, f"no insiste ({_d - 362} días después del aviso)")
push.ahora = _en(542, 12)
check(avisos._resguardo(_cx) is True and _a_quien() == [EP_R1], "a los 180 días del aviso, el siguiente")
# Apagarla en todos olvida el inicio. Con una revisión anotada, volver a encenderla NO reinicia la cuenta: sigue siendo 180 días desde el
# último «Revisado» (o el último aviso, si es más reciente). Solo sin ninguna revisión cuenta el día en que se enciende.
adm.put("/api/push/prefs", json={"endpoint": EP_R1, "prefs": {"resguardo": False}})
adm.put("/api/push/prefs", json={"endpoint": EP_R2, "prefs": {"resguardo": False}})
sql("DELETE FROM avisos_pendientes")
push.ahora = _en(700, 12)
enviados.clear()
check(avisos._resguardo(_cx) is False and server._meta(_cx, "resguardo_inicio") is None and adm.get("/api/sistema").get_json()["resguardo"]["proximo"] is None,
      "apagada en todos: se olvida el inicio y no hay próximo")
adm.put("/api/push/prefs", json={"endpoint": EP_R3, "prefs": {"resguardo": True}})
check(adm.get("/api/sistema").get_json()["resguardo"]["proximo"] == _dia(722), "volver a encenderla con una revisión anotada no reinicia la cuenta: 180 días desde el último aviso (más reciente que la revisión)")
check(avisos._resguardo(_cx) is False and not enviados and server._meta(_cx, "resguardo_inicio") is not None, "antes de esa fecha no suena (y queda anotado el inicio)")
push.ahora = _en(722, 22)
check(avisos._resguardo(_cx) is False and not enviados, "el día que toca, de noche (a las 22:00, todos con el horario de siempre), espera")
push.ahora = _en(723, 8, 5)
check(avisos._resguardo(_cx) is True and _a_quien() == [EP_R3], "y sale a la mañana siguiente")
# Una revisión de hace 300 días y el aviso apagado mucho tiempo: al encenderlo ya toca (la regla es desde el último «Revisado»)
adm.put("/api/push/prefs", json={"endpoint": EP_R3, "prefs": {"resguardo": False}})
push.ahora = _en(1000, 12)
avisos._resguardo(_cx)
sql("DELETE FROM meta WHERE clave = 'aviso_resguardo'"); sql("UPDATE meta SET valor = ? WHERE clave = 'resguardo_revisado'", (str(int(_en(700, 12)().timestamp())),))
adm.put("/api/push/prefs", json={"endpoint": EP_R3, "prefs": {"resguardo": True}})
_rs = adm.get("/api/sistema").get_json()["resguardo"]
check(_rs["revisado"] == _dia(700) and _rs["dias"] == 300 and _rs["proximo"] == _dia(880) and _rs["toca"] is True, f"con la última revisión de hace 300 días, ya toca {_rs}")
enviados.clear()
check(avisos._resguardo(_cx) is True and _a_quien() == [EP_R3], "y sale en la pasada siguiente, aunque se acabe de encender")
# Nunca revisado: encenderla cuenta desde ese día (nunca suena el día que se enciende)
adm.put("/api/push/prefs", json={"endpoint": EP_R3, "prefs": {"resguardo": False}})
push.ahora = _en(1100, 12)
avisos._resguardo(_cx)
sql("DELETE FROM meta WHERE clave IN ('aviso_resguardo', 'resguardo_revisado')")
adm.put("/api/push/prefs", json={"endpoint": EP_R3, "prefs": {"resguardo": True}})
enviados.clear()
_rs = adm.get("/api/sistema").get_json()["resguardo"]
check(_rs["revisado"] is None and _rs["proximo"] == _dia(1280) and _rs["toca"] is False, f"nunca revisado: 180 días desde que se enciende {_rs}")
check(avisos._resguardo(_cx) is False and not enviados and server._meta(_cx, "resguardo_inicio") == str(int(_en(1100, 12)().timestamp())), "ese día no suena y se anota el inicio")
push.ahora = _en(1279, 12)
check(avisos._resguardo(_cx) is False and not enviados, "a los 179 días, nada")
push.ahora = _en(1280, 12)
check(avisos._resguardo(_cx) is True and _a_quien() == [EP_R3], "a los 180 días de encenderla, la pregunta")
# Una pasada completa la incluye; la limpieza diaria no toca sus marcas
check("resguardo" in avisos.una_pasada(), "la pasada de avisos incluye la revisión del respaldo")
_marcas = [server._meta(_cx, k) for k in ("resguardo_inicio", "aviso_resguardo")]
avisos.limpiar(_cx)
check(all(_marcas) and [server._meta(_cx, k) for k in ("resguardo_inicio", "aviso_resguardo")] == _marcas, "la limpieza diaria no toca las marcas de la revisión")
_cx.close()
# Permisos: solo el admin anota; sin sesión 401; sin la cabecera X-Libro 403; con SOLO_LECTURA 503; cuenta para el límite de escrituras
check(luz.post("/api/resguardo", json={}).status_code == 403, "una lectora no anota la revisión (403)")
check(luz.get("/api/sistema").status_code == 403, "ni ve el estado del sistema")
check(_sin.post("/api/resguardo", json={}).status_code == 401, "sin sesión: 401")
check(server.app.test_client().post("/api/resguardo", json={}, environ_base={"wsgi.url_scheme": "https"}).status_code == 403, "sin la cabecera X-Libro: 403 (CSRF)")
_ant_sl5 = server.SOLO_LECTURA
try:
    server.SOLO_LECTURA = True
    r = adm.post("/api/resguardo", json={})
    check(r.status_code == 503 and r.get_json()["mantenimiento"] is True, "con SOLO_LECTURA no se anota (503)")
    check(adm.get("/api/sistema").get_json()["resguardo"]["revisado"] is None, "y no queda anotado (se sigue viendo el estado)")
finally:
    server.SOLO_LECTURA = _ant_sl5
_lim5 = server.LIMITE_ESCRITURAS
try:
    server.LIMITE_ESCRITURAS = 3; server._ESCRITURAS.clear()
    _cod = [adm.post("/api/resguardo", json={}).status_code for _ in range(5)]
    check(_cod == [200] * 3 + [429] * 2, f"«Revisado» cuenta para el límite de escrituras {_cod}")
finally:
    server.LIMITE_ESCRITURAS = _lim5; server._ESCRITURAS.clear()
# Nada de esto sale fuera de la sesión del admin
_pub = anon.get("/login").get_data(as_text=True) + anon.get("/login.js").get_data(as_text=True)
check("resguardo" not in _pub.lower() and "Revisado" not in _pub and anon.get("/api/estado").get_json() == {"abierto": True}, "la entrada y /api/estado no dicen nada de la revisión")
_idx = adm.get("/").get_data(as_text=True)
check('id="sis-revisado"' in _idx and _idx.index('id="sis-revisado"') < _idx.index('id="dc-previa-t"') and "no pide ni guarda" in _idx, "«Revisado» va en «Estado del sistema», encima de «Probar la celebración», y dice que la app no guarda nada")
push.ahora = _de_dia

# --- Campamento 59 · La fiesta del hito: la marca en el servidor (migración 19), una vez por etapa, y la fiesta de hoy para toda la familia.
_c59 = server.connect()
_cols59 = {r[1] for r in _c59.execute("PRAGMA table_info(hitos_celebrados)")}
check(_cols59 == {"meta", "dia", "compra_id"}, f"la migración 19 crea hitos_celebrados (meta, dia, compra_id) {sorted(_cols59)}")
check(not _cols59 & {"usuario", "usuario_id", "quien", "ip", "visto", "visto_ts", "abierto"}, "la marca no guarda quién la vio, quién abrió ni cuándo")
server._m_hitos_celebrados(_c59); server._m_hitos_celebrados(_c59); _c59.commit()
check({r[1] for r in _c59.execute("PRAGMA table_info(hitos_celebrados)")} == _cols59, "la migración 19 es idempotente (dos veces, la misma tabla)")
check(server.MIGRACIONES_ESQUEMA[18][0] == 19 and server.MIGRACIONES_ESQUEMA[18][2] is server._m_hitos_celebrados and server.MIGRACIONES_ESQUEMA[19][0] == 20 and server.MIGRACIONES_ESQUEMA[19][2] is server._m_avisos_enviados, "la 19 y la 20 (campamento 69) siguen en su sitio")
_c59.close()
# Una base vieja (en la 18, sin la tabla ni su fila de `esquema`): al arrancar se aplica solo la 19
_ruta59 = os.path.join(tmp, "sin19.db")
_src = server.connect(); _cm = sqlite3.connect(_ruta59); _src.backup(_cm); _src.close()
_cm.execute("DROP TABLE hitos_celebrados"); _cm.execute("DELETE FROM esquema WHERE version = 19"); _cm.commit(); _cm.close()
_ant_db = server.DB_PATH
try:
    server.DB_PATH = _ruta59
    _cm = server.connect()
    check(server.migrar(_cm) == [19] and server.version_esquema(_cm) == server.VERSION_ESQUEMA and _cm.execute("SELECT COUNT(*) FROM hitos_celebrados").fetchone()[0] == 0,
          "una base en la versión 18 aplica solo la 19 (y la tabla nace vacía: lo de antes lo cubre el saldo más alto)")
    check(server.migrar(_cm) == [], "y otra vez no aplica nada")
    _cm.close()
finally:
    server.DB_PATH = _ant_db
# El saldo más alto, en el orden de las fechas (las compras del día antes que las ventas)
check(server.pico_saldo([]) == 0 and server.pico_saldo([("2024-01-01", 1, "compra", 500), ("2024-01-02", 2, "venta", 200), ("2024-01-03", 3, "compra", 100)]) == 500
      and server.pico_saldo([("2024-01-02", 2, "venta", 200), ("2024-01-02", 1, "compra", 500)]) == 500, "pico_saldo: el saldo más alto que tuvo el libro")
sql("DELETE FROM hitos_celebrados")
_hoy59 = ritmo.hoy_sv().isoformat()
_cx59 = server.connect(); _movs59 = server.movimientos(_cx59); _cx59.close()
_s59 = sum(-x if tp == "venta" else x for _f, _i, tp, x in _movs59)
_m59 = ritmo.etapa_siguiente(max(_s59, server.pico_saldo(_movs59)))
_sats59 = _m59 - _s59 + 10
_r = adm.post("/api/compras", json={"fecha": _hoy59, "monto": 25, "sats": _sats59})
_f59 = _r.get_json().get("fiesta")
check(_r.status_code == 201 and _f59 == {"meta": ritmo.etapa_celebrada(_s59, _s59 + _sats59), "rango": ritmo.rango_etapa(_f59["meta"]) if _f59 else None},
      f"una compra que cruza una etapa por primera vez trae su fiesta (la destacada, con su rango) {_f59}")
_id59 = _r.get_json()["id"]
check([tuple(x) for x in sql("SELECT meta, dia, compra_id FROM hitos_celebrados WHERE meta = ?", (_f59["meta"],))] == [(_f59["meta"], _hoy59, _id59)], "y queda marcada con el día de hoy (El Salvador) y su compra")
_fl = luz.get("/api/fiesta").get_json()
check(_fl == {"dia": _hoy59, "hito": {"meta": _f59["meta"], "rango": _f59["rango"], "id": _id59}, "halving": False}, f"la lectora lee la fiesta de hoy (sin escribir nada) {_fl}")
check(anon.get("/api/fiesta").status_code == 401 and anon.get("/api/estado").get_json() == {"abierto": True}, "sin sesión no se lee; la entrada sigue sin decir nada")
check(luz.post("/api/compras", json={"fecha": _hoy59, "monto": 25, "sats": 1000}).status_code == 403, "una lectora no anota (ni marca hitos)")
_n_audit = len(audit())
luz.get("/api/fiesta"); adm.get("/api/fiesta")
check(len(audit()) == _n_audit and sql("SELECT COUNT(*) FROM hitos_celebrados")[0][0] == len(ritmo.etapas_cruzadas(_s59, _s59 + _sats59)), "leer la fiesta no audita ni escribe nada")
# Vender y volver a cruzar: no se repite
_rv = adm.post("/api/compras", json={"fecha": _hoy59, "monto": 1, "sats": 20, "tipo": "venta", "nota": "Gasto"})
_rc = adm.post("/api/compras", json={"fecha": _hoy59, "monto": 1, "sats": 20})
check(_rv.status_code == 201 and _rc.status_code == 201 and "fiesta" not in _rc.get_json() and "fiesta" not in _rv.get_json(), "vender y volver a cruzar la misma etapa no trae otra fiesta")
# Editar nunca celebra
_re = adm.put(f"/api/compras/{_rc.get_json()['id']}", json={"fecha": _hoy59, "monto": 1, "sats": 20 + (ritmo.etapa_siguiente(_s59 + _sats59) - _s59 - _sats59) + 5})
check(_re.status_code == 200 and "fiesta" not in _re.get_json() and sql("SELECT COUNT(*) FROM hitos_celebrados WHERE compra_id = ?", (_rc.get_json()["id"],))[0][0] == 0, "editar una compra no marca ni celebra")
adm.put(f"/api/compras/{_rc.get_json()['id']}", json={"fecha": _hoy59, "monto": 1, "sats": 20})
# Una etapa ya cruzada antes de existir la marca (por debajo del saldo más alto): sin fiesta aunque la tabla esté vacía
sql("DELETE FROM hitos_celebrados")
_rb = adm.post("/api/compras", json={"fecha": _hoy59, "monto": 1, "sats": 30})
check("fiesta" not in _rb.get_json(), "lo que el libro ya había alcanzado (el saldo más alto) no se celebra otra vez, aunque falte su marca")
sql("INSERT INTO hitos_celebrados (meta, dia, compra_id) VALUES (?, ?, ?)", (_f59["meta"], _hoy59, _id59))
# Anular (p. ej. «Deshacer») suelta la marca: volver a cruzar la celebra
for _x in (_rb, _rc, _rv):
    check(adm.delete(f"/api/compras/{_x.get_json()['id']}").status_code == 204, "se anulan los de la prueba")
check(adm.delete(f"/api/compras/{_id59}").status_code == 204 and sql("SELECT COUNT(*) FROM hitos_celebrados WHERE compra_id = ?", (_id59,))[0][0] == 0,
      "anular la compra quita su marca, en la misma operación")
check(luz.get("/api/fiesta").get_json()["hito"] is None, "y la fiesta de hoy desaparece (no queda el farol de una compra anulada)")
_r2 = adm.post("/api/compras", json={"fecha": _hoy59, "monto": 25, "sats": _sats59})
check(_r2.get_json().get("fiesta") == _f59, "volver a anotarla la celebra")
check(adm.delete(f"/api/compras/{_r2.get_json()['id']}").status_code == 204, "(se anula también)")
# Una venta nunca celebra; varias etapas de hoy: la fiesta es la destacada
check("fiesta" not in adm.post("/api/compras", json={"fecha": _hoy59, "monto": 1, "sats": 5, "tipo": "venta", "nota": "Gasto"}).get_json(), "una venta no trae fiesta")
sql("DELETE FROM hitos_celebrados")
_cx59 = server.connect(); _cid_cualq = _cx59.execute(f"SELECT id FROM compras WHERE {server.VIGENTES} ORDER BY id LIMIT 1").fetchone()[0]; _cx59.close()
sql("INSERT INTO hitos_celebrados (meta, dia, compra_id) VALUES (1250000, ?, ?), (2500000, ?, ?), (1500000, ?, ?)", (_hoy59, _cid_cualq) * 3)
sql("INSERT INTO hitos_celebrados (meta, dia, compra_id) VALUES (10000000, '2020-01-01', ?)", (_cid_cualq,))
check(luz.get("/api/fiesta").get_json()["hito"] == {"meta": 2500000, "rango": "principal", "id": _cid_cualq}, "con varias de hoy, la destacada; la de otro día no cuenta")
sql("DELETE FROM hitos_celebrados")
# El halving: solo si el dueño escribe su día (HALVING_FECHA); una fecha mal escrita no rompe nada
check(server._fecha_conf("") is None and server._fecha_conf("2028-13-40") is None and server._fecha_conf("abril") is None and server._fecha_conf(" 2028-04-17 ") == "2028-04-17",
      "HALVING_FECHA: solo una fecha AAAA-MM-DD válida")
_ant_hv = server.HALVING_FECHA
try:
    check(server.HALVING_FECHA is None and luz.get("/api/fiesta").get_json()["halving"] is False, "sin la variable no hay fiesta del halving (la app no inventa la fecha)")
    server.HALVING_FECHA = _hoy59
    check(luz.get("/api/fiesta").get_json() == {"dia": _hoy59, "hito": None, "halving": True, "halving_altura": 1050000}, "con HALVING_FECHA = hoy, la familia ve la fiesta del pueblo (y su bloque: la marca del aparato es la misma que la del nodo)")
finally:
    server.HALVING_FECHA = _ant_hv

# --- Campamento 60 · El nodo: `MEMPOOL_URL` (fuente única), `/api/red` (siempre 200, el refresco en segundo plano) y la fila «Nodo»
import io as _io60, contextlib as _ctx60, urllib.error as _ue60
from datetime import datetime as _dt60
NODO60 = "http://nodo.prueba/api"
# La variable: solo http(s) y sin barra final; otra cosa se ignora (y se avisa sin escribir el valor). Las cabeceras: un objeto JSON de texto.
_out = _io60.StringIO()
with _ctx60.redirect_stdout(_out):
    check(server._leer_base("") is None and server._leer_base("  ") is None and server._leer_base(None) is None, "MEMPOOL_URL vacía = sin nodo")
    check(server._leer_base(" https://nodo.ejemplo/api/ ") == "https://nodo.ejemplo/api" and server._leer_base("http://10.0.0.5:8999/api") == "http://10.0.0.5:8999/api", "MEMPOOL_URL: sin barra final")
    check(all(server._leer_base(v) is None for v in ("ftp://nodo/api", "nodo.ejemplo/api", "javascript:alert(1)", "https://nodo ejemplo/api", "https://user:clave@nodo/api")), "MEMPOOL_URL mal escrita se ignora")
    check(server._leer_cabeceras('{"CF-Access-Client-Id": "id-secreto", "CF-Access-Client-Secret": "otro-secreto"}') == {"CF-Access-Client-Id": "id-secreto", "CF-Access-Client-Secret": "otro-secreto"}, "MEMPOOL_CABECERAS: un objeto JSON")
    check(all(server._leer_cabeceras(v) == {} for v in ("", "{", "[1]", '{"a": 1}', '{"a b": "x"}', '{"X": "a\\nb"}')), "MEMPOOL_CABECERAS mal escritas se ignoran enteras")
check("nodo.ejemplo" not in _out.getvalue() and "user:clave" not in _out.getvalue() and "secreto" not in _out.getvalue() and "mempool_url_ignorada" in _out.getvalue(), "el aviso del registro no escribe el valor")

def _medianoche60():
    a = _dt60.now(ritmo.ZONA)
    return int(a.replace(hour=0, minute=0, second=0, microsecond=0).timestamp())

class Nodo60:
    """Un nodo simulado: lo que devuelve cada ruta. `caido`: no responde; `codigos`: los 5xx que da /v1/blocks antes de responder."""
    def __init__(self, altura=978409, edades=(240, 318, 607, 1097, 1804, 2269, 3189, 3260), extra=None):
        self.altura, self.edades, self.extra = altura, list(edades), dict(extra or {})
        self.caido, self.codigos, self.llamadas, self.cabeceras = False, [], [], []
        self.fees = {"fastestFee": 2, "halfHourFee": 1, "hourFee": 1, "economyFee": 1}
        self.ajuste = None
        self.bloques_404 = False
    def __call__(self, url, timeout=8, cabeceras=None):
        self.llamadas.append(url); self.cabeceras.append(cabeceras)
        assert url.startswith(NODO60 + "/"), url
        if self.caido:
            raise _ue60.URLError("sin red")
        ruta = url[len(NODO60):]
        ahora = int(_tt.time())
        if ruta == "/v1/blocks":
            if self.codigos:
                raise _ue60.HTTPError(url, self.codigos.pop(0), "malo", {}, None)
            if self.bloques_404:
                raise _ue60.HTTPError(url, 404, "no", {}, None)
            out = [{"height": self.altura - i, "timestamp": ahora - e, "id": "x"} for i, e in enumerate(self.edades)]
            out += [{"height": self.altura - len(out) - i, "timestamp": ahora - 4000 - i * 600} for i in range(15 - len(out))]
            for b in out:
                if b["height"] in self.extra:
                    b["timestamp"] = self.extra[b["height"]]
            return out[:15]
        if ruta.startswith("/v1/blocks/"):
            h = int(ruta.rsplit("/", 1)[1])
            return [{"height": h - i, "timestamp": self.extra.get(h - i, ahora - 86400 * 9)} for i in range(15)]
        if ruta == "/blocks/tip/height":
            return self.altura
        if ruta == "/v1/fees/recommended":
            return self.fees
        if ruta == "/v1/fees/mempool-blocks":  # (campamento 69)
            return getattr(self, "cola", [{"blockVSize": 997_000, "nTx": 3120, "medianFee": 2.4}, {"blockVSize": 410_000, "nTx": 980, "medianFee": 1}])
        if ruta == "/v1/difficulty-adjustment":
            sig = (self.altura // 2016 + 1) * 2016
            return self.ajuste if self.ajuste is not None else {"nextRetargetHeight": sig, "remainingBlocks": sig - self.altura, "estimatedRetargetDate": (ahora + (sig - self.altura) * 600) * 1000, "progressPercent": 32.1}
        raise AssertionError(url)

def _reset60():
    with server._red_lock:
        server._red.update(dato=None, ts=0.0, intento=0.0, fallo=False, ms=None, refrescando=False)
    server._raros_ts.clear()
_lanzados = []
_ant60 = (server._get_json, server.MEMPOOL_URL, server.MEMPOOL_CABECERAS, server._lanzar_red, server._dormir)
server._lanzar_red = lambda: _lanzados.append(1)  # en las pruebas el refresco se llama a mano (`_refrescar_red`), sin hilos
_dormido = []
server._dormir = lambda s: _dormido.append(s)
try:
    # Sin configurar: es todo lo que trae, y no se le pregunta a nadie
    server.MEMPOOL_URL = None
    server._get_json = lambda *a, **k: (_ for _ in ()).throw(AssertionError("sin nodo no se pregunta"))
    _reset60()
    r = luz.get("/api/red")
    check(r.status_code == 200 and r.get_json() == {"configurado": False} and not _lanzados, "sin MEMPOOL_URL: {configurado: false}")
    check(adm.get("/api/sistema").get_json()["nodo"] == {"configurado": False}, "«Estado del sistema» sin nodo: sin configurar")
    # avisos: sin la variable no le pregunta a nadie por un TXID
    _cx = server.connect(); _cx.execute("INSERT OR REPLACE INTO tx_vigilados (txid, creado) VALUES (?, ?)", ("d4" * 32, int(_tt.time()))); _cx.commit()
    _cx.execute("DELETE FROM tx_cache WHERE txid = ?", ("d4" * 32,)); _cx.commit()
    check(avisos._txid(_cx) == 0, "avisos sin MEMPOOL_URL: ningún TXID sale a nadie (y no rompe)")
    _cx.execute("DELETE FROM tx_vigilados WHERE txid = ?", ("d4" * 32,)); _cx.commit(); _cx.close()

    # Con el nodo
    server.MEMPOOL_URL = NODO60
    nodo = Nodo60()
    server._get_json = nodo
    _reset60()
    _aud0 = len(audit()); _cache0 = sql("SELECT COUNT(*) FROM tx_cache")[0][0]
    r = luz.get("/api/red"); j = r.get_json()
    check(r.status_code == 200 and j["configurado"] and j["estado"] == "cargando" and j["bloque"] is None and j["edad"] is None and j["hoy"] == [] and len(_lanzados) == 1 and not nodo.llamadas,
          f"la primera vez: «cargando» y un refresco en segundo plano (nunca dentro del request) {j}")
    check(r.headers["Cache-Control"] == "no-store" and "Cookie" in r.headers.get("Vary", ""), "no-store y Vary: Cookie")
    for _ in range(20):
        luz.get("/api/red")
    check(len(_lanzados) == 1, "un solo refresco aunque lleguen veinte peticiones a la vez")
    server._refrescar_red()
    r = luz.get("/api/red"); j = r.get_json()
    check(j["estado"] == "al-dia" and j["bloque"]["altura"] == 978409 and j["edad"] <= 1 and abs(j["ahora"] - int(_tt.time())) <= 1, f"después, «al-día» {j}")
    check(len(j["hora"]) == 8 and j["hora"] == sorted(j["hora"], reverse=True) and all(j["ahora"] - 3600 <= x for x in j["hora"]), f"la última hora: las de los últimos 60 min, de la más nueva a la más vieja {j['hora']}")
    check(j["alturas_hora"] == list(range(978409, 978401, -1)), "cada hora va con la altura que dio el nodo")
    check(j["comisiones"] == {"pronto": 2, "media": 1, "hora": 1}, f"comisiones {j['comisiones']}")
    check(j["ajuste"]["altura"] == 979776 and j["ajuste"]["faltan"] == 1367 and abs(j["ajuste"]["tramo"] - (1 - 1367 / 2016)) < 1e-3, f"ajuste {j['ajuste']}")
    check(j["millon"] == {"altura": 1000000, "faltan": 21591, "ts": j["ajuste"]["ts"] + (21591 - 1367) * 600, "tramo": 0.9784}, f"el millón, estimado desde el ajuste {j['millon']}")
    check(j["halving"]["altura"] == 1050000 and j["halving"]["faltan"] == 71591 and abs(j["halving"]["tramo"] - 138409 / 210000) < 1e-3, f"halving {j['halving']}")
    check(set(j) == {"configurado", "estado", "ahora", "edad", "bloque", "hora", "alturas_hora", "comisiones", "cola", "ajuste", "millon", "halving", "hoy"}, f"las partes del contrato {sorted(j)}")
    check(adm.get("/api/red").get_json()["bloque"] == j["bloque"], "la lectora lo lee igual que el admin (es de la casa)")
    check(nodo.llamadas and all(u.startswith(NODO60 + "/") for u in nodo.llamadas) and not any(c for c in nodo.cabeceras), "solo habla con el nodo; sin cabeceras de más si no las hay")
    n = len(_lanzados)
    for _ in range(5):
        luz.get("/api/red")
    check(len(_lanzados) == n, "no más de una tanda por TTL (45 s)")
    check(anon.get("/api/red").status_code == 401 and anon.get("/api/estado").get_json() == {"abierto": True}, "sin sesión, 401; la entrada sigue sabiendo solo {abierto}")
    check(adm.post("/api/red").status_code == 405 and adm.put("/api/red").status_code == 405 and luz.post("/api/red").status_code in (403, 405), "solo GET")
    check(len(audit()) == _aud0 and sql("SELECT COUNT(*) FROM tx_cache")[0][0] == _cache0, "leer la red no escribe en la base ni en la auditoría")
    check("nodo.prueba" not in r.get_data(as_text=True), "la respuesta no lleva la dirección del nodo")
    # Un dato de hace 10 minutos sin fallo: «cargando» (nadie preguntaba), no «sin conexión»; tras el refresco, al día
    with server._red_lock:
        server._red["ts"] -= 600; server._red["intento"] -= 600
    n = len(_lanzados)
    j = luz.get("/api/red").get_json()
    check(j["estado"] == "cargando" and j["bloque"]["altura"] == 978409 and j["edad"] >= 600 and len(_lanzados) == n + 1, f"un dato viejo no es una caída: «cargando», con lo que hay {j['estado']}")
    server._refrescar_red()
    check(luz.get("/api/red").get_json()["estado"] == "al-dia", "y tras el refresco, al día")
    # Caído: «sin conexión» solo tras un intento fallido, con el último dato bueno y su edad; nunca 5xx
    nodo.caido = True
    with server._red_lock:
        server._red["ts"] -= 100
    server._refrescar_red()
    r = luz.get("/api/red"); j = r.get_json()
    check(r.status_code == 200 and j["estado"] == "sin-conexion" and j["bloque"]["altura"] == 978409 and j["edad"] >= 100, f"sin conexión, con el último dato y su edad {j}")
    n = len(_lanzados)
    luz.get("/api/red")
    check(len(_lanzados) == n, "tras un fallo, nadie vuelve a intentar en 20 s (sin ráfagas)")
    with server._red_lock:
        server._red["intento"] -= 21
    luz.get("/api/red")
    check(len(_lanzados) == n + 1, "pasados los 20 s, otro intento")
    _reset60()
    server._refrescar_red()
    j = luz.get("/api/red").get_json()
    check(j["estado"] == "sin-conexion" and j["bloque"] is None and j["edad"] is None and j["hoy"] == [], f"sin conexión desde que arrancó: sin dato {j}")
    nodo.caido = False
    # El reintento único tras un 5xx (el nodo reiniciando), a los 2 s
    _reset60(); nodo.llamadas.clear(); _dormido.clear(); nodo.codigos = [502]
    server._refrescar_red()
    check(luz.get("/api/red").get_json()["estado"] == "al-dia" and nodo.llamadas.count(NODO60 + "/v1/blocks") == 2 and _dormido == [2], "un 502: un reintento a los 2 s, y al día")
    _reset60(); nodo.llamadas.clear(); _dormido.clear(); nodo.codigos = [503, 530, 200]
    server._refrescar_red()
    check(luz.get("/api/red").get_json()["estado"] == "sin-conexion" and nodo.llamadas == [NODO60 + "/v1/blocks"] * 2 and _dormido == [2], "dos 5xx: un solo reintento; si falla, no se hacen las demás")
    nodo.codigos = []
    # Cada parte se valida por separado: basura en una no rompe las demás
    _reset60(); server._refrescar_red()
    nodo.fees = "texto"; nodo.ajuste = {"nextRetargetHeight": True, "estimatedRetargetDate": "mañana"}
    with server._red_lock:
        server._red["ts"] = 0.0
    server._refrescar_red(); j = luz.get("/api/red").get_json()
    check(j["estado"] == "al-dia" and j["comisiones"] is None and j["ajuste"] is None and j["bloque"]["altura"] == 978409 and j["millon"]["ts"] > 0, f"basura en comisiones y ajuste: esas partes, null {j}")
    for basura in ({"fastestFee": -1, "halfHourFee": 1, "hourFee": 1}, {"fastestFee": True, "halfHourFee": 1, "hourFee": 1}, {"fastestFee": 2e6, "halfHourFee": 1, "hourFee": 1}, [1, 2, 3]):
        nodo.fees = basura; server._refrescar_red()
        check(luz.get("/api/red").get_json()["comisiones"] is None, f"comisiones inválidas: null ({basura})")
    nodo.fees = {"fastestFee": 2.5, "halfHourFee": 1.0, "hourFee": 1}; server._refrescar_red()
    check(luz.get("/api/red").get_json()["comisiones"] == {"pronto": 2.5, "media": 1, "hora": 1}, "comisiones con decimales (el nodo puede darlas)")
    # (Campamento 69) la cola: los próximos bloques, validados; basura o un fallo del nodo en esa parte = null y lo demás sigue
    check(luz.get("/api/red").get_json()["cola"] == {"bloques": [{"mediana": 2.4, "lleno": 1.0, "tx": 3120}, {"mediana": 1, "lleno": 0.41, "tx": 980}], "total": 2}, f"la cola de bloques {luz.get('/api/red').get_json()['cola']}")
    for _basura69 in ({"x": 1}, [{"medianFee": -1, "blockVSize": 1, "nTx": 1}], [{"medianFee": 2, "blockVSize": 9e9, "nTx": 1}], [{"medianFee": "x", "blockVSize": 1, "nTx": 1}], ["x"], [{}] * 65):
        nodo.cola = _basura69; _reset60(); server._refrescar_red()
        _j69 = luz.get("/api/red").get_json()
        check(_j69["cola"] is None and _j69["estado"] == "al-dia" and _j69["bloque"]["altura"] > 0, f"cola inválida: null y lo demás sigue ({str(_basura69)[:40]})")
    nodo.cola = [{"medianFee": 3, "blockVSize": 500_000, "nTx": 10}] * 8; _reset60(); server._refrescar_red()
    check(luz.get("/api/red").get_json()["cola"] == {"bloques": [{"mediana": 3, "lleno": 0.5, "tx": 10}] * 4, "total": 8}, "de ocho en la cola, los cuatro primeros y el total")
    # el nodo arma como mucho ocho y en el último junta lo que sobra: con 37.4 MvB ahí, son 7 + 38 bloques
    nodo.cola = [{"medianFee": 3, "blockVSize": 998_000, "nTx": 10}] * 7 + [{"medianFee": 1, "blockVSize": 37_400_000, "nTx": 90_000}]; _reset60(); server._refrescar_red()
    check(luz.get("/api/red").get_json()["cola"]["total"] == 45, f"una cola honda cuenta lo que junta el último bloque {luz.get('/api/red').get_json()['cola']['total']}")
    nodo.cola = []; _reset60(); server._refrescar_red()
    check(luz.get("/api/red").get_json()["cola"] == {"bloques": [], "total": 0}, "la cola vacía es un dato (no un fallo)")
    del nodo.cola; _reset60(); server._refrescar_red()
    nodo.fees = {"fastestFee": 2, "halfHourFee": 1, "hourFee": 1}; nodo.ajuste = None
    # Alturas absurdas: sin altura válida la tanda falla (con el último dato bueno); 50 bloques por debajo de la última buena, también
    for mala in (12, 10**9, 978409 - 50):
        nodo.altura = mala; server._refrescar_red(); j = luz.get("/api/red").get_json()
        check(j["estado"] == "sin-conexion" and j["bloque"]["altura"] == 978409, f"altura {mala}: no vale; queda la última buena")
    nodo.altura = 978409; server._refrescar_red()
    check(luz.get("/api/red").get_json()["estado"] == "al-dia", "y vuelve sola al responder bien")
    # Las horas adelantadas (la pone quien mina; la punta suele venir unos minutos por delante) se dibujan en «ahora»; la que pasa de 2 h, no
    _reset60(); nodo.edades = [-305, 120, 900]; server._refrescar_red(); j = luz.get("/api/red").get_json()
    check(j["bloque"]["ts"] > j["ahora"] and len(j["hora"]) == 3, f"una punta 5 min adelantada sigue en la última hora {j['hora']}")
    _reset60(); nodo.edades = [-8000, 120]; server._refrescar_red(); j = luz.get("/api/red").get_json()
    check(len(j["hora"]) == 1 and j["bloque"]["altura"] == 978409, "una hora más de 2 h adelantada no se dibuja (la altura sí vale)")
    check(j["alturas_hora"] == [978408], "se excluye la altura de la marca que queda fuera de la ventana")
    _reset60(); nodo.edades = [120, 5400, 120]; server._refrescar_red(); j = luz.get("/api/red").get_json()
    check(j["hora"][0] == j["hora"][1] and j["alturas_hora"] == [978409, 978407], "dos bloques en el mismo segundo separados por una marca antigua")
    nodo.edades = [240, 318, 607]
    # La reserva: sin /v1/blocks (404), solo la altura (la tarjeta sale sin «hace» ni «la última hora»)
    _reset60(); nodo.bloques_404 = True; server._refrescar_red(); j = luz.get("/api/red").get_json()
    check(j["estado"] == "al-dia" and j["bloque"] == {"altura": 978409, "ts": None} and j["hora"] is None and j["alturas_hora"] is None and j["hoy"] == [], f"reserva con /blocks/tip/height {j}")
    nodo.bloques_404 = False
    # `hoy`: los bloques raros del día de El Salvador (y el halving y el millón también al día siguiente si llegaron después de las 18:00)
    m0 = _medianoche60()
    def _hoy60(altura, extra):
        _reset60(); nodo.altura, nodo.extra = altura, extra; server._refrescar_red(); return luz.get("/api/red").get_json()["hoy"]
    check(_hoy60(979005, {979000: m0 + 1}) == [{"tipo": "mil", "altura": 979000, "ts": m0 + 1}], "el bloque 979,000 de hoy")
    check(_hoy60(979005, {979000: m0 - 3600}) == [], "el 979,000 de ayer, no")
    check(_hoy60(979290, {979000: m0 + 1}) == [{"tipo": "mil", "altura": 979000, "ts": m0 + 1}], "un raro que ya no está entre los 15 de la punta: su hora, del nodo (`/v1/blocks/<altura>`)")
    n = len(nodo.llamadas); server._refrescar_red()
    check(sum(1 for u in nodo.llamadas[n:] if "/v1/blocks/" in u) == 0, "la hora de un bloque raro se pide una vez (no cambia)")
    check(_hoy60(1050003, {1050000: m0 - 5 * 3600}) == [{"tipo": "halving", "altura": 1050000, "ts": m0 - 5 * 3600}], "el halving de ayer a las 19:00, también hoy")
    check(_hoy60(1050003, {1050000: m0 - 14 * 3600}) == [], "el de ayer a las 10:00, no")
    j = luz.get("/api/red").get_json()
    check(j["millon"] is None and j["halving"]["altura"] == 1260000 and j["halving"]["faltan"] == 209997, "pasado el millón, su fila se va; pasado el halving, la fecha es la del siguiente")
    check(_hoy60(1008004, {1008000: m0 + 60}) == [{"tipo": "ajuste", "altura": 1008000, "ts": m0 + 60}], "1,008,000 sale como ajuste (y una sola vez)")
    h = _hoy60(1000002, {1000000: m0 + 30})
    j = luz.get("/api/red").get_json()
    check(h == [{"tipo": "millon", "altura": 1000000, "ts": m0 + 30}] and j["millon"] == {"altura": 1000000, "faltan": 0, "ts": m0 + 30, "tramo": 1.0}, f"el día del millón: en `hoy` y su fila con «hoy» {h}")
    check(server.tipo_bloque(1_000_000) == "millon" and server.tipo_bloque(1_050_000) == "halving" and server.tipo_bloque(1_008_000) == "ajuste" and server.tipo_bloque(2016) == "ajuste"
          and server.tipo_bloque(979_000) == "mil" and server.tipo_bloque(978_409) == "" and server.tipo_bloque(0) == "", "tipo_bloque: la precedencia (lib.js: tipoBloque)")
    nodo.extra = {}; nodo.altura = 978409; _reset60(); server._refrescar_red()
    # Con el halving de HALVING_FECHA, el bloque que el nodo conoce (la misma marca: nunca dos fiestas)
    _ant_hv = server.HALVING_FECHA
    try:
        server.HALVING_FECHA = ritmo.hoy_sv().isoformat()
        check(luz.get("/api/fiesta").get_json()["halving_altura"] == 1050000, "HALVING_FECHA: el bloque del halving que conoce el nodo")
    finally:
        server.HALVING_FECHA = _ant_hv
    # «Estado del sistema»: la fila «Nodo», solo el admin, sin la dirección ni las cabeceras
    s = adm.get("/api/sistema"); jn = s.get_json()["nodo"]
    check(jn["configurado"] and jn["responde"] is True and jn["altura"] == 978409 and isinstance(jn["ms"], int) and jn["edad"] is not None and "nodo.prueba" not in s.get_data(as_text=True), f"la fila «Nodo» {jn}")
    check(luz.get("/api/sistema").status_code == 403, "la lectora no ve el estado del sistema")
    # Las cabeceras de más llegan al nodo y no salen en ninguna respuesta ni en el registro
    server.MEMPOOL_CABECERAS = {"CF-Access-Client-Id": "id-secreto-60", "CF-Access-Client-Secret": "secreto-60"}
    _out = _io60.StringIO()
    with _ctx60.redirect_stdout(_out):
        _reset60(); nodo.cabeceras.clear(); server._refrescar_red()
        txt = luz.get("/api/red").get_data(as_text=True) + adm.get("/api/sistema").get_data(as_text=True)
    check(nodo.cabeceras and all(c == server.MEMPOOL_CABECERAS for c in nodo.cabeceras), "las cabeceras llegan a cada petición al nodo")
    check("secreto-60" not in txt and "secreto-60" not in _out.getvalue() and "nodo.prueba" not in _out.getvalue(), "las cabeceras no salen en ninguna respuesta ni en el registro")
    check(not any("secreto" in json.dumps(dict(a)) for a in audit()), "ni en la auditoría")
    server.MEMPOOL_CABECERAS = {}
    # `_altura_punta` reutiliza la altura fresca de /api/red (no pregunta otra vez)
    server._punta.update(altura=0, ts=0.0); _reset60(); server._refrescar_red(); n = len(nodo.llamadas)
    check(server._altura_punta() == 978409 and len(nodo.llamadas) == n, "las confirmaciones usan la altura de /api/red si es fresca")
finally:
    server._get_json, server.MEMPOOL_URL, server.MEMPOOL_CABECERAS, server._lanzar_red, server._dormir = _ant60
    _reset60()
# En todo el servidor no queda la dirección de un servidor público de la red (la fuente es solo el nodo de la casa). El enlace «Ver en
# mempool.space» de la lista es un enlace que la persona abre si quiere (no una consulta de la app): sigue en el navegador.
for _py in sorted(_glob0.glob(os.path.join(APP, "*.py"))):
    _t60 = open(_py, encoding="utf-8").read()
    check(not re.search(r"mempool\.space/api|blockstream\.info/api|mempool\.emzy|https://[\w.-]*mempool[\w.-]*\.\w+/api", _t60), f"{os.path.basename(_py)}: sin la dirección de un servidor público de la red")

# ------------------------------------------------------------------ (Campamento 69, idea 66) la bandeja de avisos
# Migración 20: idempotente; una base en la 19 aplica solo la 20 y la tabla nace vacía.
import tempfile as _tmp69
_ruta69 = os.path.join(_tmp69.mkdtemp(), "v19.db")
_src = server.connect(); _cm = sqlite3.connect(_ruta69); _src.backup(_cm); _src.close()
_cm.execute("DROP TABLE avisos_enviados"); _cm.execute("DELETE FROM esquema WHERE version = 20"); _cm.commit(); _cm.close()
_ant_db = server.DB_PATH
try:
    server.DB_PATH = _ruta69
    _cm = server.connect()
    check(server.migrar(_cm) == [20] and server.version_esquema(_cm) == server.VERSION_ESQUEMA and _cm.execute("SELECT COUNT(*) FROM avisos_enviados").fetchone()[0] == 0,
          "una base en la versión 19 aplica solo la 20 (la bandeja nace vacía)")
    check(server.migrar(_cm) == [], "y otra vez no aplica nada")
    server._m_avisos_enviados(_cm); _cm.commit()
    check(_cm.execute("SELECT COUNT(*) FROM avisos_enviados").fetchone()[0] == 0, "la migración 20 es idempotente")
    _cm.close()
finally:
    server.DB_PATH = _ant_db
# Lo que se manda queda en la bandeja de su cuenta (una fila por cuenta, no por aparato), y cada quien ve solo lo suyo.
_c69 = server.connect()
_c69.execute("DELETE FROM avisos_enviados"); _c69.commit()
auth.crear_usuario(_c69, "Luz69", "clave-de-luz-2069", "lector", "prueba"); auth.crear_usuario(_c69, "Sol69", "clave-de-sol-2069", "lector", "prueba")
_u69 = {r["nombre"]: r["id"] for r in _c69.execute("SELECT id, nombre FROM usuarios")}
_dest69 = [{"id": 900001, "usuario_id": _u69["Luz69"], "endpoint": "https://fcm.googleapis.com/x1", "p256dh": "k", "auth": "a"},
           {"id": 900002, "usuario_id": _u69["Luz69"], "endpoint": "https://fcm.googleapis.com/x2", "p256dh": "k", "auth": "a"}]
push.enviar_ahora(_c69, "movimiento", "Libro DCA", "Se anotó una compra de 25,000 sats.", "mov-69", destinos=_dest69)
check(_c69.execute("SELECT COUNT(*) FROM avisos_enviados").fetchone()[0] == 1, "dos aparatos de la misma cuenta: una sola fila en la bandeja")
for _i in range(push.MAX_BANDEJA + 5):
    push.anotar_en_bandeja(_c69, "hito", f"aviso {_i}", _dest69[:1])
_b69 = push.bandeja(_c69, _u69["Luz69"])
check(len(_b69) == push.MAX_BANDEJA and _b69[0]["texto"] == f"aviso {push.MAX_BANDEJA + 4}" and set(_b69[0]) == {"categoria", "texto", "ts"},
      "la bandeja guarda los últimos 30, del más nuevo al más viejo, y solo categoría, texto y cuándo")
check(push.bandeja(_c69, _u69["Sol69"]) == [], "la bandeja de otra cuenta sigue vacía")
push.anotar_en_bandeja(_c69, "hito", "sin cuenta", [{"id": 1}])
check(len(push.bandeja(_c69, _u69["Luz69"])) == push.MAX_BANDEJA, "un destino sin cuenta no anota nada")
_c69.close()
_r69 = cliente("Luz69", "clave-de-luz-2069").get("/api/avisos")
check(_r69.status_code == 200 and len(_r69.get_json()["avisos"]) == push.MAX_BANDEJA and "no-store" in _r69.headers.get("Cache-Control", ""), "GET /api/avisos: la lectora ve los suyos, sin caché")
check(cliente("Sol69", "clave-de-sol-2069").get("/api/avisos").get_json() == {"avisos": []}, "GET /api/avisos: otra cuenta no ve los de la primera")
check(server.app.test_client().get("/api/avisos").status_code == 401, "GET /api/avisos: sin sesión, 401")

# --- Método de compra: Quantfury (exchange) o billetera (migración 21, `compras.destino`)
# Una compra a la billetera cuenta en «Mi wallet» desde su fecha como un traslado «a_wallet» virtual (id −compra). Base aparte.
_ruta_mc = os.path.join(tempfile.mkdtemp(), "metodo.db")
_ant_db = server.DB_PATH
try:
    server.DB_PATH = _ruta_mc
    server.init_db()
    _cmc = server.connect(); auth.crear_usuario(_cmc, "Daf3r", CLAVE_ADMIN, "admin", "prueba"); auth.crear_usuario(_cmc, "Ana", "clave-de-ana-2026", "lector", "prueba"); _cmc.close()
    mc = cliente()
    def _ub():
        c = server.connect()
        try:
            return server.sats_en_exchange(c), server.saldos_wallets(server.traslados_vigentes(c)).get(0, 0), server.chequeo_contable(c)
        finally:
            c.close()
    def _compra(fecha, sats, **k):
        return mc.post("/api/compras", json={"fecha": fecha, "monto": round(sats / 1500, 2), "sats": sats, **k})
    # Migración idempotente desde una base sin la columna (y sin su fila en `esquema`)
    # (La 23, `wallet_id`, lleva un CHECK que nombra `destino`: se quita antes, y vuelve con su migración.)
    _v = sqlite3.connect(_ruta_mc); _v.execute("ALTER TABLE compras DROP COLUMN wallet_id"); _v.execute("ALTER TABLE compras DROP COLUMN destino")
    _v.execute("DELETE FROM esquema WHERE version IN (21, 23)"); _v.commit(); _v.close()
    _cv = server.connect()
    check(server.migrar(_cv) == [21, 23] and "destino" in server._columnas(_cv, "compras"), "una base sin la 21 (ni la 23) aplica solo esas (compras.destino)")
    server._m_compras_destino(_cv); _cv.commit()
    check(server.migrar(_cv) == [], "la migración 21 es idempotente")
    _cv.close()
    # Por defecto, exchange (Quantfury): lo de siempre
    r = _compra("2026-01-05", 100_000)
    check(r.status_code == 201 and r.get_json()["destino"] == "exchange", "sin destino, la compra queda en el exchange (Quantfury)")
    check(_ub()[:2] == (100_000, 0), "una compra en Quantfury no cuenta en la wallet")
    r = _compra("2026-01-06", 40_000, destino="billetera"); _cb = r.get_json()
    check(r.status_code == 201 and _cb["destino"] == "billetera", "POST acepta destino billetera")
    check(_ub()[:2] == (100_000, 40_000), "una compra a la billetera cuenta en la wallet desde su fecha, sin traslado")
    check(all(m.get("destino") in ("exchange", "billetera") for m in mc.get("/api/compras").get_json()), "GET devuelve destino en cada movimiento")
    check(mc.get("/api/traslados").get_json() == [], "la compra a la billetera no crea ningún traslado (es virtual)")
    for _malo in ("cripto", 3, True, "Billeteras"):
        check(_compra("2026-01-06", 1_000, destino=_malo).status_code == 400, f"destino inválido ({_malo!r}): 400")
    check(_compra("2026-01-07", 40_001, tipo="venta", destino="billetera").status_code == 400, "(23) una venta desde la billetera de más de lo que hay en ella: 400")
    check(_compra("2026-01-07", 1_000, destino="Quantfury").get_json()["destino"] == "exchange", "«Quantfury» vale como exchange")
    # PUT conserva el destino si no viene; lo cambia si viene
    _put = {"fecha": "2026-01-06", "monto": 30, "sats": 40_000}
    r = mc.put(f"/api/compras/{_cb['id']}", json={**_put, "nota": "a la fría"})
    check(r.status_code == 200 and r.get_json()["destino"] == "billetera", "PUT sin destino lo conserva")
    r = mc.put(f"/api/compras/{_cb['id']}", json={**_put, "tipo": "venta", "destino": "billetera"})
    check(r.status_code == 400, "(23) pasarla a venta desde la billetera dejaría la wallet en negativo: 400")
    check(r.get_json().get("revisar_saldos") is True, "(383) al rechazar la edición se pide releer los saldos")
    # Un retiro de Quantfury puede juntar varias compras, hasta lo que hay en el exchange ese día (las de billetera no se retiran otra vez)
    for _f in ("2026-01-08", "2026-01-09", "2026-01-10"):
        _compra(_f, 20_000)
    _ex, _w, _ = _ub()
    check((_ex, _w) == (161_000, 40_000), f"tres compras más en Quantfury: {(_ex, _w)}")
    r = mc.post("/api/traslados", json={"fecha": "2026-01-10", "sats": 161_001})
    check(r.get_json().get("revisar_saldos") is True, "(383) la hoja también puede recuperar un retiro sin saldo")
    check(r.status_code == 400,
          "un retiro no puede sacar del exchange más de lo que hay (lo de la billetera ya está en la wallet)")
    _r3 = mc.post("/api/traslados", json={"fecha": "2026-01-10", "sats": 60_000})
    check(_r3.status_code == 201 and _ub()[:2] == (101_000, 100_000), "un solo retiro por la suma de las tres compras de Quantfury")
    _rp = mc.post("/api/traslados", json={"fecha": "2026-01-11", "sats": 25_000})
    check(_rp.status_code == 201 and _ub()[:2] == (76_000, 125_000), "un retiro parcial deja el resto en el exchange")
    check(mc.post("/api/traslados", json={"fecha": "2026-01-11", "sats": 76_001}).status_code == 400, "y del resto no se puede retirar más de lo que queda")
    # Anular o editar la compra a la billetera de la que dependen traslados posteriores: 409 / 400
    _vuelta = mc.post("/api/traslados", json={"fecha": "2026-01-12", "sats": 125_000, "sentido": "a_exchange"})
    check(_vuelta.status_code == 201 and _ub()[:2] == (201_000, 0), "de vuelta al exchange, todo lo de la wallet (también lo de la compra a billetera)")
    check(mc.delete(f"/api/compras/{_cb['id']}").status_code == 409, "anular la compra a billetera de la que depende un traslado posterior: 409")
    check(mc.put(f"/api/compras/{_cb['id']}", json={**_put, "destino": "exchange"}).status_code == 400, "pasarla a Quantfury dejaría la wallet en negativo: 400")
    check(mc.put(f"/api/compras/{_cb['id']}", json={**_put, "sats": 30_000}).status_code == 400, "bajarle los sats también: 400")
    check(mc.put(f"/api/compras/{_cb['id']}", json={**_put, "fecha": "2026-01-13"}).status_code == 400, "moverla después del traslado de vuelta: 400")
    check(_ub()[2] == [] and mc.get("/api/compras").get_json()[1]["destino"] == "billetera", "lo rechazado no cambia nada y la base cuadra")
    check(mc.delete(f"/api/traslados/{_vuelta.get_json()['id']}").status_code == 204, "se anula el traslado de vuelta")
    check(mc.put(f"/api/compras/{_cb['id']}", json={**_put, "sats": 45_000}).status_code == 200 and _ub()[:2] == (76_000, 130_000),
          "subirle los sats a la compra a billetera sube la wallet")
    # Se puede confirmar el gasto desde Quantfury. La ubicación se recorta y el chequeo conserva la diferencia pendiente.
    _cmc = server.connect(); _cmc.execute("UPDATE traslados SET anulada_ts = 1"); _cmc.execute("UPDATE compras SET anulada_ts = 1"); _cmc.commit(); _cmc.close()
    check(_compra("2026-02-01", 100, destino="billetera").status_code == 201, "compra 100 a billetera")
    check(_compra("2026-02-02", 80, tipo="venta").status_code == 201, "gasto de 80 (las ventas siguen sin validar traslados, como hoy)")
    check(_compra("2026-02-03", 50, destino="billetera").status_code == 201, "otra compra a billetera no da 400 aunque la wallet quedara «por encima»")
    _ex, _w, _ch = _ub()
    check(_ex == 0 and _w == 150 and len(_ch) == 1 and "80 sats" in _ch[0] and "2026-02-02" in _ch[0],
          f"el chequeo avisa del desfase sin recortar los 80 sats ni perder el día de origen {(_ex, _w, _ch)}")
    # CSV: columna final destino; un CSV sin ella entra como exchange
    _csv = mc.get("/api/export.csv").get_data(as_text=True)
    check(_csv.splitlines()[0].endswith(",destino,wallet,referencia,wallet_ref,wallet_archivada,comision_de") and any(l.rsplit(",", 4)[0].endswith(",billetera,") for l in _csv.splitlines()), "el CSV lleva la columna destino")
    _cmc = server.connect(); _cmc.execute("UPDATE compras SET anulada_ts = 1"); _cmc.commit(); _cmc.close()
    r = mc.post("/api/import", data=_csv, content_type="text/csv")
    check(r.status_code == 200 and r.get_json()["nuevas"] == 3 and sorted(m["destino"] for m in mc.get("/api/compras").get_json()) == ["billetera", "billetera", "exchange"],
          "importar el CSV conserva el destino")
    r = mc.post("/api/import", data="fecha,monto_usd,sats\n2026-02-04,5,7000\n", content_type="text/csv")
    check(r.status_code == 200 and [m["destino"] for m in mc.get("/api/compras").get_json() if m["fecha"] == "2026-02-04"] == ["exchange"],
          "un CSV sin columna destino entra como exchange")
    r = mc.post("/api/import", data="fecha,monto_usd,sats,tipo,destino\n2026-02-05,5,100,venta,billetera\n2026-02-05,5,7002,compra,wallet\n", content_type="text/csv")
    check(r.status_code == 200 and r.get_json()["nuevas"] == 2 and not r.get_json()["omitidas"]
          and [m["destino"] for m in mc.get("/api/compras").get_json() if m["fecha"] == "2026-02-05" and m["tipo"] == "venta"] == ["billetera"],
          "(23) en el CSV, una venta desde la billetera entra (sale de «Mi wallet») y «wallet» vale")
    # Auditoría: el destino en antes/después
    _al = [json.loads(a["despues"]) for a in audit("alta") if a["despues"]]
    check(any(d.get("destino") == "billetera" for d in _al), "la auditoría de un alta guarda el destino")
    _ed = [a for a in audit("edicion") if a["antes"] and json.loads(a["antes"]).get("destino") == "billetera"]
    check(bool(_ed), "la auditoría de una edición guarda el destino antes y después")
    # TXID: el de un traslado no se acepta en silencio en una compra, ni al revés
    _tx = "ab" * 32
    _cmc = server.connect(); _cmc.execute("UPDATE traslados SET anulada_ts = 1"); _cmc.commit(); _cmc.close()
    _t = mc.post("/api/traslados", json={"fecha": "2026-02-06", "sats": 5_000, "txid": _tx})
    check(_t.status_code == 201 and "txid_en_compra" not in _t.get_json(), "un traslado con TXID nuevo, sin aviso")
    r = _compra("2026-02-06", 1_000, txid=_tx)
    check(r.status_code == 201 and r.get_json().get("txid_en_traslado") == [_t.get_json()["id"]], "una compra con el TXID de un traslado: avisa (txid_en_traslado)")
    r2 = mc.post("/api/traslados", json={"fecha": "2026-02-06", "sats": 1_000, "txid": _tx})
    check(r2.status_code == 201 and r2.get_json().get("txid_en_compra") == [r.get_json()["id"]], "un traslado con el TXID de una compra: avisa (txid_en_compra)")
    r = mc.put(f"/api/compras/{r.get_json()['id']}", json={"fecha": "2026-02-06", "monto": 1, "sats": 1_000})
    check(r.status_code == 200 and r.get_json().get("txid_en_traslado"), "también al editar (conserva el TXID y avisa)")
    # Un traslado no es compra ni venta: no entra en el saldo ni en el CSV de compras
    _sal = sum(-m["sats"] if m["tipo"] == "venta" else m["sats"] for m in mc.get("/api/compras").get_json())
    _cmc = server.connect()
    check(sum(-s if t == "venta" else s for _f, _i, t, s in server.movimientos(_cmc)) == _sal, "los traslados no cambian el saldo")
    _cmc.close()
    # Los traslados virtuales (compras a billetera) no salen en el CSV de traslados ni en el ZIP: solo lo anotado como traslado
    check(any(m["destino"] == "billetera" for m in mc.get("/api/compras").get_json()), "(hay compras a billetera vigentes)")
    _ct = mc.get("/api/traslados.csv").get_data(as_text=True).strip().splitlines()[1:]
    check(len(_ct) == len(mc.get("/api/traslados").get_json()) == 2 and all(l.split(",")[2] == "a_wallet" and l.split(",")[3] == _tx for l in _ct),
          f"traslados.csv lista solo los dos traslados anotados, no las compras a billetera {_ct}")
    _zt = zipfile.ZipFile(_io.BytesIO(mc.get("/api/todo.zip").data)).read("traslados.csv").decode().strip().splitlines()[1:]
    check(_zt == _ct, "el ZIP tampoco los lista")
    # Un traslado no avisa a nadie (ni movimiento, ni hito, ni bandeja); una compra sí (control)
    _avisos_mc, _notificar_orig = [], push.notificar
    push.notificar = lambda *a, **k: _avisos_mc.append(a[1])
    try:
        check(mc.post("/api/traslados", json={"fecha": "2026-02-07", "sats": 1_000}).status_code == 201 and _avisos_mc == [], "un traslado no genera ningún aviso")
        check(mc.post("/api/traslados", json={"fecha": "2026-02-07", "sats": 1_000, "sentido": "a_exchange"}).status_code == 201 and _avisos_mc == [], "ni el de vuelta al exchange")
        check(_compra("2026-02-07", 2_000, destino="billetera").status_code == 201 and "movimiento" in _avisos_mc, "una compra a billetera sí avisa como compra (control)")
    finally:
        push.notificar = _notificar_orig
    # Gasto pagado desde la billetera (decisión abierta del dueño): las ventas no se validan contra los traslados, así que
    # tras «billetera 100 → gasto 80» la wallet queda recortada al saldo y el exchange en 0. Una compra de 30 en Quantfury
    # no se puede retirar hasta anotar antes el traslado «De mi wallet al exchange» por lo gastado (la regla de siempre).
    _cmc = server.connect(); _cmc.execute("UPDATE traslados SET anulada_ts = 1"); _cmc.execute("UPDATE compras SET anulada_ts = 1"); _cmc.commit(); _cmc.close()
    _compra("2026-03-01", 100, destino="billetera"); _compra("2026-03-02", 80, tipo="venta"); _compra("2026-03-03", 30)
    check(_ub()[0] == 0, f"billetera 100, gasto 80, compra Quantfury 30: el exchange queda en 0 ({_ub()[0]})")
    check(mc.post("/api/traslados", json={"fecha": "2026-03-04", "sats": 30}).status_code == 400, "y retirar esos 30 da 400 (el gasto se contó en el exchange)")
    check(mc.post("/api/traslados", json={"fecha": "2026-03-02", "sats": 80, "sentido": "a_exchange"}).status_code == 201, "anotando antes del gasto el traslado de la wallet al exchange…")
    check(mc.post("/api/traslados", json={"fecha": "2026-03-04", "sats": 30}).status_code == 201 and _ub()[:2] == (0, 50), "…el retiro de 30 ya entra")
    check(cliente("Ana", "clave-de-ana-2026").post("/api/compras", json={"fecha": "2026-02-06", "monto": 1, "sats": 1_000, "destino": "billetera"}).status_code == 403,
          "una lectora no anota (403)")
finally:
    server.DB_PATH = _ant_db

# --- (70) Traslados entre wallets (migración 22): de una wallet a otra, sin pasar por el exchange, con su comisión de red.
_d_ew = tempfile.mkdtemp()
_ruta_ew = os.path.join(_d_ew, "entre.db")
_ant_db = server.DB_PATH
try:
    server.DB_PATH = _ruta_ew
    server.init_db()
    # Migración 22 desde una base en la 21: la tabla se rehace con los mismos ids, las anuladas y el contador de AUTOINCREMENT
    _v = server.connect()
    _v.execute("DROP TABLE traslados")
    _v.execute("""CREATE TABLE traslados (id INTEGER PRIMARY KEY AUTOINCREMENT,
        fecha TEXT NOT NULL CHECK (fecha GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'), sats INTEGER NOT NULL CHECK (sats > 0),
        sentido TEXT NOT NULL DEFAULT 'a_wallet' CHECK (sentido IN ('a_wallet', 'a_exchange')), txid TEXT CHECK (txid IS NULL OR length(txid) = 64),
        nota TEXT CHECK (nota IS NULL OR length(nota) <= 120), creado INTEGER NOT NULL, anulada_ts INTEGER, anulada_por TEXT,
        wallet_id INTEGER REFERENCES wallets(id))""")
    _v.execute("INSERT INTO wallets (nombre, creado) VALUES ('Ledger', 1)")
    _v.execute(f"INSERT INTO compras (fecha, monto, precio, sats, creado) VALUES ('2026-01-02', 100, {100 * 1e8 / 1_000_000}, 1000000, 1)")
    _v.execute("INSERT INTO traslados (id, fecha, sats, sentido, creado, nota) VALUES (3, '2026-01-03', 600000, 'a_wallet', 1, 'vieja')")
    _v.execute("INSERT INTO traslados (id, fecha, sats, sentido, creado, wallet_id) VALUES (5, '2026-01-04', 100000, 'a_wallet', 1, 1)")
    _v.execute("INSERT INTO traslados (id, fecha, sats, sentido, creado, anulada_ts, anulada_por) VALUES (8, '2026-01-04', 7, 'a_exchange', 1, 9, 'Daf3r')")
    _v.execute("UPDATE sqlite_sequence SET seq = 12 WHERE name = 'traslados'")  # (un id que se gastó en una escritura deshecha)
    _v.execute("DELETE FROM esquema WHERE version = 22")
    _v.commit()
    _antes22 = [tuple(r) for r in _v.execute("SELECT id, fecha, sats, sentido, txid, nota, creado, anulada_ts, anulada_por, wallet_id FROM traslados ORDER BY id")]
    _v.execute("CREATE TABLE traslados_22 (x INTEGER)"); _v.commit()  # lo que dejaría un intento a medias
    check(server.migrar(_v) == [22], "una base en la versión 21 aplica solo la 22 (aunque quedara una tabla temporal de un intento a medias)")
    _sql22 = _v.execute("SELECT sql FROM sqlite_master WHERE name = 'traslados'").fetchone()[0]
    check("entre_wallets" in _sql22 and not _v.execute("SELECT 1 FROM sqlite_master WHERE name = 'traslados_22'").fetchone(), "la tabla nueva admite entre_wallets y no queda la temporal")
    check([tuple(r) for r in _v.execute("SELECT id, fecha, sats, sentido, txid, nota, creado, anulada_ts, anulada_por, wallet_id FROM traslados ORDER BY id")] == _antes22,
          "lo ya anotado no cambia (mismos ids, también la anulada)")
    check(_v.execute("SELECT seq FROM sqlite_sequence WHERE name = 'traslados'").fetchone()[0] == 12, "el contador de ids se conserva")
    server._m_traslados_entre_wallets(_v); _v.commit()
    check(server.migrar(_v) == [] and _v.execute("SELECT sql FROM sqlite_master WHERE name = 'traslados'").fetchone()[0] == _sql22, "la migración 22 es idempotente")
    for _malo in ("INSERT INTO traslados (fecha, sats, sentido, creado) VALUES ('2026-01-05', 1, 'raro', 1)",
                  "INSERT INTO traslados (fecha, sats, sentido, creado, wallet_id, wallet_destino_id) VALUES ('2026-01-05', 1, 'entre_wallets', 1, 1, 1)",
                  "INSERT INTO traslados (fecha, sats, sentido, creado) VALUES ('2026-01-05', 1, 'entre_wallets', 1)",
                  "INSERT INTO traslados (fecha, sats, sentido, creado, wallet_destino_id) VALUES ('2026-01-05', 1, 'a_wallet', 1, 1)",
                  "INSERT INTO traslados (fecha, sats, sentido, creado, wallet_destino_id, comision) VALUES ('2026-01-05', 1, 'entre_wallets', 1, 1, 5)"):
        try:
            _v.execute(_malo); _v.rollback(); check(False, f"el CHECK debió rechazar: {_malo}")
        except sqlite3.IntegrityError:
            _v.rollback(); check(True, "")
    check(True, "los CHECK rechazan un sentido raro, origen = destino, destino fuera de entre_wallets y una comisión sin su gasto")
    # La prueba reconstruyó toda la tabla de la 21. Tras comprobar la 22 por
    # separado, reinstalar también las columnas de las versiones posteriores.
    _v.execute("DELETE FROM esquema WHERE version IN (29,31)")
    _v.commit()
    check(server.migrar(_v) == [29, 31] and server.migrar(_v) == [], "tras la 22 cada traslado recupera sus columnas nuevas una vez")
    _v.close()
    _cx = server.connect(); auth.crear_usuario(_cx, "Daf3r", CLAVE_ADMIN, "admin", "prueba"); auth.crear_usuario(_cx, "Ana", "clave-de-ana-2026", "lector", "prueba"); _cx.close()
    ew = cliente()
    def _ew_ub():
        c = server.connect()
        try:
            w = server.saldos_wallets(server.traslados_vigentes(c))
            saldo = sum(-s if t == "venta" else s for _f, _i, t, s in server.movimientos(c))
            return {"ex": server.sats_en_exchange(c), "mi": w.get(0, 0), "ledger": w.get(1, 0), "saldo": saldo, "chequeo": server.chequeo_contable(c)}
        finally:
            c.close()
    _u0 = _ew_ub()
    check(_u0 == {"ex": 300_000, "mi": 600_000, "ledger": 100_000, "saldo": 1_000_000, "chequeo": []}, f"punto de partida {_u0}")
    _mov = lambda **k: ew.post("/api/traslados", json={"fecha": "2026-01-10", "sentido": "entre_wallets", **k})  # noqa: E731
    # Validaciones
    check(_mov(sats=1000, wallet_id=None, wallet_destino_id=None).status_code == 400, "origen = destino (las dos «Mi wallet»): 400")
    check(_mov(sats=1000, wallet_id=1, wallet_destino_id=1).status_code == 400, "origen = destino (Ledger): 400")
    check(_mov(sats=0, wallet_destino_id=1).status_code == 400 and _mov(sats=-5, wallet_destino_id=1).status_code == 400, "sats no positivos: 400")
    check(_mov(sats=1000, wallet_destino_id=99).status_code == 400, "una wallet que no existe: 400")
    check(_mov(sats=1000, wallet_destino_id=1, comision=300).status_code == 400 and "dólares" in _mov(sats=1000, wallet_destino_id=1, comision=300).get_json()["error"],
          "una comisión sin sus dólares: 400 (no se guarda a medias)")
    check(_mov(sats=1000, wallet_destino_id=1, comision="x", comision_monto=1).status_code == 400, "una comisión que no es un entero: 400")
    check(ew.post("/api/traslados", json={"fecha": "2026-01-10", "sats": 10, "wallet_destino_id": 1}).status_code == 400
          and ew.post("/api/traslados", json={"fecha": "2026-01-10", "sats": 10, "comision": 5}).status_code == 400, "un traslado con el exchange no lleva destino ni comisión: 400")
    r = _mov(sats=100_001, wallet_id=1)
    check(r.status_code == 400 and "«Ledger»" in r.get_json()["error"], f"el origen no alcanza: 400 con el nombre de la wallet ({r.get_json()})")
    r = _mov(sats=599_900, wallet_destino_id=1, comision=101, comision_monto=0.1)
    check(r.status_code == 400 and "«Mi wallet»" in r.get_json()["error"], f"contando la comisión, Mi wallet no alcanza: 400 con su nombre ({r.get_json()})")
    check(_ew_ub() == _u0 and len(ew.get("/api/compras").get_json()) == 1, "lo rechazado no deja nada (ni el gasto de la comisión)")
    check(cliente("Ana", "clave-de-ana-2026").post("/api/traslados", json={"fecha": "2026-01-10", "sats": 10, "sentido": "entre_wallets", "wallet_destino_id": 1}).status_code == 403,
          "una lectora no anota (403)")
    check(server.app.test_client().post("/api/traslados", json={"fecha": "2026-01-10", "sats": 10, "sentido": "entre_wallets", "wallet_destino_id": 1},
                                        headers={"X-Libro": "1"}).status_code in (401, 403), "sin sesión no se anota")
    check(ew.post("/api/traslados", json={"fecha": "2026-01-10", "sats": 10, "sentido": "entre_wallets", "wallet_destino_id": 1},
                  headers={"Sec-Fetch-Site": "cross-site"}).status_code == 403, "desde otro sitio: 403")
    # Sin comisión: el origen baja, el destino sube, el exchange y el saldo no cambian. Un traslado no avisa a nadie.
    _avisos_ew, _notificar_orig = [], push.notificar
    push.notificar = lambda *a, **k: _avisos_ew.append(a[1])
    try:
        r = _mov(sats=200_000, wallet_destino_id=1, nota="a la fría")
        _t1 = r.get_json()
        check(r.status_code == 201 and _t1["sentido"] == "entre_wallets" and _t1["wallet_id"] is None and _t1["wallet_destino_id"] == 1 and _t1["comision"] is None
              and "gasto" not in _t1, f"POST entre wallets sin comisión {_t1}")
        check(_ew_ub() == {**_u0, "mi": 400_000, "ledger": 300_000}, f"Mi wallet −200,000, Ledger +200,000; exchange y saldo iguales {_ew_ub()}")
        # Con comisión: sale del origen (llegaron + comisión), el destino recibe lo que llegó y el saldo baja en la comisión (un gasto)
        r = ew.post("/api/traslados", json={"fecha": "2026-01-11", "sats": 50_000, "sentido": "entre_wallets", "wallet_id": 1, "wallet_destino_id": None,
                                            "comision": 1_500, "comision_monto": 1.5, "txid": "c" * 64})
        _t2 = r.get_json()
        check(r.status_code == 201 and _t2["comision"] == 1_500 and _t2["gasto"]["tipo"] == "venta" and _t2["gasto"]["sats"] == 1_500
              and _t2["gasto"]["nota"] == "Comisión de red" and _t2["comision_id"] == _t2["gasto"]["id"], f"POST con comisión crea su gasto {_t2}")
        check(_ew_ub() == {**_u0, "mi": 450_000, "ledger": 248_500, "saldo": 998_500}, f"Ledger −51,500, Mi wallet +50,000, saldo −1,500 y el exchange igual {_ew_ub()}")
        check(_avisos_ew == [], f"un traslado entre wallets (con su comisión) no genera ningún aviso {_avisos_ew}")
    finally:
        push.notificar = _notificar_orig
    _ts = ew.get("/api/traslados").get_json()
    check(next(t for t in _ts if t["id"] == _t2["id"])["wallet_destino_id"] is None and {t["sentido"] for t in _ts} == {"a_wallet", "entre_wallets"},
          "GET devuelve el sentido, el destino y la comisión")
    # La auditoría (el Historial) lleva origen, destino y comisión; el gasto, su alta
    _aud = ew.get("/api/auditoria").get_json()
    check(any(a["accion"] == "alta" and a["entidad"] == "traslado" and (a.get("despues") or {}).get("comision") == 1_500 for a in _aud)
          and any(a["accion"] == "alta" and a["entidad"] == "compra" and (a.get("despues") or {}).get("nota") == "Comisión de red" for a in _aud),
          "el alta del traslado y la de su gasto quedan en la auditoría")
    # El gasto de la comisión no se anula ni se mueve solo (el exchange se descuadraría): se anula con el traslado
    r = ew.delete(f"/api/compras/{_t2['comision_id']}")
    check(r.status_code == 409 and "anula el traslado" in r.get_json()["error"], "anular el gasto de la comisión solo: 409")
    _g = _t2["gasto"]
    check(ew.put(f"/api/compras/{_g['id']}", json={"fecha": _g["fecha"], "monto": 1.5, "sats": 1_400}).status_code == 400, "cambiarle los sats: 400")
    check(ew.put(f"/api/compras/{_g['id']}", json={"fecha": _g["fecha"], "monto": 1.6, "sats": 1_500, "nota": "red"}).status_code == 200, "los dólares o la nota sí se cambian")
    # Archivar: Ledger tiene sats (409)
    check(ew.delete("/api/wallets/1").status_code == 409, "una wallet con sats no se archiva (409)")
    # Un retiro posterior que depende del movimiento: anular el movimiento da 409
    check(ew.post("/api/traslados", json={"fecha": "2026-01-12", "sats": 290_000, "sentido": "a_exchange", "wallet_id": 1}).status_code == 400,
          "de Ledger no sale más de lo que tiene")
    _t3 = ew.post("/api/traslados", json={"fecha": "2026-01-12", "sats": 240_000, "sentido": "a_exchange", "wallet_id": 1}).get_json()
    check(ew.delete(f"/api/traslados/{_t1['id']}").status_code == 409, "anular un movimiento del que dependen traslados posteriores: 409")
    check(ew.delete(f"/api/traslados/{_t3['id']}").status_code == 204, "(anulado el retiro de Ledger)")
    # Anular el movimiento con comisión: se anula también su gasto (el saldo vuelve) y la fila se conserva
    _ub_antes = _ew_ub()
    check(ew.delete(f"/api/traslados/{_t2['id']}").status_code == 204, "anular el movimiento con comisión: 204")
    check(_ew_ub() == {**_ub_antes, "mi": 400_000, "ledger": 300_000, "saldo": 1_000_000}, f"origen, destino y saldo vuelven; el exchange igual {_ew_ub()}")
    _cx = server.connect()
    check(_cx.execute("SELECT anulada_ts IS NOT NULL FROM compras WHERE id = ?", (_g["id"],)).fetchone()[0] == 1
          and _cx.execute("SELECT anulada_ts IS NOT NULL FROM traslados WHERE id = ?", (_t2["id"],)).fetchone()[0] == 1, "las dos filas se quedan, anuladas")
    _cx.close()
    _aud = ew.get("/api/auditoria").get_json()
    check(sum(1 for a in _aud if a["accion"] == "anulacion" and a["entidad_id"] in (_g["id"], _t2["id"])) >= 2, "las dos anulaciones quedan en la auditoría")
    # «Deshacer» vuelve a anotarlo igual (con su comisión)
    r = ew.post("/api/traslados", json={"fecha": "2026-01-11", "sats": 50_000, "sentido": "entre_wallets", "wallet_id": 1, "comision": 1_500, "comision_monto": 1.6})
    check(r.status_code == 201 and _ew_ub()["saldo"] == 998_500, "volver a anotarlo (Deshacer) recrea su gasto")
    # El chequeo contable: limpio; si el gasto desapareciera por fuera, lo dice
    check(_ew_ub()["chequeo"] == [], "el chequeo contable no ve problemas con movimientos entre wallets")
    _cx = server.connect(); _cx.execute("UPDATE compras SET anulada_ts = 1 WHERE id = ?", (r.get_json()["comision_id"],)); _cx.commit()
    check(any("su gasto ya no está" in p for p in server.chequeo_contable(_cx)), "el chequeo contable ve una comisión sin su gasto")
    _cx.execute("UPDATE compras SET anulada_ts = NULL WHERE id = ?", (r.get_json()["comision_id"],)); _cx.commit(); _cx.close()
    # Una wallet de destino archivada no recibe
    _w2 = ew.post("/api/wallets", json={"nombre": "Vieja"}).get_json()
    check(ew.delete(f"/api/wallets/{_w2['id']}").status_code == 204 and _mov(sats=10, wallet_destino_id=_w2["id"]).status_code == 400, "una wallet archivada no recibe (400)")
    # CSV: columnas al final, nombres de las dos wallets y la comisión
    _csv_t = ew.get("/api/traslados.csv").get_data(as_text=True)
    _lin = _csv_t.strip().splitlines()
    check(_lin[0] == "fecha,sats,sentido,txid,nota,wallet,wallet_destino,comision,referencia,wallet_ref,wallet_archivada,wallet_destino_ref,wallet_destino_archivada,comision_ref", "la cabecera mantiene wallet_destino y comision antes de las referencias")
    _columnas_anteriores = [linea.rsplit(",", 6)[0] for linea in _lin]
    check("2026-01-10,200000,entre_wallets,,a la fría,Mi wallet,Ledger," in _columnas_anteriores and "2026-01-11,50000,entre_wallets,,,Ledger,Mi wallet,1500" in _columnas_anteriores,
          f"cada movimiento con su origen, su destino y su comisión {_lin}")
    _zip = zipfile.ZipFile(_io.BytesIO(ew.get("/api/todo.zip").data))
    check(_zip.read("traslados.csv").decode() == _csv_t and "wallet_destino" in _zip.read("LEEME.txt").decode(), "el ZIP lleva el mismo CSV y el LEEME lo explica")
    _csv_c = _zip.read("compras.csv").decode()
    _fin = _ew_ub()
    # Ida y vuelta: compras.csv y traslados.csv en una base vacía dan las mismas wallets, el mismo exchange y el mismo saldo
    server.DB_PATH = os.path.join(_d_ew, "vacia.db")
    server.init_db()
    _cx = server.connect(); auth.crear_usuario(_cx, "Daf3r", CLAVE_ADMIN, "admin", "prueba"); _cx.close()
    ew2 = cliente()
    _hc = {"Content-Type": "text/csv"}
    r = ew2.post("/api/traslados/import", data=_csv_t, headers=_hc)
    check(r.status_code == 400 and "No se importó nada" in r.get_json()["error"], f"sin las compras, el archivo no cuadra y se rechaza entero {r.get_json()}")
    check(ew2.get("/api/wallets").get_json() == [], "y no deja wallets a medias")
    check(ew2.post("/api/import", data=_csv_c, headers=_hc).status_code == 200, "(importadas las compras)")
    r = ew2.post("/api/traslados/import", data=_csv_t, headers=_hc)
    _j = r.get_json()
    check(r.status_code == 200 and _j["omitidos"] == [] and _j["wallets_creadas"] == ["Ledger"], f"después de las compras, entra todo y crea Ledger {_j}")
    _ida = _ew_ub()
    check({k: _ida[k] for k in ("ex", "mi", "ledger", "saldo")} == {k: _fin[k] for k in ("ex", "mi", "ledger", "saldo")} and _ida["chequeo"] == [],
          f"mismas wallets, exchange y saldo que el original {_ida} {_fin}")
    check(len(ew2.get("/api/compras").get_json()) == len(_csv_c.strip().splitlines()) - 1, "el gasto de la comisión no se crea dos veces")
    r = ew2.post("/api/traslados/import", data=_csv_t, headers=_hc)
    check(r.get_json()["nuevos"] == 0 and _ew_ub() == _ida, "importar otra vez no cambia nada")
    check(ew2.post("/api/import", data=_csv_c, headers=_hc).get_json().get("nuevas", 0) == 0 and _ew_ub() == _ida, "ni las compras otra vez")
    # Una comisión sin su gasto en las compras: esa línea se omite
    r = ew2.post("/api/traslados/import", data="fecha,sats,sentido,txid,nota,wallet,wallet_destino,comision\n2026-01-13,100,entre_wallets,,,Mi wallet,Ledger,77\n", headers=_hc)
    check(r.get_json()["nuevos"] == 0 and "importa primero las compras" in r.get_json()["omitidos"][0], "una comisión sin su gasto: la línea se omite")
    # Un CSV de antes (sin las columnas nuevas) entra igual; un movimiento a una wallet nueva la crea; uno que deja una wallet en negativo, nada
    r = ew2.post("/api/traslados/import", data="fecha,sats,sentido,txid,nota,wallet\n2026-01-13,1000,a_exchange,,vieja,\n", headers=_hc)
    check(r.status_code == 200 and r.get_json()["nuevos"] == 1, "un CSV de antes entra igual")
    r = ew2.post("/api/traslados/import", data="fecha,sats,sentido,txid,nota,wallet,wallet_destino,comision\n2026-01-13,1000,entre_wallets,,,Ledger,Trezor,\n", headers=_hc)
    check(r.get_json()["nuevos"] == 1 and r.get_json()["wallets_creadas"] == ["Trezor"], "un movimiento a una wallet nueva la crea")
    r = ew2.post("/api/traslados/import", data="fecha,sats,sentido,txid,nota,wallet,wallet_destino,comision\n2026-01-14,5000,entre_wallets,,,Trezor,Otra,\n", headers=_hc)
    check(r.status_code == 400 and "«Trezor»" in r.get_json()["error"] and "Otra" not in [w["nombre"] for w in ew2.get("/api/wallets").get_json()],
          "un archivo que deja una wallet en negativo se rechaza entero (y no crea la wallet)")
    r = ew2.post("/api/traslados/import", data="fecha,sats,sentido,txid,nota,wallet,wallet_destino,comision\n2026-01-14,5,entre_wallets,,,Ledger,ledger,\n", headers=_hc)
    check(r.get_json()["nuevos"] == 0 and "misma wallet" in r.get_json()["omitidos"][0], "origen = destino en el CSV: se omite")
finally:
    server.DB_PATH = _ant_db

# --- (70) Compras y ventas con su wallet (migración 23, `compras.wallet_id`): `destino` dice dónde están los sats de un movimiento, en
# una compra dónde quedaron y en una venta o gasto de dónde salieron: Quantfury (`exchange`) o una wallet (`billetera` + `wallet_id`,
# NULL = «Mi wallet»). Una venta desde una wallet es una pierna virtual que resta de esa wallet (el exchange no cambia). Base aparte.
_ruta_cw = os.path.join(tempfile.mkdtemp(), "conwallet.db")
_ant_db = server.DB_PATH
try:
    server.DB_PATH = _ruta_cw
    server.init_db()
    # Migración 23 desde una base en la 22: lo de antes no cambia de significado
    _v = server.connect()
    _v.execute(f"INSERT INTO compras (fecha, monto, precio, sats, creado, destino) VALUES ('2026-01-01', 10, {10 * 1e8 / 30_000}, 30000, 1, 'billetera')")
    _v.execute(f"INSERT INTO compras (fecha, monto, precio, sats, creado, tipo) VALUES ('2026-01-02', 1, {1e8 / 5_000}, 5000, 1, 'venta')")
    _v.commit(); _v.close()
    _v = sqlite3.connect(_ruta_cw); _v.execute("ALTER TABLE compras DROP COLUMN wallet_id"); _v.execute("DELETE FROM esquema WHERE version = 23"); _v.commit(); _v.close()
    _v = server.connect()
    check(server.migrar(_v) == [23] and "wallet_id" in server._columnas(_v, "compras"), "(23) una base en la 22 aplica solo la 23 (compras.wallet_id)")
    server._m_compras_wallet(_v); _v.commit()
    check(server.migrar(_v) == [], "(23) la migración 23 es idempotente")
    check(server.traslados_vigentes(_v) == [("2026-01-01", -1, "a_wallet", 30000, 0)] and server.sats_en_exchange(_v) == 0,
          f"(23) lo de antes no cambia: la compra a la billetera sigue en «Mi wallet» y la venta sale de Quantfury {server.traslados_vigentes(_v)}")
    try:
        _v.execute("INSERT INTO compras (fecha, monto, precio, sats, creado, destino, wallet_id) VALUES ('2026-01-03', 1, 1, 1, 1, 'exchange', 1)"); _v.rollback()
        check(False, "(23) el CHECK debió rechazar una wallet en el exchange")
    except sqlite3.IntegrityError:
        _v.rollback(); check(True, "(23) el CHECK no deja una wallet en una fila del exchange")
    _v.execute("UPDATE compras SET anulada_ts = 1"); _v.commit(); _v.close()
    _cx = server.connect(); auth.crear_usuario(_cx, "Daf3r", CLAVE_ADMIN, "admin", "prueba"); auth.crear_usuario(_cx, "Ana", "clave-de-ana-2026", "lector", "prueba"); _cx.close()
    cw = cliente()
    _led = cw.post("/api/wallets", json={"nombre": "Ledger"}).get_json()["id"]
    def _cw_ub():
        c = server.connect()
        try:
            w = server.saldos_wallets(server.traslados_vigentes(c))
            saldo = sum(-s if t == "venta" else s for _f, _i, t, s in server.movimientos(c))
            return {"ex": server.sats_en_exchange(c), "mi": w.get(0, 0), "ledger": w.get(_led, 0), "saldo": saldo, "chequeo": server.chequeo_contable(c)}
        finally:
            c.close()
    def _mov(fecha, sats, **k):
        return cw.post("/api/compras", json={"fecha": fecha, "monto": round(sats / 1500, 2), "sats": sats, **k})
    # Una compra a una wallet extra y una a «Mi wallet»; una en Quantfury
    r = _mov("2026-02-01", 100_000, destino="billetera", wallet_id=_led); _cled = r.get_json()
    check(r.status_code == 201 and _cled["destino"] == "billetera" and _cled["wallet_id"] == _led, "(23) una compra queda en «Ledger» (POST con wallet_id)")
    check(_mov("2026-02-01", 50_000, destino="billetera").get_json()["wallet_id"] is None, "(23) sin wallet_id, a la billetera es «Mi wallet»")
    _mov("2026-02-01", 20_000)
    check({k: _cw_ub()[k] for k in ("ex", "mi", "ledger", "saldo")} == {"ex": 20_000, "mi": 50_000, "ledger": 100_000, "saldo": 170_000}, f"(23) cada compra en su sitio {_cw_ub()}")
    check(_mov("2026-02-01", 1_500, wallet_id=_led).get_json()["wallet_id"] is None, "(23) en Quantfury no hay wallet aunque venga wallet_id")
    check(_mov("2026-02-01", 1_500, destino="billetera", wallet_id=999).status_code == 400, "(23) una wallet que no existe: 400")
    check(_mov("2026-02-01", 1_500, destino="billetera", wallet_id="1").status_code == 400, "(23) un wallet_id que no es número: 400")
    check("revisar_saldos" not in _mov("2026-02-01", 1_500, destino="inexistente").get_json(),
          "(383) un error en los campos no activa la consulta de saldos")
    # Ventas desde una wallet: bajan esa wallet y el saldo; el exchange no cambia
    r = _mov("2026-02-02", 30_000, tipo="venta", destino="billetera", wallet_id=_led); _vled = r.get_json()
    _u = _cw_ub()
    check(r.status_code == 201 and _vled["wallet_id"] == _led and (_u["ex"], _u["mi"], _u["ledger"], _u["saldo"]) == (21_500, 50_000, 70_000, 141_500),
          f"(23) una venta desde «Ledger» baja Ledger y el saldo, no Quantfury {_u}")
    r = _mov("2026-02-02", 10_000, tipo="venta", destino="billetera", nota="gasto")
    _u = _cw_ub()
    check(r.status_code == 201 and (_u["ex"], _u["mi"], _u["ledger"]) == (21_500, 40_000, 70_000) and _u["chequeo"] == [], f"(23) un gasto desde «Mi wallet» {_u}")
    check(cw.get("/api/traslados").get_json() == [], "(23) ninguna crea un traslado (son piernas virtuales)")
    # Ninguna wallet en negativo por una venta (el error nombra la wallet y cuánto había)
    r = _mov("2026-02-03", 70_001, tipo="venta", destino="billetera", wallet_id=_led)
    check(r.get_json().get("revisar_saldos") is True, "(383) se pide actualizar la wallet al rechazar una venta")
    check(r.status_code == 400 and "«Ledger»" in r.get_json()["error"] and "había 70,000" in r.get_json()["error"], f"(23) no sale de Ledger más de lo que tiene {r.get_json()}")
    r = _mov("2026-02-03", 1_500, tipo="venta", destino="billetera", wallet_id=cw.post("/api/wallets", json={"nombre": "Fria"}).get_json()["id"])
    check(r.status_code == 400 and "no había nada" in r.get_json()["error"], f"(23) ni de una wallet vacía {r.get_json()}")
    r = _mov("2026-02-03", 40_001, tipo="venta", destino="billetera")
    check(r.status_code == 400 and "«Mi wallet»" in r.get_json()["error"], f"(23) ni de «Mi wallet» (con su nombre, hay otras) {r.get_json()}")
    check(_cw_ub()["saldo"] == 131_500, "(23) lo rechazado no cambia nada")
    # Una venta desde Quantfury sigue como siempre (sin validar lo que hay en el exchange: no se inventa una regla)
    check(_mov("2026-02-03", 25_000, tipo="venta").status_code == 201 and _cw_ub()["ex"] == 0, "(23) una venta de Quantfury de más de lo que hay ahí entra como antes (se recorta)")
    _cx = server.connect(); _cx.execute("UPDATE compras SET anulada_ts = 1 WHERE fecha = '2026-02-03'"); _cx.commit(); _cx.close()
    # Anular o editar la compra que alimenta una venta posterior desde su wallet: 409 / 400, con el nombre
    r = cw.delete(f"/api/compras/{_cled['id']}")
    check(r.status_code == 409 and "«Ledger»" in r.get_json()["error"], f"(23) anular la compra que llenó Ledger antes de una venta desde ahí: 409 {r.get_json()}")
    check("traslado" not in r.get_json()["error"].lower() and "2026-02-02" in r.get_json()["error"] and r.get_json()["revisar_saldos"],
          "(387) la venta de Ledger impide anular su compra, sin atribuirla a un traslado inexistente")
    _pc = {"fecha": "2026-02-01", "monto": 66.67, "sats": 100_000}
    check(cw.put(f"/api/compras/{_cled['id']}", json={**_pc, "sats": 29_999}).status_code == 400, "(23) bajarle los sats por debajo de lo vendido: 400")
    check(cw.put(f"/api/compras/{_cled['id']}", json={**_pc, "fecha": "2026-02-04"}).status_code == 400, "(23) moverla después de la venta: 400")
    check(cw.put(f"/api/compras/{_cled['id']}", json={**_pc, "destino": "billetera", "wallet_id": None}).status_code == 400, "(23) pasarla a «Mi wallet»: 400")
    check(cw.put(f"/api/compras/{_cled['id']}", json={**_pc, "destino": "exchange"}).status_code == 400, "(23) pasarla a Quantfury: 400")
    r = cw.put(f"/api/compras/{_cled['id']}", json={**_pc, "nota": "fría"})
    check(r.status_code == 200 and r.get_json()["wallet_id"] == _led, "(23) PUT sin wallet_id conserva la wallet")
    r = cw.put(f"/api/compras/{_vled['id']}", json={"fecha": "2026-02-02", "monto": 20, "sats": 30_000, "destino": "exchange"})
    check(r.status_code == 200 and r.get_json()["wallet_id"] is None and _cw_ub()["ledger"] == 100_000, "(23) la venta pasa a salir de Quantfury: Ledger vuelve a 100,000")
    r = cw.put(f"/api/compras/{_vled['id']}", json={"fecha": "2026-02-02", "monto": 20, "sats": 30_000, "destino": "billetera", "wallet_id": _led})
    check(r.status_code == 200 and _cw_ub()["ledger"] == 70_000, "(23) y vuelve a salir de Ledger")
    r = cw.put(f"/api/compras/{_vled['id']}", json={"fecha": "2026-02-02", "monto": 20, "sats": 100_001})
    check(r.status_code == 400 and "«Ledger»" in r.get_json()["error"], "(23) subirle los sats a la venta más allá de lo que hay: 400")
    # La auditoría guarda la wallet antes y después
    check(any(json.loads(a["despues"] or "{}").get("wallet_id") == _led and json.loads(a["antes"] or "{}").get("wallet_id") is None for a in audit("edicion")),
          "(23) la auditoría de una edición guarda wallet_id antes y después")
    # El mismo día: compra a Ledger y venta desde ella; retiro a Ledger y gasto desde ella; venta desde una wallet y retiro de todo Quantfury
    _cx = server.connect(); _cx.execute("UPDATE compras SET anulada_ts = 1"); _cx.commit(); _cx.close()
    check(_mov("2026-03-01", 10_000, destino="billetera", wallet_id=_led).status_code == 201
          and _mov("2026-03-01", 10_000, tipo="venta", destino="billetera", wallet_id=_led).status_code == 201,
          "(23) el mismo día: compra a Ledger y venta de todo desde ahí (lo que entra va antes que lo que sale)")
    _mov("2026-03-02", 8_000)
    check(cw.post("/api/traslados", json={"fecha": "2026-03-03", "sats": 8_000, "wallet_id": _led}).status_code == 201
          and _mov("2026-03-03", 8_000, tipo="venta", destino="billetera", wallet_id=_led).status_code == 201, "(23) el mismo día: retiro de Quantfury a Ledger y gasto de todo desde Ledger")
    _mov("2026-03-04", 5_000, destino="billetera"); _mov("2026-03-04", 6_000)
    check(_mov("2026-03-05", 5_000, tipo="venta", destino="billetera").status_code == 201, "(23) (una venta desde «Mi wallet»…)")
    r = cw.post("/api/traslados", json={"fecha": "2026-03-05", "sats": 6_000})
    check(r.status_code == 201 and _cw_ub()["chequeo"] == [], f"(23) …y el mismo día el retiro de todo Quantfury: sin «no tienes tantos sats en total» {r.get_json()}")
    check(cw.post("/api/traslados", json={"fecha": "2026-03-05", "sats": 1}).status_code == 400, "(23) y ni un sat más")
    # La gemela de «la regla de siempre»: con el gasto pagado desde la billetera, el retiro de Quantfury entra sin traslado de vuelta
    _cx = server.connect(); _cx.execute("UPDATE traslados SET anulada_ts = 1"); _cx.execute("UPDATE compras SET anulada_ts = 1"); _cx.commit(); _cx.close()
    _mov("2026-04-01", 100, destino="billetera"); _mov("2026-04-02", 80, tipo="venta", destino="billetera"); _mov("2026-04-03", 30)
    check((_cw_ub()["ex"], _cw_ub()["mi"]) == (30, 20), f"(23) billetera 100, gasto 80 desde la billetera, compra Quantfury 30: 30 en el exchange y 20 en la wallet {_cw_ub()}")
    check(cw.post("/api/traslados", json={"fecha": "2026-04-04", "sats": 30}).status_code == 201 and (_cw_ub()["ex"], _cw_ub()["mi"]) == (0, 50), "(23) y el retiro de esos 30 entra")
    # La comisión de red de un traslado entre wallets: su gasto sale del exchange (la pierna del traslado ya la quita del origen): no cuenta dos veces
    _cx = server.connect(); _cx.execute("UPDATE traslados SET anulada_ts = 1"); _cx.execute("UPDATE compras SET anulada_ts = 1"); _cx.commit(); _cx.close()
    _mov("2026-05-01", 100_000, destino="billetera"); _mov("2026-05-01", 7_000)
    r = cw.post("/api/traslados", json={"fecha": "2026-05-02", "sats": 60_000, "sentido": "entre_wallets", "wallet_destino_id": _led, "comision": 500, "comision_monto": 0.4})
    _g = r.get_json()["gasto"]; _u = _cw_ub()
    check(r.status_code == 201 and _g["destino"] == "exchange" and _g["wallet_id"] is None, f"(23) el gasto de la comisión queda en el exchange {_g}")
    check((_u["mi"], _u["ledger"], _u["ex"], _u["saldo"]) == (39_500, 60_000, 7_000, 106_500) and _u["chequeo"] == [],
          f"(23) Mi wallet baja 60,500 (una sola vez), Ledger sube 60,000, Quantfury igual y el saldo baja la comisión {_u}")
    _pg = {"fecha": "2026-05-02", "monto": 0.4, "sats": 500}
    check(cw.put(f"/api/compras/{_g['id']}", json={**_pg, "destino": "billetera"}).status_code == 400, "(23) el gasto de la comisión no pasa a salir de una wallet (contaría dos veces): 400")
    check(cw.put(f"/api/compras/{_g['id']}", json={**_pg, "destino": "billetera", "wallet_id": _led}).status_code == 400, "(23) ni de Ledger: 400")
    check(cw.put(f"/api/compras/{_g['id']}", json={**_pg, "nota": "red"}).status_code == 200, "(23) su nota sí")
    check(cw.delete(f"/api/traslados/{r.get_json()['id']}").status_code == 204 and _cw_ub()["mi"] == 100_000 and _cw_ub()["saldo"] == 107_000, "(23) anular el traslado anula su gasto")
    # Una wallet archivada: no recibe compras nuevas; al editar, la de esa fila se conserva
    _vie = cw.post("/api/wallets", json={"nombre": "Vieja"}).get_json()["id"]
    _cvie = _mov("2026-05-03", 1_000, destino="billetera", wallet_id=_vie).get_json()
    _mov("2026-05-04", 1_000, tipo="venta", destino="billetera", wallet_id=_vie)
    check(cw.delete(f"/api/wallets/{_vie}").status_code in (200, 204), "(23) (Vieja, en cero, se archiva)")
    r = _mov("2026-05-05", 1_000, destino="billetera", wallet_id=_vie)
    check(r.status_code == 400 and r.get_json().get("revisar_saldos") is True, "(384) la wallet archivada no recibe compras y se pide actualizar la lista")
    r = cw.put(f"/api/compras/{_cvie['id']}", json={"fecha": "2026-05-03", "monto": 1, "sats": 1_000, "destino": "billetera", "wallet_id": _vie, "nota": "vieja"})
    check(r.status_code == 200 and r.get_json()["wallet_id"] == _vie, "(23) al editar, la wallet archivada de esa fila se conserva")
    # Una base que ya no cuadraba: una venta que no la cambia entra; una que deja otra wallet en negativo, no
    _cx = server.connect(); _cx.execute("INSERT INTO traslados (fecha, sats, sentido, creado) VALUES ('2026-05-06', 999999999, 'a_exchange', 1)"); _cx.commit(); _cx.close()
    check(_cw_ub()["chequeo"] != [], "(23) (una base descuadrada a propósito: Mi wallet en negativo)")
    _mov("2026-05-06", 2_000, destino="billetera", wallet_id=_led)
    check(_mov("2026-05-07", 1_000, tipo="venta", destino="billetera", wallet_id=_led).status_code == 201, "(23) una venta desde Ledger que no la cambia: entra")
    check(_mov("2026-05-07", 60_000, tipo="venta", destino="billetera", wallet_id=_led).status_code == 400, "(23) una que deja Ledger en negativo, no")
    check(_mov("2026-05-07", 100, tipo="venta", destino="billetera").status_code == 400, "(373) tampoco puede agravar una deuda anterior de la misma wallet")
    # CSV: la columna `wallet` (nombre; en blanco «Mi wallet»), ida y vuelta a una base vacía (compras y después traslados), el ZIP
    _cx = server.connect(); _cx.execute("UPDATE traslados SET anulada_ts = 1"); _cx.execute("UPDATE compras SET anulada_ts = 1"); _cx.commit(); _cx.close()
    _mov("2026-06-01", 50_000); _mov("2026-06-01", 20_000, destino="billetera")
    cw.post("/api/traslados", json={"fecha": "2026-06-02", "sats": 40_000, "wallet_id": _led})
    _mov("2026-06-03", 15_000, tipo="venta", destino="billetera", wallet_id=_led, nota="regalo")
    _mov("2026-06-03", 5_000, destino="billetera", wallet_id=_led)
    _fin = _cw_ub()
    _csv_c = cw.get("/api/export.csv").get_data(as_text=True); _csv_t = cw.get("/api/traslados.csv").get_data(as_text=True)
    check(any(l.rsplit(",", 4)[0].endswith(",venta,regalo,,,billetera,Ledger") for l in _csv_c.splitlines()) and any(l.rsplit(",", 4)[0].endswith(",billetera,") for l in _csv_c.splitlines())
          and any(l.rsplit(",", 4)[0].endswith(",exchange,") for l in _csv_c.splitlines()), f"(23) el CSV dice la wallet por su nombre (y en blanco «Mi wallet» y Quantfury) {_csv_c}")
    check(zipfile.ZipFile(_io.BytesIO(cw.get("/api/todo.zip").data)).read("compras.csv").decode() == _csv_c, "(23) el ZIP lleva el mismo compras.csv")
    _d2 = os.path.join(tempfile.mkdtemp(), "vacia.db")
    server.DB_PATH = _d2
    server.init_db()
    _cx = server.connect(); auth.crear_usuario(_cx, "Daf3r", CLAVE_ADMIN, "admin", "prueba"); _cx.close()
    cw2 = cliente()
    r = cw2.post("/api/import", data=_csv_c, content_type="text/csv")
    check(r.status_code == 200 and r.get_json()["nuevas"] == 4 and r.get_json().get("wallets_creadas") == ["Ledger"], f"(23) las compras entran y crean Ledger {r.get_json()}")
    _cx = server.connect(); _ch = server.chequeo_contable(_cx); _cx.close()
    check(any("«Ledger»" in x for x in _ch), f"(23) sin los traslados, Ledger queda en negativo y el chequeo contable lo dice (no se rechaza) {_ch}")
    r = cw2.post("/api/traslados/import", data=_csv_t, content_type="text/csv")
    check(r.status_code == 200 and r.get_json()["nuevos"] == 1, f"(23) los traslados después {r.get_json()}")
    _cx = server.connect()
    _w2 = server.saldos_wallets(server.traslados_vigentes(_cx)); _l2 = server.wallet_por_nombre(_cx, "Ledger")["id"]
    _ida = {"ex": server.sats_en_exchange(_cx), "mi": _w2.get(0, 0), "ledger": _w2.get(_l2, 0), "chequeo": server.chequeo_contable(_cx)}
    _cx.close()
    check(_ida == {k: _fin[k] for k in ("ex", "mi", "ledger", "chequeo")}, f"(23) ida y vuelta sin pérdida {_ida} {_fin}")
    check(cw2.get("/api/export.csv").get_data(as_text=True) == _csv_c, "(23) y el CSV que sale es el mismo")
    check(cw2.post("/api/import", data=_csv_c, content_type="text/csv").get_json()["nuevas"] == 0, "(23) importar otra vez no duplica")
    r = cw2.post("/api/import", data="fecha,monto_usd,sats,tipo,destino\n2026-06-04,1,1000,compra,billetera\n", content_type="text/csv")
    _cx = server.connect(); _ul = _cx.execute("SELECT destino, wallet_id FROM compras WHERE fecha = '2026-06-04'").fetchone(); _cx.close()
    check(r.get_json()["nuevas"] == 1 and tuple(_ul) == ("billetera", None), "(23) un CSV sin la columna wallet: billetera es «Mi wallet»")
    r = cw2.post("/api/import", data="fecha,monto_usd,sats,tipo,destino,wallet\n2026-06-05,1,1001,compra,billetera,Trezor\n2026-06-05,1,1002,compra,exchange,Trezor\n", content_type="text/csv")
    _cx = server.connect(); _tr = [tuple(x) for x in _cx.execute("SELECT destino, wallet_id FROM compras WHERE fecha = '2026-06-05' ORDER BY sats")]; _cx.close()
    check(r.get_json().get("wallets_creadas") == ["Trezor"] and _tr[0][0] == "billetera" and _tr[0][1] and _tr[1] == ("exchange", None),
          f"(23) una wallet del CSV que no existe se crea; en una fila de Quantfury la columna wallet no cuenta {r.get_json()} {_tr}")
    for _k in range(server.MAX_WALLETS):
        cw2.post("/api/wallets", json={"nombre": f"Mas {_k}"})
    r = cw2.post("/api/import", data="fecha,monto_usd,sats,tipo,destino,wallet\n2026-06-06,1,1003,compra,billetera,Sobra\n", content_type="text/csv")
    check(r.get_json()["nuevas"] == 0 and "no se crea «Sobra»" in r.get_json()["omitidas"][0], f"(23) con el tope de wallets, la línea se omite y se dice {r.get_json()}")
    server.DB_PATH = _ruta_cw
    # Permisos: una lectora no anota ventas desde una wallet
    check(cliente("Ana", "clave-de-ana-2026").post("/api/compras", json={"fecha": "2026-06-07", "monto": 1, "sats": 1, "tipo": "venta", "destino": "billetera", "wallet_id": _led}).status_code == 403,
          "(23) una lectora no anota (403)")
finally:
    server.DB_PATH = _ant_db

# (656) El mapa que se ve lo decide el servidor: `MUNDO`. Con el reino, la página lo dice, sus fotos salen de su carpeta y sus medidas van en la hoja de estilos.
_ver = """
import json, os, sys; sys.path.insert(0, sys.argv[1]); import server
css = server.app.test_client().get("/styles.css", base_url="https://x").get_data(as_text=True); server.app.static_folder = sys.argv[2]
c = server.app.test_client(); c.environ_base.update({"wsgi.url_scheme": "https"}); r = lambda u: c.get(u)
print("JSON" + json.dumps({"mundo": server.MUNDO, "version": server.version_de(server.MUNDO), "html": [h.split("<head")[0] for h in (r("/login").get_data(as_text=True), server._texto_servido("index.html", None))],
  "foto": [r("/foto-espera-dia.webp").content_length, r("/reino/foto-espera-dia.webp").status_code, r("/icon-192.png").status_code, r("/reino/../../server.py").status_code],
  "css": css.rstrip()[-240:]}))
"""
_fotos, _mapas = tempfile.mkdtemp(), {}  # dos fotos de mentira, una por mapa: así vale también antes de que estén las del reino
os.mkdir(os.path.join(_fotos, "reino"))
for _n, _pesa in (("foto-espera-dia.webp", 40), ("reino/foto-espera-dia.webp", 70), ("icon-192.png", 10)):
    with open(os.path.join(_fotos, _n), "wb") as _f:
        _f.write(b"x" * _pesa)
for _m in ("", "valle", "reino", "otro"):
    _sale = subprocess.run([sys.executable, "-c", _ver, APP, _fotos], capture_output=True, text=True, env={**os.environ, "MUNDO": _m, "DB_PATH": os.path.join(tempfile.mkdtemp(), "m.db")})
    check("JSON" in _sale.stdout, f"(656) con MUNDO=«{_m}» arranca {_sale.stderr[-300:]}")
    _mapas[_m] = json.loads(_sale.stdout.split("JSON", 1)[1])
_v, _r = _mapas["valle"], _mapas["reino"]
check(_v["mundo"] == "valle" and _r["mundo"] == "reino" and _mapas["otro"]["mundo"] == server.MAPAS[0], "(656) un mapa que no existe deja el de la familia")
check(_mapas[""]["mundo"] == server.MAPAS[0], "(656) sin decir nada, el de la familia")
check(_v["foto"][0] == 40 and _r["foto"][0] == 70, f"(656) cada mapa da su foto {_v['foto']} {_r['foto']}")
check(_r["foto"][2] == 200 and _r["foto"][3] in (302, 400, 404), f"(656) lo que un mapa no cambia es lo de siempre, y nada sale de la carpeta {_r['foto']}")
check(all('data-mundo="reino"' in h for h in _r["html"]) and not any("data-mundo" in h for h in _v["html"]), f"(656) la página dice en qué mapa está {_r['html']}")
check(_v["version"] != _r["version"], "(656) al cambiar de mapa cambia la versión: nadie se queda con las fotos del otro")
check(_v["css"].endswith(":root{--fin-estilos:1}") or "--fin-estilos" in _v["css"][-60:], "(656) la última regla sigue siendo la de los estilos completos")
check("--fin-estilos" in _r["css"][-60:], "(656) también con las medidas del reino")
_suyas = sorted(os.path.basename(f) for f in _glob0.glob(os.path.join(APP, "static", "reino", "*")))
check(all(n == "medidas.css" or os.path.isfile(os.path.join(APP, "static", n)) or n.startswith("foto-fija-") for n in _suyas), "(656) en la carpeta del reino solo hay fotos que también tiene el valle, y las suyas de la foto fija")
_suyas = sorted(os.path.basename(f) for f in _glob0.glob(os.path.join(APP, "static", "remiendo", "*")))
_lugares = set(re.findall(r"\['([a-z]+)', '", open(os.path.join(APP, "static", "orilla.js"), encoding="utf-8").read().split("  remiendo: {", 1)[1].split("\n  },", 1)[0]))
_de_mas = [n for n in _suyas if not (n in ("medidas.css", "foto-camino.js") or os.path.isfile(os.path.join(APP, "static", n)) or n.startswith("foto-fija-"))]
check(len(_suyas) > 600 and len(_lugares) == 8, f"(692) el mundo remendado tiene sus fotos y sus ocho lugares {len(_suyas)} {_lugares}")
check(all((m := re.fullmatch(r"foto-(?:lugar|visita)-([a-z]+)(?:-.+)?\.webp", n)) and m.group(1) in _lugares for n in _de_mas), f"(692) y de más, solo las de esos lugares {_de_mas[:4]}")

# --- (656) Cada aparato elige su mapa: la cookie solo guarda el nombre, no da permisos, y cada mapa tiene sus direcciones
def _html_de(c, ruta="/login"):
    r = c.get(ruta)
    t = r.get_data(as_text=True)
    return re.search(r'data-mundo="([a-z]+)"', t.split("<head")[0] + 'data-mundo="valle"').group(1), re.search(r"\?v=([0-9a-f]{12})", t).group(1), r


def _sin_sesion():
    c = server.app.test_client()
    c.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
    return c


_ant_carpeta, _eleccion = server.app.static_folder, "__Host-mapa"
_nadie = _sin_sesion()
_m, _vv, _r = _html_de(_nadie)
check(_m == "valle" and _vv == server.version_de("valle") == server.VERSION and "Cookie" in _r.headers["Vary"] and _r.headers["Cache-Control"] == "no-store", "(656) sin cookie, en la entrada, el de la familia, y la página dice que cambia con ella")
for _raro in ("otro", "", "constructor", "../reino", "REINO", "reino;valle", "x" * 4000):
    _nadie.set_cookie(_eleccion, _raro, domain="localhost")
    check(_html_de(_nadie)[:2] == ("valle", _vv), f"(656) «{_raro[:12]}» no es un mapa: el de la familia")
_nadie.set_cookie(_eleccion, "reino", domain="localhost")
_m, _vr, _r = _html_de(_nadie)
check(_m == "reino" and _vr == server.version_de("reino") != _vv and "Cookie" in _r.headers["Vary"], "(656) con ella, la entrada sin sesión ya es la del reino")
check(_html_de(_nadie, "/login?mundo=valle")[0] == "valle" and _html_de(_nadie, "/login?mundo=otro")[0] == "reino", "(656) lo que se prueba en una pestaña vence a la cookie; un nombre inventado, no")
check(_nadie.get("/").status_code == 302 and _nadie.get("/api/compras").status_code == 401, "(656) la cookie no abre nada")
check(all(_html_de(_nadie, u)[0] == "reino" for u in ("/visita",)), "(656) también en la visita")
try:
    server.app.static_folder = _fotos
    _pesa = lambda c, u: (lambda r: (r.content_length, "immutable" in r.headers["Cache-Control"], "Cookie" in r.headers.get("Vary", "")))(c.get(u))
    _sin = _sin_sesion()
    for _c in (_nadie, _sin):
        check(_pesa(_c, f"/foto-espera-dia.webp?v={_vv}") == (40, True, False) and _pesa(_c, f"/foto-espera-dia.webp?v={_vr}") == (70, True, False), "(656) la dirección dice de qué mapa es la foto, con cookie o sin ella")
    check(_pesa(_nadie, "/foto-espera-dia.webp") == (70, False, True) and _pesa(_sin, "/foto-espera-dia.webp") == (40, False, True), "(656) sin versión se da la del aparato, sin guardarla y diciendo que depende de él")
    check(_pesa(_nadie, "/foto-espera-dia.webp?v=000000000000")[1:] == (False, True), "(656) una versión de otro día tampoco se guarda")
finally:
    server.app.static_folder = _ant_carpeta
_cssr, _cssv = (_nadie.get(f"/styles.css?v={v}") for v in (_vr, _vv))
check(f"?v={_vr}" in _cssr.get_data(as_text=True) and f"?v={_vv}" in _cssv.get_data(as_text=True) and _cssr.headers["ETag"] != _cssv.headers["ETag"], "(656) la hoja de estilos de cada mapa pide lo suyo")
check(f"?v={_vr}" in _nadie.get(f"/app.js?v={_vr}").get_data(as_text=True), "(656) y sus módulos")
check(_sin_sesion().post("/api/mapa", json={"mapa": "reino"}).status_code == 401, "(656) sin sesión no se elige")
_huella = lambda: (server.connect().execute("SELECT COUNT(*) FROM auditoria").fetchone()[0], server.connect().execute("SELECT COUNT(*) FROM meta").fetchone()[0])
_ce = server.connect(); auth.crear_usuario(_ce, "Mar66", "clave-de-mar-2066", "lector", "prueba"); _ce.close()
_ana, _huella0 = cliente("Mar66", "clave-de-mar-2066"), _huella()
for _malo in ({"mapa": "otro"}, {"mapa": None}, {"mapa": ["reino"]}, {}, ["reino"], "reino"):
    _r = _ana.post("/api/mapa", json=_malo)
    check(_r.status_code == 400 and "Set-Cookie" not in _r.headers, f"(656) {_malo} no se guarda")
_r = _ana.post("/api/mapa", json={"mapa": "reino"})
_puesta = _r.headers["Set-Cookie"]
check(_r.status_code == 200 and _r.get_json() == {"mapa": "reino", "version": _vr} and _puesta.startswith("__Host-mapa=reino;"), f"(656) una lectora elige el suyo {_puesta}")
check(all(x in _puesta for x in ("Secure", "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=34560000")) and "Domain" not in _puesta, "(656) la cookie: segura, larga y solo de este sitio")
check(_html_de(_ana, "/")[0] == "reino" and _huella() == _huella0, "(656) su app abre con él y no queda escrito en ninguna parte")
check(_ana.post("/api/mapa", json={"mapa": "valle"}).status_code == 200 and _html_de(_ana, "/")[0] == "valle", "(656) y vuelve al de siempre")
# Uno en obra: se prueba con `?mundo=`, y ni la cookie ni Apariencia lo dan.
_todos, _listos = server.mapas_de("const X = [\n  { id: 'valle', nombre: 'El valle' },\n  { id: 'nuevo', nombre: 'El de mañana', obra: true },\n  { id: 'reino', nombre: 'El reino' },\n];\n")
check((_todos, _listos) == (("valle", "nuevo", "reino"), ("valle", "reino")), f"(656) un mapa en obra está en la lista y no se puede escoger {_todos} {_listos}")
_antes, server.MAPAS = server.MAPAS, (*server.MAPAS, "nuevo")
try:
    _mira = lambda c, u: re.search(r'data-mundo="([a-z]+)"', c.get(u).get_data(as_text=True).split("<head")[0] + 'data-mundo="valle"').group(1)
    _r = _ana.post("/api/mapa", json={"mapa": "nuevo"})
    check(_r.status_code == 400 and "Set-Cookie" not in _r.headers, "(656) el que está en obra no se guarda")
    _nadie.set_cookie(_eleccion, "nuevo", domain="localhost")
    check(_mira(_nadie, "/login") == "valle" and _mira(_nadie, "/login?mundo=nuevo") == "nuevo", "(656) ni vale en la cookie: solo se ve pidiéndolo en la dirección")
finally:
    server.MAPAS = _antes
_nombres = re.findall(r"id: '([a-z-]+)', nombre: '([^']+)'", open(os.path.join(APP, "static", "mapa.js"), encoding="utf-8").read())
check([n for n, _ in _nombres] == list(server.MAPAS), f"(656) una sola lista: el servidor lee la que ve la persona {_nombres}")
check("valle" in server.LISTOS, "(656) el valle de siempre está siempre en la lista")
check(_sin_sesion().get("/reino.bin").status_code == 200 and _ana.get("/valle.bin").status_code == 404 and _ana.get("/otro.bin").status_code == 404, "(656) la montaña de cada mapa, por su nombre")
check(all(os.path.isfile(os.path.join(APP, "static", f"mapa-{n}.webp")) for n in server.LISTOS), "(656) cada mapa que se escoge tiene su foto")
check(server.LISTOS == ("valle", "reino", "remiendo", "tortuga", "islas") and "data-obra" not in _ana.get("/?mundo=remiendo").get_data(as_text=True).split("<head")[0], "(692, 859, 901) los cinco mapas se escogen, y el primero sigue siendo el valle de siempre")
_r = _ana.post("/api/mapa", json={"mapa": "remiendo"})
check(_r.status_code == 200 and _html_de(_ana, "/")[0] == "remiendo" and _html_de(_sin_sesion(), "/login")[0] == "valle", "(692) escogerlo cambia solo ese aparato")
check(_ana.post("/api/mapa", json={"mapa": "valle"}).status_code == 200, "(692) y se vuelve")

import integridad
integridad.ejecutar(check)

print("OK", ok, "comprobaciones")
