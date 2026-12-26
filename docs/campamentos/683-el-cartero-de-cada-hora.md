# 683 · El cartero trae la última compra

Una vez por hora, en la tele, el cartero deja lo que hacía, cruza el prado y cuelga un sobre lacrado en el gancho del letrero ([680](680-la-tele-despejada.md)). La tabla de abajo da la vuelta y dice la última compra; él saluda, la lee y se va por delante de la plaza. Es lo que queda del día a día: la compra que acaba de entrar la cuenta el [vuelo](681-el-vuelo-de-la-compra.md).

![Llega, cuelga el sobre, saluda y se va; en el valle y en el reino](../pulido-visual/680/cartero.webp)

- **Cuándo.** Desde los y veinte de cada hora, con la hora del valle: en todas las teles sale a la vez. Si en ese momento no puede (la cámara anda de paseo, alguien le cierra el camino), lo intenta otra vez a los cinco segundos.
- **Cuándo no.** En una fiesta, una fogata o una obra, con lluvia, de 10 de la noche a 5 de la mañana, de 5:24 a 6:18 de la tarde (a esa hora sube el farolero por ahí mismo), si el letrero está en su otro claro, con el libro vacío, y con «Esenciales» o «Ninguno».
- **Dura unos 90 segundos**, a 2.1 m/s: 20 en llegar, 10 junto al letrero, 30 por delante de la plaza y 20 en volver a su sitio. Mientras se le ve, la cámara no se va a otro lado.
- **No se topa con nadie.** Antes de salir, y antes de volver a entrar, mira dónde estará cada quien cuando él pase: los osos, los animales y los vecinos del barrio. Si se cruzaría, espera; al volver espera fuera de la pantalla.
- Se va por la izquierda, de tres cuartos, y vuelve a entrar por ese lado: ni da la espalda ni le tapa la cara a nadie. El globero le dice adiós si tiene la patita libre.
- Lo que lleve en las manos lo guarda mientras dura la visita. La carta se queda en el gancho; la de la hora siguiente se cuelga encima.
- El maguey que quedaba justo detrás de su gorra no se planta en la tele: parecía pelo.

## Dónde está
`valle3d/fuente/cartero-tele.js` (el camino, las manos y el sobre), `montar.js: tele.reparte` (si puede) y `tv-letrero.js: laCarta` (cuándo). `tests/cartero_tele.mjs` lo mide sin pintar en los tres mapas y en cada rato del día: llega, la suelta con la patita en el sobre, no pasa a menos de 1.75 m de nadie, no da tirones y vuelve a lo suyo.
