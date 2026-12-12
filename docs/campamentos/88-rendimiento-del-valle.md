# Campamento 88 · Rendimiento del valle

[Roadmap](../expedicion.md) · [Motor](72-motor-y-sierra.md) · [Banco de rendimiento](../rendimiento.md)

## Primera medición

Cuenta ficticia del escenario `medio`, 18 de febrero a las 12, 1360 × 860 a escala 1. Chromium con SwiftShader forzado por `?motor=pixi`. Comparación con el motor de `2b37813`, en la misma máquina, con todos los efectos. Se contaron las llamadas de WebGL del lienzo de la sierra y los lienzos 2D auxiliares creados en la página. Los resultados dependen del encuadre y de qué figuras coincidan en pantalla.

| Medida | Antes | Ahora |
| --- | ---: | ---: |
| Órdenes de dibujo de Pixi por fotograma estable | 4 | 2 |
| Enlaces a un framebuffer auxiliar por fotograma | 1 | 0 |
| Cargas de textura al activar la lluvia | 16 | 0 |
| Cargas de textura al despejarse | 20 | 0 |
| Lienzos auxiliares creados al arrancar | 21 | 13 |
| Área acumulada inicial de esos lienzos, píxeles | 2 822 667 | 2 245 323 |
| Órdenes de dibujo de Pixi fuera de la vista | 0 | 0 |
| Tamaño del módulo diferido con gzip -9, bytes | 114 436 | 116 032 |

La resolución, el límite de 30 fotogramas por segundo y el número de figuras se mantienen. Activar la malla añade unos 1,6 kB comprimidos al módulo diferido de Pixi. El modo SVG sigue sin descargarlo. Los conteos reflejan trabajo de dibujo y de subida de texturas. Falta medir la fluidez, la memoria residente, la batería y la temperatura en teléfonos físicos.

## Repetición

1. Con las dependencias de pruebas instaladas, ejecutar `BLOQUE='campamento 72:' node tests/test_ui.mjs`. La prueba cuenta llamadas reales durante un cambio de lluvia, una pausa y la vuelta a la vista. Comprueba la pérdida de contexto y compara la geometría de la cuenta en ambos motores. Añadir `CAPTURAS82=/tmp/fiestas` para recorrer también el calendario.
2. Para comparar los valores de la tabla en escritorio, usar el escenario y el tamaño indicados arriba. Contar `drawElements` y `drawArrays` por borrado del framebuffer principal. Contar `bindFramebuffer` con destino auxiliar, `texImage2D` y `texSubImage2D`. Registrar por separado las solicitudes de contexto 2D en lienzos fuera del documento y sumar su ancho por su alto. Reiniciar los contadores entre las fases. La prueba de navegador se hace en un teléfono simulado y exige que no haya cargas de texturas al cambiar el tiempo.
3. Para evaluar los límites SVG de día y noche, ejecutar `SOLO=normal node tests/banco_rendimiento.mjs --rapido`. Para medir tiempos, repetir el banco sin la opción rápida, sin pruebas concurrentes.
4. Comparar el agua en movimiento, el borde de los pinares bajo viento, la llegada al túnel, la fauna y las transiciones a la noche. En una pantalla de densidad alta revisar también los bordes del lago y el punto de apoyo de las lomas.

## Cambios de escena

Se hicieron cuatro vueltas consecutivas en una misma cuenta de prueba. En cada parada se esperó a que el lienzo recuperara el ancho de la ventana y a que pasaran dos fotogramas. El recorrido pasa por Navidad de noche en 390 × 844, un atardecer de junio en 844 × 390, Viernes Santo por la mañana en 768 × 1024 y el mediodía de febrero en 1360 × 860.

Se registraron los objetos WebGL únicos creados y liberados en el contexto de la sierra. En las 16 paradas quedaron un lienzo, cinco búferes, dos programas, dos objetos de matriz de vértices y entre ocho y trece texturas según la escena. No se observó crecimiento acumulativo. Sigue pendiente repetir la prueba alternando también la cuenta y medir el consumo real en el dispositivo.

## Lluvia por grupos

En el SVG de la nube, las veinte gotas de `arte.js` conservan las coordenadas de `clima`. Se reparten en cinco grupos de cuatro. Cada grupo se desplaza durante 1,1 s, con 220 ms de diferencia respecto del anterior. Las seis gotas de la tele están en trazos independientes de las otras catorce. Esto permite mantener la selección de la tele con CSS. En pantallas de hasta 899 px el desplazamiento usa nueve pasos.

El bloque de lluvia completo pasa de 23 a 18 nodos y de veinte animaciones de caída a cinco. El fundido de 42 s de la nube de gotas sigue siendo común. El selector de la animación antes sobrescribía los retardos de las gotas. Ahora recibe el retardo y la curva de tiempo mediante variables.

Con `SOLO='tarde de lluvia, paraguas' node tests/banco_rendimiento.mjs --rapido` en Chromium, la capa `par-lejos` registró 23 animaciones visibles antes del cambio y 7 después. Su tope sigue en 22. El conteo visible es una muestra y puede variar con la fase del fundido. Con todos los efectos la escena pasó de 842 a 837 nodos. El banco rápido comprueba límites, sin medir fotogramas por segundo.

Los bloques 12 y 44 de `tests/test_ui.mjs` cuentan los trazos de las gotas. Se comprueban las veinte posiciones distintas, los cinco desfases y las seis posiciones que siguen visibles en modo tele.
