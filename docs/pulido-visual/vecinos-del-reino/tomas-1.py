# Escribe las tomas de los cuatro primeros puestos en el reino: `python3 tomas-1.py <carpeta>` deja una lista por foto, para revelarlas a la vez.
import json, sys, os
P = 0.4
OSOS = [
    {"quien": "reina", "alto": 3.75, "p": [-28.6, P, 101.9], "ry": -0.5, "t": 3, "pose": {"gira": -0.3, "ladea": 0.06}},
    {"quien": "aguadora", "alto": 3.5, "p": [-42.3, P, 100.8], "ry": 0.3, "t": 3.4},
    {"quien": "pescalibros", "alto": 3.6, "p": [-23.3, P, 102.8], "ry": -0.15, "t": 2.4, "pose": {"gira": 0.2}},
    {"quien": "ronda", "alto": 3.4, "p": [-36.2, P, 108.9], "ry": 1.05, "t": 4, "pose": {"anda": 1, "va": 0.7, "jinete": {"gira": -0.6}}},
]
SIN = ["maestra", "globero", "abuela", "osezna", "osezno", "cartero"]
def toma(nombre, an, al, hora, foto=None, osos=OSOS, sin=SIN):
    return {"nombre": nombre, "an": an, "al": al, "dia": {}, "foto": {"t": 6, "horas": [hora], "altitud": 0.55, **(foto or {}), "reparto": {"osos": osos, "sin": sin}}}
CERCA = {"p": [-33, 8.2, 130], "o": [-33, 2.9, 103], "fov": 33}
t = [
    toma("plaza-dia", 1920, 1080, "dia", CERCA), toma("plaza-noche", 1920, 1080, "noche", CERCA),
    toma("portada-dia", 1920, 880, "dia"), toma("portada-noche", 1920, 880, "noche"),
    toma("muralla-dia", 1920, 1080, "dia", {"p": [4.6, 14.6, 57], "o": [6.6, 13.1, 34], "fov": 27}, [{"quien": "ronda", "alto": 3.4, "p": [4.1, None, 36.8], "ry": 1.1, "t": 9, "pose": {"anda": 1, "va": 2.1, "jinete": {"gira": -0.6}}}], []),
    toma("telefono-noche", 780, 1400, "noche"),
    toma("telefono-dia", 780, 1400, "dia"),
]
d = sys.argv[1]; os.makedirs(d, exist_ok=True)
for x in t: json.dump([x], open(f"{d}/{x['nombre']}.json", "w"))
