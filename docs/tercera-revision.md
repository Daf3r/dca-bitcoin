# Libro DCA · Recorrido de fluidez

12 de diciembre de 2026 · [Tercera expedición](tercera-expedicion.md) · Código de la app en [420309c](https://github.com/Daf3r/dca-bitcoin/commit/420309cc6de8fe2912882c9ba0dcea95e34c13dd).

## Qué haría primero

- **Historia con un libro largo.** A 430 px, abrir la pestaña pasó de 125 a 206 ms de mediana entre los libros de 52 y 1,000 compras. En el mismo contraste el filtro de mes pasó de 61 a 63 ms. Hay que separar agrupación, ilustración y primera pintura antes de atribuir la diferencia al número de compras. En tres vueltas también hubo variación en sentido contrario en Cuenta.
- **Gráfico ampliado en escritorio.** Fue la apertura con la mediana más alta en ambos libros, 692 ms y 666 ms respectivamente. El intervalo de las seis mediciones fue de 609 a 766 ms. El problema observado no creció de forma consistente al añadir compras. En móvil el ritmo una vez abierto fue de 59.2 fps con ambos historiales. Conviene revisar el tiempo de captura y composición de la transición en un escritorio con GPU.
- **Anotar y el comprobante.** Entre 30.8 y 35.2 fps de mediana en los dos libros móviles con las vistas abiertas. En esas mismas sesiones, el comparador de bosques sostuvo 60 y el anuario entre 59.2 y 60 fps. El desplazamiento del anuario y una vista fija tienen cargas diferentes.

- Repetir en el mismo teléfono instalado y en un PC con aceleración gráfica. Tomar como referencia la frecuencia observada en reposo, el peor medio segundo y la cantidad de intervalos largos, además del promedio.
- Antes de otra publicación, revisar la imagen de producción y el aviso de coherencia de las billeteras. El [plan de campamentos](tercera-expedicion.md#siguientes-ideas) contiene los criterios de cierre.

## Qué se probó

Chromium 156.0.8078.79 de Debian controlado por Playwright en Linux sin pantalla física, dos CPU y renderizado por software. Servidor de prueba local y datos desechables del 12 de diciembre. El perfil con permiso de escritura abre la hoja de Anotar sin guardar. El libro corto tiene 52 compras semanales y el largo tiene 1,000 compras, seis ventas y dos traslados en casi seis años.

En la prueba de navegación se usaron 430 × 873 con emulación táctil y 1440 × 940 de escritorio, ambas a densidad 1×, tema claro y todos los efectos. La página eligió SVG para las doce aperturas. Cada combinación de tamaño y libro se abrió en un contexto de navegador nuevo. Se invirtió el orden de las cuatro combinaciones en la segunda vuelta. Se repitió el recorrido completo después de corregir el gráfico y el fondo de Anotar.

Los resultados describen este entorno. La ventana grande tiene 3.6 veces la superficie de la pequeña. Este navegador comparte el presupuesto de CPU para procesar y componer. Las cifras de escritorio necesitan una comprobación independiente en una máquina con GPU. El desplazamiento en la PWA instalada, el monitor de alta frecuencia, un Android modesto y el televisor físico siguen en los campamentos 117, 131 y 136.

### Llegada del saldo y apertura más lenta

Cada fila representa tres contextos. La primera marca de saldo incluye la navegación del servidor local. El intervalo es el mínimo y el máximo de las tres vueltas. La última columna corresponde a la apertura con la mediana más alta de esa combinación.

| Ancho | Compras | Saldo, ms | Intervalo, ms | Vista | Apertura, ms | Intervalo, ms |
| ---: | ---: | ---: | ---: | --- | ---: | ---: |
| 430 | 52 | 662 | 646–986 | Cuenta | 238 | 85–488 |
| 430 | 1,000 | 686 | 625–720 | Historia | 206 | 169–279 |
| 1440 | 52 | 729 | 588–743 | Ampliar | 692 | 616–766 |
| 1440 | 1,000 | 733 | 660–802 | Ampliar | 666 | 609–704 |

### Las cuatro pestañas, los paneles y la sala

Se registraron **240 muestras**, 132 con desplazamiento y 108 sin él. No se detectó desbordamiento horizontal en las áreas medidas al terminar cada tramo. Cada vuelta incluye 19 vistas o acciones en móvil y 21 en escritorio por cada libro. Las celdas siguen este orden, con la mediana de cada magnitud calculada por separado.

1. **Apertura** en ms desde la activación por código hasta el cuadro siguiente al que muestra el elemento esperado. Es una aproximación a la primera oportunidad de pintura. No incluye la transición completa ni mide INP.
2. **Ritmo** en fps según las llamadas a `requestAnimationFrame`.
3. **Peor medio segundo** en fps, con la misma ventana móvil que usa la aplicación.
4. **Intervalos de más de 50 ms**, un conteo con umbral fijo por muestra. En una vista lenta habrá pocos intervalos, aunque sean muy largos. Conviene interpretarlo junto al ritmo y al peor tramo.

Una raya indica que el control no corresponde a esa ventana o que no se cronometró su apertura. Resumen usa la marca al saldo de la tabla anterior. En TV se midieron las escenas en marcha. La sala puede empezar en una lámina automática durante 40 segundos cada diez minutos. El ensayo entra y sale del álbum con el mando para partir siempre de la montaña sin detener el reloj.

| Vista | 430 · 52 | 430 · 1,000 | 1440 · 52 | 1440 · 1,000 |
| --- | ---: | ---: | ---: | ---: |
| Resumen | — / 49.6 / 42.6 / 2 | — / 48.8 / 44 / 1 | — / 16.2 / 8.8 / 7 | — / 11.2 / 7.3 / 9 |
| Cuenta | 238 / 58.4 / 58 / 0 | 90 / 58.4 / 56 / 0 | 327 / 8.3 / 5.6 / 9 | 329 / 7.8 / 7.1 / 9 |
| Anotar | 126 / 33.9 / 30 / 4 | 77 / 30.8 / 28 / 1 | 280 / 6.7 / 5 / 8 | 359 / 5.9 / 4.9 / 7 |
| Metas | 104 / 51.2 / 48.4 / 0 | 138 / 56 / 52 / 0 | 316 / 8.1 / 6.9 / 10 | 457 / 7.1 / 6.2 / 9 |
| Comprobante | 66 / 32.4 / 29 / 1 | 90 / 35.2 / 30 / 0 | 373 / 6.3 / 3.9 / 9 | 304 / 6.4 / 5.5 / 8 |
| Gráficos | 156 / 48 / 42 / 3 | 181 / 50.4 / 46 / 2 | 326 / 11.1 / 7.3 / 11 | 349 / 10.6 / 6.2 / 8 |
| Ampliar | 124 / 59.2 / 58 / 0 | 152 / 59.2 / 58 / 0 | 692 / 8.3 / 6.7 / 10 | 666 / 8.4 / 6.9 / 10 |
| Observatorio | 78 / 60 / 60 / 0 | 97 / 60 / 60 / 0 | 270 / 8.7 / 7.5 / 10 | 401 / 7.8 / 7.1 / 10 |
| Historia | 125 / 49.6 / 44 / 1 | 206 / 48.5 / 42 / 1 | 302 / 12.3 / 8 / 9 | 473 / 13.4 / 6.9 / 8 |
| Cronista | 51 / 60 / 60 / 0 | 63 / 60 / 60 / 0 | 227 / 8.4 / 6.7 / 11 | 287 / 9.6 / 7.7 / 11 |
| Almanaque | 86 / 60 / 60 / 0 | 95 / 51.2 / 38 / 1 | 353 / 8.1 / 7.3 / 9 | 341 / 8.6 / 7.1 / 10 |
| Anuario | 94 / 60 / 60 / 0 | 120 / 59.2 / 58 / 0 | 353 / 8 / 6 / 10 | 444 / 7.9 / 6.9 / 9 |
| Bosque | 41 / 48.2 / 40.7 / 1 | 56 / 47.4 / 38 / 2 | 427 / 15.9 / 6.9 / 9 | 251 / 17.5 / 9.1 / 8 |
| Dos años | 120 / 60 / 60 / 0 | 131 / 60 / 60 / 0 | 362 / 9 / 5.8 / 9 | 352 / 9.5 / 7.7 / 11 |
| Movimientos | 56 / 52.9 / 50 / 0 | 68 / 49.6 / 44 / 2 | 392 / 15.4 / 8.3 / 8 | 259 / 15 / 8.8 / 8 |
| Filtros | 43 / 52.8 / 50 / 1 | 49 / 52 / 48 / 1 | — | — |
| Orden | 32 / 51.2 / 48 / 0 | 37 / 50.4 / 46 / 0 | 454 / 15.4 / 9.1 / 8 | 341 / 13.2 / 7.5 / 9 |
| Mes | 61 / 52 / 50 / 0 | 63 / 50.4 / 46.4 / 1 | 241 / 9.4 / 6.9 / 10 | 308 / 12.2 / 7.1 / 8 |
| Volver | 54 / 49.6 / 44 / 2 | 65 / 53.7 / 52 / 0 | 246 / 16.6 / 5.8 / 8 | 227 / 10.9 / 5.8 / 9 |
| Tabla | — | — | 239 / 6.6 / 6.3 / 8 | 417 / 6.7 / 6.7 / 9 |
| TV | — | — | — / 14 / 13.3 / 17 | — / 13.2 / 10.9 / 16 |
| TV lago | — | — | — / 23.8 / 21.3 / 5 | — / 23.7 / 21.3 / 5 |

Se esperaron 720 ms después de la apertura y se recorrió de ida y vuelta hasta el 86 % de la altura del área disponible durante 1.25 s. En los paneles sin recorrido vertical y en TV se midió con la escena quieta en pantalla. El campo `px` de la salida registra el desplazamiento previsto. El percentil 95 de los intervalos se guarda en ms. Puede acercarse al máximo si hay pocas muestras. La comprobación de visibilidad verifica que el elemento tenga caja, aunque pueda quedar fuera del área visible. Este ensayo complementa las pruebas de interacción de Playwright.

### El medidor integrado

El recorrido de `/medir` tiene tres segundos de cuenta atrás y siete de desplazamiento. Esta serie usa 430 × 873 a 1×, tema oscuro, todos los efectos, libro corto y tres repeticiones por opción en orden alterno. El modo automático toma su propia decisión. El modo solicitado no garantiza que el motor se conserve después del inicio.

| Selección y motor al comenzar | Saldo, ms | Montaña, fps | Total, fps | Peor ½ s, fps | Reposo, Hz estimados |
| --- | ---: | ---: | ---: | ---: | ---: |
| Automático · SVG | 644 | 51.4 | 56 | 40 | 60 |
| SVG solicitado · SVG | 601 | 50.3 | 55 | 42 | 60 |
| Pixi solicitado · WebGL | 624 | 49.5 | 55 | 42 | 15–20 |

La primera columna identifica la opción solicitada y el motor observado. Automático y SVG acabaron en el mismo motor. La sesión con WebGL solicitado usó renderizado por software. La diferencia entre las medianas de montaña de los tres grupos fue de 1.9 fps. En WebGL el reposo estimado cayó a 15–20 Hz. Conservaría la selección automática hasta disponer de pruebas con aceleración real.

Los tirones del medidor son intervalos mayores que 1.5 veces la duración de un cuadro en reposo. Si en reposo el navegador ya está saturado, el umbral también sube. Por ejemplo, a 60 Hz cuenta pausas superiores a 25 ms y a 20 Hz solo cuenta las de más de 75 ms. Con una referencia inferior a 50 Hz el veredicto avisa que hay que revisar. La capa WebGL tiene su propio límite de 30 actualizaciones por segundo. Desplazar la página entera puede ser más rápido.

## Qué cambió a partir de las pruebas

### 132 · Anotar y los fondos de los diálogos

En una sesión aparte con la versión `e826e47`, 430 × 873, 52 compras y todos los efectos, se alternaron reglas de CSS únicamente en el navegador de prueba. Tres intervalos de 1.5 s por variante, con 460 ms para estabilizar cada cambio y el orden invertido en la segunda tanda. Se midió la vista abierta sin desplazamiento. Entre 50 y 51 animaciones figuraron en marcha en Anotar. La cantidad incluye capas del resto de la página.

| Variante en Anotar | Mediana, fps | Menor a mayor, fps |
| --- | ---: | ---: |
| Dos filtros iniciales | 20.6 | 20.4–23.5 |
| Solo filtro en el panel | 28.4 | 28.4–31 |
| Solo filtro en el fondo | 30.3 | 28.4–30.7 |
| Sin filtros, control | 58.7 | 58.7–58.7 |

La hoja conservó el desenfoque del fondo de 5 px y su panel translúcido del 94 %. Se suprimió el segundo cálculo bajo ese panel. El caso sin filtros solo sirvió de control. En una segunda sesión sobre el código actualizado con las cuatro variantes recreadas, los dos filtros dieron 21.8 fps y solo el fondo dio 32 fps. El comprobante también merece revisión en un equipo real. En el mismo ensayo se midieron 32.3 fps con el fondo actual y 57.4 sin filtro. En la app se conservó ese fondo. Esta prueba de una sola vista no permite prometer el mismo incremento en todas las sesiones.

### 133 · Abrir el gráfico y girar

El lienzo de precio a pantalla completa heredaba el margen de −20 px de la tarjeta de móvil. Con 14 px de espacio a cada lado del diálogo se recortaban 6 px en cada extremo. En 430 px de ventana el lienzo medía 442 px. Ahora mide 402 y ambos extremos quedan dentro del área segura. Desapareció el error de transición por cambio del ancho observado en Chromium en 320 y 390 px.

Se contaron las inserciones del SVG al ampliar. Para 320, 390, 430, 844 horizontal y 1440, con letra normal, se pasó de dos trazos del mismo tamaño a uno. Con letra ampliada a 320 px se mantienen dos cuando el salto de línea reduce la altura de 418 a 390 px. El observador compara las dos dimensiones y deja intactas las actualizaciones de rango, cotización y compras. El diálogo opaco ya cubre la pantalla y no recalcula el desenfoque debajo.

### 124 y 130 · Otras comprobaciones

- **560 combinaciones de diseño** entre 112 con todo el libro y 448 por pestañas. Los primeros barridos marcaron diez casos en cada grupo. Se corrigieron la frase de apoyo del gráfico y la altura táctil de la cabecera. Se repitieron 72 y 96 combinaciones, respectivamente, incluidas todas las afectadas. No quedaron incidencias de esos barridos.
- **60 capturas de inspección** de las cuatro pestañas y el bosque en seis tamaños y dos temas, con los tres niveles de efectos, letra ampliada y alto contraste distribuidos entre las combinaciones. La revisión adicional de 320 px confirmó que el selector de gráficos ya no aparece en las demás pestañas.
- **Historia y TV.** El álbum superó las 56 comprobaciones del escenario de los tres pinos con una actualización del libro. La postal entrega el control al salir de pantalla. TV adelanta la lectura de la red al terminar de cargar las compras. Se conservan el descanso y el mando.
- **Dos perfiles.** Se comprobó el acceso directo al comprobante, las metas y el anuario, la restauración del foco y el cambio de cronista. El lector mantiene su acceso de solo lectura.
- **Portafolio.** El validador rechazó una portada sin macizo y otra con la ladera derecha incompleta. Una toma completa de 2880 × 1880 pasó ambos controles. El modo de captura de la portada usa SVG y conserva las animaciones.

## Verificación y pendientes

En la [verificación del código de la app](https://github.com/Daf3r/dca-bitcoin/actions/runs/49018929955), dos bloques de navegador exigieron repetir las pruebas. El análisis con axe revisó 182 estados en cada tema sin detectar infracciones. También pasaron 1,747 comprobaciones de la API, 9,036 sobre secuencias sintéticas, 19 de notificaciones y 1,809 de cálculos del cliente.

En la prueba de sesiones, la vuelta a la entrada podía interrumpir la comprobación del acceso revocado. Ahora se lee el estado desde otra pestaña del mismo navegador con las mismas cookies, sin seguir redirecciones. Se sigue exigiendo 200 antes y 401 después de revocar. En el acceso al modo de visitas se espera a que la TV acepte el mando antes de pulsar la tecla y se comprueba que los controles estén activos antes del clic. Se conservaron las verificaciones de privacidad. Los bloques pasaron por separado con 16 y 35 comprobaciones, respectivamente.

Lighthouse móvil registró 79, 67 y 81 en la app, con mediana 79, y 98 en el acceso. Accesibilidad y buenas prácticas dieron 100. La variación de carga sigue abierta en el 128. La medición se refiere a una carga simulada y no sustituye las pruebas de ritmo. El [PR 155](https://github.com/Daf3r/dca-bitcoin/pull/155) y su [integración en main](https://github.com/Daf3r/dca-bitcoin/actions/runs/49015193357) corresponden a la entrega anterior.

- **119.** El análisis informativo de la imagen de producción registró 10 hallazgos de severidad alta y ninguno crítico. Repetir la construcción, Trivy y los arranques concurrentes al actualizar la imagen.
- **135.** La prueba de secuencias aleatorias, semilla 20261107, registró un caso de 60 con traslados que dejan de cuadrar tras cambiar el total. La propia prueba documenta este límite. Es una oportunidad para anticipar el aviso antes de editar. Esta entrega no modifica la contabilidad.

## Cómo repetirlo

Desde la raíz, con Python y las dependencias de prueba activas, Chromium de Playwright instalado y sin otras pruebas de navegador en paralelo. Los archivos de salida solo contienen métricas del escenario sintético.

```sh
TRAYECTO_MS=1250 VUELTAS=3 node tests/tercera_recorrido.mjs > /tmp/recorrido.jsonl
MOTORES=auto,svg,pixi,pixi,auto,svg,svg,pixi,auto node tests/tercera_recorrido.mjs > /tmp/motores.jsonl
SOLO=mil-1440 node tests/tercera_recorrido.mjs
node tests/tercera_fondos.mjs
node tests/tercera_medidas.mjs
node tests/tercera_precio.mjs
BLOQUE='sesiones y operación' node tests/test_ui.mjs
BLOQUE='campamento 87' node tests/test_ui.mjs
node tests/barrido_ui.mjs rapido
PESTANAS=1 node tests/barrido_ui.mjs rapido
```

El ensayo de fondos recrea las variantes solo en la pestaña de prueba y registra los filtros que calculó Chromium. Para repetirlo sobre la referencia se puede extraer en una carpeta temporal.

```sh
export REFERENCIA="$(mktemp -d)"
git archive e826e47 app tests/servidor_prueba.py | tar -xf - -C "$REFERENCIA"
node tests/tercera_fondos.mjs
```

Los tamaños del barrido y los de la sesión de fluidez tienen propósitos distintos. El barrido verifica geometría, áreas de toque, visibilidad del saldo y consola. La sesión de fluidez compara la respuesta del navegador en un recorrido definido. Ninguna de las dos series usa datos de producción.
