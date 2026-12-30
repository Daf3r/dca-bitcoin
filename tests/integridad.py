"""Pruebas de integridad de tests/test_api.py. Dos escritoras y una lectora sobre copias locales desechables."""
import csv
import sqlite3
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import closing, contextmanager
from datetime import timedelta
from io import BytesIO, StringIO
from zipfile import ZipFile
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier, Event
from unittest.mock import patch

import auth
import avisos
import backup
import push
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


def saldos(check, plantilla):
    for fecha in ("2024-01-01", "2024-01-02"):
        with libro(plantilla) as (a, b, _):
            wid = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
            a.post("/api/compras", json={"fecha": "2024-01-01", "sats": 50000, "monto": 50})
            retiro = {"fecha": "2024-01-01", "sats": 50000}
            check(b.post("/api/traslados", json=retiro).status_code == 201, "pasan a Mi wallet los 50.000")
            envio = {"fecha": fecha, "sats": 20000, "sentido": "entre_wallets", "wallet_destino_id": wid,
                     "comision": 500, "comision_monto": 0.5}
            check(a.post("/api/traslados", json={**envio, "sats": 50000}).status_code == 400, "el origen debe cubrir también su comisión")
            check(a.post("/api/traslados", json=envio).status_code == 201, "la comisión se descuenta de la wallet y no del exchange")
            check(b.post("/api/traslados", json={"fecha": fecha, "sats": 1}).status_code == 400, "el exchange sigue en cero")
            with closing(server.connect()) as conn:
                check(server.saldos_wallets(server.traslados_vigentes(conn)) == {0: 29500, wid: 20000} and
                      server.sats_en_exchange(conn) == 0 and not server.chequeo_contable(conn), "49.500 sats ubicados y sin gasto huérfano")
    with libro(plantilla) as (a, b, _):
        compra = {"fecha": "2024-01-01", "sats": 50000, "monto": 50, "destino": "billetera"}
        a.post("/api/compras", json=compra)
        venta = {"fecha": "2024-01-02", "sats": 20000, "monto": 20, "tipo": "venta"}
        check(a.post("/api/compras", json=venta).status_code == 201, "se puede confirmar una operación pendiente de conciliar")
        aviso = b.get("/api/sistema").get_json()["cuentas"]
        check(any("20,000" in mensaje and "2024-01-02" in mensaje for mensaje in aviso), "se cuantifica la diferencia real de Quantfury")
        b.post("/api/traslados", json={"fecha": "2024-01-03", "sats": 20000, "sentido": "a_exchange"})
        check(a.get("/api/sistema").get_json()["cuentas"] == [], "una vez conciliado se retira el aviso")
        b.post("/api/compras", json={"fecha": "2024-01-04", "sats": 15000, "monto": 15})
        check(a.post("/api/compras", json={**venta, "fecha": "2024-01-05", "sats": 15000}).status_code == 201 and
              a.get("/api/sistema").get_json()["cuentas"] == [], "una venta cubierta no da aviso")


def archivadas(check, plantilla):
    with libro(plantilla) as (a, b, lectora):
        wid = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
        ruta = f"/api/wallets/{wid}"
        compra = {"fecha": "2024-01-01", "sats": 50000, "monto": 50, "destino": "billetera", "wallet_id": wid}
        cid = a.post("/api/compras", json=compra).get_json()["id"]
        salida = a.post("/api/traslados", json={"fecha": "2024-01-02", "sats": 50000, "sentido": "a_exchange", "wallet_id": wid}).get_json()
        check(a.delete(ruta).status_code == 204 and b.delete(f"/api/traslados/{salida['id']}").status_code == 409,
              "una anulación no devuelve saldo a una wallet archivada")
        check(a.put(f"/api/compras/{cid}", json={**compra, "sats": 51000}).status_code == 400, "una corrección tampoco")
        check(a.get("/api/wallets").get_json()[0]["sats"] == 0, "ningún intento deja fondos ocultos")
        activar = {"archivada": False}
        check(lectora.patch(ruta, json=activar).status_code == 403 and b.patch(ruta, json=activar).get_json()["archivada"] is False,
              "solo quien anota puede reactivar una wallet")
        check(b.delete(f"/api/traslados/{salida['id']}").status_code == 204 and b.get("/api/wallets").get_json()[0]["sats"] == 50000,
              "tras reactivar sí se puede anular el traslado")
        venta = b.post("/api/compras", json={**compra, "tipo": "venta"}).get_json()
        check(a.delete(ruta).status_code == 204 and b.delete(f"/api/compras/{venta['id']}").status_code == 409,
              "anular una venta tampoco debe dejar saldo oculto")
        for n in range(5):
            a.post("/api/wallets", json={"nombre": f"Extra {n}"})
        check(a.patch(ruta, json=activar).status_code == 409, "la reactivación respeta el límite de activas")
    for n in range(4):
        with libro(plantilla) as (a, b, _):
            wid = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
            resultado = simultaneas(a, b, lambda c: c.delete(f"/api/wallets/{wid}").status_code if c is a else
                                    c.post("/api/compras", json={**compra, "wallet_id": wid}).status_code)
            check(resultado in ([204, 400], [409, 201]), f"compra y archivo simultáneos con un solo resultado consistente {resultado}")


