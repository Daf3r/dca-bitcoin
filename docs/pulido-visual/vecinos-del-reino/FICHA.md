# Ficha para el lote: los vecinos propios del reino

Lo que hace falta para llevarlos a la app. **Espera el visto bueno del dueño.** Qué son y qué hacen, en [LEEME.md](LEEME.md).

## Los archivos

Van de `fuente/` (aquí) a `valle3d/fuente/reino/`, con el mismo nombre. Las importaciones ya están escritas para esa carpeta.

| Archivo | Qué lleva | Baja |
|---|---|---|
| `guiones-mundo.js` | A qué hora sale cada rato (`ratoMundo`), y cuándo hacen falta (`losEspera`) | Con la portada |
| `los-diez.js` | La entrada del archivo aparte | Después de pintar |
| `gente-reino.js`, `gente-reino-2.js` | La ropa, el objeto y cómo carga lo suyo cada quien | Después |
| `bichos.js`, `halcon.js`, `criatura.js` | El caracol, el halcón, la ronda, y quién arma a cada uno (`BICHOS`) | Después |
| `cuelga.js` | Lo que cuelga y se mece: cubetas, abejas y pelotas | Después |
| `costura.js` | Los tonos y las piezas de tela que comparten | Después |
| `cosas-reino.js` | La ventana del vidrio, el libro vivo, el acebo y los foquitos | Después |
| `guiones-reino.js` | Los 18 ratos: quién está, dónde y qué hace; los sitios y las tallas | Después |

`con-los-diez.mjs`, `laminas.mjs` y `tomas.py` son de los bocetos: no van.

## Los cambios en archivos de otros

No los toqué. El primero es el único que bloquea.

1. **El nombre del archivo aparte.** `valle-3d-los-diez.js` ya es el del mundo remendado, y los dos mapas se pisarían. Hace falta uno por mapa, por ejemplo `los-diez-reino`. Hoy lo piden por su nombre fijo:
   - `fuente/montar.js`, líneas 408 y 415.
   - `movimiento.mjs:41`, `holgura.mjs:23` y `peso.mjs:27`.
   - En `mundos.mjs:16`, `APARTE` necesita la entrada del reino.
2. **`fuente/vida.js:43`**: `oso(quien, …)` pasa a `(op.arma ?? oso)(quien, …)`. La ronda, la halconera, la aguadora, la colmenera y el juglar se arman con lo suyo.
3. **`fuente/vida.js:41`**: caben 48 sombras también en el reino. Hoy son 22 fuera del mundo remendado.
4. **`fuente/vida.js:18`**: los nombres para el lector de pantalla. Propuesta: «La reina», «El que pesca libros», «La escudera y su caracol», «La aguadora», «La vidriera», «El cantero», «La colmenera», «El heraldo», «El juglar» y «La halconera».
5. **`tests/los_diez.mjs:232-240`** comprueba que en el reino no hay ratos propios. Al entrar estos, esa prueba falla y hay que cambiarla.
6. **`docs/valle-3d-guiones.md`**: la ficha de cada uno de los 18 ratos.

## Las tallas y el sitio que ocupan

La talla va en metros. «Llega a» es lo más lejos que alcanza desde su centro, con lo que lleva.

| | Talla | Llega a | Dibujos | Triángulos |
|---|---|---|---|---|
| La reina | 3.75 | 2.22 m | 2 | 83,968 |
| Quien pesca libros | 3.6 | 3.36 m | 2 | 67,600 |
| La ronda (escudera y caracol) | 3.4 | 3.07 m | 4 | 103,868 |
| La aguadora | 3.5 | 2.06 m | 2 | 71,224 |
| La vidriera | 3.5 | 2.20 m | 2 | 60,576 |
| El cantero | 3.6 | 2.37 m | 2 | 63,928 |
| La colmenera | 2.5 | 2.21 m | 2 | 67,604 |
| El heraldo | 2.2 | 2.58 m | 2 | 57,880 |
| El juglar | 3.5 | 2.08 m | 2 | 75,844 |
| La halconera, con su halcón | 3.7 | 2.26 m | 4 | 69,440 |
| *La panadera, de siempre* | | 1.55 m | 2 | 73,252 |
| *El globero, de siempre* | | 2.73 m | 2 | 67,490 |

Los sitios están en `guiones-reino.js`, medidos uno por uno. **Moverlos medio metro suele romper algo**: que alguien tape una cara o que dos se rocen al entrar.
Los anchos (`TALLA`, `anchos`) van con la medida de arriba: la reina, la ronda y la aguadora entran siempre por el oeste.

## Lo que pesan

| | Medido | Tope |
|---|---|---|
| El archivo aparte, armado como para la app | 34.0 KB comprimido (83.6 KB sin comprimir) | |
| Lo que crece `valle-3d-reino.js` | 1.4 KB: el reino pasa de 163.6 a 165.0 KB de más | 168 |

@PESO@

## Lo que se midió

| Control | Resultado |
|---|---|
| Caras tapadas (`caras.mjs`), los 18 ratos, de día, en diciembre y con un vecino nuevo de visita | Ninguna, salvo la panadera detrás del toldo del comal en el teléfono, que ya pasa hoy |
| Movimiento (`movimiento.mjs --fino`, 60 s) | Los diez, parejos en todos los ratos. Los avisos que quedan son de la abuela, la panadera y los oseznos |
| El día seguido (`--seguidos 26`), de las puertas al fresco | «Nadie se encima ni salta» |
| Al entrar (`--llega`) | Pies y manos rápidos en los giros, igual que los vecinos de hoy |
| Aire al pasar (`holgura.mjs`, medio metro) | Varios por debajo. Los que hay que mirar, en LEEME.md |
| El cuello de la reina (`laminas.mjs roza`) | No toca cabeza, orejas ni corona en once posturas |

## Lo que falta revisar

- Un teléfono real y un aparato con tarjeta gráfica: a cuántos cuadros corre.
- `node tests/verificar_todo.mjs`, y el valle a solas y el Modo ambiental con los ratos nuevos.
- Las fotos del reino que enseñan la plaza (`app/static/reino/`): se retratan de nuevo, o seguirán saliendo los vecinos de siempre.
- El sonido: ningún rato tiene el suyo. La trompeta y el halcón son mudos.
- El camino y la montaña: si el dueño quiere vecinos propios también ahí, es otro encargo.
