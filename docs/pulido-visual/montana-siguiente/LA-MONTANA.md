# La montaña · análisis antes de prototipar

24 dic 2026. El dueño, por la sesión del lote 7: «Si apruebo todo pero siento que la montaña se podría hacer mejor primero dile que analice bien antes de prototipar». Empezó como **solo análisis**; desde el 25 dic la de hoy, los pinares, el volcán y la tortuga ya están modeladas (apartado 5 y la página). Las cifras salen de `node medir-montana.mjs`, de otras mediciones sueltas de hoy y de leer el código. Lo que es estimación mía lo dice.

## Dónde se quedó (27 dic 2026)
**Otra vez en pausa desde el 27 dic por la tarde**: el dueño le dio prioridad a los hermanos y a Puppy. Se retoman cuando avise la sesión del lote 7, empezando por la tortuga B, la escogida ([§22](#22-la-tortuga-dos-composiciones-para-escoger)). Nada de esto está en la app.

**Aprobado como boceto**
- **La ola, completa** ([§20](#20-la-ola)).
- **Los pinares, partes 1 y 2** ([§21](#21-los-pinares-dos-composiciones-para-escoger)): la portada, los diez con su gesto, los vecinos vestidos, el día, su «Tú» y sus animales.
- De antes: las islas, el volcán y la ceiba, sin sus diez habitantes.

**Lo que falta de cada mapa**, en el orden acordado

| Mapa | Falta |
|---|---|
| Los pinares | Las seis paradas, los dos hitos con sus recuerdos, lo que enciende cada campamento, los once sitios, las fiestas en una lámina y los tres hermanos |
| La tortuga | Los seis arreglos de la B ([§22](#22-la-tortuga-dos-composiciones-para-escoger)); después, sus diez habitantes y el resto del mundo |
| La geoda | Todo: dos composiciones para escoger |
| Las islas, el volcán y la ceiba | Los diez habitantes de cada uno, y lo que dice la tabla «Lo que le falta a cada uno» |

**Hasta dónde llega un boceto** (el dueño, 27 dic 2026): enseña cómo se ve y qué hace cada quien. Afinar movimientos, medir cruces entre escenas y bajar triángulos le toca al lote, y se apunta en «Para el lote».

**La tortuga.** Escogida la B, `m-tortuga-b`; la A, `m-tortuga-a`, queda archivada como está. Todavía sin habitantes. Todo en el [§22](#22-la-tortuga-dos-composiciones-para-escoger).

**Cómo se vuelven a sacar las láminas.** Desde esta carpeta, con `npm ci --prefix ../../../valle3d` hecho. Primero las fotos, con `node bocetos.mjs postales <vestido> <tomas> <carpeta>`; después, `python3 laminas.py <lámina> <carpeta>`, que pide Pillow.

| Lámina | Vestido | Fotos |
|---|---|---|
| `ola-paradas` | `m-ola-p` | `tomas/ola-paradas.json` |
| `ola-sitios` | `m-ola-p` | `tomas/ola-sitios.json`, y la foto `dia` de `tomas/ola-c.json` en la misma carpeta |
| `ola-fiestas`, `ola-plazas`, `ola-medianas` | `m-ola-p` | `tomas/ola-fiestas.json` |
| `ola-hermanos` | `h-ola` | `tomas/hermanos-ola.json` |
| `ola-dia` | | `node ola-dia.mjs <carpeta>` |
| `pinares-dia` | | `node pinares-dia.mjs <carpeta>` |
| `pinares-gente-2` | | `node pinares-gestos.mjs <carpeta>` |
| `pinares-tu` | `m-pinares-b` | `tomas/pinares-tu.json` |
| Portadas `pinares-mundo-{dia,noche,tel}` | `m-pinares-b` | `tomas/pinares-mundo.json`; se guardan en webp tal cual |
| Portadas `m-ola-c-{dia,noche,tel}` | `m-ola-p` | `tomas/ola-c.json`; igual |
| Las de «app» | El de cada una | `node en-la-app.mjs <vestido> <carpeta>` |

**Para seguir**: esta tabla de lo que falta, de arriba abajo. La rama va sola: no se le trae `main` (abajo dice por qué).

## Primero: qué está decidido y cómo se retoma
**26 de diciembre de 2026, el dueño** (por la sesión del lote 7): por ahora la app se queda con **tres mapas: el valle, el reino y el remendado**. Los bocetos siguen, para tener la base lista, pero **ninguna montaña nueva pasa a lote hasta que él diga que se retoman**.

**El orden de los bocetos**: la ola, los pinares, la tortuga y la geoda. El acantilado y el oso quedan en reserva. Cada uno va igual: dos composiciones para que él escoja, el mundo completo con su «Tú» y, al final, su ficha para retomarlo.

| Mapa | Cómo está | Vestido | Commit | Su ficha |
|---|---|---|---|---|
| Las islas del cielo | Cerradas como boceto | `m-puerto` | `f3b5e30f` | [§13](#13-las-islas-del-cielo) |
| El volcán | Aprobado | `m-volcan-p` | `6788d450` | [§15](#15-el-volcán-y-el-pueblo-cafetalero) |
| La ceiba | Aprobada | `m-ceiba-p`; con los hermanos, `h-ceiba` | `98cc790f` | [§16](#16-la-ceiba) |
| La ola | **Aprobada como boceto.** El mundo completo: pueblo, gente, animales, once sitios, seis paradas y dos hitos, tres campamentos, quince fiestas, los tres hermanos y su «Tú» | `m-ola-p` (con hermanos, `h-ola`) | `7bc42cbd` y lo que sigue | [§20](#20-la-ola) |
| Los pinares | **Escogida: la B (la garganta), con la torre de tres techos de la A en el millón.** No se vuelve a preguntar. Hechos la portada, su gente, su día y su «Tú»; faltan las paradas, los sitios y las fiestas | `m-pinares-b` | `0d35eb59`, partes 1 y 2 | [§21](#21-los-pinares-dos-composiciones-para-escoger) |
| La tortuga | Escogida la B; seis arreglos pendientes y sin habitantes | `m-tortuga-b` (la A, archivada) | en pausa | [§22](#22-la-tortuga-dos-composiciones-para-escoger) |

### Retomar un mapa cerrado, sin nadie que lo recuerde
1. **Abrir esta rama** (`claude/bocetos-montana-siguiente`) **sin traerle `main`**. Cada vestido son parches de texto sobre `valle3d/fuente` tal como estaba el 25 de diciembre (`69fc506e`); con otra fuente dejan de encajar y el armado se detiene diciendo cuál no encontró.
2. **Verlo**: `node bocetos.mjs postales <vestido> tomas/ola.json /tmp/x` saca la portada de día, de noche y en el teléfono. Para verlo dentro de la app, `PYTHON=… node en-la-app.mjs <vestido> /tmp/x`. La última punta de la rama también los arma a todos: se comprobó el 26 de diciembre.
3. **Leer su ficha entera** antes de escribir código. Lo aprobado es lo que se ve en sus láminas.
4. **Pasarlo a la app en este orden**. El interruptor de mundos y la regla de las puertas ya los trae el reino, así que no se vuelven a hacer.
   1. El terreno, el camino y los rellanos (`montes/<mapa>.js`).
   2. Los campamentos y la cumbre (`montes/<mapa>-piezas.js`).
   3. El pueblo y los once sitios.
   4. La orilla, con las seis paradas y los dos hitos, en **su propia lista, contada desde el turno en que se llega al mapa**.
   5. Los hermanos y el «Tú».
   6. Las fiestas, en su propio archivo, que se pide solo en su día.
   7. Las fotos, las etapas, el álbum y el dibujo de respaldo.
5. **Medir después de cada paso**: 320 llamadas, 3.6 M de triángulos y 120 KB más de descarga. Y abrir la app cada vez que cambien las importaciones: a la ceiba le pasó que las fotos salían bien y la app no abría.

**Lo que le falta a cada uno**

| | Por hacer | Lo que no se comprobó |
|---|---|---|
| **Las islas** | **Sus diez habitantes propios** (hoy tiene cinco, y solo arriba). Modelar las seis paradas y los dos hitos (hay propuesta), las casas de quienes llegan y las obras, la canasta por dentro, quién recibe el regalo de Navidad, los osos de la orilla bajo la lluvia, los once sitios y los tres hermanos en este mapa, y su «Tú». **Es el menos completo de los tres** | «Esenciales» y «Ninguno», los doce lados y el rato de lluvia entero dentro de la app |
| **El volcán** | **Sus diez habitantes propios** (hoy son los vecinos de siempre con los oficios de ahí). La lámina de las fiestas medianas y su «Tú» | La orilla con `tests/valle_3d.mjs`, cinco fiestas dentro de la app, las fiestas con lluvia y por dónde caminan los hermanos entre las casas nuevas |
| **La ceiba** | **Sus diez habitantes propios** (hoy son los vecinos de siempre con los oficios de ahí). Dos vecinos en las raíces de la fogata, la película del cine con el árbol, la capa en las paradas con lluvia y su «Tú» | Los caminos de los hermanos contra los vecinos, la lluvia en la portada, y dónde se posan el gato y los pájaros en los techos nuevos |

**A ninguno de los tres se le comprobó** la fluidez con tarjeta gráfica, un iPhone ni una tele. **De otros lotes**: la sombra ligera la lleva a la app el 20; el ahorro del bisel, el 21; los hermanos, el 22. Cuando estén en `main`, el parche de aquí se quita.

## En corto
- Las cuatro parecen la misma porque **lo son**: cambié la silueta y los colores, y dejé el mismo trazo de camino, el mismo río y los mismos rellanos. El camino de cada valle se aparta del de hoy **entre 1.4 y 2.5 metros**, de unos 175.
- **El pie se queda igual para todas y de unos 8 metros para arriba cada montaña es otra**: su camino, su agua, su roca y su llegada. Así las escenas del pueblo no se tocan.
- Cabe de sobra: el terreno entero son **17,388 triángulos**, cerca del 1 % de la escena.
- Cuesta más de lo que dije: de 6.5 lotes a unos **9** hasta el bitcoin. Sigue siendo uno solo el que corre prisa.

## 1. Qué ata la montaña al mapa
**El camino se calcula proyectando un dibujo desde la cámara de la portada** (`terreno.js: cinta` y `toca`). Por eso siempre se ve entero, y por eso nunca puede pasar por detrás, entrar a un túnel ni cruzar un vacío. El río y los rellanos salen igual. Es la causa de casi todo lo que se señaló.

Además, el terreno guarda **una sola altura por punto**: no puede tener un arco, una cueva ni una pared a plomo. Eso va en piezas aparte, como ya van la boca de la cueva y el puente.

| | Qué es |
|---|---|
| **Se mueve solo** si cambia el camino, porque lo lee de ahí | «Tú», su compañero y sus pisadas, el tramo encendido, los faroles por semana, los letreros de etapa, la acampada, las chispas, la bajada de las Gemínidas, el camino dibujado en la sábana del cine y el claro que dejan los árboles |
| **Se mueve solo** si cambian los rellanos | La cabaña, la torre y la cumbre, sus banderas y sus rótulos, los tres de arriba, la poza con la boca de la cueva, la nevada, la vista desde la cumbre |
| **Son números fijos** y hay que darlos por valle | Los seis rellanos, el perfil de frente (uno para todas: por eso todas son conos), las dos estaciones y las dos torres del teleférico, el lado por el que va la cámara de la película (`GIRO`), dos escondites del gato (cabaña y estación), la altura donde empieza la roca |
| **Conviene no mover** | La salida de la plaza, la escuela con su mural, la laguna, la milpa, la desembocadura del río, la vía y el túnel de la playa |
| **No sigue** | El dibujo de respaldo, que tiene su propia montaña. Y las fotos: unas 200 de las 344 tomas enseñan la parte alta |

De los lotes que vienen (ninguno estaba en `main` al escribir esto):
- **10**: la cueva y la vista desde arriba leen la poza y la cumbre. Siguen solas.
- **11**: el viaje en teleférico y el globo están medidos contra esta ladera. Si la estación de arriba cambia, se repiten sus pruebas (`los_paseos.mjs`). El globo pasa junto a la montaña por una ruta fija.
- **17**: la maqueta deja ver la montaña **por los doce lados**. Una pared o un puente tiene que aguantar por detrás. Su talla de la espalda sirve para todas, con su zona protegida por valle.

**Dos cámaras mandan.** En el monitor se mira de frente; en el teléfono de pie, desde la izquierda y más alto. Cada montaña se diseña para las dos. En 1920, el saldo ocupa hasta la x 860: la izquierda va baja, y el sitio para crecer está **a la derecha**.

## 2. Qué hace grande a una montaña
| | Qué pasa hoy | Qué se toma, y de dónde |
|---|---|---|
| **Escala** | La cumbre está a 59 m y «Tú» mide 7.6: la montaña son **ocho ositos**. Los pinos de la ladera miden de 2 a 7 m, menos que él | El [Matterhorn de Disneyland](https://en.wikipedia.org/wiki/Matterhorn_Bobsleds) mide 45 m y parece enorme: los árboles se achican hacia arriba. Los ositos no se tocan; se achica **todo lo demás** al subir: pinos, piedras, barandas y el ancho del camino |
| **Profundidad** | De día, la cumbre lleva 7 % de aire y el pie 2 %: casi el mismo color | Tres planos: un cerro oscuro delante, el cuerpo y otra masa detrás, más clara y azul. Una franja de nubes que deja la punta suelta, como en [Huangshan](https://whc.unesco.org/en/list/547) |
| **Silueta** | Se aparta de la de hoy entre un 4 y un 14 % de su alto. Probé contornos más atrevidos y suben solo a entre 7 y 16: la silueta sola no alcanza | Que se reconozca en negro y del tamaño de una estampilla. Un hueco o un corte vale más que otro pico |
| **Descanso** | La misma faceta, del mismo tamaño, por todos lados | Caras grandes y lisas junto a zonas quebradas. El detalle, cerca del camino, que es donde se mira |
| **Tamaño en pantalla** | De 20 m para arriba, la montaña llena cerca del 7 % del monitor y del 16 % del teléfono | Más cuerpo hacia la derecha, sin mover la cumbre |
| **Luz** | Muchas caras medianas, sin una que mande | Un lado al sol y otro en sombra, con una arista que baje de la cumbre |

**Cada roca se rompe distinto**, y eso se lee antes que el color: el granito en torres con grietas a plomo; el basalto en [columnas, casi siempre de seis lados](https://www.bgs.ac.uk/discovering-geology/maps-and-resources/office-geology/the-giants-causeway-and-causeway-coast/); el acantilado de creta en capas, con bandas oscuras; la nieve en planos lisos, y el hielo en grietas y bloques.

## 3. Cómo se sube cada una
**Una regla que las ordena: «Tú» siempre se ve.** Dónde va dice cuánto hay ahorrado. Lo medí: dando una vuelta entera al volcán, el camino se esconde **el 32 % en el monitor y el 39 % en el teléfono**. La espiral queda descartada.

En cambio, un túnel corto sí cabe, con esta solución: **los tramos escondidos no cuentan para el saldo**. «Tú» los cruza caminando, pero nunca se queda ahí.

| | Los pinares | La piedra negra | La costa | La nevada |
|---|---|---|---|---|
| **De dónde sale** | Huangshan: torres de granito con pinos en la pared | El [Ilamatepec](https://mitur.gob.sv/travelsite_eng/?p=2567), con su laguna turquesa, y las columnas de Irlanda | [Étretat](https://en.wikipedia.org/wiki/%C3%89tretat): paredes de hasta 90 m, arco y aguja | El Mont Blanc: glaciar, túnel y filo |
| **Silueta** | Tres torres con cielo en medio | Ancha y tendida, con la boca abierta y mellada | Sube suave por la izquierda y **cae a plomo** en el mar, a la derecha | Una herradura de agujas con el glaciar en medio |
| **Camino** | Tres diagonales largas, de torre en torre por dos puentes; al final, gradas | Cruza la ladera, pasa un túnel de lava y **rodea la boca** | Por el prado; se asoma dos veces al borde y sigue por gradas | Por la izquierda, un túnel de hielo y **el filo** hasta arriba |
| **Agua** | Un hilo que cae en dos saltos entre las torres | La laguna rebosa por la mella: desde abajo se ve la caída y se adivina lo de arriba | Un ojo de agua a media ladera; el mar pega abajo | Una lengua de hielo azul que se vuelve río en el salto |
| **Llegada** | Una terraza con un pino viejo, de copa plana, y un techito | El borde de la boca, con una banca y la laguna detrás | La casa blanca del vigía, con su veleta | Un refugio de madera amarrado a la cuchilla |
| **Solo suyo** | El puente colgante, los pinos de la pared y el mar de nubes | La laguna, el muro de columnas y el túnel de lava | El arco con su aguja, las gradas talladas y las aves en las repisas | La lengua de hielo, el túnel azul y el filo con su cuerda |

Medido con un trazo a mano alzada **sobre las laderas de ahora**, no sobre la forma final:

| | Largo | Se aparta del de hoy | Se ve en el monitor | Se ve en el teléfono |
|---|---|---|---|---|
| Hoy | 178 m | | 100 % | 100 % |
| Los pinares | 271 m | 22 m | 100 % | 100 % |
| La piedra negra | 260 m | 27 m | 100 % | 90 % |
| La costa | 238 m | 33 m | 100 % | 91 % |
| La nevada | 169 m | 26 m | 97 % | 90 % |

Lo que cambié de los ejemplos que me llegaron:
- **La costa, sin otro faro.** El de la isla ya late con cada bloque; dos confunden.
- **La laguna del volcán no se ve desde la portada**: esa cámara mira hacia arriba. Se ve desde la cumbre, el globo y la maqueta. Sin humo: «Izalco humeante» está descartado.
- **La nevada es la más empinada** (22° de media, 57° en lo peor): lleva gradas talladas o el trazo se tiende.

Lo propio que ya está dibujado (salón, beneficio, ramada, refugio y transportes) sigue sirviendo. El pino abuelo, el arco de lava, el molino y los cristales estaban puestos en la ladera; el arco pasa a ser la boca del túnel; el pino, el de la terraza; el molino y los cristales se quedan.

## 4. Las de receta
Hoy varían en silueta y colores. **Entre la 14 y la 23 la silueta cambia un 5.8 %**, y todas llevan el mismo camino. El color no arregla eso. Propongo que la receta escoja en este orden:

1. **La subida**: las cuatro de arriba y la de hoy.
2. **El agua**: dos saltos, laguna que rebosa, ojo de agua, lengua de hielo o cascada larga.
3. **La llegada**: terraza, borde de boca, casa del vigía, refugio u observatorio.
4. **Cómo se rompe la roca**: torres, columnas, capas, bloques o facetas.
5. **Dónde está la masa** y hasta dónde sube el bosque.
6. Al final, los colores.

Las cuatro primeras dan 625 montañas antes de tocar un color. **Dos seguidas nunca comparten subida, agua ni llegada.** Y la receta se revisa sola: si el camino se ve menos del 85 % en alguna de las dos cámaras o la silueta toca el saldo, pasa a la siguiente combinación.

Las piezas salen de las cuatro hechas a mano; por eso las de receta siguen sin costar un lote.

## 5. La montaña de hoy: hecha, y cómo llevarla a la app
Aprobada por el dueño: se mejora por dentro. **Su silueta, su cumbre y su bandera no se tocan.** El modelo está en `montanas.mjs` (`m-hoy`), `montes/hoy-piezas.js`, `montes/caminos.js` (el camino) y `montes/camino-comun.js`; se probó también sobre `main` del 25 dic (62a4443f).

| | La de la app | La mejorada |
|---|---|---|
| Dibujos en la portada: de día · de noche · lluvia · nieve · teléfono de noche | 272 · 274 · 280 · 277 · 232 | **260 · 262 · 268 · 265 · 222** |
| Triángulos | 3.72 millones | 3.98 millones |
| Lo que baja la escena | 581 KB | 586 KB |
| Faroles del sendero (uno por semana) | 76 | 76 |
| Terreno en la portada de 1920, píxel a píxel | 139,952 puntos | 191 distintos, casi todos en la pared derecha: 2 o 3 puntos de lado |
| Terreno en el teléfono | 316,808 puntos | 1,658 distintos: 0.5 %, por las repisas del lado izquierdo |
| El quiosco | | Entero dentro de la ladera: 10 puntos de aire la baranda y 22 el techo |

**En qué orden se toca** (`valle3d/fuente`, y al final `node compilar.mjs --app`):

| Paso | Archivo | Qué |
|---|---|---|
| 1 | `terreno.js` | Repisas entre 19 y 52 m, que se apagan en el filo; el tajo por donde cae la cascada (`fondoTajo`, `tajo`); el camino se angosta hasta el 70 % arriba (`c.a`); más puntos de malla de 17 m para arriba |
| 2 | `suelo.js` | La roca en caras grandes con zonas rotas, la nieve en las repisas y un poco más de aire arriba (`CARAS`). Cambia también el cerro nevado de atrás, porque comparten material |
| 3 | `camino.js`, el agua | El material del río (`agua`), la cascada con su labio, sus hebras y su espuma (`cortina`, `remanso`), y todo el río en una sola malla (`unSoloRio`) |
| 4 | `camino.js`, el camino | Las losas y las gradas (`montes/caminos.js`: `empedrado`), más anchas por fuera en las vueltas, con tres o cuatro piezas de transición antes de cada escalera, el bordillo y el muro entero con las hiladas pintadas (`MECE`). **Se quita la tira de luz: se encienden las propias losas**, cada una lleva a cuántos metros está y el material la prende al pasar «Tú»; las últimas quedan a medio encender. **Van en la misma malla que los refugios**: de ahí salen los dibujos que se ahorran. Se quita la raya blanca |
| 5 | `camino.js`, las piezas | El puente que cuelga, el mirador con su quiosco y su campana, el asiento de los tres y la boca de donde sale el río |
| 6 | `faroles.js` | Siguen siendo 76, uno por semana. De pie sobre el borde, uno a cada lado por turno, a distancia pareja y ninguno en medio de una vuelta. El apagado tiene su cabeza de vidrio y su techito |
| 7 | `vegetacion.js` | Los pinos, hasta los 27 m |
| 8 | `gestos.js`, `vida.js` | Las patitas de los dos de los lados cuelgan del borde; el farolito, más adentro |

**Probado el 25 dic**: se ve bien en la maqueta de `main` por seis lados, y pasa las pruebas del teleférico y del globo (`los_paseos.mjs`) sobre la rama del lote 11. **Lo que ese lote tiene que revisar**, y aquí no se probó: la nevada, la acampada, el gato en la cabaña y en la estación, la película, la tele, y las fotos de la app que enseñan la parte alta. El dibujo de respaldo se queda como está. Falta verla en un teléfono de verdad.

**Para repetir la comparación del perfil**: `SILUETA=solo node bocetos.mjs postales hoy tomas/montana.json /tmp/a`, y lo mismo con `m-hoy`. Pinta solo el terreno, de un color.

## 6. Cuánto cuesta
- **Llamadas**: la portada de los pinares está en 289, de 320. Lo nuevo se funde en las mallas que ya hay; columnas, laguna y nubes suman de 3 a 6 (estimado). Quedaría cerca de 295.
- **Triángulos**: el doble de terreno y unos 30,000 de piezas (estimado) suman menos del 3 % a la escena, que ronda 1.8 millones.
- **El dibujo de respaldo** se queda con la forma de hoy y los tonos del valle. Rehacerlo cuesta más de lo que vale: lo ven los aparatos sin tarjeta gráfica.
- **Fotos**: se rehacen las del momento actual (espera, fondos, vistas), unas 40 o 50 (estimado). Las de los recuerdos se quedan con su montaña, que es donde pasaron.

| Lote | Antes | Ahora |
|---|---|---|
| 1. El pueblo crece | 1 | Igual |
| 2. La cumbre espera | 1 | Igual. Con banderas cada 2.5M son tres refugios antes de la cumbre; el tercero va en el mirador del puente, que ya existe |
| 3. El segundo valle | 1 | **2**: primero, que cada montaña se lea de su propia ficha y la de hoy salga idéntica; después, los pinares |
| 4. El viaje y la app vestida | 1 | Igual, con la cámara de la película y las fotos por valle |
| 5. El calendario de los pinares | 1 | Igual |
| Piedra negra, costa y nevada | ½ cada una | **1 cada una** |
| Las de receta | 0 | 0 |
| **Hasta un bitcoin** | **6.5** | **9** |

### Dos ahorros que sirven para todos los mapas
Salieron del volcán, pero no tienen nada suyo. Medidos en vivo, en una copia de la app (`corre.mjs`), un día corriente; «al abrir» es antes de que la app simplifique lo lejano, y «ya abierta», después.

**1. La sombra ligera** (`sombra-ligera.mjs`; toca `util.js`, `detalle.js` y un renglón de `pueblo.js`). Lo que mide menos de 40 cm, o menos de 17 unidades en un oso, se dibuja igual, pero no se vuelve a dibujar para la sombra: un botón, un geranio, el relieve de una teja. No suma mallas ni llamadas.

| Triángulos, en millones | El valle de hoy | Con la sombra ligera | El volcán sin ella | El volcán con ella |
|---|---|---|---|---|
| 1920, al abrir / ya abierta | 3.35 / 2.17 | 3.15 / 2.06 | 3.42 / 2.24 | 3.17 / 2.10 |
| 390, al abrir / ya abierta | 2.80 / 1.83 | 2.60 / 1.73 | 2.77 / 1.91 | 2.55 / 1.78 |
| 844 × 390, al abrir / ya abierta | 3.21 / 1.97 | 3.01 / 1.87 | 3.17 / 1.99 | 2.94 / 1.86 |

En el valle de hoy son unos 200 mil menos al abrir y 100 mil después, en cualquier tamaño. En el volcán ahorra un poco más, porque ahí las matas y los árboles redondos hacen la sombra solo con sus bolas grandes (`sinSombra`, en `COPAS`): se ve igual. **La parte de `detalle.js` no se puede dejar fuera**: sin ella, el ahorro se pierde en cuanto la app cambia lo lejano por su forma simplificada. Por eso las medidas anteriores solo lo veían en foto. Para comparar: `corre.mjs hoy siempre+s`, y `SOMBRA_DE_HOY=1` en el volcán.

**2. Lo que está detrás del cerro no se dibuja de frente** (un `T.LOD` con su propio `update`, como en `montes/volcan-espalda.js`). Lo de atrás va en dos grupos: lo que el cerro tapa, que se enseña solo cuando la cámara pasó para ese lado, y lo que asoma por el filo, que está siempre. El `update` mira dónde está la cámara, no a qué distancia.

| La espalda del volcán, ya abierta | Siempre puesta | Con el `T.LOD` |
|---|---|---|
| 1920: llamadas / triángulos | 197 / 2.16 M | 185 / 2.10 M |
| 844 × 390 | 214 / 1.92 M | 202 / 1.86 M |
| 390 | 177 / 1.83 M | 165 / 1.78 M |

Son 12 llamadas y unos 60 mil triángulos en cada tamaño.

**Cómo se hace sin que nada salga de golpe.** Hay que comprobarlo con números: se saca la misma foto con la espalda escondida y siempre puesta (`ESPALDA_SIEMPRE=1`) desde la portada, los lugares y la vuelta completa, y se restan. En el volcán, la primera versión fallaba: al girar hacia el oriente faltaban los árboles del filo, y en «Tú» también. `asoma()` mira desde diez cámaras si a cada pieza la tapa el terreno, y deja puestas las que no. Ahora la diferencia es cero, o menos de dos puntos por cada diez mil. En la maqueta se ve desde arriba, así que ahí va siempre puesta. Y un detalle que engaña: Three solo esconde con `false`; con `undefined` lo dibuja.

## 7. Mi recomendación
1. **El pie igual, y de 8 metros para arriba otra montaña**, con su propia subida. Es lo que las hace distintas sin rehacer el pueblo.
2. **Prototipar solo los pinares**, en tres vistas: la portada en el monitor, el teléfono y la cumbre. De las otras tres, nada más el contorno en negro con su camino. Si los pinares convencen, el resto sigue el mismo método.
3. **Mejorar también la de hoy por dentro**: es la que se ve todos los días.

**Cómo sabríamos que quedó**: las cinco en negro y del tamaño de una estampilla se distinguen; los cinco caminos solos, sin montaña, también; «Tú» se ve en el 85 % del camino o más desde las dos cámaras; el saldo queda libre; ninguna pasa de 320 llamadas; y cada una se mira por los doce lados de la maqueta.

### Decidido por el dueño (24 y 25 dic 2026, por la sesión del lote 7). No se vuelve a preguntar
1. **Se mejoran las nuevas y también la de hoy**, la de hoy por dentro.
2. **El camino por subir es de piedra clara**, ya no asfalto.
3. **Valen los nueve lotes**, con las cuatro hechas a mano.
4. **Las montañas son siempre de 10 millones**, también después del bitcoin.
5. **Los pinares son la vara para todas**: «exacto eso es lo que buscamos para nuevas montanas creatividad y mejores cosas». Cada montaña lleva una idea que solo existe ahí y que se lee en la portada sin texto.
6. **La primera montaña es el reino** (25 dic 2026): «está perfecto el reino». Se construye como se ve en las fotos de `e181abb5`, con el pueblo vestido entero. El encargo está en el [apartado 11](#11-el-encargo-del-lote-20-el-reino). El corazón de luz, el pueblo, el cuerno y el oso ya no compiten por ser la primera.
7. **Los demás mapas se hacen de uno en uno**, cada uno un mundo completo, y ninguno se empieza hasta que se diga cuál.

## 8. Las montañas, en cifras y en movimiento

Modeladas enteras y probadas en una copia de la app. **Dibujos**: los de la portada a 1920 con el pueblo de diario; la app de hoy hace 272 en esa misma foto, y el fin de semana llega a 317 de 320. Una montaña que no pase de 272 no empeora nada. **Baja de más**: lo que pesa el código comprimido, encima de los 581 KB de hoy (dentro de la app se pediría aparte, solo cuando toque). El saldo se probó con la cifra más larga a 1920, 390 y 320.

| | Dibujos | Triángulos | Baja de más | «Tú» se ve (monitor · teléfono) | El saldo |
|---|---|---|---|---|---|
| La de hoy, pulida | 260 | 3.98 M | 5 KB | 100 % · 100 % | Se lee |
| Los pinares | 267 | 4.60 M | 28 KB | 100 % · 100 % | Se lee |
| El volcán de la laguna | 271 | 4.22 M | 30 KB | 88 % · 86 % (en el túnel no) | Se lee |
| La tortuga dormida | 272 | 4.77 M | 30 KB | 100 % · 100 % | Se lee |
| La ola congelada | 272 | 4.21 M | 29 KB | 100 % · 100 % | Se lee |
| La ceiba | 270 | 4.80 M | 30 KB | 100 % · 100 % | Se lee |
| Las islas de hielo | 272 | 4.40 M | 29 KB | 98 % · 98 % | Se lee |
| El río que sube | 270 | 4.70 M | 31 KB | 100 % · 100 % | Se lee |
| El acantilado y su arco | 272 | 4.98 M | 31 KB | 100 % · 100 % | Se lee |

**Cómo se mueve cada una.** Todo sale del reloj.

- **Los pinares**: «Tú» pasa por los puentes colgantes a su paso de siempre, y las tablas se mecen un poco; las copas de los pinos van con el viento del día.
- **El volcán**: la laguna rebosa por la mella y baja en hilos por cuatro terrazas de cal hasta el río; el reflejo del agua baila en la pared. «Tú» cruza por las lajas, entra al tubo de lava (se deja de ver 18 metros) y sale por el otro lado.
- **La tortuga**: respira cada 9 segundos y abre un ojo cada 30, con un parpadeo; las dos cosas salen de la hora de verdad (`U.uReloj`, los segundos dentro de la hora), así que todos los aparatos la ven igual. De noche no lo abre: duerme. «Tú» sube por el caparazón, que no se mueve.
- **La ola**: no se mueve, está helada; lo que se mueve es la luz que guarda, que cada 30 segundos la recorre del pie al labio (`vuelta` en `montanas.mjs`, con la hora de verdad). De noche se ve mucho; de día, apenas. «Tú» sube en zigzag por el lomo y, al final, está la plancha del barco.
- **La ceiba**: cada 40 segundos un soplo cruza la copa de izquierda a derecha y, de noche, cada 20, las luciérnagas se encienden de abajo hacia arriba; las dos con la hora de verdad y dentro del mismo material (`ceibaMate`), sin partículas. «Tú» sube por la raíz grande, que es una pared de corteza hasta el suelo, y de ahí todo es pasarela de tablas (`que: 'rama'`): no corta el terreno, sí lleva faroles, y debajo no deja tierra pisada ni luz. El borde de hojas de la copa (racimos de cinco hojas que salen de la superficie, en `copaCeiba`) va en la misma malla y no suma dibujos: sirve también para los árboles del valle de hoy.
- **Las islas**: las cuatro grandes no se mueven, porque llevan el camino, a los tres y los refugios; suben y bajan los ocho islotes sueltos, cada 12 segundos. La cascada sale de la isla mayor y de su poza nace el río del valle; son hilos con el borde transparente, ondas y rocío en una sola malla (`cascadaIsla`), y de noche toma el azul de las islas. De noche, cada 40 segundos, se encienden una tras otra. «Tú» pasa de una a otra por escalones sueltos con cuerda (`escalera` en `montes/islas-piezas.js`); el terreno solo llega hasta el primer pico.
- **El río que sube**: las piedras son una malla y el agua, los peces y las gotas, otra (`aguaQueSube` en `montes/rio-piezas.js`). Una vuelta dura 80 segundos con la hora de verdad: hay diez peces, cada uno sube por el río 46 segundos y sale al cielo dentro de su gota; nace una cada 8, y en el aire van cuatro. La poza de la que arranca está ladeada hacia quien mira (`POZA`, `enPoza` en `montes/rio.js`): plana, desde la portada solo se le veía el canto. Todo se calcula en la tarjeta gráfica, sin mover nada desde el código. El río del valle también corre al revés, de la laguna a la montaña. El camino va cavado en la cara de cada piedra (`talla`).
- **El acantilado**: la pared, el arco, la aguja y los caracoles son una malla (`acantilado` en `montes/arco-piezas.js`). Ninguna capa mide lo mismo que otra: ondulan, cuatro se adelgazan hasta perderse (`PIERDE`), tres quiebres las cortan (`QUIEBRE`) y los cantos están mordidos (`capa`, en `montes/arco.js`). La estación del teleférico va delante, para que en el teléfono se vea pasar el velero; las olas, el velero y las siete gaviotas, otra (`marVivo`). El velero da su vuelta cada 120 segundos y pasa bajo el arco; la ola pega cada 12; de noche los caracoles se encienden de abajo hacia arriba cada 24. Todo con la hora de verdad y en la tarjeta gráfica. Las gaviotas vuelan donde no tapan a los tres ni a «Tú».

**Los tres no se tapan.** `medir-tu.mjs` avisa ahora si «Tú» se les cruza por delante: en la ola están en la frente de la cresta, a la derecha del barco, por donde el camino no pasa; en los pinares y la tortuga se corrieron un poco.

**Lo que le falta a cada una**, además de lo de todas:
- **La de hoy**: el mapa no se mueve; queda la lista del apartado 5.
- **El volcán**: decidir si «Tú» puede esconderse en el túnel unos 18 metros.
- **La ceiba**: el rótulo de 1,000 BTC, al otro lado de su torre.
- **El río que sube**: el rótulo de 2,500 BTC cae sobre el puentecito de los tres.
- **El acantilado**: el rótulo de 2,500 BTC cae sobre el camino de la aguja. Es la de más triángulos (4.98 M): la primera que hay que medir en un teléfono real.

**Sin comprobar en ninguna**: un teléfono de verdad, la fluidez con tarjeta gráfica, los dibujos con el pueblo lleno del fin de semana, y el teleférico y el globo en movimiento junto a las laderas nuevas.

**Qué hay que rehacer del mapa**, igual en todas: el camino (con sus paradas), las tres banderas, los 76 faroles, los letreros, el teleférico, el asiento de los tres y la maqueta. Está hecho en el boceto menos la maqueta, el globo y los paseos de la cámara. La del fondo es la que ya se subió: el mismo terreno de hoy a escala, con su camino prendido (`piezas/de-hoy.js`, 4 dibujos).

## 9. El encargo de los dos primeros lotes
Escrito el 25 dic 2026 para que otra sesión los tome sin preguntar. **Ninguno se abre hasta que el dueño lo diga.** Se parte de `main` con los lotes 11, 18 y 19 ya dentro. Las nueve montañas encuentran su texto en `main` y en las ramas del 18 y del 19; si después de mezclarlos alguna falla, dice en qué archivo y qué buscaba.

### Las llamadas: lo que sobra es poco
| La portada, de 320 | Hoy | Con el pueblo lleno del lote 18 |
|---|---|---|
| La montaña de hoy | 272 | 317 |
| **La de hoy, mejorada** | **260** | **unas 305** |
| Las ocho nuevas | 267 a 272 | 312 a 317 |

Las 317 las midió el lote 18; las otras de esa columna son una resta y hay que medirlas. **Ojo con el clima**: la lluvia suma 8 y la nieve 5. Sobre 317 se pasan del tope; sobre 305, no. Por eso la de hoy mejorada va primero, y ninguna montaña nueva entra sin medirse con lluvia, de noche y con el pueblo lleno.

### Lote A. La de hoy, mejorada
**En pausa desde el 25 dic 2026**: el dueño pidió rediseñar entera la primera montaña (apartado 10). Su camino de piedra, su cascada, su nieve y sus faroles se aprovechan en la que escoja.
**Qué es**: la misma montaña con otro camino, otra roca, otra nieve y otra agua.

**No se toca**: la silueta, la cumbre, la bandera, los 76 faroles (uno por semana), los tres refugios y sus rótulos, el recorrido del sendero ni el dibujo de respaldo.

**Cómo se empieza**: `node docs/pulido-visual/montana-siguiente/a-fuente.mjs m-hoy` escribe los siete archivos ya cambiados en `valle3d/fuente`: `terreno`, `suelo`, `camino`, `faroles`, `vegetacion`, `gestos` y `vida`. Qué cambia en cada uno está en el apartado 5. Después:
1. Repartir lo que queda pegado al final de `camino.js` (pasa de 27 a 64 KB): el camino a `sendero.js`, el agua a `agua-del-monte.js` y las piezas a `mirador.js`.
2. `node compilar.mjs --app` y comparar el perfil con `SILUETA=solo`.
3. Sacar las fotos y correr las pruebas de abajo.

| | Antes | Después |
|---|---|---|
| Llamadas en la portada: 1920 · teléfono | 272 · 230 | 260 · 220 |
| Triángulos | 3.74 M | 3.99 M |
| Lo que baja la escena | 581 KB | 586 KB |

**Las pruebas que la cuidan**: `valle_3d` (los tres, los letreros, tocar cada cosa), `subida_3d` (un farol por semana, la caminata, la acampada), `la_maqueta`, `lugares_nuevos` (la cueva y la cumbre), `los_paseos` (teleférico y globo), `pelicula_3d`, `tele_3d`, `el_gato`, `arranque_3d` y el banco. **Una nueva**: el perfil de la montaña contra el de antes, con el margen del apartado 5, y 76 postes de pie sobre el borde.

**Las fotos**. De las 345 tomas del valle, unas 195 enseñan la montaña y 42 más, solo el camino (contado por el encuadre; algunas la tendrán tapada). Todas salen de sus listas: es tiempo de máquina, no de dibujo.

| Orden | Listas | Por qué |
|---|---|---|
| 1. Sin falta | `espera`, `arranque`, `vistas`, `fondos`, `porton` | Se ven justo antes o al lado del valle vivo: si no son iguales, se nota el salto |
| 2. También | `tomas`, `firmas`, `bosques`, `galeria`, `meses` | Tarjetas, almanaque y Galería |
| 3. Al final | `fechas`, `libro`, `fauna`, `casas`, `casitas`, `red-tomas`, `gato` | Se miran una por una; muchas solo enseñan un pedazo de camino |

Los retratos de osos y las piezas sueltas no cambian. La montaña que se ve desde la cumbre (`siguiente.js`) es otra y se queda como está.

**Terminado cuando**: 260 llamadas o menos en la portada, el camino se sigue con el dedo de la plaza a la cumbre (la salida, una curva y la llegada, de día, de noche y a 390), y nadie flota ni se hunde. **Un lote.**

### Lote B. Que la app aprenda a cambiar de montaña
Al terminar, la app se ve **idéntica** para quien tenga menos de 10M, y con un libro de prueba de más de 10M aparece otra montaña. Se prueba con los pinares, que es la más ligera. Lo que sigue es diseño: no está programado.

**1. La regla** (`lib.js`, y la misma en `ritmo.py`; `test_api` las compara). Una función, `montanaDe(compras, dia)`, que dice `{ numero, pie, cima, desde }`:
- La primera va de 0 a 10M y se queda **exactamente** como hoy, con sus campamentos de 100k, 1M y 10M.
- Las demás miden 10M, con banderas a 2.5, 5, 7.5 y 10 millones de su pie. La altura ahí es pareja, no logarítmica.
- Se cambia **a la mañana siguiente** del primer día en que el saldo tocó la cima. Ese día la montaña no se rehace: «Tú» se queda arriba, con la fiesta.
- Si una montaña se subió en menos de seis meses, la siguiente llega al próximo múltiplo diez veces mayor.
- Si en un día se pasan varias, se empieza en la última. Con saldos enormes se calcula con una división, no contando de una en una.
- `escalaMontana` pasa a leer de ahí. Hoy la llaman doce archivos: `viajes`, `cine-del-valle`, `montana`, `diario`, `foto-del-dia`, `comprobante`, `paisaje-3d`, `pelicula-3d`, `orilla-viva`, `recorrido`, `antes-y-hoy` y `tele-3d`, además de tres sitios en `lib.js`.

**2. Qué se guarda: nada.** Todo sale de las compras y del reloj.

| Si… | Pasa que… |
|---|---|
| El saldo baja | Se sigue en la misma montaña: cuenta la primera vez que se llegó. «Tú» queda más abajo; por debajo del pie, al pie |
| Se anula la compra con la que se llegó | Es como si no hubiera pasado, y se vuelve a la anterior |
| Se anota una compra vieja | La fecha del cambio se corre sola |
| El viaje del primer día | Lo recuerda el aparato, como las fiestas ya vistas; si se pierde, se ve otra vez |

**3. El camino ya subido.** Se queda en la montaña anterior, que se ve enfrente con todo su camino prendido (`piezas/de-hoy.js`, 4 llamadas). En la nueva, los faroles empiezan de cero: el primero es el de la semana en que se llegó. Los letreros son solo los de esta montaña. La orilla, las paradas, la Historia y los recuerdos no cambian.

**4. Cómo se pide el archivo.** Las ocho juntas pesarían unos 240 KB más, así que cada una va en el suyo:
- `montana-<nombre>.js`, unos 30 KB, generado por el mismo `compilar.mjs --app`. El CI comprueba que corresponde a su fuente, como hoy con `valle-3d.js`.
- La de hoy sigue dentro de `valle-3d.js`. **Quien no ha pasado de 10M no baja ni un byte más.**
- El terreno se calcula al cargar el módulo y de él dependen unos 50 archivos. Por eso la montaña se pide **antes** que el valle, y es una función que recibe lo que usa (`T`, `Modelo`, `ruido`…). La piden igual `paisaje-3d.js` y `ambiente-3d.js`.
- **La foto de espera tiene que ser de la misma montaña.** El servidor escribe `data-monte` en el `<html>` de quien ya entró; de ahí salen la foto y el archivo, sin esperar a los datos. Nunca en la entrada ni en una visita: diría que el saldo pasó de 10M. Ellas siguen con la primera montaña.
- Volver a ver la anterior es cargar el valle otra vez con la otra montaña, nunca dos a la vez.

**5. La ficha de cada montaña.** Lo que hoy son números sueltos pasa a `montes/<nombre>.js`. En los bocetos ya están ahí el suelo, la ruta, los rellanos, el río y los claros. Se suman:

| Qué | Dónde está hoy | Cómo queda |
|---|---|---|
| La estación de arriba y las torres del teleférico | `teleferico.js: ARRIBA`, `APOYOS` | En la ficha. La cabina por dentro (561) lee de ahí |
| El globo | `globo.js`, ruta fija | Una sola ruta que libre a las nueve. Si alguna no cabe, su ficha lleva los puntos que cambian |
| La cámara de la película | `pelicula.js: GIRO` | Una tabla por ficha. Va por metros de camino, y cada camino mide distinto |
| Los paseos | `montar.js: VISTAS` (cumbre, «Tú», letrero, arriba, cueva) | Salen de los rellanos. Se miran uno por uno. Donde no haya cascada, la cueva necesita su boca |
| La espalda, para la maqueta | `talla.js`, hecha para la forma de hoy | Cada ficha dice qué se talla. Se revisa con `giros.mjs --maqueta` por los doce lados |
| La tercera bandera | No existe: hay cabaña, torre y cumbre | Un mástil entre la torre y la cumbre (`terreno.js: PARADAS`, `enCamino`; `paisaje-3d.js: rotulos`) |
| Escondites del gato | Cabaña y estación, `escondite.js` | Salen de los rellanos |

**6. El dibujo de respaldo** se queda con la forma de hoy; solo cambian las cifras de sus banderas, que ahora pueden ser cuatro. Lo ven los aparatos sin tarjeta gráfica.

**7. Lo que mira hacia atrás** (la película, «El mismo lugar», la foto del día, el Anuario): en este lote cuentan la montaña donde se vive, desde el día en que se llegó. Lo anterior, con el botón de volver a la otra.

**No entra aquí**: el viaje en tren, los vecinos del valle nuevo ni vestir la app. Es el lote del viaje (apartado 6).

**Pruebas**: en `test_lib` y `test_api`, la regla con saldo que baja, compra anulada, compra vieja, subida rápida y saldos de 1, 100 y 1,000 bitcoins. Una de navegador con un libro de prueba que cruzó 10M ayer, otro hoy y otro que bajó. Que con menos de 10M la portada salga igual, punto por punto. Que la entrada y la visita no pidan ninguna `montana-*.js`. Lighthouse no baja.

**Terminado cuando**: con los pinares se puede entrar, anotar, ver la película, girar la maqueta y subirse al teleférico y al globo. **Un lote**, el más delicado de los dos: junta «La cumbre espera» con la primera mitad de «El segundo valle» (apartado 6). Si no cabe en uno, se parte en la regla (1, 2, 3 y 7) y la ficha con su archivo (4, 5 y 6). Después, cada montaña es uno.

## 10. La primera, rediseñada: cuatro borradores
Pedido por el dueño el 25 dic 2026. Para esto levantó la regla de no tocar la silueta; la bandera sigue siendo la misma. **Son borradores para escoger una idea y no se pule ninguna hasta que escoja.**

| | La idea | A favor | En contra | Lotes |
|---|---|---|---|---|
| **El corazón de luz** (`m-luz`) | Dos hojas de nieve y, en la grieta, un cristal enorme que se llena de luz hasta la altura de «Tú» | Enseña el saldo de día y de noche; de noche es una lámpara; nace encima de la cueva (552) | De día, lo encendido se acerca al color de la roca; los puentes cruzan por delante | 3 |
| La montaña del pueblo (`m-pueblo`) | Seis terrazas con casas, café y flores; de noche se prenden las ventanas hasta donde va «Tú» | La más cálida | Parece una fortaleza y repite el pueblo que crece; es la que más triángulos tiene | 3 |
| El gran cuerno (`m-cuerno`) | Un pico enorme inclinado, con un glaciar colgado y un hilo de agua | Impone, y es la más barata | Es solo forma; en negro es casi la de hoy vista al espejo; las nubes se ven pegadas | 2 |
| El oso guardián (`m-oso`) | La montaña es un oso dormido de roca, pinos y nieve | Se entiende al instante y da cariño | Tiene la cara de «Tú» y de los tres, se acerca a la tortuga y el rótulo de los tres le cae en la cara | 3 |

**La recomendación: el corazón de luz.** El oso, para una montaña de más adelante, lejos de la tortuga.

**Si el saldo baja**, la luz del cristal (o las ventanas) baja con «Tú». No se guarda nada: sale de la misma altura que ya usa el camino (`uTu`).

| | De día | De noche | Pueblo lleno, con lluvia | Teléfono | Triángulos | Baja de más | «Tú» se ve: 1920 · 390 |
|---|---|---|---|---|---|---|---|
| La de hoy | 238 | 242 | 262 | 211 | 3.8 M | | 100 % · 100 % |
| El corazón de luz | 229 | 233 | 253 | 196 | 4.4 M | 13 KB | 100 % · 100 % |
| La montaña del pueblo | 227 | 231 | 251 | 196 | 4.8 M | 11 KB | 100 % · 98 % |
| El gran cuerno | 229 | 233 | 253 | 198 | 4.3 M | 12 KB | 100 % · 99 % |
| El oso guardián | 227 | 231 | 251 | 196 | 4.4 M | 11 KB | 96 % · 98 % |

**Son llamadas de la foto** (`MIDE=1`), todas con la misma toma, y no se comparan con las 272 de la app: ahí la de hoy hace 272 a diario, y estas harían unas 10 menos. Hay que medirlo al llevarla. «Tú» llega a tapar a los tres: 34 % en el teléfono con el cuerno, 17 % con la luz y 16 % con la de hoy.

**Los lotes.** Uno es el monte con todo lo que se apoya en él (camino, faroles, banderas, teleférico, globo, paseos y maqueta). Otro, las fotos (unas 240 de 345) y el dibujo de respaldo, que hoy tiene la silueta de siempre. El de en medio es lo propio de cada una: el cristal con su cascada y la cueva; las casas y su acuerdo con el pueblo que crece; o que el oso respire y abra los ojos al llegar. El cuerno no lo necesita.

**Lo que se miró**: la portada de día y de noche a 1920, el teléfono, el contorno en negro junto a las otras nueve, los doce lados y la app de verdad a 1920, 390 y 320 con la cifra más larga (el saldo queda libre en las cuatro).

**Lo que falta**, para la que quede: el bosque de la espalda, tramos empinados del camino (0.85 la luz, 0.88 el cuerno, 1.17 el oso, por la mejilla), que «Tú» no tape a los tres en el teléfono con el cuerno, el rótulo de los tres con la luz y con el oso, y verla en movimiento. **Sin comprobar**: un teléfono de verdad, la fluidez, y el teleférico y el globo en marcha junto a las laderas nuevas.

### Lo que se pidió después (25 dic 2026), y en qué va
**0. La regla que manda sobre campamentos, paradas y pueblo** (el dueño, 25 dic 2026): «sí, que sean dignos de su paisaje, así con las demás sucesivamente» y «igual el valle, etc. Todo sea de buena forma: cada parte debe ser digna representación de su paisaje, osos, casas y todo lo que lleva dicho valle». **Cada mapa es un mundo completo**: el pueblo (casas, edificio principal, plaza, fuente, quiosco, árbol, puestos, bancas, faroles), los osos (siempre blancos; cambian la ropa, el oficio, lo que llevan y lo que hacen, y hay dos o tres vecinos que solo viven ahí), el suelo, las plantas, los animales, el agua, el cielo, la escuela, la laguna, la milpa, la estación, lo que haga de tren, el teleférico, la noche y la vida (qué se come, qué se celebra, qué suena). **La prueba: si una pieza se ve normal en otro mapa, no es de este.** No cambian el tamaño de la plaza, los sitios donde se paran los osos (de ahí salen las escenas del calendario), la forma de tocar cada cosa, la bandera ni la voz de la app. Las tradiciones salvadoreñas se celebran en todos, vestidas con lo del lugar. **Orden: el reino completo, y nada más hasta que esté bien. Después, de uno en uno**; de los que faltan, por ahora, solo su ficha escrita.

**0f. Cada valle tiene su propia vida y sus propios habitantes** (el dueño, 26 dic 2026, al ver la ola: «como cada valle tendrá su propia vida, habitantes, etc.»; y después, para todos los mapas: «todos debería ser así»). No son los vecinos de siempre con otra ropa.
- **Diez habitantes que solo existen en ese mapa**, cada uno con su cara, su ropa, su oficio, su lugar, su horario y los gestos de su oficio: las manos hacen lo que toca. Sus animales, también.
- **Se turnan con los vecinos, no se suman.** En la plaza hay tantos osos a la vez como hoy, así que no cambia el peso ni se rompe la historia de los vecinos que llegan con las etapas.
- **La vida del día sale del lugar**: qué se cosecha, qué se fabrica, qué se come, a qué se juega y qué suena. Las fiestas, igual.
- Osos blancos, un solo sombrero por oso, sin nombres ni personajes de nadie.
- **Cada valle, su propia ilustración** (el dueño, 26 dic 2026: «Cada valle debe tener su propia ilustración, bien pro»). El suelo, la plaza, las casas, la escuela, la orilla y la gente son de ese mapa. No vale el valle de siempre con otro techo.
- **Los hermanos no cambian; los vecinos sí** (el dueño, 26 dic 2026: «los hermanos se mantienen como están, son especiales; los vecinos sí diferentes, basados en lo que es cada valle»):
  - Los tres hermanos llevan en todos los mapas la misma cara, la misma ropa y el mismo carácter. Cambia solo a dónde van y con qué juegan.
  - A cualquier hora, la mayoría de quienes se ven en la plaza y en el camino son de ahí. Los de oficio (quien reparte las cartas, hornea, toca o enseña) siguen haciendo lo suyo, pero vestidos y equipados según el mapa.
  - «Tú» también cambia con cada mapa.
  - Vale para la ola, el reino, los pinares, la tortuga, la geoda, las islas, el volcán y la ceiba. El valle original no se toca.
- **Orden y reparto** (26 dic 2026): mundo de la ola → mundo de los pinares → dos composiciones de la tortuga → geoda → los diez de las islas, el volcán y la ceiba. Los diez del reino los hace otra sesión.
- El reino y el remendado no se tocan desde aquí. La ola, los pinares, la tortuga y la geoda nacen ya con esta regla. **Las islas, el volcán y la ceiba la cumplen después**, cuando esas cuatro estén.

**0b. Los campamentos se diseñan, no se colocan** (el dueño: «veo que los campamentos solo los está acomodando nada más»). Es cierto: la cabaña roja y la torre verde son la misma pieza en todas las montañas, y la cúpula azul se repite en los borradores. En cada mapa: 1) nacen de la montaña, con su material y su forma de sostenerse; 2) crecen con la altura y se reconocen de lejos por su silueta; 3) pasa algo ahí, con quien lo cuida y un gesto de «Tú» al llegar; 4) se nota si ya se llegó: antes, apagado o a medio armar; después, encendido; sale de la altura de «Tú», sin guardar nada; 5) caben «Tú», su compañero y quien lo cuida, y el camino entra y sale por él; 6) la bandera es la misma y el único símbolo. Lo mismo vale para la cumbre y para las estaciones del teleférico. En los otros tres borradores basta un croquis del campamento del medio, sin pulir.

**0d. Pro, y que corra bien en PC y en teléfono** (el dueño, 25 dic 2026: «sigue criticando todos los bocetos, que sean los más pro posibles, pero también compatibles para abrirlos y ejecutarlos en PC y mobile»). Es condición, igual que la belleza. Por cada mapa: mínimo dos vueltas de crítica, con antes y después, y lo que todavía no convence. Y una tabla contra el valle de hoy, en la misma toma: lo que baja, las llamadas (tope, 320 en el día más cargado) y los triángulos a 1920, 390 y 844×390, el tiempo de armado, geometrías, texturas y memoria, y que al cambiar de mapa se suelta lo anterior. Lleva una versión ligera, enseñada junto a la completa a 390; se lee en el teléfono y también quieta («Esenciales» y «Ninguno»); se dice qué foto queda sin tarjeta gráfica, y no usa nada que Safari de iPhone pague caro. **Un mapa completo no cuesta más que el valle de hoy**: lo nuevo sustituye a lo de antes. Siempre se dice qué está medido y qué es estimación.

**0e. Cada mapa, en sus fiestas** (el dueño, 25 dic 2026: «habrá que ver también la ambientación para los diferentes eventos que ocurren en el valle»). Vale para todos, el reino incluido.
- **No cambian** las tradiciones, sus fechas, sus trajes, sus guiones ni sus sitios en la plaza. **Cambia con qué y dónde se celebran.**
- **Las seis grandes se diseñan para cada mapa** y se notan desde la portada, también en la montaña, los campamentos y el camino: Navidad y Año Nuevo; Semana Santa, con el silencio del jueves y el viernes; las fiestas de agosto; el 14 y 15 de septiembre; los difuntos y la calabiuza, y la fiesta de una meta. En cada una, un detalle que solo pueda pasar ahí.
- **Las medianas** (circo, cine, boda, cumpleaños, piscuchas, Cruz de Mayo, Flores y Palmas, mercado, fogata…) llevan el mismo guion con las mesas, los toldos, las telas y los faroles de ese mapa: una tabla y una lámina de piezas.
- **El tiempo**: la lluvia, la niebla, la seca y la lluviosa, la luna llena y la noche del apagón.
- **El peso se mide en Nochebuena**, el día más cargado: 320 llamadas como tope en cualquier tamaño.
- Los adornos no tapan la cara de «Tú», las cifras ni la bandera.

**0c. La crítica del lote 7 a los cuatro borradores**, para no repetirla: *el pueblo* era un pastel de pisos parejos, sin espalda, de una sola piedra y con una sola fila encendida; *el corazón de luz* corta lo ámbar en una raya recta y deja ver el cielo por la grieta: la luz debe subir por dentro de cada punta, difuminada, y la grieta lleva fondo de roca; *el cuerno* tiene la mejor silueta de lejos, pero el glaciar parece una bandera pegada y las nubes, piedritas; *el oso* parece un peluche sobre un cerro: tendría que ser roca con forma de oso, y sin camino por el cuello.

**1. El reino de la montaña** (idea del dueño; va primero y sustituye a la montaña del pueblo, de la que se quedan las terrazas y las ventanas). Tres anillos de muralla; la puerta de cada uno es un campamento y, en lo alto, la capital con la bandera de siempre. El camino entra por cada puerta. Las ventanas y las almenas se encienden anillo por anillo hasta donde va «Tú». Lo que solo hay ahí: la torre de los libros, con libros abiertos flotando alrededor, que alumbran de noche y giran con el reloj. Opcional: un oso guardián de piedra con musgo, si no compite. **Cuidados**: diseño propio, sin nada reconocible de otra obra; que siga siendo una montaña, con la roca a la vista entre anillos; otra piedra, otros techos y otro tamaño que el pueblo de abajo; casas y murallas en una sola malla; que se lea en el teléfono. **Crítica, mínimo dos vueltas**, con el antes y el después: que se lea en dos segundos, que los muros nazcan de la roca, puertas donde quepa un oso, que se vea quién vive ahí y que el camino pase por puertas, rampas, escaleras y adarves.

**2. La subida, para todas.** Caminando, hasta unos 30°. De 30° a 45°, gradas de verdad, con su pisada. Más de 45°, escalera o cuerda, y «Tú» sube con las manos. Cada montaña, con su manera de subir. En los borradores: una tira de «Tú» a 12, 30, 45, 60, 75 y 90 % y el dato de la pendiente. En la que se escoja, un clip del tramo más difícil. Lo que falla en las otras, medido por el lote 7 en tramos de 1.5 m (**se arregla en el lote de cada una, no ahora**):

| Montaña | Lo peor | Dónde |
|---|---|---|
| La de hoy, mejorada | 54°; un 13 % pasa de 40° | al 79 % |
| La tortuga | 59°; un 13 % pasa de 40° | al 57 % |
| Las islas | 53°, un escalón al pasar del suelo a la primera isla | al 51 % |
| La ola | 48° | al 83 % |
| El volcán | 46° | al 26 % |
| El arco | 44° | al 90 % |
| Pinares, ceiba y río | de 30° a 37°: bien | |

**3. Las paradas del reino.** En la montaña: cada campamento y cada sitio donde «Tú» se detiene es un lugar suyo, distinto a simple vista, con espacio y con su bandera limpia. En la orilla (`orilla.js`, el 516): los lugares ya caminados no cambian de nombre ni de sitio; se dice cuáles necesitan otra piel frente al reino y cuáles no.

**4. Cada mapa, con sus propias paradas** (después del reino). Para las ocho que siguen: seis propias, una por clase (descanso, oficio, viaje, animales, cruce y naturaleza), que solo puedan existir ahí; por dónde se llega; dos hitos de etapa; el gesto del oso; cuántos lugares hacen falta para que no canse y en qué lote va cada cosa; y cómo queda en el código sin mover lo ya caminado. Por ahora: una tabla por mapa y un borrador en 3D de una sola parada de cada uno, en una lámina de ocho.

## 11. El encargo del lote 20: el reino
**Aprobado por el dueño el 25 dic 2026**: «está perfecto el reino». Lo que se construye es lo que se ve en las fotos de `e181abb5` (`pagina/img/r-b-*.webp`), sin cambiar la composición, con el pueblo vestido entero (versión b, `m-reino-b`). Sustituye al lote A del apartado 9. Los nombres de archivo de abajo son propuesta.

**Los bocetos no son la app.** Son parches de texto sobre `valle3d/fuente` y se probaron dentro de una copia de la app, sin tocarla. Todo está en esta carpeta; se toma de la punta de la rama `claude/bocetos-montana-siguiente`.

### Qué se construye, en corto
La montaña de 0 a 10 millones pasa a ser una peña con tres anillos de muralla. El camino entra por cada puerta y arriba está la capital, con la bandera de siempre. El pueblo de abajo se viste con la misma piedra, los mismos techos y las mismas telas. **No se guarda nada, no cambia ninguna cuenta y ningún lugar se muda.**

### En qué pasos, y qué se ve en `main` en cada uno
Van tres PR. La regla: **en `main` nunca hay media montaña vieja y media nueva.** Hasta el tercero, la familia ve el valle de hoy entero, idéntico; el reino solo sale con `/?mundo=reino`.

| PR | Qué lleva | Qué se ve en `main` |
|---|---|---|
| **1. El interruptor y la montaña** | El mecanismo de mundos, la peña, el camino, los campamentos, los faroles, el teleférico, la cueva, los paseos y la maqueta | Nada nuevo. Con `?mundo=reino`, la montaña del reino sobre el pueblo de hoy |
| **2. El pueblo vestido** | Las casas, la iglesia, la escuela, el tren, el faro, la laguna, la ropa y los que faltan (abajo) | Nada nuevo. Con `?mundo=reino`, el reino completo |
| **3. El día del cambio** | Todas las fotos otra vez, el respaldo sin 3D, los textos, «Qué hay de nuevo», y se borra lo de antes | **Todo cambia el mismo día** |

El 1 y el 2 no necesitan al dueño. Antes del 3 se le enseña en su monitor y en su iPhone con `?mundo=reino`: ahí se mide la fluidez y dice si entra.

**El interruptor** (`tresd.js` y `compilar.mjs`): mientras dure, `--app` genera dos archivos, `valle-3d.js` (el de hoy) y `valle-3d-reino.js`. El segundo solo se pide con `?mundo=reino`, así que nadie más baja un byte. En el PR 3 el reino pasa a ser `valle-3d.js` y el otro se borra. Es el mismo mecanismo que hará falta para los mapas que siguen (apartado 9, lote B, punto 4).

### De qué archivo a cuál
`node a-fuente.mjs m-reino-b <carpeta>` escribe los 20 archivos de `valle3d/fuente` ya cambiados. **No se copian tal cual**: `camino.js` sale con todo pegado al final (451 KB, por las mallas horneadas). Se reparten así:

| Del boceto | A `valle3d/fuente/` | Qué es |
|---|---|---|
| `montes/reino.js` | `reino/forma.js` | La peña, la ruta, los rellanos, el río y `ocultos` |
| `montes/cuaja.js` | `reino/cuaja.js` | Convierte la forma en malla, y su material (peñasco, sillares, nieve, musgo) |
| `montes/caminos.js`, `camino-comun.js` | `reino/sendero.js` | El camino de losas que se enciende |
| `montes/reino-piezas.js` (59 KB) | `reino/murallas.js`, `reino/puertas.js`, `reino/capital.js`, `reino/libros.js`, `reino/gente.js`, `reino/agua.js` | Una función por pieza: ya vienen separadas por dentro |
| `montes/reino-valle.js` | `reino/pueblo.js` | Casas, tejados, torreones, pendones |
| `montes/reino-ropa.js` | dentro de `osos.js` | Los tres osos nuevos y los gorros |
| `cuece.mjs` | `valle3d/cuece.mjs` | Hornea las mallas. `compilar.mjs --app` avisa si no corresponden a su fuente, y el CI lo comprueba |

Los demás cambios son de unas líneas, y cada uno está en `montanas.mjs`, en `V['m-reino']` y `V['m-reino-b']`: `terreno`, `faroles`, `suelo`, `vegetacion`, `teleferico`, `lejania`, `vida`, `gestos`, `letreros`, `materiales`, `montar`, `escuela`, `tren`, `anden`, `lugares`, `laguna` y `playa`.

**Se borra en el PR 3**: `talla.js` y `espalda.js` (el reino trae su propia espalda), la cabaña y la torre de `camino.js`, y las casas de teja de `pueblo.js`. Antes, mirar quién las usa: la cabaña sale también en `piezas-sellos.js`, `cuartos.js`, `bosque.js` y `cumbres.js`.

### Qué se pide al abrir y qué aparte
| | Hoy | El reino |
|---|---|---|
| `valle-3d.js`, comprimido | 671 KB | **701 KB** (+30) |
| `reino.bin`, las mallas horneadas | – | **151 KB**; el teléfono solo necesita 122 |
| Total en el boceto, con todo en un archivo | 671 KB | 866 KB |

- `reino.bin` se pide **a la vez** que `valle-3d.js`, no después: sin la peña no hay montaña. Un `preload` junto al de siempre y un `fetch` dentro de `montar`, con su `?v=`. La CSP ya lo deja (`connect-src 'self'`). Tres cosas en `server.py`: que pase por la misma compresión que los módulos (`_GZ_CACHE`; sin ella baja 243 KB en vez de 151), que lo pueda pedir una visita (263), y que **no** entre en `RECURSO_PUBLICO`, porque la portada de entrada no lo usa.
- Lleva tres mallas: la peña (74 KB), los cinco vecinos que solo viven ahí (48) y los demás (29, solo en pantalla grande).
- **Si `reino.bin` no llega**, se queda la foto de espera. Nunca un valle sin montaña.
- Los osos de cerca no van horneados: usan los moldes de la plaza y se arman la primera vez que la cámara se acerca.

### Lo que cuesta, contra el valle de hoy
Medido dentro de una copia de la app (`corre.mjs`), un día corriente, el 25 de diciembre por la tarde: ya con las fiestas y las gárgolas dentro. Son conteos: aquí no hay tarjeta gráfica.

| | 1920 × 1080 | 390 × 844 | 844 × 390 |
|---|---|---|---|
| Llamadas con sombras: hoy → reino | 238 → **228** | 228 → **217** | 267 → **255** |
| Triángulos con sombras | 2.17 → 2.30 M | 1.83 → 1.91 M | 1.97 → 2.01 M |
| Memoria de las formas | 43 → 56 MB | 40 → 50 MB | 40 → 49 MB |
| Tiempo de armado, sin tarjeta gráfica | 2.1 → 2.7 s | 1.6 → 2.3 s | 1.7 → 2.6 s |

Con el pueblo lleno y lluvia: 252 llamadas, y hoy 262. Al cerrar el valle se suelta todo: 0 geometrías y 0 texturas.

**La versión ligera** (la que ya elige la app en teléfonos): a 390, dibuja 1.89 M triángulos en vez de los 2.05 de la completa, y sus formas ocupan 47 MB en vez de 53. Las llamadas no bajan (218 y 199). Quita tres vecinos lejanos, uno de cada cuatro pinos, uno de cada tres libros y las matas del borde. Lado a lado casi no se distingue (`r-b-ligera.webp`). **No quita** los campamentos, los cinco vecinos propios, el camino ni la bandera.

### La regla de las puertas (aprobada, con tres condiciones)
En dos tramos, de 22 y 10 metros, una puerta tapa a «Tú». Esos metros no cuentan para el saldo (`reino/forma.js: ocultos`, `terreno.js: enCamino`): los cruza andando y ningún saldo lo deja ahí.
1. La altura crece siempre con el saldo, sin escalones ni marcha atrás.
2. «Tú» cruza la puerta andando; no aparece del otro lado. Hoy ya es así, porque camina por metros (`montar.js`, el paso hacia `meta`). No se cambia por altitud.
3. Es solo dónde se dibuja. Ninguna cifra, parada ni etapa cambia: `lib.js` y `ritmo.py` no se tocan.

**Su prueba**: con mil altitudes de 0 a 1, los metros nunca bajan, ninguna cae en `ocultos`, los campamentos dan 1/3, 2/3 y 1, y una caminata de punta a punta pasa por dentro de los dos tramos.

### La ficha de los campamentos
La cifra, la altura y la bandera son las de siempre. **Cambia lo que hay ahí, y nada se enciende por comprar: sale de la altura de «Tú»** (`uTu`).

| | 100k · La puerta | 1M · El arco del árbol | 10M · La corona |
|---|---|---|---|
| Dónde | Al pie, frente a la puerta grande | Sobre el baluarte redondo de la izquierda | En lo más alto, junto a la capital |
| Qué es | La casa de guardia, amarilla, con su bandera y dos braseros | Un arco abierto de más de dos osos de ancho, con un árbol encima que lo abraza | Una terraza con sus puntas doradas y la bandera, 3 m por encima de todo |
| Quién lo cuida | Quien guarda la puerta, con su farol | Nadie fijo; la pareja vive al lado. **Falta decidir quién** | Quien ordena los libros, con el telescopio |
| Antes de llegar | Rastrillo abajo, braseros apagados | El árbol, verde | Ventanas y vitral apagados |
| Al llegar | El rastrillo sube y se encienden los braseros | El árbol florece | Se enciende la capital, y el vitral es lo más luminoso de la noche |
| El gesto de «Tú» | Saluda a quien guarda | Mira hacia arriba, al árbol | El de siempre en la cumbre |

Los gestos de «Tú» están propuestos, no modelados. Los tres amigos van en el balcón de la torre de los libros.

**Las cifras** (`montar.js: ANCLAS`): la del millón va en el muro, debajo de «Tú», y la de la cima deja libre el asta. Miradas a 390 y a 320 con «1,000 BTC» y «10,000 BTC».

### La ficha de las paradas
La orilla (516) **no cambia de nombres, de orden ni de sitio**: lo ya caminado es de la familia. Solo cambia la piel de lo que es obra de alguien.

| Lugar ya hecho | Qué necesita |
|---|---|
| Mirador del faro | La baranda y los techos, en piedra y añil. El faro ya está vestido |
| Molino del río | Piedra abajo, vigas a la vista y techo de pizarra |
| El embarcadero | El toldo y la vela, añil y crema |
| El arco de las campanas (4M) | Es el que más cambia: sillares, pendones y la misma campana |
| La gran escalinata (4.5M) | Los braseros del reino y el canto claro |
| La isla de las garzas, El vado, Las ninfas | **Nada**: son naturaleza |

Los prados con letrero toman el mojón del reino. Las regiones que faltan se hacen ya vestidas, en sus lotes.

### Quién es quién, y de qué viste
Todos siguen blancos, con los mismos gestos, los mismos sitios y las mismas escenas. **Un solo gorro cada quien, sin capas ni emblemas.** El único símbolo es la bandera.

| Quién | Oficio | Ropa |
|---|---|---|
| Panadera | Pan | Mandil añil, gorro blanco con cinta añil y cuello dorado |
| Abuela | Junto a la ceiba | Lila y añil, con su chal |
| Maestra | Escuela | Vino y dorado, con cinta crema |
| Globero | Globos | Casaca añil con filo dorado y bonete vino, en vez del sombrero de paja |
| Músico | Música de la plaza | Sobrevesta vino y añil, cuello de puntas con cascabeles y bonete con pluma |
| Cartero | Mensajes | Sobrevesta añil y crema, y gorro de pico con pluma |
| Pescador | Muelle | Añil, con sombrero café de cinta vino |
| Osezna y osezno | Escuela y plaza | Lila con moño dorado; añil y vino |
| **Quien guarda la puerta** (nuevo) | La puerta del reino | Sobrevesta, casco de ala y una vara con farol |
| **Quien hierra** (nueva) | La fragua y el rastrillo | Mandil de cuero, pañuelo vino y martillo |
| **Quien ordena los libros** (nueva) | La torre de los libros y el telescopio | Vestido lila, lentes, bonete y una pila de libros |
| La pareja, la maestra de visita y el sombrerero | Viven o pasean arriba | Los de siempre; su traje va con el del pueblo en el PR 2 |
| «Tú», el guía, el de la camisita y el chiquitín | – | **No cambian** |

### Lo que falta vestir (PR 2)
Los bocetos cubren el pueblo de siempre. Esto sigue con la piel de hoy:
1. **El pueblo que crece** (lote 18, `barrio.js`). Las casas ya toman el techo de pizarra, pero no las paredes. Faltan la heladería, la floristería, la relojería, la clínica, el cuartel, la carpintería, la radio, las casas de color, las seis obras (palomar, horno, pozo, juegos, pérgola y caballitos) y el árbol de los años.
2. **Sus vecinos**: costurera, heladera, florista, mamá y bebé, relojero, doctora, carpintero, locutor, gemelos y bombera. Cada uno, con su oficio dicho al modo del reino.
3. **Las cosas de las fiestas** (`enseres*.js`, `navidad.js`, circo, cine, desfile, farolitos). Las seis fiestas grandes, la lluvia y el juego de piezas ya están diseñados y medidos en el punto 14. Las tradiciones se celebran igual; cambian toldos, mesas y banderines. **Los trajes típicos y los de cada fiesta se quedan como están.**
4. Los lugares de la orilla de la tabla de arriba.

**Antes de seguir, una decisión del dueño**: si el pueblo de teja salvadoreña que hoy ve la familia se guarda para otro mapa. Yo lo guardaría, porque es suyo: basta con dejarlo en su carpeta en vez de borrarlo.

### Lo que hoy enseña la montaña o el pueblo de antes, y hay que rehacer (PR 3)
| Qué | Cuánto | Con qué |
|---|---|---|
| **Fotos del valle** (`foto-*.webp` y otras) | **345 tomas**, todas: con el pueblo vestido ya no basta con las que enseñan la montaña. Solo la orilla son 17 que salen en varias horas | `postales.mjs` y `fotos.py`, con sus listas. Es tiempo de máquina, pero **se miran una por una** |
| **Retratos con un vecino** | 122: `ropas` (81), `cartero` y `correo` (18), `stickers` (9), `cuartos` (5), `galeria-objetos` (4), `caja` (2), y uno en `bodega`, `ositos` y `sellos` | `retratos.mjs` |
| Sellos y medallas | Los que enseñan la cabaña, la torre o la cumbre (`piezas-sellos.js`) | `medallas.mjs`, `fotos-sellos.py` |
| Láminas que se mueven | Las 11 de `vivas.json` | `vivas.mjs`, después de sus fotos |
| Postales y «Tu historia» | Las láminas de campamento, torre y cumbre (`lugares.mjs`, `libro.json`) y **su texto** en `libro-abierto.js` | A mano |
| Calendario para imprimir y Galería | `meses`, `galeria`, `firmas` | `postales.mjs` |
| Pantalla de arranque e iconos | 12 imágenes del iPhone (`arranque.json`) y la montaña del icono, si se quiere | Decide el dueño: el icono puede quedarse |
| La casa por dentro | Lo que se ve por la ventana es el valle vivo: cambia solo. Falta la foto de respaldo | `sala.json` |
| La montaña que se ve desde la cumbre (554) | Es otra montaña y se queda, pero la mirada sale de la corona | `siguiente.js`, mirarla |
| Tele, película, Modo ambiental, visitas | Usan el valle vivo: cambian solos. Se revisan el saldo en la tele (8 px de aire), `pelicula.js: GIRO` y los rótulos | `tele_3d`, `pelicula_3d` |
| La maqueta | La espalda es otra: los doce lados ya se miraron en el boceto. Falta con la caja y la mesa | `giros.mjs --maqueta` |
| Los escondites del gato | «En la puerta de la cabaña» y «En la estación del teleférico»: cambian de sitio y el primero, de nombre | `gato.js`, `escondite.js` |

**Los textos** que nombran la cabaña o la torre del vigía: `gato.js`, `libro-abierto.js`, `recuerdos.js`, `casa-dentro.js` y el banco de textos del pueblo. Se buscan con `grep -riE "cabaña|vig[ií]a|torre"`.

### El respaldo sin 3D: la decisión que falta
**Lo comprobé: con «Esenciales» y con «Ninguno» la app no enseña el valle en 3D, sino el dibujo de siempre.** Lo mismo pasa sin tarjeta gráfica, con ahorro de datos y en las pruebas del CI. Si no se hace nada, esas personas seguirían viendo la montaña vieja mientras las tarjetas enseñan el reino.

**Propongo una foto fija del reino**, y no volver a dibujarlo:
- Las 16 fotos de espera ya existen por hora, por forma de pantalla y por estación (`foto-espera-*.webp`, de 90 a 165 KB; se baja una). Hoy se quitan cuando llega el valle; aquí se quedan.
- Encima, en HTML: «Tú», que ya es un retrato, y las cifras de los campamentos, con una tabla de unos 40 puntos del camino por forma de pantalla. La escribe la misma herramienta que saca la foto.
- El dibujo SVG se queda en el código, sin cambios, solo para las pruebas y `?motor=svg`. Rehacerlo con la forma del reino sería casi otro lote, para algo que la regla del proyecto ya no quiere («nada nuevo se dibuja en SVG»).

Lo que se pierde en esos aparatos: el camino encendido hasta «Tú» y los adornos de cada fiesta. Con dos fotos (camino apagado y encendido) y un recorte se recupera lo primero.

### Las reglas de `CLAUDE.md`
**Cambian, por pedido del dueño (25 dic 2026):**
- «La forma de la montaña no cambia» y «la cumbre no se reabre»: valen para el dibujo SVG. En 3D, la forma es la de `reino/forma.js`, y es la que no se toca desde ahora.
- «Nada sobresale contra el cielo»: en el reino sobresalen la bandera, las torres y los libros. Nada más.
- «Un solo símbolo por campamento»: sigue. La cabaña y la torre verde dejan de ser los campamentos.
- «El paisaje no se convierte en imágenes»: con la excepción del respaldo sin 3D, si se aprueba.

**Siguen igual**: la bandera de la meta, los campamentos en potencias de 10 y su altura, los 76 faroles (uno por semana), todos los osos blancos y con un solo gorro, nada en SVG, nada de `Math.random` ni datos guardados, el tope de 320 llamadas, el movimiento que respeta los tres niveles, el saldo libre en la tele, el sonido apagado y las tradiciones.

### Cómo se sabe que quedó
- Las pruebas de hoy en verde con `?mundo=reino` y sin él hasta el PR 3: `valle_3d`, `subida_3d`, `la_maqueta`, `lugares_nuevos`, `los_paseos`, `pelicula_3d`, `tele_3d`, `el_gato`, `arranque_3d`, `un_dibujo`, `el_pueblo_crece` y el banco. Las que más saben de la montaña vieja son `lugares_nuevos` y `valle_3d`.
- **Tres nuevas**: la regla de las puertas (arriba); «Tú», con la cara entera desde las dos cámaras en todos los metros que cuentan, y el cuerpo entero en los tres campamentos (`medir-tu.mjs` ya lo hace); y el aire a los lados del camino, el globo y las cabinas (`roza.mjs`).
- Las 92 escenas de la plaza, vistas con la ropa nueva: es donde un gorro o una sobrevesta puede chocar con lo que se lleva en la mano.
- Lighthouse del teléfono no baja, y la foto de espera es la del reino desde el primer pintado.

**Sin comprobar, y no se puede aquí**: los cuadros por segundo, el iPhone, la tele y verlo en movimiento más de unos segundos. El tiempo de armado está medido sin tarjeta gráfica: sirve para comparar, no para prometer.

### Los siete detalles de pulido: hechos
Los señaló el lote 7 y ya están en `montes/`, vistos en imagen: la luz de las banderas de noche (la de la cumbre, siempre, con su brasero; las de los campamentos, al llegar), las puntas doradas (cinco, bajas y abiertas a la derecha), la peña que asomaba en el muro, el cinturón y el casco de quien guarda la puerta, el musgo con borde, las piedras del pie sin pasto encima y el torreón bajo, 2.4 m más abajo.

### Los paseos y las vistas: mirados uno por uno
Con el reino puesto, la cumbre, «Tú», la cueva, el teleférico y el globo se ven bien sin tocar su código. **Tres arreglos** que el lote tiene que llevar:
- **«Sentarse con los tres»** (`en-rueda.js`): los brincos con que le hacen sitio a quien sube van en metros del valle de hoy y los dejaban en el aire. Ahora salen de `rellanos.osos`.
- **Los mojones** de la entrada del camino estaban a menos de un metro de donde despega el globo. Van a los lados del camino, en (−11.5, 93.9) y (−7.6, 97.4).
- **Los vecinos de la montaña** faltaban un cuadro la primera vez que la cámara se acercaba: se arman a medio dibujo y hay que ponerlos en su sitio ahí mismo (`updateMatrixWorld`).

Se repiten con `ve` y `lleva` en una toma de `bocetos.mjs`. Falta mirar la vista del letrero, que en el estudio no tiene letreros, y el paseo del gato, que no sale de la plaza.

## 12. La crítica de los demás mapas, con la vara del reino
25 dic 2026. Es mi opinión para decidir; **no se toca ninguno hasta que el lote 7 diga cuál.**

**Ninguno es todavía un mundo completo.** Las ideas de montaña están; lo que las rodea se repite:
- Hay **cuatro vestidos de pueblo para once montañas**. Pinares y ceiba comparten casas; también volcán y río, tortuga y acantilado, y ola e islas.
- **Los campamentos son los mismos tres** en todas: la cabaña roja, la torre verde y la caseta. En el reino se vio que son lo que más hace que una montaña parezca otra.
- **La loma de abajo es la misma**: el mismo prado y la misma vuelta del camino hasta los 100k. Es casi la mitad del cuadro.
- **Arriba no vive nadie** y, de noche, casi todas se apagan.

| | ¿Se lee sin texto? | Subida y cara de «Tú» | Triángulos (hoy, 3.8 M; el reino, 3.9) | ¿Se distingue? | |
|---|---|---|---|---|---|
| **Las islas** | Sí, al instante | Bien: 98 % | 4.4 M | Silueta, la más distinta; el color es el de la ola | **Se rehace, y va primero** |
| **El volcán** | A medias: las pozas sí, las dos torres negras no | 88 %, por el túnel; la regla de las puertas ya lo resuelve | 4.2 M | Sí | **Se rehace** |
| **La ceiba** | Sí | Se ve entera, pero sube en línea recta sobre las hojas | 4.8 M | Sí, de día y de noche | **Se rehace** |
| **La ola** | Sí: el mejor contorno | Bien; el lomo está vacío | 4.2 M | Sí; el color se cruza con las islas | **Se rehace** |
| **Los pinares** | Sí | Bien, y con puentes | 4.6 M | De día sí; de noche se apaga | **Se queda la montaña**; falta quien la habite |
| **La tortuga** | Sí | Bien, pero la cara de ella le gana | 4.8 M | Por la cabeza; el caparazón parece un cerro | **Se rehace** |
| **El corazón de luz** | A medias: de día parece una vitrina | Los puentes cruzan por delante | 4.4 M | De noche sí; de día es una montaña nevada más | **Se rehace** como geoda |
| **El acantilado** | Sí | Bien | 5.0 M, la más pesada | El contorno sí; es el tercer mapa de mar | **En reserva** |
| **El oso** | Sí | Compite con otra cara de oso | 4.4 M | Se parece a la tortuga: otro gigante dormido | **Se guarda para el final** |
| **El río que sube** | No: se ven piedras apiladas | Bien | 4.7 M | No: colores del volcán | **Se descarta**; su río pasa a las islas |
| **El cuerno** | No dice nada | Bien | 4.3 M | No: es la de hoy vista al espejo | **Se descarta** |

También se descartan **la montaña del pueblo** (ya es el reino), y **la costa y la nevada** de la primera ronda (las superan el acantilado y la ola). **Las de receta** no llegan a esta vara: sirven de cerros del fondo, no de mapa.

### Qué lo haría un mundo, en el orden que propongo
Hacen falta diez mapas de diez millones para llegar a un bitcoin. El orden alterna color y material, para que ninguno se parezca al anterior.

**Desde el 26 de diciembre, por delante de las islas va el mundo remendado** (apartado 18), y después de él el día de los tres hermanos (17). Lo demás sigue en el orden de abajo.

1. **El reino.** En obra.
2. **Las islas del cielo.** Dejan de ser hielo: prado y flores arriba, y debajo cristales azules que de noche alumbran. **El río del valle sube hasta ellas** y vuelve a caer en cascada; esa es la mejor idea que tenía «El río que sube». El pueblo es de velas, cometas y molinitos, y cada campamento es una isla con su gente. Es lo más lejos que se puede ir del reino: aquel es piedra maciza y este es aire. También es la que mejor queda en el teléfono.
3. **El volcán y el pueblo de teja.** Aquí vuelve el pueblo que se guarda. Es tierra de café: terrazas de cafetal, un beneficio con sus patios, portales, y baños en las pozas turquesa. Es **el más barato**, porque la mitad ya existe, y el más de la familia. Le faltan una silueta que no parezca dos torres, y menos roca pelona.
4. **La ceiba.** El pueblo se sube al árbol: casas en las ramas, puentes de cuerda, un taller en el tronco hueco. El camino da la vuelta al tronco en vez de cruzar las hojas.
5. **La ola.** Un puerto que se heló en plena tormenta: las casas son cascos de barco volteados y la cumbre ya es un barco. La ola se queda como está; se llena el lomo.
6. **Los pinares.** Aldea colgada de las torres de piedra, de madera oscura y tejados curvos, entre mar de nubes. De noche, una lámpara en cada puente.
7. **La tortuga.** Que se note que está viva: placas de colores de coral, casas y huertos entre placa y placa, y la cabeza más baja y más lejos de «Tú».
8. **La geoda.** El corazón de luz al revés: una montaña partida por la mitad y, adentro, una ciudad entre cristales violeta que se llena de luz hasta donde va «Tú».
9. **El acantilado**, si para entonces no hay una idea mejor. Lo suyo son los caracoles que se encienden.
10. **El oso**, el mapa del bitcoin entero: el gigante que siempre estuvo dormido. Con el pueblo en su regazo y sin competirle la cara a nadie.

**Empezaría por las islas.** Primero, solo la composición: portada de día, de noche y en teléfono. Lo que hay que vigilar es que el camino entre isla e isla se crea, que «Tú» no se vea volando, y que tres o cuatro cuerpos sueltos no pesen más que uno: van horneados, como la peña del reino.

**Lo que ya no hay que volver a resolver**, porque salió con el reino: el interruptor de mundos, las mallas horneadas, la regla de las puertas, los vecinos de la montaña, los campamentos propios y las medidas. Cada mapa sigue siendo un trabajo grande por su pueblo, su ropa y sus fotos: calculo dos PR en vez de tres.

## 13. Las islas del cielo
**Decidido por el dueño el 25 de diciembre de 2026: «Seguir con la A».** La B se guarda sin borrarla (`m-cielo-b`, `montes/cielo-b.js` y `montes/cielo-piezas.js`).

### Cerradas el 25 de diciembre de 2026: lo que le falta a su lote
La montaña, el pueblo, la ropa, las seis fiestas, la lluvia y la orilla están aprobados como boceto (`fbbc3dca`). Se construye con `m-puerto`. **No se abre su lote hasta que el dueño lo diga.** Entonces falta:
- **Pasar las piezas a `valle3d/fuente`**, con el interruptor de mundos del reino. Aquí son parches de texto sobre la fuente de un `main` anterior: lo que vale es la pieza, no el parche.
- **La canasta por dentro**, para el paseo en globo (`en-cabina.js`, `ultimo-viaje.js`).
- **Un vecino que reciba el regalo** que baja del barco en Navidad.
- **Las casas de quienes llegan con las etapas**, y las obras de cada seis paradas, con la piel del puerto.
- **Las seis paradas propias y los dos hitos** (abajo, en «La orilla en las islas»), con **su propia lista de lugares, contada desde el turno en que se llega a este mapa**.
- **Las fotos**: postales, retratos y lugares de este mapa, y las etapas, el álbum y las tarjetas que enseñan la montaña.
- **El dibujo de respaldo**, según se decida para el reino.
- **Los osos de la orilla bajo la lluvia**: hoy tampoco se cubren.
- **Probar**: la fluidez con tarjeta gráfica, un iPhone, la tele, «Esenciales» y «Ninguno», y la maqueta por los doce lados.

### La mitad de abajo: el puerto del cielo
Se construye con `m-puerto`, que es `m-cielo-a` más `montes/cielo-a-puerto.js` (el pueblo) y `montes/cielo-a-ropa.js` (la ropa). Fotos: `pagina/img/puerto*.webp`. La planta es la de hoy: las mismas casas, puertas, colores y vecinos.

**La idea**: el pueblo se hizo con lo que sobró de los barcos. Los techos son cascos volteados o lonas de vela; la plaza, una cubierta de tablas; la piedra del viaducto, la misma roca de las islas. Arriba navega la montaña; abajo está el puerto de donde salen los barcos.

| Lo de hoy | En el puerto |
|---|---|
| Techos de teja | Siete cascos de tablas, con proa, timón y su franja clara, y seis lonas a rayas. Dos casas vecinas nunca llevan lo mismo |
| Ventanas y chimeneas | Ojos de buey de latón y mangas de aire. De noche se encienden también los de la fila de atrás, y cada puerta de esa fila lleva su farol |
| Iglesia y kiosco | La cúpula es de gajos, como un globo; la nave, un casco. El kiosco lleva medio globo inflado encima |
| Plaza de adoquín y faroles de hierro | Cubierta de tablas y faroles de barco. En el borde, siete norays unidos por un cabo que cuelga; donde se echa el perro queda el paso abierto. Al otro lado de la maceta, dos cajas y un barril; junto al último noray, un rollo de cuerda. **Una caja de metro y medio tapa los pies de quien esté hasta siete metros detrás**: por eso van donde nadie se para |
| Estación | Toldo a rayas. Junto a la grada, una torre de amarre y **el barco del puerto**, que cuelga de un globo largo. Quien llega en tren sube ahí |
| Detrás de las casas | Dos palos con cofa y gallardete, uno con la manga de viento, y un bote que flota amarrado a uno de ellos |
| La loma del río | Dos velas puestas a secar |
| Escuela, casa del faro y vagones | Casco volteado en las dos casas; los vagones, en coral, turquesa y amarillo, los colores de las velas |

**El barco** queda por encima de la baranda y **el tren pasa por debajo**. Se mece despacio, y la pasarela sube y baja con él: un extremo está quieto en la torre y el otro va suelto sobre la cubierta. De noche lleva un farol a popa y otro a proa, y el globo se alumbra apenas desde abajo. `puerto-tira.webp` son ocho cuadros, uno cada 0,25 s.

**El viento va hacia la derecha** en todo el mapa: banderas, gallardetes, manga, bufandas y las dos cometas con su cola.

**La ropa** (`puerto-ropa.webp`, los trece por seis lados). Son los mismos vecinos, vestidos para el aire: lona, lana, cuero y borrega, en coral, turquesa, amarillo y azul. Un solo sombrero por oso, nadie lleva capa, y **ninguna borla es blanca**: entre las orejas parecía una tercera.

| Quién | Qué lleva |
|---|---|
| Panadera | Su gorro de cocina con cinta turquesa, camisa coral y pañuelo |
| Abuela | Chaleco acolchado coral, falda turquesa y bufanda amarilla; el moño, como siempre |
| Maestra | Vestido turquesa, bufanda al aire y su flor |
| El de los globos | Gorra de capitán, chaleco con borrega y bufanda |
| Músico | Camiseta a rayas y gorra de mar |
| Cartero | Gorro de aviador con antiparras y chaqueta con borrega |
| Osezna y osezno | Gorro de lana con orejeras; overol, antiparras en la frente y bufanda |
| Pescador | Su sombrero de paja, con cinta coral, y rayas turquesa |
| Los de la montaña | Cuatro nuevos: quien calafatea (100k), quien vigía con su catalejo (1M), quien cose las velas y quien recibe en el puente. El quinto es el osezno de la plaza |

Los tres de la cumbre y «Tú» no se tocaron.

**El peso**: 233 y 237 llamadas a 1920 (hoy, 238 y 242); 205 y 212 en el teléfono (211 y 218). Triángulos, 3722 mil a 1920 (3768) y 3274 mil en el teléfono (3316). Baja 112 KB más que hoy.

**La tarjeta del saldo**, medida dentro de la app a las 10: el globo del barco le deja 102 px a 1920 × 1080, 36 a 1920 × 940 y 38 a 1440 × 900. **En ventanas más bajas lo tapa** (visto a 1440 × 780, 1536 × 730 y 1366 × 768): la tarjeta llega entonces hasta el viaducto, y hoy ya tapa ahí el faro.

**El gato y los pájaros** (`puerto-gato.webp`; se mide con `node posa.mjs hoy m-puerto`). Los techos son de 0,3 a 1,4 m más altos que los de teja, y todo lo que se posaba en ellos quedaba hundido.

| Quién | Dónde, aquí | Archivo |
|---|---|---|
| Zanates, pericos y tecolote | En la quilla de la panadería y en el palo de la lona de al lado, a la derecha de la manga de aire. Suben y bajan por encima del casco, no a través | `rutas.js`: `CUMBRERA`, los `techo` y sus vuelos |
| El gato, en los dos tejados | Sentado en la quilla | `app/static/gato.js` y los brincos de `escondite.js` |
| «En la puerta de la cabaña» | Junto a la puerta de la casa de las amarras, en la primera isla. **Cambia de nombre** | igual |
| «En la estación del teleférico» | En el andén de los globos, en el islote. **Cambia de nombre** | igual |

Los otros once escondites no se mueven. **Caminando** (`puerto-gato-tira.webp`): se para en la quilla, da la vuelta, baja la espalda del casco en dos brincos y vuelve por el mismo lado. En la montaña se va por detrás de la casa y de los tres amigos. **El andén de los globos no tiene techo**: el de hoy sí, y por eso el gato se quedaba ahí aunque lloviera; aquí se va, como de los tejados (`ESCONDITES.estacion`, sin `techo`).

**Quien viaja en las canastas** va de pie, asomado y con las dos patitas en el borde, a un lado. El cabo guía corre **por debajo** de la canasta, con su roldana, y termina en una argolla en la orilla de cada andén: por arriba le cruzaba la cara a quien viaja. En lo más bajo queda a 2.4 m del suelo. Los tres del globo rojo, dos adelante y uno atrás saludando (`cielo-a-barquilla.js: posado, pasajeros`). Los gallardetes del amarre apuntan con el viento. Las cuerdas del globo van a los lados y atrás, nunca al centro: en la canasta de tres, una le cruzaba la cara a quien va atrás.

**El globo de los paseos** pasaba a un metro del globo del barco. Se le corrieron dos puntos de la vuelta larga hacia el pueblo (`globo.js: LARGA`) y ahora le quedan más de seis. La vuelta corta no se acerca.

**Ya pasa hoy en la app, no es del boceto**: en el teléfono, junto a la fuente, la abuela y los dos oseznos quedan en columna y se tapan, y el músico tiene un farol delante. Los sitios son los de la app. Lo corrige el lote 20 para los dos valles; al construir el puerto se traen esos sitios.

**Para el lote que lo construya**: el paseo en globo necesita **su propia canasta por dentro**. Hoy, quien se sube ve la cabina del teleférico (`en-cabina.js` y `ultimo-viaje.js`).

**Lo que falta**: las casas de los vecinos que llegan con las etapas.

**Sin comprobar**: la fluidez con tarjeta gráfica, un iPhone y la tele.

### Las seis fiestas en las islas
Se hacen con `montes/cielo-a-fiestas.js`, que cuelga sus cosas de lo que ya hay (velas, cabos, barandas, borda, casas, camino, barco y muelle). Tomas: `tomas/islas-fiestas.json`. Fotos: `pagina/img/islas-fiesta-<cuál>.webp`; con `-tel`, el teléfono; con `-tira`, ocho cuadros de principio a fin.

**La idea**: la isla es un barco, y **en cada fiesta cambia de velas**. Es lo más grande del mapa y se ve igual en el teléfono. Los colores se pintan encima de las mismas mallas: no suma dibujos.

| Fiesta | Velas | Islas y camino | Qué hace el barco del puerto | Qué se ve en el teléfono, donde el barco no sale |
|---|---|---|---|---|
| **Navidad y Fin de Año** (noche) | Verde y crema; foque rojo. **El 31, con cada campanada una franja pasa a dorado y blanco**: a la última, el barco entero estrena velas, y así amanece el 1 de enero | Luces en los cabos y las barandas, una estrella en la punta del bauprés, faroles de estrella en el camino, coronas en las casas, paños rojos y verdes en la borda | Lleva una red de luces y la cubierta llena de regalos. **Cada 40 s baja uno en su canasta**, detrás de los techos, y la sube vacía | Velas, luces y la estrella |
| **Semana Santa** (día) | Moradas y crema | Jueves y Viernes, alfombra de aserrín desde la plaza hasta el muelle, palmas y lazos. **El molino se para y las cometas bajan.** El Domingo de Pascua, todo blanco con flores | **Se queda casi quieto**, con un manto morado en la borda | Velas y la alfombra entera |
| **Agosto** (día) | De todos los colores | Banderas de señales de proa a popa, papel picado y rehiletes que giran | Se engalana, con su cinta en lo alto. **El bote de al lado da paseos**: sube cuatro metros y baja, cada 44 s | Velas, y **el bote subiendo** |
| **14 de septiembre** (noche) | Azul y blanco | Farolitos de papel en barandas y camino, y otros que flotan en la laguna | Su globo **se enciende por dentro**, como el farolito más grande | Velas, camino y los de la laguna |
| **Difuntos** (noche) | Moradas y naranja | Guirnaldas y coronas de cempasúchil, ayotes en el camino, velas en el muelle | Va cargado de flores y **enciende sus velas una por una**, de popa a proa, cada 48 s | Velas, ayotes y candelas |
| **La meta** (noche) | Naranja, oro y crema | Luces de oro, faroles dorados con cintas por el camino y los cohetes de siempre. Nada naranja en palos: se confundía con las banderas de los campamentos | Cinta larga y luces; **el bote sube** | Velas, el bote y los farolitos subiendo entre él y la primera isla |

**Dentro de la app** se miraron Nochebuena, a 1920 y en el teléfono (`islas-fiesta-app*.webp`), y agosto a 1920: el saldo y las tarjetas quedan libres. Las otras cuatro, solo en foto.

**Las banderas de los campamentos** quedan todas contra el cielo, nunca sobre una vela. La cuerda de adornos del molino a la popa pasa por detrás de quien vigila.

**Lo que se corrigió al mirarlo**: la cinta del globo flotaba sin asta; la cuerda de popa cruzaba la bandera de 1M y el gorro de quien vigila; los farolitos de la meta pasaban sobre la bandera de la primera isla y sobre el bote.

**El globo de los paseos no lo roza**: con el bote arriba, a la tela le quedan 4.1 m y a la canasta 6.1 (`node roza.mjs m-puerto`, que ya cuenta el bote a media subida y arriba). Los farolitos de la meta pasan a más de 16 metros de él.

**El peso**, con las mismas tomas (llamadas, de 320, y miles de triángulos):

| | Hoy | Islas |
|---|---|---|
| Cena de Navidad, a 1920 | 261 · 3876 | 264 · 3868 |
| Las doce, con cohetes, a 1920 | 258 · 3832 | 261 · 3824 |
| Fin de Año, después de las doce, a 1920 | | 266 · 3838 |
| Cena, en el teléfono | 240 · 3583 | 241 · 3562 |
| **Cena, teléfono acostado: la más cargada** | 267 · 3991 | **268 · 3912** |

Las otras cinco, a 1920: de 220 a 246; en el teléfono, de 190 a 223. De lo que baja de más, unos 11 KB son de las fiestas; conviene pedirlas aparte, como en el reino.

**El árbol de Navidad se ve entero**, con sus regalos, en las dos cámaras. Lo tapaba el árbol redondo de la plaza, que se movió al otro lado de la curva, como en el reino; los pericos van con él.

**Quién tapa a quién**: `node caras.mjs m-puerto --todo cena doce silencio baile farolitos calabiuza meta`, un minuto de cada escena desde las dos cámaras. Los vecinos son los de la app con sus sitios del 645, que ya arreglan la cena. Los gorros nuevos no tapan a nadie. Quedan tres casos, los mismos de la app de hoy:

| Fiesta | Cámara | Quién tapa a quién | Cuánto |
|---|---|---|---|
| Farolitos, en fila | 1920 | Uno que pasa por delante a quien vende globos (en las islas, quien hornea; en la app, el cartero) | La cara entera, unos 9 s |
| La meta | 1920 | Quien toca la guitarra al cartero | 64 %, 6 s |
| La meta | Teléfono | Quien toca la guitarra a quien enseña | 69 %, 11 s (en la app, 98 %, 49 s) |

**Pendiente de construcción: el regalo.** Abajo desaparece de la canasta sin que nadie lo tome. Va con **un vecino que lo recibe en la mano**. Desde la portada y el teléfono lo tapan los techos; en la maqueta se vería.

**Sin comprobar**: la fluidez con tarjeta gráfica, un iPhone y la tele.

### La lluvia en las islas
En la app solo llueve de tarde, así que no hay versión de noche. Las piezas viven en `cielo-a-piezas.js` (lonas, imbornales, cometas y ropa) y en `cielo-a-puerto.js` (la lona del andén y las velas a secar). Tomas: `tomas/islas-lluvia.json`. Fotos: `pagina/img/islas-lluvia*.webp`.

**La idea**: en el barco se preparan para el agua como en cualquier barco. Todo lo que cambia se ve también en el teléfono, menos el andén del puerto.

| Dónde | Qué pasa |
|---|---|
| **Las islas** | Bajan las cometas y se recoge la ropa. Sobre cada vecino, y sobre los tres amigos, suben cuatro palos y se corre una **lona de franjas**. En seco no queda nada, ni su sombra: del mapa aprobado solo cambian los cuatro caños de latón |
| **El casco** | Con lluvia de verdad, no con llovizna, **escupe el agua por cuatro imbornales** de latón, y la cascada crece. Los hilos caen en la laguna y en el prado, lejos del camino y de la gente |
| **El puerto** | El barco se queda amarrado, con sus dos fanales encendidos, y se tiende la lona de su andén. Las velas puestas a secar se enrollan |
| **La plaza** | Los paraguas de siempre. Las gotas cuelgan del borde de los techos nuevos, medido: la panadería, la casa amarilla, la librería, el puesto de frutas, el campanario y todo el ruedo del kiosco |

**Cuánto dura**: las lonas tardan cinco segundos en tenderse y otros cinco en guardarse; primero los palos, después la tela. Se vio en ocho cuadros (`islas-lluvia-tira.webp`). Con llovizna (0.4), solo las lonas; con lluvia (0.7) y aguacero (1), también el agua del casco.

**El peso** en una tarde de lluvia (llamadas y miles de triángulos):

| | Hoy | Islas |
|---|---|---|
| A 1920 | 245 · 3558 | 241 · 3548 |
| Teléfono | 217 · 3105 | 212 · 3098 |
| Teléfono acostado | 251 · 3673 | 247 · 3622 |

Con todo (puerto, ropa, fiestas, lluvia y orilla) baja 132 KB más que hoy; 2 son de la lluvia y 4 de la orilla. Dentro de la app se miró a 1920 y a 390 (`islas-lluvia-app*.webp`): las tarjetas quedan libres.

**Lo que se corrigió al mirarlo**: la lona del andén chocaba con el timón del barco; las de la popa y la primera isla quedaban pegadas a sus banderas; la de los tres amigos estaba un metro alta; los hilos de agua eran columnas blancas, y son la mitad de anchos; y las lonas, aun guardadas, hacían sombra y agrisaban las caras de los tres amigos.

**Un detalle de la app de hoy**, visto al medir los aleros: la quinta hilera de gotas (`detalles.js: ALEROS`, `[-20.4, -14.6, 3.2, 98.8]`) cuelga del aire, a la derecha de la librería. El alero de verdad está en z = 93.2 a 94.

**Sin comprobar**: el rato entero dentro de la app, del primer goteo al arcoíris; la fluidez con tarjeta gráfica, un iPhone y la tele.

### La orilla en las islas
Los mismos ocho lugares, con sus nombres, su orden y su sitio: lo ya caminado no se toca. **Segunda vuelta**: el dueño pidió que en cada mapa las paradas sean de ese mapa, y no las de hoy con otro color, así que cinco se armaron de nuevo. El código está en `puerto-orilla.mjs` (los parches), `montes/cielo-a-orilla.js` (las piezas), `montes/cielo-a-lugares.js` (garzas, vado, ninfas y escalinata) y `montes/cielo-a-mirador.js`. Tomas: `tomas/islas-orilla.json`. Fotos: `pagina/img/islas-orilla*.webp`.

| Lugar | Qué es en las islas | Qué se mueve |
|---|---|---|
| **El camino y los faroles** | Tablas entre dos maderos, y faroles de barco. La brasa de lo ya caminado se enciende encima, igual que hoy | |
| **Los letreros** | El techito es un bote boca abajo. Las letras y las tablas son las mismas | |
| **Mirador del faro** | **Un barco varado**: se sube por la popa, y la proa apunta a la isla del faro. El catalejo, la banca y los dos osos siguen donde estaban, en cubierta. De noche, un farol alumbra la vela | |
| **Molino del río** | Un casco por techo, un manguerote de latón por chimenea y palas de lona | La rueda |
| **El embarcadero** | Toldos coral y crema, y en vez del velero, **un bote que cuelga de su globo**, amarrado al muelle. De noche el globo se enciende | El bote se mece |
| **La isla de las garzas** | **La isla flota** a dos metros del agua, amarrada a dos norays, con el amate encima, sus raíces colgando y cristales debajo | La isla sube y baja unos centímetros; una garza pasa por detrás |
| **El vado** | El agua **cae de un islote** con arbolitos de colores, sujeto por dos cabos. Las cinco piedras del paso flotan a un palmo del agua, con un pasamano de cabo; la cascada cae lejos de quien cruza | La cascada |
| **Las ninfas** | Las hojas **crecen en el aire**, como peldaños, y los botones son globitos de gajos. De noche se encienden como farolitos de papel | Se mecen en dos grupos, a destiempo |
| **El arco de las campanas** | De tablas, con dos velas de franjas a los lados. Las campanas y los osos, en su sitio | |
| **La gran escalinata** | La pirámide de siempre, con su escalera al centro y su templete, en **cinco cuerpos de la roca de las islas**, con arbolitos, cristales y dos cascadas que bajan de cuerpo en cuerpo hasta su tina. Arriba, la casa con un casco por techo | Las cascadas |

**Medido con la prueba de la app** (`tests/valle_3d.mjs`, parte `orilla`): los ocho lugares, de pie y a lo ancho, un día corriente y en Navidad. Ninguna cara tapada, los letreros en su sitio y ninguna fuga de memoria. Lo más cargado es la escalinata, a lo ancho y en Navidad: 287 dibujos, contra 264 hoy, de 320.

**Lo que se corrigió al mirarlo.** En la primera vuelta: el globo del bote quedaba escondido tras el toldo de la lancha; la guirnalda le cruzaba el casco; el camino seguía siendo una pista de asfalto; las lucecitas de Navidad colgaban debajo de las copas redondas, así que el arbolito de cada lugar vuelve a ser un pino, y la cifra de la cumbre («faltan…») tapaba la bandera al mirarla desde la orilla. En la segunda: los cristales se ponían amarillos de noche (`brillo` lo entibia todo: ahora llevan una seña para conservar su azul); la garza que vuela se metía detrás de la copa, la pasarela del barco no llegaba al suelo; la escalinata, en terrazas redondas, dejaba de parecer la pirámide, y la osita del vado estaba pegada al chorro.

**Una cosa de la app de hoy**: en el vado, la rana de la izquierda está hundida en su piedra y solo se le ven los ojos (`lago.js`, la que va en `-3.1, 1.5`). Aquí se bajó a la grama.

**Dentro de la app** se miró a 1920, a 390 y a 320. A 320 la cifra de la cumbre se esconde para no pisar el saldo, que es la regla de la app.

**Seis paradas propias, para cuando el dueño abra este mapa.** Una por clase, sin repetir ninguna de las 36 de hoy. Es una propuesta: no hay nada modelado.

| Clase | Lugar | Qué se ve | El gesto |
|---|---|---|---|
| Descanso | **La red entre dos mástiles** | Una red de cabos tendida sobre el agua | Se echa y la red se mece |
| Oficio | **El taller de velas** | Una lona larguísima que sale por la puerta y llega al camino | Dos cosen, uno de cada lado |
| Viaje | **La rampa de los botes** | Un bote en globo que sale rodando sobre troncos y sube | Le sueltan el cabo y saludan |
| Animales | **La cofa de las gaviotas** | Un palo de barco clavado en la orilla, con tres nidos en la cofa | Mira arriba con la mano de visera |
| Cruce | **El puente de barriles** | Tablas sobre barriles que se hunden un poco al pisarlos | Cruza con los brazos abiertos |
| Naturaleza | **El pozo de las nubes** | De un hueco entre las rocas salen nubecitas redondas que suben despacio hacia las islas | Pesca una con la gorra y la suelta |

Como hitos de etapa: **la gran proa** (media proa de barco, de pie, con su escalera por dentro) y **el molino de seis velas**.

**Al construirlo, con cuidado**: `orilla.js` elige el lugar con el resto de dividir el turno entre 36. Si se añade una región al final de esa lista, a quien pasó del turno 36 le cambian de nombre lugares ya caminados. Cada mapa necesita **su propia lista, contada desde el turno en que se llegó a él**.

**Con lluvia** se miraron el mirador, las garzas, el vado y la escalinata: los faroles se encienden y nadie queda tapado. Los osos de la orilla no se abrigan ni se cubren, igual que hoy.

**Sin comprobar**: la fluidez con tarjeta gráfica, un iPhone y la tele.

### La A, tercera vuelta: seis correcciones
La forma quedó cerrada. Fotos: `pagina/img/i-a3*.webp`. Lo que cuenta la segunda vuelta sigue valiendo, salvo esto:

| Lo que se pidió | Cómo quedó |
|---|---|
| **El molino y la bandera de 1M se peleaban** | La bandera va en un balcón de tablas que sale de la punta de la popa, sola contra el cielo, con un fanal al pie y el vecino de 1M al lado. El molino ahora es el palo de mesana: un palo con su caseta arriba, y las aspas giran por encima de la cabeza de «Tú». El rótulo queda a la izquierda de la bandera, también en el teléfono |
| **Las nubes de adelante parecían huevos** | Son siete cúmulos de la misma familia que los del cielo, con lóbulos y base plana (`montanas.mjs: CUMULOS`). Las bolas pálidas del faro eran sus árboles, que salían blancos: ya son verdes |
| **La cascada nacía cortada** | En la cubierta nace un arroyo, baja entre piedras y sale por una canal de madera que la echa lejos de la roca. Cae angosta y se abre; abajo hay espuma y bruma. Se quitó el árbol que la tapaba a 1920 |
| **De noche, arriba, oscuro** | Fanal de popa, faroles en la borda de proa y junto al timón, ventanas dobles, una guirnalda por toda la borda y la hierba alumbrada alrededor de cada farol. Los vecinos de arriba también reciben esa luz |
| **La amarra delante de los tres amigos** | La de la proa y la del islote van por detrás. La del islote, además, terminaba en el aire sobre el mar: ahora llega a la orilla |
| **El teleférico, ¿adónde lleva?** | Al islote de los tres amigos. Son dos globos con canasta que corren por su cabo guía, uno sube mientras el otro baja, con los mismos tiempos de hoy (`montes/cielo-a-barquilla.js`). Sin torres ni pórticos; las estaciones son andenes sin techo |

**El peso**: baja 101 KB más que hoy (772 KB contra 671); 232 y 236 llamadas a 1920 (hoy, 238 y 242), 3724 mil triángulos (3768); en el teléfono, 204 y 211 (211 y 218) y 3275 mil (3316). La cara de «Tú» se ve entera en todo el camino, en los dos tamaños. A las canastas les quedan 0.7 m de aire en toda la vuelta.

**Lo que falta de esto**: quien se sube al teleférico sigue viendo por dentro la cabina de hoy (`en-cabina.js` y `ultimo-viaje.js`); la canasta por dentro es trabajo del lote que lo construya.

### La A, segunda vuelta: la isla que navega
Sigue siendo un borrador. Se construye con `m-cielo-a`: `montes/cielo-a.js` (la forma y el camino), `montes/cielo-a-piezas.js` (todo lo demás) y `montes/cielo-a.cocido` (la roca y los vecinos ya simplificados; `node cuece.mjs cielo-a 0.14 1.3`). Fotos: `pagina/img/i-a2*.webp`. Las `i-a*.webp` sin el 2 son la primera vuelta, para comparar.

| Lo que faltaba | Lo que cambió |
|---|---|
| **El protagonista** | La isla mayor es un barco: popa, proa con bauprés, y en la cumbre un mástil de 16 metros con tres velas de colores. En la punta, sola, la bandera de la meta. El molino es mucho más grande y se ve desde el pueblo. Hay cometas, banderines y un timón donde se llega. Velas, aspas, ropa y cometas se mueven con el mismo viento |
| **Parecía un hongo** | La isla mayor mide 60 metros de punta a punta y acaba en cuatro puntas por debajo. Las otras quedan más separadas, y la cumbre sube: dentro de la app, a 1920, la bandera queda a unos 65 puntos del borde de arriba |
| **Los cristales, pegados** | Seis racimos grandes que nacen de las puntas de la roca, en vez de una fila de adornos. De noche su luz cae en la laguna |
| **Tablones flotando** | Cada escalón lleva su cristal debajo, que es lo que lo sostiene, y hay cuerda a los dos lados |
| **No vivía nadie** | Cuatro casas en la proa, la de las amarras en la primera isla, huertos, ropa al viento y ojos de buey con luz en el casco. Cinco vecinos: quien cuida las amarras (100k), la del molino (1M), quien remienda las velas, el osezno de la cometa y quien cuida el huerto de paso |
| **La mitad de abajo** | Los campos van en franjas que siguen la loma. El camino es otro: una ese por los campos, un muelle sobre la laguna y la amarra hacia la izquierda; arriba, a la popa, a la proa y a la cumbre |
| **A 390** | Los tres amigos tienen su islote a la derecha, lejos de «Tú». Ya no hay nube detrás de la cumbre |
| **El peso** | Por debajo del valle de hoy en triángulos, en los dos tamaños |

| | Hoy | A, primera vuelta | **A, segunda vuelta** |
|---|---|---|---|
| Camino | 178 m, la de hoy pulida | 252 m | **260 m**; lo más empinado, 37° |
| Cara de «Tú» entera, monitor / teléfono | 100 / 100 %, la pulida | 100 / 100 % | **99.6 / 99.2 %** (la tapa un momento un adorno, en el metro 215) |
| Llamadas a 1920, día / noche | 238 / 242 | 231 / 235 | **235 / 242** |
| Triángulos a 1920, día (miles) | 3768 | 4158 | **3714** |
| Llamadas en el teléfono, día / noche | 211 / 218 | 196 / 206 | **203 / 213** |
| Triángulos en el teléfono, día (miles) | 3316 | 3510 | **3222** |
| Lo que baja la escena | — | sin medir | **+99 KB** |

Lo que bajó el peso: árboles con menos bolas, la roca y los vecinos horneados (98 mil triángulos → 16 mil) y cabos con menos vueltas. El teleférico pasa a 0.9 m del suelo; hoy pasa a 0.4.

**Cosas del mapa que cambian fuera de la montaña**: los rótulos (la 10M junto a su bandera, la 100k sobre la roca de su isla), el encuadre del teléfono, que mide desde la punta del mástil y no desde la cumbre, y los copos, que aquí no caen.

**Lo que todavía no convence**
- Los cinco vecinos llevan ropa prestada del pueblo. Hay que hacerles la suya, como en el reino.
- El pueblo de abajo sigue siendo el de hoy. Falta vestirlo.
- Los campos de la derecha, junto a la estación, quedan tapados por los árboles.

**Sin comprobar**: la fluidez con tarjeta gráfica, un iPhone, la tele, «Esenciales» y «Ninguno», y el camino entero en movimiento. Del movimiento se vieron seis cuadros seguidos de velas, aspas y cometa: parejos. Las fiestas de este mapa no están diseñadas; solo se miró una tarde de lluvia.

### La primera vuelta: dos composiciones
Son bloques, sin pulir. Las dos responden lo mismo de dos maneras: **por qué flotan** (la montaña se soltó del suelo; abajo quedó el hueco, que hoy es una laguna, y la cascada vuelve a él) y **de qué se agarran** (de amarras tan gruesas que por una se sube). Fotos en `pagina/img/i-*.webp`; se construyen con `m-cielo-a` y `m-cielo-b`, y las tomas están en `tomas/islas.json`.

- **A, la flota.** Una isla grande, dos pequeñas de paso y el islote de los tres amigos. Se sube por la amarra con gradas, un puente de cuerda, piedras que hacen de escalón y un zigzag. Debajo de la grande cuelga el cristal que la sostiene.
- **B, la montaña cosida.** La montaña se partió en tres rodajas y la cosieron con cuerdas. El camino cruza cada rodaja y pasa a la siguiente por piedras y por un puente.

| | Hoy | Reino | A, la flota | B, la cosida |
|---|---|---|---|---|
| Camino | 178 m, la de hoy pulida | 372 m | 252 m | 310 m |
| Cara de «Tú» entera, monitor / teléfono | 100 / 100 %, la pulida | 100 / 100 % | 100 / 100 % | 94 / 95 % |
| Llamadas a 1920, día / noche | 238 / 242 | 228 / 232 | 231 / 235 | 229 / 233 |
| Triángulos a 1920, día (miles) | 3768 | 3800 | 4158 | 4181 |
| Llamadas en el teléfono, día / noche | 211 / 218 | 198 / 206 | 196 / 206 | 198 / 208 |
| Triángulos en el teléfono, día (miles) | 3316 | 3379 | 3510 | 3623 |

**Escogí la A.** Flota de verdad: el cielo pasa por debajo, y en negro no se parece ni al reino ni a la de hoy. La B, de lejos, es un pastel de pisos, que es justo lo que se le criticó al pueblo, y sus cuerdas cruzan por delante del camino. De la B me quedo con una idea: coser con cuerda la grieta de la isla grande.

**Lo que no convence de la A**: pasa el peso de hoy en triángulos (10 % en el monitor, 6 % en el teléfono), y hay que bajarlo con los árboles y los cristales; el camino es un tercio más corto que el del reino, aunque más largo que el de hoy; el cristal de abajo todavía parece una lámpara; los campos de flores se cortan en ángulo, y el pueblo sigue siendo el de hoy. **Sin comprobar**: el movimiento, la fluidez y un iPhone.

## 14. El reino en fiestas (regla 0e; lo necesita el PR 2 del lote 20)
Las tradiciones, sus fechas, sus trajes, sus guiones y sus sitios en la plaza **no cambian**. Aquí está con qué y dónde se celebran en el reino. Se construye con `m-reino-b`; las tomas están en `tomas/reino-fiestas.json` y `tomas/reino-enseres.json`, y las fotos, en `pagina/img/f-*.webp`.

### Las seis grandes
Lo que se cuelga sale **de la fecha, no del turno**: está puesto el día entero y no aparece ni se quita a media tarde. La plaza sigue con sus turnos.

| Fiesta | Cuándo se viste la montaña | Murallas y torres | Puertas y campamentos | El camino | Lo que solo pasa ahí |
|---|---|---|---|---|---|
| **Navidad y Año Nuevo** | `dia.navidad`, como hoy | Luces de almena en almena: de colores abajo, cálidas en medio, de oro arriba. Cada techo de torre, con su espiral | Guirnalda y corona en la puerta grande; paños rojos; el árbol del arco, encendido | Las luces de hoy | **La estrella, en la torre más alta del castillo**, siempre más baja que la bandera |
| **Semana Santa** | De Ramos a Pascua | Mantos morados; el domingo de Pascua, todo de blanco | De Ramos al miércoles y en Pascua, palmas alzadas y arcos de palma | Jueves y viernes, **la alfombra de aserrín sube de la plaza a la puerta grande** | **Jueves y viernes el reino calla**: los libros se guardan en su torre y las telas casi no se mueven. No hay palmas, luces ni gallardetes |
| **Agosto** | Del 1 al 6 | Papel picado en los tres anillos; paños de cuatro colores | Pompones en los dos arcos | Papel picado de poste en poste | **Gallardetes en las torres**, al viento |
| **14 y 15 de septiembre** | Del 7 al 15 | Banderines y paños azul y blanco | Paños de tres franjas en la puerta grande | **Un río de farolitos**, de la plaza a la puerta | **Un farolito de papel en las almenas**: la noche del 14 alumbran la muralla |
| **Los difuntos** | 1 y 2 de noviembre | Coronas de ciprés y cadenas de flores de papel; ayotitos con luz, colgados | Arco de flores en las dos puertas | Ayotes con su cara de luz | **Una vela en cada ventana** del reino |
| **La fiesta de una meta** | Mientras dura (`dia.meta`) | Luces de oro y paños crema con franja naranja | Pompones naranja y oro | Luces de oro de poste en poste | **Los libros salen de la torre más alto y más lejos**, en ronda. Los cohetes son los de hoy |

Si una meta cae en una fiesta, se suman: los paños y gallardetes de la meta, con las guirnaldas de la fiesta.

### Las medianas: el juego de piezas
Doce piezas (`montes/reino-enseres.js`), con **las medidas de las de hoy**, para que ningún guion se toque: la mesa, 7.6 × 1.28 × 1.7; el toldo, 4.1 × 2.1. Son roble, hierro, piedra clara y tela azul, crema y granate, con filo de oro.

| Pieza | Sustituye a | Dónde sale |
|---|---|---|
| Mesa larga con camino de tela y candelabros | `mesa` | Cena de Nochebuena, cumpleaños, boda, tamales, café |
| Toldo de feria con ondas | el toldo del comal y del mercado | Mercado, pupusas, dulces, pizza, atol |
| Pabellón redondo | nada: es nueva | Boda, cuentos, el cuarto de la fotografía. La carpa del circo (`circo.js`) sigue en su prado y con su tamaño; solo toma las franjas azul y crema y el gallardete |
| Tablado con faldón y banderines | nada: es nueva | De fondo en el cine, el concurso y la música. **Nadie se sube**: los guiones ponen a los osos en el suelo |
| Estandarte de pie, en cuatro telas | los faroles con cinta | A los lados de lo que se celebra: el color dice la fiesta |
| Arco de flores sobre piedra | `arco` | Boda, Flores y Palmas, amistad |
| Cruz de Mayo en gradas de piedra | `cruzDeMayo` | Cruz de Mayo |
| Brasero de hierro en rueda de piedra | `brasero`, la fogata | Fogata, maíz, fin de año |
| Farol de hierro, de poste o de mano | `farolito` de poste | Todas las de noche |
| Banca de roble y piedra | la banca | Cine, cuentos, clases |
| Barril, cajones y saco | los cajones | Mercado, cosecha |
| Banderines de pico | `banderines` | Todas; el color lo pone `COLOR`, como hoy |

Se quedan como están las piscuchas, la piñata, el pastel, los juguetes, el portal, la alfombra de la plaza y todo lo que se lleva en la mano. La pantalla del cine tampoco cambia de tamaño ni de sitio.

### El tiempo
| | Qué hace el reino |
|---|---|
| **Lluvia fuerte** (más de 0.25) | **Escupe la muralla**: nueve gárgolas de piedra, la cascada crece y bajan tres hilos por el risco de los tres amigos. Ningún chorro cae en el camino ni en una puerta. Las gárgolas están siempre; el agua, solo con lluvia |
| **Niebla** | La de hoy: sube por la loma y deja fuera las torres. Sin nada nuevo |
| **La seca y la lluviosa** | Cambian la loma y el musgo de la muralla, como el resto del valle. La piedra no |
| **Luna llena** | La de hoy, detrás de la torre de los libros. En la app de prueba (24 de diciembre) no tapa ni confunde nada |
| **Apagón** | Se apagan las luces eléctricas. **Los farolitos y los ayotes siguen**, porque son fuego. Las velas de las ventanas también deben seguir: aquí usan las bombillas de Navidad, y en la app van con la llama de `enseres.js` (`FUEGO`) |

### Las reglas, y cómo se miden
- **Nada entre la cámara y una cara.** `estorba()` traza la línea desde las dos cámaras hasta la cara de cada vecino y la de «Tú» en todo el camino; ahí no se pone farolito ni ayote.
- **Nada metido en la piedra ni en el aire.** `node colgado.mjs m-reino-b` mide cada paño y cada guirnalda contra el muro. El primer boceto tenía casi todos los paños rozando; se vio al mirarlo en movimiento, no en la foto. Hoy: 16 paños y 45 tramos, ninguno roza. **Si la obra cambia de sitio, se vuelve a medir** y se ponen los números nuevos en `SEPARA` y `PANZAS`.
- Las telas se mecen hacia afuera del muro, nunca hacia adentro, cada seis segundos.
- Ningún paño naranja junto a una bandera de campamento, ni un paño debajo de una cifra: la de la segunda puerta cae sobre el tambor, y ahí se quitó uno.
- La estrella, más baja que la bandera.
- Los copos de diciembre (`detalles.js: copos`) no caen en el reino: a esa distancia eran puntitos junto a la bandera. La nieve del suelo y el muñeco siguen.

### Corregido el 25 de diciembre (tarde)
1. **El árbol de Navidad se ve entero.** Lo tapaba el árbol redondo de la plaza (`vegetacion.js: FLOR`); en el valle de hoy pasa igual. En el reino ese árbol está al otro lado de la curva, en `ARBOL_EN`, y con él los pericos (`rutas.js: ALMENDRO`). Donde estaba no crece nada (`ocupado`): sin eso nacían pinitos delante del de Navidad.
2. **La alfombra es una sola**, de la que se hace en la plaza a la puerta grande (`DE_LA_PLAZA`).
3. **Menos agua cuando llueve.** Por el risco baja un solo hilo, y los chorros de las gárgolas son la mitad de anchos. La de la casa amarilla y la del arco tienen cabeza de oso de piedra, y debajo una pila donde salpica.
4. **En la meta, los farolitos suben por la izquierda**, sobre el lago, y se apagan antes de llegar a la altura de la tarjeta del saldo. No pasan por ninguna bandera (cambio en `guiones.js`).
5. **Los gallardetes de la meta, en crema y oro.**

### Lo que pesa en Nochebuena
Con las mismas tomas, el valle de hoy y el reino. El tope es 320 llamadas.

| | Hoy | Reino | Triángulos, hoy → reino (miles) |
|---|---|---|---|
| Cena, a 1920 | 261 | **257** | 3876 → 3992 (+3 %) |
| Las doce, con cohetes, a 1920 | 258 | **254** | 3832 → 4018 (+5 %) |
| Cena, en el teléfono | 240 | **234** | 3583 → 3706 (+3 %) |
| Cena, teléfono acostado | 267 | **261** | 3991 → 4051 (+2 %) |

Las otras cinco fiestas, a 1920: de 215 a 239 llamadas. La tarde de lluvia, 236. Lo que se baja crece 7.6 KB, de 194.4 a 202.0 KB más que hoy.

### De qué archivo a cuál
- `montes/reino-fiestas.js` → un módulo nuevo, `reino-fiestas.js`, que `montar.js` llama en `ponDia` con `fie.pon(dia)`. Se arma al llegar la fiesta y se suelta al terminar; **conviene pedirlo aparte** (`import(url.href)`), porque son 28 KB de fuente que once meses al año no hacen falta.
- `montes/reino-piezas.js`: `ANCLAS` (muros, filos, puntas, ventanas, pinos, techos, caras) dice de dónde se cuelga; `gargolas()` y `ANCLAS.chorros`, el agua.
- `montes/reino-enseres.js` → `reino-enseres.js`, con los mismos nombres que `enseres.js`; el guion pide la pieza y el mapa dice cuál.
- `PASCUA` está repetida solo para el boceto: la app ya la tiene (`lib.js` y `cielo.js: pascua`), y también sabe qué temporada toca (`cielo.js`: `agostinas` y las demás). La fiesta sale de ahí, no de otra cuenta.

### Sin comprobar
La fluidez con tarjeta gráfica, un iPhone, la tele y la noche entera en movimiento (solo se miraron ocho cuadros de las telas de agosto). El apagón no se miró en imagen: sale de leer el código. Los doce muebles se vieron en la lámina, no dentro de cada guion: al construirlos hay que mirar que ningún oso quede encima.

## 15. El volcán y el pueblo cafetalero
**26 de diciembre de 2026: el dueño escogió la C** (por la sesión del lote 7, que habló con él). La A y la B se conservan. Van hechos la montaña, el pueblo cafetalero, los once sitios del Modo ambiental, la orilla con sus seis paradas y sus dos hitos, las seis fiestas y el repaso por todos los lados. Lo que falta está al final del apartado. Se construyen con `m-volcan-a`, `m-volcan-b` y `m-volcan-c` (`volcan.mjs`, `montes/volcan-*.js`), con las tomas de `tomas/islas.json`; **el mapa completo, con las paradas, es `m-volcan-p`**. Fotos: `pagina/img/v-*.webp`.

- **A, el volcán que rebosa.** En vez de lava, agua: el cráter está abierto por delante, la laguna turquesa baja en nueve pozas y el camino sube por la pared de adentro. No lleva túnel, porque no le hace falta. Campamentos: el portal del beneficio con su patio de secado (100 mil), los baños de la laguna con muelle y botes (un millón) y el mirador del borde (diez millones).
- **B, el volcán que florece.** En vez de humo, un bosque de maquilishuats en el cráter, y tres ríos de flores por donde bajaba la lava. El camino zigzaguea entre el cafetal, cruza un tubo de lava de nueve metros y llega por el borde. Campamentos: el patio de secado (100 mil), el cafetín de la boca de lava (un millón) y el balcón del borde (diez millones).
- **C, el agua de la A con las flores de la B.** La base es la A.
  - **Silueta:** labio alto a la izquierda, con la bandera; el borde de atrás cae de golpe y queda casi plano, y ahí crecen cinco maquilishuats separados.
  - **Agua:** la laguna y siete pozas metidas en la ladera, de borde desigual: más grueso por un lado, con chorreado de cal, musgo y piedras. Dos se tocan y otra queda más adentro. La tierra les llega al borde por atrás y por los lados; solo por delante asoma el muro de cal. El agua cae pegada al muro y nada más donde abajo hay otra poza. La cascada nace en una cueva honda de la pared, con sombra adentro, y pasa por debajo del camino.
  - **Pared:** tierra pareja, casi sin vetas, más oscura cerca del agua, con bejucos de hojas. El puente de las pozas es de piedra.
  - **Por fuera:** dos ríos de flores, solo plantas, más ralos arriba. El cafetal lleva matas de tres tamaños, granos rojos en algunas y la sombra en seis corros.
  - **Campamentos:** el beneficio con su patio, y la bandera en un prado sin café (100 mil); el cafetín sobre pilotes en la laguna, con una taza grande de letrero (un millón); el mirador del borde (diez millones).
  - **De noche:** la laguna alumbra la pared junto al agua y la luz se apaga antes del borde; cada maquilishuat lleva tres faroles colgados.

| | Hoy | A, el que rebosa | B, el que florece | C, los dos |
|---|---|---|---|---|
| Camino | 178 m, la de hoy pulida | 270 m | 296 m, con 9 m de tubo | 270 m |
| Cara de «Tú» entera, monitor / teléfono | 100 / 100 %, la pulida | 97 / 97 % | 99 / 99 % | 100 / 99 % |
| Campamentos y meta, de 8 puntos del cuerpo a la vista (monitor) | | 8, 8 y 7 | 8, 8 y 8 | 8, 8 y 8 |
| Lo más empinado | | 41° | 42° | 41° |
| Llamadas a 1920, día / noche | 238 / 242 | 239 / 239 | 239 / 239 | 244 / 244 |
| Triángulos a 1920, día (miles) | 3768 | 3668 | 3683 | 3741 |
| Llamadas en el teléfono, día / noche | 211 / 218 | 209 / 215 | 208 / 214 | 214 / 220 |
| Triángulos en el teléfono, día (miles) | 3316 | 3216 | 3223 | 3259 |
| Aire bajo las cabinas del teleférico | 0.4 m | 0.1 m | 0.1 m | 1.0 m |

En la B, el tubo cumple la regla de las puertas (`ocultos`): ningún saldo deja a «Tú» adentro.

Las cifras de la C son con los once sitios; las de la A y la B, sin ellos. Todas incluyen el pueblo de teja, que cuesta 6 llamadas y unos 30 mil triángulos. Lo pagan los árboles redondos y las matas, con menos caras en lo que no se ve.

### Los once sitios del Modo ambiental
Son los de la barra, y cada uno tiene que decir en qué mapa se está con solo ese recorte. Están en `volcan-lugares.mjs`, que se aplica nada más a la C; con `SITIOS_DE_HOY=1` se apaga, para comparar. Tomas: `tomas/volcan-sitios.json` (cada sitio, de día y de noche). Fotos: `pagina/img/v-s-*.webp`.

| Sitio | | Qué tiene del volcán | Qué sigue como hoy |
|---|---|---|---|
| Plaza | <img src="pagina/img/v-s-plaza.webp" width="260" alt="Plaza"> | Adoquín de lava con junta de cal, un maquilishuat y sus pétalos en el suelo, quiosco de teja. **Cámara nueva**, para que entren el patio, quien rastrilla y todos los del momento | Las casas, la iglesia, la fuente, la gente |
| Escuela | <img src="pagina/img/v-s-escuela.webp" width="260" alt="Escuela"> | Zócalo de lava, paredes pintadas (cafetal, flores, torogoz), puertas turquesa, buganvilia y tres muritos de piedra seca, irregulares y a nivel, con su arriate (`ANDENES`) | El mural, los lápices, la campana, las rayitas de la puerta |
| «Tú» | <img src="pagina/img/v-s-tu.webp" width="260" alt="«Tú»"> | Nada nuevo: ya era del volcán | «Tú» y su cámara |
| Cumbre | <img src="pagina/img/v-s-cumbre.webp" width="260" alt="Cumbre"> | **Cámara nueva**: los tres, la laguna y la bandera. Con la de hoy los osos no salían | Los tres y su sitio |
| Cueva | <img src="pagina/img/v-s-cueva.webp" width="260" alt="Cueva"> | Columnas de basalto, agua turquesa, raíces del techo, helechos. **De día entra el sol; de noche alumbran el agua, los cristales y el farol** | La forma, los cristales, quien lleva el farol |
| Milpa | <img src="pagina/img/v-s-milpa.webp" width="260" alt="Milpa"> | Un cafetal en surcos, con su tierra, dos guineos que dan sombra, tapial de lava y un farol de noche; sin espantapájaros | El lugar, las fechas y quien la trabaja |
| Laguna | <img src="pagina/img/v-s-laguna.webp" width="260" alt="Laguna"> | La última poza: turquesa, con un brillo leve de noche; orilla de cal, lava y heliconias | El muelle, el bote, los patos, el puentecito |
| Playa | <img src="pagina/img/v-s-playa.webp" width="260" alt="Playa"> | Arena negra, columnas de basalto y dos charcas de marea. A las 11:30, los tres hermanos y su volcán de arena | Las palmeras, el ranchito, el bote |
| Tren | <img src="pagina/img/v-s-tren.webp" width="260" alt="Tren"> | Viaducto de lava, estación de teja, dos vagones de sacos y, al fondo, el farallón de columnas | La máquina, el vagón de pasajeros, la vía, el horario |
| Girar | <img src="pagina/img/v-s-gira.webp" width="260" alt="Girar"> | Conos al fondo; por detrás, columnas de basalto, lava vieja y terrazas de café | El recorrido de la cámara |
| Maqueta | <img src="pagina/img/v-s-maqueta.webp" width="260" alt="Maqueta"> | El corte: ceniza, tierra de café, basalto en columnas y una veta de lava que de noche se enciende | La mesa y la madera |

- **El cafetal usa las etapas de la milpa de hoy**: siembra, el almácigo; jilote, la flor blanca; doblada, los granos pintones; tapisca, el corte; rastrojo, rojo. No cambia ninguna fecha. En la vida real el café florece con las primeras lluvias, y si se quiere así hay que mover ese calendario. El canasto de cerezas sale solo en el corte.
- **Ninguna nube propia.** Las que había a la altura del cerro parecían témpanos en el agua.

**Los nueve arreglos que pidió el lote 7** (26 dic), hechos: la plaza sin osos encimados, con la cámara abierta; el manojo rosado de la escuela es ya una buganvilia; muritos de piedra seca; cafetal en surcos; fuera las nubes; cueva con día y noche; la espalda; el farol del cafetal, y los hermanos en la playa.

### Por todos los lados
Ocho lados, de 45 en 45 grados, de día y de noche, y nueve sitios con lluvia. Fotos: `pagina/img/v-lados.webp`, `v-espalda*.webp`, `v-caleta.webp` y `v-lluvia.webp`.

| Lado | | Qué se ve |
|---|---|---|
| **Los ocho** | <img src="pagina/img/v-lados.webp" width="260" alt="Los ocho lados"> | Por delante, las pozas; por los costados, café en terrazas con árboles de sombra; por detrás, basalto |
| **La espalda** | <img src="pagina/img/v-espalda.webp" width="260" alt="La espalda"> | Una lengua de lava vieja que bajó hasta el agua, entre farallones de columnas de seis lados, unas enteras y otras quebradas por tramos |
| **La caleta** | <img src="pagina/img/v-caleta.webp" width="260" alt="La caleta"> | Arena negra, un cayuco con sus remos y un farol. No sale en ninguna cámara fija: la encuentra quien le da la vuelta |
| **Con lluvia** | <img src="pagina/img/v-lluvia.webp" width="260" alt="Con lluvia"> | El café del patio, bajo sus lonas; paraguas en la plaza y en el muelle; faroles y ventanas encendidos |

- **La espalda no cuesta de frente**: `montes/volcan-espalda.js` es un `T.LOD` con su propio `update`, que solo la enseña cuando la cámara pasó para ese lado o mira desde muy arriba, como en la maqueta. Lo que asoma por el filo del cerro (24 árboles, 48 matas y 79 columnas) va aparte y está siempre puesto, sin sombra las matas y las columnas. Al principio no estaba así y, al girar hacia el oriente, los árboles salían de golpe. Sirve para cualquier mapa: apartado 6.
- **Los animales y los muritos.** Se recorrió la vuelta entera de los 18 animales, en los tres encuadres, y el camino de los niños a la escuela y al mural: nadie pasa a menos de 2.4 m de un murito. El que más se acerca es el venado.

### La orilla en el volcán
Los mismos ocho lugares, con sus nombres, su orden y su sitio. Parches en `volcan-orilla.mjs`, piezas en `montes/volcan-orilla.js`, tomas en `tomas/volcan-orilla.json`. Fotos: `pagina/img/v-orilla.webp` y `v-orilla-noche.webp`.

| Lugar | Qué es en el volcán | Qué se mueve |
|---|---|---|
| **El camino y los faroles** | Empedrado de lava con bordillo de cal y, por en medio, una acequia que de noche alumbra; capucha de teja en cada farol. Al caminarlo, la brasa cubre la acequia, igual que hoy | |
| **Mirador del faro** | Una terraza de lava con baranda de cal y columnas de basalto que entran al agua | |
| **Molino del río** | Muele café: zócalo de lava, sacos en la puerta y un canasto de cerezas | La rueda |
| **El embarcadero** | Caseta de teja y pilotes entre basalto | El bote |
| **La isla de las garzas** | Un volcancito que asoma del lago, con agua en la boca y un maquilishuat en la falda | El chorro; una garza que cruza por detrás |
| **El vado** | La cascada cae entre columnas de basalto, como en Los Tercios de Suchitoto, y el paso son cinco columnas cortadas a ras | La cascada |
| **Las ninfas** | Tres pozas de cal que rebosan una en otra hasta el estanque | Los chorros y las hojas |
| **El arco de las campanas** | De cal, con dovelas de lava y buganvilia. La lava vieja se paró a los dos lados y ya tiene flores | |
| **La gran escalinata** | Por cada lado baja el agua de la cumbre, en su canal de cal, hasta una pila. Matas de café en las gradas | El agua |

- **El arbolito de Navidad de cada lugar** es una mata de café podada en punta, con sus granos rojos. El pino se metía en los árboles rosados.
- **Mientras se está en la orilla, el valle de enfrente no proyecta sombra** (tres líneas en `montar.js`, las mismas del remendado): unos 430 mil triángulos menos. Con eso, los ocho lugares quedan entre 3247 y 3530 mil un día corriente (hoy, hasta 4117). En Navidad el arco pasaba del tope de 3600; con la sombra ligera y las bombillas de 20 caras quedó en **3518** (206 llamadas a 1920). Hoy está en 4336.
- **El movimiento** se miró en una tira de seis cuadros en el molino, las garzas, el vado, las ninfas y la escalinata.

**Seis paradas propias, una por clase, y dos hitos.** Ya están modelados, con su gesto. Ninguno repite las 36 paradas de hoy ni las de los otros mapas. Piezas en `montes/volcan-paradas.js` y `montes/volcan-hitos.js`, parches en `volcan-paradas.mjs`, vestido `m-volcan-p`, tomas en `tomas/volcan-paradas.json` y `tomas/volcan-paradas-tiras.json`. Con `PARADAS=arena,taller` se arman solo esas, para mirar rápido. Fotos y clips: `pagina/img/v-p-*`.

| Clase | Lugar | | Qué se ve | El gesto |
|---|---|---|---|---|
| Descanso | **El baño de arena negra** (`arena`) | <img src="pagina/img/v-p-arena.webp" width="220" alt="El baño de arena negra"> | Una duna tibia junto al lago, con quitasoles de palma, el estante de las toallas y una poza para los pies. La abuela ya está dormida | Se quita el sombrero con las dos manos y lo deja en la banca, bajo la sombrilla de palma. Se acuesta, el osezno lo tapa con tres paladas y se duerme |
| Oficio | **La piedra de moler** (`taller`) | <img src="pagina/img/v-p-taller.webp" width="220" alt="La piedra de moler"> | El taller de los metates: ramada de teja, un bloque colgado de su grúa de palos y metates a medio hacer. El tallador mira | Dos golpes de cincel, el bloque se abre y sale un metate. Muele el primer café: los granos se gastan y el guacal se llena |
| Viaje | **La ladera de ceniza** (`ladera`) | <img src="pagina/img/v-p-ladera.webp" width="220" alt="La ladera de ceniza"> | Un cono negro con su escalera de troncos, tablas al pie y banderines que marcan la pista | Sube con la tabla, se sienta y baja con los brazos arriba. Lo que salta son granos de ceniza, no humo |
| Animales | **Los cangrejos de la marea** (`cangrejos`) | <img src="pagina/img/v-p-cangrejos.webp" width="220" alt="Los cangrejos de la marea"> | Columnas mojadas con trece cangrejos rojos | Se queda quieto. Uno le sube por la vara y se le para en el sombrero, y los demás levantan las tenazas |
| Cruce | **El tubo de lava** (`tubo`) | <img src="pagina/img/v-p-tubo.webp" width="220" alt="El tubo de lava"> | El sendero pasa por adentro, con tres ventanas y tres claros por donde entra el sol | Saluda desde cada ventana |
| Naturaleza | **El chorro de las horas** (`chorro`) | <img src="pagina/img/v-p-chorro.webp" width="220" alt="El chorro de las horas"> | Una poza que salta cuando el reloj da la hora. Alrededor hay doce pilas: están llenas tantas como la hora. De día deja un arcoíris | Se quita el sombrero, lo llena, y se lo pone con todo y agua |
| Hito | **El órgano de basalto** (`organo`) | <img src="pagina/img/v-p-organo-noche.webp" width="220" alt="El órgano de basalto"> | Una pared de columnas de quince metros, con su escalera labrada y una marimba de piedra | Toca con dos palillos y el agua sube por las columnas: de día, en hilos desiguales y con espuma al pie; de noche, en rayas de luz. Abajo, el músico y dos oseznos |
| Hito | **El volcancito** (`volcancito`) | <img src="pagina/img/v-p-volcancito.webp" width="220" alt="El volcancito"> | El que acaba de nacer, en medio de una milpa: veinte gradas y una poza que rebosa en tres saltos | Planta su bandera, y el volcancito suelta un chorrito con pétalos por la otra punta de la boca, lejos de su cabeza |

- **Lo que pesan**, con todo el mapa armado y contado en foto a 1600: de 150 a 195 llamadas y hasta 2.82 millones de triángulos (en Nochebuena, 224 y 2.93). En el teléfono, 143 y 2.18 millones, como mucho.
- **Cómo se miraron**: de día, de noche, a 390, por tres lados más y en movimiento, cuadro por cuadro donde algo cambia de manos.
- **Lo que les critico**: por detrás, el órgano es una pared de basalto sin nada. **Para el lote que las construya:** con lluvia, «Tú» no se pone la capa (en la montaña sí la lleva).
- **Con lluvia y en Nochebuena** se miraron las ocho: `pagina/img/v-p-clima.webp`. Con lluvia, el chorro no saca arcoíris. Las demás fiestas, sin mirar.

Igual que en los otros mapas, hace falta **su propia lista, contada desde el turno en que se llegó a él**.

### Las seis fiestas: el agua lleva la fiesta
Lo que se celebra ese día se suelta en el muelle de la laguna y baja de poza en poza hasta el pie del puente. El puente de cinco arcos se viste, y cada fiesta toca una cosa más del cerro. **Cada una cambia además algo grande, que se ve desde la portada**: las terrazas del café, los cabos que cruzan el cráter de lado a lado y las pozas. Las tradiciones, las fechas, los trajes y lo que pasa en la plaza siguen como hoy. Piezas en `montes/volcan-fiestas.js`, parches en `volcan-fiestas.mjs`, tomas en `tomas/volcan-fiestas.json`; con `FIESTAS_DE_HOY=1` se apagan. Fotos: `pagina/img/v-f-*.webp`.

| Fiesta | Lo que se ve desde la portada | Lo que baja por el agua | El puente | Lo que solo puede pasar aquí |
|---|---|---|---|---|
| **Navidad** | El cerro entero, como un árbol: una terraza de luz tibia y otra roja y verde. De día, hileras de flores de pascua | Faroles de estrella | Paños rojos y verdes, focos en los arcos | El cafetal se enciende hilera por hilera. La estrella va en el maquilishuat más alto |
| **La medianoche del 31** | Lo de Navidad, que se enciende con las campanadas | Los mismos faroles | Con cada campanada, un arco | Doce campanadas, de abajo hacia arriba: cinco arcos y seis pozas (dos chicas van juntas). Con la doce, la laguna |
| **Semana Santa** | Mantas moradas en las terrazas y una alfombra en cada poza | Nada: jueves y viernes el agua va sola | Paños morados | **Las alfombras flotan**: una de flores en cada poza quieta. La de aserrín, en el camino |
| **Pascua** | Mantas blancas y amarillas, y banderines de lado a lado | Flores blancas | Paños blancos | El río de flores se pone blanco y amarillo |
| **Agosto** | Banderines grandes de lado a lado del cráter, papel picado en las terrazas y sombrillas a la orilla del agua | Una regata de barcos de papel | Papel picado | Banderines de maquilishuat a maquilishuat |
| **14 de septiembre** | Las terrazas en azul, blanco y azul, encendidas por dentro. Faroles de lado a lado | Faroles azules y blancos | Paños azules y blancos | Los faroles cuelgan de los maquilishuats, como fruta, y siguen por el camino hasta el borde |
| **Los difuntos** | El río de cempasúchil, encendido, por toda la ladera | Velitas en guacal | Papel picado morado y naranja | Por donde bajó la lava baja **un río de cempasúchil** con velas. Ayotes por el camino |
| **Una meta** | El oro sube terraza por terraza hasta los cabos del cráter | Flores de luz | Crema, naranja y oro | Puente y pozas se encienden de abajo hacia arriba en doce segundos, y los maquilishuats sueltan sus pétalos |

- **Los cabos no pasan por delante de nadie**: los del cráter van por encima de la cabeza de «Tú» y los de las pozas, más abajo que el camino.
- **Las bombillas llevan 20 caras y no 80.** Se ven de tres a seis puntos en la pantalla, y eran la mitad de lo que pesaba la Navidad.
- **El árbol redondo de la plaza** tapaba el de Navidad: aquí se corre al otro lado de la curva (`ARBOL_EN`), con sus pericos, como en el reino y en las islas.
- **Todo lo que baja da la vuelta en 150 segundos** y sale del reloj. Cada cosa escoge su ruta para quedar lejos de las demás.
- **De febrero a abril**, que es cuando florece de verdad, el maquilishuat suelta muchos más pétalos, y más grandes (`FLOREAN`).
- **Dentro de la app** se miraron la Nochebuena y el Jueves Santo, a 1920 y a 390: nada tapa el saldo, los rótulos, la bandera ni la cara de «Tú».

**Las medianas** llevan el guion de hoy, con las medidas de hoy y las piezas de este pueblo. Es la tabla para el lote; **la lámina de piezas no está hecha**.

| Pieza | En el volcán | Dónde sale |
|---|---|---|
| Mesa larga | Tablón de cafeto sobre dos piedras de lava, con manteles de añil | Cena, cumpleaños, boda, tamales |
| Toldo | De teja si es fijo; si no, manta rayada en teja y crema | Mercado, pupusas, dulces, circo (solo cambia las franjas) |
| Arco | De ramas de café con sus granos y flores de maquilishuat | Boda, Flores y Palmas, amistad |
| Cruz de Mayo | De palo de jiote, en gradas de lava, con frutas | Cruz de Mayo |
| Fogata y brasero | Rueda de columnas de basalto cortadas | Fogata, maíz, fin de año |
| Faroles | De lava calada, bajos; de lata, los de colgar | Las de noche |
| Bancas | Media columna acostada, con petate | Cine, cuentos, clases |
| Lo de vender | Sacos, canastos y tarimas del beneficio | Mercado, cosecha |
| Mantel de jarros | Jarros de barro con café | Todas |

### Lo que pesa, con todo puesto
Medido en una copia de la app (`corre.mjs hoy m-volcan-p`), un día corriente: con el pueblo, los sitios, la espalda, la orilla, las paradas y las fiestas.

| | Hoy | El volcán |
|---|---|---|
| Código que se baja | 671 KB | 752 KB: **81 más** (el tope es 120) |
| Triángulos al abrir, a 1920 / teléfono | 3.35 / 2.80 M | 3.17 / 2.55 M |
| Triángulos por cuadro, ya abierta, a 1920 | 2.17 M | 2.10 M |
| Igual, en el teléfono, de pie / acostado | 1.83 / 1.97 M | 1.78 / 1.86 M |
| Llamadas por cuadro, a 1920 / teléfono | 177 / 157 | 185 / 165 |
| Formas en memoria, a 1920 | 43.1 MB | 52.4 MB |

La portada, contada en foto a 1920 con las sombras (el tope es 320 llamadas y 3600 mil triángulos):

| | Llamadas | Triángulos (miles) |
|---|---|---|
| Un día corriente | 250 | 3550 |
| Navidad | 279 | 3589 (hoy, 261 y 3876) |
| La medianoche del 31 | 282 | 3561 |
| Semana Santa | 239 | 3278 |
| Pascua | 254 | 3576 |
| Agosto | 240 | 3403 |
| 14 de septiembre, de noche / de día | 256 / 254 | 3228 / 3568 |
| Los difuntos | 259 | 3275 |
| Una meta | 259 | 3255 |
| Navidad, de día | 273 | **3884** (hoy, 253 y 4158) |
| Navidad, con el teléfono acostado | 284 | **3626** (hoy, 267 y 3991) |

Pasan de 3600 la Navidad de día y la del teléfono acostado; las dos pesan menos que las de hoy. Con todas las casas de quienes llegan, 252 llamadas y 4967 mil (hoy, 247 y 5288).

Los dos ahorros que lo permiten, la sombra ligera y la espalda que se esconde, sirven para cualquier mapa: están en el apartado 6.

### Lo que falta
- **Por hacer:** la lámina de las medianas.
- **Lo que le critico:** la espalda, de noche, queda muy oscura. En la regata, dos barcos a veces se tapan entre sí, sin tocarse. La veta de la maqueta casi no se ve de lejos. Las estrellas de Navidad se ven chicas en el teléfono. La torre del teleférico sigue siendo de hierro, como hoy: solo cambian la estación y las cabinas.
- **Sin comprobar:** la fluidez con tarjeta gráfica, un iPhone y la tele; la orilla con la prueba de la app (`tests/valle_3d.mjs`, parte `orilla`); la gente de la estación contra los sacos; los otros cinco días de fiesta dentro de la app; las fiestas con lluvia; por dónde caminan los tres hermanos entre las casas nuevas, y si en la plaza algún vecino pasa por donde ahora está el árbol redondo.

### Lo que le critico a cada una
- **C.** El patio del cerro sin surcos ni lonas, los bordes que de noche parecían témpanos, los bejucos, el puente, los dos metros en que se escondía «Tú», la cueva, las pozas parejas y la luz verde de la pared, que se le criticaban, ya están corregidos.
- **A.** En negro es un cono cortado cualquiera: sin el turquesa no se reconoce. Es la que más roca enseña, aunque pintada en capas y con musgo. Las pozas de los lados todavía parecen platos y sus hilos de agua se abren demasiado. La cascada es azul y las pozas son turquesa. De noche el agua queda encendida, pero la pared sigue a oscuras.
- **B.** Si después viene la ceiba, son dos mapas con copa arriba: aquí tiene que leerse siempre como bosque, con varios troncos. El zigzag del frente recuerda al de hoy. El cafetín se ve chico en el teléfono. De noche el bosque se apaga. El labio de la boca de lava termina en dos picos, abajo, que hay que enterrar.
- **Las dos.** La bandera de 100 mil no va contra el cielo: está al pie de las terrazas y el cafetal le queda detrás. Las otras dos, sí.

**Por qué la C.** Es la única que en negro se lee como un cráter con árboles, de día manda el agua, de noche la laguna alumbra la pared, y es de aquí: el maquilishuat es el árbol nacional. Antes de tenerla, elegía la B.

**Decidido:** el maquilishuat está rosado todo el año, porque es lo que hace reconocible al mapa. De febrero a abril, que es cuando florece de verdad, caen más pétalos (ya hecho).

### El pueblo cafetalero de montaña
Son las casas, los lugares y los oficios de hoy, en su sitio y con sus puertas, pero ya no se confunden con los del valle. Piezas en `montes/volcan-casas.js`, parches en `volcan-casas.mjs`, tomas en `tomas/volcan-casas.json`. Con `CASAS_DE_ANTES=1` sale la versión anterior; con `PUEBLO_DE_HOY=1`, el pueblo de hoy. Fotos: `pagina/img/v-pueblo*.webp`.

| | Qué cambia |
|---|---|
| **La teja** | Más vieja: cada una de su tono, con manchas de musgo hacia el alero |
| **Las fachadas** | Pintadas con flores y pájaros, fileteadas de cal: es una sola lámina para todas las casas |
| **La librería** | De dos pisos y de frente a la plaza, con balcón de madera, macetas colgadas, dos torogoces y colibríes alrededor del rótulo |
| **Los portales** | Horcones de madera sobre piedras de lava, en vez de columnas de cal |
| **La iglesia** | Encalada, con los filos de basalto y levantada sobre columnas de piedra; chapitel de teja en vez de cúpula, puerta turquesa y flores pintadas alrededor |
| **El beneficio** | Nuevo: abajo, piedra de lava, con su puerta en arco y dos bocas por donde salen al sol las gavetas de café; arriba, el tapanco de madera donde se guarda, y al lado la chimenea de ladrillo del horno, sin humo |
| **El suelo** | Adoquín de lava con una flor de café de piedra clara alrededor de la fuente y otra en medio de la plaza |
| **Las casas de quienes llegan** | Con su portalito o su puerta pintada |

**Lo que le critico:** de lejos, lo pintado se lee como color y no como dibujo. La panadería y la casa amarilla siguen con la forma de hoy: lo suyo es la teja, el portal y la fachada.

**Lo que ya tenía**, y vale también para la A y la B (`montes/volcan-pueblo.js`, `montes/volcan-ropa.js` y `PUEBLO`, en `volcan.mjs`):
- **Patio de secado**, en el césped delante de la plaza: cuatro cuadros de café, de la cereza al pergamino, con los surcos del rastrillo. Hay una persona nueva que lo rastrilla y a ratos descansa: se para al lado del cuadro, con un mango largo, las manos separadas, y jala el café hacia sí. De noche y con lluvia el café se junta y se tapa con lonas, y quien rastrilla se va a su casa.
- **El beneficio**: la estiba de sacos en su tarima, la báscula con un saco, la zaranda y un saco abierto, junto al patio. El del cerro (100 mil) lleva sacos y un canasto de café cortado en el corredor.
- **Agua del volcán**: una acequia de lava baja por la ladera, pasa por detrás de la librería y surte las pilas, con dos lavaderos. La fuente es la de hoy, en piedra de lava y con agua turquesa.
- **Portal corrido** de teja delante de la panadería, la casa amarilla y la librería, con faroles. Los focos de Navidad cuelgan de él. El toldo de la librería se quita.
- **Piedra de lava** en zócalos, gradas, quiosco, iglesia, bordillo y fuente. Cada casa guarda su color en una franja.

**Nadie tapado.** Se miró la portada en doce momentos (el día corriente cada seis segundos, la clase, el mercado, la siesta, los trompos y la Cruz). Quien rastrilla quedó en el primer cuadro del patio, porque en los otros tapaba la fuente o a los niños que corren. Si un momento de la plaza pone a alguien justo detrás, no sale.

**Para el lote que lo construya:** el momento «cafe» (enero y febrero, por la mañana) pone los petates en medio de la plaza; aquí tiene que irse al patio. En el teléfono, el patio queda detrás de los botones de abajo: se ve al ir a la plaza. El maquilishuat de la plaza ya está.

### Lo que se midió y lo que no
- El globo de los paseos chocaba con la bandera y pasaba a un metro del portal: se corrió la bandera y su vuelta se abre hacia el pueblo. Ahora le quedan 7 m o más.
- **A las cabinas del teleférico les quedan 10 cm sobre el suelo** en un punto (hoy, 40 cm) en la A y la B. En la C el cable ya va más alto y les queda 1 m.
- «Tú» se miró de cerca en seis alturas, y el agua y los pétalos en una tira de cuatro cuadros.
- La C, con su pueblo, se miró dentro de la app a 1920 y a 390, a las 9:30, con un saldo de ejemplo. Ahí se corrieron los rótulos: el de un millón cruzaba la cara de «Tú», el de 100 mil pisaba el techo del beneficio, el de 2,500 caía sobre el camino y, en el teléfono, el de diez millones tapaba la bandera (`RETULOS`, en `volcan.mjs`).
- **Las banderas también estorban** (`RETULOS`): el letrero de «Tú» busca otro lado si el suyo cae sobre un asta o un paño. La app ya sabía escoger lado; solo le faltaba contar las banderas (`cajasOsos`, en `montar.js`).
- **El arbolito pelado del prado** tapaba a quien cuida la milpa: está más a la izquierda y con hojas y frutas. Los pájaros se posan igual, y la manta de las gemínidas se corre con él (`prado.js` y `visitas.js`, en `volcan.mjs`).
- **El suelo de la orilla en el teléfono llega de sobra**: con la cámara de la app, el borde de abajo de la pantalla cae en z = 22 y el suelo termina en 34. En la foto anterior del órgano se veía el final porque la cámara era otra.
- Quien rastrilla se miró en una tira de ocho cuadros, de frente y de lado, y por seis lados, igual que el patio, las pilas y el portal. El patio, también de noche y con lluvia.
- **Lo que cuesta la C dentro de la app**, con el pueblo (`corre.mjs hoy m-volcan-c`, antes de los once sitios; la cifra de ahora está arriba, en «Lo que pesa, con todo puesto»): 23 KB más de código. Por cuadro, con sombras, 2.16 millones de triángulos a 1920 (hoy, 2.17) y 1.82 en el teléfono (hoy, 1.83). Las formas ocupan 4.5 MB más (47.6 contra 43.1).
- **Sin comprobar**: la fluidez, un iPhone y la tele; de la A y la B, tampoco la app; la lluvia se miró solo en el pueblo.

## 16. La ceiba
**26 de diciembre de 2026: el dueño escogió la A** (por la sesión del lote 7). La B se conserva. **Lista para su lote** (abajo, «Para el lote» y «Dónde quedó»). Se construye con `m-ceiba-a` (`ceiba.mjs`, `ceiba-valle.mjs`, `montes/ceiba-*.js`), con las tomas de `tomas/islas.json` y `tomas/ceiba-pueblo.json`. Con `PUEBLO_DE_HOY=1` sale con el pueblo de hoy. Fotos: `pagina/img/c-*.webp`.

### Los nueve retoques, hechos
![La estrella en la flor abierta, el asiento de hongo, el algodón, las tres piezas de fiesta, el nudo con puerta, el atardecer, la puerta roja y la tina](pagina/img/c-hoja-retoques.webp)

| | Qué se pidió | Cómo quedó | Dónde |
|---|---|---|---|
| 1 | La estrella, también de día | Del 1 de diciembre al 6 de enero la flor se queda abierta, con la estrella adentro | `ceiba-fiestas.mjs`, `montes/ceiba-fiestas.js: florEstrella` |
| 2 | El asiento de los tres (venía en las dos listas) | Una repisa de hongo grande, fundida a su rama, con el borde crema y las laminillas por debajo | `montes/ceiba-a-piezas.js: asientoDeHongo` |
| 3 | El algodón, de día | Copos redondos en vez de hojas blancas: donde hay algodón, la hoja se recoge. En Pascua no cambia nada | `ceiba-fiestas.mjs: ALGO` |
| 4 | Una pieza propia para el cumpleaños, el mercado y la fogata | Mantel de añil; canastos tejidos sobre un petate; dos raíces de asiento, una adelante y otra atrás | `ceiba-fiestas.mjs` (`enseres-ano.js`, `enseres-dia.js`, `fogata.js`) |
| 5 | El nudo dice «aquí viven» | Puertita roja con ventana, marco, farol y una tablita con sus tres huellas. En el atajo, la puerta se abre | `montes/hermanos-ceiba.js: nudoHueco` |
| 6 | El atardecer, mirando al sol | De espaldas en tres cuartos, en dos hongos. El chiquitín señala el sol y al de la camisita se le ve el perfil | `guion-hermanos-ceiba.mjs` |
| 7 | Dónde pisan al salir por la puerta roja | Unas lajas que rodean la pila. La puerta abierta estaba ocho metros delante de su marco: ya está en su sitio | `lajasDeLaPuerta`, `puertaRojaAbierta` |
| 8 | La tina roja, en su escena | La de en medio es la roja, y se ve en las huellas | `montes/ceiba-pueblo.js` |

Junto con esto: **las puntas de raíz** salen de la tierra cerradas y `node puntas.mjs` las cuenta (138 raíces, 276 puntas, ninguna cortada). El túnel del tren tiene su pilar apoyado. Y **el añilar grande es de mata fina en todos los surcos**, sin sombra ni reflejo: se ve mejor de cerca y la portada quedó en 3,578 mil triángulos.

### Los once sitios del Modo ambiental
Se construyen con `m-ceiba-a`; las tomas están en `tomas/ceiba-sitios.json`, la hoja completa en `pagina/img/c-hoja-sitios.webp` y el código en `ceiba-sitios.mjs` y `montes/ceiba-{cueva,escuela,anil,laguna,tren}.js`.

| Sitio | | Lo que es de este mapa | Lo que no cambia |
|---|---|---|---|
| Plaza | <img src="pagina/img/c-s-plaza.webp" width="220" alt="Plaza, de día"> <img src="pagina/img/c-s-plaza-noche.webp" width="220" alt="Plaza, de noche"> | Rodajas de tronco en el piso, quiosco de hongo, techos de palma, campanario de flor y la ceiba joven | La iglesia, la fuente y la gente |
| Escuela | <img src="pagina/img/c-s-escuela.webp" width="220" alt="Escuela, de día"> <img src="pagina/img/c-s-escuela-noche.webp" width="220" alt="Escuela, de noche"> | Dos raíces la abrazan por encima del tejado y bajan por las esquinas, con hongos en repisa y un nido de luz. Dejan libres la puerta, las ventanas, el mural y a quien viene a medirse | El mural, los lápices, la campana, las rayitas de la puerta |
| «Tú» | <img src="pagina/img/c-s-tu.webp" width="220" alt="«Tú», de día"> <img src="pagina/img/c-s-tu-noche.webp" width="220" alt="«Tú», de noche"> | Nada nuevo: la rama, la rampa y la casa de los telares ya se veían | «Tú» y su cámara |
| Cumbre | <img src="pagina/img/c-s-cumbre.webp" width="220" alt="Cumbre, de día"> <img src="pagina/img/c-s-cumbre-noche.webp" width="220" alt="Cumbre, de noche"> | **Cámara nueva**: los tres en la punta de su rama, la flor y la bandera. Con la de hoy los osos no salían | Los tres y su sitio |
| Cueva | <img src="pagina/img/c-s-cueva.webp" width="220" alt="Cueva, de día"> <img src="pagina/img/c-s-cueva-noche.webp" width="220" alt="Cueva, de noche"> | Es el hueco que dejan las raíces: tierra, costillas de raíz, hongos que alumbran y la poza azul de añil. De día entra la luz por la cascada; de noche mandan los hongos y el farol | La forma, los cristales y quien lleva el farol |
| Milpa | <img src="pagina/img/c-s-milpa.webp" width="220" alt="Milpa, de día"> <img src="pagina/img/c-s-milpa-noche.webp" width="220" alt="Milpa, de noche"> | **El añilar**: matas verde azul, manojos cortados y los panes de añil secándose en su petate. En julio florece (`c-s-milpa-flor.webp`) | El lugar, las fechas, quien la trabaja y el espantapájaros |
| Laguna | <img src="pagina/img/c-s-laguna.webp" width="220" alt="Laguna, de día"> <img src="pagina/img/c-s-laguna-noche.webp" width="220" alt="Laguna, de noche"> | Una raíz baja a beber y hace de orilla; hojas de agua con flor, y la barca es una vaina con el fondo de algodón | El muelle, los patos y el puentecito |
| Playa | <img src="pagina/img/c-s-playa.webp" width="220" alt="Playa, de día"> <img src="pagina/img/c-s-playa-noche.webp" width="220" alt="Playa, de noche"> | Las raíces que llegan al lago, la ceiba joven y la boca del túnel con musgo | Las palmeras, el ranchito y el bote |
| Tren | <img src="pagina/img/c-s-tren.webp" width="220" alt="Tren, de día"> <img src="pagina/img/c-s-tren-noche.webp" width="220" alt="Tren, de noche"> | Un vagón de algodón en pacas y otro de rollos de tela azul; bejucos en el viaducto y, abajo, el añilar grande en surcos, con matas de verdad | La máquina, el vagón de pasajeros, la vía y el horario |
| Girar | <img src="pagina/img/c-s-gira.webp" width="220" alt="Girar, de día"> <img src="pagina/img/c-s-gira-noche.webp" width="220" alt="Girar, de noche"> | Nada nuevo: el árbol se ve entero por todos los lados | El recorrido de la cámara |
| Maqueta | <img src="pagina/img/c-s-maqueta.webp" width="220" alt="Maqueta, de día"> <img src="pagina/img/c-s-maqueta-noche.webp" width="220" alt="Maqueta, de noche"> | El corte enseña las raíces: bajan hasta la roca, se parten y se adelgazan (`c-s-corte.webp`) | La mesa y la madera |

- **El añil usa las etapas de la milpa de hoy**: siembra, la mata tierna; jilote, la flor; doblada, la mata alta; tapisca, el corte; rastrojo, los manojos parados. No cambia ninguna fecha.
- **Peso**: por los doce lados, hasta 3.57 millones de triángulos y 260 llamadas de día; 3.40 y 265 de noche. La cueva, aparte: 75 mil y 8.
- **Un ahorro que le sirve a la app entera**: las piezas con el bisel de menos de 4 cm se dibujan como cajas (`ceiba.mjs`, el parche de `util.js`). Son unos 170 mil triángulos menos y en las fotos no se nota. El lote 21 lo lleva a todos los mapas: **cuando entre a `main`, se quita de aquí**.
- **Lo que les critico**: la plaza, «Tú» y la vuelta entera no tienen nada hecho para esta ronda. Falta verlos en un iPhone y en una tele.

### Las seis fiestas: el árbol se viste
Lo que se celebra ese día lo carga el árbol, como un vestido: bandas tejidas que abrazan sus raíces y ramas, lo que cuelga de ellas y la copa entera. **La ceiba joven de la plaza se viste igual que la grande**, por encima de las cabezas. Las tradiciones, las fechas, los trajes y los guiones siguen como hoy. Piezas en `montes/ceiba-fiestas.js`, parches en `ceiba-fiestas.mjs`, tomas en `tomas/ceiba-fiestas.json`; con `FIESTAS_DE_HOY=1` se apagan.

![Las seis fiestas, con Año Nuevo y Pascua](pagina/img/c-hoja-fiestas.webp)

| Fiesta | Lo que se ve desde la portada | En las raíces y el camino | En la plaza | Lo que solo puede pasar aquí |
|---|---|---|---|---|
| **Navidad** | La copa nevada de algodón, con luces. Nidos de luz de colores bajo las ramas | Luces por las raíces y las rampas | El árbol de Navidad son seis canastos verdes, uno sobre otro, colmados de algodón | **Aquí la nieve es algodón.** La flor de la cumbre se abre, también de día, y lleva la estrella adentro |
| **La medianoche del 31** | Lo de Navidad, con doce vainas en lugar de los nidos | Lo mismo | Lo de hoy | **Una vaina se abre con cada campanada** y le sale el algodón encendido |
| **Semana Santa** | Lienzos morados y blancos, de hasta quince metros | Flores moradas a la orilla de las raíces. De Ramos al miércoles, palmas; jueves y viernes, la alfombra por todo el camino | Cintas moradas en la ceiba joven | Jueves y viernes **la flor de la cumbre no se abre** y las telas quedan quietas |
| **Pascua** | La copa entera florecida, de rosa y blanco | Flores blancas | La ceiba joven, florecida | El árbol florece de un día para otro. Caen pétalos |
| **Agosto** | Cintas anchas de todos los colores y papel picado de rama en rama | Rehiletes de palma en las raíces y el camino | Cintas y papel picado | Los telares sacan lo mejor que tienen |
| **Septiembre** | **Un telar gigante**, de la rama grande al prado | Faroles por el camino | Cintas y nidos azules y blancos | La tela azul, blanca y azul **crece un poco cada día**, del 7 al 15. La lanzadera va y viene |
| **Los difuntos** | Las raíces del cerro, orilladas de velas y cempasúchil | Eso mismo, hasta el pueblo. Ayotes en el camino | Hilos de flores en la ceiba joven | **La luz baja por las raíces.** De las ramas caen cortinas de flores |
| **Una meta** | Las vainas revientan y suben semillas de luz sobre la copa | Las rampas se encienden de abajo hacia arriba | Cintas naranja y oro | El árbol suelta sus semillas. La flor es una estrella |

- **Nada tapa a nadie**: lo que cuelga pasa por una cuenta (`tapa_`) que lo quita si cruza por delante de «Tú» en cualquier punto de arriba, de los tres, de una bandera o de la ventana redonda.
- **La copa nevada y la florecida no agregan ni un triángulo**: las pinta el mismo material de las hojas (`uCopa`).
- **El árbol redondo de la plaza** tapaba el de Navidad. Aquí está al otro lado de la curva todo el año, con sus pericos (`ARBOL_EN`), como en los otros mapas.
- **En la meta**, los farolitos del cielo suben por la izquierda, sobre el lago.
- **En movimiento** se miraron las vainas del 31 y de la meta, el telar, las cintas de agosto y el Jueves Santo.

| Lo que pesa, a 1920 | Llamadas | Miles de triángulos |
|---|---|---|
| Nochebuena, de noche / acostado en el teléfono | 279 / 283 | 3,616 / 3,654 (el valle de siempre, esa noche: 261 y 3,876) |
| Navidad, de día | 272 | 3,931 (el valle de siempre: 253 y 4,158) |
| La medianoche del 31 | 283 | 3,595 (el valle de siempre: 263 y 3,846) |
| Pascua | 254 | 3,609 |
| Las demás, a su hora | 239 a 265 | 3,250 a 3,483 |
| Nochebuena, en el teléfono de pie | 257 | 3,386 |
| Cumpleaños, mercado y fogata, en la plaza | 202 a 209 | 2,818 a 2,865 |

El tope es 320 llamadas y 3.6 millones, o lo que pese el valle de siempre en la misma fecha. **En Navidad pesa menos que él**, con unas 20 llamadas más. Pascua se pasa por 9 mil. Por los doce lados en Nochebuena no se volvió a medir con los retoques; antes daba 294 y 3,691 como mucho.

### Las medianas, en su escena
En los otros mapas son una tabla. Aquí **las piezas ya están cambiadas en su sitio**, con la medida de siempre, así que ningún guion se toca.

![Boda, Cruz de Mayo, cumpleaños, mercado, fogata, circo, cine y la cena de Nochebuena](pagina/img/c-hoja-medianas.webp)

| Pieza | En la ceiba | Dónde sale |
|---|---|---|
| Mantel de la mesa larga | Tejido, con una greca añil y oro | La cena, las comidas |
| Arco | Dos ramas con flores y algodón, y una cinta del telar a cada lado | Boda |
| Cruz de Mayo | De palo de jiote, forrada con cintas, en tres rodajas de tronco | Cruz de Mayo |
| Brasero | De piedra de río, con musgo | Agosto, fin de año |
| Carpa del circo | Los mismos gajos, en añil, crema y amarillo | Circo |
| Toldos | Azules y blancos, como los de sus tiendas | Mercado, dulces |
| Mantel del pastel | De añil, plisado, con aros blancos y un camino crema | Cumpleaños |
| Canastos | Tejidos, con franjas y asa alta, sobre un petate con greca de añil | Mercado |
| Asientos de la fogata | Dos raíces que salen de la tierra, con su banda tejida encima | Fogata |

- **Para el lote:** la película del cine enseña la montaña de siempre; aquí tendría que ser el árbol (`cine.js: MONTE`).
- **Lo que les critico**: las bandas tejidas son las mismas en las ocho y solo cambian de color. Por detrás, en Navidad, el tronco solo tiene sus ventanas y las luces que se alcanzan a ver.

### Los tres hermanos en la ceiba
Las horas, las tallas y los gestos son los del apartado 17, que no se tocó. Aquí van los lugares de este mapa, su escena propia y su atajo. Guion en `guion-hermanos-ceiba.mjs`, cosas en `montes/hermanos-ceiba.js`, vestido `h-ceiba` (`ceiba-hermanos.mjs`), tomas en `tomas/hermanos-ceiba.json`.

![Despiertan, saludan, el algodón, las huellas, el gato, el atardecer, el cuento y la rama vacía](pagina/img/c-hoja-hermanos.webp)

| Hora | Dónde andan | Qué pasa | Talla |
|---|---|---|---|
| 5:45 | Su rama | Despiertan. El chiquitín no se quiere levantar | G |
| 7:30 | La rampa, a 5 y a 10 metros delante de «Tú» | Lo saludan | G |
| 8:30 | **La casa del algodón** | Buscan al chiquitín: está en un canasto, con las orejas de fuera. Sale de golpe y vuela el algodón | V |
| 10:00 | El patio del añil | Cada uno deja su huella en un lienzo. La del chiquitín queda arriba de todas, porque lo cargan | V |
| 11:30 | La calle de atrás | Reparten las cartas, igual que en los otros mapas | V |
| 12:15 y 13:30 | La plaza | Comen y duermen la siesta, igual | V |
| 15:00 | El prado, junto al rancho del telar | Buscan al gato, que les pasa por encima en un canasto de la cuerda | V |
| Una hora antes de que se vaya el sol | El lomo de la raíz grande, junto a la casa del algodón | Se sientan en dos hongos a ver el sol sobre el lago; el chiquitín lo señala | V |
| 19:30 | Su rama | El cuento, con el farol | G |
| Mientras no están | Su rama | La manta, las tazas y la tablita, con el árbol pintado | |

**El atajo.** Entran por la puertita roja de un nudo que hay en su rama, bajan por dentro del tronco y salen por la puerta roja del pie, ya de la talla de los vecinos. El nudo se queda siempre: en la portada parece parte del árbol y no tapa ni a «Tú» ni una bandera.

![Los tres se dejan ir por el nudo de su rama y salen por la puerta roja del pie](pagina/img/c-hoja-atajo.webp)

- **La puerta roja da a la pila del manantial.** Hay lajas delante, y se quedan en la grama de atrás. No pisan el agua. Para irse, bajan por la derecha del río.
- **Patas medidas**: de pie, entre 16 cm hundidas y 5 en el aire, salvo cuando brincan; el tope es de 12 y 6. Se pasan por poco la siesta y las cartas, que son las escenas comunes.
- **Peso**: las escenas, 203 llamadas y 2.88 millones como mucho. La portada con su rama vacía, 260 y 3,506 mil.
- **Lo que les critico**: las cartas, la comida y la siesta no tienen nada de la ceiba más que el pueblo. Antes de salir del canasto, al chiquitín casi no se le ven las orejas. La puerta roja queda en la sombra del hueco.

**Los caminos, medidos.** `node caminos-hermanos.mjs ceiba` los busca y los recorre con rayos; lo que encuentra estorbando lo marca y busca otra vez. Todos se pueden hacer, al paso del chiquitín (1.3 m por segundo), y sobra tiempo: entre una escena y otra hay 15 minutos o más.

| De | A | Metros | Tiempo | Cuesta mayor | Por dónde |
|---|---|---|---|---|---|
| La puerta roja | La casa del algodón | 154 | 2 min | 30° | Bajan por la derecha del río, cruzan abajo y suben por el prado y el camino |
| La casa del algodón | El patio del añil | 135 | 1 min 44 s | 39° | El camino, y rodean la plaza |
| El patio del añil | Las cartas | 51 | 40 s | 34° | La plaza y el callejón |
| Las cartas | La plaza | 36 | 28 s | 4° | El callejón |
| La siesta | El gato | 44 | 34 s | 8° | El prado |
| El gato | El atardecer | 75 | 58 s | 33° | El prado y el camino |
| El atardecer | La puerta roja | 155 | 2 min | 33° | El mismo camino, de regreso |

- **Por detrás de la pila no se pasa**: hay un estribo del tronco a menos de un metro de la pared. Por eso rodean por abajo.
- Al pie de la rampa, el camino va 70 cm por encima del prado: ahí la altura es la del camino (`enLargo`), no la del suelo. Los recodos los imprime la herramienta.
- **Nadie los ha visto caminarlos**: falta la tira de cada uno y los cruces con los vecinos. Tampoco se midió la subida de la casa del algodón al lomo donde ven el atardecer.

**En fiestas y con lluvia** se miraron las escenas en 27 fotos (Navidad, Semana Santa, Pascua, agosto, septiembre, difuntos y lluvia). Ningún adorno les tapa la cara ni se les mete encima. Queda para el lote:

- **En agosto y septiembre, el papel picado les tapa el sol del atardecer.** Esos días la cámara va más a la derecha, o la tira se quita a esa hora.
- **En Navidad, el árbol de la plaza asoma por la izquierda** en la escena del gato: la cámara se corre unos metros.
- **Con lluvia no se cubren.** Las escenas de afuera son las del día seco. El apartado 17 dice qué hacen cuando llueve, y es lo mismo para todos los mapas.

### Lo que baja
Comprimido, contra el valle de hoy (672 KB). El tope es de 120 KB más.

| Qué | KB de más |
|---|---|
| El mapa y su pueblo, con los once sitios | 71.2 |
| Las ocho paradas y la orilla | 29.6 |
| Los tres hermanos, casi todo común a todos los mapas | 10.7 |
| **Lo que baja un día cualquiera** | **111.5** |
| Las fiestas, solo en su día | 14.2 |

**Decidido: las fiestas se piden solo en su día.** No se recorta nada. **Para el lote:** `montes/ceiba-fiestas.js` y su parche van en su propio archivo y se piden con `import(url.href)` el día que toca (`fiestaDeIslas(dia)` ya dice cuál es).

### Las fiestas dentro de la app
Se abrió la app con este mapa en Nochebuena, el 14 de septiembre y Pascua, a 1920 y a 390, y en Nochebuena también con el teléfono acostado. El saldo no toca el árbol.

- **Un fallo mío, ya arreglado.** Desde los once sitios (`4f0661e1`), este mapa no abría en 3D dentro de la app: salía el dibujo de respaldo. En las fotos no se notaba. Los módulos se importaban en círculo, porque la raíz (`raizC_`) vivía en `playa.js` y el circo la pedía antes de tiempo. Ahora vive en `util.js` (`ceiba-raiz.mjs`). **Para el lote:** una pieza que usan varios lugares va en `util.js`, y el mapa se abre en la app después de cada cambio de importaciones.
- **El rótulo de los 100 mil**, con el teléfono acostado, va debajo de la casa del algodón: a un lado chocaba con la ganancia.
- **Lo que queda**: con una cifra muy larga y el teléfono acostado, la punta de la ganancia toca la bandera de los 100 mil.

### Para el lote
- **Un solo «Tú» a la vez.** En la parada, quien hace el gesto es «Tú»: mientras dura, el de la montaña no se dibuja, y al revés. El gesto lleva **la ropa que «Tú» traiga ese día**, no una fija.
- **El ahorro del bisel** se quita de aquí cuando el lote 21 lo tenga en `main`. El farol delante del músico y el cartero delante del globero los arregla la app para todos los mapas: aquí no se tocan.
- **La sombra de la nuca** en el atardecer sale del lote 22: la ceiba toma la suya.
- **La película del cine** enseña la montaña de siempre: aquí, el árbol (`cine.js: MONTE`).
- **Las raíces de la fogata** están vacías: que dos vecinos se sienten ahí. Se ponen donde estaba el tronco. Falta ver que ningún camino de los vecinos las cruce esa noche.
- **Los caminos de los hermanos** y lo de sus fiestas, arriba, en su apartado.
- **La capa en las paradas con lluvia**, igual que en los demás mapas.

### Dónde quedó
- **Hecho**: el mapa, el pueblo, las seis paradas y los dos hitos, los once sitios, las seis fiestas, las medianas, los tres hermanos y los nueve retoques. Dentro de la app abre en 3D a 1920 y a 390, un día cualquiera y en Nochebuena.
- **Las paradas en Navidad** se miraron de día y de noche: llevan las luces en sus árboles, no se tapa nada y pesan 3,292 mil y 197 llamadas como mucho.
- **Sin comprobar**: que vaya fluido en un aparato con tarjeta gráfica, el iPhone y la tele.

### Las cuatro notas, hechas
1. **La copa** (`montes/ceiba-copa.js`) es ancha y plana, como un paraguas. Sube por detrás de la cumbre, vuela a los dos lados y no tapa el camino ni las banderas. Los tres quedan en su rama, con las hojas detrás.
2. **El hueco se ve habitado de día**: escalera de caracol, dos puertas, repisas de hilo de colores, faroles colgados, un canasto colgado de su cuerda y ventanas en las raíces. En la ventana redonda se asoma una vecina, quien hila: mira a los lados y a ratos saluda. De noche se va y queda encendido su farol.
3. **La casa del algodón** está sobre una raíz, en su tablado, con su escalera: los 100 mil ya no están en el suelo. De su asta sale la cuerda que baja el algodón al pueblo.
4. **El prado**: raíces que salen de la tierra y vuelven a entrar, sombra moteada bajo el árbol, arbolitos con forma de sombrilla, helechos y hongos grandes. De noche los hongos alumbran un poco.

### El pueblo de los telares y el añil
Las casas, los lugares y los oficios son los de hoy, en su sitio y con sus puertas. Lo que lo hace de aquí es el oficio: el algodón baja del árbol, se tiñe en la plaza y se teje en el rancho. Piezas en `montes/ceiba-pueblo.js`, parches en `ceiba-valle.mjs`.

| | Qué cambia |
|---|---|
| **Los techos** | De palma, con el lomo amarrado con hilo teñido y las puntas de vara cruzadas; también la escuela, el andén, el faro y la playa |
| **Las casas** | Paredes de colores con las esquinas redondas y ventanas redondas |
| **La iglesia** | La cúpula es una flor de ceiba cerrada, y la torre se agarra al suelo con raíces |
| **El quiosco** | Con techo de hongo |
| **El suelo** | Rodajas de tronco, con sus anillos |
| **Los faroles** | Un poste de rama con un nido tejido que guarda la luz |
| **El patio del añil** | Delante de la plaza: tres tinas de tinte, las madejas secándose y dos canastos |
| **El rancho del telar** | Al pie de la ladera, abierto: el telar grande con una tela a medio tejer |
| **Las telas teñidas** | Tendidas entre las casas de atrás; se mecen |
| **La cuerda del algodón** | De la casa de la raíz al rancho, con cinco canastos que bajan. Una vuelta dura 46 segundos y sale del reloj |

### Lo que se midió
| | Hoy | La ceiba con su pueblo |
|---|---|---|
| Triángulos a 1920, día / noche (miles) | 3768 / — | 3678 / 3459 |
| Triángulos en el teléfono, día / noche (miles) | 3316 / — | 3184 / 3186 |
| Llamadas a 1920, día / noche | 238 / 242 | 245 / 247 |
| Llamadas en el teléfono, día / noche | 211 / 218 | 212 / 222 |
| Lo que baja de más | — | 53.5 KB |

- **El árbol cocido pesa 23 KB** (antes, 112): `node cuece.mjs ceiba-a` ya usa la malla apretada del remendado y, al leerla de vuelta, compara punto por punto. De 55 mil triángulos queda en 12 mil.
- La portada se miró de día y de noche, a 1920 y a 390; el árbol, por ocho lados, de día; y todo dentro de la app a esos dos tamaños, a las 9:30, con un saldo de ejemplo. Ahí se corrieron el rótulo de los 100 mil y una rama de hojas que tocaba el botón de los sats.
- «Tú» se volvió a mirar en seis puntos de la subida: ninguna hoja le tapa la cara. No se midió otra vez con números.
- Quien se asoma se miró en diez cuadros, saludando, y la cuerda del algodón, en movimiento.
- El globo de los paseos pasa por encima de la cuerda del algodón, a 2.6 m en lo más cerca de la vuelta corta y a 3.7 m en la larga.
- Ningún tramo de los caminos escritos, de gente o de animales, cruza el patio ni el rancho.
- **Sin comprobar**: la fluidez, un iPhone, la tele y la lluvia. Tampoco dónde se posan el gato y los pájaros en los techos nuevos.

### Lo que le critico
- **La espalda está vacía**: un cerro de pasto con el tronco encima. Le toca con los once sitios.
- La estación del teleférico conserva su techo verde azulado: es lo único que no parece de este pueblo.
- En el teléfono, el nombre de la próxima parada cae encima del patio del añil.
- En negro el hueco no se ve: se reconoce el árbol, no la subida.
- La iglesia y el quiosco se apartan mucho de lo que hay. Si la flor o el hongo parecen demasiado cuento, se cambian solos, sin tocar lo demás.

### Las dos composiciones, como se escogieron
El reino lleva un árbol arriba y el volcán, cinco en el borde. Por eso aquí no hay cerro: **la montaña es el árbol**. Las raíces son la falda, el tronco es la pared y las ramas, las terrazas.

- **A, la ceiba hueca.** El camino sube por el lomo de una raíz y entra al tronco, que está abierto por delante como una ojiva de 27 m. Adentro hay tres rampas: la primera por delante, la segunda más atrás y la tercera pegada al fondo. Como cada una queda detrás de la anterior, ninguna tapa a quien sube. Sale a la rama grande de la derecha, regresa por otra, cruza la corteza sobre repisas de hongo y llega a la horqueta. El río nace en un ojo de agua dentro del hueco.
  - **Campamentos:** una casa hecha en un tronco caído, al pie (100 mil); tres nidos colgantes, tejidos y con ventana (un millón); la flor de la ceiba, cerrada de día y abierta y con luz de noche, como la de verdad (diez millones).
  - **De noche:** tres faroles alumbran el hueco por dentro y la luz se apaga hacia la boca.
- **B, la ceiba de los pisos.** El tronco va a la derecha y echa hacia la izquierda tres ramas larguísimas, una encima de otra. Se sube por una raíz que baja de la punta de la primera, se va de rama en rama, y de la primera a la segunda se sube por dentro del tronco, de puerta a puerta. Son 35 m con la regla de las puertas (`ocultos`): ningún saldo deja a «Tú» adentro.
  - **Campamentos:** la casa donde se guarda el algodón de la ceiba, con sus canastos (100 mil); un rancho de palma con dos hamacas (un millón); un nido grande, mullido con ese algodón (diez millones).

| | Hoy | A, la hueca | B, la de los pisos |
|---|---|---|---|
| Camino | 178 m | 289 m | 304 m, con 35 m entre puertas |
| Cara de «Tú» entera, monitor / teléfono | 100 / 100 %, la pulida | 99 / 99 % | 99 / 98 % |
| Campamentos y meta, de 8 puntos del cuerpo a la vista (monitor) | | 8, 8 y 7 | 8, 5 y 6 |
| Lo más empinado | | 34° | 30° |
| Llamadas a 1920, día / noche | 238 / 242 | 231 / 235 | 230 / 234 |
| Triángulos a 1920, día (miles) | 3768 | 3610 | 3618 |
| Llamadas en el teléfono, día / noche | 211 / 218 | 196 / 206 | 195 / 205 |
| Triángulos en el teléfono, día (miles) | 3316 | 3108 | 3115 |

Esa tabla es de antes de las cuatro notas. El cuerpo iba cocido (`node cuece.mjs ceiba-a 0.08`): de 74 mil triángulos queda en 33 mil en la A, y de 62 mil en 32 mil en la B. A cambio, la escena baja unos 250 KB más; con 0.16 bajaría la mitad, y hay que mirar si se nota.

### Lo que le critiqué a cada una
- **A.** En negro el hueco no se ve: se reconoce el árbol, no la subida. El campamento de 100 mil está en el suelo y no en el árbol, y su bandera va contra los árboles y no contra el cielo. La copa es una franja pareja, sin claros. El hueco es grande: si se le pone más cosas, deja de leerse el camino.
- **B.** El camino va de lado a lado, como en la montaña de hoy. La primera rama, con las raíces que la sostienen, recuerda a un puente. De noche se prende menos que la A. El nido de arriba se ve chico en el teléfono. De cerca, el algodón de los canastos parece piedra blanca.
- **Las dos.** La corteza es clara para que se lea; una ceiba joven es más verde y lleva espinas en el tronco, y eso podría ser su detalle propio.

**Por qué la A.** Es la que más se siente ceiba: las raíces son la montaña, se sube por dentro sin dejar de verse, y de noche el árbol entero es un farol. Le pasaría la casa del algodón de la B, puesta en una raíz, para sacar los 100 mil del suelo.

### Lo que se midió y lo que no
- «Tú» se miró en seis puntos de cada camino a 1920 y en dos a 390. La primera subida de la A era un caracol y la vuelta de arriba le tapaba la cara a la de abajo (87 %); con las tres rampas quedó en 99 %.
- Las dos se miraron dentro de la app a 1920 y a 390, a las 9:30, con un saldo de ejemplo. En la A, la rama de la izquierda quedaba debajo del saldo y el botón de los sats tocaba a los tres: se acortó la rama y se corrieron tres metros. Los rótulos se colocaron en las dos (`RETULOS`).
- El globo de los paseos rozaba el techo de la casa de los 100 mil en la A, y las cabinas del teleférico, el suelo. Se abrió la vuelta y se subió el cable: ahora quedan 5.7 m y 60 cm (hoy, 40 cm).
- La copa y la flor de la A se miraron en cuatro cuadros seguidos, y los campamentos, de cerca y de lado.

## 17. Un día de los tres hermanos: la ficha del lote

Idea del dueño (26 de diciembre), para todos los mapas: que los tres osos de la cumbre anden por el mapa y por el valle. **Aprobado ese mismo día, con el atajo incluido.** Es un lote aparte, después del mundo remendado, y vale para el valle de siempre, el reino, el remendado y los mapas que sigan. Las viñetas son bocetos: en la app no ha cambiado nada.

**Segunda vuelta, el mismo día**: cinco arreglos y todo medido con números. Lo que cambió está en «Las cinco correcciones de la segunda vuelta»; las cuentas, en «Las patas, medidas» y «Los caminos, medidos».

**Dónde está.** `guion-hermanos.mjs`: cada escena es una función del tiempo, casi como las pide `momentos.js`. `hermanos.mjs`: los cuerpos de pie y los gestos nuevos. `montes/hermanos-cosas.js`: sus objetos. `caminos-hermanos.mjs`: por dónde caminan de una escena a otra. Tomas: `tomas/hermanos-hoy.json`, `-reino.json` y `-volcan.json`. Vestidos: `h-siempre` (el valle tal como está en la app), `h-reino` y `h-volcan`.

### Quién es cada uno

| Quién | Cómo se mueve | Dónde va |
|---|---|---|
| El guía, el mayor | Despacio, con pasos largos; casi siempre lleva algo | De último: mira que no falte nadie |
| El de la camisita | Brinca mientras espera; prueba lo que ve hacer | De primero |
| El chiquitín | Se queda atrás, levanta los brazos para que lo carguen, se duerme donde le toca | En medio, o a hombros del guía |

### El horario

Las horas y los gestos se escriben una vez. Cada mapa solo dice los lugares. Lo del remendado es propuesta: no está dibujado.

| Hora | Hasta | El valle de siempre | El reino | El remendado | El volcán |
|---|---|---|---|---|---|
| 5:45 | 7:15 | Despiertan en la nieve | En el balcón de los libros | En el hombro del rey | En su cornisa |
| 7:30 | 8:15 | Saludan a «Tú», en el camino | Lo mismo | Lo mismo, sobre el hilo | En el puesto más cercano |
| 8:30 | 9:45 | **El muelle**: se les va el pescado de la cubeta | **La ronda**, detrás del guardia | El telar | **Las pozas** |
| 10:00 | 11:15 | **La escuela**: ¿cuánto creció el chiquitín? | La puerta del castillo | Las capitas tendidas | El patio del café |
| 11:30 | 12:00 | Reparten las cartas | Reparten las cartas | Reparten las cartas | Llevan el café al tren |
| 12:15 | 13:15 | Comen en la plaza | igual | igual | igual |
| 13:30 | 14:45 | La siesta, con la abuela | igual | igual | igual |
| 15:00 | 16:45 | El gato, sobre el mural | El gato, sobre el pozo | El gato, en un carrete | El gato, entre el café |
| Una hora antes de que se vaya el sol | al oscurecer | **La playa** | Lo alto del castillo | El borde del mundo | El borde del cráter |
| 19:30 | 20:30 | El cuento, en la nieve | El cuento, en el balcón | El cuento, en el hombro | El cuento, en la cornisa |
| 21:00 | 5:45 | Duermen en su manta | igual | igual | igual |

En negrita, la escena propia de cada mapa. Comer y dormir la siesta es la misma escena en todos: la plaza está en el mismo sitio. Entre una hora y la siguiente van caminando.

### Las escenas, una por una

La talla: **G**, de grandes (6.7, 5.4 y 4.5 m, la de la cumbre de hoy); **V**, la de los vecinos (3.5, 2.85 y 2.4).

| Escena | Quién hace qué | Talla | Sitio en el valle de siempre |
|---|---|---|---|
| `despiertan` | El guía se estira; el de la camisita ya brinca; el chiquitín sigue acostado, con almohada y cobija | G | El alero de nieve, en su rellano |
| `saludan` | El chiquitín, a hombros. Los tres saludan a «Tú» desde el camino | G | A 5 y a 10 metros delante de «Tú» |
| `pesca` | El de la camisita cuenta de qué tamaño era; el pescado salta de la cubeta y se va; el chiquitín levanta los brazos | V | El muelle, con el pescador |
| `escuela` | El chiquitín, contra la raya de la puerta; el guía marca con un lápiz; el otro se mide solo | V | La puerta de la escuela |
| `cartero` | El guía carga el paquete, el de la camisita toca la puerta, el chiquitín pide que lo carguen | V | La calle de atrás, en la casa de la puerta morada |
| `comen` | Tres en la banca; la panadera les trae el pan que les guardó | V | La plaza |
| `siesta` | El chiquitín se duerme con la abuela; el guía le ayuda al cartero; el otro juega con los oseznos | V | La banca bajo la ceiba |
| `gato` | Lo buscan por todos lados menos arriba | V | El mural |
| `atardecer` | El chiquitín, a hombros; el de la camisita, por fin quieto. De espaldas | V | La arena de atrás, entre dos palmeras, con el faro enfrente |
| `cuento` | El guía lee; el chiquitín no llegó al final | G | El rellano |
| `vacia` | No están: la manta, las tazas, el farol, la tablita con tres huellas y un oso de nieve con bufanda | – | El rellano |

**Una escena que es solo del volcán: `playa`, a las 11:30** (26 dic). Bajan del tren del café en la playa negra y hacen este mismo volcán en arena: el guía le da forma, el chiquitín le echa el agua con su cubeta y, cuando rebosa de poza en poza, el de la camisita salta. Tiene sus maquilishuats de flores y su bandera. Talla V. La toma está en `guion-hermanos.mjs`; las piezas, en `montes/hermanos-playa.js`, y solo se cosen en `h-volcan`: **a los otros mapas no les cambia nada**. Foto: `pagina/img/v-playa-tres.webp`.

### El atajo

Arriba miden casi el doble que abajo. **No se encogen a la vista**: entran de grandes por una puerta y a los pocos segundos salen, ya chicos, por otra. Las dos tallas nunca van en el mismo cuadro.

| Mapa | Por dónde entran | Por dónde salen |
|---|---|---|
| El valle de siempre | Una trampilla de tablas en su nieve, que se abre sola cuando llegan y se cierra detrás del último: brincan de uno en uno, por el lado de adelante | **La bodega de la cabaña**, un arco de piedra al pie de su terraza |
| El reino | La escalera de adentro de la torre de los libros | La puerta de la misma torre, en la calle |
| El remendado (propuesta) | Un bolsillo en el hombro de la capa | Otro bolsillo, en el barrio |
| El volcán | El tubo de lava: se tiran sentados | Otra boca, **al lado de la escuela** |

- **La regla de «Saludan»** (nueva): el de la camisita, a 5 metros de camino delante de «Tú»; el guía, con el chiquitín a hombros, a 10. Vale para cualquier saldo y para cualquier mapa: en el camino el suelo es parejo y nadie tapa una bandera. Con menos de 10 metros por delante (cerca de la cumbre), van detrás de él.
- **La regla de la talla.** Junto a «Tú», en su rellano, en las pozas y en el borde del cráter, siempre G. Junto a un vecino, en la plaza, el prado, la playa, la calle del reino y el castillo, siempre V.
- **Si «Tú» está cerca de la salida** (menos de 15 m: en el valle de siempre pasa con el saldo alrededor de los 100 mil), no la usan: aparecen caminando por detrás de las casas.
- En las Gemínidas (532) hoy bajan achicándose por el camino. Con esto, bajarían también por el atajo.
- De la bodega a la plaza, al muelle o a la escuela van a pie, por los caminos de `camina.js`.

### Lo que hay que cuidar

- **La cumbre sola.** Se quedan sus cosas y quien cuida: el oso de nieve, en el valle de siempre; el torogoz, en el volcán. La tablita dice por dónde anda cada uno.
- **«Cumbre» en la barra** sigue llevando a la cumbre. Si andan abajo, el cartel lo dice y un segundo toque lleva a donde están. **«Sentarse con ellos»** (553) sigue en la cumbre: si no están, el sitio queda libre, como ya dice el cartel la noche de las Gemínidas.
- **Quién va primero**: la meta cruzada, las fiestas, la acampada, las visitas y las Gemínidas. Ellos son vida diaria, lo último de la lista. Si empieza algo de eso, vuelven por el atajo.
- **En la plaza no se suma gente**: cuando comen o duermen la siesta, son tres de los que caben, no tres de más.
- **Si el saldo baja**, su día no cambia: sale del reloj. «Tú» queda más abajo, y lo saludan desde el puesto que le quede cerca.
- **Con lluvia**, la mañana es en el portal y el cuento, más temprano y bajo techo. De Jueves y Viernes Santo quedan los ratos tranquilos: saludar, comer, la siesta y el atardecer.
- **La ropa**: el guía, su suéter y su banda; el de la camisita, solo su camisita; el chiquitín, nada. Un sombrero por oso: la corona de papel es solo de la escena del castillo.
- **No se guarda nada**, no cambia ninguna cuenta y la tablita no dice nada del saldo ni de quién mira.

### En qué orden

Tres PR. Hasta el tercero no se ve nada: las escenas solo salen con `?hermanos=1`.

| PR | Qué lleva | Cómo se sabe que está |
|---|---|---|
| **A. Lo común** | Los cuerpos de pie, los dos gestos, el horario, el atajo y el valle de siempre con sus once escenas | La cumbre de hoy, idéntica punto por punto a las 14:00 sin la bandera; `movimiento.mjs --fino` de cada escena |
| **B. Los otros mapas** | Los lugares del reino y del remendado | `MUNDO=reino` y `MUNDO=remiendo`, las mismas pruebas. El volcán trae los suyos cuando le toque |
| **C. Que se note** | El cartel de «Cumbre» y su segundo toque, el Modo ambiental, la tele, los clips, «Qué hay de nuevo» y su documento | El dueño lo mira un día entero en su monitor y en su iPhone |

### De qué archivo a cuál

En `main` cada mapa tiene su carpeta (650): lo común va en `valle3d/fuente/` y lo de cada uno, en un archivo con el mismo nombre dentro de su carpeta.

| Del boceto | A `valle3d/fuente/` | Qué es |
|---|---|---|
| `guion-hermanos.mjs`: `uno`, `sentado`, `ARRIBA`, `ABAJO`, `HOMBROS`, `ARROPADO`, `SIESTA`, `VOLCAN.comen` | **`tres.js`**, nuevo | El horario, las tallas, el atajo y lo que se repite. Recibe el reloj y dice quién va dónde |
| `HOY` y `ATAJO_HOY` | **`tres-lugares.js`**, nuevo | Los sitios y las cámaras del valle de siempre |
| `REINO` | `reino/tres-lugares.js` | Los del reino. Toma el lugar del anterior al compilar |
| – | `remiendo/tres-lugares.js` | Los del remendado, por dibujar |
| `montes/hermanos-cosas.js` | `tres-cosas.js`; la bodega, a `ladera.js`; la boca de lava, a la carpeta del volcán | Los objetos. **Ojo con los nombres**: ya hay una `cobija` y un `lapiz` en `enseres-ano.js`, en medidas de oso |
| `hermanos.mjs`: `osos.js` | `osos.js: guia, camisita` | Un segundo dato, `sentado`. El de hoy no cambia. El chiquitín de pie ya existe: `andariego` |
| `hermanos.mjs`: `gestos.js` | `gestos.js` | `sienta` y `patalea` |

Lo que ya hay y habrá que tocar:

| Archivo | Qué |
|---|---|
| `vida.js` (`pon('guia'…)`, `conNieve`, `h.brinca`) | Dejan su puesto cuando el horario lo dice. Las bolas de nieve, solo si están |
| `momentos.js: ARRIBA` | Hoy los aparta de la plaza. Pasa a preguntar si están arriba |
| `montar.js: sitios` | Los cuenta cuando andan abajo, para que nadie les pase por encima |
| `en-rueda.js`, `geminidas.js` | Solo si están arriba; las Gemínidas, por el atajo |
| `camina.js` | Cinco ramales nuevos; sus recodos los da `caminos-hermanos.mjs` |
| `caras.mjs`, `movimiento.mjs` | Hoy los saltan. Que los midan |
| `app/static/recorrido.js`, `arriba-3d.js`, `director-camara.js`, `ambiente-3d.js`, `tele-3d.js` | El cartel de «Cumbre», el segundo toque y a dónde va la cámara |

### Los gestos

- **Nuevos**: `sienta` (se sienta en un borde, con las patas al frente) y `patalea` (las mueve). Ojo: `sienta` guarda dónde estaba la pata la primera vez; si se suma en cada cuadro, se despega.
- **Con lo que ya hay**: a hombros (`monta` y `sube`), alzar los brazos, señalar, asomarse, leer, barrer, cuadrarse y dormir (`duerme`).
- **Cosas nuevas**: la manta, la cobija y la almohada, la tablita, las tazas, el oso de nieve, la trampilla, el alero y sus gradas, la sombra de las patas, la bodega, el pescado, el lápiz, la mesa de pupusas, la banca, la corona de papel, la escoba y el libro grande.

### Lo que cuesta

Los osos no cuestan más: son los mismos tres cuerpos de hoy, en otra parte. Lo nuevo son sus cosas.

| | Triángulos |
|---|---|
| Lo que se queda arriba: manta, tazas, tablita, oso de nieve, trampilla, alero y gradas (14 llamadas) | 57 mil; el alero y las gradas, 8 |
| La bodega de la cabaña (3 llamadas) | 7 mil |
| Cada boca de lava (2 llamadas) | 3 mil |
| La cobija con que duerme el chiquitín | 10 mil; se puede dejar en la mitad |

| La escena más cargada de cada mapa | Llamadas | Triángulos |
|---|---|---|
| El valle de siempre (comen) | 186 | 2.98 M |
| El reino (la siesta) | 182 | 3.29 M |
| El volcán (el patio del café) | 214 | 3.26 M |

Son conteos de las láminas a 1600 × 900. Todas caben en los 3.6 millones y las 320 llamadas. **La portada del volcán, no**: con sus bocas llega a 3.76. **Descarga**: unos 12 KB comprimidos entre escenas y objetos, una sola vez para todos los mapas. Falta medirlo todo en vivo, dentro de la app.

### Las cinco correcciones

| Qué estaba mal | Cómo quedó |
|---|---|
| El chiquitín dormido flotaba en «Despiertan» y en la siesta | Acostado de lado, con almohada y una cobija que cae hasta el suelo. En la siesta, la banca es más honda y se apoya de verdad |
| En «Saludan» del reino salían chicos junto a «Tú» | De grandes, delante de la casa de la guardia |
| En la calle del reino se veían chicos y el murete les tapaba los pies | La ronda pasó a la curva del pozo, que no tiene murete, con la cámara más cerca. Las cartas se miran desde más arriba: ya se les ven las patas a todos |
| La boca de abajo del atajo quedaba en un prado vacío | Al lado de la escuela, entre sus piedras |
| El volcán tiene que soltar cien mil triángulos antes de recibirlos | Sigue pendiente: va con los arreglos del volcán |

### Las cinco correcciones de la segunda vuelta

| Qué estaba mal | Cómo quedó |
|---|---|
| En las fotos de arriba, el guía parecía parado en el aire | Los tres pisan un **alero**: una repisa de roca con su nieve, de 11 × 9 metros, pegada a la ladera. Es una pieza aparte: **el terreno y la forma de la montaña no cambian**. El arroyo sale de una grieta a su pie. Cada pata lleva su sombra (`sombraDePies`) |
| En «Saludan», el de la camisita estaba suspendido delante de la loma | Están en el camino, delante de «Tú». Las patas, a 5 y a 11 cm dentro de las losas |
| La trampilla sola parecía un aro | Cerrada, con sus dos hojas de tabla, su argolla y la nieve barrida alrededor. Solo se abre mientras pasan |
| En «Saludan», el guía tapaba la bandera de la cabaña | Queda libre, entre los dos |
| En la puerta del castillo, el guía parecía apoyado en un farol | Se corrió dos metros y el farol quedó aparte, en su sitio |

En el reino, «Saludan» también pasó al camino, y ya no hace falta talar los pinos de la casa de la guardia.

### Las patas, medidas

`PIES=1 node bocetos.mjs postales h-siempre tomas/hermanos-hoy.json <carpeta>` baja un rayo desde cada pata y da los centímetros. **Con más de 6, vuela; con menos de −12, está hundida.** Antes había patas a 44 cm en el aire y a 105 bajo tierra.

| Escena | El valle de siempre | El reino |
|---|---|---|
| `despiertan` | guía −5; el de la camisita, 15: está brincando, con su sombra en el suelo | sin dibujar |
| `saludan` | guía −5; camisita −11 | guía −5; camisita −11 |
| `pesca` / `ronda` | camisita −8; chiquitín 3; guía sentado, −6 | guía −5; camisita −8; chiquitín −7; guardia 7 |
| `escuela` / `castillo` | guía −5; chiquitín −7 y −12; el de la camisita brinca bajito: −13 y 18 | guía agachado, −17; camisita −8; chiquitín −7 |
| `cartero` | guía −1; chiquitín −8; el de la camisita brinca: −16 y −1 | guía caminando, −2 y −20; chiquitín −7; camisita 1 |
| `comen` | sentados: de −5 a 1 | igual |
| `siesta` | chiquitín −3; guía caminando, −6 y −15 | igual |
| `gato` | guía 3; camisita, agachado en la cuesta, −7 y −15; chiquitín −17 y 5 | guía −6; camisita −9; chiquitín −7 |
| `atardecer` | sentados: 1 y 1 | sentados: 0 y 0 |
| `cuento` | sentados: de −2 a 1 | sentados: de 0 a 1 |

**Dos reglas que salieron de aquí, y que ahorran el problema entero:**

1. **En el camino, lo que se pisa está unos 40 cm por encima de `enLargo(s).p.y`** (la losa o el asfalto van encima de la línea). En el prado y la plaza, `suelo(x, z)` acierta a 1 o 2 cm.
2. Una pata bien puesta queda entre −5 y −10: la suela se hunde un poco. Con 0 exacto ya parece que flota.

### Los caminos, medidos

`node caminos-hermanos.mjs hoy` (o `reino`): mira la escena de verdad, busca por dónde se pasa y vuelve a recorrerlo con rayos. Dice los metros, el tiempo, la cuesta, los escalones, lo que estorba y el techo; y los recodos, listos para `camina.js`. A 1.3 m por segundo los de abajo, que es el paso del chiquitín, y a 2.4 de grandes.

| El valle de siempre | Metros | Tiempo | Cuesta mayor | Por dónde |
|---|---|---|---|---|
| Su nieve → «Tú», con 100 mil | 82 | 34 s | las gradas | Las gradas y el camino |
| Su nieve → «Tú», recién salido | 146 | 1 min 01 s | las gradas | Lo mismo |
| La bodega → el muelle | 112 | 1 min 26 s | 24° | **Ramal nuevo** hasta el prado; de ahí, el de siempre |
| El muelle → la escuela | 73 | 56 s | 35° | Los de hoy, por el puentecito |
| La escuela → las cartas | 61 | 47 s | 37° | **Ramal nuevo**, por detrás del pueblo |
| Las cartas → la plaza | 37 | 28 s | 7° | **Ramal nuevo**, por el callejón |
| La banca → la siesta | 5 | 4 s | 1° | La plaza |
| La siesta → el mural | 74 | 57 s | 30° | Los de hoy |
| El mural → la salida del tren | 63 | 48 s | 32° | **Ramal nuevo**, por detrás del pueblo |
| La salida del tren → la bodega | 51 | 39 s | 21° | **Ramal nuevo** |

| El reino, todo por la calle | Metros | Tiempo | Cuesta mayor | Techo más bajo |
|---|---|---|---|---|
| La torre → «Tú», en la entrada (grandes) | 179 | 1 min 14 s | 31° | 10.4 m: el guía mide 6.7 |
| La torre → el pozo | 59 | 46 s | 20° | – |
| El pozo → el castillo | 78 | 1 min | 20° | 11 m |
| El castillo → las cartas | 56 | 43 s | 20° | 10.9 m |
| Las cartas → la plaza | 251 | 3 min 13 s | 39° | 7.4 m |
| La plaza → el pozo | 229 | 2 min 56 s | 40° | 7.4 m |
| El pozo → lo alto | 125 | 1 min 37 s | 34° | 10.7 m |
| Lo alto → la torre | 66 | 51 s | 34° | 10.7 m |

Entre una escena y otra hay 15 minutos: **sobra tiempo en todas**. Que salgan justo para llegar, no al terminar la anterior. Con «Tú» recién salido, volver a su nieve y bajar por el atajo son dos minutos.

**Lo que se encontró al medir:**

- **De su nieve al camino no se podía pasar**: hay un lomo de roca de metro y medio. Ahora lo cruzan seis **gradas de nieve** (`gradasDeNieve`), también en pieza aparte. Cada una sube un metro, que para el guía es como un escalón de 25 centímetros para una persona.
- **A la playa no se llega a pie**: está detrás del viaducto, al otro lado del agua. Se hace como los vecinos en los días de playa ([554](../../campamentos/554-un-dia-en-la-playa.md)): salen del pueblo caminando y, cuando ya nadie los ve, aparecen allá por el lado del túnel. El tren tarda 64 segundos en dar la vuelta. Para volver, al revés.
- **En la calle del reino, un toldo del mercado se mete en el camino**, en el metro 175: pasa a 1.25 m de la calle, a la altura de la barriga. **«Tú» también pasa por ahí.** Está en el boceto y el código del mercado en `main` es el mismo (`reino/casas.js: mercado`): hay que mirarlo en la app. Con correr el tercer puesto unos metros basta.
- **A la entrada del reino hay un escalón de unos 75 cm**, en el metro 94, donde el sendero del prado se vuelve calle. Pide dos gradas.
- En los prados hay matas y flores de hasta 50 cm. No estorban, pero las patas de los chicos se esconden un momento.

### Lo que les critico

- Las gradas de nieve, vistas de frente, parecen postes. Se leen mejor desde el camino.
- En la foto de «Saludan» del reino, el murete les tapa las patas a los tres. Pisan bien (−5 y −11), pero no se ve.
- En el muelle van cuatro osos en diez metros. Cabe, pero justo.
- El reino sigue sin viñeta de despertar ni de comer.
- En las cartas del reino, la cámara alta enseña más techo que calle.

### Lo que salió al verlo en movimiento

En la foto no se notaba, y quedó corregido: el guía le tapaba la cara al de la camisita en el muelle y en la trampilla; al entrar en la boca de lava, la cabeza se apagaba a anillos; el farol del guardia le cruzaba la cara al voltearse; en la playa, la manta volaba sobre el agua, y en «Despiertan», el farol tapaba al chiquitín.

### Sin comprobar

- Los caminos están medidos, pero **nadie los ha visto caminarlos**: falta la tira de cada uno y los cruces con los vecinos.
- Las gradas de nieve, en movimiento.
- El volcán, ni las patas ni los caminos: se miden cuando le toque.
- La sombra de las patas, de noche y con lluvia.
- Las demás escenas en movimiento: en tira solo se miraron cinco (el muelle, los dos atajos, las pozas y la ronda).
- La lluvia, la noche completa, el teléfono, y la fluidez con tarjeta gráfica.
- El remendado: su columna es propuesta y no se ha dibujado.

## 18. El mundo remendado: la ficha del lote

**La forma está cerrada y esta ficha, aprobada** (26 dic 2026). El orden queda así: el reino, **el mundo remendado**, los tres hermanos (apartado 17), las islas del cielo A, el volcán C, la ceiba A, y después los demás. Vestido: `m-remiendo-a`. Las medidas de abajo son de esa versión, contra el valle de hoy.

**La idea, en dos frases.** Varios mundos chocaron y alguien los cosió: cada pedazo de la montaña es de un mapa, y entre uno y otro corre una costura de luz verde. La montaña es la capa de un rey de hierro, un oso sentado, y «Tú» subes cosiendo: el camino es el hilo.

**Los bocetos no son la app.** Son parches de texto sobre el `valle3d/fuente` de antes del lote 20. En `main` ese código ya está repartido en mundos ([650](../../campamentos/650-los-mundos-del-valle.md)), así que los parches no entran tal cual: se pasan a su archivo, con esta tabla.

### Qué se construye, en corto
- Un mundo más, `remiendo`, con el mismo mecanismo del reino: su carpeta `valle3d/fuente/remiendo/`, su `valle-3d-remiendo.js` y su `remiendo.bin`. Se ve con `?mundo=remiendo`.
- **No se guarda nada, no cambia ninguna cuenta y ningún lugar se muda.** Todo sale de las compras y del reloj.
- Si el saldo baja, pasa lo mismo que en los demás mapas: «Tú» queda más abajo, el hilo se apaga hasta ahí y el otro mundo se aleja un poco.

### En qué orden, y qué se ve en `main` en cada paso
Cuatro PR, para poder mirar cada uno. **Hasta el D, la familia no ve nada nuevo**: solo quien entre con `?mundo=remiendo`. Cada paso es un commit que deja las pruebas en verde.

| PR | Pasos | Qué es |
|---|---|---|
| **A** | 1 y 2 | Lo común |
| **B** | 4 a 8 | El mundo |
| **C** | 9 a 11 | La gente, las fiestas y lo que falta |
| **D** | 12 | El día del cambio, solo después de que el dueño lo pruebe |

| Paso | Qué lleva | Cómo se sabe que está |
|---|---|---|
| **1. Lo que ya es de dos mundos** | Pasar de `fuente/reino/` a `fuente/` lo que usan los dos: `cuaja.js`, `cocido.js`, `canteria.js` y las piezas de casa. Hace falta: desde `remiendo/` no se puede pedir `../reino/x.js`, porque ese archivo busca `./util.js` en su carpeta y ahí no está (`mundos.mjs`, solo resuelve lo del mundo que se compila) | El reino, idéntico punto por punto |
| 2. La malla apretada | El formato nuevo de `cuece.mjs` y `cuaja.js` (abajo, «El peso») | `reino.bin` también adelgaza, y el reino se ve igual |
| 3. El rumbo de «Tú» | **No va en este lote: ya vendrá de `main`.** El salto existe hoy («Tú» se voltea de golpe en seis sitios del valle de siempre y en ocho del reino), así que lo arregla la sesión del reino con `montes/remiendo-rumbo.js` y su prueba | Al empezar, comprobar que ya está |
| 4. El cuerpo y el camino | `mundo.js`, `forma.js`, `monte.js`, `tela.js`, `capa.js`, `sendero.js` | `MUNDO=remiendo node tests/la_subida.mjs` |
| 5. El rey y sus campamentos | `rey.js`, `campamentos.js`, `postes.js`, los letreros y el teleférico | Los tres campamentos de frente, desde las dos cámaras |
| 6. El cielo | `otro-mundo.js` (la rasgadura, el mundo que viene, los cinco pedazos) y `borde.js` | Nunca tapa el saldo ni la bandera, al pie y en la cumbre |
| 7. El pueblo | `aldea.js`, `tintes.js`, el tren, la escuela y su patio | Las escenas de la plaza de hoy, sin un guion tocado |
| 8. Los lugares | La playa, la laguna, la milpa, la cueva y la orilla | La tabla de los once lugares, uno por uno |
| 9. Las fiestas | `engalana.js`, con la tabla de la sesión de los osos | Las ocho medidas, y cada una a su hora |
| 10. Los diez | `gente.js`, `cosas.js` y sus momentos | `caras.mjs --todo` y `movimiento.mjs --fino` de cada uno |
| 11. Lo que falta | La lista de más abajo | |
| **12. El día del cambio** | Las fotos, la foto fija, los textos y «Qué hay de nuevo», como en el [656](../../campamentos/656-el-dia-del-cambio.md). Antes, el dueño lo prueba en su monitor y su iPhone | Lo enciende una línea de `server.py: MAPAS` |

### De qué archivo a cuál
`node a-fuente.mjs m-remiendo-a <carpeta>` escribe los 30 archivos de `valle3d/fuente` ya cambiados: sirve para comparar, no para copiar.

| Del boceto (`montes/`) | A `valle3d/fuente/remiendo/` | Qué es |
|---|---|---|
| `remiendo-a.js`, `cuerpo-comun.js`, `remiendo-comun.js` | `forma.js` | El cuerpo: trono, capa, capucha, manga y palma; el camino y los rellanos |
| De `terreno-comun.js`, lo que usa la forma | `monte.js` | La montaña para el terreno, con los mismos nombres que `../monte.js`. `OCULTOS` lleva la cadena: de 214 a 248.6 m |
| `remiendo-tela.js` | `tela.js` | De qué mundo es cada punto, su dibujo y su costura. Una sola cuenta para la capa y para el suelo |
| `remiendo-a-piezas.js` (64 KB) | `capa.js`, `rey.js` (trono, máscara, prendas), `campamentos.js` (taller, esfera, cumbre), `retazos.js` (lo pequeño de cada mundo, la ciudad, la cascada, las puntadas), `portales.js` | Una función por pieza: ya vienen separadas por dentro |
| `remiendo-camino.js` | `sendero.js` | El camino, con el piso de cada mundo, y el hilo que se cose hasta «Tú» |
| `remiendo-cielo.js`, `remiendo-borde.js` | `otro-mundo.js`, `borde.js` | El cielo roto y el fin del mar |
| `remiendo-pueblo.js` | `aldea.js` | Un barrio de cada mundo alrededor de la plaza de siempre |
| `remiendo-playa.js`, `-laguna.js`, `-milpa.js`, `-cueva.js` | `lugares-cosidos.js`, una función cada uno | Los llaman `playa.js`, `laguna.js`, `temporada.js` y `cueva.js` |
| `remiendo-orilla.js`, `remiendo-orilla.mjs` | `ribera.js` y, para los ocho lugares, `lugares-orilla.js` | La orilla |
| `remiendo-fiestas.js` | `engalana.js` | Las fiestas en la montaña. El hilo cambia de color con `uHiloA`, `uHiloB` y `uHiloC` |
| `remiendo-rumbo.js` | **a lo común**, por la sesión del reino: `terreno.js` y `vida.js: ponTu` | Hacia dónde mira «Tú» |
| `cuaja.js`, `cuece.mjs` | **a lo común**: `cuaja.js`, `cuece.mjs` | La malla apretada |

En `remiendo.mjs` están los demás cambios, que son de unas líneas: los colores van a `tintes.js`; los rótulos, el cable, los letreros, el gato, el huerto y el color del suelo, a `mundo.js`. `AHORROS` conviene llevarlo a lo común: quita del espejo del agua lo que nunca se ve en él y son 480 mil triángulos menos.

### Qué se reutiliza
- **Del reino**: el mecanismo de mundos, la cocción, `piedra`, sus casas, sus banderines, el juego de piezas de las fiestas medianas (`reino/enseres.js`) y las herramientas de fotos.
- **De las islas**: las casas del puerto. Como este lote va antes, **las trae él**: solo las piezas que usa (`cielo-a-puerto.js`).
- **De hoy**: la plaza, las casas donde vive cada quien con sus puertas, los guiones, los vecinos, el tren, el faro y la orilla en su sitio.

### Lo que cuesta, contra el valle de hoy
**Dentro de la app** (`corre.mjs`, un día corriente), con el dibujo a distancia que ya hace sola. Hoy → el remendado:

| | 1920 × 1080 | 390 × 844 | 844 × 390 |
|---|---|---|---|
| Llamadas con sombras | 238 → **229** | 228 → **209** | 267 → **247** |
| Triángulos al abrir | 3.35 → **3.18 M** | 2.80 → **2.53 M** | 3.21 → **2.98 M** |
| Triángulos ya asentado | 2.17 → **2.11 M** | 1.83 → **1.72 M** | 1.97 → **1.84 M** |
| Memoria de las formas | 43 → 53 MB | 40 → 49 MB | 40 → 49 MB |
| Tiempo de armado, sin tarjeta gráfica | 3.0 → 3.9 s | 1.9 → 3.1 s | 2.1 → 2.7 s |

Al cerrar el valle se suelta todo: 0 geometrías y 0 texturas.

**Sin ese ahorro**, con la plaza llena (los conteos de las láminas): de día, 229 llamadas y 3.60 M; de noche, 233 y 3.42; al atardecer, 240 y 3.60; con lluvia, 236 y 3.39. En el teléfono, de 196 a 207 llamadas y 3.06 M. **El tope es 3.6 millones y 320 llamadas, y la portada lo cumple. Tres sitios se pasan. Bajarlos es condición para mezclar el PR donde va cada uno:**
- **La orilla**: el arco de las campanas llega a 4.02 M (4.26 en Navidad), las ninfas a 3.81, la escalinata a 3.76 y el vado a 3.76. Los otros cuatro caben. Lo primero: desde ahí la espalda del rey y los pedazos del fondo pueden ir en su versión sencilla.
- **La maqueta**, por tres de sus ocho lados: 3.62 a 3.64 M.
- **Tres fiestas**: Navidad, 3.74; Fin de Año, 3.71 (hoy la Navidad son 3.88), y Pascua, 3.66.

**Los diez no se suman a los vecinos: se turnan con ellos.** En la plaza hay tantos osos a la vez como hoy. Así caben en los 3.6 millones, sin contar aparte.

### El peso: de 251 KB de más a 118
Descarga comprimida, contra el valle de hoy: 672 KB hoy, **790 el remendado**. El tope pedido eran 120 de más.

| De dónde salía | Antes | Ahora | Cómo |
|---|---|---|---|
| Los cuerpos esculpidos (capa, máscara, manos, tela) | 171 KB | 41 | Otro formato: cada punto se guarda como lo que se aparta de donde lo pondrían sus vecinos, y las normales, como lo que se apartan de la cara. Y fuera los triángulos que nunca se ven |
| El dibujo de la tela, que iba tres veces | 7 | 2 | Una sola copia: el suelo la pide al camino |
| Las notas dentro de los sombreadores | 1.5 | 0 | Se quitan al compilar. Conviene en todos los mapas |
| El escultor, que ya no hace falta en el aparato | 1 | 0 | Solo viaja quien lee la malla |
| El código de las piezas | 71 | 75 | Crece por el lector del formato nuevo. Lo más grande: las piezas del rey (18), el cielo (9), la orilla (7), el camino (7), el pueblo (5) y las fiestas (4) |

`remiendo.bin` son unos 41 KB y va aparte, como `reino.bin`: **se pide a la vez que el código y, si no llega, queda la foto fija.** Quien ve otro mapa no baja nada de este. Con el mismo formato, calculo que `reino.bin` pasaría de 159 KB a unos 100; no lo he medido. Los diez suman 32 KB de código (medido en su rama): con todo junto serían 150 KB de más. **Decidido: los diez y las fiestas se piden aparte**, cuando toca su turno, y la portada se queda en 120 o menos.

### Los tres campamentos y la cumbre
La cifra, la altura y la bandera son las de siempre. **Nada se enciende por comprar: sale de la altura de «Tú»** (`uTu`).

| | 100k · El taller de costura | 1M · La palma | 10M · La punta de la capucha |
|---|---|---|---|
| Dónde | En la hebilla del cinturón, sobre el agua del regazo | En la mano abierta del rey, frente al cielo roto | En el pliegue más alto de la tela |
| Qué es | Un taller metido en el oro: carretes, tijeras colgadas, toldo de retazos, botones | Una esfera armilar que gira, con un mundo de retazos adentro, sobre su casita de hierro | Un mirador de tela con dobladillo de oro y nieve; la bandera, plantada en un botón cosido |
| Su mundo | El desierto y el mar, que se juntan ahí | El hierro del rey y el otro mundo enfrente | Todos: se ve la colcha entera |
| Antes de llegar | La luz del taller, baja; el camino, con tiza y agujeros | La esfera gira apagada | La nieve, sin huellas |
| Al llegar | Se enciende el taller y el hilo pasa por la hebilla | La esfera se prende, y el otro mundo ya va por la mitad de su tamaño | El hilo llega al botón y el otro mundo se ve del tamaño más grande |
| El gesto de «Tú» | Saca hilo de un carrete | Se queda mirando arriba | El de siempre en la cumbre |

- **«Tú», de frente**: en los tres campamentos, en las paradas y en las etapas mira a la cámara, como hoy. Entre una y otra puede ir de espaldas; la regla vieja (los noventa grados de tope) lo volteaba de golpe.
- **En 100k y en 1M, «Tú» se para a un lado**, para no taparles el taller, la esfera ni la bandera. El punto va en `suyo.para`. Ojo: al llegar, la app lo adelanta 4.5 m («pasado un refugio, ya no lo tapa»), y el punto de 1M ya lo descuenta.
- **En la cumbre**, se para a la derecha de la bandera, que le queda por encima de la gorra: se ven enteros los dos, en el monitor y en el teléfono.
- **Los tres amigos** van en el hombro izquierdo del rey, sentados.
- **Las etapas entre campamentos** (250k, 500k… 9M) llevan los letreros verdes con puntadas, a la orilla del hilo.
- Ya funcionan el hilo, que llega hasta «Tú», y el tamaño del otro mundo. **Lo demás de «antes» y «al llegar», y los tres gestos, es propuesta**: en el boceto el taller y la esfera se ven siempre igual.

### Los once lugares
Son los de la barra del Modo ambiental. La prueba fue siempre la misma: con solo ese recorte, ¿se sabe en qué mapa estás? Tomas: `tomas/remiendo-sitios.json`. Fotos, de día y de noche: `pagina/img/m-s-*.webp`.

| Lugar | Qué tiene de este mundo | Qué sigue como hoy | Qué le critico |
|---|---|---|---|
| **Plaza** | El piso, de siete retazos cosidos con luz; las casas, cosidas de techo a techo; el kiosco, de gajos. **Cámara nueva** | La iglesia, la fuente, la ceiba, los puestos y la gente | De día, los siete pisos se parecen entre sí: se distinguen más por la costura que por el color |
| **Escuela** | Tejas moradas, un prado que se acaba en el retazo del mar, tres portales que flotan y las capitas tendidas. **Cámara nueva**, más atrás, para que entren los portales | El mural, las rayitas de la puerta, los lápices | Con la cámara más atrás, el mural se lee un poco menos |
| **«Tú»** | La palma del rey, la esfera que gira y el otro mundo detrás. Es la mejor de las once | «Tú» y su cámara | Nada |
| **Cumbre** | El rey de cerca, los tres en su hombro y la bandera en su botón. **Cámara nueva** | Los tres | «Tú» no sale, salvo que ya haya llegado |
| **Cueva** | El forro de la capa: costuras de oro, el hilo que la cruza y un descosido por el que se ve otro cielo. **De día entra un chorro de luz; de noche, apenas la luna** | La forma, los cristales y quien lleva el farol | |
| **Milpa** | Un retazo de tierra cosido al prado, con un botón en cada esquina, y un espantapájaros con capa de parches | Las fechas, las matas y quien la trabaja | De noche queda oscura: solo se lee la costura |
| **Laguna** | Un pespunte alrededor, que de noche se enciende, y dos carretes en la orilla | El muelle, la barca y los patos | |
| **Playa** | Se acaba en el cielo: cinco pedazos por llegar, con sus hilos amarrados a tres argollas. Mesas y caracoles que son botones | Las palmeras, el ranchito, la vía | De noche, los botones casi no se ven |
| **Tren** | El túnel es un aro de luz: entra en un mundo y sale en otro. Vagones y techos, verde, azul y morado | La vía, el horario, el cafetal | |
| **Girar** | Los ocho lados vestidos: la espalda del rey es una catedral de hierro con su vitral | El recorrido de la cámara | El sol y la rasgadura van juntos: desde atrás hay menos cielo limpio |
| **Maqueta** | La colcha se entiende mejor que en ningún otro lado | La mesa y la madera | El otro mundo no sale en la mesa. Y se pasa del tope por tres lados |

**Lo que corregí al mirarlos**: la cueva, que se veía igual de día que de noche; la vista de la escuela, que no enseñaba lo suyo; unas puntadas que cruzaban por debajo del mural y parecían panes; la caseta de la estación, con la mitad de las tejas en rojo, y en «Girar», una mata suelta en el aire y la sierra del fondo, que flotaba con el borde cortado. Ese borde y esa mata **también le tocan a las islas**, que usan la misma sierra.

### La orilla
Los ocho lugares de siempre, con su nombre, su orden y su sitio. Cambia lo que son. Tomas: `tomas/remiendo-orilla.json`. Fotos: `pagina/img/m-o-*.webp`.

| Lugar | Qué es aquí | Qué se mueve |
|---|---|---|
| **El camino, los faroles y los letreros** | El camino va cosido con puntadas de luz; cada farol lleva por capucha una aguja; los letreros son verdes, con pespunte | La brasa de lo ya caminado, igual que hoy |
| **Mirador del faro** | **Un broche de oro** que se le cayó a la capa del rey. Se sube a mirar desde encima | |
| **Molino del río** | **Hila**: la rueda es de latón y del otro lado sale el hilo de luz, que se enrolla en su carrete | La rueda y el hilo |
| **El embarcadero** | **Un aro de luz** en el agua. Por ahí llega la vela, que viene de otro mundo | El velo del aro; la vela se mece |
| **La isla de las garzas** | **Flota**, con su árbol encima y la roca morada colgando, amarrada a la orilla | Sube y baja unos centímetros |
| **El vado** | **El agua cae de una rasgadura** del aire, con estrellas adentro. Cada piedra del paso es de un mundo distinto | La cascada |
| **Las ninfas** | **Botones de costurera** que flotan, cada uno con su puntada en cruz | Se mecen a destiempo |
| **El arco de las campanas** (4M) | **Un arco de arenisca** con una grieta cosida, cactos y sus cuatro campanas | Las campanas |
| **La gran escalinata** (4.5M) | **La colcha en escalones**: cada uno, dos retazos de dos mundos. Arriba, un templete con agujas | |

**Lo que les critico.** El arco es el que más pesa (4.02 M) y desde lejos se lee como de tablas, no de piedra. El mirador se ve chico en el teléfono. Los pinos de la orilla son los mismos en los ocho lugares: ahí cabe un árbol de cada mundo.

**Seis paradas propias, una por clase.** Es una propuesta: no hay nada modelado. Ninguna repite las 36 de hoy ni las seis de las islas.

| Clase | Lugar | Qué se ve | El gesto |
|---|---|---|---|
| Descanso | **El alfiletero** | Una loma de terciopelo con alfileres de cabeza de colores, altos como árboles, y uno acostado que hace de banca | Se deja caer de espaldas y la loma se hunde |
| Oficio | **El telar de los puentes** | Un telar al aire libre donde se teje, tabla por tabla, el puente que hará falta después | Pasa la lanzadera y el de enfrente se la devuelve |
| Viaje | **La parada de los dos relojes** | Un poste con dos relojes, el de aquí y el del mundo que viene, y un aro de luz del tamaño de una puerta | Mete la mano por el aro y la saca con nieve |
| Animales | **La gata y su ovillo** | Una gata enorme de retazos, dormida alrededor de un ovillo de luz. Tres gatitos se le enredan | Se sienta, y uno se le sube al hombro |
| Cruce | **El puente de cierre** | Un cierre metálico gigante sobre el agua: los dientes son los peldaños y el tirador va de barandal | Camina jalando el tirador, y el puente se cierra a su paso |
| Naturaleza | **El jardín de dos estaciones** | Una costura parte el prado: de un lado nieva y del otro hay flores | Un pie en cada lado, y atrapa un copo y un pétalo |

Hitos de etapa, después de la escalinata: **el dedal**, una torre de plata con su escalera por dentro, y **la gran puntada**, un arco de hilo de luz que cruza el lago.

Para que un lugar ya caminado no cambie de nombre, cada mapa necesita su propia lista, contada desde el turno en que se llegó a él, como quedó dicho en las islas.

### El otro mundo
Está en `montes/remiendo-cielo.js: OTRO`. Mide 13 m de radio con «Tú» al pie y 26 en la cumbre, y crece parejo con los metros andados. Es una sola llamada. De frente se queda quieto y, si la cámara le da la vuelta al valle, gira con ella: **nunca tapa la montaña**. En el teléfono baja a la derecha y es un 16 % más chico, porque arriba va el saldo. Es la montaña que sigue ([555](../../campamentos/555-la-montana-que-sigue.md)); el cielo verde que hoy se activa a mano en Historia ([501](../../campamentos/501-doomsday-en-3d.md)) tendría aquí su casa.

### Qué cambia en el teléfono
- La cámara es la de hoy, desde la izquierda y más alta. «Tú» se ve en el 99 % del camino; se esconde de los 148 a los 151 m, detrás de la mano.
- Los rótulos, en los dos tamaños (`remiendo.mjs: ROTULOS`): el de 100k, a la derecha de su bandera, sin taparla; en el monitor, el de 1M, a la derecha de «Tú» y contra lo oscuro del otro mundo. En el teléfono, el de 1M va arriba, pegado a la derecha, y el de la cima, a la derecha del asta. A 320 el de la cima se esconde antes que pisar el saldo, como hoy.
- La versión ligera de la app ya alcanza. No quita los campamentos, los diez, el hilo ni la bandera.
- **Por mirar en un aparato de verdad**: las hebras altas de las nubes, que en la pantalla chica se ven delgadas, y la máscara a 90 puntos de ancho.

### La gente
**El día de los diez ya está escrito y aprobado** en `remendado-guion.md`, en la rama `claude/bocetos-remendado-osos`: quién sale, a qué hora, dónde se para, qué hace y a qué vecino le toca descanso. Ahí están también sus archivos y sus clips. No se repite aquí. Las fiestas las cierra esa misma sesión, sobre las piezas de `montes/remiendo-fiestas.js`.

### Lo que falta modelar (paso 11)
1. Las casas de los vecinos que llegan con las etapas y las seis obras (`barrio.js`), cada una de un mundo. Hoy saldrían de teja.
2. Las seis paradas propias y los dos hitos de etapa, que están en la tabla de la orilla como propuesta.
3. El mural de la escuela, que en Semana Santa y Pascua sale en blanco.
4. El respaldo sin 3D: su foto fija por hora, como en el reino.
5. Los letreros y las paradas donde cada mundo cambia de piso: revisados en imagen los ocho lugares, no las etapas una por una.

### Qué pruebas hacen falta
- **Las del reino, con `MUNDO=remiendo`**: `la_subida`, `los_paseos`, `el_gato`, `la_maqueta`, `valle_3d` (con su parte de la orilla), `tele_3d`, `pelicula_3d`, `la_foto_fija` y `PESA=1 un_dibujo`. `el_reino.mjs` pasa a recorrer todos los mundos.
- **Cuatro nuevas**, y valen para todos los mapas:
  1. *El giro*: «Tú» no gira más de 65 grados por metro. Hoy el máximo aquí son 61; con el código de antes, 1,423.
  2. *La subida se anda*: ninguna cuesta de más de 25 grados sin escalón, y el camino nunca baja. Hoy, 25 justos.
  3. *Ningún saldo cae en la cadena*: 20,001 saldos, ninguno entre los 214 y los 248.6 m. La cruza andando, sin pararse.
  4. *El peso*: código y malla, no más de 120 KB sobre el valle de siempre, sin contar los diez ni las fiestas, que se piden aparte.
- `caras.mjs --todo` y `movimiento.mjs --fino` con los diez: es donde un disfraz puede chocar con otro o con lo que se lleva en la mano.
- El saldo no toca la montaña, con cualquier importe, en la portada y en la tele.

### Las reglas de `CLAUDE.md`
- «Nada sobresale contra el cielo»: aquí sobresalen la bandera, los dos picos del trono y la palma con su esfera. Nada más.
- «Un solo símbolo por campamento»: sigue. Taller, esfera y punta de la capucha.
- «La forma no cambia»: desde ahora la que no se toca es la de `remiendo/forma.js`.
- **Ningún nombre, logo ni emblema de nadie**, tampoco en los nombres de archivo. Los discos del rey van lisos.
- Siguen igual: los osos blancos con un solo sombrero, nada en SVG, nada de `Math.random` ni datos guardados, el sonido apagado al entrar, las tradiciones y la sobriedad del Jueves y el Viernes Santo.

### Sin comprobar
Los cuadros por segundo, el iPhone y la tele: aquí no hay tarjeta gráfica. El tiempo de armado sirve para comparar, no para prometer. La parte `orilla` de `tests/valle_3d.mjs` no se ha corrido con este mapa. El peso se midió antes de los últimos retoques (la cueva, la sierra del fondo y la cumbre), que son de pocas líneas.

## 19. El mundo remendado: lo que se le suma para el PR C

La ficha (apartado 18) no cambia. Esto va en archivos nuevos, cada bloque con su vestido encima del anterior. Son bocetos, como todo lo demás.

### Bloque 1: las seis paradas propias

Vestido `m-remiendo-p`; piezas en `montes/remiendo-paradas.js`, fotos en `tomas/remiendo-paradas.json` y tiras en `tomas/remiendo-paradas-tiras.json`. De día y de noche: `pagina/img/m-p-<lugar>.webp`; el gesto, en `m-p-<lugar>-tira.webp`.

| Parada | Lo que hace «Tú» | Millones de triángulos a 1920 |
|---|---|---|
| `alfiletero` | Se recuesta en el cojín y el sombrero se le resbala hacia atrás: le queda de almohada y se le ve toda la cara. Al pararse se lo acomoda con las dos manos. Las puntas van todas hacia adentro, también la del alfiler que sirve de banca | 3.03 |
| `telar` | Se pasa la lanzadera con el carpintero, de mano a mano; el tejido es una tabla del puente | 2.86 |
| `relojes` | Mete la mano por el aro y la saca con nieve | 3.13 |
| `gata` | Se sienta en un carrete y un gatito se le sube al lado. La gata respira y no despierta | 3.06 |
| `cierre` | Camina con el tirador en las dos manos y el puente se cierra a su paso | 3.19 |
| `jardin` | Se para en la costura y abre las dos manos: en una cae un copo, en la otra un pétalo | 3.13 |

- **Cada lugar trae su `gesto(w)`**: dónde está «Tú», hacia dónde mira y su pose a los `w` segundos de llegar. En `cierre` no hay reloj: depende solo de por dónde va.
- **La orilla entera baja 350 mil triángulos** con un cambio de tres líneas (`remiendo-paradas.mjs`, en `montar.js`): mientras se está en la orilla, el valle de enfrente no proyecta sombra. A 150 metros no se nota y se dibujaba dos veces. Sirve también para los lugares de la ficha. **Los cuatro que se pasaban del tope ya caben**, medidos a 1920 de día: el arco baja de 4.02 a 3.58, las ninfas de 3.81 a 3.36, la escalinata de 3.76 a 3.37 y el vado de 3.76 a 3.31. Una parte de esa baja, unos 100 mil, es de la medida: antes contaba también a los «Tú» de los lugares vecinos, que en la app no existen.
- **Corregido el 26 de diciembre**: la gata ya no lleva verdes (naranja, ciruela, crema y mostaza; lo único verde es el ovillo); el telar tiene un farolito colgado del marco; el sombrero del alfiletero va en su propio hueso (`SUELTO`), con el traje `caminante-echado`, que solo se usa ahí. Las seis correcciones juntas: `pagina/img/m-correcciones.webp`.

### Bloque 2: los dos hitos de etapa

Piezas en `montes/remiendo-hitos.js`; mismo vestido. Cada uno ocupa 36 metros. Fotos en `tomas/remiendo-hitos.json` y `tomas/remiendo-hitos-tiras.json`.

- **`dedal`** (3.29 millones): una torre de plata. «Tú» entra por la puerta, se ve subir por dos ventanas inclinadas y saluda desde el balcón. Por dentro, la escalera le da la vuelta a un carrete. El sombrero cabe debajo de la cúpula en todo el recorrido, y las ventanas son lo bastante altas para que se le vea la cabeza al pasar. De noche, luz cálida adentro.
- **`puntada`** (3.26 millones): un arco de hilo de tres cabos que entra y sale del lago por botones que flotan. «Tú» jala la punta y una perla de luz recorre el arco entero.
- Los tres cabos son de tres tonos (menta, esmeralda y oro) y la torsión se nota de día.

### Bloque 3: lo que se enciende al llegar

Vestido `m-remiendo-l`; piezas en `montes/remiendo-llegadas.js`. En la app, `avanzaLlegadas(s, dt)` corre en cada cuadro con los metros andados; en una foto, `llegaHace` dice hace cuántos segundos llegó «Tú». Fotos en `tomas/remiendo-llegadas.json` y su tira: `pagina/img/m-l-<campamento>.webp`.

| Campamento | Sin llegar | Al llegar | «Tú», parado ahí |
|---|---|---|---|
| **100k**, el taller | La cortina de retazos, abajo, y sin luz | Sube la cortina, se prende el taller y el hilo sale del carrete, cruza y pasa por la hebilla | Jala hilo del carrete, una mano tras otra |
| **1M**, la palma | La esfera gira despacio, apagada | Se prende y suelta un aro de luz | Mira el otro mundo, con una mano abierta |
| **10M**, la cumbre | La capucha, con su pespunte de siempre; la nieve, sin huellas | El hilo le cose el borde a la capucha, desde arriba y por los dos lados, hasta el botón | El de siempre en la cumbre |

- **Ya pasado**, se queda encendido. Si el saldo baja de un campamento, se apaga como se prendió, sin aviso ni color de alarma.
- El gesto se repite cada 34 segundos y no se guarda nada. Si los efectos están en «esenciales» o «ninguno», debe quedar de una vez en el estado final (`deUna`): eso no se ha visto en imagen.
- Los halos del taller y de la esfera salieron de la lista fija y ahora dependen de `uLlega`: por eso hay cambios de una línea en `camino.js`, hechos desde `remiendo-llegadas.mjs`.
- **Sin comprobar**: las huellas en la nieve de la cumbre no se alcanzan a ver desde ninguna de estas cámaras.

### Bloque 4: las casas de quienes llegan y las seis obras

Vestido `m-remiendo-b`; piezas en `montes/remiendo-barrio.js` (casas y calle) y `montes/remiendo-obras.js`; los cambios de una línea, en `remiendo-barrio.mjs`. Fotos en `tomas/remiendo-barrio.json`: `pagina/img/m-b-calle*`, `m-b-casas-*` y `m-b-obras*` (la de `partes` las enseña a medio hacer).

**El plano no se toca.** Mismo sitio, misma planta, misma puerta, misma ventana y mismo rótulo que hoy: cambian las paredes, el techo y los costados. Por eso las luces de Navidad, los pasos y los caminos de los vecinos sirven sin cambios. Vistas de día, de noche, en Navidad, a 390 y a medio hacer.

| Quien llega | Su casa es de | Cómo se reconoce |
|---|---|---|
| La costurera (1.5M) | **Los retazos** | Techo de colcha, un botón de ventana y el carrete de chimenea |
| La heladera (2M) | **La nieve** | El puesto, de hielo, con un colchón de nieve que cuelga del alero |
| La florista (2.5M) | **La selva** | Techo de hojas y un árbol que lo atraviesa |
| La mamá y el bebé (3M) | **El mar** | El techo es una ola que revienta |
| El relojero (3.5M) | **El hierro del rey** | Placas verdes con remaches y cuatro agujas; el reloj da la hora |
| La doctora (4M) | **Las islas del cielo** | Techo de lona a franjas |
| El carpintero (4.5M) | **La nieve** | Taller abierto, con la nieve gruesa, dos claros donde asoma la teja y carámbanos |
| El locutor (5M) | **La ciudad** | Pisos que se meten, vidrio y su antena |
| Los gemelos (6M) | **El mar** | Su cuarto, con techo de concha |
| La bombera (7M) | **El reino** | Cuartel de piedra con almenas y torre |
| Las otras cuatro (5M, 6M y dos con la bombera) | Desierto, islas, selva y desierto | Adobe con vigas y cúpula, barquilla con vela, techo de hojas |
| Las de arriba (8M) | Mar, reino, nieve, ciudad e islas | Una de cada una |
| La última (9M) | **Todos** | Su techo tiene un cuadro de cada mundo |

La calle nueva (1.25M) cambia de losa según por dónde pasa, y de casa a casa cruza un hilo con botones. A los 10M están todas.

| Obra | Mundo | Terminada |
|---|---|---|
| El palomar | El reino | Torrecita de piedra con almenas, pizarra y estandarte sin emblema |
| El horno | El desierto | Cúpula de adobe con cenefa turquesa, bajo una lona |
| El pozo | El hierro | Brocal con remaches, cubo en su cadena y el agua que brilla |
| Los juegos | El mar | El resbaladero es una ola; arriba, una concha |
| La pérgola | La selva | Troncos con raíz, hojas grandes y lianas |
| Los caballitos | Las islas | El techo es un globo de gajos, con nubes de cenefa |

Suben en las mismas seis partes de hoy, y se ven terminando en su mundo desde la primera. El árbol de los años se queda como está.

- **Peso, medido como corre en la app** (`pesa-vivo.mjs`, a 1920, con las dieciséis llegadas, las seis obras y los vecinos en la calle): **1.60 millones de triángulos y 184 llamadas; hoy, 1.60 y 180.** En el teléfono, 1.22 y 109. Los 4.24 millones de antes eran de la foto: la foto usa osos más finos y no lleva los dos ahorros de la app (menos puntos a lo lejos y sombras guardadas).
  - Lo que más pesa, de esos 1.60: los vecinos, 0.47; las casas y las obras, 0.21; el bosque, 0.20; **las nubes, 0.20**; los osos de la montaña, 0.17, y la plaza vieja, 0.12.
  - Lo primero que bajaría, porque no se nota: **las nubes** a la mitad de cortes (unos 100 mil menos: van repetidas y el ahorro de la app no las toca; hoy son 127 mil), y **la sombra de los osos de la cumbre** mientras se mira la calle (135 mil: no salen en el cuadro). Después, la sombra de los vecinos con su versión sencilla (unos 90 mil).
  - Con eso quedaría en 1.28. Está calculado, no probado. Las dos primeras sirven también en `main`.
- **Cuatro edificios del pie del monte** caían dentro de la calle nueva. **Decidido: se quitan siempre**, desde la primera compra, para que nada desaparezca de golpe delante de la familia. Ya está así en `remiendo-barrio.mjs` (`camino.js`), sin condición. Son los que están a menos de 5.6 m de (-32, 55.2), (-21, 57), (-39.8, 54.2) y (-37.3, 46.6).
- **Lo que le critico**: con todo hecho, la calle es muy llena y muy de colores; de noche se ve mejor que de día. La torre de la ciudad es la casa más alta de la calle y compite con el reloj de la plaza. El palomar, de lejos, puede parecer otro castillito.
- **Los vecinos entre las casas**, un día entero segundo a segundo (`caras-calle.mjs`, a 1920 y a 390, con 16, 12 y 8 llegadas): **a nadie se le tapa la cara ni parece parado sobre otro.** Para eso hubo que mover a dos y achicar dos adornos: la torre de la ciudad le tapaba la cara a un gemelo cuatro horas al día (`vecindad.js`: los dos se juntan frente a su casa, en -37.8 y -35.7) y el techo de los caballitos, a la florista en el teléfono (medio paso a la derecha); la concha del resbaladero y las nubes de los caballitos son más chicas.
- **La descarga**, comprimida: la ficha suma 119 KB sobre los 671 de hoy; las paradas y los hitos, 21 más; los campamentos, 3; la calle y las obras, 12. **Todo junto son 155 de más. Para volver a 120**, tres módulos se piden aparte, cuando tocan: la orilla con sus paradas (30 KB, al abrirla), las fiestas (4) y las obras (4.5, con la primera). La portada quedaría en unos 116 de más: es una resta de lo que pesa cada archivo, falta medirlo ya partido.

## 20. La ola
**Bocetos. Nada de esto está en la app.**

### La escogida: la mezcla, con la A por delante
**26 de diciembre de 2026, el dueño**: «la A se ve pro, pero si puedes mezclar ambas, como cada valle tendrá su propia vida, habitantes, etc.». Vestido `m-ola-c`; se saca con `node bocetos.mjs postales m-ola-c tomas/ola-c.json /tmp/x`. Láminas: `pagina/img/m-ola-c-{dia,noche,tel,app,app-tel}.webp`.

**Qué es**: un puerto en la orilla de un mar que se heló en plena tormenta, y donde la gente se quedó a vivir.

| | De dónde viene | Cómo quedó |
|---|---|---|
| El mar helado, el pueblo de cascos, los mástiles y la flota del lomo | A | Igual. El hielo ahora es turquesa hondo, con vetas, burbujas y grietas; la nieve va aparte, blanca y en montones |
| El barco grande en su cuna | B | Bajo el labio, con quien lleva el timón y quien trepa a las vergas en cubierta |
| Las casitas de la pared | B, rehechas | Tres camarotes con un bote volteado por techo, girados con la pared y agarrados de ella con tornapuntas. Van unidos por escalas de cuerda |
| Tierra viva | B | La orilla de la escuela, el arroyo, la milpa y la laguna: brezo, musgo y unos pinos. El huerto tiene su propio islote |
| La orilla | Nueva | De afuera hacia adentro: hielo, placas rotas, la línea mojada, los guijarros, la arena y el musgo |
| 100 mil | B | La popa encendida. Es la que mejor se lee de noche y en el teléfono; la barca de pesca se parecía a los botes del lomo |
| 1 millón | B | El palo mayor con la cofa hecha casita |
| 10 millones | Las dos | El galeón de la cresta |
| La cala | Nueva | Una caseta de pescar sobre patines, un hoyo en el hielo y un trineo de reparto |
| Dentro del hielo | Las dos y nuevo | La ballena y los peces de la ola; en el suelo, peces y faroles que siguen encendidos |

- **Ninguna planta queda sobre hielo**: el suelo y la siembra preguntan lo mismo, `tierra(x, z)`, en metros hasta la orilla. Los dos árboles de la plaza crecen en medios toneles con tierra.
- **Tiene sus diez habitantes** y sus animales: más abajo, «Quién vive en el puerto».

| | Llamadas | Triángulos | Tope |
|---|---|---|---|
| Día | 230 | 3.01 M | 320 y 3.6 M |
| Noche | 234 | 2.84 M | |
| Teléfono | 199 | 2.51 M | |
| Descarga | | 26.9 KB más que la de hoy | 120 KB |

**Lo que le critico**: el rótulo de 2,500 cae sobre la nieve de la cresta y se lee poco de día.

**Este cuadro es el de la portada sola.** Con todo lo demás del mundo, los números están en «Lo que pesa», más abajo.

**Dos cosas que aprendí**: la app es más estricta que las fotos (una variable sin declarar la dejaba en el dibujo de respaldo), así que `bocetos.mjs` ahora arma en modo estricto y `en-la-app.mjs` avisa «NO ABRE EN 3D». Y el huerto solo sale dentro de la app.

### Quién vive en el puerto
Láminas: `pagina/img/ola-gente-1.webp`, `ola-gente-2.webp` (los diez, por seis lados), `ola-dia.webp` (el día) y `ola-animales.webp`. Modelos en `montes/ola-gente.js` y `ola-gente-2.js`; gestos en `montes/ola-oficios.js`, que se ven en tira con `node ola-gestos.mjs <carpeta> [quien…]`.

| Quién (`id`) | Oficio | Cuándo se le ve |
|---|---|---|
| Quien lleva el timón (`timonel`) | Capitanea y cuenta cuentos | Casi todo el día |
| Quien trepa a las vergas (`gaviera`) | Mira lejos y señala | Media mañana y al atardecer |
| Quien pesca por el hoyo (`hoyero`) | Caña corta, delante de la plaza | Al alba, al mediodía, con lluvia y el sábado |
| Quien reparte en trineo (`trineera`) | Lleva y trae | Temprano y al mediodía |
| Quien cose velas (`velera`) | Aguja y lona | Mañana, siesta y noche |
| Quien calafatea (`calafate`) | Hierro, mazo y estopa | La tarde |
| Quien cuida las boyas (`boyera`) | Las enciende | Al oscurecer y con lluvia |
| Quien corta el hielo (`hielera`) | Lo apila y lo entrega | Temprano y al anochecer |
| Quien hace el caldo (`caldera`) | La olla grande | Alba, siesta y cena |
| El grumete (`grumete`) | Aprende de todos | Casi todo el día |

**El día**, en `ola-dia.mjs` (`RATOS`): trece ratos, cada uno con quién descansa, quién entra, dónde se pone y qué cosas trae.

| Turno de la app | Rato | Qué pasa |
|---|---|---|
| `amanece` | `caldo-alba` | El primer caldo; en el hoyo ya se pesca |
| `manana` | `hielo` | Llega el hielo mientras empieza la escuela |
| `mananaLibre` | `velas` | Se remienda la vela mayor |
| `salida`, `tortillas` | `carrera` | Velitas de correr en el hielo |
| `siesta` | `siesta` | Se cose, se remueve la olla y se pesca |
| `tarde` | `bote` | Se calafatea un bote |
| `vuelta` | `boyas` | Se encienden las boyas |
| `pupusas` | `caldo` | Caldo para todo el puerto |
| `fresca` | `cuentos` | De cuando se heló el puerto |
| `tp-lluvia` | `lluvia` | Sale quien trae hule |
| `mercado` (sábado) | `mercado` | Pescado fresco sobre hielo |
| `misa` (domingo) | `misa` | Camino a la iglesia, sin trabajo en las manos |
| Jueves y Viernes Santo, 1 y 2 de noviembre | `calla` | Tres de pie, sin cosas ni gestos |

- **Se turnan, no se suman**: ocho en la plaza, como hoy. Ningún vecino falta más de dos ratos seguidos, ni entre semana, ni el sábado, ni el domingo, ni con lluvia.
- **En el teléfono se ven tres de los diez en cada rato.** La herramienta lo cuenta, y además revisa las distancias, los choques con las cosas y que nadie le tape la cara a otro, desde el monitor y desde el teléfono. `node ola-dia.mjs <carpeta>` da «todo en su sitio».
- **De 22:00 a 4:30** la plaza descansa, igual que hoy.
- **Una fiesta gana sola**: llega con otro nombre de turno.

**Los animales** (`montes/ola-animales.js` y la entrada `animales.js` de `ola.mjs`) usan los mismos caminos y horarios que los de hoy:

| Hoy | En el puerto |
|---|---|
| Garrobo, cusuco | Foca, que anda a panzazos y aplaude; va más despacio |
| Rana | La cría blanca, que sale del agua tibia de la laguna |
| Gallo, gallina | Frailecillos |
| Zanates, pericos | Gaviotas |
| Venado, venada y cría | Renos: melena crema, y ella también con astas |
| Conejo, ardilla | Liebre gris y ardilla gris |
| Búho | Búho nival |
| Torogoz | Golondrina de mar |
| Perro | Perro de trineo |
| Matorral donde se meten | Un bote viejo volteado, con su boca redonda y paja (`montes/ola-escondite.js`) |

| Con sus cosas y sus animales | Llamadas | Triángulos |
|---|---|---|
| Monitor, el rato más cargado | 243 (lluvia) | 3.07 M (`carrera`) |
| Teléfono | 217 | 2.80 M |
| Descarga | | 42.3 KB más que la de hoy |

**Sin probar**: a pie de un rato a otro (cómo entran y salen de la plaza) y el rato dentro de la app, porque `en-la-app.mjs` no pone los turnos. El colibrí, la abeja y la mariposa son los de hoy: viven en el brezal, que es tierra.

### La plaza y sus vecinos
- **Los de oficio son los de siempre, vestidos del puerto** (`montes/ola-vecinos.js`): panadera, abuela, globero, maestra, músico, pescador, cartero y los dos niños. La cara y el trabajo no cambian; la ropa y lo que usan, sí. Sus manos no se movieron de sitio, así que los gestos de la app siguen valiendo.
- **Los tres hermanos no se visten**: son los mismos en todos los mapas.
- **La plaza es de tablas** (`montes/ola-plaza.js`): la fuente es un tonel con un cabrestante y tres peces de latón, los faroles son palos con su linterna, el quiosco lleva techo de lona y ya no hay magueyes. Cada pieza ocupa el sitio y la altura de la de hoy.
- **La loma** tiene abedules, un huerto en botes viejos y una laguna de guijarros con agua tibia. El huerto y sus caminos se revisan con `node cruces.mjs m-ola-c`; en este mapa el huerto va en otro sitio, porque el de siempre quedaba sobre el camino.
- **El árbol redondo** crece al otro lado del arroyo, en `[36.2, 84.4]`. Donde estaba tapaba el de Navidad.

### «Tú» en el puerto
Buzo de un mar que se congeló: lona encerada, peto de latón con su linterna, cinturón de plomos, gorro de lana gruesa, un bichero en la mano y la escafandra sobre la mochila. Está en `montes/tu-ola.js`, con el formato común de `docs/pulido-visual/tu-por-mapa`, y `tu-en-mapa.mjs` lo pone en su mapa. Junta seis recuerdos, uno por parada: la taza, la brocha, la vela, el pescado, el cristal y el carámbano.

### Los once sitios
![Plaza, escuela, «Tú», cumbre, huerto, laguna, playa, tren, cueva, la gira, la maqueta y la portada](pagina/img/ola-sitios.webp)

Tomas en `tomas/ola-sitios.json`, de día y de noche. La cueva es el casco de un barco que quedó dentro del hielo; el tren pasa sobre el lago helado; en la playa, la caseta de pescar y el andén llevan un bote por techo.

### Los tres campamentos
Cuando llega «Tú», cada uno iza lo suyo (`montes/ola-c-piezas.js`). Es una sola malla y no pesa cuando está recogido.

| Campamento | Qué es | Qué se iza |
|---|---|---|
| 100 mil | La popa encendida | Dos cuerdas de banderas de señales, de la punta del asta a las esquinas del balcón |
| 1 millón | El palo mayor con su cofa | La vela roja con la montaña cosida, y la de arriba |
| 10 millones | El galeón de la cresta | Todas las velas, con la luz de sus faroles |

**Si el saldo baja**, «Tú» baja por la pasarela y las velas de ese campamento se recogen. Nada se rompe ni se apaga de golpe.

### Las seis paradas y los dos hitos
![El camarote, la brocha, el trineo de vela, la foca, los témpanos, el órgano de hielo, la ballena y la botadura](pagina/img/ola-paradas.webp)

| Parada | De qué es | Qué hace «Tú» |
|---|---|---|
| El camarote de popa (`camarote`) | Descanso | Se sienta en el borde, con los pies colgando, y se toma algo caliente |
| La mano de pintura (`brocha`) | Oficio | Pinta el casco, brochazo a brochazo, de la popa a la proa |
| El trineo de vela (`velero`) | Viaje | Se sienta, la vela se hincha y le da la vuelta a la boya |
| Los hoyos de la foca (`foca`) | Animales | Le lanza un pescado y la foca lo agarra en el aire |
| El paso de témpanos (`tempano`) | Cruce | Pasa de losa en losa y engancha la última con el bichero |
| El órgano de hielo (`carambano`) | Naturaleza | Toca los carámbanos con un macito y se encienden |
| **La ballena amiga** (`ballena`), hito | | Toca la campana, ella sube, el chorro lo levanta y la cola lo deja en la otra orilla |
| **La botadura** (`botadura`), hito | | Suelta la cuña con el mazo y el barco entra al agua y larga la vela |

Archivos: `montes/ola-paradas.js`, `ola-paradas-b.js` y `ola-hitos.js`; los cose `ola-paradas.mjs`, y la orilla es de `ola-orilla.mjs`. Tomas en `tomas/ola-paradas.json`.

- **La orilla de enfrente es banquisa**: nieve en placas con grietas turquesa, un canto de hielo y unos bloques de pie. Es suelo pintado (`ola-mundo.mjs`) más una sola malla (`banquisa`, en `montes/ola-c-piezas.js`).
- **El salto de la ballena**: «Tú» sale del bloque de nieve a los 8.8 s y cae en su cabeza a los 9.65 s. El chorro lo sube a los 10.5 s y la cola lo tira a la otra orilla a los 16.5 s. La lámina es del segundo 11.6, ya sobre el chorro.
- **Los hitos en el teléfono** piden la cámara más abierta: 57° en vez de 46° y mirando más arriba (`"o": [0, 13.2, -2]`). Así «Tú» cabe entero en las dos puntas.

### Las fiestas
![Nochebuena, Año Nuevo, Semana Santa, Pascua, agosto, septiembre, difuntos, la meta y Navidad de día](pagina/img/ola-fiestas.webp)

| Fiesta | Lo grande, que aquí es suyo |
|---|---|
| Navidad | Cada palo del barco es un pino de luces. En la plaza, el árbol se arma con nasas apiladas, boyas y soga de pino, como en los puertos de langosteros |
| Año Nuevo | Doce franjas de la ola se encienden, una por campanada |
| Semana Santa | Lienzos morados y blancos en las vergas, la cofa y el labio. Jueves y Viernes Santo, todo quieto |
| Pascua | Al filo del hielo le salen flores de escarcha, y el barco tiende velas blancas y rosas |
| Agosto | La ola entera es una minuta, con su jarabe por dentro, y la flota va empavesada |
| Septiembre | Del 7 al 15, el barco amanece cada día con una vela azul y blanca más |
| Difuntos | Cada luz de adentro del hielo recuerda a alguien. Faroles de hielo por el camino, cempasúchil en las bordas y barquitos con vela por el arroyo |
| La meta | La luz sube franja por franja y la ola «rompe» en gotas de oro |

![Boda, cruz de mayo, cumpleaños, mercado, fogata, circo y cine](pagina/img/ola-medianas.webp)

**Las medianas llevan piezas de barco**: el arco de la boda son dos remos cruzados; la cruz de mayo, un palo con su verga; el mantel del cumpleaños, una vela; el mercado, tinas de medio tonel; la fogata arde en un brasero de hierro sobre una tarima, nunca sobre el hielo; la carpa del circo y la pantalla del cine son de lona de vela. Archivos: `montes/ola-fiestas.js`, `ola-medianas.js` y `ola-fiestas.mjs`; tomas en `tomas/ola-fiestas.json`, también en el teléfono.

**Las fiestas las hace la gente del puerto.** En cada una, por lo menos la mitad de quienes están en la plaza son de los diez.

![Las ocho grandes, vistas desde la plaza](pagina/img/ola-plazas.webp)

- **Cómo funciona**: la tabla `PAPELES` (`montes/ola-papeles.js`) dice, fiesta por fiesta, quién del puerto hace el papel de cada vecino. El guion de la app no cambia: el sitio, las manos y los tiempos son los mismos; cambia el cuerpo. No se suma nadie.
- **Con las manos libres**: en la fiesta, lo de su oficio (la aguja, el hacha, el trineo) se queda en casa. En Pascua no, porque es un día de trabajo tranquilo.
- **Nadie le tapa la cara a nadie**, ni en el monitor ni en el teléfono: se corrieron de lugar quien toca (Nochebuena, cruz y cumpleaños), quien cuida los globos (Nochebuena, boda, cumpleaños y mercado) y dos de la fila de la boda.
- **La rockola es aquí un organillo de barco** (`montes/ola-organillo.js`): mueble de caoba, un ojo de buey con su disco de latón que gira, manivela y bocina. Está en el mismo sitio y hace lo mismo.
- **El farol de la izquierda se corrió tres pasos** (`farol-aparte.mjs`): desde el teléfono le cruzaba la cara a quien toca la guitarra. Se mueve en los seis archivos que repiten su lugar. En los pinares también.
- **De tarde y junto a los faroles, el pelo sigue blanco**: tibio, nunca rosado (`ola.mjs`, entrada `osos.js`).

### Los tres hermanos en la ola
Las horas, las tallas y los gestos son los del apartado 17, que no se tocó. Guion en `guion-hermanos-ola.mjs`, cosas en `montes/hermanos-ola.js` y `ola-barca.js`, vestido `h-ola` (`ola-hermanos.mjs`), tomas en `tomas/hermanos-ola.json`.

![Despiertan, saludan, la bajada, la foca, las cartas, la comida, la siesta, el gato, el atardecer, el cuento y la barca vacía](pagina/img/ola-hermanos.webp)

| Hora | Dónde andan | Qué pasa | Talla |
|---|---|---|---|
| 5:45 | Su barca, trabada en la cresta | Despiertan. El chiquitín no se quiere levantar | G |
| 7:30 | La pasarela, delante de «Tú» | Lo saludan | G |
| 8:30 | **El lomo de la ola** | Se dejan ir en un bote por la nieve, hasta el hielo de abajo | V |
| 10:00 | La bahía | El chiquitín le da un pescadito a la cría de la foca | V |
| 11:30, 12:15 y 13:30 | La calle de atrás y la plaza | Las cartas, la comida y la siesta, igual que en los otros mapas | V |
| 15:00 | El bote volteado | Buscan al gato, que los mira desde la boca del bote | V |
| Al atardecer | La verga del palo mayor | Se sientan a ver cómo se va el sol; el chiquitín lo señala | V |
| 19:30 | Su barca | El cuento, con el farol | G |
| Mientras no están | Su barca | La manta, las tazas y la tablita | |

**El atajo**: entran por la escotilla roja de la proa y salen por la de la popa, ya de la talla de los vecinos y en su bote. Las dos escotillas y la lengua de nieve se quedan siempre.

**Los caminos, medidos** con `node caminos-hermanos.mjs ola`. Nada estorba y no hay techos bajos; van al paso del chiquitín.

| De | A | Metros | Tiempo | Cuesta mayor |
|---|---|---|---|---|
| Donde frena el bote | La foca | 70 | 54 s | 37° |
| La foca | Las cartas | 59 | 45 s | 12° |
| Las cartas | La plaza | 55 | 43 s | 12° |
| La siesta | El gato | 32 | 25 s | 10° |
| El gato | El palo mayor | 210 | 2 min 41 s | 53°, por escalones |
| El palo mayor | La cumbre | 36 | 28 s | 55°, por escalones |

### El verano de un mundo helado
- **El deshielo es el verano**: de febrero a abril la nieve del suelo se encoge y deja charcos de luz; en mayo vuelve. El hielo no se va nunca.
- **Las golondrinas que cruzan en abril y octubre son golondrinas de mar** (`montes/ola-golondrina.js`).
- **Las flores crecen solo en tierra**: el árbol rosado de febrero, el rojo de abril y el huerto de julio están en la loma.
- **En la canícula los niños se bañan en la laguna**, que es de agua tibia y no se hiela.
- **No se confunde con la nevada de diciembre**: el hielo es turquesa y transparente, con cosas adentro; la nieve es blanca y va encima.

### Lo que pesa
| | Llamadas | Triángulos |
|---|---|---|
| Portada de día | 227 | 3.39 M |
| Portada de noche | 232 | 3.21 M |
| Teléfono | 196 | 2.78 M |
| Portada con el atajo de los hermanos | 240 | 3.42 M |
| Año Nuevo | 262 | 3.45 M |
| Nochebuena | 258 | 3.45 M |
| **Nochebuena con lluvia, la más pesada** | 272 | **3.63 M, pasa el tope** |
| **Navidad de día** | 245 | **3.60 M, en el tope** |
| Las demás grandes | 217 a 245 | 3.1 a 3.5 M |
| Fiestas medianas | 181 a 206 | 2.6 a 2.9 M |
| Nochebuena en el teléfono | 239 | 3.16 M |
| «Tú» con la mochila llena | igual | 8 mil más |
| Tope | 320 | 3.6 M |

**Descarga**: 105.9 KB más que la de hoy, con la orilla; el tope es 120.

### Para el lote
- **La Navidad hay que bajarla antes de entrar a la app**: la de día, de 3.60 a 3.45 M; la noche con lluvia, de 3.63 a 3.45 M. Lo primero que miraría son las luces de los palos del barco y el árbol de nasas.
- **El rótulo de 2,500** cae sobre la nieve de la cresta y de día casi no se lee: necesita otro sitio en este mapa.
- **El cambio de cuerpo se hace de golpe** al empezar la fiesta. En la app hay que esconderlo: quien cede sale por detrás de las casas y quien lo releva entra por el mismo lugar.
- **Los cuerpos se guardan por valle**, no para siempre: si se arma otro mapa, nadie llega con lo que tenía en la mano. Fue una falla de verdad, ya arreglada.
- **En el menú de la rockola** la palabra debe ser «organillo» en este mapa.

### Comprobado y sin comprobar
- **Comprobado**: los doce lados de día y seis de noche; los once sitios de día, y de noche los seis más oscuros (escuela, «Tú», cumbre, tren, cueva y la gira); las quince fiestas a 1920 y las medianas también en el teléfono; los caminos de los tres hermanos y los de los vecinos. Abre en la app a 1920 y a 390 con todo puesto.
- **Lo que destapó medir los caminos, ya arreglado**: un ancla atravesaba la pasarela, y en las curvas cerradas los tablones se montaban unos en otros. Ahora van en abanico.
- **Sin comprobar**: las fiestas medianas dentro de la app, Año Nuevo y Pascua en el teléfono, las fiestas dentro de la app con la gente nueva, los campamentos desde los doce lados, cómo entran y salen de la plaza de un rato a otro, y un teléfono o una tele de verdad. Los hermanos son tomas quietas: en la app todavía no caminan.
- **Lo que le critico**: el rótulo de 2,500 se lee poco de día; de cerca, las matas de brezo tienen púas gruesas; el colibrí, la abeja y la mariposa son los de hoy.

### Para retomarla
1. `m-ola-c` es el mundo, `m-ola-p` le suma la orilla con sus paradas y `h-ola`, los tres hermanos. Los tres se arman en `ola.mjs`, `ola-paradas.mjs` y `ola-hermanos.mjs`, y se piden desde `vestidos.mjs`.
2. Para verla: `MIDE=1 node bocetos.mjs postales m-ola-p tomas/ola-c.json <carpeta>`. Para verla en la app: `node en-la-app.mjs m-ola-p <carpeta>`.
3. Lo primero que hay que quitar al pasarla a la app es lo que ya traiga `main`: la sombra ligera, el ahorro del bisel, el farol delante del músico y el cartero delante del globero.
4. Navidad de día está en el tope: antes de sumarle algo hay que quitarle algo.

### Las dos composiciones que se le enseñaron

Solo la portada de día, de noche y en el teléfono; lo demás se hace con la que escoja el dueño. Lámina: `pagina/img/ola-dos.webp`. Se sacan con `node bocetos.mjs postales m-ola-a tomas/ola.json /tmp/x` (o `m-ola-b`).

La idea de las dos: un puerto que se heló en plena tormenta y donde la gente se quedó a vivir. La forma de la ola no cambió; solo se angostó la cornisa de nieve, que queda por dentro. Comparado con `NEGRO=1`, lo que cambia en el contorno son los barcos, las casas y los postes.

| | A · La flota detenida | B · El puerto bajo la ola |
|---|---|---|
| El suelo | El mar entero, helado en placas | Costa de brezo y musgo; solo la ola está helada |
| El pueblo | Cascos volteados con ojos de buey y quilla de latón, plaza de tablones | Casas de tabla roja, mostaza y azul, de techo empinado |
| El lomo | Remolcador, dos veleros, botes y boyas a distintas alturas | Cuatro casas sobre pilotes, con ropa tendida |
| Bajo el labio | Vacío | Un barco grande en su cuna, con gente adentro, y tres casas subidas a la pared |
| 100 mil | La barca de pesca, en su muelle | La popa de un navío, con dos hileras de ventanas |
| 1 millón | El barco faro, ladeado | El palo mayor de un barco hundido en el hielo; la cofa es una casita |
| 10 millones | El barco de la cresta | El mismo |
| Día | 233 llamadas, 2.97 M | 233 llamadas, 3.36 M |
| Noche | 237 llamadas, 2.80 M | 237 llamadas, 3.19 M |
| Teléfono | 203 llamadas, 2.54 M | 201 llamadas, 2.84 M |
| Descarga | 19.6 KB más que la de hoy | 19.8 KB más |

Topes: 320 llamadas, 3.6 M y 120 KB. Las dos llevan la ballena y los peces dentro del hielo, y la aurora de noche.

- **Lo que le critico a la A**: es la más rara y la que menos se parece a otro mapa, pero es fría. En diciembre se confunde con la nevada. La milpa, las flores y las golondrinas quedan sobre hielo, así que habría que inventarle una versión a cada una. El hueco de la ola sigue vacío.
- **Lo que le critico a la B**: el pueblo es más conocido que el de cascos. Las patas de las casas del lomo todavía son altas. El barco y sus casas le quitan algo de protagonismo al hueco. Le quedan 0.24 M de margen para las fiestas y las paradas.
- **En las dos**: el rótulo de los 100 mil cae encima de su barco, faltan los faroles dentro del hielo y el camino es del mismo color.
- **Recomiendo la B**, porque es la más acogedora y porque el año entero cabe en ella. De la A le pasaría dos cosas: el remolcador medio hundido en el lomo y una o dos casas de casco volteado.
- **Un faro inclinado no**: sería el segundo del valle. En la A es un barco faro; en la B, la cofa encendida.
- **Sin probar**: en un teléfono o una tele reales, en movimiento ni por los doce lados.

## 21. Los pinares: dos composiciones para escoger
**Bocetos. Nada de esto está en la app.** Solo la portada de día, de noche y en el teléfono; lo demás se hace con la que escoja el dueño. Lámina: `pagina/img/pinares-dos.webp`. Se sacan con `node bocetos.mjs postales m-pinares-a tomas/pinares.json /tmp/x` (o `m-pinares-b`).

**Decidido por el dueño (26 dic 2026): la B, la garganta, con la torre de tres techos de la A en el millón.** No se vuelve a preguntar. Al hacer su mundo completo, estos cinco puntos (crítica del lote 7: «de la mitad para abajo es el valle de siempre con otro techo»):
1. **El suelo**: terrazas con muros de piedra y musgo, agua que baja de una a otra y niebla baja entre los pinos, en vez de la loma lisa.
2. **La plaza**: laja gris y gradas, no ladrillo. La fuente, el quiosco y el reloj, propios. Fuera magueyes y palmeras.
3. **La escuela y las tiendas**: paredes de madera oscura y papel, no azul con blanco.
4. **La montaña del fondo**: lejana y con bruma, para que no compita con esta.
5. «Tú» no tapa a los tres osos al pasar.

### 21.1 La portada de su mundo (parte 1, hecha)
Día, noche, teléfono y dentro de la app: `pagina/img/pinares-mundo-{dia,noche,tel,app}.webp`; las tomas, en `tomas/pinares-mundo.json`. El vestido sigue siendo `m-pinares-b`; lo de este mapa se cose desde `pinares-mundo.mjs`.

| Punto | Cómo quedó | Archivo |
|---|---|---|
| El suelo | Diez terrazas con muro de piedra seca y musgo. A la izquierda, espejos de agua que caen de una a otra por troncos huecos; a la derecha, té en setos. Escalera de piedra con faroles hasta la escuela, bambusal en la loma y niebla baja entre los pinos | `pinares-terrazas.js` (el terreno), `pinares-bancales.js` (lo demás) |
| La plaza | Laja gris con musgo en las juntas y dos gradas al prado. La fuente se llena por un tronco hueco; el quiosco es de seis postes de laca; el reloj, una torre de dos techos con la campana arriba. Faroles de papel, pinitos de maceta, el armazón de carga en vez de la bicicleta | `pinares-plaza.js`, `pinares-reloj.js` |
| Escuela y tiendas | Tablas oscuras, paño claro y ventanas de papel en todo el pueblo; cortinilla de tela en cada negocio. La escuela, con su campana en una casita | `pinares-mundo.mjs` |
| La montaña del fondo | Con un velo de bruma, más espeso abajo | `pinares-mundo.mjs`: `velo()` |
| Los tres osos | Su repisa subió 3.4 metros: «Tú» pasa por debajo. Se le ve de cuerpo y de cara en todo el camino, en monitor y en teléfono (`medir-tu.mjs`) | `garganta.js` |
| El millón | La torre de tres techos, sobre la aguja, entre los dos puentes | `garganta-piezas.js`: `torreDeFaroles` |

Sin magueyes ni palmeras: helechos grandes y pinos torcidos. **Pesa** 242 llamadas y 3.41 M de día, 247 y 3.25 M de noche, 206 y 2.97 M en el teléfono; baja 30.8 KB más que la de hoy. Para que quepa se aligeró lo que de lejos no se nota: quienes van en la cabina (128 mil triángulos entre los tres), el viaducto, el faro, la playa y la montaña del fondo; y las losas del camino ya no hacen sombra.

La milpa y el huerto ya tienen su sitio: 21.2.

### 21.2 Su gente, su día y su «Tú» (parte 2, hecha)
Láminas en `pagina/img/`: `pinares-gente-2.webp` (los diez, con su gesto), `pinares-dia.webp` (doce ratos del día), `pinares-tu.webp` («Tú», los animales y el mueble de música) y las portadas `pinares-mundo-{dia,noche,tel,app}.webp`, repetidas.

**Los seis puntos del lote 7**

| Punto | Cómo quedó | Archivo |
|---|---|---|
| La cascada nacía en el aire | Sale de un labio de piedra, cae pegada a la pared del fondo y se pierde en la niebla. De noche baja de tono | `garganta-piezas.js` |
| El agua de las terrazas parecía tubos | Estanques de verdad, más anchos hacia el fondo, con el cielo reflejado y sus brotes | `pinares-bancales.js`, `pinares-arroz.js` |
| Las caras en el teléfono | El farol se corrió, y nadie se tapa junto a la fuente. `pinares-dia.mjs` lo revisa desde el monitor y desde el teléfono en los trece ratos | `farol-aparte.mjs`, `pinares-dia.mjs` |
| Los techos, todos morados | Pizarra, índigo y musgo viejo, repartidos | `pinares-techo.js`: `TONOS_P` |
| «Tú» iba de azul en la portada y de amarillo en la app | No era el clima: la app le pone la ropa de la última parada, y la foto, la de fábrica. Ahora lleva la suya en los dos lados | `tu-pinares.js` |
| La milpa y el huerto | La milpa es arroz, en los estanques; el huerto, la terraza de más abajo, con cerca de caña | `pinares-mundo.mjs` |

**El arroz por el año**, con las fechas de la milpa de hoy: en mayo se siembra, en julio está alto y verde, a mediados de agosto se dora, en noviembre se corta y quedan las gavillas, y de diciembre a abril hay agua quieta con rebrotes.

**Los diez**, cada uno con su gesto (`pinares-gente.js`, `pinares-gente-2.js`, `pinares-oficios.js`): quien hace faroles, quien junta piñones, quien sube la carga, quien cuida los puentes, quien siembra arroz, quien sirve el té, quien hace papel, quien trabaja la madera, quien toca el tambor y el chiquitín del papalote. Los nueve vecinos de siempre siguen con su oficio, vestidos de aquí (`pinares-vecinos.js`): la panadera lleva panes al vapor, el globero globos de papel y el músico un laúd cuadrado de tres cuerdas.

**El día** (`node pinares-dia.mjs <carpeta>`): trece ratos con ocho en la plaza, tres de ellos de los diez; se turnan, no se suman. Las cosas de cada rato, en `pinares-cosas.js`.

**«Tú»** sube a encender la torre: chaqueta azul acolchada con puntadas, faja roja, sombrero bajo de laca, polainas de paja y una caña doblada de la que cuelga un farol, que de noche alumbra. Al llegar de una compra alza la caña; parado, mira arriba y hace señas. Usa lo común de `docs/pulido-visual/tu-por-mapa`.

**Sus animales** (`pinares-animales.js`): la grulla de los estanques y el tejoncito, que toma el lugar del garrobo y del cusuco. Las ranas, los venados, las gallinas y lo demás también viven en un pinar y se quedan. **El mueble de música** (`pinares-musica.js`) está en el sitio de la rockola y hace lo mismo.

**Lo que se recortó para que quepa**

| Qué | Antes | Ahora |
|---|---|---|
| Quienes van en la cabina del teleférico | 128 mil triángulos entre los tres | A la mitad de detalle (`estatuaLigera(tono, 0.5)`). Vale para los tres mapas de la app |
| El viaducto y la playa | Detalle entero | 0.5 y 0.55 |
| El faro | Detalle entero | 0.6 |
| El plano de la lejanía | 190 × 118 tramos | 126 × 78 |
| Las losas del camino | Hacían sombra | Ya no |

**Pesa** 261 llamadas y **3.71 M** de día, 267 y 3.39 M de noche, 223 y 3.24 M en el teléfono; baja 59.5 KB más que la de hoy. Abre en la app a 1920 de día y a 390 de noche.

**Para el lote**
- **El papalote** se ve pegado a la patita: tiene que volar con hilo.
- **La carpintera** sostiene el serrucho pegado a la cara mientras revisa el cepillo: que lo deje en la banca.
- De día pasa 0.11 M del tope de 3.6 M, sin contar fiestas ni paradas. En la parte 1 eran 3.41: lo que subió es la gente nueva, las cosas de cada rato y los estanques.
- Los turnos de los diez no están conectados al reloj de la app: ahí todavía se ven los vecinos de siempre, ya vestidos.
- Medir los cruces entre escenas y el movimiento cuadro por cuadro. En la parte 1 se cruzaban dos: en (24, 90) y en (−14, 98).
- La grulla no tiene ruta: está puesta a mano en dos estanques. El escondite del gato y el suelo de los pájaros en la milpa siguen donde estaba la de antes.
- **Falta por diseñar**: las seis paradas, los dos hitos con sus recuerdos, lo que enciende cada campamento, los once sitios, las fiestas y los tres hermanos en este mapa.

La idea de las dos: un pueblo que vive colgado de la peña. Abajo, el bosque; arriba, roca a plomo, pinos viejos torcidos por el viento y casas de tablas sobre puntales, unidas por puentes y gradas.

| | A · Las agujas | B · La garganta |
|---|---|---|
| La montaña | Un grupo de agujas, con la más alta en medio | Dos paredes frente a frente, con una aguja suelta entre las dos y una cascada al fondo |
| La subida | Gradas talladas y tres puentes colgantes | Cruza la garganta cuatro veces, cada vez más arriba |
| 100 mil | La posada de dos techos | La posada larga, con su corredor |
| 1 millón | La torre de tres techos, en su aguja | La casa de la aguja: solo se llega por los puentes |
| 10 millones | El mirador, con su pino | **Un pino viejo caído de lado a lado: el último puente es el árbol** |
| El pueblo | Techos jade, árbol dorado | Techos ciruela, árbol rojo |
| Día | 232 llamadas, 3.45 M | 232 llamadas, 3.42 M |
| Noche | 237 llamadas, 3.28 M | 237 llamadas, 3.24 M |
| Teléfono | 199 llamadas, 2.96 M | 200 llamadas, 2.94 M |
| Descarga | 22.2 KB más que la de hoy | 22.4 KB más |

Topes: 320 llamadas, 3.6 M y 120 KB. **La herramienta de fotos suma 0.12 M de más** cuando se le ponen osos a mano: con cuatro vecinos de siempre da lo mismo. Con los turnos conectados, el día queda cerca de 3.33 y 3.29 M (es un cálculo). Para las fiestas y las paradas quedarían unos 0.3 M, menos que en la ola.

**Quién vive ahí.** Cuatro de los diez, en el turno de cuatro vecinos (`montes/pinares-gente.js`, hoja `pagina/img/pinares-gente-1.webp`):
- Quien hace faroles de papel: de noche, el que lleva en la varita se enciende.
- Quien junta piñas y tuesta los piñones, con el canasto a la espalda y el cernidor en las manos.
- Quien sube la carga por las gradas, con el armazón más alto que su cabeza.
- Quien cuida los puentes, con el rollo de soga cruzado y el mazo en la faja.

**Lo que les critico**
- **A la A**: es la más parecida a otras montañas de agujas que ya se han visto. Entre tantas casas ninguna manda, y la cumbre es un mirador como cualquiera.
- **A la B**: las casas de la derecha quedan cerca de la torre del teleférico. Desde el teléfono, el pueblo colgado se ve chico y el hueco se angosta. La cumbre queda unos cuatro metros a la izquierda de la de hoy.
- **A las dos**: la escuela, el quiosco y la torre del reloj todavía son los de hoy con otro techo. El rótulo de los 100 mil pisa la esquina de su techo. Hay palmeras en la playa, y en un pinar de altura no pegan.

**Recomiendo la B.** Se reconoce en negro, el hueco le da aire, y cruzar cuatro veces la garganta hasta llegar por el tronco de un árbol caído es una subida que ninguna otra tiene. De la A le pasaría la torre de tres techos, como casa del pueblo colgado.

**Comprobado**: las dos abren en la app a 1920 y a 390, de día, con el saldo de prueba encima. «Tú» se ve de cuerpo y de cara en todo el camino, en monitor y en teléfono (`medir-tu.mjs`); el camino de la A mide 242 metros y el de la B, 320. Al pasar por delante de los tres osos les tapa una parte: 13 % en la A (en el teléfono) y 20 % en la B (en el monitor). En la escogida se corre su repisa. **Sin probar**: en movimiento, por los doce lados, de noche dentro de la app, ni en un teléfono o una tele reales.

**Dos fallos que aparecieron al verlas dentro de la app**, y que sirven para todos los mapas:
- El vestido viejo del pinar traía importaciones en círculo: las fotos salían bien y la app no abría en 3D.
- La app busca en qué punto del camino queda un campamento **solo en planta, sin mirar la altura**. En la garganta, el puente del pino pasa encima de la aguja, y con el millón cumplido «Tú» aparecía casi en la cumbre. Donde un camino pase por encima de un campamento, hay que comparar también la altura (`terreno.js: junto`).

## 22. La tortuga: dos composiciones para escoger
**Escogida la B el 27 dic 2026**, por el dueño en el chat del lote 7. La A se archiva como está.

**Los arreglos de la B: hechos, ninguno; faltan los seis**, que pidió el lote 7:
1. La mirada: párpados abiertos y horizontales, brillo más arriba; amable y sabia en las cinco tomas.
2. Por detrás: las aletas nacen del cuerpo, con su muslo, y abajo se ve la panza o arena, no una pared oscura.
3. El camino: «Tú» entero en toda la subida, comprobado al 10, 30, 50, 70 y 90 %.
4. El peso: de 4.18 M a 3.6 M o menos. Ya medido: el valle de la costa sin tortuga pesa 4.55 M y el del prado 3.85 M. Los 0.7 M de más vienen de esa base, no del arrecife; lo primero que hay que mirar son tres mallas de unas 130 copias, de 75 mil cada una con su sombra: por el sitio y el número parecen las palmeras, sin comprobar.
5. De noche, el arrecife brilla un poco más, sin tapar los faroles.
6. Las mesas de coral, inclinadas hacia la cámara.

**Para todas las montañas:** en la cumbre serán cinco (los tres hermanos, uno más pequeño que llega en otro lote, y Puppy). La repisa debe caber para cinco en dos filas, con las cinco caras a la vista.

27 dic 2026. Solo cómo se ve: sin habitantes, y el pueblo de abajo es el de siempre. Archivos: `tortugas.mjs`, `montes/tortuga-comun.js`, `montes/caminante*.js` (A) y `montes/arrecife*.js` (B).

| | A · La caminante | B · La del arrecife |
|---|---|---|
| Lámina | [tortuga-a.webp](pagina/img/tortuga-a.webp) | [tortuga-b.webp](pagina/img/tortuga-b.webp) |
| Quién es | De tierra, de pie y de perfil; baja a beber al nacimiento | Marina, de frente, recién salida del agua; saluda con una aleta |
| La montaña | El caparazón: placas en punta, con sus anillos, y huertos en las juntas | El caparazón de carey azul y, encima, un arrecife en gradas |
| La subida | Por la cola; dos vueltas entre las hileras de placas, y la cumbre | Por la aleta izquierda; dos vueltas por el caparazón y tres por el arrecife |
| Los 100 mil | Casa redonda con techo de placa, junto a la pata | Casa caracola en la arena, junto a la aleta |
| El millón | Una garita con campana, sobre el cuello | Una almeja abierta con su perla |
| Casas de muestra | Tres en el borde y dos en el lomo | Dos en mesas de coral y una en la ladera |
| En el teléfono | La cabeza y las dos patas de adelante | La cabeza y las dos aletas de adelante |
| Peso de día a 1920 | 235 llamadas, 3.58 M | 235 llamadas, **4.18 M** (el tope es 3.6) |

**Recomendación: la B.** Es la que más se distingue de las demás montañas: la aleta en alto se reconoce antes que el caparazón, la cara queda de frente y el arrecife da sitio para un pueblo distinto a todos. La A se lee igual de rápido y pesa menos, pero su monte verde con terrazas se acerca más a lo que ya hay.

**Lo que no me convence**
- A: las placas se ven algo duras de lejos y apagadas de noche; la cola se funde con el prado sin un final claro; detrás de la cola, el caparazón queda verde y liso.
- B: a media subida, «Tú» pasa justo detrás de la cabeza; las mesas de coral se ven de canto desde la portada; el brillo del arrecife de noche es tímido.

**Para el lote**
- A: la muesca del borde donde entra el camino.
- B: bajar unos 0.6 M de triángulos; decidir si la aleta se queda en alto o si es un saludo a ciertas horas.
- Las dos: ojos cerrados cuando el valle descansa, dónde se posan los animales y el pueblo de abajo con su propia cara.

**Sin comprobar:** dentro de la app con el saldo encima, los doce lados, la lluvia, las fiestas, los cruces y un teléfono real.

**Cómo se sacan:** `node bocetos.mjs postales m-tortuga-a <tomas> <carpeta>`, con las cinco tomas `a-…` de `tomas/tortuga-dos.json` (las `b-…`, con `m-tortuga-b`), y `python3 laminas.py tortuga-a <carpeta>`.
