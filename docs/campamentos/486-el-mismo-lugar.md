# 486 · El mismo lugar, el primer día y hoy

Idea 89 de [la próxima versión](../proxima-version.md). En Historia, junto a la película, una tarjeta abre el valle a pantalla completa con la misma cámara en dos días y una
raya que se arrastra: a la izquierda, el primer día (al pie, con el camino apagado); a la derecha, hoy. El primer día se puede cambiar por cualquier fecha del libro.

## Qué se ve
- Cada lado dice su fecha y **su saldo de ese día**, entero. No compara ni opina: nada de «subiste tanto».
- **El otro día es ese día de verdad**: sus árboles, su nieve, su tiempo, la gente que había en la plaza y hasta dónde iba «Tú». Las banderas de la cabaña y de la torre están
  solo si ya se había llegado, como en la [película](484-la-pelicula-en-3d.md). La carpa de la próxima parada y las huellas son cosa de hoy.
- **La hora es la de ahora en los dos lados.** Así lo que cambia es el valle, no la luz.
- Al abrir se ve entero el primer día y la raya se corre sola hasta la mitad. Con menos movimiento, ya está a la mitad.
- La fecha va de la primera compra a hoy. Si se escribe una de fuera, se queda en la más cercana.

## Cómo está hecho (`antes-y-hoy.js`, que se pide al abrir)
- **Son dos fotos, no dos escenas.** El valle se muda a la ventana (`paisaje-3d.js: mudar`, con `quieto`), se retrata dos veces y se queda parado: mover la raya no pinta nada en 3D.
- `montar.js: postal` pone el día de golpe (nadie llega andando), copia el cuadro en un `<canvas>` y no toca la cámara. Es un `<canvas>` y no una `<img>` porque la CSP no deja
  usar imágenes `blob:`. `alHoy` devuelve el valle a hoy antes de cerrar. Al cerrar, las fotos se sueltan: a pantalla completa pesan.
- Al cambiar de fecha se repite solo la foto de la izquierda; si cambia el tamaño de la ventana, las dos.
- **La raya** es un `input type="range"` de verdad, transparente y del tamaño de la foto: sirve el dedo, el ratón y el teclado, y dice «60 % del 17 dic 2025 y 40 % de hoy». La foto
  de encima va en una ventana que se corre con la raya mientras la foto se corre al revés: solo se mueve `transform`.
- La fecha que ya no se ve se retira.
- Si el 3D se apaga con la ventana abierta, se cierra.

## Sin el valle en 3D no sale
El dibujo no sabe enseñar otro día desde fuera: la película lo redibuja, y con una sola escena en el documento (el porqué está en el [23](23-tu-camino-otra-vez.md)) habría que
convertirlo en imagen. Eso está descartado desde el 67c. Con «esenciales» o «ninguno», en la tele y con ahorro de datos, la tarjeta no está.

La tarjeta es `#dh-lugar`: `dh-antes` ya era el saldo de la fecha inicial en el recorrido de Historia. La enseña y la abre `pelicula.js`. Su foto (`foto-antes.webp`) son dos tomas de
`valle3d/tomas.json` unidas en `fotos.py`.

Prueba: `tests/antes_y_hoy.mjs` (la cámara no se mueve entre una foto y otra, qué había en cada una, la raya con teclado y ratón, las fechas, los cuatro tamaños con letra muy
grande, y que al cerrar todo vuelve). Falta verla en una pantalla con GPU y en el iPhone.
