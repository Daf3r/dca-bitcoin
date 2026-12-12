# Campamento 88 · Rendimiento del valle

[Roadmap](../expedicion.md) · [Motor](72-motor-y-sierra.md) · [Banco de rendimiento](../rendimiento.md)

## Apertura del libro · 12 de diciembre

La cabecera usa los bloques de `styles.css` entre `/* @apertura */` y `/* @fin-apertura */`. Para ajustar la apertura hay que marcar reglas completas, incluidos los bloques de medios que cambien el tamaño o la visibilidad de un control. El servidor genera `/inicio.css` con esas reglas en orden, sus URL versionadas y la misma caché que el resto de los recursos. En `9907036` son 16,720 bytes comprimidos con gzip frente a los 118,664 de la hoja completa. Se descargan ambas en una apertura sin caché.

`apertura.js` inicia las consultas de cuenta, cotización y compras. `saldo.js` presenta la cifra y permite taparla mientras llegan los módulos del paisaje. Las tres promesas se reutilizan una vez. Las actualizaciones siguientes vuelven a consultar al servidor. Si el libro está vacío, en mantenimiento o cubierto, la interfaz completa se ocupa de la entrada. También continúa si hay un error o pasan 350 ms desde que arranca la espera.

En cuanto llega la hoja completa se retira la inicial para evitar reglas duplicadas. El rótulo del saldo usa el rol recordado y se corrige con la respuesta de la cuenta antes de mostrar la primera cifra. Los permisos los sigue validando el servidor.

La navegación se habilita cuando tiene sus manejadores. La escena y las tarjetas se reparten entre fotogramas. En `/medir` se registra la primera cifra en su momento y el diálogo de desplazamiento espera a que se puedan recorrer las tarjetas.

### Comparación local

Con el servidor temporal, correr `REFERENCIA=/ruta/a/b6f967f node tests/resistencia_expedicion.mjs` desde la versión a evaluar. Se alternan las dos versiones, sin otras pruebas de carga en paralelo. Medianas de tres aperturas en Chromium, pantalla de 390 × 844 a escala 3, motor SVG y el mismo libro ficticio.

| Medida | `b6f967f` | `9907036` |
| --- | ---: | ---: |
| Primera cifra real en el DOM, ms | 1,525 | 429 |
| Elementos de la escena | 790 | 790 |
| Fotogramas por segundo en reposo | 60.3 | 60.2 |
| Memoria de JavaScript tras la recolección, MiB | 6.6 | 6.6 |

La primera fila se mide con un observador del DOM. La disponibilidad de las tarjetas y el tiempo de presentación del paisaje se miden por separado. La prueba de WebGL por software recorrió 36 paradas en tres sesiones alternando dos cuentas. En cada sesión, la tercera vuelta mantuvo o redujo el número de recursos gráficos de la segunda. El dibujo se pausó bajo la cubierta y volvió al abrirla. Queda la prueba en equipos físicos.

Para comprobar una conexión lenta, el bloque 86 de `tests/test_ui.mjs` retiene el CSS completo y la montaña. Verifica que el saldo se pueda cubrir, que siga cubierto cuando se complete el dibujo y que solo haya una petición de cada dato.

### El recorrido del oso · 12 de diciembre

La longitud del sendero se mide antes de montar la escena cuando el navegador lo permite. Los animales de la plaza se miden en grupo. Los elementos de la ruta se localizan al dibujar cada montaña. El reloj de la subida avanza durante las paradas del oso sin volver a escribir la misma posición en cada fotograma.

Se comparó el paisaje con `65fcef3` en Chromium con el motor SVG y el libro ficticio de un año. En reposo coincidieron todos los píxeles de la escena a 320, 390, 768, 844, 1440 y 1920 px de ancho. En movimiento, a 390 × 844 y al mediodía del 12 de diciembre, la caminata conservó sus dos paradas. Las llamadas a `querySelectorAll` para buscar `.campo` y `.etapa` en la montaña pasaron de 372 en esa ejecución a dos por dibujo. El recuento anterior dependía del número de fotogramas. Esta comparación mide trabajo repetido, no la autonomía de un teléfono.

