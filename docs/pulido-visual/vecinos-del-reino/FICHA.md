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
| `fiesta-reino.js` | La fiesta de una meta: quién se queda, quién llega y por dónde, en cada rato | Después |
| `pasos-reino.js` | Por dónde andan: su puerta de la derecha, lo que se apartan de los muebles y quién espera a quién (`TURNOS`) | Después |

`con-los-diez.mjs`, `laminas.mjs` y `tomas.py` son de los bocetos: no van.

## Los cambios en archivos de otros

No los toqué. Las líneas son las del `main` de hoy (`3476c4c0`, con los PR 282 y 283). Los tres primeros bloquean.

1. **El nombre del archivo aparte.** `valle-3d-los-diez.js` ya es el del mundo remendado, y los dos mapas se pisarían. Hace falta uno por mapa, por ejemplo `los-diez-reino`. Hoy lo piden por su nombre fijo:
   - `fuente/montar.js:409` y `:421`.
   - `movimiento.mjs:41`, `holgura.mjs:23` y `peso.mjs:27`.
   - En `mundos.mjs:16`, `APARTE` necesita la entrada del reino.
   - Mi `guiones-mundo.js` también lo pide como `los-diez`: cámbialo ahí.
2. **`fuente/momentos.js`, el director.** Dieciséis reemplazos cortos, escritos uno por uno en `con-los-diez.mjs` (`DIRECTOR`): se copian tal cual y encajan en el `main` de hoy. Con ellos, cada quien deja sitio también por lo que lleva el otro, se aparta de los muebles y espera su turno para salir. **Solo se encienden si el mapa manda `fino`**, y ese va en `pasos-reino.js`: el valle y el remendado deben caminar como hoy (así está escrito; falta la prueba).
   Sin este cambio vuelven los pasos a 0.13 m y el cruce del juglar con la halconera.
3. **El peso del reino**: no cabe sin sacar algo antes. Ver «Cómo caber en 168 KB».
4. **`fuente/vida.js:44`**: `oso(quien, …)` pasa a `(op.arma ?? oso)(quien, …)`. Los diez se arman con `BICHOS`.
5. **`fuente/vida.js:42`**: caben 48 sombras también en el reino. Hoy son 22 fuera del mundo remendado.
6. **`fuente/vida.js:19`**: los nombres para el lector de pantalla. Propuesta: «La reina», «El que pesca libros», «La escudera y su caracol», «La aguadora», «La vidriera», «El cantero», «La colmenera», «El heraldo», «El juglar» y «La halconera».
7. **`tests/los_diez.mjs:237`** comprueba que en el reino no hay ratos propios. Al entrar estos, esa prueba falla y hay que cambiarla.
8. **`docs/valle-3d-guiones.md`**: la ficha de cada uno de los 20 ratos y la de la fiesta.
9. **El toldo del comal tapa la cara de la panadera en el teléfono.** Es de la app de hoy (las pupusas), no de los diez. **Lo arregla el lote.**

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
Los anchos (`TALLA`, `anchos`) van con la medida de arriba. Además de la puerta de la iglesia usan otra, a la derecha, detrás de la última casa: cada quien toma la que le queda más cerca y nadie cruza la plaza entera. En diciembre ahí está el árbol, y se toma el camino del castillo.
**`TURNOS` depende de los sitios.** Está ajustado cambio por cambio: si mueves a alguien, vuelve a medir los cambios de ese rato.

## Los tres hermanos

De 11:20 a 15:00, los días normales, sus ratos mandan en la plaza (`app/static/hermanos-3d.js`, `PLAZA`) y el turno llega con otro nombre. `ratoMundo` ya los conoce:

| Turno que llega | Rato del reino | Cómo |
|---|---|---|
| `arribaCartas` | `guardia` | El mismo de siempre; el cartero está en el castillo con ellos |
| `comen` | `almuerzo` | Llama a `GUION.comen()` y cambia solo a los vecinos libres |
| `siestaTres` | `sobremesa` | Igual, con `GUION.siestaTres()`. La osezna del trompo es ahora el heraldo. En diciembre el osezno no baja y entra el cantero |

El juglar les hace el espectáculo desde la derecha. Cuando se levantan de la mesa, el mayor camina hacia ese lado: el juglar le deja paso (1.3 veces lo que ocupan los dos) y se va por detrás.
No toqué sus archivos. Si el lote de los hermanos cambia `comen` o `siestaTres`, estos dos lo siguen; hay que volver a mirar que nadie los tape.

