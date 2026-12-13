# La estación y el calendario

Los siete [campamentos 219 a 225](219-decimotercera-expedicion.md) dieron pie a cuatro más durante el recorrido con el libro de muestra.

| Campamento | Qué se comprueba | Estado |
| --- | --- | --- |
| 226 · El retiro completo | Un corte de red entre el traslado y su comisión | Pruebas de API y de navegador |
| 227 · El calendario de la red | Una lectura más breve de la emisión, la dificultad, el millón y el halving | En diseño |
| 228 · El tren de carga | Comparar la ocupación y las comisiones, calcular los sats sin perder las unidades | En diseño |
| 229 · El día del hito | El halving y el millón en la plaza con sus propias señales y movimiento regulable | En diseño |

## 226 · El retiro completo

Se reprodujo el fallo al enviar un retiro a una wallet y cortar la respuesta después de que el servidor lo escribiera. Como el gasto se anotaba en una segunda petición, la comisión podía quedarse sin registrar. La previsión en la hoja tampoco la descontaba.

- Ahora el formulario calcula el saldo de Quantfury con los sats recibidos **más** la comisión. Si la suma se pasa o falta la cotización para calcular el gasto, el retiro con comisión permanece en el borrador.
- El servidor guarda el traslado, el gasto, la auditoría y el recibo en la misma transacción. Los clientes anteriores siguen admitidos. Un servidor anterior rechaza el retiro con comisión incluido en la petición nueva, evitando un guardado parcial.
- Con la hoja abierta, el reintento conserva el precio del primer intento. El servidor reconstruye la respuesta con las filas vigentes. No vuelve a crearlas.
- Una vez anotados, el retiro y su gasto conservan la independencia que ya tenían. Si después se anula solo una de las partes, el recibo pide revisar Movimientos. La comisión de un traslado **entre dos wallets** sigue vinculada al traslado y se anula con él.
- La migración 26 añade `recibos_retiro` con los dos identificadores necesarios para recuperar la respuesta. Nada se empareja por precio, fecha o importes. Los asientos anteriores, la representación de los traslados y los archivos CSV permanecen intactos.

### Pruebas con el libro de ejemplo

`tests/test_envios.py` cubre dos peticiones simultáneas, una clave de reintento con datos distintos, la anulación en los dos órdenes, el saldo exacto y el caso de un sat de más. `tests/test_api.py` comprueba la actualización de la base desde la versión 24, el arranque repetido y la restauración. `tests/recibo_retiro.mjs` corta la respuesta en Chromium, modifica el precio y reintenta. Comprueba además el saldo disponible y el aviso de una anulación parcial.
