# Ficha para el lote: los vecinos propios del reino

Lo que hace falta para llevarlos a la app. **Aprobados por el dueño el 26 de diciembre de 2026.** Qué son y qué hacen, en [LEEME.md](LEEME.md).

## Los archivos

Van de `fuente/` (aquí) a `valle3d/fuente/reino/`, con el mismo nombre. Las importaciones ya están escritas para esa carpeta.

| Archivo | Qué lleva | Baja |
|---|---|---|
| `guiones-mundo.js` | Solo cuándo pedirlos (`losEspera`); lo demás se lo pregunta a los diez | Con la portada. Es el único |
| `horas-reino.js` | A qué hora sale cada rato (`ratoMundo`) | Después |
| `los-diez.js` | La entrada del archivo aparte | Después de pintar |
| `gente-reino.js`, `gente-reino-2.js` | La ropa, el objeto y cómo carga lo suyo cada quien | Después |
| `bichos.js`, `halcon.js`, `criatura.js` | El caracol, el halcón, la ronda, y quién arma a cada uno (`BICHOS`) | Después |
| `cuelga.js` | Lo que cuelga y se mece: cubetas, abejas y pelotas | Después |
| `costura.js` | Los tonos y las piezas de tela que comparten | Después |
| `cosas-reino.js` | La ventana del vidrio, el libro vivo, el acebo y los foquitos | Después |
| `guiones-reino.js` | Los 20 ratos: quién está, dónde y qué hace; los sitios y las tallas | Después |

`con-los-diez.mjs`, `laminas.mjs` y `tomas.py` son de los bocetos: no van.

## Los cambios en archivos de otros

No los toqué. El primero es el único que bloquea.

1. **El nombre del archivo aparte.** `valle-3d-los-diez.js` ya es el del mundo remendado, y los dos mapas se pisarían. Hace falta uno por mapa, por ejemplo `los-diez-reino`. Hoy lo piden por su nombre fijo:
   - `fuente/montar.js`, líneas 408 y 420 en el `main` de hoy (`fb93afe5`); 409 y 421 con el PR 282.
   - `movimiento.mjs:41`, `holgura.mjs:23` y `peso.mjs:27`.
   - En `mundos.mjs:16`, `APARTE` necesita la entrada del reino.
   - Mi `guiones-mundo.js` también lo pide como `los-diez`: cámbialo ahí.
2. **`fuente/vida.js:43`**: `oso(quien, …)` pasa a `(op.arma ?? oso)(quien, …)`. Los diez se arman con `BICHOS`.
3. **`fuente/vida.js:41`**: caben 48 sombras también en el reino. Hoy son 22 fuera del mundo remendado.
4. **`fuente/vida.js:18`**: los nombres para el lector de pantalla. Propuesta: «La reina», «El que pesca libros», «La escudera y su caracol», «La aguadora», «La vidriera», «El cantero», «La colmenera», «El heraldo», «El juglar» y «La halconera».
5. **`tests/los_diez.mjs:236`** comprueba que en el reino no hay ratos propios. Al entrar estos, esa prueba falla y hay que cambiarla.
6. **El peso del reino**: no cabe sin sacar algo antes. Ver «Cómo caber en 168 KB».
7. **`docs/valle-3d-guiones.md`**: la ficha de cada uno de los 20 ratos.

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
Los anchos (`TALLA`, `anchos`) van con la medida de arriba. Los diez llevan ancho propio, así que entran y salen siempre por el oeste.

## Los tres hermanos

De 11:20 a 15:00, los días normales, sus ratos mandan en la plaza (`app/static/hermanos-3d.js`, `PLAZA`) y el turno llega con otro nombre. `ratoMundo` ya los conoce:

| Turno que llega | Rato del reino | Cómo |
|---|---|---|
| `arribaCartas` | `guardia` | El mismo de siempre; el cartero está en el castillo con ellos |
| `comen` | `almuerzo` | Llama a `GUION.comen()` y cambia solo a los vecinos libres |
| `siestaTres` | `sobremesa` | Igual, con `GUION.siestaTres()`. La osezna del trompo es ahora el heraldo |

No toqué sus archivos. Si el lote de los hermanos cambia `comen` o `siestaTres`, estos dos lo siguen; hay que volver a mirar que nadie los tape.

## Lo que pesan

| | Medido | Tope |
|---|---|---|
| El archivo aparte, armado como para la app | 34.8 KB comprimido | |
| El reino con el `main` de hoy (`fb93afe5`) | 166.2 KB de más; con los diez, 167.3 | 168 |
| El reino con el PR 282 (`2362ee62`) | 167.7 KB de más; con los diez, **168.7** | 168 |

### Cómo caber en 168 KB

Con el PR 282 los diez se pasan por 0.7 KB. De lo mío ya no hay qué sacar: en la portada quedan dos líneas y la lista de lo que el valle presta al archivo aparte (0.3 KB), que se escribe sola.

