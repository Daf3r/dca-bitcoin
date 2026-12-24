# 488 · La sierra de los años y la rejilla de Historia

Parte del encargo del dueño del 23 dic 2026: «faltan bastantes cosas de Historia». «Sats sumados cada año» seguía con picos planos (68) y, en el monitor, el
dibujo de hoy, la película y las fotos de fin de año ocupaban una fila entera cada uno, con mucho hueco.

## La sierra
- **Un cerro por año, tan alto como los sats de ese año.** La altura la sigue poniendo el dato: el `<i>` de cada `.dh-pico` mide lo que toca (`historia.js:
  pintarCordillera`) y la foto del cerro va encima, sin estirarse, con su base en el prado.
- **La forma sale de la altura**, comparada con el mejor año: pico nevado desde 0.55, cerro desde 0.2 y loma por debajo (`data-cerro`). Hay dos de cada una y se
  alternan. Los bajos van delante (`z-index`), para que ninguno tape a otro.
- **El año en curso lleva a «Tú»** con su bandera, siempre del mismo tamaño. La cifra va encima.
- **Sigue la hora**: día, amanecer y atardecer, y noche, por `html[data-cielo]`.
- Con ocho años o más en el teléfono, las cifras van de lado y los años con dos dígitos.

## De dónde sale
```bash
cd valle3d
ESCALA=2 node cerros.mjs <carpeta> dia,tarde,noche   # los seis cerros y el llano
node retratos.mjs cumbre.json <carpeta>              # «Tú» con la bandera
python3 cerros.py <carpeta>                          # a app/static/, y dice las medidas que van en el CSS
```
- `fuente/cerros.js` tiene la forma de cada cerro (`FORMAS`), con la piedra, la nieve y los pinos de la montaña del valle. **Si cambia el alto de una forma**,
  cambian también `cerros.py: FORMAS` y las variables `--foto`, `--base` y `--forma` de `styles.css` (las imprime `cerros.py`).
- El sendero es una cinta aparte, del mismo ámbar a cualquier hora.

## La rejilla (`.dh-mira`)
Desde 60rem de ancho, en dos columnas y sin huecos:

| Qué hay | Cómo queda |
|---|---|
| Sin valle en 3D, hasta tres marcos | el dibujo de hoy, de alto · la película y las fotos |
| Con valle en 3D, hasta tres marcos | dibujo y película · el mismo lugar y las fotos |
| Sin valle en 3D, cuatro marcos o más | dibujo y película · la pared entera debajo |
| Con valle en 3D, cuatro marcos o más | el dibujo, de alto · la película y el mismo lugar · la pared entera debajo |

En el teléfono, la película y el mismo lugar llevan la foto encima, de lado a lado: así el título y el botón caben en un renglón.

## Decidido
- **Nada se estira para llenar**: un año de pocos sats es una loma baja, y así se ve.
- «Tú» no cuenta para la altura: está encima del cerro, y su sitio se reserva en `--rotulos`.

## Pruebas
`tests/dieciocho_ruta.mjs` (la altura exacta, la forma de cada año y que nada se encima), y los bloques 68 y 84 de `tests/test_ui.mjs`.
