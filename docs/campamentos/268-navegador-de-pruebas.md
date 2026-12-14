# 268 · Preparar el navegador de pruebas

En los ejecutores Ubuntu 24.04 de GitHub, la instalación de Chromium se detenía al actualizar el catálogo de Microsoft. En la ejecución 49199196265, la prueba de accesibilidad se quedó sin empezar porque ese índice devolvió HTTP 403. Chromium y las utilidades de PDF se instalan desde Ubuntu.

`scripts/instalar-pruebas.sh` concentra los pasos de instalación existentes. Cada orden de APT selecciona el catálogo de Ubuntu que trae la imagen del ejecutor. Conserva los espejos, las firmas y las actualizaciones de seguridad de esa imagen. La configuración se aplica solo a la orden actual. Las listas de otros proveedores quedan intactas.

- **Chromium.** La versión de Playwright fijada por el proyecto simula la instalación con `install-deps --dry-run chromium`. Si faltan paquetes, se verifica la lista completa, su cantidad y el formato de cada nombre antes de pasar argumentos individuales a APT. Tras instalarlos se repite la comprobación. Solo entonces se instala el navegador.
- **PDF.** Si faltan `pdfinfo` o `pdftotext`, se instala `poppler-utils` con el mismo catálogo.
- **Errores.** Un fallo de actualización, una lista inesperada, un paquete pendiente o una descarga fallida interrumpen la prueba. Al actualizar Playwright hay que contrastar el formato de la lista si cambia.

Se comprobaron la sintaxis de Bash y 15 escenarios aislados de instalación. También se ejecutó la CLI real de Playwright 1.63 con APT simulado y descarga en seco. En los dos YAML solo cambian las seis invocaciones de preparación. Se mantienen los eventos, los permisos, los trabajos y sus límites. En la ejecución 49200752880 de GitHub, la prueba de accesibilidad instaló las 19 dependencias pendientes y terminó sin infracciones en claro y oscuro.

## Cierre de los comprobantes con el teclado

En esa ejecución, la prueba de Movimientos a 1360 px volvió a abrir la comisión cuando intentaba abrir una venta. Chromium ya había devuelto el foco a la fila de la comisión, pero todavía podía llegar el evento `close` que restaura el foco en la lista. Se reprodujo retrasando ese evento hasta que la prueba enfocó la venta.

Ahora `tests/lectura_del_libro.mjs` escucha el cierre antes de pulsar Escape y espera a que se complete. Comprueba la devolución del foco, el título de la venta y la ausencia de un enlace a otro movimiento. Se mantuvieron los límites de tiempo y las comprobaciones anteriores. No cambia la aplicación ni el servidor de producción.
