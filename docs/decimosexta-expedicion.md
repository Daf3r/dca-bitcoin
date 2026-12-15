# Decimosexta expedición · El valle desde la sala

## 356 · Abrir el paisaje con el saldo

La montaña y la plaza pueden aparecer mientras se descargan los interiores. El libro sigue decidiendo cuándo están listas la navegación y las tarjetas. Hay un solo ascenso. Una cuenta sin compras, una apertura discreta, una entrada por atajo o una sesión de TV conservan su ruta habitual.

- La portada confirma el rol al recibir la cuenta y respeta el espacio de «Anotar». Al llegar la hoja completa se mide el escenario y se aprovecha un turno libre si el navegador lo ofrece.
- El paisaje y el resto del libro comparten las consultas de banderas, cumpleaños, firmas y fiesta. Si falta una, la carga habitual conserva su último valor disponible. No se duplica la consulta.
- Para reutilizar el dibujo deben coincidir el día, la cuenta, el libro y las medidas. Si cambia la orientación o llega una corrección, manda el dibujo nuevo. Las acciones del paisaje se habilitan cuando ya tienen respuesta.
- Si Historia termina de cargar después de la montaña, recibe las medidas del relieve actual. Al activar las dos orillas desde el pueblo, la torre y el castillo aparecen aunque el primer dibujo ya haya terminado.
- La búsqueda de sitio para las estrellas omite las filas que quedan fuera de alcance. Entre el relieve y el cielo queda un turno para atender la entrada.

### Comprobación

`tests/dieciseis_apertura.mjs` retiene la Galería y comprueba que ya se ven el escalador y la plaza, que ambos se conservan al abrir el libro y que se entra a Piedras. Incluye el giro con una cuenta de lectura y movimiento reducido, una respuesta de error en firmas y la ruta discreta. También se ejecutaron las comprobaciones de los campamentos 305, 343 y 347 en Chromium y WebKit de Linux.

### Primera apertura con caché vacía

Se alternaron la base `e1a418f` y esta versión en Chromium de Linux, con 52 movimientos ficticios, ventana de 412 × 823 y escala 1,75. Se usó un contexto nuevo para cada apertura. Las cifras son medianas en milisegundos de seis aperturas por versión y perfil. La red limitada simula una latencia de 65 ms y una descarga de 260 kB/s. «Plaza» corresponde al primer cuadro tras dibujar en el lienzo y «Navegación» al momento en que el contenido principal sale de `inert`.

| Red | Versión | Saldo | Escalador | Plaza | Navegación | Tarjetas de Resumen |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Limitada | Base | 1206 | 5432 | 5926 | 5032 | 5492 |
| Limitada | 356 | 1202 | 4140 | 4310 | 5353 | 5500 |
| Local | Base | 552 | 1516 | 1829 | 1176 | 1567 |
| Local | 356 | 544 | 1521 | 1812 | 1318 | 1576 |

En la red limitada se ve el escalador 1,29 s antes y la plaza 1,62 s antes. El saldo y las tarjetas se mantienen a menos de 10 ms de sus medianas anteriores en ambos perfiles. La navegación se habilitó 321 ms más tarde con la red limitada y 142 ms más tarde en local. La diferencia de la plaza en local fue de 17 ms. Conviene comprobar en un dispositivo real el tiempo hasta el primer toque en «Anotar» y «Movimientos» tras actualizar la app. Estas medidas corresponden a la apertura y son independientes de los fps al deslizar.