El CI mide Lighthouse por separado. El banco se reparte por índices alternos dentro de cada familia con `PARTE_BANCO=1/2` y `PARTE_BANCO=2/2`. En esta versión son 95 y 93 casos respectivamente. Para repetir los 188 en un equipo, ejecutar `node tests/banco_rendimiento.mjs` sin filtros. Ambas partes conservan el mapa anual y los topes de nodos y animaciones.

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

Se registraron los objetos WebGL únicos creados y liberados en el contexto de la sierra. En las 16 paradas quedaron un lienzo, cinco búferes, dos programas, dos objetos de matriz de vértices y entre ocho y trece texturas según la escena. No se observó crecimiento acumulativo. La prueba final alterna también las cuentas. Queda por medir el consumo en equipos físicos.

## Lluvia por grupos

En el SVG de la nube, las veinte gotas de `arte.js` conservan las coordenadas de `clima`. Se reparten en cinco grupos de cuatro. Cada grupo se desplaza durante 1,1 s, con 220 ms de diferencia respecto del anterior. Las seis gotas de la tele están en trazos independientes de las otras catorce. Esto permite mantener la selección de la tele con CSS. En pantallas de hasta 899 px el desplazamiento usa nueve pasos.

En esa versión el bloque de lluvia pasó de 23 a 18 nodos y de veinte animaciones de caída a cinco. Más adelante, el 81 añadió el frente ilustrado. Su presencia a lo largo del día se detalla en la medición final. El fundido de 42 s de la nube de gotas sigue siendo común. El selector de la animación antes sobrescribía los retardos de las gotas. Ahora recibe el retardo y la curva de tiempo mediante variables.

Con `SOLO='tarde de lluvia, paraguas' node tests/banco_rendimiento.mjs --rapido` en Chromium, la capa `par-lejos` registró 23 animaciones visibles antes del cambio y 7 después. Su tope sigue en 22. El conteo visible es una muestra y puede variar con la fase del fundido. Con todos los efectos la escena pasó de 842 a 837 nodos. El banco rápido comprueba límites, sin medir fotogramas por segundo.

Los bloques 12 y 44 de `tests/test_ui.mjs` cuentan los trazos de las gotas. Se comprueban las veinte posiciones distintas, los cinco desfases y las seis posiciones que siguen visibles en modo tele.

## El valle cuando cambia la hora

El frente y los arcos se montan por separado. Se conserva el contenedor de la nube en los días húmedos para recibir el siguiente cambio del reloj. No se vuelven a crear las gotas cuando solo cambia su intensidad. La prueba del cielo avanza dentro de la misma página, incluido un salto atrás y otro adelante.

| Hora de El Salvador, tarde lluviosa | Elementos presentes |
|---|---|
| Antes de las 13 h | El cielo y los volcanes quedan despejados de gotas y arcos. |
| Desde las 13 h | Llega el frente sin gotas. |
| De 14:00 a 17:45 | La nube tiene veinte gotas en cinco fases. La tele muestra seis gotas. |
| De 17:45 a 18:30 | La nube deja paso a uno o dos arcos detrás de la sierra. |
| Desde las 18:30 | Se retiran los arcos. Los últimos charcos se secan a las 21 h. |

La familia de la próxima etapa y la de Modo visitas siguen la lluvia de ese momento. A las 17:45 guardan el paraguas y comparten el pan. En Modo visitas la prueba conserva la referencia al monte y el foco en la familia al atravesar esa hora. Al pasar a la noche aparece la fogata.

Las luciérnagas de la seca (8) y la lluviosa (12) conservan brillo y vuelo independientes en el mismo círculo. El conjunto tiene 13 elementos frente a 25. Los dos ritmos en pantalla estrecha siguen en 20 y 36 pasos. La escala se aplica al grupo, con la posición de cada insecto convertida al mismo espacio. La sombra y el vapor del collado comparten recorte. Las máscaras, recortes y degradados locales se declaran junto a sus figuras sin envoltorios de más.

### Comparaciones parciales

