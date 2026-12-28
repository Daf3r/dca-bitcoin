"""Pruebas de integridad de tests/test_api.py. Dos escritoras y una lectora sobre copias locales desechables."""
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing, contextmanager
from datetime import timedelta
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
from unittest.mock import patch

import auth
import server


@contextmanager
def libro(plantilla):
    """Copiar solo la base de prueba, cerrada y sin datos de movimientos."""
    with TemporaryDirectory() as temporal, patch.object(server, "DB_PATH", str(Path(temporal) / "libro.db")):
        Path(server.DB_PATH).write_bytes(plantilla.read_bytes())
        with closing(server.connect()) as conn:
            cuentas = []
            for uid, in conn.execute("SELECT id FROM usuarios ORDER BY id").fetchall():
                cuenta = server.app.test_client()
                cuenta.environ_base.update({"wsgi.url_scheme": "https", "HTTP_X_LIBRO": "1"})
                cuenta.set_cookie(server.COOKIE, auth.crear_sesion(conn, uid, None, "Prueba local"))
                cuentas.append(cuenta)
            conn.commit()
        yield cuentas


def simultaneas(a, b, llamada):
    inicio = Barrier(2, timeout=10)

    def partida(cuenta):
        inicio.wait()
        return llamada(cuenta)

    with ThreadPoolExecutor(max_workers=2) as par:
        return list(par.map(partida, [a, b]))


def ediciones(check, plantilla):
    hoy = server.ritmo.hoy_sv().isoformat()
    with libro(plantilla) as (a, b, lectora):
        for primera, segunda in ((a, b), (b, a)):
            datos = {"fecha": hoy, "sats": 25000, "monto": 25, "nota": "Antes"}
            original = primera.post("/api/compras", json=datos).get_json()
            ruta = f"/api/compras/{original['id']}"
            anterior = {**datos, "revision": original["revision"]}
            nueva = segunda.put(ruta, json={**anterior, "sats": 35000}).get_json()
            check(nueva["revision"] == original["revision"] + 1, "el formulario devuelve la nueva revisión")
            nota = {"nota": "Después", "nota_anterior": "Antes"}
            cambio = primera.patch(ruta, json=nota).get_json()
            check(cambio["sats"] == 35000 and cambio["nota"] == "Después" and cambio["revision"] == nueva["revision"] + 1,
                  "una nota anterior a la corrección no sobrescribe los sats")
            check(segunda.patch(ruta, json=nota).status_code == 409 and primera.put(ruta, json=anterior).status_code == 409,
                  "tanto la nota obsoleta como un formulario desactualizado avisan de conflicto")
            check(primera.delete(ruta, json={"revision": nueva["revision"]}).status_code == 409, "no se anula una versión que no se vio")
            for cuerpo in ({"nota": ""}, {**nota, "sats": 1}, {**nota, "nota_anterior": 12}):
                check(primera.patch(ruta, json=cuerpo).status_code == 400, "nota parcial sin mezclar campos")
            check(primera.put(ruta, json={**anterior, "revision": True}).status_code == 400, "la revisión debe ser un entero")
            check(lectora.patch(ruta, json=nota).status_code == 403, "la lectura no edita notas")
            check(primera.get("/api/compras").get_json()[-1] == cambio, "los intentos fallidos no dejan huella en el movimiento")
            apuntes = [x for x in primera.get("/api/auditoria").get_json() if x["accion"] == "edicion" and x["entidad_id"] == original["id"]]
            check(len(apuntes) == 2 and apuntes[0]["antes"] == nueva and apuntes[0]["despues"] == cambio, "las dos ediciones quedan auditadas")
            check(segunda.patch(ruta, json={"nota": "", "nota_anterior": "Después"}).get_json()["nota"] is None, "se puede quitar la nota")
            check(primera.delete(ruta, json={"revision": cambio["revision"] + 1}).status_code == 204 and
                  segunda.patch(ruta, json=nota).status_code == 404, "una nota en tránsito no recupera lo anulado")


