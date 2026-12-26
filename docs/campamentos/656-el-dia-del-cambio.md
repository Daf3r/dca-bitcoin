# 656 · El día del cambio

Todo lo que hace falta para que la familia abra la app y vea el reino, **listo pero sin encender**. El encendido es un PR aparte, de una línea, y lo decide el dueño después de probarlo.

## Encenderlo y volver
| Para | Qué se hace |
|---|---|
| Que la familia vea el reino | En `app/server.py`, `MAPAS = ("reino", "valle")`: la familia ve el primero. En ese mismo cambio va su entrada en «Qué hay de nuevo» |
| Volver al valle sin esperar otra versión | `MUNDO=valle` en el `.env` del servidor y `docker compose up -d` |
| Ver uno u otro en una pestaña, sin cambiar nada | `/?mundo=reino` o `/?mundo=valle`, como en el [650](650-los-mundos-del-valle.md) |

- **Lo decide el servidor, para todos a la vez.** Pone `data-mundo` en la página antes de pintar, y de ahí sale qué valle en 3D se baja. Un nombre que no existe da el de la familia y deja un aviso en el registro.
- **Nada se queda a medias en los aparatos**: el mapa entra en la huella de la versión, así que al cambiar se piden de nuevo las hojas y los módulos. Las fotos también, porque llevan su huella.
- **Las pruebas siguen con el valle de hoy** (`servidor_prueba.py` y `test_api.py` ponen `MUNDO=valle` si nadie dice otra cosa). El reino tiene las suyas: `el_reino.mjs`, `la_subida.mjs` y `la_foto_fija.mjs`.

## Lo que cada mapa retrata distinto
Las fotos del reino están en `app/static/reino/`, **con el mismo nombre** que las de siempre. Quien pide `foto-vista-dia.webp` recibe la de su mapa y, si ahí no hay, la de siempre (`server.py: Libro.send_static_file`). Las del valle no se tocan ni se borran: hacen falta para volver.

`static/reino/medidas.css` lleva lo que mide otra cosa porque sale de su propia foto (las láminas del libro y las capas de «El pueblo»). El servidor lo añade al final de los estilos.

## Donde no hay 3D
Con «Esenciales», «Ninguno», ahorro de datos o sin tarjeta gráfica se veía el dibujo, que es de **otra montaña**. En el reino se ve su foto a la hora que es, la misma con la que se espera al 3D, y encima lo que es de cada libro:

![La portada, el teléfono, la tele y la película, sin 3D](../pulido-visual/656/sin-3d.webp)

- **«Tú» en su sitio del camino** según el saldo, y el camino encendido hasta él. El recorrido, metro a metro, está en `foto-camino.js`; lo escribe `valle3d/fija.py` a partir del mismo camino del 3D.
- Las cifras de los campamentos, los letreros y sus botones son los del 3D (`rotulos-3d.js`, que antes vivía dentro de `paisaje-3d.js`).
- Vale en la portada, la tele, la película y el Modo ambiental. Con «Ninguno», quieta.
- El valle de siempre se queda con su dibujo, sin cambios.

Es una excepción a «el paisaje no se convierte en imágenes» (67c): dibujar el reino en SVG sería hacer otra montaña entera para quien no puede ver la buena.

## Las fotos, todas de una vez
```bash
cd valle3d
MUNDO=reino node todas.mjs <carpeta> --a-la-vez 2     # los PNG de todas las listas; más o menos una hora
MUNDO=reino python3 todas.py <carpeta> [--mira]       # los revela y guarda solo los que cambian
```

- `todas.mjs` recorre las listas con su herramienta (`--de tomas,libro` para unas pocas). `todas.py` revela sobre una copia, compara con la foto de siempre y **guarda solo la que cambia**.
- **Una toma que en un mapa pide otro encuadre** va en `tomas-<mapa>.json`, por su nombre: solo lo que cambia. Las fotos que se mueven, en `vivas-<mapa>.json`.
- `SOLO='<nombre>'` repite una sola.
- **Se miran una por una.** Es lo que más tiempo lleva y lo que no se puede saltar.

### Cuatro fallos que salieron al repetirlas
- **El guía ya no levantaba los brazos al celebrar**: desde el 546 lleva siempre algo en la mano. En una foto se pide con `enAlto`.
- **Un oso salía a medio gesto del de la foto anterior**: los gestos se enlazan desde el 641. Ahora cada toma lo pone antes en otra hora.
- **Dos listas con piezas del mismo nombre se confundían** (la caja de los recuerdos y la del correo): cada lista mira primero las suyas (`retrato.js: SUYA`).
- **Una toma que no dice cuánto se ha subido heredaba la altura de la anterior**, y «Tú» podía cruzarse delante. Si no lo dice, todo.

En las fotos del valle de hoy se repitió solo lo que estaba mal; lo demás es lo mismo que había.

## El paraguas
De la revisión del 655: a cuatro vecinos **el palo del paraguas les cruzaba la cara**, y atravesaba el ala de los sombreros. Vale para los dos mapas.

![Antes y después](../pulido-visual/656/el-paraguas.webp)

- La mano lo lleva hacia afuera, el palo sube por un lado de la mejilla y la copa, más alta y un poco más ancha, libra la gorra, el sombrero y el moño. (`enseres-ano.js: paraguas`, `gestos.js: TOMA.parasol`)
- Con la copa más arriba se tapaban entre ellos, así que en la lluvia cada quien tiene otro sitio: se les ve la cara a los siete desde la portada, la plaza y el teléfono. La osezna va junto a la abuela, con el palo entre las dos.
- También el último viaje con aguacero y las seis fotos donde sale (la época lluviosa, el mes, la familia y la lámina del libro). En las fotos es el mismo de la plaza: `"que": "mano:paraguas"`.
- **`caras.mjs` no lo había visto** porque escondía lo que llevan en la mano y en la cabeza, que se dibuja junto en una pieza aparte. Ya cuenta.
