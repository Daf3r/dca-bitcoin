"""Pruebas con datos aleatorios para las reglas del dinero.

Genera cientos de secuencias aleatorias de compras, ventas, gastos, traslados, ediciones y anulaciones a través de la
API y, después de CADA operación, comprueba lo que nunca debe romperse:
  · el saldo no queda negativo en ninguna fecha;
  · cada wallet cierra cada día sin faltantes, incluso si se ha tocado el total;
  · antes de tocar el total, los traslados también deben cuadrar con el exchange;
  · una operación rechazada (400, 404 o 409) no cambia nada;
  · ninguna operación da un error del servidor (500).
Al final de cada secuencia compara el saldo, el invertido neto y «dónde están los sats» con lo que calcula lib.js.
En un libro con retiros por conciliar, una venta en el exchange o un cambio de una compra puede dejar el saldo total
por debajo de lo asignado a las wallets. La hoja avisa de ese desfase. La API conserva la compatibilidad con esos libros
y la prueba cuenta las secuencias que terminan así. La excepción solo afecta al reparto con el exchange. El saldo global
y el cierre de cada wallet se comprueban durante toda la secuencia.

Usa una semilla fija (la misma corrida da lo mismo); cámbiala con SEMILLA=n para explorar otros casos.

Uso: python tests/test_aleatorio.py
"""
import json
import os
import random
import shutil
import subprocess
import sys
import tempfile
from datetime import date, timedelta

tmp = tempfile.mkdtemp()
os.environ["DB_PATH"] = os.path.join(tmp, "libro.db")
os.environ.setdefault("LIMITE_ESCRITURAS", "1000000")  # estas pruebas escriben a toda prisa; el límite (idea 151) se prueba aparte en test_api
os.environ.setdefault("LOG_PETICIONES", "0")
APP = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "app")
sys.path.insert(0, APP)
import auth  # noqa: E402
import ritmo  # noqa: E402
import server  # noqa: E402

SEMILLA = int(os.environ.get("SEMILLA", "20261107"))
SECUENCIAS = int(os.environ.get("SECUENCIAS", "60"))
OPERACIONES = int(os.environ.get("OPERACIONES", "45"))
ok = 0


def check(cond, msg):
    global ok
    assert cond, msg
    ok += 1


c0 = server.connect()
auth.crear_usuario(c0, "Daf3r", "clave-de-prueba-12", "admin", "prueba")
c0.close()
cl = server.app.test_client()
cl.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
assert cl.post("/api/login", json={"usuario": "Daf3r", "clave": "clave-de-prueba-12"}).status_code == 200

rng = random.Random(SEMILLA)
HOY = ritmo.hoy_sv()
# Dos wallets además de la principal (idea 156): los traslados al azar van a cualquiera de las tres
WALLETS = [cl.post("/api/wallets", json={"nombre": n}).get_json()["id"] for n in ("Ledger", "Trezor")]


def fecha_al_azar():
    return (HOY - timedelta(days=rng.randrange(0, 70))).isoformat()


def estado():
    return cl.get("/api/compras").get_json(), cl.get("/api/traslados").get_json()


def invariantes(contexto, traslados_cuadran=True):
    conn = server.connect()
    try:
        check(server.saldo_negativo(server.movimientos(conn)) is None, f"el saldo quedó negativo ({contexto})")
        traslados = server.traslados_vigentes(conn)
        # El primer problema del exchange puede ocultar otros posteriores.
        # Revisar cada wallet por separado y sumar todas las piernas del mismo día.
        cambios: dict[tuple[str, int], int] = {}
        for fecha, _, sentido, sats, wallet in traslados:
            clave = (fecha, wallet)
            cambios[clave] = cambios.get(clave, 0) + (sats if sentido in ("a_wallet", "llega") else -sats)
        netos: dict[int, int] = {}
        for (fecha, wallet), cambio in sorted(cambios.items()):
            netos[wallet] = netos.get(wallet, 0) + cambio
            check(netos[wallet] >= 0, f"wallet {wallet} en negativo al cierre del {fecha} ({contexto})")
        if traslados_cuadran:
            check(server.falla_traslados(conn, traslados) is None, f"los traslados dejaron de cuadrar ({contexto})")
    finally:
        conn.close()


