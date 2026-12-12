# Campamento 86 · Todo el libro

## El mirador de la cuenta

«Tu cuenta» abre con la inicial, el nombre, el permiso y un saludo del oso desde un mirador. La ilustración y los pictogramas se montan la primera vez que se abre el menú. El saludo y las aves se animan solo con efectos completos y el mirador a la vista. Los iconos se repiten en las filas y en los accesos configurables, con el nombre del ajuste siempre escrito. En escritorio, perfil y accesos comparten el renglón. En móvil, los accesos quedan debajo, antes de la primera lista. En las pantallas más pequeñas con letra grande, se reparten en dos filas.

### Accesos del 91 · R3

1. Abrir el lápiz «Elegir accesos rápidos». De inicio se ofrecen Metas, Historia y Modo TV.
2. Tocar una selección para quitarla y después la acción deseada para añadirla al final. Los números muestran el orden. Guardar entre una y tres. «Restablecer» vuelve a la selección inicial antes de guardar.
3. «Cancelar» o Escape descartan la edición y devuelven el foco al lápiz. En Sesiones, la vuelta regresa a la acción que abrió la página.

`libro.cuenta.accesos` guarda solo los identificadores en el dispositivo. Sirve para las distintas cuentas que lo comparten. Cada apertura filtra las acciones desconocidas, repetidas y sin permiso. Al pulsar se vuelve a comprobar la acción. Las filas conservan las restricciones de cada sesión y el servidor conserva sus controles. Cuando el almacenamiento está bloqueado la selección dura esta visita.

### Comprobaciones

- En Chromium con datos de prueba se recorrieron el menú y la edición a 320, 390, 768, 844, 1.440 y 2.560 px. Se alternaron tema oscuro y tema claro con letra máxima y contraste alto. En las 24 combinaciones se comprobó el ancho y el tamaño de los controles. Ocho revisiones con axe a 320 y 1.440 px sin infracciones detectadas.
- Las pruebas del 86 en `tests/test_ui.mjs` incluyen administrador, lectura, orden, persistencia, cancelaciones consecutivas por teclado y vuelta al acceso. La prueba del 62 conserva sus límites de altura para teléfono y escritorio.
- Quedan pendientes para la salida del 86 el resto de ventanas, los formularios, la bienvenida, la privacidad de importes, la marca y una revisión de todo el libro con teclado y zoom.
