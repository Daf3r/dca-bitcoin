# 634 · El día de los vecinos nuevos

Lote 18, idea 56. Qué hacen los once, y cómo se logra que ninguno tope con otro ni con los de siempre. Va en `valle3d/fuente/vecindad.js`.

## Su día
- **Aparte de los guiones de hoy**: ningún guion de la plaza cambió. Los nuevos viven al poniente de la iglesia, donde ninguna escena llega.
- De 6 a 10, cada quien en su trabajo; desde las 10, casi todos en la calle nueva, donde más se ven; a las 21 se van a dormir. Entran y salen por detrás de su casa.
- Cada rato alguien se da una vuelta y vuelve. Quien queda al lado de otro conversa: se miran y asienten.
- **Con lluvia** todos se van a su casa andando, y al escampar vuelven.
- **Se pueden tocar**, como los demás: saludan y miran a la cámara.

## Que nadie tope con nadie
Para cada hora se arma una agenda: quién está dónde y cuándo camina. Antes de salir, cada quien mira por delante todo su camino; si va a pasar a menos de 1.75 m de alguien, espera. Quien no encuentra hueco se organiza antes que los
demás. Todo sale del reloj, así que se comprueba sin pintar: `tests/los_vecinos.mjs` recorre el día y falla si dos se acercan a menos de 1.6 m o si alguien salta.

Lo que no se sabe de antemano (que llueva, que en la plaza empiece otra cosa) se resuelve andando: cada uno sigue desde donde está. La agenda nueva se arma en pedacitos, para no frenar la escena.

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
- Lo más cerca que pasan dos son 1.9 m. [La tira](../pulido-visual/pueblo-crece/634-el-desfile.webp).
- Con lluvia no hay desfile a esa hora.

## Se miró en imagen
La calle desde sus dos cámaras (nadie le tapa la cara a otro por la tarde), la visita en cuatro momentos, el desfile entero, y [una caminata con su paso y su giro](../pulido-visual/pueblo-crece/634-una-caminata.webp).