def vaciar():
    conn = server.connect()
    conn.execute("DELETE FROM compras"); conn.execute("DELETE FROM traslados"); conn.commit(); conn.close()


def operacion(compras, traslados):
    """Una operación al azar. Devuelve (descripción, respuesta)."""
    saldo = sum(c["sats"] if c["tipo"] == "compra" else -c["sats"] for c in compras)
    azar = rng.random()
    if azar < 0.42 or not compras:
        sats = rng.randrange(1_000, 2_000_000)
        monto = round(sats / 1e8 * rng.uniform(20_000, 110_000), 2) or 0.01
        bill = rng.random() < 0.35  # (23) a la billetera: a «Mi wallet» o a cualquiera de las otras
        return "compra", cl.post("/api/compras", json={"fecha": fecha_al_azar(), "monto": monto, "sats": sats, "extra": rng.random() < 0.15,
                                                "destino": "billetera" if bill else rng.choice([None, "exchange"]),
                                                **({"wallet_id": rng.choice([None, *WALLETS])} if bill else {})})
    if azar < 0.57:
        # Venta o gasto: a veces cabe, a veces pide más de lo que hay (debe rechazarse). (23) Un 40 %, desde una wallet (casi siempre una
        # con sats, por lo que tiene o algo más: lo que se pasa debe rechazarse).
        if rng.random() < 0.4:
            conn = server.connect()
            saldos = server.saldos_wallets(server.traslados_vigentes(conn))
            conn.close()
            con_sats = [w for w in [None, *WALLETS] if saldos.get(w or 0, 0) > 0]
            w = rng.choice(con_sats) if con_sats and rng.random() < 0.85 else rng.choice([None, *WALLETS])
            hay = max(1, saldos.get(w or 0, 0))
            sats = rng.randrange(1, max(2, int(hay * rng.uniform(0.05, 1.15)) + 2))
            return "venta desde wallet", cl.post("/api/compras", json={"fecha": HOY.isoformat() if rng.random() < 0.5 else fecha_al_azar(), "sats": sats, "tipo": "venta",
                                                                     "monto": round(sats / 1e8 * 70_000, 2) or 0.01, "destino": "billetera", "wallet_id": w})
        sats = rng.randrange(1, max(2, int(saldo * rng.uniform(0.05, 1.4)) + 2))
        return "venta", cl.post("/api/compras", json={"fecha": fecha_al_azar(), "monto": round(sats / 1e8 * 70_000, 2) or 0.01, "sats": sats, "tipo": "venta"})
    if azar < 0.74:
        sats = rng.randrange(1, max(2, int(max(saldo, 1) * rng.uniform(0.05, 1.3)) + 2))
        if rng.random() < 0.4:  # (70) de una wallet a otra, a veces con comisión de red (sale del origen y baja el saldo)
            conn = server.connect()
            saldos = server.saldos_wallets(server.traslados_vigentes(conn))
            conn.close()
            con_sats = [w for w in [None, *WALLETS] if saldos.get(w or 0, 0) > 0]
            origen = rng.choice(con_sats) if con_sats and rng.random() < 0.85 else rng.choice([None, *WALLETS])
            destino = rng.choice([w for w in [None, *WALLETS] if w != origen])
            hay = saldos.get(origen or 0, 0)
            # casi siempre lo que hay en el origen (a veces se pasa, y debe rechazarse)
            sats = rng.randrange(1, max(2, int(max(hay, 1) * rng.uniform(0.05, 1.15)) + 2)) if hay > 0 and rng.random() < 0.85 else sats
            com = rng.randrange(1, 5_000) if rng.random() < 0.5 else None
            return "entre wallets", cl.post("/api/traslados", json={"fecha": HOY.isoformat() if rng.random() < 0.5 else fecha_al_azar(), "sats": sats, "sentido": "entre_wallets", "wallet_id": origen,
                                                                    "wallet_destino_id": destino, "comision": com, "comision_monto": round((com or 0) / 1e8 * 70_000, 2) or 0.01})
        return "traslado", cl.post("/api/traslados", json={"fecha": fecha_al_azar(), "sats": sats, "sentido": rng.choice(["a_wallet", "a_wallet", "a_exchange"]),
                                                                 "wallet_id": rng.choice([None, None, *WALLETS])})
    if azar < 0.84:
        c = rng.choice(compras)
        return "anular compra", cl.delete(f"/api/compras/{c['id']}")
    if azar < 0.92 and traslados:
        t = rng.choice(traslados)
        return "anular traslado", cl.delete(f"/api/traslados/{t['id']}")
    c = rng.choice(compras)
    sats = rng.randrange(1_000, 2_000_000)
    return "editar", cl.put(f"/api/compras/{c['id']}", json={"fecha": fecha_al_azar(), "monto": round(sats / 1e8 * 60_000, 2) or 0.01, "sats": sats,
                                                         **({"destino": rng.choice(["exchange", "billetera"])} if rng.random() < 0.4 else {}),
                                                         **({"wallet_id": rng.choice([None, *WALLETS])} if rng.random() < 0.3 else {})})


