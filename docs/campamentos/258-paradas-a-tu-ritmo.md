# Paradas a tu ritmo

Los campamentos 258 a 262 añaden refugios para las próximas semanas. Las banderas grandes, las primeras llegadas y las metas elegidas a mano permanecen en el libro.

## 258 · Cómo se elige una parada

El recorrido se calcula en el navegador a partir de las compras, ventas y gastos ya leídos por la cuenta. No hay solicitudes nuevas ni cambios en los datos guardados. Cambiar el precio del día no mueve una bandera. La cuenta de lectura usa el mismo libro.

1. Cada semana del calendario comienza el lunes. Los pagos habituales de una semana se suman. Se observan hasta 26 semanas, incluyendo las vacías entre compras. Hace falta actividad habitual en al menos tres semanas distintas. Para un libro corto cuenta el intervalo que ya cubren sus compras. Una quincena o un mes dejan sitio al periodo de la última compra.
2. Para estimar lo habitual se toma el menor entre el total comprado sin extras y la mediana semanal de las semanas activas multiplicada por su número. Se restan las salidas una sola vez y se divide por las semanas observadas. Un traslado mantiene el saldo. Su gasto de red se descuenta como cualquier salida.
3. Las extras cuentan en el saldo y cruzan paradas. No fijan el ritmo. Se busca un destino a unas dos semanas de avance neto, con una cifra redonda a la escala del paso. Si una etapa permanente queda a tres semanas o menos se aprovecha esa etapa. La previsión cubre tres destinos seguidos y respeta el límite de emisión.
4. La siguiente parada se reconstruye recorriendo las llegadas en orden. Avanzar no la desplaza. Después de una caída sostenida del ritmo se puede añadir otra antes. Se exige que la distancia restante supere seis semanas en tres semanas activas. Tras una pausa de al menos 26 semanas se aprende en el nuevo ciclo. Volver a una cota que ya se pasó no da otro sello.
5. Al empezar hay señales en 10, 25, 50, 75 y 100 mil sats. Si todavía faltan datos, hubo una pausa larga o las salidas anulan el ritmo, se puede consultar la distancia sin presentar una fecha como si se supiera.

El cálculo es una orientación en sats. La cotización de mañana, los gastos y la decisión de volver a comprar son desconocidos. No se programan compras ni se cambia la frecuencia de los avisos.

### Comprobaciones

- `node tests/rumbo_del_libro.mjs` cubre compras divididas, semanas sin actividad, frecuencias, extras, cambios de presupuesto, salida y regreso, saldos en ambos extremos, recálculo y 220 operaciones reproducibles. La prueba usa datos ficticios.
- La ruta se comparte entre las vistas del libro. La caché se invalida al cambiar fecha, sats, importe, tipo u origen habitual de una fila y al cambiar de día. Un nuevo precio no obliga a reconstruir el recorrido.
- Las reglas se comprueban en las pruebas de cálculos y de tipos en GitHub. Las cartas, avisos y la cronología de hitos permanentes conservan su propio calendario.
