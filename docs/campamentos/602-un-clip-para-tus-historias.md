# 602 · Un clip para tus historias

Lote 16, idea 23. En el Modo ambiental, el botón de la cámara deja elegir **Foto** o **Clip**. El clip son diez segundos del valle en vertical (1080 × 1920, 30 cuadros por segundo), desde el lugar y a la hora que uno elija. Se guarda o se comparte.

- **Solo el paisaje.** El Modo ambiental no sabe nada del libro: ni saldo, ni metas, ni letreros. Hasta la altura del caminante sale de la hora, no de lo ahorrado.
- **Sin sonido**, y lo dice: el sonido del valle empieza siempre apagado, y en una historia cada quien pone su música.
- Se hace en el aparato y no se manda a ningún lado.
- Mientras se encuadra, la gente se mueve (en la foto se queda quieta). Al grabar, la cámara se acerca apenas; con el movimiento reducido, no.
- Si después se cambia el lugar, la luz o el encuadre, vuelve a ofrecer «Grabar 10 segundos».

## Cómo está hecho
- **Cuadro a cuadro, sin mirar el reloj** (`montar.js: rodaje`): cada cuadro adelanta el valle un treintavo de segundo. En un aparato lento tarda más, pero el video sale igual de fluido. Con `captureStream` se habrían grabado los tirones.
- `clip.js` comprime con WebCodecs y arma el MP4 (`armaMp4`, unas cincuenta líneas; no hace falta librería). Intenta H.264, que lo abre cualquier teléfono; donde no lo hay, VP9.
- Donde el navegador no tiene WebCodecs no sale el selector y queda la foto, como antes. Safari lo trae desde la 16.4.
- Mientras graba, el lienzo se queda dentro del marco: se ve lo que está saliendo.

## Lo que muerde
- Hay que tomar el cuadro en el mismo turno en que se pintó: después, el lienzo ya está vacío.
- «Compartir» sale al acabar, con su propio toque: el permiso del primer toque caduca antes de que termine de grabar.
- Este contenedor no comprime H.264. El archivo se probó con VP9 (`tests/el_clip.mjs`); **falta verlo en el iPhone y en Windows**.
