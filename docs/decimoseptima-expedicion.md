# Decimoséptima expedición · Anotar y compartir

La revisión del 19 de diciembre se reproduce con datos inventados en bases temporales. No se modifica el libro de producción. La referencia de partida está en la [decimosexta expedición](decimosexta-expedicion.md).

## 373 · Una cifra conserva su significado

La hoja mantiene a la vista el signo y los separadores erróneos. Solo agrupa en miles una cifra válida. Si los sats, la comisión, el dinero, el precio, la fecha o el TXID son inválidos, muestra el motivo junto al campo y bloquea Guardar. El TXID es opcional. Un enlace del explorador con un identificador válido se reduce a sus 64 dígitos hexadecimales.

- Una compra, venta o traslado debe haber ocurrido entre el 3 de enero de 2009 y el día actual en El Salvador. Una carta, en cambio, puede abrirse a partir de mañana.
- Cuando todo el movimiento vale menos de un centavo se conservan hasta ocho decimales. A 50 000 USD por BTC, 1 sat vale 0.0005 USD. Una edición que conserva el importe lo envía sin volver a redondearlo. El cambio no recalcula compras existentes.
- En el libro y en cada wallet se revisan los cierres del día de la operación y de los días posteriores. No se puede crear o agravar un faltante en una wallet. Una edición excluye el movimiento anterior de la simulación. Dos ventas simultáneas se validan una detrás de otra en la base, incluso con clientes sin clave de reintento.
- El exchange puede tener retiros históricos sin conciliar. Si el saldo global alcanza pero una venta en el exchange descuadra el reparto, la hoja muestra el cierre y pide confirmación. La API mantiene la compatibilidad con esos libros y exige siempre saldo global suficiente. El bloqueo por wallet se aplica tanto en la hoja como en el servidor.

La hoja identifica el tipo y enumera los campos recuperados sin copiar sus valores en el aviso. «Descartar borrador» afecta solo a esa ficha en este navegador. Los borradores duran hasta siete días. Ante un envío sin confirmar se conserva la comprobación del recibo para evitar duplicados.

Las metas piden un entero positivo. En Cartas solo se actualiza el aviso del campo que se está corrigiendo. Elegir una etapa retira el aviso de fecha. Los mensajes de red siguen visibles.

### Anular, conservar y limpiar

**Anular** deja el movimiento fuera del saldo, el conteo y el CSV de movimientos vigentes. La fila permanece marcada como anulada y la auditoría conserva las acciones y los valores anteriores y posteriores, visibles para administración. El listado se pagina de cien en cien. Esa paginación no limita la retención. El libro no ofrece una purga por movimiento. Las copias existentes también pueden contener la fila. Descartar un borrador no anula una operación ya enviada.

Para probar la limpieza completa, usar un libro de prueba independiente y credenciales ficticias. Nunca reutilizar una base o una carpeta de respaldos de producción.

1. Registrar el saldo y el número de compras del libro temporal.
2. Guardar una compra, recargar, abrir su comprobante, editarla y confirmar el nuevo saldo.
3. Anularla y volver a cargar. El saldo y el conteo deben coincidir con los iniciales. En Historial deben quedar el alta, la edición y la anulación.
4. Cerrar la sesión de prueba y detener el servidor temporal. Eliminar solo el entorno desechable completo, incluidos base SQLite, WAL, archivos auxiliares, copias, perfil y descargas. Una prueba en producción conserva el rastro aunque se anule.

### Pruebas reproducibles

Con el entorno de [operación](operacion.md) y Chromium de Playwright preparados, ejecutar desde la raíz del repositorio.

```sh
node tests/diecisiete_movimientos.mjs
node tests/cuarta_saldo.mjs
node tests/segunda_formularios.mjs
node tests/segunda_libro.mjs
BLOQUE="campamento 15A" node tests/test_ui.mjs
BLOQUE="(23) compras y ventas" node tests/test_ui.mjs
node tests/test_lib.mjs
python tests/test_api.py
python tests/test_envios.py
python tests/test_aleatorio.py
```

La API comprueba roles, rechazo de escrituras inválidas y restauración de copias de prueba. La restauración se realiza en un destino temporal. Esto no certifica el contenido ni la antigüedad de una copia real del servidor.
