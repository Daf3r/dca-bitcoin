# 933 · Dónde se arman las formas

La pregunta de esta sonda es qué se construye de golpe antes y después de enseñar el valle. La unidad es una posición entregada a `BufferGeometry.setAttribute('position', …)`, igual que en `tests/cuentas.mjs`. Si una pieza pequeña entra después en una unión, esa unión se cuenta. El resultado mide trabajo de construcción, no la cantidad de vértices únicos, triángulos de la imagen ni memoria física.

## Repetición

Usar la raíz de dos copias locales de la misma aplicación con las dependencias de `tests` y `valle3d` instaladas y Chromium de Playwright. La instrumentación de [pasos](933/sondas/pasos.mjs) arma un paquete sin comprimir en memoria. No se cambia el compilador ni los archivos servidos.

```bash
export CUADROS=390 FIJO=1
export SONDA=docs/campamentos/933/sondas/pasos.mjs
VILLA_933=../referencia MODO=no node "$SONDA" valle
MODO=no node "$SONDA" valle
MODO=si node "$SONDA" valle
SIN_COLA=1 MODO=si node "$SONDA" valle
TELEFONO=1 HZ=120 CUADROS=240 MODO=si node "$SONDA" valle
```

- La primera orden usa el árbol original. La segunda toma la revisión local con las uniones de piezas y la calle armada de corrido. La tercera incluye la calle por partes. La cuarta prueba el camino sin `scheduler.yield`. La última verifica la cadencia de teléfono con 120 llamadas por segundo.
- En el paquete de ensayo se carga dentro de la página la malla ya compilada cuando la hay. El motor gráfico simulado es el de las pruebas. Se siguen construyendo las piezas reales. El control temporal no mide la velocidad de la computadora.
- `lista` conserva los pasos de al menos 60 000 posiciones. `ejemplos` captura una pila al cruzar un múltiplo de 5 000 y muestra los cuatro orígenes más frecuentes en ese paso. Una pieza de 21 000 posiciones puede cruzar cuatro de esos límites desde una sola llamada. La cuenta total no se estima a partir de las pilas.
- `maxEntrada` incluye el montaje anterior a la primera pintura. `max` se lee del contador habitual de la aplicación de prueba. No son intercambiables. Un turno del reloj de cine puede contener varias tareas devueltas al navegador por `scheduler.yield`. Se anotan ambas fronteras. El número de tareas que ceden en un reloj real puede ser distinto.
- `FIJO=1` impide que una bajada de calidad saque de la cuenta parte del trabajo. Suprimir esa variable para observar el ajuste automático. La comprobación de los topes se hace por separado con `tests/cuentas_del_valle.mjs`.

## Qué apareció en el Valle

En la portada con calle completa a las 10:12, paso de 40 ms y nivel fijo, las primeras inversiones grandes son lejanía, pueblo, borde del prado, viaducto y habitantes. El paso posterior incluye la calle completa, sus casas, los moldes de los vecinos y su unión. Más tarde se superponen los turnos del tren de cerca con la unión de las prendas.

| Medida | Referencia | Solo uniones | Uniones y calle |
|---|---:|---:|---:|
| Posiciones entregadas en la corrida con 390 avances | 6 661 483 | 6 389 119 | 6 389 119 |
| Mayor paso del montaje, incluyendo el inicio de la escena | 2 959 271 | 2 735 753 | 1 165 286 |
| Mayor paso de la prueba una vez en marcha | 216 395 | 216 395 | 216 395 |

El total evita 272 364 posiciones, alrededor de un 4,1 %. El máximo antes de enseñar la portada baja un 60,6 %, hasta el paso que ya formaba el viaducto y los habitantes. La calle ya no marca el máximo. Para distinguir las fronteras internas se repitió el arranque instrumentando la devolución al navegador. En el recorrido breve se contaron 13 cesiones, con el mismo número de posiciones en el paso completo del reloj simulado.

El trabajo del tren en marcha se mantuvo en su forma original tras la prueba [931](931-el-tren-por-pasos.md). No se debe convertir una reducción del tamaño de una tarea en una supuesta ganancia de cuadros por segundo. La respuesta en la máquina de destino se contrasta con la 895.

## Cadencia del teléfono en el reloj simulado

Con las dos intervenciones activas, incluidos los cambios de visibilidad de la pestaña, se dieron 240 pulsos de 120 Hz en cada mapa. La prueba distingue las entregas del motor de los pulsos del reloj y del dibujo que se hizo antes de enseñarlo.

```bash
for m in valle reino remiendo tortuga
do
  TELEFONO=1 HZ=120 CUADROS=240 FIJO=1 MODO=si node docs/campamentos/933/sondas/pasos.mjs "$m"
done
```

| Mapa | Tras la foto, en 2 s | Tras la foto, por segundo | Pausas de la calle | Mayor paso antes de la foto, posiciones |
|---|---:|---:|---:|---:|
| Valle | 60 | 30 | 13 | 1 083 638 |
| Reino | 60 | 30 | 13 | 1 399 305 |
| Remiendo | 60 | 30 | 13 | 1 139 429 |
| Tortuga | 60 | 30 | 13 | 1 114 223 |