En una primera pasada por Nochebuena cuatro escenas superaron su límite particular. Al conservar un círculo por luciérnaga y agrupar los recortes pasaron los nueve casos de `SOLO=Nochebuena`. En el teléfono del banco se pasó de 925 a 903 elementos a las 21 h, de 966 a 945 en los cohetes, de 936 a 915 en la cena y de 1.006 a 985 en la celebración de un hito. Se mantuvieron los topes.

Como comprobación adicional se recorrieron seguidas en una misma página 78 fechas y horas de la lista de teléfono sin celebración, toque de bloque, ánimo forzado ni chocolate. Se usaron Chromium, el escenario `mil`, fecha base 2026-11-20, 390 × 664 y efectos esenciales. Se fijaron día y hora, se volvió a dibujar sin ascenso y se contaron los descendientes de `#montana` tras dos cuadros. En la primera pasada cuatro excedían su tope. Tras ajustar el ciclo de lluvia, las 78 quedaron dentro. Este recorrido mide elementos al cambiar de escenario y se complementa con el banco, que abre contextos separados.

| Escena | Antes de ajustar la lluvia | Después | Límite de la fecha con la tolerancia de 6 |
|---|---:|---:|---:|
| Tarde de lluvia | 856 | 842 | 853 |
| Noche de lluvia | 857 | 822 | 854 |
| Cerco de la luna | 855 | 820 | 851 |
| Mañana después de la piñata | 883 | 848 | 869 |

Para repetir juntas varias familias del banco se pueden separar sus nombres con `|`. El filtro acepta texto literal. Sin filtro se siguen midiendo todos los casos.

## Comparación de la rama con el punto de partida

Se usó la misma máquina Linux, Chromium sin pantalla y el escenario temporal `anio` con fecha de datos 20 de noviembre de 2026. Se fijó la luz del 18 de febrero al mediodía a 390 × 844 con densidad 3×. Las sesiones tenían los efectos completos. La variante de 1 GB simula `navigator.deviceMemory`. No limita la RAM del proceso.

Para reproducir la prueba desde la raíz con las dependencias de pruebas ya instaladas, se puede extraer la versión anterior en una carpeta temporal. Esto no cambia de rama. Las capturas de `CAPTURAS` son opcionales y se integran en un HTML local.

```bash
ref=$(mktemp -d)
git archive edc06d2 app tests/servidor_prueba.py | tar -xf - -C "$ref"
REFERENCIA="$ref" CAPTURAS="$ref/salida" node tests/resistencia_expedicion.mjs
```

Sin `REFERENCIA` se prueban los tres perfiles de la rama. Con `--solo-vueltas` se repite únicamente la resistencia con poca memoria simulada. La prueba registra una fila por sesión y se debe ejecutar sin otros bancos activos.

Se tomaron las medianas de tres sesiones nuevas por configuración. Se invirtió el orden en la segunda vuelta. El tiempo de saldo termina cuando aparece el primer dígito en el documento. No mide la carga completa. El número de llamadas a `requestAnimationFrame` y los borrados del lienzo WebGL por segundo se observan durante 2,4 s. Ninguna de las dos medidas cuenta fotogramas presentados por la pantalla. La memoria de JavaScript se lee tras la recolección de basura. No incluye la GPU, las imágenes decodificadas ni el resto del proceso.

| Configuración | Saldo (ms) | Llamadas/s | Dibujos GL/s | Nodos de la escena | Píxeles del lienzo | Memoria JS (MiB) |
|---|---:|---:|---:|---:|---:|---:|
| Referencia · SVG | 1.020 | 60,2 | — | 799 | — | 5,8 |
| Rama · SVG | 1.188 | 59,4 | — | 791 | — | 6,6 |
| Rama · Pixi, 8 GB simulados | 1.347 | 9,5 | 9,5 | 792 | 373.230 | 8,5 |
| Rama · Pixi, 1 GB simulado | 1.439 | 16,7 | 16,7 | 792 | 259.128 | 8,9 |

En SVG, la escena pasó de 799 a 791 elementos. El tiempo mediano de la primera cifra pasó de 1.020 a 1.188 ms y la memoria de JavaScript de 5,8 a 6,6 MiB. En la referencia el tiempo varió entre 1018 y 1392 ms. En SVG en la rama el intervalo fue de 1129 a 1201 ms. La muestra es pequeña y sensible al arranque del navegador. Las cifras, los controles y el sendero conservan los mismos elementos HTML y SVG en ambos motores.

