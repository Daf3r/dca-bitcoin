# 511 · Un compañero para la subida

Lote 7, idea 55. En «Equipo», que se abre tocando a «Tú» en [la orilla](522-el-menu-repartido.md), se elige quién sube con «Tú»: nadie, el perro, el gato o el búho.

- **El perro** lo sigue por el sendero y se sienta a su lado.
- **El gato** va metido en un bolsillo cosido a la mochila, con las patitas en el borde. Se agacha cuando «Tú» saluda.
- **El búho** solo sale de noche, de 18:00 a 5:30, y se posa en la vara. De día no está.
- De diez a cinco, el perro y el gato duermen. Si esa noche [se acampa](512-la-noche-en-la-parada.md), el perro se echa delante de la carpa.

- En [la orilla](521-al-guardar-una-compra.md) va con «Tú» igual que en la montaña.

## Cómo está hecho
- `valle3d/fuente/companero.js`, con los animales de `animales.js`. Llevan otro pelo que los de la plaza, para que nadie los confunda.
- Se guarda en el aparato (`libro.companero`): es un gusto, no un dato. Empieza en «Nadie», y cambia al momento (`libro:companero`).
- En el retrato de Equipo cada uno va en su sitio: el perro a los pies con su sombra, el búho en la vara y el gato en la mochila, detrás del guía (`.eq-sube`, `foto-alforja.webp`).
- La opción no sale donde no hay 3D. Su foto es `foto-companeros.webp` (tomas en `valle3d/companeros.json`).

## Lo que muerde
- La cabeza de un animal dormido se coloca en su animación, no al armarlo: si no, flota.
- Lo que va dentro de algo se modela solo hasta donde asoma (`animales.js: gatoAsoma`). La primera versión metía el gato entero y el cuerpo salía por detrás de la bolsa; lo vio el dueño. Se comprueba girando la cámara alrededor, no solo de frente.
- El mismo repaso se pasó a todo lo que los osos llevan en la cabeza, por seis lados. Había tres fallos que de frente no se veían: el copete del guía asomaba por el gorrito de cumpleaños (sus siete fotos se rehicieron), las dos boinas dejaban una rendija por detrás y el velo de la novia se veía café por la espalda. Nadie lleva dos sombreros. La hoja la saca `valle3d/vueltas.mjs` y la lista de lo que se mira está en [LEEME](../../valle3d/LEEME.md), «Revisión de un modelo».