def nombres(check, plantilla):
    with libro(plantilla) as (a, b, _):
        for n in range(20):
            nombre = f"Frío {n}"
            par = simultaneas(a, b, lambda c: c.post("/api/wallets", json={"nombre": nombre if c is a else f"FRI\u0301O   {n} "}))
            check(sorted(r.status_code for r in par) == [201, 400], "normalizar y reservar el nombre es una sola operación")
            wid = next(r.get_json()["id"] for r in par if r.status_code == 201)
            check(a.delete(f"/api/wallets/{wid}").status_code == 204, "el archivo libera una plaza")
        check(len(a.get("/api/wallets").get_json()) == 20, "veinte parejas crean veinte wallets")
        check(a.post("/api/wallets", json={"nombre": "FRI\u0301O 1"}).status_code == 400, "también se reserva el nombre archivado")
        ids = [a.post("/api/wallets", json={"nombre": nombre}).get_json()["id"] for nombre in ("Banco", "Frigorífico")]
        par = simultaneas(a, b, lambda c: c.patch(f"/api/wallets/{ids[0 if c is a else 1]}", json={"nombre": "Casa"}))
        check(sorted(r.status_code for r in par) == [200, 400], "dos renombrados simultáneos tampoco colisionan")


def exportacion(cuenta):
    with ZipFile(BytesIO(cuenta.get("/api/todo.zip").data)) as z:
        return z.read("compras.csv").decode(), z.read("traslados.csv").decode()


def cargar(cuenta, texto, traslado=False):
    return cuenta.post("/api/traslados/import" if traslado else "/api/import", data=texto, content_type="text/csv")


def retiros_del_dia(check, plantilla):
    # 892 · Vaciar Quantfury, devolver una parte y retirarla con comisión el mismo día.
    fecha = "2024-01-02"
    with libro(plantilla) as (a, b, _):
        reserva = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
        a.post("/api/compras", json={"fecha": fecha, "sats": 10000, "monto": 10})
        check(a.post("/api/traslados", json={"fecha": fecha, "sats": 10000}).status_code == 201, "el primer retiro deja cero")
        vuelta = b.post("/api/traslados", json={"fecha": fecha, "sats": 2500, "sentido": "a_exchange"}).get_json()
        datos = {"fecha": fecha, "sats": 2400, "wallet_id": reserva, "gasto_retiro": True, "comision": 100, "comision_monto": 0.1}
        cabeceras = {"Idempotency-Key": "1" * 32, "X-Recibo": "2" * 32}
        antes = exportacion(a)
        check(b.post("/api/traslados", json={**datos, "sats": 2401}, headers=cabeceras).status_code == 400
              and exportacion(a) == antes, "si falta un sat se rechazan juntos el retiro y su comisión")
        retiro = b.post("/api/traslados", json=datos, headers=cabeceras)
        check(retiro.status_code == 201 and retiro.get_json()["gasto"]["sats"] == 100,
              f"la segunda comisión sale de lo devuelto, no del primer retiro: {retiro.get_json()}")
        check(a.delete(f"/api/traslados/{vuelta['id']}").status_code == 409, "la devolución sostiene el segundo retiro")
        compras, traslados = exportacion(a)
        with closing(server.connect()) as conn:
            check(server.saldos_wallets(server.traslados_vigentes(conn)) == {0: 7500, reserva: 2400} and
                  server.sats_en_exchange(conn) == 0 and not server.chequeo_contable(conn), "el día cierra con 9.900 sats en dos wallets")
    with libro(plantilla) as (a, _, _):
        check(cargar(a, compras).get_json()["nuevas"] == 2 and cargar(a, traslados, True).get_json()["nuevos"] == 3,
              "la comisión independiente y los tres traslados también se recuperan de los CSV")
        check(exportacion(a) == (compras, traslados) and not a.get("/api/sistema").get_json()["cuentas"], "la copia también cuadra")
    with libro(plantilla) as (a, _, _):
        a.post("/api/compras", json={"fecha": fecha, "sats": 10000, "monto": 10, "destino": "billetera"})
        for regreso in (fecha, "2024-01-03"):
            texto = f"fecha,sats,sentido\n{fecha},2000,a_wallet\n{regreso},2500,a_exchange\n"
            check(cargar(a, texto, True).status_code == 400 and not a.get("/api/traslados").get_json(),
                  "un ingreso posterior no financia un retiro anterior, ni siquiera el mismo día")