## La fiesta de una meta

Lo que se mira en la app: `meta.webp`. En `G.meta`, el reino pone su propia fiesta y conserva lo de siempre: la campana, los paños, los cohetes, los papelillos y los 6, 12 o 24 segundos.

| Cuándo | Quién la hace |
|---|---|
| En los ratos del reino | Los que ya están, y llegan los que falten del heraldo, la reina, el juglar, la halconera y la ronda. Nueve al final, con dos o tres de siempre. Los tres hermanos, si están en la plaza, se quedan aparte de esa cuenta |
| De noche y en otras 21 escenas de siempre (`OTRAS`) | Los seis del reino, con dos o tres de los que estaban |
| Meta intermedia (6 s) | Los que están: no da tiempo de llegar |
| Diciembre, en los ratos del reino | Igual, pero entran por la iglesia. No vienen todos: al almuerzo faltan la halconera y la ronda; a la siesta, la ronda |
| Diciembre en una escena de siempre, o una escena fuera de `OTRAS` | La fiesta de hoy, con los de siempre |
| Los diez todavía no han bajado | La fiesta de hoy |

Los diez se bajan ahora a cualquier hora (`losEspera`). Antes no se pedían de 22:00 a 4:00, y quien abriera la app de noche y cruzara una meta vería la fiesta de siempre. Cuesta 43 KB, con el valle ya pintado.

## Lo que pesan

| | Medido | Tope |
|---|---|---|
| El archivo aparte, armado como para la app | 42.6 KB comprimido | |
| El reino con el `main` de hoy (`3476c4c0`) | 167.6 KB de más; con los diez, **169.1** | 168 |

### Cómo caber en 168 KB

**El tope de 168 KB no se sube** (decidido el 27 de diciembre de 2026): lo que haga falta en el arranque va al archivo aparte.
De los diez ya no hay qué sacar: en la portada quedan una línea, los reemplazos del director y la lista de lo que el valle presta al archivo aparte, que se escribe sola. Con el `main` de hoy se pasan por 1.1 KB.

**Lo que se saca: las galas de las fiestas.** Aceptado el 27 de diciembre; lo hace el lote. `fuente/reino/engalana.js` libera **hasta 7.3 KB** (menos lo poco que pese quien las pida) y solo hace falta en las seis fiestas grandes. El mundo remendado ya lo hace: `remiendo/engalana.js` se queda en la portada y pide `fiestas-remiendo.js` con el valle pintado. En el reino sería `fiestas-reino.js`.
Si hiciera falta más, la cueva (`cueva-obra.js`) libera 3.1 KB, pero nadie la baja aparte todavía.

**Lo que se dibuja, como corre en la app** (`VIVO=1`, el peor cuadro de cada día; topes, 320 llamadas y 3.6 M de triángulos):

| | Teléfono, sin los diez | Teléfono, con los diez | 1920 × 1080, sin | 1920 × 1080, con |
|---|---|---|---|---|
| Nochebuena | 197 · 1.16 M | 200 · 1.15 M | 219 · 1.93 M | 219 · 1.85 M |
| Nochebuena, pueblo lleno | 214 · 1.61 M | 211 · 1.60 M | 231 · 2.20 M | 228 · 2.39 M |
| Las doce uvas, pueblo lleno | 211 · 1.60 M | 213 · 1.59 M | 229 · 2.17 M | |
| Una meta, la fiesta de siempre, pueblo lleno | 174 · 1.52 M | 170 · 1.51 M | 186 · 1.90 M | 190 · 1.94 M |
| Agosto, pueblo lleno | 171 · 1.52 M | 169 · 1.51 M | 189 · 2.23 M | |
| El anuncio, pueblo lleno | | 175 · 1.51 M | | 198 · 2.24 M |
| La feria, pueblo lleno | | 177 · 1.53 M | | 195 · 2.25 M |
| El fresco, pueblo lleno | | 189 · 1.54 M | | 207 · 2.30 M |
| **La fiesta del reino**, desde el anuncio | | 228 · 2.12 M | | 244 · 3.02 M |
| **La fiesta del reino**, desde las pelotas | | 232 · 2.14 M | | |
| **La fiesta del reino**, desde el fresco | | 241 · 2.13 M | | |