El lienzo ligero usó un 30,6 % menos de píxeles en este tamaño. Se forzó Pixi con SwiftShader por CPU para medir el coste. Ambos perfiles quedan por debajo de los objetivos de fluidez en esa configuración. El modo automático descarta el renderizador por software reconocido antes de descargar Pixi y conserva el paisaje en SVG.

### Resistencia

Una ejecución anterior completó las doce mediciones de carga y se interrumpió durante el segundo cambio de cuenta. Dos peticiones desde la misma página intentaban salir y entrar antes de que la navegación destruyera el documento. Se ajustó la prueba para pulsar *Salir*, esperar la respuesta y la pantalla de acceso, iniciar la sesión siguiente y verificar el rol. La tabla recoge la repetición íntegra con este cambio. Como referencia sobre la variación de tiempos, en la pasada interrumpida las medianas hasta el saldo en SVG fueron de 977 ms en la referencia y 1.192 ms en la rama.

Se alternaron administración, lectura y administración, verificando el rol de cada sesión. En cada una se hicieron tres vueltas de cuatro paradas. Se combinaron 390 × 844 al amanecer, 844 × 390 en una tarde lluviosa, 768 × 1024 al atardecer de Nochebuena y 1280 × 800 de noche. Cada una de las 36 paradas conservó un solo lienzo ajustado a la ventana.

Al final de las nueve vueltas quedaron entre 9 y 11 texturas según la escena, 5 búferes, 2 programas, 2 objetos de matriz de vértices y ningún framebuffer auxiliar. La tercera vuelta se comparó parada a parada con la segunda. No aumentaron los recuentos. La cubierta detuvo los dibujos GL en cada sesión. Abrir el libro los reanudó y apagar los efectos retiró el lienzo. Se verificó además la pérdida de contexto en el bloque del 72.

## Alcance de la verificación

Con Chromium se repitieron los bloques de interfaz afectados, por etapas. Entre los recorridos finales del 88 están los siguientes.

| Recorrido | Comprobaciones |
|---|---:|
| Capas y pausa en ventana de iPhone simulada | 16 |
| 12 · Clima, volcanes y animaciones | 25 |
| 39 · Luciérnagas, estrellas y cohetes | 7 |
| 44 · Lluvia y verano | 12 |
| 72 · Motor y recuperación | 28 |
| 75 · Orientación del bosque | 9 |
| 78 · Rutinas en la orilla | 23 |
| 81 · Cielo y paso de la tormenta al arcoíris | 22 |
| 87 · Modo visitas, teclado y audio | 35 |

`SOLO='normal|de lluvia|el cerco de la luna|papelitos de la piñata|tele' node tests/banco_rendimiento.mjs --rapido` pasó 29 casos. Día y noche normales bajaron de 853 y 848 a 833 y 828 elementos, respectivamente. Las 20 escenas de tele registraron entre 12 y 20 animaciones visibles. El máximo admitido sigue en 24. Se comprobaron los nueve casos de Nochebuena en otra ejecución. Son selecciones del banco y de las pruebas de interfaz, sin una ejecución integral de ambas suites en el commit final.

También pasaron 1.788 comprobaciones de lógica, 1.733 del servidor, 9.036 de operaciones aleatorias, los controles de tipos, Biome y el recorte de los 108 archivos de producción. Las operaciones aleatorias incluyen el caso que motivó el [92](92-revision-del-reparto.md). El aviso explica la diferencia que puede quedar tras una corrección. Pasaron las 19 comprobaciones de envío de avisos con cifrado y firma reales contra un receptor local de prueba.

## Qué queda por medir en aparatos físicos

- Safari en iPhone y un Android de poca memoria. Medir latencia táctil, consumo, temperatura, memoria total y fotogramas presentados durante una sesión larga con las mismas escenas.
- Comparar Pixi acelerado por GPU con SVG en cada aparato. Los objetivos orientativos de 24, 30 y 60 FPS dependen del perfil. El límite de la capa Pixi en esta entrega es de 30 dibujos por segundo.
- En una tele, probar lectura desde el sofá, volumen, mando, recorte y suspensión durante una noche. El banco comprueba tamaños, teclado, audio del navegador y saltos de reloj simulados.