def exchange_servidor():
    conn = server.connect()
    try:
        return server.sats_en_exchange(conn)
    finally:
        conn.close()


casos = []
conteo = {"aceptadas": 0, "rechazadas": 0, "sin_cuadrar": 0, "entre": 0, "entre_comision": 0, "desde_wallet": 0, "desde_wallet_no": 0}
for s in range(SECUENCIAS):
    vaciar()
    toco_el_total = False
    for k in range(OPERACIONES):
        compras, traslados = estado()
        ex_antes = exchange_servidor()
        nombre, r = operacion(compras, traslados)
        ctx = f"secuencia {s}, operación {k}: {nombre}, respuesta {r.status_code} {r.get_data(as_text=True)[:120]}"
        check(r.status_code < 500, f"error del servidor ({ctx})")
        check(r.status_code in (200, 201, 204, 400, 404, 409), f"respuesta inesperada ({ctx})")
        if r.status_code >= 400:
            conteo["rechazadas"] += 1
            conteo["desde_wallet_no"] += nombre == "venta desde wallet"
            check(estado() == (compras, traslados), f"una operación rechazada cambió datos ({ctx})")
        else:
            conteo["aceptadas"] += 1
            toco_el_total = toco_el_total or nombre in ("venta", "anular compra", "editar")
            if nombre == "venta desde wallet":  # (23) una venta desde una wallet tampoco cambia el exchange (baja la wallet y el saldo)
                conteo["desde_wallet"] += 1
                if not toco_el_total:
                    check(exchange_servidor() == ex_antes, f"una venta desde una wallet cambió el exchange ({ctx})")
            if nombre == "entre wallets":  # (70) un movimiento entre wallets (con o sin comisión) no cambia el exchange
                conteo["entre"] += 1
                conteo["entre_comision"] += bool(r.get_json().get("comision"))
                if not toco_el_total:
                    check(exchange_servidor() == ex_antes, f"un movimiento entre wallets cambió el exchange ({ctx})")
        invariantes(ctx, traslados_cuadran=not toco_el_total)
    if toco_el_total:
        conn = server.connect()
        conteo["sin_cuadrar"] += server.falla_traslados(conn, server.traslados_vigentes(conn)) is not None
        conn.close()
    compras, traslados = estado()
    conn = server.connect()
    casos.append({"compras": compras, "traslados": traslados, "exchange_servidor": server.sats_en_exchange(conn), "wallets": WALLETS,
                  "netos_servidor": server.saldos_wallets(server.traslados_vigentes(conn))})
    conn.close()