En la fiesta, el peor cuadro es el de quienes acaban de llegar, antes de que se aligeren; después baja: en el teléfono, a unas 180 llamadas y 1.55 M; en la computadora, a unas 198 y 2.27 M.

**El reino en Nochebuena no pasa de 3.6 M en el teléfono.** Los 3.89 M de antes salieron con todo el detalle puesto, que la app no usa ahí. Los diez casi no lo mueven.
El almuerzo y la siesta con los tres hermanos no se midieron así, tampoco con la fiesta de una meta, que es cuando más gente hay (doce); con todo el detalle puesto, la siesta da 235 llamadas y 3.09 M a 1280 × 720.

## Lo que se midió

| Control | Resultado |
|---|---|
| Caras tapadas (`caras.mjs`), los ratos de día, los de diciembre y con un vecino nuevo de visita | Ninguna, salvo la panadera detrás del toldo del comal en el teléfono, que ya pasa hoy |
| Movimiento (`movimiento.mjs --fino`, 60 s) | Los diez, parejos en todos los ratos. Los avisos que quedan son de la abuela, la panadera y los oseznos |
| El día seguido (`--seguidos 60`), de las puertas al fresco | «Nadie se encima ni salta» |
| Al entrar (`--llega`) | Pies y manos rápidos en los giros, igual que los vecinos de hoy |
| Con los tres hermanos, con el reloj corriendo (`hermanos.mjs --roces`), de 11:19 a 15:01 | Ninguno de los diez los roza, tampoco al llegar ni al irse. La abuela sí roza al chiquitín a las 13:31, igual que hoy sin los diez |
| Encima del `main` de hoy (`3476c4c0`), en una copia aparte | Compila. Las caras y los pasos dan lo mismo que en mi base (`e7a47f2e`) |
| Aire al pasar, en los 83 cambios de un año corriente | 80 pasan a 0.4 m o más; los otros tres, a 0.30 y 0.32 |
| Aire al pasar, en los 166 cambios de fechas sueltas | 142 pasan a 0.4 m o más. La lista, abajo |
| Los mismos 83, empezando en otros dos segundos y en junio de 2027 y abril de 2028 (los oseznos crecen) | Ninguno por debajo de 0.15 m, salvo uno: en 2028, la colmenera y la osezna a 0.12 al ir del comal al fresco |
| La fiesta de una meta: los 20 ratos y las 22 escenas de siempre, con 6, 12 y 24 s, en diciembre y después | Nunca más de nueve osos al final (y los tres hermanos, si están en la plaza), y todos llegan a tiempo |
| Las caras en la fiesta: los 16 ratos del día, el villancico, la noche y el café | Ninguna tapada |
| El cuello de la reina (`laminas.mjs roza`) | No toca cabeza, orejas ni corona en once posturas |

## Para el lote: los pasos que quedan justos

Ninguno se atraviesa. Son los que pasan por debajo de 0.4 m. Entre dos osos se mide lo que más sobresale (la mano, la cabeza o lo que llevan); junto a un mueble bajo, el cuerpo. No hace falta otra ronda: se anotan para que nadie los tome por nuevos.

**En un año corriente (3 de 83):**

| Cambio | Quiénes | Aire |
|---|---|---|
| La misa del gallo → las doce (`misareal` → `docereal`) | Cantero y vidriera | 0.30 m |
| El mercado → la ronda de mediodía (`feria` → `guardia`, dos: con los hermanos arriba y sin ellos) | Cantero y el estorbo de la esquina izquierda (−52.2, 112.6) | 0.32 m |

**En fechas sueltas (24 de 166):**

