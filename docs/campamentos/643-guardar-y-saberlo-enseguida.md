# 643 · Guardar y saberlo enseguida

**De la lista del [640](640-que-se-mueve-y-como.md):** guardar una compra era una fila de esperas (8) y, al abrir en el teléfono, el saludo empujaba lo de abajo (16).

## Al guardar
Lo primero es **saber que se guardó**. Lo demás (la montaña, la parada, la fiesta) viene detrás y no hace esperar a nadie.

| Desde que se toca «Guardar» | Antes | Ahora |
|---|---|---|
| Aparece el comprobante | 1.8 s | 1.4 s en el teléfono, 1.0 s en el monitor |
| Se lee el monto | 2.7 s | 1.9 s y 1.5 s |
| Se puede deshacer (el aviso de abajo) | 4.5 s | 2.8 s en el teléfono; en el monitor, a la vez que el comprobante |

Medido con `SOLO=guardar node tests/flujo.mjs --inventario`, en la máquina de pruebas, que va más lenta que un aparato de verdad.

- **El comprobante sale en cuanto se va la hoja**, aunque la página todavía esté subiendo hacia la montaña. Sale de la caja de corrido, no a tirones.
- **El aviso con «Deshacer»** sale enseguida en pantalla ancha, porque ahí no tapa nada. En el teléfono comparte sitio con la caja y espera a que se vaya.
- Todo se sigue saltando con cualquier toque o tecla [513], y con una compra que cruza meta manda la fiesta, como siempre [59].

## Al abrir
- **La cabecera ya tiene su alto** aunque el botón de la cuenta no haya llegado: el saludo no baja 25 px.
- **En el teléfono, «esta semana» sale en su sitio definitivo:** el hueco de las compras se guarda desde el principio, y no la empuja al llenarse.

## Cómo se comprueba
`tests/flujo.mjs` (guardar), `tests/subida_3d.mjs` y `tests/orilla_viva.mjs` (la cámara después del comprobante) y `tests/pulso_resumen.mjs` (la semana, al abrir).
