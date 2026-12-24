# 519 · La ida y la vuelta

Cómo se llega a la orilla, qué se puede tocar allí y cómo se vuelve. Se abre con `tresd.js: irALaOrilla(desde)`, que carga `orilla-viva.js` la primera vez.

## Qué se ve
- **La cámara cruza el lago** en unos dos segundos. Arriba quedan el saldo y lo que falta; detrás, la montaña; en el sendero, «Tú», con la brasa hasta los pies.
- **El letrero de madera** dice el lugar, los sats y cuánto falta. Al tocarlo se acerca la cámara y se voltea: BTC, dólares al precio de hoy y el tiempo a tu ritmo.
  A su lado, el buzón rojo con la carta de esa meta (solo el dueño del libro puede escribirla).
- **Las flechas** van al lugar anterior y al siguiente, también a los que faltan por hacer. En un lugar ya pasado, el letrero dice el día en que se llegó.
- **«Tú»** abre el equipo. **La bandera de la cumbre** abre las cumbres.

## Cómo está hecho
- **Es una ventana (`<dialog id="d-orilla">`) transparente encima del valle**: el foco no se escapa, Escape cierra y al volver el foco queda en quien la abrió.
  Los botones son zonas de toque que `coloca()` pone en cada cuadro sobre el letrero, el buzón, «Tú» y la cumbre.
- **Las cifras salen de `orilla-datos.js: datosOrilla()`**, con las mismas cuentas de siempre (`lib.js`, `ritmo`). La tele usa las mismas.
- **Con el teclado**: Tab entre los botones, ← y → para cambiar de lugar, Intro para voltear el letrero y Escape para volver. Cada cambio se dice en `#or-dice`.
- **Movimiento**: con efectos «esenciales» no hay vuelo, solo un fundido; con «ninguno», el cambio es inmediato.
- **Sin 3D** se ve la foto del lugar (`foto-lugar-<id>`) con el letrero de madera en HTML y los mismos botones.
- `html[data-en-orilla]` vale `3d` o `foto`. No se llama `data-orilla` porque ese atributo ya lo usa `cielo.js` para quien está en el lago.
- **La tele** visita la orilla como una escena más, de 40 segundos y sin botones (`director-camara.js`, lugar `orilla`). De noche y con lluvia sale menos.

## Pruebas
`node tests/orilla_viva.mjs`: ida y vuelta con el teclado, lo que se oye en cada lugar, el foco, los textos y los tamaños. `PARTE=foto` prueba la versión sin 3D
(13 s) y `PARTE=tresd`, la del valle (60 s). `tests/director_camara.mjs` comprueba cuándo la visita la tele.
