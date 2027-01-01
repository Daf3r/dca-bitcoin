# 932 · Antes de levantar la foto

Trabajo B, sobre `b74d8ba6`. Este documento explica el segundo prototipo, B2, que sumaba la preparación de los programas al [tren por pasos](931-el-tren-por-pasos.md). **Se descartó**. Más abajo queda la sonda de imagen que se usa también en los siguientes ensayos.

## Secuencia que se ensayó

1. `montar.js` sigue preparando la plaza visible. En esta variante no pide dibujos automáticos hasta que pueda enseñarla. Conserva el primer dibujo explícito y la preparación por tandas de lo oculto.
2. `antes-de-abrir.js` usa la cámara del lago y su destino real para preparar las variantes del reflejo. Se limita a la capa que ese espejo ve y deja fuera el propio lago. El destino previo se restituye en el mismo turno, incluso ante una excepción.
3. Después prepara la pantalla con su propia cámara. El orden importa. Three r188 recuerda el programa actual de cada material y el destino interviene en la clave. La pantalla es el último destino de la preparación.
4. En programas que ya están listos, adelanta la primera consulta de uniformes. Se conserva la comprobación de errores de Three. Cuando un grupo consume 7 ms en escritorio o 4 en el modo ligero, se devuelve el turno. Una sola consulta al controlador podría exceder ese presupuesto.
5. Se conserva la espera del ayudante que ya tenía el motor y se entrega el primer dibujo. El reloj de la escena empieza con el primer dibujo del que dispone esa variante. No se cambian las cadencias del teléfono, las cámaras, los materiales ni la resolución.

La variante evita los cuatro dibujos de ensayo y la espera forzada de la GPU que alargaron el arranque en el experimento previo. Esto no demuestra por sí solo una ganancia. Hay que comprobar que consultar antes los programas no esté trasladando el coste.

## Qué ocurrió

Al limitar la fase oculta a un dibujo, faltaba la primera pasada de sombra. En el control de laboratorio del Valle, la referencia hacía tres dibujos detrás de la foto. Los cuatro enlaces de sombra y uno de la cámara principal que hizo después del primero seguían ocultos. B2 quitó los 19 enlaces del primer reflejo en esa escena, pero dejó tareas para el cuadro que seguía a la entrega. La cuenta de programas del primer dibujo por sí sola daba una impresión equivocada.

En la primera serie de la 895 en la computadora de destino subieron tanto la espera hasta el siguiente cuadro como los enlaces dentro del dibujo ya visible, en cada mapa. El orden de las tres pasadas puede afectar las cifras. No se publican los informes del equipo.

En el Valle comparamos dos veces el árbol de la referencia y después B2 en una página. La referencia se repitió sin diferencias. En B2 coincidieron la primera imagen, la lluvia y la noche. De día, a 960 × 475, cambió un píxel en (254, 308) en dos intentos, incluso al regenerar la sombra. Coincidieron en cada vista los envíos y los triángulos. No pude comprobar la causa exacta de ese píxel. Se mantuvo el requisito de igualdad y se retiró la variante.

## Comparación visual

Desde la raíz, con las dependencias de `tests` y `valle3d`, y Chromium de Playwright instalado, usar este recorrido. `ANTES` es opcional. Para comparar contra los archivos originales, usar una copia independiente en `ANTES`. Sin ella, ambas vistas usan los archivos locales y solo se desactiva el reparto de la calle en la primera. Con `PAR=no,uniones,si` se incluye una vista intermedia con las uniones y sin reparto de la calle.

```bash
export ANTES=../copia-lote-a
export FOTOS=/tmp/fotos-932
for mapa in valle reino remiendo tortuga
do
  for equipo in pc telefono
  do
    node docs/campamentos/932/sondas/portadas.mjs "$mapa" "$equipo" || exit 1
  done
done
```

[Portadas](932/sondas/portadas.mjs) monta las dos escenas en la misma página y lee el lienzo de WebGL, sin cifras del libro. [Fotografía](932/sondas/fotografia.mjs) fija la hora, entrega como máximo una respuesta del ayudante por paso y deja trabajar la preparación real. Conserva la primera pintura. Después de igualar el número de cuadros, detiene el reloj y pide la portada de día, con lluvia y de noche. Se comparan los canales RGBA completos, los envíos y los triángulos. Entre capturas se omite el rasterizado para que la prueba sea viable en un navegador por software. Es una comparación de dibujos a instantes fijos, no una medición del ritmo ni una reproducción de la transición CSS de la página.

## Control del paquete de la primera comparación

