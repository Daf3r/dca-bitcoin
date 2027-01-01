"""Comprueba una serie visual completa por archivo. No lee datos del Libro."""
import json
import sys
from collections import Counter
from pathlib import Path

from resumen import carga, enlaces


def comprueba(archivo):
    filas = [json.loads(s) for s in archivo.read_text(encoding="utf8").splitlines()]
    assert len(filas) == 6
    mapa = filas[0]["mapa"]
    pares = pixeles = respuestas = 0
    for entrada, pasos, esperado in [
        ("golpe", [0, 1, 23], [(0, "principal"), (50, "reflejo")]),
        ("gradual", [0, 1, 99, 409], [(50, "reflejo"), (100, "principal")]),
    ]:
        serie = [f for f in filas if f["entrada"] == entrada]
        a, b, v = serie
        assert [f["metodo"] for f in serie] == ["base", "marcados", "base"]
        assert [f["indice"] for f in serie] == [0, 1, 2]
        # Los registros de los dos controles deben coincidir hasta en el paso.
        assert dict(v, indice=0) == a, (mapa, entrada, [k for k in a if a[k] != v[k]])
        for i, f in enumerate(serie):
            assert f["mapa"] == mapa and f["letra"] == "A"
            assert not (f["error"] or f["perdido"] or f["ausentes"])
            assert f["fin"]["lluvia"] == f["fin"]["frente"] == 1
            h, = f["ayudante"]
            assert h["tipo"] == "module" and h["cierres"] == 1 and h["errores"] == 0
            assert h["pedidos"] == h["respuestas"] > 0
            respuestas += h["respuestas"]
            for k in ("primero", "serie", "fin", "control", "ayudante", "total", "piezas"):
                assert f[k] == a[k], (mapa, entrada, i, k)
            assert Counter(f["plan"]["objetos"]) == Counter(a["plan"]["objetos"])
            assert f["plan"]["texturas"] == a["plan"]["texturas"]
            enlaces_en_agua = [(e["s"], e["paso"]) for e in f["enlaces"] if e["etapa"] == "lluvia"]
            assert enlaces_en_agua == ([] if i == 1 else esperado), (mapa, entrada, enlaces_en_agua)
            assert [r["nombre"] for r in f["serie"]] == [f"{entrada}-{j}" for j in pasos]
            for r in f["serie"]:
                assert not r["distintos"] and not r["maximo"] and r["colores"] >= 64
                assert (r["ancho"], r["alto"]) == (960, 475)
                assert r["llamadas"] > 0 and r["triangulos"] > 3000
                if i:
                    pares += 1
                    pixeles += r["ancho"] * r["alto"]
        assert enlaces(b["seco"]) - enlaces(a["seco"]) == 1
        assert enlaces(a["despues"]) - enlaces(b["despues"]) == 1
        assert not b["trabajo"]["dibujos"] and b["trabajo"]["sesiones"] == 1
        for k in ("formas", "texturas", "cuadros"):
            assert a["despues"][k] == b["despues"][k]
        for k in ("datos", "huesos", "Tn"):
            assert carga(a)["lluvia"][k] == carga(b)["lluvia"][k], (mapa, entrada, k)
    return mapa, Counter(pares=pares, pixeles=pixeles, respuestas=respuestas)


if __name__ == "__main__":
    if not __debug__ or len(sys.argv) == 1:
        raise SystemExit("Ejecutar sin -O y pasar una ruta JSONL por mapa")
    mapas = set()
    total = Counter()
    for ruta in sys.argv[1:]:
        nombre, cuenta = comprueba(Path(ruta))
        assert nombre not in mapas, nombre
        mapas.add(nombre)
        total.update(cuenta)
        print(nombre, dict(cuenta))
    print(len(mapas), "mapas", dict(total))