def csv_identidades(check, plantilla):
    with libro(plantilla) as (a, b, _):
        reserva = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
        datos = {"fecha": "2024-01-01", "sats": 25000, "monto": 25}
        a.post("/api/compras", json={**datos, "txid": "a"*64, "nota": "Primera"})
        b.post("/api/compras", json={**datos, "txid": "b"*64, "nota": "Segunda", "destino": "billetera", "wallet_id": reserva})
        for nota in ("Antes", "Después"):
            a.post("/api/traslados", json={"fecha": "2024-01-02", "sats": 10000, "nota": nota})
        compras, traslados = exportacion(a)
        check(exportacion(b) == (compras, traslados), "las referencias se conservan entre dos exportaciones")
        a.post("/api/compras", json=datos)
        a.post("/api/compras", json=datos)
        gemelas, _ = exportacion(b)
    with libro(plantilla) as (a, b, _):
        for n in (2, 0):
            check(cargar(a, compras).get_json()["nuevas"] == n and cargar(b, traslados, True).get_json()["nuevos"] == n,
                  "se importan dos compras y dos retiros sin fusionar y sin duplicar")
            filas = a.get("/api/compras").get_json()
            check(sum(x["sats"] for x in filas) == 50000 and {x["txid"] for x in filas} == {"a"*64, "b"*64},
                  "se conservan los dos TXID y los 50.000 sats")
            with closing(server.connect()) as conn:
                check(server.saldos_wallets(server.traslados_vigentes(conn))[0] == 20000, "20.000 sats en Mi wallet")
            check(exportacion(b) == (compras, traslados), "las dos exportaciones coinciden byte a byte")
        check(cargar(a, gemelas).get_json()["nuevas"] == 2 and cargar(a, gemelas).get_json()["repetidas"] == 4,
              "las compras idénticas con referencias distintas son asientos independientes")
        antes = exportacion(a)
        discrepancia = gemelas.replace("Primera", "Otra persona")
        check(cargar(b, discrepancia).get_json()["omitidas"] and exportacion(a) == antes,
              "una referencia con datos contradictorios se señala sin pisar el destino")
    with libro(plantilla) as (a, b, _):
        antiguas = "fecha,monto_usd,sats,txid,nota,destino,wallet\n" + "".join(
            f"2024-01-01,25,25000,{tx*64},{nota},{destino},{nombre}\n" for tx, nota, destino, nombre in
            (("a", "Primera", "exchange", ""), ("b", "Segunda", "billetera", "Reserva")))
        retiros = "fecha,sats,sentido,nota\n2024-01-02,10000,a_wallet,Antes\n2024-01-02,10000,a_wallet,Después\n"
        for n in (2, 0):
            check(cargar(a, antiguas).get_json()["nuevas"] == n and cargar(b, retiros, True).get_json()["nuevos"] == n,
                  "sin referencia los datos diferentes también se conservan")
        check(cargar(b, "fecha,sats,sentido\n2024-01-02,10000,a_wallet\n", True).get_json()["omitidos"],
              "una coincidencia antigua ambigua se explica en vez de escoger una fila al azar")


