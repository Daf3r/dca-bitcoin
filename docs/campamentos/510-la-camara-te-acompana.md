# 510 · La cámara te acompaña

> **Ya no está.** El lote 8 llevó la caminata a la orilla del lago ([521](521-al-guardar-una-compra.md)), como decidió el dueño. Lo de abajo cuenta cómo era en la montaña.

Lote 7, idea 7. Al guardar una compra, la cámara baja junto a «Tú», sube a su paso y vuelve a la portada.

## Qué se ve
1. Cierra la hoja, sale [el recibo](513-el-recibo-sale-de-la-caja.md) y la cámara baja hasta «Tú».
2. Camina unos nueve metros, o más si la compra fue grande; deja huellas y prende [los faroles](509-cada-farol-una-semana.md) por donde pasa.
3. Llega, saluda, y ahí sale la tarjeta de la etapa si se cruzó una. La cámara vuelve.

Dura entre 7 y 10 segundos. **Se salta** con cualquier toque o tecla: «Tú» ya está arriba y la cámara regresa en poco más de un segundo. La compra ya está guardada antes de empezar.

## Cómo está hecho
- `montar.js: viaja(a)` da `{ llega, acaba, salta }`. Devuelve `null` si no se puede (otra vista, la tele, movimiento reducido): entonces «Tú» llega como siempre.
- `paisaje-3d.js: paseo.pide()` lo reserva al guardar. `hoja.js` hace esperar el aviso de «Deshacer» hasta que acaba, para que no se gaste su tiempo sin que nadie lo vea.
- Mientras dura, `html[data-paseo]` esconde los textos pequeños de la portada: sobre la roca no se leían. Queda el saldo. La tarjeta de la etapa sube hasta el número y no le tapa la cara a «Tú».
- Si alguien cambia de vista a medio camino, las dos promesas se cumplen: nadie se queda esperando.
- El valle en 3D solo está con «todos» los efectos: con «esenciales» y «ninguno» se ve el dibujo, y «Tú» sube como siempre.
- «Ver una prueba» de la celebración (solo del admin) sigue con la subida de siempre, sin paseo.
