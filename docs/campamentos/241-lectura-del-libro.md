# Del gráfico al comprobante

Campamentos 241 a 246 de Libro DCA. El punto de partida son los gráficos de la versión `28619be` y una copia local de la aplicación con operaciones ficticias.

## 241 · Año por año

La sierra sirve de fondo a los doce meses. Una raya marca un mes sin compras y un punto identifica un aporte que se perdería a la escala del dibujo. La bandera señala el máximo mensual del libro cuando es único. Enero, junio y julio tienen etiquetas distintas incluso en la pantalla estrecha.

- USD y Sats usan las mismas compras, incluidas las extra. El máximo de todos los años fija la escala para poder comparar dos diciembres. Al cambiar la unidad puede cambiar el mes de la bandera.
- Al abrir un año aparecen sus doce meses. Cada mes con aportes muestra ambas cantidades exactas y enlaza las compras de ese periodo en Movimientos. El detalle solo se construye mientras se lee.
- Las ventas, los gastos y los traslados se quedan fuera de las barras. El cálculo anual acumula las dos series y el conteo mensual en la misma pasada.
- Una actualización de la cotización conserva el año y el enlace con foco. Con menos de dos meses con compras se conserva la regla de ocultar la comparación.

Las pruebas cruzan un cambio de año, dos compras en enero, una extra en marzo, una venta sola en abril y una compra de un centavo en octubre. El teclado cambia la unidad, abre el detalle y vuelve al mes tras consultar Movimientos.