def csv_sin_referencia_corregido(check, plantilla):
    archivo = ("fecha,monto_usd,sats,tipo,nota,etiquetas,extra,destino,wallet\n"
               "2024-01-01,25,25000,compra,Mensual,ahorro,0,billetera,\n"
               "2024-01-01,25,25000,compra,Regalo,ahorro,0,billetera,\n"
               "2024-01-02,25,25000,compra,Reserva,ahorro,0,billetera,Fría\n")
    for campo, valor in (("nota", "Corregida"), ("etiquetas", ["familia"]), ("extra", True),
                         ("destino", "exchange"), ("wallet_id", None)):
        with libro(plantilla) as (a, b, _):
            check(cargar(a, archivo).get_json()["nuevas"] == 3, "entran las dos compras distintas del mismo día e importe")
            compra = next(c for c in a.get("/api/compras").get_json() if c["nota"] == "Mensual")
            if campo == "wallet_id":
                valor = a.get("/api/wallets").get_json()[0]["id"]
            editada = b.put(f"/api/compras/{compra['id']}", json={**compra, campo: valor})
            check(editada.status_code == 200 and editada.get_json()[campo] == valor, f"se corrige {campo} en el libro")
            antes = b.get("/api/compras").get_json()
            r = cargar(a, archivo).get_json()
            despues = b.get("/api/compras").get_json()
            check(r["nuevas"] == 0 and r["repetidas"] == 2 and len(r["omitidas"]) == 1 and
                  r["omitidas"][0].startswith("Línea 2:") and "referencia" in r["omitidas"][0] and antes == despues,
                  f"CSV sin referencia tras corregir {campo}: {len(antes)} → {len(despues)} compras, {r}")

    with libro(plantilla) as (a, b, _):
        a.post("/api/compras", json={"fecha": "2024-01-01", "monto": 25, "sats": 25000})
        retiro = "fecha,sats,sentido,nota\n2024-01-02,10000,a_wallet,Antes\n"
        check(cargar(a, retiro, True).get_json()["nuevos"] == 1, "entra el traslado sin referencia")
        # Los traslados se corrigen anulando y anotando de nuevo.
        anterior = b.get("/api/traslados").get_json()[0]
        check(b.delete(f"/api/traslados/{anterior['id']}").status_code == 204 and
              b.post("/api/traslados", json={**anterior, "nota": "Corregida"}).status_code == 201, "se corrige la nota del traslado")
        antes = b.get("/api/traslados").get_json()
        r = cargar(a, retiro, True).get_json()
        despues = b.get("/api/traslados").get_json()
        check(r["nuevos"] == 0 and r["repetidos"] == 0 and len(r["omitidos"]) == 1 and
              r["omitidos"][0].startswith("Línea 2:") and "referencia" in r["omitidos"][0] and antes == despues,
              f"CSV sin referencia tras corregir la nota: {len(antes)} → {len(despues)} traslados, {r}")


def csv_comisiones(check, plantilla):
    for primero in (True, False):
        with libro(plantilla) as (a, _, _):
            wid = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
            a.post("/api/compras", json={"fecha": "2024-01-01", "sats": 10000, "monto": 10, "destino": "billetera"})
            a.post("/api/compras", json={"fecha": "2024-01-01", "sats": 5000, "monto": 5})
            gasto = {"fecha": "2024-01-02", "sats": 500, "tipo": "venta", "nota": "Pasaje", "monto": 0.55}
            envio = {"fecha": "2024-01-02", "sats": 3000, "sentido": "entre_wallets", "wallet_destino_id": wid,
                     "comision": 500, "comision_monto": 0.45}
            for es_gasto in (primero, not primero):
                if es_gasto:
                    a.post("/api/compras", json=gasto)
                else:
                    original = a.post("/api/traslados", json=envio).get_json()
            compras, traslados = exportacion(a)
            a.delete(f"/api/traslados/{original['id']}")
            final = exportacion(a)
        with libro(plantilla) as (a, b, _):
            check(cargar(a, compras).get_json()["nuevas"] == 4, "se importan aparte el gasto familiar y el de red")
            antiguo = "fecha,sats,sentido,wallet,wallet_destino,comision\n2024-01-02,3000,entre_wallets,,Reserva,500\n"
            check("ambigu" in cargar(a, antiguo, True).get_json()["omitidos"][0] and not a.get("/api/wallets").get_json(),
                  "el formato antiguo no elige entre dos gastos ni deja su wallet")
            filas = list(csv.DictReader(StringIO(compras)))
            pasaje = next(f["referencia"] for f in filas if f["nota"] == "Pasaje")
            red = next(f["referencia"] for f in filas if f["nota"] == server.NOTA_COMISION_RED)
            check(cargar(a, traslados.replace(red, pasaje), True).get_json()["omitidos"] and not b.get("/api/traslados").get_json(),
                  "se verifica el enlace en ambos sentidos")
            check(cargar(a, traslados, True).get_json()["nuevos"] == 1, "se recupera el vínculo con el gasto exacto")
            tid = b.get("/api/traslados").get_json()[0]["id"]
            check(b.delete(f"/api/traslados/{tid}").status_code == 204 and exportacion(a) == final, "la copia anula lo mismo que el original")
            ventas = [x for x in a.get("/api/compras").get_json() if x["tipo"] == "venta"]
            check([(x["nota"], x["monto"]) for x in ventas] == [("Pasaje", 0.55)], "siempre se conserva Pasaje")