check(conteo["aceptadas"] > SECUENCIAS * OPERACIONES * 0.3 and conteo["rechazadas"] > SECUENCIAS, f"el azar prueba aceptadas y rechazadas {conteo}")

# Paridad con lib.js: saldo, invertido neto y dónde están los sats
if shutil.which("node"):
    p = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "paridad_dinero.mjs")], input=json.dumps(casos), capture_output=True, text=True)
    check(p.returncode == 0, f"node calcula la paridad: {p.stderr[:200]}")
    js = json.loads(p.stdout)
    for i, (caso, esperado) in enumerate(zip(casos, js, strict=True)):
        movs = [(c["fecha"], c["id"], c["tipo"], c["monto"], c["sats"], c["extra"]) for c in caso["compras"]]
        inv, sats = ritmo.invertido_y_sats(movs)
        check(sats == esperado["sats"] and abs(inv - esperado["inv"]) < 1e-6, f"saldo e invertido igual que lib.js (secuencia {i}): {sats}/{inv} contra {esperado}")
        netos: dict[int, int] = {}
        # (23) cada compra o venta en la billetera, en su wallet: la compra suma y la venta resta
        for t in caso["traslados"] + [{"wallet_id": c["wallet_id"], "sats": c["sats"], "sentido": "a_wallet" if c["tipo"] == "compra" else "a_exchange"}
                                      for c in caso["compras"] if c["destino"] == "billetera"]:
            if t["sentido"] == "entre_wallets":  # (70) sale del origen lo que llegó más la comisión; llega al destino lo que llegó
                netos[t["wallet_id"] or 0] = netos.get(t["wallet_id"] or 0, 0) - t["sats"] - (t.get("comision") or 0)
                netos[t["wallet_destino_id"] or 0] = netos.get(t["wallet_destino_id"] or 0, 0) + t["sats"]
                continue
            netos[t["wallet_id"] or 0] = netos.get(t["wallet_id"] or 0, 0) + (t["sats"] if t["sentido"] == "a_wallet" else -t["sats"])
        check(all(esperado["netos"][str(w)] == netos.get(w, 0) == caso["netos_servidor"].get(w, 0) for w in [0, *WALLETS]),
              f"cada wallet igual en el servidor, aquí y en lib.js (secuencia {i}): {caso['netos_servidor']} {netos} {esperado['netos']}")
        wallet = max(0, min(sum(max(0, v) for v in netos.values()), sats))
        check(esperado["wallet"] == wallet and esperado["exchange"] == sats - wallet, f"wallet y exchange igual que lib.js (secuencia {i}): {wallet} contra {esperado}")
        check(caso["exchange_servidor"] == esperado["exchange"], f"server.sats_en_exchange igual que lib.js (secuencia {i})")
    check(sum(c["destino"] == "billetera" for caso in casos for c in caso["compras"]) > SECUENCIAS, "el azar mezcla compras a la billetera")
    check(conteo["entre"] > SECUENCIAS and conteo["entre_comision"] > SECUENCIAS // 3, f"el azar mezcla movimientos entre wallets, con y sin comisión {conteo}")
    check(conteo["desde_wallet"] > SECUENCIAS and conteo["desde_wallet_no"] > SECUENCIAS // 3, f"(23) el azar mezcla ventas desde una wallet, aceptadas y rechazadas {conteo}")
    check(any(c["destino"] == "billetera" and c["wallet_id"] for caso in casos for c in caso["compras"]), "(23) y compras a las otras wallets")
else:
    print("(sin node: se omite la paridad con lib.js)")
print("OK", ok, f"comprobaciones con datos aleatorios (semilla {SEMILLA}; {conteo['aceptadas']} operaciones aceptadas y {conteo['rechazadas']} rechazadas; "
      f"{conteo['sin_cuadrar']} de {SECUENCIAS} secuencias terminaron con traslados que ya no cuadran tras tocar el total; "
      f"{conteo['entre']} movimientos entre wallets, {conteo['entre_comision']} con comisión; {conteo['desde_wallet']} ventas desde una wallet)")