En los cuatro casos hubo un primer dibujo antes de la entrega y se mantuvo el nivel 0. Es una comprobación del límite de 30 en la lógica del motor. El tiempo de la GPU y la cadencia que puede sostener un dispositivo físico siguen pendientes de medición. Las dos pruebas de ocultar y volver a mostrar la pestaña se corren por separado en la [935](935-la-calle-detras-de-la-foto.md).

## El primer uso de los talleres en los cinco mapas

Después del #305 se repitió un tramo corto de montaje desde `019ad21a`, con 32 avances a 180 Hz. Se comparó el original (A), la fabricación de los patios fuera de la escena (B), esa fabricación preparándoles también los programas (C) y, por último, el original sin las dos ayudas. En B y C, los patios se añaden al escenario en el sitio y el orden de siempre. El primer dibujo llega en el paso 2.

| Mapa | Posiciones en el paso 3, A | En B y C | Pasan al paso 1 | Programas pedidos en dibujo después de abrir, A / B / C / A |
|---|---:|---:|---:|---:|
| Valle | 109 236 | 1 848 | 107 388 | 2 / 2 / 1 / 2 |
| Reino | 85 586 | 1 848 | 83 738 | 2 / 2 / 1 / 2 |
| Remiendo | 57 426 | 1 848 | 55 578 | 4 / 4 / 1 / 4 |
| Tortuga | 109 236 | 1 848 | 107 388 | 2 / 2 / 1 / 2 |
| Islas | 109 236 | 1 848 | 107 388 | 2 / 2 / 1 / 2 |

Se adelantan en total siete programas del dibujo principal. En los cinco mapas queda un enlace de profundidad en la pasada de sombra. En la misma serie hay las mismas posiciones, envíos, programas finales, triángulos y llamadas. Preparar los programas puede llevarse tiempo del primer dibujo. El paso 1 ya era el más pesado de estos recorridos. El efecto sobre el tiempo total y sobre los tirones de la máquina de destino está por comprobar.

La [prueba de patios](933/sondas/patios.patch) requiere que el módulo esté disponible al terminar de preparar la lista. El paquete de la sonda lo incluye. En una carga de red puede llegar más tarde y se conserva la vía normal. El parche se guarda solo para reproducir la medición. Antes de considerar su uso hay que probar también el desmontaje entre la fabricación y la colocación, el sitio de cada objeto al moverse los personajes y la coincidencia de las imágenes. No se ha cambiado la construcción de los talleres en la app.

### Repetición independiente del tren

Se necesitan tres copias locales de `019ad21a`, con las dependencias de `valle3d`. `A` es la original. `B` y `C` son copias de trabajo desechables. Desde la raíz que contiene las sondas, con las tres variables apuntando a rutas absolutas, aplicar el parche solo en las dos últimas. La variante B se obtiene omitiendo únicamente la línea que añade los materiales a la lista.

```bash
patios="$PWD/docs/campamentos/933/sondas"
git -C "$C" apply "$patios/patios.patch"
git -C "$B" apply "$patios/patios.patch"
sed -i.bak '/for (const g of guardados\.patios) g\.traverseVisible/d' "$B/valle3d/fuente/montar.js"
salida=$(mktemp -d)
for m in valle reino remiendo tortuga islas; do
  i=0
  for arbol in "$A" "$B" "$C" "$A"; do
    i=$((i+1))
    VILLA_939="$arbol" COLA_939=1 CUADROS=32 node docs/campamentos/939/sondas/rastro.mjs "$m" > "$salida/$m-$i" || exit 1
  done
  node "$patios/compara-patios.mjs" "$salida/$m-1" "$salida/$m-2" "$salida/$m-3" "$salida/$m-4" || exit 1
done
```

### Repetición con trabajo en el proceso auxiliar

Se repitió la serie completa de cuatro pasos por mapa en el [origen de prueba](932-antes-de-levantar-la-foto.md#qué-proceso-hizo-el-detalle). La misma cantidad de posiciones se adelantó al primer dibujo. Sumadas las cinco aperturas, fueron 461 480 posiciones. Esto no reduce el total de posiciones construidas. La preparación adicional de programas desplazó siete enlaces de después de la entrega a antes de la entrega. La retirada recuperó la referencia en las cinco series, con la verificación del ayudante en cada apertura. No se ha demostrado que ese cambio de momento haga visible la imagen antes.

El primer control con la cámara de portada incluyó 40 pares de imágenes (15 703 200 píxeles), sin diferencias de color, llamadas ni triángulos. Esa comprobación inicial usó una página sin origen HTTP. Se separa de la serie que exige respuestas del ayudante.


El segundo control de imagen sí exigió respuestas del proceso auxiliar, con `ORIGEN_932=fijo PAR=no,si` y la copia que solo aplica `patios.patch`. En los cinco mapas se tomaron cuatro fotos por pantalla y por versión, al empezar, de día, bajo la lluvia y de noche. Hubo 2 090 respuestas en los veinte montajes. Los 40 pares volvieron a coincidir en los 15 703 200 píxeles, las llamadas y los triángulos. Para contar muestras de la ruta con ayudante se usan solo estos 40 pares.
