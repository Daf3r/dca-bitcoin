# Decimotercera expedición

La expedición retoma tres propuestas de [Pulso del valle](../pulso-del-valle.md) y cuatro de la [duodécima](../duodecima-expedicion.md). Las pruebas locales usan cuentas y compras de ejemplo.

| Campamento | Alcance | Estado |
| --- | --- | --- |
| 219 | Primera visita a Gráficos, incluidos los accesos desde el saldo | Medición local en Chromium. Falta comparar en teléfono real. |
| 220 | Billetes del viaducto en Pulso de la red | Probado con teclado y emulación de puntero táctil. Quedan el mando y la lectura en voz alta en equipo real. |
| 221 | Vuelta desde Costo, Racha y Compras | Probado con pestañas, vista continua y cambio de ancho. |
| 222 | El tren de la sierra y la estación de la plaza | Siguiente tramo |
| 223 | La estrella del mirador y la constelación del libro | Siguiente tramo |
| 224 | Apoyos en la nieve con geometría idéntica | Siguiente tramo |
| 225 | Consulta después de una anotación sin respuesta | Tramo de confirmación |

## 219 · Primer dibujo de Gráficos

En la revisión de partida, el atajo abría Gráficos con la curva anterior y solo entonces pedía Costo. Si era la primera visita, por lo general pagaba el dibujo de Precio. Ahora selecciona la curva antes de abrir la pestaña. El botón de vuelta sale de Gráficos antes de invalidar la vista temporal. El recorrido automático comprueba que el SVG de Precio no se haya creado en ninguno de los dos pasos. En «Todo junto» se conservan las curvas de apoyo.

El diagnóstico instrumenta el código servido al navegador de prueba. Los tiempos de cada función incluyen a las que llama, por lo que no se deben sumar. La curva, las marcas y el maquinista se observan en cuadros de animación a partir del segundo tras la pulsación. Se retrasa 600 ms solo el módulo de ilustración en la variante lenta, con los datos del nodo ya disponibles. Es una medición de disponibilidad del contenido en el navegador local. La pantalla, el equipo, la batería y la latencia del nodo real se comprueban aparte.

Al detectar un gráfico pendiente se usa su primera medición de ancho. Se evita volver a leer los cuatro anchos en el mismo cambio de pestaña. Al regresar con el gráfico ya preparado se verifica la curva que se va a ver. Los observadores de tamaño siguen activos al girar.

Medianas de tres aperturas por caso en Chromium sin GPU física, con animaciones, libro ficticio de un año y contextos nuevos. Tiempos en milisegundos de la primera serie en `848b893` y de la repetición tras ambos cambios de dibujo.

| Escenario | Curva antes | Curva después | Marcas después | Ilustración después | Calendario | Puente |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 390 px | 146,6 | 214,5 | 214,5 | 261,8 | 1,0 | 3,3 |
| 390 px con demora | 155,0 | 190,6 | 190,6 | 1036,2 | 0,9 | 3,6 |
| 1440 px | 340,4 | 428,6 | 428,7 | 428,7 | 1,8 | 4,6 |
| 1440 px con demora | 295,2 | 344,3 | 344,3 | 824,4 | 1,1 | 2,8 |
| 1440 px desde Costo | 306,3 | 400,7 | 400,8 | 400,8 | 1,1 | 1,4 |

En Costo la llamada de cambio de pestaña bajó de 85,1 a 59,3 ms. Precio pasó de 50,6 a 0 ms. El coste de calcular el ancho inicial pasó a Costo, que subió de 9,9 a 49,9 ms. El ahorro comprobable es un gráfico y una ronda de mediciones. Los tiempos hasta los cuadros subieron en esta serie y variaron mucho entre ejecuciones. En la pasada intermedia la curva tardó 107,8 ms a 390 px y 295,2 ms al entrar por Costo. Por eso queda abierta la comparación física de tiempos. En la prueba con demora la interfaz muestra las marcas sin depender de la descarga del tren.

## 220 · El billete de cada vagón