def csv_wallets(check, plantilla):
    with libro(plantilla) as (a, b, _):
        for i, sats in enumerate((50001, 20000, 30000, 40000, 50000, 60000), 1):
            wid = a.post("/api/wallets", json={"nombre": f"Reserva {i}"}).get_json()["id"]
            a.post("/api/compras", json={"fecha": "2024-01-01", "monto": 20, "sats": sats, "destino": "billetera", "wallet_id": wid})
            if i == 1:
                b.post("/api/traslados", json={"fecha": "2024-01-02", "sats": sats, "sentido": "a_exchange", "wallet_id": wid})
                b.delete(f"/api/wallets/{wid}")
        esperadas = a.get("/api/wallets").get_json()
        compras, traslados = exportacion(a)
    with libro(plantilla) as (a, b, _):
        r = cargar(a, compras).get_json()
        check(r["nuevas"] == 6 and r["omitidas"] == [] and r["pendientes_archivo"] == ["Reserva 1"],
              "una histórica no ocupa un lugar activo y se avisa de que faltan traslados")
        check(not b.get("/api/wallets").get_json()[0]["archivada"], "el saldo provisional se sigue viendo")
        r = cargar(b, traslados, True).get_json()
        check(r["nuevos"] == 1 and not r["omitidos"] and not r.get("pendientes_archivo"), "el archivo se completa al quedar a cero")
        check(a.get("/api/wallets").get_json() == esperadas and sum(x["sats"] for x in a.get("/api/compras").get_json()) == 250001,
              "seis históricas, cinco activas y el saldo íntegro")
        check(cargar(a, compras).get_json()["repetidas"] == 6 and cargar(a, traslados, True).get_json()["repetidos"] == 1 and
              exportacion(b) == (compras, traslados), "la copia con archivadas sigue siendo idempotente")
    with libro(plantilla) as (a, b, _):
        cabecera = "fecha,sats,sentido,wallet,wallet_destino\n"
        invalida = "2024-01-01,100,entre_wallets,Reserva,Reserva\n"
        antes = a.get("/api/auditoria").get_json()
        check(cargar(a, cabecera + invalida, True).get_json()["omitidos"] and not b.get("/api/wallets").get_json() and
              b.get("/api/auditoria").get_json() == antes, "la fila inválida no crea una wallet ni un asiento")
        a.post("/api/compras", json={"fecha": "2024-01-01", "monto": 5, "sats": 5000})
        resultado = cargar(a, cabecera + "2024-01-01,100,a_wallet,Fría,\n" + invalida, True).get_json()
        check(resultado["wallets_creadas"] == ["Fría"] and len(a.get("/api/wallets").get_json()) == 1 and
              b.get("/api/auditoria").get_json()[0]["despues"]["wallets_creadas"] == ["Fría"], "solo se conserva y audita la fila válida")


    # Dos wallets homónimas ya existentes antes de reservar los nombres
    # no deben fusionarse durante la actualización o la restauración.
    with libro(plantilla) as (a, b, _):
        with closing(server.connect()) as conn:
            conn.executemany("INSERT INTO wallets (nombre, creado) VALUES (?, 1)", [("Reserva",), ("Reserva",)])
            server._m_nombres_wallet(conn)
            conn.commit()
        for wid, sats in ((1, 20000), (2, 30000)):
            a.post("/api/compras", json={"fecha": "2024-01-01", "sats": sats, "monto": 20, "destino": "billetera", "wallet_id": wid})
        compras, _ = exportacion(b)
    with libro(plantilla) as (a, b, _):
        check(cargar(a, compras).get_json()["wallets_creadas"] == ["Reserva", "Reserva 2"], "las dos identidades se distinguen al restaurar")
        check([w["sats"] for w in b.get("/api/wallets").get_json()] == [20000, 30000] and cargar(a, compras).get_json()["repetidas"] == 2,
              "se recuperan los dos saldos sin mezclarlos ni duplicarlos")