| Cambio | Quiénes | Aire |
|---|---|---|
| El fresco → el apagón (`velada` → `apagon`) | Reina y músico | 0.08 m |
| El reparto de la cosecha → villancicos (`reparte` → `villancico`) | Vidriera y el quiosco | 0.12 m |
| El mercado → la ronda, en diciembre (`feria` → `guardia`, dos) | Juglar y vidriera, detrás del árbol | 0.19 m |
| El primer bloque → la ronda, con el portal puesto (`genesis` → `guardia`) | Cantero y el portal | 0.20 m |
| Las pelotas → villancicos (`malabares` → `villancico`) | Reina y vidriera | 0.23 m |
| La siesta de los hermanos → el Día del Padre (`sobremesa` → `padre`) | Heraldo y cartero | 0.26 m |
| La pizarra → villancicos (`pizarra` → `villancico`) | Vidriera y el quiosco | 0.27 m |
| La siesta de los hermanos → el ensayo del circo (`sobremesa` → `ensayo`) | Heraldo y cartero | 0.30 m |
| Las compras → la ronda, en diciembre (`compras` → `guardia`) | Cantero y la esquina izquierda | 0.33 m |
| El domingo → la ronda, en diciembre (`domingo` → `guardia`) | Reina y la esquina izquierda | 0.33 m |
| El domingo → la laguna de Pascua (`domingo` → `gloria`) | Halconera y panadera | 0.35 m |
| La siesta de los hermanos → Flores y Palmas (`sobremesa` → `palmas`) | Heraldo y cartero | 0.35 m |
| El telescopio → el fresco (`telescopio` → `velada`) | Vidriera y osezna | 0.35 m |
| La siesta de los hermanos → la playa (`sobremesa` → `playa`) | Halconera y músico | 0.36 m |
| La siesta del caracol → el sombrerero (`siestareal` → `sombreros`) | Halconera y osezna | 0.36 m |
| La siesta de los hermanos → el concurso de piscuchas (`sobremesa` → `concurso`) | Colmenera y osezno | 0.37 m |
| El aniversario → la ronda (`aniversario` → `guardia`) | La escudera con su caracol y la fuente | 0.37 m |
| Se abren las puertas → el aniversario (`abrepuertas` → `aniversario`) | Halconera y el portal | 0.38 m |
| Las mañanitas → la ronda (`mananitas` → `guardia`) | La escudera con su caracol y la banca izquierda | 0.38 m |
| El vidrio → el mural de la escuela, en diciembre (`vidrio` → `pinta`) | Vidriera y cartero | 0.38 m |
| La plaza vacía → villancicos (`villancico`) | Reina y la esquina izquierda | 0.38 m |
| La amistad → el fresco (`amistad` → `velada`) | Reina y osezna | 0.39 m |
| La plaza vacía → la lluvia (`aguacero`) | Heraldo y músico | 0.39 m |

En abril de 2028, con los oseznos más grandes, uno más: del comal al fresco, la colmenera y la osezna, a 0.12 m.

## Las pruebas que hacen falta

- **`tests/los_diez.mjs`**: lo que hoy exige al remendado, también en el reino. Cada rato, a su hora; las fiestas, las visitas y el ánimo del precio ganan; nadie se suma. **Uno distinto**: aquí se piden también de noche.
- **La fiesta de una meta**: con los diez y sin ellos, en un rato suyo, de noche y en diciembre; que «Tú» y el anuncio de la meta queden a la vista.
- **Que el valle y el remendado caminen igual que antes** del cambio de `momentos.js`: ningún mapa sin `fino` debe moverse distinto.
- **El archivo aparte no llega**: queda lo de siempre y se vuelve a intentar. Ya existe para el remendado, por el nombre del archivo.
- **`caras.mjs`, `movimiento.mjs --seguidos 60` y `holgura.mjs`** con `MUNDO=reino`. Con menos de 60 segundos por rato salen choques que en la app no pasan, porque la gente todavía va llegando.
- **Con los tres hermanos**: `hermanos.mjs --roces` de 11:19 a 15:01.
- **`tests/la_malla.mjs`**, con el peso, y si las galas bajan aparte, una fiesta del reino con el archivo cortado.
- **`tests/el_gato.mjs`, `la_rockola.mjs` y `valle_3d.mjs`** leen `TURNOS`: en la app, los ratos del reino no salen en esa lista hasta que bajan los diez.

## Lo que falta revisar

- Un teléfono real y un aparato con tarjeta gráfica: a cuántos cuadros corre.
- `node tests/verificar_todo.mjs`, y el valle a solas y el Modo ambiental con los ratos nuevos.
- Las fotos del reino que enseñan la plaza (`app/static/reino/`): se retratan de nuevo, o seguirán saliendo los vecinos de siempre.
- El sonido: ningún rato tiene el suyo. La trompeta y el halcón son mudos, también en la fiesta.
- El anuncio de la meta (el letrero de la app) encima de la fiesta: aquí se miró el valle solo. En la portada, «Tú», el castillo y el camino quedan libres.
- El camino y la montaña: si el dueño quiere vecinos propios también ahí, es otro encargo.
