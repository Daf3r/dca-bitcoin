"""Campamento 67c (experimento): conecta las dos variantes raster en una COPIA de app/ (nunca en el repo). Uso: python3 aplicar.py DIR_APP [defecto]
El interruptor: localStorage `libro.raster` = '' (base), 'a' (cordillera lejana), 'b' (roca en la ladera) o 'ab'; `defecto` es lo que vale sin él."""
import sys
from pathlib import Path

app = sys.argv[1]
defecto = sys.argv[2] if len(sys.argv) > 2 else ""


def cambia(ruta, viejo, nuevo, veces=1):
    t = Path(ruta).read_text(encoding="utf8")
    assert t.count(viejo) == veces, (ruta, viejo[:60], t.count(viejo))
    Path(ruta).write_text(t.replace(viejo, nuevo), encoding="utf8")


m = f"{app}/static/montana.js"
# La versión del archivo: la misma `?v=` con la que el servidor sirve este módulo.
cambia(m, "function relieve({", "const V_RASTER = new URL(import.meta.url).search;\nconst RASTER = (() => { try { return localStorage.getItem('libro.raster') ?? 'DEFECTO'; } catch { return 'DEFECTO'; } })();\nfunction relieve({".replace("DEFECTO", defecto))
# A: detrás de todo lo de la sierra lejana, una cordillera más lejana: la imagen es la máscara de un rectángulo con el degradado de siempre.
cambia(m, "  s += relampago(sitioRayo(W, H, (c.sy / H + 0.2) * H + H * 0.02));",
       "  if (RASTER.includes('a')) { const sueloR = (c.sy / H + 0.2) * H + H * 0.02, aR = Math.min(H * (W < 1100 ? 0.11 : 0.12), W * (W < 700 ? 0.14 : 0.1)), hR = aR * 1.15, wR = Math.max(W * 1.08, hR * 8), xR = (W - wR) / 2, yR = sueloR - hR * 0.86;\n"
       "    s += `<mask id=\"m-fondo-m\" maskUnits=\"userSpaceOnUse\" x=\"${f1(xR)}\" y=\"${f1(yR)}\" width=\"${f1(wR)}\" height=\"${f1(hR)}\"><image href=\"/fondo-sierra.webp${V_RASTER}\" x=\"${f1(xR)}\" y=\"${f1(yR)}\" width=\"${f1(wR)}\" height=\"${f1(hR)}\" preserveAspectRatio=\"none\"/></mask><rect class=\"fondo-sierra\" x=\"${f1(xR)}\" y=\"${f1(yR)}\" width=\"${f1(wR)}\" height=\"${f1(hR)}\" fill=\"url(#m-lejos)\" mask=\"url(#m-fondo-m)\"/>`; }\n"
       "  s += relampago(sitioRayo(W, H, (c.sy / H + 0.2) * H + H * 0.02));")
# B: sobre el relieve de la ladera, la baldosa de roca (un patrón) recortada a la silueta.
cambia(m, "  s += relieve({ sx: c.sx, sy: c.sy, alto, izq, der, quiebre, W, H });",
       "  s += relieve({ sx: c.sx, sy: c.sy, alto, izq, der, quiebre, W, H });\n"
       "  if (RASTER.includes('b')) { const tR = W < 700 ? 150 : 230; s += `<pattern id=\"m-roca\" patternUnits=\"userSpaceOnUse\" width=\"${tR}\" height=\"${tR}\"><image href=\"/fondo-roca.webp${V_RASTER}\" width=\"${tR}\" height=\"${tR}\"/></pattern><path class=\"fondo-roca\" d=\"${silueta}\" fill=\"url(#m-roca)\"/>`; }")
c = f"{app}/static/styles.css"
Path(c).write_text(Path(c).read_text(encoding="utf8") + "\n/* (67c, experimento) */\n.fondo-sierra { opacity: 0.95; }\n.fondo-roca { opacity: 0.55; }\nhtml[data-cielo=\"noche\"] .fondo-roca { opacity: 0.4; }\n", encoding="utf8")
s = f"{app}/server.py"
cambia(s, "|grano)\\.png|", "|grano)\\.png|fondo-[\\w-]+\\.webp|")
print("aplicado, defecto =", repr(defecto))
