# 495 · El modo TV con el valle en 3D

El dueño usa el modo TV en su monitor, no en una tele, y ahí seguía todo dibujado. Ahora es el valle en 3D, vivo y a la misma hora que la app.

## Qué hace
- **Las tarjetas no tapan nada**: la montaña, el sendero, los letreros y los osos se miden desde la cámara del valle (`tele-3d.js`), y `tv.js` coloca las suyas con el mismo
  método de siempre. El saldo sigue a 8 px de la montaña con cualquier cifra.
- **La cámara sale de paseo**: a los dos minutos en la portada va a ver un lugar (la plaza, la laguna, el tren, la milpa, la cumbre o «aquí vas») y vuelve. Fuera de la portada
  quedan el saldo, la hora y el precio, y un cartel cuenta qué se mira. Quién decide el lugar es el mismo director del Modo ambiental [465].
- Con una compra nueva la cámara vuelve a la portada, que es donde «Tú» sube.
- El tren cruza el valle de verdad, así que no se dibuja otro encima: la última hora de la red se lee en su tarjeta.
- El álbum enseña sus láminas delante del valle, y al entrar en la tele no hay telón dibujado: su lienzo (o su foto de espera) ya está puesto.
- De 23:00 a 5:00 duerme como siempre: casi negra, con la hora, la luna y los ositos dormidos. El valle no se pinta.

## Lo que muerde
- `tresd.js: tele` es lo que se prestan `tv.js` y `tele-3d.js` para no importarse uno al otro (`estorbos`, `colocar`, `ir`). Fuera de la tele vale `null`.
- Mientras la cámara pasea (`data-tv-pasea`) no va nada encima, ni el saldo; todo vuelve al llegar. [816]
- Los tiempos del paseo son segundos de verdad (`performance.now`), no los del valle: un aparato lento no alarga el cartel.
- Sin tarjeta gráfica la tele es la de siempre: `sala.js`, las estaciones y su vía dibujada siguen como respaldo.

Pruebas: `node tests/tele_3d.mjs`.
