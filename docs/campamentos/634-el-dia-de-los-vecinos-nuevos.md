# 634 · El día de los vecinos nuevos

Lote 18, idea 56. Qué hacen los once, y cómo se logra que ninguno tope con otro ni con los de siempre. Va en `valle3d/fuente/vecindad.js`.

## Su día
- **Aparte de los guiones de hoy**: ningún guion de la plaza cambió. Los nuevos viven al poniente de la iglesia, donde ninguna escena llega.
- De 6 a 10, cada quien en su trabajo; desde las 10, casi todos en la calle nueva, donde más se ven; a las 21 se van a dormir. Entran y salen por detrás de su casa.
- Cada rato alguien se da una vuelta y vuelve. Quien queda al lado de otro conversa: se miran y asienten.
- **Con lluvia** todos se van a su casa andando, y al escampar vuelven.
- **Se pueden tocar**, como los demás: saludan y miran a la cámara.

## Que nadie tope con nadie
Para cada hora se arma una agenda: quién está dónde y cuándo camina. Antes de salir, cada quien mira por delante todo su camino; si no le queda aire con alguien, espera. Quien no encuentra hueco se organiza antes que los demás.

| Entre dos, de centro a centro (`aire`) | |
|---|---|
| Los dos parados, o uno parado y otro pasando | 2.3 m |
| Los dos caminando | 2 m |
| Más lo que sobresale: el mazo, 0.35; el cono y el balde, 0.2; el micrófono y el maletín, 0.15; el reloj, 0.1 | |
| La mamá y los gemelos entre sí, que son chiquitos y van juntos | 1.8 m parados, 1.5 caminando |
| De una pared | 0.95 m |

- Al principio era 1.6 m para todos, y un oso mide unos dos metros de mano a mano: el mazo del carpintero le llegaba a la oreja a la doctora. Se movieron los sitios y los caminos para que quepan estas medidas: por la calle de atrás se
  camina más cerca de las casas de enfrente (`A_PIE`, que también despeja las matas), y en la plaza hay un cruce entre el locutor y la costurera.
- Todo sale del reloj, así que se comprueba sin pintar: `tests/los_vecinos.mjs` recorre tres días enteros y el del desfile, segundo a segundo, y falla si a alguien le falta aire, si roza una pared o si salta.

Lo que no se sabe de antemano (que llueva, que en la plaza empiece otra cosa) se resuelve andando: cada uno sigue desde donde está. La agenda nueva se arma en pedacitos, para no frenar la escena.

## A nadie se le tapa la cara, ni parece parado sobre otro
Se revisó también contra las cosas, no solo contra los otros osos, desde las dos cámaras de «la calle» (1920 y 390) y con todas las obras puestas. Se movieron dieciocho sitios de nueve vecinos. Los que más se notaban:

| Quién | Qué lo tapaba | Dónde va ahora |
|---|---|---|
| El gemelo, en su vuelta | La torre del tobogán | A un lado, entre el tobogán y la mamá |
| El relojero, en su vuelta | El techo de los caballitos | Al lado del pozo, a la vista (sirve con y sin caballitos) |
| La bombera, por la tarde | El poste del farol y el hombro del carpintero | Más atrás, entre la clínica y la relojería |
| La bombera, por la mañana | Las casas de delante | En un claro entre las casas, o entera detrás de la suya |
| La heladera, en su vuelta | Quedaba pegada a la costurera | Junto a su puesto |
| La florista | Los caballitos y la heladera | Un paso a la izquierda, y su vuelta junto al árbol de los años |
| El carpintero, por la tarde | Las botas del relojero caían justo sobre su gorro | Al centro, entre la costurera y la doctora. Su puesto es ahora del locutor, que es más bajito |
| La doctora, por la mañana | El techo del pozo | A la orilla de la pérgola |

- **Solo cuenta quien está parado.** Al caminar se vale un momento: por detrás del pozo se pasa en seis segundos o menos, y nadie espera ahí.
- De 6 a 10 hay quien está en la calle de atrás, entero detrás de una casa. No se le ve, así que no se ve cortado. El carpintero, el gemelo y la costurera asomaban a medias: se corrieron un paso.
- **Lo mide `node valle3d/caras-calle.mjs`**: pinta la calle por profundidad, saca la silueta de cada vecino y recorre el día segundo a segundo. Falla si alguien pasa más de cinco segundos parado con más de un quinto de la cara
  tapada, o con más de la mitad del cuerpo. También si dos están parados y las patas del de atrás caen a menos de un décimo del alto del de delante, contado desde su coronilla: así se vio lo del carpintero. Limpio en dos días enteros con 16, 14, 12 y 8 pasos y las seis obras.

## La visita a la plaza
- **La semana en que llega**, el vecino baja a la plaza a presentarse, de 8 a 20. Después, en un día corriente, baja uno distinto cada día, un rato a las 9, a las 11, a las 14 y a las 16.
- **Nunca** en una fiesta, una historia de varios días, un encuentro, el circo, una meta, Navidad o con lluvia (`cabeEnLaPlaza`).
- **Su sitio** (−43.4, 113.2), sobre la piedra, junto a la fuente. El primero tapaba la pizarra en la clase y pisaba la grama. Este se escogió midiendo cuánto tapa en los siete momentos corrientes, desde la portada, el teléfono y
  la vista de la plaza: a nadie. [Se ve aquí](../pulido-visual/pueblo-crece/634-visita-a-la-plaza.webp).
- El cartel de la plaza dice quién anda de visita.

## El desfile
El día en que se llega a 10M, a las 10, a las 16 y a las 18, desde el minuto 5:30.
- **Van los once, siempre juntos.** Cada quien tiene su puesto, el más cercano a donde pasa la tarde. Llegan, arrancan a la vez, dan ocho vueltas a los caballitos al mismo paso saludando por turnos, se paran a la vez y
  se van por turnos. Dura unos cuatro minutos.
- La primera versión metía a cada uno donde hallaba hueco, y marchaban cuatro. Ahora la hora se organiza alrededor del desfile: nadie sale a dar una vuelta en ese rato.
- Siguen las mismas medidas de aire, también al llegar a su puesto y al irse. [La tira](../pulido-visual/pueblo-crece/634-el-desfile.webp).
- Con lluvia no hay desfile a esa hora.

## Los once se dibujan de una vez
Cada oso son tres dibujos: la piel, el contorno y la sombra. Once vecinos eran treinta y tres, y con el teléfono acostado el valle se acercaba demasiado a su tope. `vecindad-junta.js` junta sus formas en una sola pieza con los
huesos de todos: tres dibujos en total, y cada quien se mueve igual que antes (la imagen cambia en unos doscientos puntos de los bordes). Quien ya entró a su casa se encoge hasta no verse. Sirve porque ninguno se cambia de ropa.

## Se miró en imagen
[La calle por la tarde](../pulido-visual/pueblo-crece/634-la-calle-de-tarde.webp), en cuatro momentos, la visita en cuatro momentos, el desfile entero, y [una caminata con su paso y su giro](../pulido-visual/pueblo-crece/634-una-caminata.webp).

También en el teléfono (390, 320 y acostado), de día, de noche, con lluvia y con la tormenta llegando. Acostado, al telón de la tormenta se le veía el borde por la izquierda: se ensanchó (`tormenta.js`).
