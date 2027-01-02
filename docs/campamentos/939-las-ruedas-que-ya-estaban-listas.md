# 939 · Las ruedas que ya estaban listas

**Estado.** B5 se descarta por diferencias al dibujar el tren. [B6](#b6--reutilizar-en-la-misma-llamada) es una prueba independiente. Los parches son excluyentes. Ninguno está activo en la aplicación.

El tren de la portada se ve de lejos. Mientras avanza se preparan la locomotora y los tres vagones con todo el detalle por si alguien se acerca. La prueba de las [aperturas en dos sentidos](935-la-calle-detras-de-la-foto.md) dejó una pista. Varios de los tirones más fuertes coincidían con una sola geometría nueva, una textura de huesos que se usaba por primera vez y ningún material nuevo. Una coincidencia así por sí sola no identifica al responsable.

## Qué se volvió a hacer

La referencia es `3465d8c8`. El ensayo B5 parte de esa referencia con un único [cambio de laboratorio](939/sondas/ruedas.patch). Los experimentos B1 a B4 se quitaron antes de empezar.

1. `valle3d/fuente/tren.js:108–116,122–147` mantiene juntos el cuerpo, las luces, los detalles de cerca y un grupo aparte con lo que se ve de lejos. En el recorrido de la 895, `tren.js:167` comienza a preparar el detalle en el paso 41 y sigue en el 56, el 71 y el 86.
2. `valle3d/fuente/una-pieza.js:157–176` puede agrupar la versión lejana en dos mallas animadas. Oculta cada original quitándole las capas de dibujo. Las ruedas de los cuatro coches se siguen moviendo dentro de la unión.
3. Al construir el detalle de cada coche, `tren.js:145–146` vuelve a poner la capa hasta a las piezas de lejos que no acaba de construir. Aunque les devuelve la etiqueta `lejos`, ya cambió su pertenencia a las capas de dibujo.
4. `una-pieza.js:191–200` detecta el cambio, suelta los grupos y vuelve a armar uno por cuadro. Basta una pieza reactivada para que se tenga que volver a reunir el material correspondiente de todo el tren. Se suben de nuevo los atributos y los índices.

**La intervención** conserva ese cuarto grupo intacto al construir la versión cercana. En la construcción inicial asigna a cada malla la misma capa y la misma etiqueta que antes. Se mantienen los plazos, las distancias, los viajeros, la iluminación, la respuesta de la puerta y las ruedas. No se modifica la función de agrupación general, que sigue necesitando detectar cambios intencionales de capa.

## Cómo separar preparación y dibujo

[El recorrido](939/sondas/rastro.mjs) añade marcas durante la generación de un paquete de diagnóstico en memoria. [La observación](939/sondas/observa.mjs) conserva el estado de las piezas lejanas justo antes y después de construir cada versión cercana, cuenta los grupos fabricados y mide los bytes de `bufferData`. El recuento cubre la apertura completa y 192 pulsos de reloj a 180 Hz con el escenario diurno de la 895, a 1910 × 946 y nivel 0. El motor de pruebas no rasteriza en esta parte. Los 180 Hz describen el reloj de entrada. No miden el rendimiento del equipo.

[El contraste](939/sondas/contrasta.mjs) compara referencia, intervención y retirada en páginas nuevas. Requiere que el defecto se produzca realmente en A y vuelva al retirarla, y que la intervención deje las piezas lejanas intactas. Cuenta todos los envíos y todos los triángulos del recorrido. La suma de posiciones incluye cada construcción y cada copia del atributo, incluso si el resultado nunca llega a la tarjeta. El ahorro en bytes es tráfico evitado al pedir búferes, sin afirmar que se reduzca en esa cantidad la memoria final.

[La comprobación de las dos versiones](939/sondas/vagones.mjs) compara en seis instantes la estructura, visibilidad, capas, materiales básicos, transformaciones, índices y atributos binarios de cada forma. Prueba la apertura anticipada del vagón, soltar y devolver la chimenea, la llegada tardía de las piezas y el cruce de los dos umbrales de distancia en ambos sentidos. Repite esos seis casos con piezas unidas, sueltas y en una capa diferente. La comprobación original `tests/los_tres_trenes.mjs` también se ejecuta sin modificar.

## Repetición de B5

Usar dos copias independientes de la revisión indicada con las dependencias del proyecto instaladas en ambas. Ejecutar desde la raíz de la rama de investigación del arranque con las dependencias de `valle3d`, `tests` y Chromium de Playwright. Se necesita el directorio de sondas de este documento. Las dos copias conservan los mismos módulos del ayudante y las mismas mallas. No hace falta generar archivos de la app para este ensayo.

```bash
export ANTES="$PWD/../referencia-939"
export DESPUES="$PWD/../candidato-939"
S="$PWD/docs/campamentos/939/sondas"
git -C "$DESPUES" apply --check "$S/ruedas.patch"
git -C "$DESPUES" apply "$S/ruedas.patch"
(cd "$DESPUES" && node tests/los_tres_trenes.mjs)
for mapa in valle reino remiendo tortuga
do
  node "$S/vagones.mjs" "$mapa" || exit 1
  VILLA_939="$ANTES" COLA_939=1 node "$S/rastro.mjs" "$mapa" > "/tmp/$mapa-a.json" || exit 1
  VILLA_939="$DESPUES" CUMPLE=1 node "$S/rastro.mjs" "$mapa" > "/tmp/$mapa-b.json" || exit 1
  VILLA_939="$ANTES" COLA_939=1 node "$S/rastro.mjs" "$mapa" > "/tmp/$mapa-vuelta.json" || exit 1
  node "$S/contrasta.mjs" "/tmp/$mapa-a.json" "/tmp/$mapa-b.json" "/tmp/$mapa-vuelta.json" || exit 1
done
```

Para ver el fallo original, repetir la primera llamada a `rastro.mjs` añadiendo `CUMPLE=1`. La página termina el diagnóstico y la comprobación debe fallar con «Se alteró la versión de lejos al construir la de cerca». En B5 debe completar las cuatro piezas, con al menos una pieza previamente agrupada, sin cambiar ni una de ellas.


## Trabajo durante el recorrido

Se comparó la misma escena de prueba con una sola intervención. En cada mapa salieron 19 reactivaciones de piezas en la referencia y ninguna con B5. Había siete en la locomotora y cuatro en cada vagón. Las ocho reconstrucciones de la versión lejana pasaron a cero. Los envíos de dibujo bajaron en doce en todo el recorrido, tres en cada uno de los cuatro cuadros de montaje. En todos los casos se mantuvieron el número total de triángulos y de programas y los máximos por cuadro. El tiempo de la cámara y los plazos de cada vagón fueron los mismos.

| Mapa | Bytes en A | Bytes en B5 | Bytes evitados | Menos en el recorrido | Posiciones que ya no se entregan | Máx. de llamadas | Máx. de triángulos |
|---|---:|---:|---:|---:|---:|---:|---:|
| Valle | 104 476 310 | 96 761 318 | 7 714 992 | 7,38 % | 244 200 | 235 | 3 185 837 |
| Reino | 149 272 360 | 128 660 344 | 20 612 016 | 13,81 % | 631 400 | 245 | 3 519 545 |
| Remiendo | 119 768 540 | 112 432 916 | 7 335 624 | 6,12 % | 225 680 | 256 | 3 541 576 |
| Tortuga | 107 443 406 | 99 319 262 | 8 124 144 | 7,56 % | 256 392 | 237 | 2 941 452 |

La versión de cerca sigue teniendo un coste. Por ejemplo, en el paso 56 del Reino todavía se entregan 259 558 posiciones frente a las 417 304 anteriores. En Tortuga queda una subida de 2 964 bytes en el paso 71 que corresponde a otra forma. La prueba no promete que todos esos cuadros pasen a estar por debajo de 10 ms.

## El primer uso de los talleres

Hay otro fenómeno antes del primer vagón. En esta simulación se hicieron dos dibujos antes de entregar la escena. En el tercero se usó por primera vez el material del juguete y en el cuarto el de su sombra. El número de dibujos bajo la foto varía en una computadora real.

| Mapa | Primer objeto con enlace nuevo | Enlaces principales | De sombra | Preparados antes del primer dibujo | Usados en ese dibujo | Aún sin usar al final de la ventana inicial entre los preparados |
|---|---|---:|---:|---:|---:|---:|
| Valle | Rodillo del pan | 1 | 1 | 58 | 45 | 12 |
| Reino | Tambor del candil de los cuentos | 1 | 1 | 55 | 43 | 12 |
| Remiendo | Aro reversible y visores de mica | 3 | 1 | 81 | 69 | 11 |
| Tortuga | Rodillo del pan | 1 | 1 | 60 | 46 | 13 |

La cuenta del primer uso sigue el programa activo en cada envío real de la lista de dibujo simulada. Que un programa no aparezca en esta ventana breve no permite descartarlo. `montar.js:525–541,2057–2059` arma los juguetes tras la primera pintura explícita. En el HTML se incluyen todos los archivos. En la aplicación `aparte.js:9–19` también interviene el tiempo de descarga de `oficios-casa`. La 895 por sí sola no separa la llegada de ese archivo en producción.


## Qué se recupera al retirar el cambio

Al volver a la referencia, el resumen de cada mapa coincidió íntegramente con el primer control. Se compararon también los cuatro instantes en los que se arma el tren. En total hubo 76 reactivaciones en el control, cero en B5 y 76 en la retirada. Los 48 escenarios de geometría pasaron, doce por mapa, y también `tests/los_tres_trenes.mjs`. Reunir los cuatro recorridos da 43 786 776 bytes menos en solicitudes de búfer. En la app hay que considerar cada apertura por separado.


## La cámara descubre una diferencia

La verificación anterior no bastaba. En el Valle se repitió el control de [932](932-antes-de-levantar-la-foto.md) a 960 × 475 con la cámara de portada y 60 pasos por segundo. Además de la primera imagen, el día, la lluvia y la noche, se registraron los dos cuadros de cada montaje. El primero contiene la creación de la pieza. En el segundo se terminan de reunir las luces.

| Instante | Cuadros | Píxeles distintos en cada cuadro | Mayor diferencia en un canal de 8 bits | Llamadas del primer cuadro, A → B5 |
|---|---|---|---|---|
| Máquina | 41 y 42 | 1 y 7 | 1 y 1 | 161 → 158 |
| Primer vagón | 56 y 57 | 2 y 5 | 1 y 38 | 158 → 155 |
| Segundo vagón | 71 y 72 | 7 y 1 | 17 y 1 | 161 → 158 |
| Tercer vagón | 86 y 87 | 9 y 7 | 3 y 11 | 158 → 155 |

Los cuatro retratos de control salieron idénticos. Las 39 diferencias de los otros ocho cuadros están entre x = 30 y 136 e y = 305 y 317, con el origen arriba a la izquierda. Corresponden a la franja que ocupa el tren. Se verificaron en las lecturas de WebGL y en los PNG. Los triángulos coincidieron en todos los cuadros. Las llamadas del segundo cuadro de cada pareja también coincidieron.

**Decisión.** Se descarta B5. El aspecto se controla también durante la preparación. Basta con un cambio en un solo cuadro para seguir investigando. El parche de ruedas documenta el ensayo fallido y no se debe aplicar a la app.


## Qué cambiaba en esos dos cuadros

En `una-pieza.js:157–162` cada reunión actualiza las matrices de las raíces antes de elegir el origen del grupo. Después, en `una-pieza.js:200–208`, se usa el centro de la pieza visible más próxima como origen para el detalle. La variante B5 evitaba dos reuniones y, con ellas, esas dos actualizaciones. Al consultar las matrices antes del dibujo se usaba una posición anterior.

Se repitieron doce pasos en el Valle con el reloj de la cámara de prueba, a 60 pasos por segundo. Se registraron el tamaño de cada grupo, la identidad de la pieza que fijaba su centro y sus tres coordenadas. En el primer cuadro de cada par cambió el origen de la forma opaca de quince piezas. Las cuatro luces siguieron agrupadas, cuando la referencia las dibujaba por separado. En el segundo cambiaron los dos orígenes. En el tercero volvieron a coincidir. La distancia entre los orígenes de las formas comunes fue de 0,09328 a 0,09338 unidades. Es una diferencia en el anclaje de la malla. No equivale a un desplazamiento de todo el tren en la pantalla.

Al forzar las actualizaciones de matrices únicamente en esos dos pasos, los orígenes comunes volvieron a coincidir. Este control identifica el efecto sobre las coordenadas. No recupera el orden original de las luces. Se evitó añadir dos actualizaciones artificiales al movimiento.

## B6 · Reutilizar en la misma llamada

El [segundo ensayo](939/sondas/ejes.patch) parte otra vez de la referencia. Mantiene el montaje, el orden de los grupos, las luces y el cálculo original de los centros. La oportunidad está después de recuperar la forma de cada pieza y antes de `funde`.

Se reserva solo el grupo opaco de lejos que proyecta sombra. En esta revisión esa etiqueta se asigna en `tren.js`. Deben coincidir la clave del grupo, las piezas en el mismo orden, las geometrías, la versión de sus posiciones y los materiales. Se comprueban también la escala en precisión de atributo y la orientación. Si no se puede recuperar el grupo en esa misma llamada, se liberan la forma y el esqueleto. No hay depósito de una escena a otra. Las fotos que arman todo de una vez siguen su ruta habitual.

Conviene conservar el alcance de esta prueba. Las piezas del tren son rígidas. Si se generalizara a piezas con normales, índices o atributos que cambiasen en el sitio sin tocar sus posiciones, habría que comprobar esas versiones por separado.

| Mapa | Bytes en A | Bytes en B6 | Diferencia | Menos | Posiciones que no se volvieron a entregar | Máximo de dibujos en ambas | Máximo de triángulos en ambas |
|---|---:|---:|---:|---:|---:|---:|---:|
| Valle | 104 476 310 | 96 776 054 | 7 700 256 | 7,37 % | 243 752 | 235 | 3 185 837 |
| Reino | 149 272 360 | 128 673 496 | 20 598 864 | 13,80 % | 630 984 | 245 | 3 519 545 |
| Remiendo | 119 768 540 | 112 724 804 | 7 043 736 | 5,88 % | 216 976 | 256 | 3 541 576 |
| Tortuga | 107 443 406 | 99 333 998 | 8 109 408 | 7,55 % | 255 944 | 237 | 2 941 452 |

Se usaron los mismos dos controles de apertura de cada mapa que en B5 y una apertura nueva con B6. Los dos controles coinciden. En las tres mediciones se contaron las mismas llamadas, triángulos y programas. B6 evitó las cuatro reuniones de geometría opaca y conservó las cuatro de luces. La diferencia agregada en cuatro aperturas es de 43 452 264 bytes de `bufferData`. Las cifras de posiciones incluyen el trabajo intermedio de formar las uniones. No corresponden a triángulos retirados ni a una disminución de la descarga por red.

### Controles de la segunda versión

[La comparación con movimiento](939/sondas/carga.mjs) revisa 108 pasos en cinco recorridos por mapa. Comprueba las matrices de los huesos en cada paso y lee los atributos y los índices al empezar, en los ocho cuadros críticos y al final. Se ensayan el recorrido habitual, la puerta, los cambios de detalle y la chimenea, parar y reanudar las uniones, y la construcción inmediata de una foto. Los veinte recorridos coincidieron con A.

[Las pruebas de relevo](939/sondas/relevo.mjs) provocan 19 situaciones pequeñas. Sobre la base, la primera comprobación falla al volver a reunir las mismas tres piezas. Con B6 se conserva la geometría en el caso idéntico y con un movimiento rígido. Cambiar las piezas, sus posiciones, el material, la recepción de sombra, la capa, la tanda, el orden, la escala o el signo de la transformación exige soltarla. También se prueba el caso en que otro grupo tiene prioridad. Se sigue cada aviso de liberación para comprobar que las formas y los esqueletos se liberan una vez.


### Repetir B6 sin mezclar variantes

Preparar dos copias limpias de `3465d8c8`. Desde la raíz de la rama de este documento, elegir `ANTES` como referencia y `DESPUES` como copia exclusiva para B6. Los nombres de las copias son ejemplos. Los parches se aplican únicamente a copias de laboratorio.

```bash
export ANTES="$PWD/../referencia-939"
export DESPUES="$PWD/../candidato-939"
S="$PWD/docs/campamentos/939/sondas"
git -C "$DESPUES" apply --check "$S/ejes.patch" || exit 1
git -C "$DESPUES" apply "$S/ejes.patch" || exit 1
VILLA_939="$DESPUES" node "$S/relevo.mjs" || exit 1
for mapa in valle reino remiendo tortuga
do
  node "$S/carga.mjs" "$mapa" || exit 1
  VILLA_939="$ANTES" COLA_939=1 node "$S/rastro.mjs" "$mapa" > "/tmp/$mapa-a.json" || exit 1
  VILLA_939="$DESPUES" COLA_939=1 CUMPLE=B6 node "$S/rastro.mjs" "$mapa" > "/tmp/$mapa-b6.json" || exit 1
  VILLA_939="$ANTES" COLA_939=1 node "$S/rastro.mjs" "$mapa" > "/tmp/$mapa-vuelta.json" || exit 1
  CUMPLE=B6 node "$S/contrasta.mjs" "/tmp/$mapa-a.json" "/tmp/$mapa-b6.json" "/tmp/$mapa-vuelta.json" || exit 1
  TREN_932=1 node docs/campamentos/932/sondas/portadas.mjs "$mapa" pc || exit 1
done
```

`VILLA_939="$ANTES" node "$S/relevo.mjs"` debe fallar en la condición `igual`. Para comprobar los orígenes del primer ensayo, conservar una tercera copia con solo `ruedas.patch` y asignar su ruta a `B5`. Este recorrido cambia la cámara y el reloj para que coincidan con la serie de imágenes de escritorio. El último argumento de [posiciones.mjs](939/sondas/posiciones.mjs) es opcional si solo se examina B5.

```bash
MATRIZ=no VILLA_939="$ANTES" COLA_939=1 node "$S/rastro.mjs" valle > /tmp/939-ma.json
MATRIZ=no VILLA_939="$B5" node "$S/rastro.mjs" valle > /tmp/939-mb.json
MATRIZ=si VILLA_939="$B5" node "$S/rastro.mjs" valle > /tmp/939-mc.json
MATRIZ=no VILLA_939="$DESPUES" node "$S/rastro.mjs" valle > /tmp/939-md.json
node "$S/posiciones.mjs" /tmp/939-ma.json /tmp/939-mb.json /tmp/939-mc.json /tmp/939-md.json
```

### Compatibilidad con las Islas

Se comprobó `c218a186` en copias aparte. Los archivos comunes `tren.js` y `una-pieza.js` de las dos bases coincidieron byte por byte. En el mapa nuevo, `islas/tren.js` personaliza el viaducto y reexporta el tren común. Las sondas deben marcar la definición común una sola vez. La prueba no necesita `islas.bin`.

Los cinco recorridos del tren y los 19 controles de relevo pasaron también en la base actual con B6. En las Islas se repitió el contraste completo A, B6 y A. Los búferes sumaron 119 100 670, 111 400 414 y 119 100 670 bytes. El pico de la muestra fue de 248 llamadas y 3 078 562 triángulos en las tres versiones. Esto solo cubre la ventana de apertura. No sustituye los límites globales del mapa. Esta serie no entra en el total de los cuatro mapas anteriores.


## Repetición sobre los cinco mapas

La referencia común es `019ad21a14c427f992eae69061692918d4c7f101`. Contiene los turnos nuevos de la plaza y las palmas de las manos de #305. El ensayo se repitió por separado de las mediciones de cuatro mapas. El árbol de diagnóstico se cotejó contra los 1 248 archivos usados de esa revisión. La única diferencia de código en el candidato es [la prueba de reutilización en una-pieza.js](939/sondas/ejes.patch).

El control de los orígenes del Valle se repitió con un mismo tiempo inicial, exactamente representable en las dos páginas. La página de referencia, B5, la actualización de matrices, B6 y otra página de referencia pasaron la comprobación de los doce pasos en la base anterior. B6 devolvió los mismos centros en cada coordenada y los dos controles coincidieron al comparar los resultados completos. Al fijar el tiempo se evita comparar dos primeras sumas de reloj con redondeos distintos. El comparador no admite un margen de error.

En la base de cinco mapas, `relevo.mjs` falló en el caso `igual` antes de aplicar el parche y pasó las 19 situaciones después. Las 25 comparaciones de `carga.mjs` dieron la misma huella a ambos lados. Cada una comprende 108 pasos. En el recorrido normal y en el de la puerta se hicieron seis uniones en vez de diez, en cada mapa. En el de pausa fueron siete en vez de ocho. Los otros dos recorridos conservaron su cuenta. También pasó `node tests/los_tres_trenes.mjs` sobre la referencia.

### Descarga y presupuestos

Se compiló desde `valle3d` mediante `node compilar.mjs --app` con Node 22.24.0. Los únicos archivos generados que cambiaron fueron los cinco paquetes de mapa. No cambió ningún molde ni la configuración de los límites. La segunda y tercera columnas incluyen el archivo principal y el binario inicial, si existe, con gzip de Node aplicado a cada archivo por separado. La cuarta columna es el cambio de descarga por abrir ese mapa. La última aplica la cuenta de `tests/la_malla.mjs` con los recursos propios que corresponden. Son unidades de 1 024 bytes.

| Mapa | A en bytes | B6 en bytes | Aumento en bytes | KB sobre el Valle con B6 | Tope en KB |
| --- | ---: | ---: | ---: | ---: | ---: |
| Valle | 863 605 | 863 770 | 165 | 0 | — |
| Reino | 1 026 835 | 1 027 073 | 238 | 159,5 | 168 |
| Remiendo | 985 980 | 986 164 | 184 | 119,5 | 120 |
| Tortuga | 976 049 | 976 290 | 241 | 109,9 | 120 |
| Islas | 927 098 | 927 328 | 230 | 119,5 | 120 |

En las Islas el paquete inicial supera al Valle en 62,1 KB. Al contar la tripulación, las fiestas y las obras se llega a la cifra de la tabla. La variación de descarga no se resta de los bytes enviados a las memorias de WebGL. Son recorridos distintos de los datos.

### Costo al construir los cuatro coches en la primera serie

Para cada mapa se abrió primero el motor de referencia, luego el que puede reutilizar las piezas y por último otro de referencia. En los tres casos se ejecutaron 192 pasos a 180 Hz simulados. La comprobación se hizo en el mismo navegador sin rasterizar. Se contaron las solicitudes de `bufferData` de la apertura y de esos pasos. Esta primera serie usó una página sin origen HTTP. Para valorar las proporciones, usar la repetición con el proceso auxiliar verificado al final del documento. Los dos controles coinciden en todos los campos de [contrasta.mjs](939/sondas/contrasta.mjs).

| Mapa | A y retirada, bytes | B6, bytes | Bytes evitados | Reducción | Máximo de llamadas | Máximo de triángulos | Programas |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Valle | 104 502 038 | 96 801 782 | 7 700 256 | 7,37 % | 235 | 3 186 413 | 102 |
| Reino | 149 298 088 | 128 699 224 | 20 598 864 | 13,80 % | 245 | 3 519 961 | 97 |
| Remiendo | 119 794 268 | 112 750 532 | 7 043 736 | 5,88 % | 256 | 3 541 992 | 122 |
| Tortuga | 107 455 646 | 99 346 238 | 8 109 408 | 7,55 % | 237 | 2 941 668 | 98 |
| Islas | 119 100 670 | 111 400 414 | 7 700 256 | 6,47 % | 248 | 3 078 562 | 95 |

Los máximos y las sumas de llamadas y triángulos no cambiaron con el parche. Tampoco cambió el número de programas. Se evitaron cuatro reconstrucciones por apertura en los pasos 41, 56, 71 y 86. Siguen las cuatro reuniones de las luces. La cifra de 51 152 520 bytes es la suma de abrir cinco mapas diferentes. No es ahorro simultáneo de memoria ni un porcentaje de velocidad de la tarjeta.

Para esta repetición, usar las instrucciones anteriores con dos copias de `019ad21a` y añadir `islas` al bucle. La escena y los materiales de cada mapa proceden de su propia copia. Además de `pc`, ejecutar el mismo contraste con `telefono`. El control de la primera repetición de laboratorio y el de la aplicación tienen relojes y escenas diferentes, por eso no se equiparan los picos.

### La app con los paquetes compilados

En cada caso se corrió `MUNDO=<mapa> DICE=1 node tests/cuentas_del_valle.mjs` sobre las cinco salidas de B6, con la base ficticia del proyecto. La prueba compara sus propias cuentas con los topes ya presentes. Toma una muestra de los cuadros, comprueba si las matrices responden a los cambios de posición y, en los dos casos indicados, observa otro modo de la app. Son pruebas sin tarjeta. Dos intentos iniciales del entorno no sirvieron por archivos estáticos incompletos y un arranque del servidor fuera de plazo. Se repitieron con los estáticos de la revisión y los plazos originales, registrando también la salida de error del servidor.

| Mapa | Momentos | Cuadros revisados | Piezas movidas y consultadas | Posiciones incorrectas | Otros cuadros revisados |
| --- | ---: | ---: | ---: | ---: | --- |
| Valle | 7 | 131 | 307 | 0 | 126 de la película |
| Reino | 8 | 145 | 484 | 0 | — |
| Remiendo | 8 | 147 | 398 | 0 | — |
| Tortuga | 8 | 146 | 368 | 0 | 149 del Modo ambiental |
| Islas | 8 | 146 | 393 | 0 | — |
| Total | 39 | 715 | 1 950 | 0 | 275 |

También pasó `node tests/los_tres_trenes.mjs`. En una prueba distinta con el reloj de [pasos.mjs](933/sondas/pasos.mjs), los cinco mapas con B6 entregaron 60 dibujos en 240 pulsos a 120 Hz. En cada caso se comprobó que el motor entrara en el modo ligero y que el nivel se mantuviera en 0. Son dos segundos de reloj simulado a 30 dibujos por segundo. No es una prueba en Safari ni se midió la temperatura del dispositivo.

```bash
for mapa in valle reino remiendo tortuga islas; do
  MUNDO="$mapa" DICE=1 node tests/cuentas_del_valle.mjs || exit 1
  FIJO=1 TELEFONO=1 HZ=120 CUADROS=240 MODO=no \
    node docs/campamentos/933/sondas/pasos.mjs "$mapa" || exit 1
done
```


### Por qué importa el origen del reloj en el Reino

En escritorio se obtuvo una primera diferencia. Al preparar el segundo vagón se desviaron once píxeles, el primero en (641, 139). En el cuadro siguiente fueron cuatro, el primero en (738, 254). La distancia máxima en un canal fue 1 sobre 255. Los dos montajes se ejecutaban en la misma página a la misma hora de la escena, pero el reloj absoluto de la segunda ejecución ya llevaba también el tiempo de la primera.

1. Se repitió la prueba con dos instancias de la referencia sin el parche. Con orígenes de 695,5 y 3 962,1666666666533 ms reaparecieron los mismos recuentos, máximos, cuadros y primeras coordenadas. El cambio del tren no hace falta para reproducir esa diferencia.
2. Se igualó el origen de cada montaje a 1 048 576 ms, una potencia de dos representable exactamente. Se conservaron la hora del pueblo, el orden de las respuestas del ayudante, los pasos por cuadro y el umbral de **cero píxeles distintos**. Se compararon la referencia, B6 y de nuevo la referencia. Las tres series de doce cuadros fueron idénticas, incluidas las llamadas, los triángulos y el instante de construcción de cada coche.
3. La primera tanda se conserva como prueba fallida de comparación. No se redondearon los colores ni se sustrajo el error de la primera tanda. La intervención se acepta para **seguir midiendo** con el reloj común. Esta prueba no identifica una instrucción específica del sombreador.

Para repetir, indicar las dos copias de código en `ANTES` y `DESPUES` y usar el mismo navegador y nivel. El primer comando deja que el origen avance, por lo que puede reproducir el fallo según el tiempo que tenga la página. El segundo es el control estricto con retirada.

```bash
TREN_932=1 PAR=no,no node docs/campamentos/932/sondas/portadas.mjs reino pc
TREN_932=1 ORIGEN_932=fijo PAR=no,si,no \
  node docs/campamentos/932/sondas/portadas.mjs reino pc
```


### Resultado visual sobre `019ad21a`

En cada pantalla se comparó el primer dibujo, el cuadro en que se prepara cada coche y el siguiente, y tres vistas con el reloj y la cámara controlados (11:00, 15:30 con lluvia y 21:00). Son doce pares por mapa y pantalla. Las filas del Reino en PC usan el control de origen común descrito arriba. La repetición de la referencia no se suma como otro par favorable. La prueba se detiene si falla WebGL, si falta el tren, si cambian las llamadas, los triángulos, el tamaño o un canal de un píxel.

| Vista | Tamaño de la superficie | Mapas | Pares | Píxeles comparados | Diferencias |
|---|---:|---:|---:|---:|---:|
| Escritorio | 960 × 475 | 5 | 60 | 27 360 000 | 0 |
| Teléfono | 390 × 844 | 5 | 60 | 19 749 600 | 0 |
| Total | — | 5 | 120 | 47 109 600 | 0 |

```bash
for mapa in valle reino remiendo tortuga islas; do
  for vista in pc telefono; do
    TREN_932=1 ORIGEN_932=fijo PAR=no,si \
      node docs/campamentos/932/sondas/portadas.mjs "$mapa" "$vista" || exit 1
  done
done
```

La primera edición de la [895 con el tren](https://github.com/Daf3r/dca-bitcoin/blob/03d2da47e96f8762f0a7defbad227bb49c32a166/docs/campamentos/895-cuadro-a-cuadro.md) se generó a partir de las mismas versiones de los cinco motores. Se comprobó el ciclo de 25 recorridos, las cien filas de piezas y los diez pares en ambos tipos de informe. La prueba en el navegador del laboratorio valida el instrumento. No mide el tiempo de una tarjeta dedicada.

## Cuando el proceso auxiliar responde durante el recorrido

La [revisión de la 895](https://github.com/Daf3r/dca-bitcoin/blob/b7e632c5f70d83c7e6f74be7698a044c155c87c1/docs/campamentos/895-cuadro-a-cuadro.md#control-completo-desde-disco-en-los-cinco-mapas) sustituye la primera edición del tren. SHA-256 del HTML que se debe medir en la PC, `3557160ad56264f76ccc422b6b7cc4bdb0438b55aec06bff1b9e17e473b1f0c6`. Se ensayaron desde disco 25 aperturas y se observaron 573 respuestas. El archivo local exige que el ayudante funcione. En las pruebas de laboratorio se verifica [el módulo original](932-antes-de-levantar-la-foto.md#qué-proceso-hizo-el-detalle). No hay medida de tiempo en la PC que se pueda deducir de estas comprobaciones.

### El control que falló en Remiendo

Con el módulo activo, la referencia sin parche y la retirada del parche no coincidieron la primera vez. Se contaron 400 106 176 y 400 375 524 triángulos respectivamente en la suma de los cuadros. Esa serie no sirve para aceptar el cambio. Se registró entonces el paso en que se entrega cada simplificación y el número de llamadas y triángulos de cada dibujo.

En una misma versión de referencia se esperó el mensaje real antes de dar al motor su siguiente respuesta. En la segunda pasada se retuvo una vez la cola en el paso 107. La respuesta 105 pasó al 108 y las que le seguían se atendieron en orden. En la tercera se retiró la espera adicional. El total fue 400 106 176, 400 375 524 y 400 106 176. La diferencia se repartió entre trece dibujos, del 109 al 125. Ni las llamadas, ni el máximo de triángulos, ni los bytes de los búferes cambiaron. Se reprodujo la magnitud exacta del desfase sin tocar el tren. No hay registro de entregas de la primera toma que permita identificar retrospectivamente la hora de su respuesta 105.

Con `ANTES` apuntando a `019ad21a`, usar la [prueba de demora](939/sondas/demora.mjs) sobre tres montajes iguales. Si no existe una respuesta en el paso pedido o si difieren los dos controles, la prueba debe fallar.

```bash
S="$PWD/docs/campamentos/939/sondas"
tmp=$(mktemp -d)
for vuelta in a demora retirada; do
  paso=0
  if [ "$vuelta" = demora ]; then paso=107; fi
  VILLA_939="$ANTES" COLA_939=1 RETRASO_939="$paso" \
    node "$S/rastro.mjs" remiendo > "$tmp/$vuelta" || exit 1
done
node "$S/demora.mjs" "$tmp/a" "$tmp/demora" "$tmp/retirada"
```


### Cinco mapas, el mismo reloj y las mismas respuestas

La primera repetición con `COLA_939=1` igualó las respuestas y el dibujo cuadro por cuadro en los cinco mapas. Quedó una diferencia de calendario en los dos controles de Valle, Reino e Islas. Cinco enlaces fuera del dibujo coincidían con el paso 74 o el 75 según el momento en que se había creado el documento. Se fijó también el origen del reloj a 1 048 576 ms. Con ambas condiciones, el registro completo de la referencia y el de la retirada coincidieron en los cinco mapas. [El comparador](939/sondas/contrasta.mjs) comprueba esa igualdad, la secuencia de entregas y todas las parejas de llamadas y triángulos, incluso cuando la suma del recorrido ya coincide.

| Mapa | A y retirada, bytes | B6, bytes | Bytes evitados | Reducción | Respuestas aplicadas por pasada | Máx. llamadas | Máx. triángulos | Programas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Valle | 113 015 798 | 105 315 542 | 7 700 256 | 6,81 % | 100 | 235 | 3 185 405 | 102 |
| Reino | 158 113 966 | 137 515 102 | 20 598 864 | 13,03 % | 108 | 245 | 3 518 953 | 97 |
| Remiendo | 129 305 786 | 122 262 050 | 7 043 736 | 5,45 % | 121 | 256 | 3 540 968 | 122 |
| Tortuga | 116 395 820 | 108 286 412 | 8 109 408 | 6,97 % | 110 | 237 | 2 940 660 | 98 |
| Islas | 122 404 654 | 114 704 398 | 7 700 256 | 6,29 % | 68 | 248 | 3 077 554 | 95 |

Fueron tres montajes independientes por mapa a 1910 × 946, con 192 avances a 180 Hz simulados. En cada uno de los tres grupos hubo 507 respuestas válidas repartidas entre los cinco mapas. Las peticiones se completaron y se cerró el proceso auxiliar. El primer grupo sumó 639 236 024 bytes de `bufferData` y B6, 588 083 504. La diferencia fue de 51 152 520 bytes. Es la suma de cinco aperturas. No representa una descarga, una reserva permanente de memoria ni una mejora de tiempo. El numerador del ahorro es idéntico al del primer ensayo. El total sobre el que se calcula el porcentaje ahora incluye el trabajo que el ayudante llega a entregar.

Con las dos copias de `019ad21a` y el parche `ejes.patch` aplicado únicamente en `DESPUES`, ejecutar en una carpeta de resultados nueva.

```bash
S="$PWD/docs/campamentos/939/sondas"
tmp=$(mktemp -d)
for mapa in valle reino remiendo tortuga islas; do
  for tipo in A B6 V; do
    arbol="$ANTES"
    exige=""
    if [ "$tipo" = B6 ]; then arbol="$DESPUES"; exige=B6; fi
    VILLA_939="$arbol" ORIGEN_939=fijo COLA_939=1 CUMPLE="$exige" \
      node "$S/rastro.mjs" "$mapa" > "$tmp/$mapa-$tipo" || exit 1
  done
  CUMPLE=B6 node "$S/contrasta.mjs" "$tmp/$mapa-A" "$tmp/$mapa-B6" "$tmp/$mapa-V" || exit 1
done
```


### Imágenes de B6 con el ayudante en marcha

Se repitieron las doce parejas por mapa y por pantalla del ensayo de `019ad21a`, en una página de origen fijo, activando `TREN_932=1 ORIGEN_932=fijo PAR=no,si` con la sonda del 932. En cada uno de los veinte montajes se comprobó que el módulo del ayudante contestó y se cerró sin errores. Se observaron 2 090 respuestas. En cada pareja coincidieron las llamadas, los triángulos y cada canal RGBA.

| Perfil | Pares | Píxeles cotejados | Diferencias |
|---|---:|---:|---:|
| Escritorio, 960 × 475 | 60 | 27 360 000 | 0 |
| Teléfono, 390 × 844 | 60 | 19 749 600 | 0 |

La repetición reemplaza el control anterior para valorar los porcentajes y confirmar las imágenes. No se suman ambas pruebas para duplicar el tamaño de la muestra. El límite del teléfono se comprobó con el reloj de la [938](938-un-ritmo-que-divida-la-pantalla.md). La aportación de B6 a los tiempos de la apertura en la computadora sigue pendiente.


### ¿Se ven las piezas que cambian?

El indicador `visible` de un grupo no garantiza que pinte un píxel. En la portada normal de Islas se detectó el grupo lejano en escritorio, con 1 025 píxeles afectados al ocultarlo en el control. En vertical la primera comprobación estricta falló. El grupo estaba habilitado pero ni la primera ni la última muestra lo enviaron a la cámara principal. Empezar el viaje en el dibujo 50 tampoco aseguró la primera muestra.

La [prueba de aportación](939/sondas/aporte.mjs) pide la cámara de la estación en el dibujo 10. Exige que haya llegado antes de medir las piezas. Registra el grupo opaco lejano de las ruedas en la pasada principal, con las piezas del tren identificadas por su padre. El control tiene cuatro aperturas en contextos separados.

1. Referencia con el grupo completo.
2. B6 con el grupo completo. Debe reutilizar el mismo objeto en lugar de crearlo otra vez.
3. Referencia con descarte de la rasterización **solo** durante la llamada del grupo en la última reconstrucción. Se restaura el estado en `finally`. La prueba exige diferencias en esa captura y en ninguna otra.
4. Referencia original completa. Las cinco capturas tienen que coincidir con la primera apertura.

El descarte es una comprobación de sensibilidad exclusiva de la sonda. Todas las propuestas conservan la imagen completa. Para repetir, `ANTES` y `DESPUES` apuntan a los dos árboles con fuentes de la comparación de B6.

```sh
for mapa in valle reino remiendo tortuga islas; do
  for perfil in pc telefono; do
    ANTES="$ANTES" DESPUES="$DESPUES" ORIGEN_932=fijo TREN_932=1 \
      PAR=no,si,no,no APORTE_939=1 ESTACION_939=1 \
      node docs/campamentos/932/sondas/portadas.mjs "$mapa" "$perfil" || exit 1
  done
done
```


En `019ad21a` y B6 el grupo observado tiene quince piezas. En las dos pantallas se registró la última reconstrucción en el dibujo 86. Los 40 montajes de la prueba de la estación dieron 3 400 respuestas del ayudante. Los 50 pares de referencia y B6 coincidieron en sus 19 629 000 píxeles. Las 50 comparaciones tras retirar el descarte coincidieron de nuevo. El control positivo cambió una captura en cada una de las diez combinaciones previstas.

| Mapa | Píxeles afectados al ocultar el grupo en escritorio | En vertical | Diferencias con el tren completo |
|---|---:|---:|---:|
| Valle | 11 752 | 4 859 | 0 |
| Reino | 12 509 | 4 960 | 0 |
| Remiendo | 10 779 | 4 993 | 0 |
| Tortuga | 11 621 | 4 818 | 0 |
| Islas | 11 752 | 4 858 | 0 |

También se repitió la serie de 120 parejas de portada para guardar los PNG y comparar sus huellas SHA-256. Las 120 coincidieron por completo. Es una repetición de la serie anterior, no otras 120 combinaciones de horas y cámaras.


### Doce horas de tele por mapa y versión

Con la referencia del PR 305 y B6 se hicieron diez recorridos entre las 17:30 y las 05:30. Las dos copias tienen 4 741 archivos comprobados cada una y solo varían los cinco paquetes de los mapas. El procedimiento y el balance completo están en el documento 896 de `codex/investigacion-rendimiento`. Se conservó un renderizador por sesión durante las 250 lecturas y no se perdió el contexto. Son horas simuladas con WebGL por software.

Los valores finales son **referencia / B6**. Las tres primeras medidas de memoria se expresan en MiB. El número de destinos distintos cuenta las muestras donde la lista de vistas no fue la misma, de 147 por pareja.

| Mapa | Muestras con destinos distintos | JS al final | Búferes al final | Texturas al final | Geometrías al final | Texturas vivas |
|---|---:|---:|---:|---:|---:|---:|
| Valle | 23 | 63,27 / 63,33 | 93,40 / 94,52 | 254,73 / 254,73 | 465 / 466 | 61 / 61 |
| Reino | 39 | 72,24 / 72,51 | 154,35 / 154,54 | 255,12 / 255,12 | 590 / 597 | 103 / 103 |
| Remiendo | 44 | 68,84 / 69,34 | 111,62 / 112,14 | 256,17 / 256,17 | 539 / 548 | 69 / 69 |
| Tortuga | 37 | 76,06 / 76,95 | 111,48 / 111,07 | 259,06 / 259,06 | 542 / 546 | 69 / 69 |
| Islas | 54 | 65,27 / 64,25 | 116,24 / 115,91 | 256,71 / 256,71 | 471 / 461 | 67 / 66 |

En ambos grupos la memoria de JavaScript después de recoger basura sigue al alza, con una pendiente de 0,53 a 0,70 MiB por hora tras la tercera hora. No se demuestra que B6 la cambie. Hay 197 discrepancias de destinos en 735 comparaciones. El recuento de bytes de la prueba controlada mide trabajo evitado durante la apertura. No es memoria que quede libre toda la noche ni predice los cuadros por segundo en Brave.


### Prueba de compatibilidad sobre otra revisión de main

Se mantuvo una sola integración de `main`. Después se consultó [`541b44cc`](https://github.com/Daf3r/dca-bitcoin/commit/541b44cc347c03ab8bc44524b4f8f3cb92fdbaac), 77 commits por delante de `019ad21a`. Los ensayos de compatibilidad se hicieron en copias aisladas de los archivos que usa la prueba, sin cambiar la base de esta rama ni regenerar los paquetes de la aplicación. Se comprobaron 1 267 huellas por árbol. Las 91 entradas nuevas o modificadas con respecto al conjunto anterior se verificaron con la huella de GitHub. La copia del tren difiere en `una-pieza.js`. La de cierre difiere solamente en los cinco archivos del parche del 937.

Se repitió la serie de quince aperturas controladas, con `ORIGEN_939=fijo` y `COLA_939=1`. Para esta vuelta, `ANTES` y `DESPUES` se preparan ambos desde `541b44cc`. Se conserva el procedimiento del apartado de cinco mapas.

- La referencia de esta revisión envió **639 243 524 bytes** y B6, **588 091 004**. La resta vuelve a dar **51 152 520 bytes**, con los mismos ahorros por mapa que antes. Son reservas y cargas de búferes solicitadas durante el recorrido, no tamaño de descarga.
- Las cuatro reutilizaciones por mapa, las 507 respuestas por condición, la igualdad de llamadas y triángulos en cada cuadro de cada pareja y el regreso exacto al control se comprobaron de nuevo.
- Al cambiar de revisión hay un programa menos en cada mapa y 7 500 bytes más de envíos en Islas. El máximo de triángulos de Islas pasó de 3 077 554 a 3 077 634. Estas diferencias existen ya en el control. No se le atribuyen a B6.
- Esta prueba usa fuentes y un reloj de laboratorio. El archivo de comparación para Brave continúa identificado con la referencia de `019ad21a`. No se extrapola una mejora de tiempo entre revisiones.


### Peso de B6 en la segunda revisión

En una copia desechable se compilaron los árboles por separado, con Node 22.24.0 y el mismo comando de la sección de descarga. Se verificó que entre las dos revisiones no cambiaron `compilar.mjs`, `aprieta.mjs`, `cuece.mjs` ni `tests/la_malla.mjs`. Se usó el `mundos.mjs` de cada revisión. Pasó la prueba de peso en los dos árboles de `541b44cc` y al comparar los 80 archivos resultantes entre sí solo cambiaron los cinco paquetes de mapa. Las cifras se refieren a la descarga inicial comprimida, incluido el binario propio cuando corresponde.

| Mapa | Referencia en bytes | B6 en bytes | Aumento en bytes | KB sobre el Valle con B6 | Tope en KB |
|---|---:|---:|---:|---:|---:|
| Valle | 871 835 | 872 089 | 254 | — | — |
| Reino | 1 034 285 | 1 034 505 | 220 | 158,6 | 168 |
| Remiendo | 993 422 | 993 630 | 208 | 118,7 | 120 |
| Tortuga | 983 049 | 983 241 | 192 | 108,5 | 120 |
| Islas | 934 636 | 934 845 | 209 | 118,7 | 120 |

En Islas, `la_malla` da 61,3 KB solo por el mapa y 118,7 KB al añadir tripulación, fiestas y obras. La prueba de compatibilidad no incorpora otro cambio de base a la rama.


### Segunda comparación de las imágenes

Con `541b44cc` se repitieron también la portada y la cámara de la estación. En los cinco mapas se usaron los mismos dos perfiles, el mismo origen del reloj y los mismos recorridos de cámara. Los mandatos son los de los apartados de imágenes con el ayudante activo y de aportación de las ruedas. En esta repetición los dos árboles de entrada parten de la misma revisión posterior.

| Recorrido | Montajes | Solicitudes y respuestas antes de cerrar | Pares | Píxeles | Píxeles diferentes |
|---|---:|---:|---:|---:|---:|
| Portada y primeros usos de los cuatro coches | 20 | 2 090 / 2 090 | 120 | 47 109 600 | 0 |
| Estación y comprobación de las ruedas | 40 | 3 432 / 3 400 | 50 | 19 629 000 | 0 |

En cada pareja coinciden también las llamadas y los triángulos. Se comprobó el estreno en los cuadros 41, 56, 71 y 86. Los diez controles de visibilidad de la estación cambiaron entre 4 818 y 12 509 píxeles al descartar únicamente el grupo lejano de las ruedas. Al volver a pintarlo se recuperó la imagen original. Se incluyen los montajes de control en las cuentas del ayudante. Los descartes intencionados se usan para validar la cámara y están fuera de la suma de pares iguales.

Sumados los 80 pares de [la reapertura de la orilla](937-lo-que-aparece-en-la-plaza.md#compatibilidad-del-cierre-de-la-orilla), la revisión posterior acumula **250 pares y 98 145 000 píxeles iguales**. Son ensayos de dos propuestas independientes. No se han combinado sus parches. La repetición aislada del rótulo de tela se cuenta aparte.