Se verificaron 793 archivos de la referencia contra los objetos de Git de `b74d8ba6`. Los paquetes del candidato se generaron con `node compilar.mjs --app` en `valle3d`. Estas diferencias están en bytes, comparando `gzipSync` por archivo con la misma versión de Node. La última columna usa la medida independiente de `tests/la_malla.mjs`, que incluye la malla guardada cuando la hay.

| Mapa | Diferencia en el motor | Diferencia en el tren | Total adicional | KiB sobre el Valle del candidato / tope |
|---|---:|---:|---:|---:|
| Valle | +357 | +6 | +363 | Referencia |
| Reino | +336 | +8 | +344 | 159,4 / 168 |
| Remiendo | +317 | +7 | +324 | 119,5 / 120 |
| Tortuga | +282 | +7 | +289 | 109,9 / 120 |

La 895 de la revisión `4028a300` que evaluó este primer conjunto se generó sin red con los cuatro mapas. SHA-256 del HTML de la primera comparación, `ad87faa2fd469f4498a9c4abf6eda50ab4cc717954db668bab53820779b6f7f8`. La verificación con el reloj simulado ejecutó 12 recorridos, seis tramos de clima por recorrido y 854 consultas de prueba, todas cerradas y sin anidar. Se cotejaron las 30 filas peor clasificadas con la lista completa, el cierre de los contextos y la descarga del TXT. Se trata de controles del instrumento.

## Revisión de las uniones y del barrio por pasos

La comprobación de B3 y B4 usó una copia limpia de cada referencia, no un interruptor que compartiese las uniones nuevas. Por mapa y pantalla se compararon cuatro momentos con cada candidato. Fueron el primer dibujo, las 11:00, las 15:30 con lluvia y las 21:00. A partir del primer dibujo se recorre el mismo número de cuadros lógicos y se pide una sombra completa para el día. Para aceptar una pareja se exige igualdad de tamaño, de cada canal RGBA, de las llamadas y de los triángulos en ese dibujo. Se comprueba también que la imagen tenga contenido y que el contexto siga vivo.

| Referencia | Pantalla | Mapas | Pares | Píxeles cotejados | Distintos |
|---|---|---:|---:|---:|---:|
| `b74d8ba6` | 960 × 475 | 4 | 32 | 14 592 000 | 0 |
| `b74d8ba6` | 390 × 844 | 4 | 32 | 10 533 120 | 0 |
| `3465d8c8` | 960 × 475 | 4 | 32 | 14 592 000 | 0 |
| `3465d8c8` | 390 × 844 | 4 | 32 | 10 533 120 | 0 |

Cada referencia reúne 64 pares y 25 125 120 píxeles. La coincidencia de las imágenes no compensó las regresiones de tiempo documentadas en [935](935-la-calle-detras-de-la-foto.md). Estas dos revisiones tenían cuatro mapas. El [ensayo del tren](939-las-ruedas-que-ya-estaban-listas.md) se repite aparte después de la integración de las Islas, con cinco mapas.

## Qué proceso hizo el detalle

Al repetir el ensayo tras el #305 en Chromium 161 se detectó una diferencia entre abrir una página por HTTP y abrir una página en blanco sin origen. Un `Worker` de tipo módulo creado desde un `blob:` con origen opaco llegó a fallar. En ese caso `detalle.js` puede terminar el trabajo en el hilo que dibuja. La escena sigue funcionando y una imagen idéntica no permite saber qué hilo se utilizó.

La [prueba del origen](932/sondas/origen.mjs) fija una página de `127.0.0.1` respondida directamente por Playwright con la red desactivada. Cuenta las solicitudes, exige números de respuesta consecutivos, rechaza errores y comprueba el cierre. Para una prueba con muy pocos pasos puede haber pedidos que se cancelen antes de terminar. Un trabajo que exija ver respuestas no admite cero. Cuando el orden de llegada influye en las cuentas se repite con una respuesta por paso y sin mover el reloj durante la espera. Esa modalidad sirve para comparar cantidades, nunca para cronometrar.

Las primeras series que no observaron el ayudante conservan el valor de los controles que sí hicieron. No certifican la ruta de ejecución del detalle. Tampoco se sabe si las primeras mediciones en otro navegador pasaron por esa ruta. En la [895 autónoma revisada](https://github.com/Daf3r/dca-bitcoin/blob/b7e632c5f70d83c7e6f74be7698a044c155c87c1/docs/campamentos/895-cuadro-a-cuadro.md#control-completo-desde-disco-en-los-cinco-mapas) hay un control anterior al cronómetro y otro dentro de cada montaje. Solo en ese archivo local se usa el cuerpo del ayudante en un ámbito estricto clásico para poder abrirlo desde disco. La aplicación sigue usando el módulo.