def csv_simultaneos(check, plantilla):
    for vuelta in range(20):
        with libro(plantilla) as (a, b, _):
            compra = "fecha,monto_usd,sats\n2024-01-01,25,25000\n"
            retiro = "fecha,sats,sentido\n2024-01-02,12000,a_wallet\n"
            altas = simultaneas(a, b, lambda c: cargar(c, compra))
            retiros = simultaneas(a, b, lambda c: cargar(c, retiro, True))
            check(all(r.status_code == 200 for r in altas + retiros) and sorted(r.get_json()["nuevas"] for r in altas) == [0, 1] and
                  sorted(r.get_json()["nuevos"] for r in retiros) == [0, 1], f"las dos cargas tienen una sola alta en la pareja {vuelta}")
            check([x["sats"] for x in a.get("/api/compras").get_json()] == [25000] and
                  [x["sats"] for x in b.get("/api/traslados").get_json()] == [12000], "las dos cuentas leen el mismo libro")
    with libro(plantilla) as (a, b, _):
        wid = a.post("/api/wallets", json={"nombre": "Reserva"}).get_json()["id"]
        a.post("/api/compras", json={"fecha": "2024-01-01", "sats": 30000, "monto": 30, "destino": "billetera"})
        antes = exportacion(a)
        normal = server.csv_compras

        def intercalar(conn):
            texto = normal(conn)
            envio = {"fecha": "2024-01-02", "sats": 20000, "sentido": "entre_wallets", "wallet_destino_id": wid,
                     "comision": 500, "comision_monto": 0.5}
            with ThreadPoolExecutor(max_workers=1) as otro:
                check(otro.submit(b.post, "/api/traslados", json=envio).result(timeout=5).status_code == 201,
                      "una descarga no impide el alta paralela")
            return texto

        with patch.object(server, "csv_compras", intercalar):
            durante = exportacion(a)
        despues = exportacion(b)
        check(antes == durante and antes[0] != despues[0] and antes[1] != despues[1], "el ZIP lee una única versión de ambas tablas")
    for pareja in (durante, despues):
        with libro(plantilla) as (a, _, _):
            check(not cargar(a, pareja[0]).get_json()["omitidas"] and not cargar(a, pareja[1], True).get_json()["omitidos"] and
                  exportacion(a) == pareja, "el ZIP se restaura por completo a ambos lados de la operación")


def vigilante(check, plantilla):
    for con_recibo in (False, True):
        with libro(plantilla) as (a, b, _):
            datos = {"fecha": "2024-01-01", "sats": 25000, "monto": 25}
            for i in range(4):
                a.post("/api/compras", json={**datos, "txid": f"{i+1:064x}"})
            iniciada, terminar = Event(), Event()
            esperas = []

            def sin_respuesta(ruta, **opciones):
                esperas.append(ruta)
                iniciada.set()
                terminar.wait(timeout=10)
                raise TimeoutError("nodo ficticio")

            def pasada():
                with closing(server.connect()) as conn:
                    return avisos._txid(conn)

            cabeceras = {"Idempotency-Key": "1"*32, "X-Recibo": "2"*32} if con_recibo else {}
            with patch.object(server, "MEMPOOL_URL", "http://nodo.invalid"), patch.object(server, "_nodo", sin_respuesta), ThreadPoolExecutor(max_workers=2) as par:
                proceso = par.submit(pasada)
                try:
                    check(iniciada.wait(timeout=5) and len(b.get("/api/compras").get_json()) == 4, "se puede leer durante el bloqueo del nodo")
                    alta = par.submit(b.post, "/api/compras", json=datos, headers=cabeceras)
                    check(alta.result(timeout=5).status_code == 201 and not proceso.done(), "la anotación no espera al vigilante")
                finally:
                    terminar.set()
                check(proceso.result(timeout=5) == 0 and len(esperas) == 4, "se simularon cuatro tiempos de espera sin avisos falsos")
            if con_recibo:
                check(b.post("/api/compras", json=datos, headers=cabeceras).status_code == 200, "se recupera el mismo recibo")
            check(len(b.get("/api/compras").get_json()) == 5, "el alta simultánea se anotó una sola vez")


