# 513 · El recibo sale de la caja

Lote 7, idea 94. Al guardar una compra, la panadera da vuelta a la manivela, sube la moneda y el comprobante sale por la ranura con los sats, el monto y el día.

- Dura menos de dos segundos y se salta con cualquier toque, tecla o rueda. No tapa nada que se pueda tocar.
- La compra ya está guardada cuando empieza: si algo falla aquí, no se pierde nada.
- Está en `recibo.js`; la foto de cuatro cuadros es `foto-caja.webp` (tomas en `valle3d/caja.json`, la caja en `mostrador.js`). Se prepara al abrir la hoja, para que ya esté bajada.
- Sale también con el dibujo, sin 3D. Con «ninguno», no. Al corregir una compra, tampoco: es para lo nuevo.
- Un lector de pantalla no la oye: el aviso de «Anotado» ya lo dice.