El modo visitas y la cubierta de privacidad conservan la sesión. Para dejar el equipo a otra persona sin acceso al libro hay que cerrar la sesión.

## Pruebas de salida de la expedición

Las referencias de esta tabla llevan a los inventarios y resultados de cada campamento. Se usaron libros temporales con información ficticia. Las medidas de una entrega concreta describen su versión en ese momento.

| Campamento | Qué se verificó |
|---|---|
| [72 · Base gráfica](72-motor-y-sierra.md) | Geometría de la misma cuenta en ambos motores, ahorro de datos, giro, pérdida del contexto WebGL y vuelta a SVG. |
| [73 · Sierra](73-la-sierra.md) | El tren cruza el viaducto y pasa el portal en su segunda vuelta. Se compararon cuatro anchos en los dos motores. |
| [74 · Macizo](74-el-macizo.md) | 108 comparaciones de geometría y 442 rótulos del camino. Las metas conservan su altura. |
| [75 · Bosque](75-bosque-familiar.md) | Identidad, porte y ramas al girar el teléfono y pasar de seca a lluviosa. Tres fases de viento y reducción de movimiento. |
| [76 · Cuenca](76-la-cuenca.md) | Los cauces terminan dentro del agua en seis tamaños y dos niveles del lago. Se probaron toque, teclado, desplazamiento y reflejos. |
| [77 · Familia](77-familia-y-mapa.md) | Láminas de poses, espacio en la cumbre, vestuario y fiestas. 24 combinaciones de tamaño, hora y clima con poca memoria simulada. |
| [78 · Rutinas](78-refugios-y-rutinas.md) | Diez escenas en la orilla, siembra y crecimiento, carrera, merienda, lluvia, fogata y pausa al salir de la vista. |
| [79 · Pueblo](79-el-pueblo.md) | Posiciones de casas, puertas, vecinos y camino. Navegación por los lugares y persistencia de la fachada en el dispositivo. |
| [80 · Fauna](80-cuaderno-de-campo.md) | Especies y horarios, director del valle y primeras visitas en el cuaderno. Consulta y borrado local. |
| [81 · Cielo](81-el-cielo-de-hoy.md) | 35.040 muestras a intervalos de quince minutos en 2026. Canícula, lluvia, viento, arco simple y doble, cambios de día y elección temporal. |
| [82 · Almanaque](82-almanaque.md) | Quince fechas, fiestas simultáneas y paso de 2026 a 2027 en El Salvador. Se simuló la confirmación de un bloque. |
| [83 · Metas](83-mapa-de-metas.md) | Una compra cruza dos metas. Saltar la ceremonia, editar, vender y anular. Diferenciar destinos personales y compartidos. |
| [84 · Historia](84-album-del-valle.md) | Volver a la compra de un día, restaurar otra base desde una copia y comparar recuerdos y cifras. Anuario impreso en una página. |
| [85 · Observatorio](85-observatorio.md) | Verificación manual de la simulación con comisión, conciliación de 365 cierres y estados sin precio ni histórico. |
| [86 · Libro](86-todo-el-libro.md) | Teclado y permisos en acceso, menús, hojas y exportación. Seis tamaños, zoom, temas, estados vacíos y cubierta de privacidad. |
| [87 · Modo visitas](87-ambiente.md) | Sin solicitudes financieras. Sonido apagado al entrar, reacciones por teclado y toque, descanso, reanudación y salida al libro. |
| 88 · Ajuste final | Comparación con `edc06d2`, perfiles de memoria, distribución de las animaciones y resistencia al cambiar de escena y cuenta. |

También se probaron por separado [la tele](89-el-valle-en-la-sala.md), [los cinco papeles de los osos](86-todo-el-libro.md#campamento-90--del-telescopio-al-archivo), [las huellas y los atajos](91-recuerdos-y-atajos.md) y [las diferencias de billeteras](92-revision-del-reparto.md).