def reposiciones(check, plantilla):
    with libro(plantilla) as (a, b, lectora):
        original = {"fecha": "2024-01-01", "sats": 25000, "monto": 25, "destino": "billetera"}
        for orden in ((a, b), (b, a), None):
            alta = a.post("/api/compras", json=original).get_json()
            ruta = f"/api/compras/{alta['id']}"
            reponer = {**original, "reponer_de": alta["id"]}
            check(a.post("/api/compras", json=reponer).status_code == 409, "solo se repone una fila anulada")

            def quitar(cuenta):
                return cuenta.delete(ruta, json={"revision": alta["revision"]}).status_code

            def deshacer(cuenta):
                return cuenta.post("/api/compras", json=reponer).status_code

            bajas = [quitar(c) for c in orden] if orden else simultaneas(a, b, quitar)
            check(sorted(bajas) == [204, 404], "solo se anula una vez")
            check(b.post("/api/compras", json={**reponer, "monto": 26}).status_code == 409, "la reposición conserva los datos")
            altas = [deshacer(c) for c in orden] if orden else simultaneas(a, b, deshacer)
            check(sorted(altas) == [201, 409], "deshacer una anulación en paralelo tiene un único efecto")
            apuntes = [x for x in a.get("/api/auditoria").get_json() if x["accion"] == "anulacion" and x["entidad_id"] == alta["id"]]
            check(len(apuntes) == 1, "un solo asiento de anulación")
        check(sum(r["sats"] for r in lectora.get("/api/compras").get_json()) == 75000, "la lectora ve las tres compras")
        reserva = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
        datos = {"fecha": "2024-01-02", "sats": 10000, "sentido": "entre_wallets",
                 "wallet_destino_id": reserva, "comision": 500, "comision_monto": 0.5}
        traslado = a.post("/api/traslados", json=datos).get_json()
        gasto = traslado["gasto"]
        a.patch(f"/api/compras/{gasto['id']}", json={"nota": "Red enero", "nota_anterior": gasto["nota"]})
        bajas = simultaneas(a, b, lambda c: c.delete(f"/api/traslados/{traslado['id']}").status_code)
        check(sorted(bajas) == [204, 404], "el traslado se anula junto con su gasto una sola vez")
        check(a.post("/api/compras", json={**gasto, "nota": "Red enero", "reponer_de": gasto["id"]}).status_code == 409,
              "una comisión ligada no se repone por separado")
        repetido = {**datos, "reponer_de": traslado["id"]}
        altas = simultaneas(a, b, lambda c: c.post("/api/traslados", json=repetido).status_code)
        check(sorted(altas) == [201, 409], "solo se repone un traslado por origen")
        ventas = [r for r in lectora.get("/api/compras").get_json() if r["tipo"] == "venta"]
        check(len(ventas) == 1 and ventas[0]["nota"] == "Red enero" and ventas[0]["id"] == b.get("/api/traslados").get_json()[0]["comision_id"],
              "la comisión recuperada conserva su nota y vínculo")


def hitos(check, plantilla):
    with libro(plantilla) as (a, b, lectora):
        hoy = server.ritmo.hoy_sv()
        datos = {"fecha": (hoy - timedelta(days=1)).isoformat(), "sats": 100000, "monto": 100}
        with patch.object(server.ritmo, "hoy_sv", return_value=hoy - timedelta(days=1)):
            alta = a.post("/api/compras", json=datos).get_json()
            check(alta["fiesta"]["meta"] == 100000, "primera fiesta")
            cambio = b.put(f"/api/compras/{alta['id']}", json={**datos, "sats": 10000, "revision": alta["revision"]})
            check(cambio.status_code == 200 and lectora.get("/api/fiesta").get_json()["hito"] is None,
                  "la corrección retira el farol de la meta que el libro no alcanzó")
        nueva = a.post("/api/compras", json={**datos, "fecha": hoy.isoformat(), "sats": 90000}).get_json()
        check(nueva["fiesta"]["meta"] == 100000 and lectora.get("/api/fiesta").get_json()["hito"]["id"] == nueva["id"],
              "al día siguiente se puede ganar la meta")
        parcial = {**datos, "fecha": hoy.isoformat(), "sats": 1000}
        venta = a.post("/api/compras", json={**parcial, "tipo": "venta"}).get_json()
        b.put(f"/api/compras/{venta['id']}", json={**parcial, "monto": 1, "revision": venta["revision"]})
        check(lectora.get("/api/fiesta").get_json()["hito"]["id"] == nueva["id"] and "fiesta" not in a.post("/api/compras", json=parcial).get_json(),
              "una venta legítima y una corrección de su monto no borran ni repiten la fiesta")


def ejecutar(check):
    with TemporaryDirectory() as temporal:
        plantilla = Path(temporal) / "plantilla.db"
        with patch.object(server, "DB_PATH", str(plantilla)):
            server.init_db()
            with closing(server.connect()) as conn:
                for nombre in ("Primera", "Segunda", "Lectora"):
                    auth.crear_usuario(conn, nombre, "ejemplo-local-769", "lector" if nombre == "Lectora" else "admin", "prueba")
        ediciones(check, plantilla)
        reposiciones(check, plantilla)
        hitos(check, plantilla)
