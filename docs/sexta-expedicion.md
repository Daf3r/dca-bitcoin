# Sexta expedición · De una fecha al lago

12 de diciembre de 2026 · **4 de 5 campamentos terminados en la rama `rediseno/sexta-expedicion`.** La [cuarta](cuarta-expedicion.md) suma 16 de 17 y la [quinta](quinta-expedicion.md), 7 de 8. El [PR 157](https://github.com/Daf3r/dca-bitcoin/pull/157) contiene la cuarta y pasó los [doce trabajos](https://github.com/Daf3r/dca-bitcoin/actions/runs/49031903319). Las otras dos ramas incluyen cambios posteriores. Quedan tres comprobaciones de las treinta de esta etapa. El [protocolo de aparatos](pruebas-aparatos.md) reúne la vuelta de suspensión, el mando y la GPU (117), el ahorro de batería (145) y los lectores de pantalla (149). Las pruebas en Chromium usan libros de muestra desechables.

## En la aplicación

- **146 · Atril horizontal.** Al girar el móvil con la partitura ampliada, los años pasan a la cabecera. Se mantiene el selector original, la posición, el año y la nota. La altura del papel descuenta espacio para la letra grande y los márgenes de pantalla. En 667 × 375 y 873 × 430 se probaron las flechas y las acciones a 48 px o más, también con letra al 125 % y contraste alto. El giro de regreso devuelve los años al cuerpo de la obra. `tests/quinta_pauta.mjs` cubre selección, reproducción, regreso, foco y axe.
- **147 · Portada de Historia.** Antes se componían la partitura y los estratos completos para decidir si se podían mostrar. Ahora se cuentan las condiciones necesarias al recorrer los movimientos. La portada, la manta y el pasaporte comparten las semanas durante ese dibujo. No se conserva una copia entre libros. `tests/sexta_portada.mjs` compara las decisiones con las obras completas en 756 series, incluyendo años bisiestos, compras desordenadas, ventas, semanas y precios ausentes.
- **148 · Línea.** En «Cómo llegaste hasta aquí», cada fecha subrayada abre su recuerdo. La entrada ilustrada «Visitar el lago» se prepara al desplegar la sección. El selector ofrece una vez cada día visible, incluso si hay varios eventos esa fecha. Al entrar por una fecha se conserva el título del momento elegido. Escape devuelve el foco a esa fecha y mantiene el filtro. El recuento adicional solo se muestra al filtrar. `tests/sexta_fechas.mjs` cubre teclado, contraste, lectura y axe a 320, 430 y 1280 px.
- **149 · Lectura pendiente de comprobación real.** `tests/sexta_lector.mjs` comprueba los nombres de la tabla, sus ocho encabezados de columna, 600 de fila, una nota larga, edición cancelada, vuelta al botón y reapertura con permisos de edición y lectura. No se enviaron cambios. Falta escuchar la secuencia en VoiceOver y NVDA.
- **150 · Tabla.** Se repitió el ensayo de apertura y cierre diez veces sin otros bancos concurrentes. Las tablas mantuvieron sus encabezados y no quedaron filas en el documento al cerrar.

## Historia con 5.000 compras

Chromium, altura de 873 px, tres contextos nuevos por ancho y revisión en orden alterno. La referencia es la quinta en `4408213` y la optimización corresponde a `c82f117`. Se indica la mediana de cada serie, en milisegundos.

| Ancho | Elegir dibujos | Redibujar Historia | Abrir por primera vez |
| --- | ---: | ---: | ---: |
| 430 px | 8,6 → 0,4 | 54,6 → 38,5 | 218 → 181 |
| 1440 px | 9,6 → 0,4 | 56,5 → 40,8 | 378 → 355 |

La apertura se mide desde activar Historia hasta que aparece la portada y pasan dos ciclos de animación. Después se miden por separado once selecciones de dibujos y cinco redibujos síncronos por contexto. Los tres tiempos se solapan y no se suman. A 1440 px una apertura de la sexta tardó 488 ms, por encima de las tres de la quinta. La ganancia de cálculo fue más estable que la de presentación.

## Tabla con 5.000 compras

Chromium a 1100 × 720. Cada sesión comienza en un contexto nuevo, abre y cierra tres veces, cambia el perfil en la aplicación de prueba y repite en lectura. Se cuenta hasta el segundo ciclo de animación. La memoria indicada es la mediana del espacio usado por los objetos de JavaScript en Chromium. La prueba de la quinta conserva la etiqueta `quinta` en el CSV porque se reutiliza esa implementación de la tabla (`025e06d`), aquí en la rama de la sexta.

| Operación | Casos | Mínimo | Mediana | Máximo | Memoria JS |
| --- | ---: | ---: | ---: | ---: | ---: |
| Primera apertura | 10 | 416 ms | 496 ms | 589 ms | 10,68 MiB |
| Reapertura | 20 | 325 ms | 405 ms | 656 ms | 10,81 MiB |
| Primer cierre | 10 | 144 ms | 222 ms | 360 ms | 10,69 MiB |
| Cierres siguientes | 20 | 168 ms | 246 ms | 756 ms | 10,81 MiB |
| Cambio de perfil | 10 | 692 ms | 815 ms | 1184 ms | 15,96 MiB |
| Apertura en lectura | 10 | 337 ms | 506 ms | 1183 ms | 11,23 MiB |
| Cierre en lectura | 10 | 182 ms | 252 ms | 315 ms | 11,25 MiB |

No reapareció el pico de 2247 ms de la serie corta. Esta muestra no descarta que vuelva a ocurrir. Las filas se conservan en un fragmento reutilizable mientras sigan siendo válidas. El recuento de filas en el documento no mide la memoria del proceso ni de la GPU.

## Repetir desde la raíz del repositorio

Con el entorno de pruebas y Chromium instalados, ejecutar las dos mediciones de forma secuencial.

```sh
node tests/quinta_pauta.mjs
node tests/sexta_portada.mjs
node tests/sexta_fechas.mjs
node tests/sexta_lector.mjs
base=$(mktemp -d)
git archive 4408213 app tests/servidor_prueba.py | tar -x -C "$base"
REFERENCIA="$base" node tests/sexta_historia.mjs > historia.csv
RONDAS=10 node tests/quinta_tabla.mjs > tabla-repeticiones.csv
```

## Propuestas por valorar para la próxima expedición

Estas ideas quedan fuera del recuento de la sexta.

| N.º | Pregunta | Criterio para decidir |
| --- | --- | --- |
| 151 | ¿Qué explica los casos lentos al abrir la portada? | Separar disposición, pintura y composición en el mismo aparato en diez aperturas por orientación. Conservar la animación y las siete vistas. |
| 152 | ¿Conviene soltar la tabla al pasar a segundo plano? | En un Android de poca memoria, contrastar las recargas y la memoria del proceso con el coste de reconstruir la tabla y recuperar el foco. |
| 153 | ¿Se pueden recorrer los cambios de luz del lago con el mando? | Probar un recuerdo en TV desde el álbum, con regreso al mismo punto, sin revelar importes ni mover el reloj del libro. |
