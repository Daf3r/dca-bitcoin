# 807 · La tele va a donde pasan las cosas

El dueño, 29 dic 2026: «los carteles de precios del modo TV están bien, sino la experiencia como tal: se ve como muy lleno, muchos textos descriptivos, y los enfoques casi no pasan por las actividades de los hermanos, la plaza, etc.»

**Sin texto.** En la tele ya no sale el cartel que describía cada lugar. Quedan la hora, los precios, el saldo y el letrero del prado. En el Modo ambiental y en el recorrido a mano todo sigue igual.

**A dónde mira.** Antes la cámara escogía un lugar; ahora escoge a alguien que está haciendo algo:
1. **Quién hace qué** (`valle3d/fuente/actos.js`). Una vez por segundo el valle dice quién se mueve: los que juegan juntos cuentan como uno, y un vecino que llega cuenta sin que nadie lo apunte. No hay lista de nombres.
   - De los que siempre andan juntos no se va a ver a uno suelto mientras los suyos corren al lado.
   - Quien está de frente a la familia y le enseña algo es de ese grupo: se ve a todos.
2. **Desde dónde se ve** (`valle3d/fuente/tapado.js`). Un mapa del valle visto desde arriba, con todo lo que tapa: el plano que escoge no tiene nada delante ni atraviesa nada, y abre lo suficiente para que nadie quede cortado.
3. **A cuál le toca** (`app/static/director-tele.js`, cuentas puras). Cada parte tiene su cuota y se va a la que más debe. Quien acaba de llegar, o está celebrando, pasa antes. Se queda hasta que termine, entre 25 y 60 segundos, y puede pasar de una actividad a la de al lado sin volver a la portada.

| De 7:00 a 19:00 (valle · reino · remendado, en %) | Antes | Ahora |
|---|---|---|
| La portada | 70 · 70 · 70 | 34 · 34 · 34 |
| Los hermanos y Puppy | 7 · 7 · 7 | 28 · 25 · 29 |
| La plaza y los vecinos | 3 · 3 · 3 | 25 · 22 · 26 |
| La función del mirador (solo en el reino) | 0 | 9 |
| Lo demás (laguna, tren, «Tú», cumbre…) | 20 · 20 · 21 | 12 · 10 · 12 |

Esto se midió el 29 dic 2026. **Con la regla de los diez minutos y los ratos con alguien, las cifras de hoy están en el [810](810-la-tele-todo-el-dia.md).** Medido con el valle andando, media hora de cada hora de un día sin fiesta; hora por hora, en la [entrega 2](../pulido-visual/tele-en-vivo/entrega-2/README.md).

De 22:00 a 4:30 el valle descansa: portada y planos de lejos. Con fiesta, la plaza sube.

**La cámara se queda quieta.** Con el grupo en pantalla solo se corre un poco de lado. Voltea nada más si alguien del grupo se va a salir, y se adelanta a hacia dónde va. Antes seguía el centro del grupo: con dos niños corriendo alrededor de la fuente iba y venía, y partía a los vecinos de la orilla.

| Segundos con alguien partido por el borde (sesenta y tres minutos de día y catorce más, con el vecino nuevo) | Antes de este arreglo | Ahora |
|---|---|---|
| Alguien del grupo que se fue a ver | 0 en los tres | 0 en los tres |
| Otro vecino, en el valle | 354 | 150 |
| Otro vecino, en el reino | 73 | 24 |
| Otro vecino, en el remendado | 292 | 84 |

Los que quedan son casi todos gente que va pasando.

**Lo que se probó:**
- `tests/director_camara.mjs`: las cuotas de la tele a ocho horas del día; y que el Modo ambiental sigue con las suyas.
- `tests/cuotas_tele.mjs`: el valle de verdad, sin pintar, en los tres mapas. Que el borde no parta a quien se fue a ver. Y un vecino de mentira que llega a los dos minutos: la tele va a verlo antes de dos minutos más, sin saber cómo se llama. Con `DIA=30`, el día entero y al lado la regla de antes.

El Modo ambiental sigue con `director-camara.js`, sin un cambio. Sin 3D no hay paseo: se ve lo de siempre.