El puente sigue ocupando una hora. Al desplegarlo aparece el billete con su sello, fecha local, segundo, altura y posición en el conjunto. La flecha menta apunta al segundo y el borde ilumina el vagón. Dos bloques muy próximos pueden viajar juntos. Cuando la hora que puso quien minó supera el reloj del servidor, la muesca se queda en el extremo derecho y el billete dice «Hora adelantada». No se corrige la fecha del bloque.

- La respuesta de `GET /api/red` conserva `hora` y añade `alturas_hora`. La posición en la lista nunca sirve para calcular una altura. Una versión anterior del servidor sigue dando horas válidas.
- La primera apertura prepara los botones. Si falla el módulo artístico, la regla también se puede recorrer. Tab entra una sola vez. Las flechas laterales recorren las horas, las verticales cambian de fila e Inicio y Fin llevan a los extremos. Escape o Atrás desde la lista vuelven al puente.
- El foco y la selección siguen la altura aunque llegue otro bloque. Si sale del intervalo se toma la primera marca disponible. Al vaciarse la lista el foco vuelve a la cabecera. Cada botón tiene su propia lectura y el refresco periódico carece de anuncios automáticos.

## 221 · Volver al saldo

Los accesos de escritorio abren Costo promedio, Constancia y Movimientos filtrado por Compras. «Volver al saldo» restaura la pestaña, la posición, el control y la vista anterior. Las preferencias que se cambien expresamente se respetan. Una semana de Constancia permite ir a sus compras, volver a la semana y después al saldo. Si al girar ya no cabe el acceso, recibe el foco la cifra. La barra fija y la cabecera compacta tienen espacio reservado sobre el regreso. Si el desplazamiento anterior termina entre el salto y el siguiente cuadro, la app comprueba una vez que «Volver al saldo» permanezca visible. Solo corrige la posición si el mismo destino conserva el foco. La prueba a 1100 px reproduce una desviación de 204 px observada en Chromium.

La ida y el regreso comprueban una vez en el siguiente fotograma si queda un movimiento pendiente de la pestaña anterior. El regreso conserva también una posición intermedia. La prueba de lectura parte de 83 px y simula un último salto de 204 px al entrar y al salir. Se comprueban el foco, el ancho y la distancia después del regreso.

### Contraste al cambiar de opción

La auditoría de la hoja encontró un fallo en «Entre mis wallets» en tema claro. A los 60 ms de una transición de 200 ms, el texto y el fondo llegaban a tener un contraste de 1.22:1. Al cambiar de compra a traslado en el tema oscuro se midió 1.05:1.

La tinta y el fondo de cada selector ahora cambian en el mismo cuadro. La pulsación hunde la tecla un píxel y la sombra recupera el relieve al soltarla. También se aplica a las fechas, las fichas de wallet y los periodos de Gráficos. Con movimiento reducido se conserva la respuesta inmediata.

La prueba de la hoja congela cada transición al 30 % y pasa axe sobre el tipo de operación, el sentido del traslado y el día. Así comprueba el instante en que se perdía el contraste. Con los colores corregidos, el mínimo medido para los botones de dirección fue 6.85:1 en tema claro a 1,440 px y 8.10:1 en oscuro a 390 px.

## Cómo comprobarlo

Desde la raíz del proyecto, con las dependencias de pruebas y Chromium instalados. `CAPTURAS` permite guardar las vistas del servidor de prueba en una carpeta local.

```sh
RONDAS=3 MUESTRAS=1 node tests/diagnostico_graficos.mjs
node tests/travesia_saltos.mjs
node tests/travesia_viaducto.mjs
node tests/undecima_hoja.mjs
node tests/pulso_valle.mjs
node tests/pulso_resumen.mjs
node tests/test_lib.mjs
python tests/test_api.py
```

Los recorridos de los accesos y el puente forman parte de las comprobaciones de cada PR. El diagnóstico se ejecuta aparte para no mezclar las mediciones con el trabajo de los demás procesos.