**Propuesta: bajar aparte las galas de las fiestas.** `fuente/reino/engalana.js` libera **hasta 7.3 KB** (menos lo poco que pese quien las pida) y solo hace falta en las seis fiestas grandes. El mundo remendado ya lo hace: `remiendo/engalana.js` se queda en la portada y pide `fiestas-remiendo.js` con el valle pintado. En el reino sería `fiestas-reino.js`.
Si no alcanza el tiempo, la cueva (`cueva-obra.js`) libera 3.1 KB, pero nadie la baja aparte todavía.

**Lo que se dibuja, como corre en la app** (`VIVO=1`, el peor cuadro de cada día; topes, 320 llamadas y 3.6 M de triángulos):

| | Teléfono, sin los diez | Teléfono, con los diez | 1920 × 1080, sin | 1920 × 1080, con |
|---|---|---|---|---|
| Nochebuena | 197 · 1.16 M | 200 · 1.15 M | 219 · 1.93 M | 219 · 1.85 M |
| Nochebuena, pueblo lleno | 214 · 1.61 M | 211 · 1.60 M | 231 · 2.20 M | 228 · 2.39 M |
| Las doce uvas, pueblo lleno | 211 · 1.60 M | 213 · 1.59 M | 229 · 2.17 M | |
| Una meta, pueblo lleno | 174 · 1.52 M | 172 · 1.51 M | 186 · 1.90 M | |
| Agosto, pueblo lleno | 171 · 1.52 M | 169 · 1.51 M | 189 · 2.23 M | |
| El anuncio, pueblo lleno | | 175 · 1.51 M | | 198 · 2.24 M |
| La feria, pueblo lleno | | 177 · 1.53 M | | 195 · 2.25 M |
| El fresco, pueblo lleno | | 189 · 1.54 M | | 207 · 2.30 M |

**El reino en Nochebuena no pasa de 3.6 M en el teléfono.** Los 3.89 M de antes salieron con todo el detalle puesto, que la app no usa ahí. Los diez casi no lo mueven.
El almuerzo y la siesta con los tres hermanos no se midieron así; con todo el detalle puesto, la siesta da 235 llamadas y 3.09 M a 1280 × 720.

## Lo que se midió

| Control | Resultado |
|---|---|
| Caras tapadas (`caras.mjs`), los ratos de día, los de diciembre y con un vecino nuevo de visita | Ninguna, salvo la panadera detrás del toldo del comal en el teléfono, que ya pasa hoy |
| Movimiento (`movimiento.mjs --fino`, 60 s) | Los diez, parejos en todos los ratos. Los avisos que quedan son de la abuela, la panadera y los oseznos |
| El día seguido (`--seguidos 60`), de las puertas al fresco | «Nadie se encima ni salta» |
| Al entrar (`--llega`) | Pies y manos rápidos en los giros, igual que los vecinos de hoy |
| Con los tres hermanos, con el reloj corriendo (`hermanos.mjs --roces`), de 11:19 a 15:01 | Ninguno de los diez los roza, tampoco al llegar ni al irse |
| Encima del `main` de hoy (`fb93afe5`) y del PR 282 (`2362ee62`), en una copia aparte | Compilan. Las caras, los ratos seguidos y los hermanos dan lo mismo que en mi base (`e7a47f2e`) |
| Aire al pasar (`holgura.mjs`, medio metro) | Varios por debajo. Los que hay que mirar, en LEEME.md |
| El cuello de la reina (`laminas.mjs roza`) | No toca cabeza, orejas ni corona en once posturas |

## Las pruebas que hacen falta

- **`tests/los_diez.mjs`**: lo que hoy exige al remendado, también en el reino. Cada rato, a su hora; las fiestas, las visitas y el ánimo del precio ganan; nadie se suma; de 22:00 a 4:00 no se piden.
- **El archivo aparte no llega**: queda lo de siempre y se vuelve a intentar. Ya existe para el remendado, por el nombre del archivo.
- **`caras.mjs`, `movimiento.mjs --seguidos 60` y `holgura.mjs`** con `MUNDO=reino`. Con menos de 60 segundos por rato salen choques que en la app no pasan, porque la gente todavía va llegando.
- **Con los tres hermanos**: `hermanos.mjs --roces` de 11:19 a 15:01.
- **`tests/la_malla.mjs`**, con el peso, y si las galas bajan aparte, una fiesta del reino con el archivo cortado.
- **`tests/el_gato.mjs`, `la_rockola.mjs` y `valle_3d.mjs`** leen `TURNOS`: en la app, los ratos del reino no salen en esa lista hasta que bajan los diez.

## Lo que falta revisar

- Un teléfono real y un aparato con tarjeta gráfica: a cuántos cuadros corre.
- `node tests/verificar_todo.mjs`, y el valle a solas y el Modo ambiental con los ratos nuevos.
- Las fotos del reino que enseñan la plaza (`app/static/reino/`): se retratan de nuevo, o seguirán saliendo los vecinos de siempre.
- El sonido: ningún rato tiene el suyo. La trompeta y el halcón son mudos.
- El camino y la montaña: si el dueño quiere vecinos propios también ahí, es otro encargo.
