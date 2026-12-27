# Escribe las tomas de los diez puestos en el reino: `python3 tomas.py <carpeta> [dia|laminas|navidad]` deja una lista por foto, para revelarlas a la vez.
# Cada una pide un rato por su nombre: sale quien sale en la app a esa hora, donde le toca y haciendo lo suyo.
import json, sys, os
# rato: (hora, luz, segundo que se retrata)
RATOS = {
    "abrepuertas": (5.5, "amanecer", 4.5), "leccion": (8, "dia", 18), "vidrio": (9.6, "dia", 8), "anuncio": (11, "dia", 8.5), "guardia": (12, "dia", 24), "siestareal": (13, "dia", 3),
    "malabares": (15, "dia", 9), "libros": (16.5, "dia", 4.6), "vuelo": (17.2, "tarde", 11), "comal": (19, "noche", 5), "velada": (21, "noche", 5),
    "domingo": (8, "dia", 4), "feria": (9, "dia", 4), "aguacero": (15, "dia", 5.5),
    "villancico": (19, "noche", 7), "cenareal": (21, "noche", 8), "misareal": (23, "noche", 5), "docereal": (0, "noche", 5),
}
NAVIDAD = ["villancico", "cenareal", "misareal", "docereal"]
PLAZA = {"p": [-35, 10.5, 133], "o": [-37.2, 3.1, 100], "fov": 34}  # la vista «Plaza» de la app
def toma(nombre, k, an, al, cerca=None):
    h, luz, t = RATOS[k]; nav = k in NAVIDAD
    dia = {"hoy": "2026-12-24" if nav else "2027-02-03", "hora": h, "turno": k, "navidad": nav, **({"tiempo": {"lluvia": 1, "gris": 1, "charcos": 0.5}} if k == "aguacero" else {})}
    return {"nombre": nombre, "an": an, "al": al, "dia": dia, "foto": {"t": t, "horas": [luz], "altitud": 0.55, **(cerca or {})}}
RONDA = {"quien": "ronda", "alto": 3.4, "p": [4.1, None, 36.8], "ry": 1.1, "t": 9, "pose": {"anda": 1, "va": 2.1, "jinete": {"gira": -0.6}}}
L = {
    "dia": [toma(k, k, 1280, 720, PLAZA) for k in RATOS if k not in NAVIDAD],
    "navidad": [toma(k, k, 1280, 720, PLAZA) for k in NAVIDAD],
    "laminas": [
        toma("plaza-dia", "anuncio", 1920, 1080, PLAZA), toma("plaza-tarde", "vuelo", 1920, 1080, PLAZA), toma("plaza-noche", "velada", 1920, 1080, PLAZA), toma("plaza-lluvia", "aguacero", 1920, 1080, PLAZA), toma("plaza-nochebuena", "docereal", 1920, 1080, PLAZA),
        toma("portada-dia", "malabares", 1920, 880), toma("portada-noche", "comal", 1920, 880), toma("telefono-dia", "anuncio", 780, 1400), toma("telefono-noche", "velada", 780, 1400),
        {"nombre": "muralla-dia", "an": 1920, "al": 1080, "dia": {}, "foto": {"t": 6, "horas": ["dia"], "altitud": 0.55, "p": [4.6, 14.6, 57], "o": [6.6, 13.1, 34], "fov": 27, "reparto": {"osos": [RONDA], "sin": []}}},
    ],
}
d = sys.argv[1]; os.makedirs(d, exist_ok=True)
for q in sys.argv[2:] or L:
    for x in L[q]: json.dump([x], open(f"{d}/{x['nombre']}.json", "w"))