def turnos(check, plantilla):
    for total in (21, 47):
        with libro(plantilla), closing(server.connect()) as conn:
            ahora = int(time.time())
            conn.executemany("INSERT INTO tx_vigilados (txid, creado) VALUES (?, ?)", [(f"{i:064x}", ahora) for i in range(total)])
            conn.commit()
            vistos = []

            def consultar(cx, txid):
                check(not cx.in_transaction, "cada consulta empieza sin una reserva de escritura")
                vistos.append(txid)
                if int(txid, 16) % 3 == 0:
                    raise TimeoutError("pendiente sin respuesta")
                return {"estado": "pendiente"}

            with patch.object(server, "verificar_tx", consultar), patch.object(time, "time", return_value=ahora):
                for vuelta in range((total+19)//20):
                    check(avisos._txid(conn) == 0 and len(vistos) == (vuelta+1)*20, "máximo de veinte consultas por vuelta")
            check(len(set(vistos[:total])) == total, "nadie espera una tercera o cuarta vuelta por errores o empates del reloj")
    with libro(plantilla), closing(server.connect()) as conn:
        vigilada = "a"*64
        conn.execute("INSERT INTO tx_vigilados (txid, creado, visto_pendiente) VALUES (?, ?, 1)", (vigilada, int(time.time())))
        conn.commit()

        def ya_cerrada(cx, txid):
            with closing(server.connect()) as otra:
                otra.execute("UPDATE tx_vigilados SET cerrado = 1 WHERE txid = ?", (txid,))
                otra.commit()
            return {"estado": "confirmada"}

        with patch.object(server, "verificar_tx", ya_cerrada), patch.object(push, "notificar") as notificar:
            check(avisos._txid(conn) == 0 and not notificar.called, "si otra pasada ya la cerró, una respuesta atrasada no repite el aviso")


def pendientes(check, plantilla):
    with libro(plantilla), closing(server.connect()) as conn:
        ahora = int(time.time())
        conn.executemany("INSERT INTO avisos_pendientes (categoria, titulo, cuerpo, etiqueta, creado) VALUES ('txid', 'Libro', ?, 'pendiente', ?)",
                         [("antiguo", ahora-9*86400), ("reciente", ahora-6*86400)])
        conn.commit()
        with patch.object(push, "dentro_de_horario", return_value=True), patch.object(push, "destinatarios", return_value=[{}]), \
                patch.object(push, "enviar_ahora", return_value=1) as enviar:
            check(push.entregar_pendientes(conn) == (1, 1) and enviar.call_count == 1 and enviar.call_args.args[3] == "reciente",
                  "primero se descarta el de nueve días. El de seis llega sin mezclarse en un resumen")
        check(not conn.execute("SELECT * FROM avisos_pendientes").fetchall(), "entregados y vencidos salen de la cola")


def restauraciones(check, plantilla):
    def marca(ruta):
        with closing(sqlite3.connect(ruta.as_uri() + "?mode=ro", uri=True)) as conn:
            conn.row_factory = sqlite3.Row
            check(conn.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "el archivo sigue íntegro")
            return server._meta(conn, "prueba_769")

    def base_con_wal(destino):
        base = destino.with_suffix(".origen")
        base.write_bytes(plantilla.read_bytes())
        with closing(sqlite3.connect(base)) as conn:
            conn.execute("PRAGMA journal_mode=WAL")
            conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
            server._meta_poner(conn, "prueba_769", "anterior")
            conn.commit()
            # Capturar una base detenida justo antes de integrar la última escritura.
            for sufijo in ("", "-wal", "-shm"):
                Path(str(destino) + sufijo).write_bytes(Path(str(base) + sufijo).read_bytes())

    with TemporaryDirectory() as temporal:
        carpeta = Path(temporal)
        respaldo = carpeta / "nueva.db"
        respaldo.write_bytes(plantilla.read_bytes())
        with closing(sqlite3.connect(respaldo)) as conn:
            server._meta_poner(conn, "prueba_769", "restaurada")
            conn.commit()
        for corte in ("antes", "despues", "error", "correcta"):
            destino = carpeta / f"{corte}.db"
            base_con_wal(destino)
            if corte in ("antes", "despues"):
                # Matar únicamente el subproceso de laboratorio, sin sus
                # finally, en los dos bordes del reemplazo real de SQLite.
                programa = """
import os, sys
sys.path.insert(0, sys.argv[1])
import backup
origen, destino, corte = sys.argv[2:]
normal = os.replace
def interrumpir(a, b):
    if os.path.abspath(b) == destino:
        if corte == "despues":
            normal(a, b)
        os._exit(83)
    normal(a, b)
backup.os.replace = interrumpir
backup.restaurar(origen, destino, reemplazar=True)
"""
                proceso = subprocess.run([sys.executable, "-c", programa, str(Path(backup.__file__).parent), str(respaldo), str(destino), corte],
                                         timeout=20, capture_output=True)
                check(proceso.returncode == 83, f"se alcanzó el corte {corte} de publicar")
            elif corte == "error":
                with patch.object(backup.os, "replace", side_effect=OSError("almacenamiento ocupado")):
                    check(backup.restaurar(str(respaldo), str(destino), reemplazar=True)[1], "el fallo al publicar se comunica")
            else:
                check(not backup.restaurar(str(respaldo), str(destino), reemplazar=True)[1], "se restaura el libro completo")
            check(marca(destino) == ("anterior" if corte in ("antes", "error") else "restaurada"),
                  "la ruta habitual siempre abre un libro completo, incluido el último asiento del WAL")
            previas = [p for p in carpeta.glob(destino.name + ".antes-*") if not p.name.endswith(("-wal", "-shm", "-journal"))]
            check(len(previas) == 1 and marca(previas[0]) == "anterior", "la copia previa también recupera lo que estaba en el WAL")
        for pista in ("incompleta.db.antes-corte", "incompleta.db-wal", ".incompleta.db.restaurando-prueba"):
            perdida = carpeta / "incompleta.db"
            senal = carpeta / pista
            senal.touch()
            with patch.object(server, "DB_PATH", str(perdida)):
                try:
                    server.init_db()
                except sqlite3.OperationalError:
                    pass
                check(not perdida.exists(), "el arranque no oculta un destino incompleto creando un libro vacío")
            senal.unlink()


def copias(check, plantilla):
    with TemporaryDirectory() as carpeta, patch.object(backup, "DEST", carpeta), patch.object(backup, "DB_PATH", str(plantilla)), \
            patch.object(backup, "KEEP", 10), patch.object(time, "strftime", return_value="libro-20240101-120000"), \
            patch.object(backup, "_clave_cifrado", return_value=None):
        check(backup.run(), "primera copia")
        primera = Path(backup.respaldos()[0])
        contenido = primera.read_bytes()
        check(backup.run() and len(backup.respaldos()) == 2 and primera.read_bytes() == contenido,
              "dos copias en el mismo segundo conservan la primera")
        check(all(simultaneas(None, None, lambda _: backup.run())) and len(backup.respaldos()) == 4,
              "también se conservan ambas si sus temporales coinciden en el tiempo")
        for archivo in backup.respaldos():
            with closing(sqlite3.connect(archivo)) as conn:
                check(conn.execute("PRAGMA integrity_check").fetchone()[0] == "ok", "todas las copias coincidentes son legibles")
        with patch.object(backup, "KEEP", 1):
            for _ in range(2):
                anterior = backup.respaldos()[-1]
                check(backup.run() and len(backup.respaldos()) == 1 and backup.respaldos()[0] > anterior,
                      "la retención deja la última incluso dentro del mismo segundo")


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
        saldos(check, plantilla)
        retiros_del_dia(check, plantilla)
        archivadas(check, plantilla)
        nombres(check, plantilla)
        csv_identidades(check, plantilla)
        csv_sin_referencia_corregido(check, plantilla)
        csv_comisiones(check, plantilla)
        csv_wallets(check, plantilla)
        csv_simultaneos(check, plantilla)
        vigilante(check, plantilla)
        turnos(check, plantilla)
        pendientes(check, plantilla)
        restauraciones(check, plantilla)
        copias(check, plantilla)
