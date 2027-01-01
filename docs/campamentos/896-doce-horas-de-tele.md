# 896 · Doce horas simuladas de tele

Base `decb32c2`, Three.js r188. Se separan tres preguntas. Qué se conserva al pasar el día en un contexto, qué se conserva al apagar y encender el 3D sin salir de la página y qué sucede al navegar entre mapas. Un cuarto ensayo fuerza la pérdida del contexto.

## Repetición

Desde la raíz con las dependencias del proyecto y el Chromium de Playwright instalados. Cada ensayo levanta su propio libro local de prueba. El resumen exige los 25 cortes y que cambie el día. Los JSONL se guardan fuera del repositorio.

```bash
for mapa in valle reino remiendo tortuga
do
  case "$mapa" in
    valle|reino) paso=500 ;;
    *) paso=2000 ;;
  esac
  MINUTOS=720 PASO="$paso" node docs/campamentos/896/sondas/guardia.mjs "$mapa" > "/tmp/896-$mapa.jsonl" || exit 1
done
node docs/campamentos/896/sondas/resume.mjs /tmp/896-{valle,reino,remiendo,tortuga}.jsonl
DIBUJO=reservas VUELTAS=2 node docs/campamentos/896/sondas/relevos.mjs mapas valle
DIBUJO=reservas VUELTAS=3 node docs/campamentos/896/sondas/relevos.mjs ciclos valle
DIBUJO=reservas VUELTAS=1 node docs/campamentos/896/sondas/relevos.mjs perdida valle
```

[Guardia](896/sondas/guardia.mjs) · [Recursos](896/sondas/recursos.mjs) · [Cambios de mapa y contexto](896/sondas/relevos.mjs) · [Resumen](896/sondas/resume.mjs)

## Qué se mide

La tele recorre el 12 de diciembre de 2026 desde las 17:30 hasta las 05:30 del 13, con el descanso desactivado para atravesar la medianoche. La zona del reloj es UTC−6. La ventana es de 1280 × 720 a escala 0,5. En cada mapa se crea un contexto WebGL 2. Se registra un corte al comienzo y cada 30 minutos simulados. Se exige que el motor siga dibujando en la tele, sin error de página ni carga externa.

Los temporizadores, la fecha y los avisos de la app siguen `relojDeCine`. Para abreviar se conservan los cálculos, cambios de vista y reservas de WebGL, con el dibujo físico en los cortes. La animación limita su avance por paso. Se usaron 500 ms por paso en Valle y Reino y 2000 ms en Remiendo y Tortuga. Eso da respectivamente 86 400 y 21 600 pasos de reloj entre el primer y el último corte. A ambos ritmos se cruzan las mismas horas, pero un paso de dos segundos puede perder una aparición breve. Para evaluar una tendencia se compara cada mapa consigo mismo, sin equiparar los conteos de actividad de ambas series. Un recorrido acelerado no equivale al número de cuadros, al calor ni al consumo de una tele durante doce horas de pared.

| Serie | Qué informa | Qué queda fuera |
|---|---|---|
| Montículo JS y memoria externa de V8 | `Runtime.getHeapUsage` antes y después de dos recolecciones solicitadas por CDP. Se separan `usedSize` y `backingStorageSize`. | La memoria de todo el navegador y del controlador. |
| Nodos, documentos, oyentes y temporizadores | Contadores DOM y colas del reloj controlado. | Un oyente retenido puede ser legítimo. El número no identifica por sí solo a su dueño. |
| Geometrías, texturas y programas | Contadores de Three. También se cuenta la escena, incluidas las formas completas guardadas por la simplificación. | Los recursos internos de Three pueden seguir vivos sin estar en la escena. |
| Reservas GL | Altas, bajas y referencias débiles por tipo. Tamaño lógico de buffers, texturas y renderbuffers, con niveles y muestras declarados. | Alineación, compresión, formatos físicos, reservas de pantalla y copias del controlador. El formato lógico de profundidad de 24 bits puede ocupar cuatro bytes físicos. |

No se suman las columnas de memoria. Las mismas piezas pueden tener una copia gestionada por JavaScript y otra en el controlador. Una referencia débil que se pierde deja de contarse en la siguiente observación. Tampoco eso acredita una devolución inmediata de memoria al sistema operativo.

## Criterio

Se distingue el primer uso de la acumulación continua. El resumen conserva cada corte y compara el comienzo, el final de la tercera hora, las dos lecturas alrededor de medianoche y el final de la sesión. Para la fase posterior a las primeras tres horas calcula la mediana de las pendientes entre pares de cortes. Un pico aislado al llegar a una escena o una subida seguida de una meseta justifica comparar dos visitas equivalentes. Una fuga requiere además identificar qué queda retenido al salir y repetir la operación.

La prueba de mapas verifica la navegación de la app con una página nueva por cambio. No se interpreta un contador de Three reiniciado como prueba de que el proceso gráfico liberó todo. La prueba de ciclos, en cambio, deja el mismo documento y guarda solo referencias débiles a la escena y el motor retirados. En la de pérdida, que el contexto antiguo reciba `webglcontextrestored` y que haya un motor nuevo capaz de dibujar son dos observaciones distintas.

## Cambios de documento y pérdida del contexto

En Chromium 161.0.8219.4, con datos ficticios y sin red externa, se verificó primero el mecanismo en el Valle. Son controles diferentes.

| Control | Qué se hizo | Resultado y límite |
|---|---|---|
| Elección de mapa en la tele con el motor lógico | Valle → Reino → Remiendo → Tortuga → Valle | Cinco documentos principales sucesivos, un solo lienzo de mapa por documento y ninguna excepción. Los oyentes pasaron de 769 a 833 en el primer relevo y se mantuvieron en 833 los otros tres. Este recorrido comprueba el cambio de documento. No mide memoria de tarjeta. |
| Pérdida en la portada del Valle con reservas de WebGL | `WEBGL_lose_context`, espera, solicitud de restauración y nueva lectura tras recolección | En el mismo documento hubo dos altas, una baja, un contexto perdido y un solo lienzo final. El segundo motor ya funcionaba antes de solicitar la restauración del contexto viejo. Las referencias débiles del motor, escena, contexto, lienzo y renderizador anteriores quedaron vacías. Los oyentes pasaron de 841 a 854 y volvieron a 841. No se observó que el contexto viejo se restaurara. |

Una cuenta mayor de documentos en las métricas de DevTools puede incluir subdocumentos y otros objetos del navegador. Para contar navegaciones se usó explícitamente la del marco principal. La referencia débil comprueba la accesibilidad del objeto JavaScript tras recoger memoria. No acredita cuándo el controlador devuelve memoria física.

### Dos vueltas con reservas de WebGL

Se eligió cada mapa desde la app y se volvió al modo TV después de cada navegación. Se hicieron ocho cambios. En esta prueba se mantienen los programas y las reservas de WebGL y se omiten el borrado y el dibujo físico del paisaje. Son nueve documentos principales sucesivos. Cada uno mostró un único lienzo del mapa, un solo motor activo, ninguna pérdida de contexto y ningún error. Los oyentes fueron 769 al inicio y 833 en cada uno de los ocho documentos siguientes. En el contador general de Chromium hubo cuatro documentos inicialmente y cinco en los otros ocho cortes.

Los números de cada celda siguen el orden de las visitas al mismo mapa. Las dos últimas columnas cuentan MiB lógicos por tipo de reserva, incluidas las texturas de los destinos de renderizado.

| Mapa | Geometrías | Texturas de Three | Programas | Búferes GL | Texturas GL |
|---|---:|---:|---:|---:|---:|
| Valle | 195 → 195 → 199 | 39 → 39 → 39 | 110 → 110 → 110 | 70,64 → 70,64 → 70,77 | 254,69 → 254,69 → 254,69 |
| Reino | 201 → 194 | 42 → 41 | 106 → 104 | 104,03 → 103,22 | 255,02 → 255,02 |
| Remiendo | 243 → 244 | 41 → 42 | 134 → 134 | 82,81 → 82,88 | 256,04 → 256,04 |
| Tortuga | 224 → 225 | 38 → 38 | 108 → 110 | 77,39 → 77,57 | 259,01 → 259,01 |

La coincidencia de las texturas redondeadas a dos decimales no siempre es exacta. La diferencia entre visitas fue de −256 bytes en Reino y +256 en Remiendo. Los búferes del Valle aumentaron 140 718 bytes entre la primera y la última visita. El montón de JavaScript del Valle después de recoger memoria fue 47,3 → 51,4 → 47,0 MiB. No se encontró una suma de las escenas de los cuatro mapas en el documento activo. El reloj de este ensayo no fija el mismo cuadro al terminar de abrir cada mapa. La pequeña variación de las piezas no demuestra una fuga y esta prueba no ve la memoria física del proceso gráfico de la página anterior.


## Por qué se cuentan también ocho medianoches

Una sesión de doce horas cruza una sola medianoche. Para saber si el pequeño aumento de JavaScript al cambiar de fecha seguía indefinidamente, se hizo un recorrido independiente en el Valle. Se deja avanzar el último minuto antes de las 23:58 y se recorre hasta las 00:02 en pasos de dos segundos. Después se adelanta el reloj hasta el minuto previo al siguiente corte. Es una prueba de las transiciones de fecha. No equivale a ocho jornadas de animación continua.

En cada lectura se fuerza la recolección y se observa el espacio ocupado en el motor de JavaScript. La memoria externa se presenta aparte. Se toma una muestra estadística de las asignaciones que siguen vivas desde la primera noche, con un intervalo medio de 8192 bytes. Las rutas de las pilas y los perfiles completos se descartan. La columna de memoria externa incluye recursos ajenos al 3D y no mide la memoria física de la tarjeta.

| Cambio de fecha | JS a las 23:58 en MiB | JS a las 00:02 en MiB | Externa a las 00:02 en MiB | Geometrías | Texturas | Programas |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 46,41 | 50,24 | 176,22 | 293 | 50 | 124 |
| 2 | 50,58 | 53,24 | 177,70 | 333 | 53 | 125 |
| 3 | 53,31 | 55,87 | 177,11 | 338 | 53 | 125 |
| 4 | 56,21 | 58,63 | 177,11 | 338 | 53 | 125 |
| 5 | 58,65 | 61,30 | 177,07 | 337 | 53 | 125 |
| 6 | 61,31 | 63,38 | 177,08 | 344 | 53 | 125 |
| 7 | 63,45 | 64,23 | 177,10 | 344 | 53 | 125 |
| 8 | 64,24 | 63,84 | 177,07 | 344 | 53 | 125 |

Las ocho lecturas de las 00:02 dieron 772 escuchas de eventos. Desde la segunda conservaron 53 texturas y 125 programas. La memoria de JavaScript subió 16,97 MiB hasta el sexto corte nocturno y solo 0,46 MiB entre el sexto y el último. La séptima noche y la octava fueron en sentidos opuestos.

### Hipótesis y controles de la agenda

`valle3d/fuente/tres-plan.js:212,216–250` usa `recientes(6)` de `valle3d/fuente/util.js:309`. Guarda hasta seis combinaciones de actividades y posiciones de la familia. Una misma fecha puede necesitar más de una combinación y dos fechas pueden coincidir. Por eso se cuentan los objetos, además de las fechas.

[La sonda de fechas](896/sondas/dias.mjs) conserva el caso normal sin intervención. En una página de prueba nueva, [el control](896/sondas/planes.mjs) detecta el primer mapa de planes por su estructura, restaura el método de `Map` y observa solo esa instancia mediante referencias débiles. No guarda claves ni planes. El modo `final` conserva seis entradas, repite la lectura sin avanzar el reloj y deja después solo la más reciente. El modo `uno` limita el mismo almacén desde el principio. Estos controles solo existen en las páginas de diagnóstico.


```bash
P=docs/campamentos/896/sondas
NOCHES=8 node "$P/guardia.mjs" valle > /tmp/fechas-referencia.jsonl
PLANES=final NOCHES=8 node "$P/guardia.mjs" valle > /tmp/fechas-retiro.jsonl
PLANES=uno NOCHES=8 node "$P/guardia.mjs" valle > /tmp/fechas-una.jsonl
node "$P/fechas.mjs" /tmp/fechas-{referencia,retiro,una}.jsonl
```

Al repetir la serie con el observador se partió de dos planes. El almacén alcanzó seis entradas en la cuarta medianoche. A las 00:02 de la octava se habían creado diez planes distintos. Seguían vivos siete después de la recolección, seis de ellos en el almacén.

| Lectura en el mismo instante | Entradas | Planes vivos | JS en MiB |
|---|---:|---:|---:|
| Octavo cambio de fecha | 6 | 7 | 63,80 |
| Control sin retirar entradas | 6 | 7 | 63,78 |
| Al conservar solo la última | 1 | 2 | 54,73 |

El control varió −0,02 MiB. Retirar cinco entradas liberó **9,06 MiB** de JavaScript, calculados antes de redondear las lecturas. La memoria externa varió cero bytes. Permanecieron iguales el número de cuadros, los programas, las geometrías, las texturas y los escuchas. La prueba identifica una reserva que tiene límite y que se puede liberar. Solo demuestra ese ahorro en ese instante. La tele puede necesitar otra vez los planes al cambiar de recuerdo. Reducir el límite obligaría a reconstruirlos y podría causar nuevas pausas.


La prueba independiente con una sola entrada desde el inicio terminó en **54,70 MiB**, a 0,03 MiB del retiro puntual. La serie de las 00:02 fue 49,90, 51,88, 52,70, 53,55, 54,27, 54,52, 54,83 y 54,70 MiB. Se crearon los mismos diez planes. A la octava noche se podían alcanzar dos, uno desde el almacén. También se conservaron 53 texturas, 125 programas y 772 escuchas. En ejecuciones distintas variaron las geometrías finales entre 343 y 347. La comparación puntual en el mismo fotograma evita atribuir esa variación a la agenda.

Al muestrear las asignaciones posteriores a las primeras 23:58, la estimación final asociada a `valle-3d.js` pasó de 11,04 a 4,11 MiB y la de `valle-3d-los-juegos.js` de 3,88 a 0,54 MiB. Los archivos están compactados. Atribuir todo un renglón de esos archivos a una función concreta daría una precisión falsa. En `app/static/montana.js:1003`, donde se reemplaza la capa lejana de lluvia, la estimación fue de 0,43 y 0,53 MiB. Las muestras tienen ruido y esta última diferencia no demuestra acumulación. El resultado más firme es el del retiro con el reloj detenido.

La agenda explica alrededor de nueve MiB que se pueden liberar en esta prueba. La memoria siguió creciendo durante los primeros días incluso con un solo plan. No pude comprobar que la parte restante corresponda a una fuga ni que compense reducir la agenda en un teléfono. Recomiendo mantener el límite de seis hasta medir también el coste de volver a un recuerdo.


## Apagar y volver a encender en la misma portada

El control lógico impide que una recarga del documento se lleve el motor anterior. En cada apagado se comprueba que el lienzo desaparezca. Las cinco referencias débiles por motor son la escena, el lienzo, el contexto, el renderizador y el propio motor. Se consulta cuáles sobrevivieron después de las dos recolecciones y de nuevo después de encender el siguiente.

En tres ciclos con `DIBUJO=logico` se contaron cuatro altas, tres bajas, un documento principal y un único lienzo activo al final. No sobrevivió ninguna de las quince referencias. Los oyentes en los tres reinicios quedaron en 843. La memoria externa de V8 fue 116,6, 104,9 y 104,4 MiB tras los reinicios y 32,6, 36,5 y 35,9 MiB con el motor apagado. El contador de texturas del contexto simulado carece de valor para la memoria física.

Dos intentos con `DIBUJO=reservas` agotaron los 480 segundos de espera en el primer reinicio en un entorno compartido. Se excluyeron ambos. El observador pasó a anotar los instantes de encendido, creación de motor y aviso de imagen, sin cambiar la duración de la espera, la condición de éxito ni el código de la app.

En la repetición con menos trabajos simultáneos se completaron los tres reinicios con reservas reales de WebGL. El motor de pruebas omite la rasterización. Los siguientes cortes pertenecen a un único documento.

| Reinicio | Referencias antiguas vivas de las comprobadas | Lienzos al apagar y reiniciar | MiB externos al apagar y reiniciar | Geometrías, texturas, programas | Bytes de texturas WebGL |
| --- | --- | --- | --- | --- | ---: |
| 1 | 0 de 5 | 0 y 1 | 31,94 y 99,25 | 180, 33, 103 | 144 014 555 |
| 2 | 0 de 10 | 0 y 1 | 31,95 y 99,29 | 181, 33, 104 | 144 014 555 |
| 3 | 0 de 15 | 0 y 1 | 31,95 y 99,25 | 180, 33, 103 | 144 014 555 |

En cada vuelta se registraron 821 oyentes al apagar y 842 al reiniciar. No se perdió ninguna de las tres entregas. Al acabar había un motor más creado que destruido, el que estaba dibujando. La variación en V8 después de recolectar, de 45,81 a 48,08 MiB entre la primera y la última reapertura, se distingue de una acumulación de motores. Tres ciclos no descartan retenciones menores ni permiten atribuir los dos tiempos de espera a una causa concreta.


## El aumento de las cinco de la mañana

Un solo amanecer no distingue una reserva que volverá a usarse de una que crece cada vez. El [control de madrugadas](896/sondas/madrugada.mjs) anota las formas y las texturas de huesos usadas por primera vez en la serie o después de recibir `dispose`. Usa referencias débiles para no retener los objetos que sigue. Una aparición en el registro no equivale a una asignación física nueva. El recorrido se hace en una sola tele de Tortuga y no cambia de documento. Tras el corte inicial se adelanta el reloj hasta un minuto antes de las 00:30 de cada día. Ese minuto se recorre de dos en dos segundos y las cinco horas siguientes de diez en diez. Se procesan las entregas de dibujo en los cortes de media hora. Se comprueban 11 cortes por noche, un único motor, el reloj exacto, la presencia de la cámara y el avance del 3D.

```bash
MADRUGADAS=3 INTERVALO=10000 node docs/campamentos/896/sondas/guardia.mjs tortuga > /tmp/madrugadas.jsonl
node docs/campamentos/896/sondas/compara-madrugadas.mjs /tmp/madrugadas.jsonl
```

| Día de diciembre simulado | Geometrías a las 04:30, 05:00 y 05:30 | Texturas a esas horas | Búferes a las 05:00 y 05:30 en MiB | MiB que salen | JS a las 05:30 en MiB |
| --- | --- | --- | --- | ---: | ---: |
| 13 | 371, 455, 396 | 47, 47, 57 | 118,57 y 101,43 | 17,14 | 63,32 |
| 14 | 440, 508, 443 | 58, 54, 57 | 126,03 y 102,71 | 23,32 | 68,46 |
| 15 | 451, 515, 450 | 58, 54, 56 | 127,27 y 101,40 | 25,87 | 69,16 |

En los tres casos desaparece una parte grande del pico en el corte siguiente. Al comparar los extremos de la tercera madrugada entre 01:00 y 05:30 queda una geometría más y dos texturas menos, sin diferencia en la suma de bytes de textura. La subida entre días requiere otro control. La parte del reloj que se salta no representa actividad de la tele durante todo ese tiempo y esta serie no se suma a las doce horas continuas.

## Doce horas, con las cuatro sesiones completas

Las cuatro vistas de `decb32c2` atravesaron la medianoche sin un nuevo motor ni pérdida de contexto, con 25 cortes verificados por mapa (100 en total). Un recorrido del Reino se interrumpió al reiniciarse el entorno y se descartó. La fila del Reino procede de otra sesión de principio a fin. En la máquina compartida se amplió solo la espera de arranque del servidor de prueba, antes de abrir la portada. No se modificó el reloj del recorrido ni la detección de fallos.

Cada celda con tres cifras indica **inicio / máximo de los 25 cortes / fin**. La columna de cuadros incluye la preparación inicial observada. Los bytes se expresan en MiB. No se deben sumar el montículo, la memoria externa y las dos estimaciones de WebGL para obtener el consumo de la tarjeta.

| Mapa | Paso en ms | Cuadros contados | JS tras recolección | Memoria externa | Búferes de WebGL | Texturas de WebGL |
|---|---:|---:|---|---|---|---|
| Valle | 500 | 92 004 | 46,24 / 62,94 / 62,94 | 159,56 / 187,42 / 187,01 | 78,49 / 129,21 / 128,58 | 257,37 / 259,71 / 259,71 |
| Reino | 500 | 91 664 | 46,38 / 71,64 / 71,36 | 158,77 / 252,67 / 251,42 | 111,41 / 184,19 / 148,08 | 255,02 / 260,10 / 255,12 |
| Remiendo | 2 000 | 22 843 | 45,24 / 68,02 / 68,02 | 128,28 / 204,79 / 203,73 | 89,04 / 141,35 / 112,45 | 258,71 / 271,40 / 256,17 |
| Tortuga | 2 000 | 22 862 | 46,90 / 75,19 / 75,19 | 123,57 / 204,10 / 202,65 | 86,21 / 143,78 / 112,25 | 261,69 / 276,85 / 259,06 |

| Mapa | Geometrías | Texturas de Three | Programas | Desde la hora 3, JS en MiB/h | Búferes en MiB/h | Geometrías/h | Texturas de Three/h |
|---|---|---|---|---:|---:|---:|---:|
| Valle | 236 / 540 / 501 | 46 / 72 / 72 | 127 / 127 / 126 | 0,50 | 0,00 | 0,00 | 0,00 |
| Reino | 236 / 634 / 551 | 47 / 107 / 97 | 114 / 123 / 123 | 0,51 | 0,00 | 0,50 | 0,00 |
| Remiendo | 278 / 598 / 550 | 47 / 74 / 71 | 143 / 155 / 155 | 0,63 | 0,00 | 0,00 | 0,29 |
| Tortuga | 259 / 630 / 544 | 45 / 70 / 69 | 119 / 140 / 137 | 0,69 | 0,48 | 2,00 | 0,80 |

- Se recorrieron nueve vistas distintas por sesión. En todos los cortes se mantuvieron un motor observado, 772 oyentes, cuatro documentos y once temporizadores periódicos. En los cortes de las 23:30 y las 00:00, los búferes y las cuentas de geometrías y texturas de Three coincidieron dentro de cada mapa. El aumento de JS del cambio de fecha se investiga arriba con días sucesivos.
- Los cuatro máximos de búferes se observaron en el corte de las 05:00. Al pasar a las 05:30 se liberaron aproximadamente 0,63 MiB en Valle, 36,11 en Reino, 28,90 en Remiendo y 31,53 en Tortuga. Dentro de una sesión puede quedar más memoria al final que al principio aunque algunas reservas sí se hayan liberado.
- Después de la tercera hora se toman todos los pares de cortes y se calcula la mediana de sus pendientes. Una pendiente redondeada a cero no descarta saltos puntuales. La de las texturas expresadas en bytes dio 0,00 MiB/h en los cuatro. El montículo de JS dio pendiente positiva en todos y el de Tortuga solo bajó en uno de los 18 intervalos tardíos. Es una señal para repetir el mismo ciclo y revisar las referencias que sobreviven. Por sí sola no prueba una fuga ni permite extrapolar el consumo de una semana.


## Repetición de cinco madrugadas en la Tortuga

Se repitió la prueba anterior con `MADRUGADAS=5 INTERVALO=10000`. El recorrido de la cámara es autónomo. Se conservan sus destinos en los 55 controles de esta segunda serie para verificar cuándo se puede comparar una madrugada con otra. El paso de esta sonda es de 10 s, salvo el primer minuto observado de cada madrugada. Sus resultados no se mezclan con la serie continua.

| Día de diciembre | Geometrías a las 04:30 / 05:00 / 05:30 | Texturas | Búferes a las 05:00 y 05:30, MiB | JS a las 05:30, MiB | Lugares entre 04:30 y 05:00 |
|---|---:|---:|---:|---:|---|
| 13 | 368 / 384 / 394 | 48 / 51 / 57 | 94,68 → 100,33 | 63,03 | Portada |
| 14 | 440 / 519 / 446 | 58 / 55 / 58 | 126,27 → 102,62 | 68,67 | Portada, orilla, cumbre, laguna |
| 15 | 450 / 511 / 451 | 59 / 55 / 58 | 126,44 → 101,20 | 69,50 | Portada, orilla, cumbre, laguna |
| 16 | 455 / 520 / 456 | 60 / 56 / 61 | 126,10 → 104,18 | 72,00 | Laguna, portada, orilla, playa, plaza |
| 17 | 474 / 538 / 470 | 61 / 57 / 61 | 127,54 → 105,01 | 73,98 | Portada, orilla, laguna, plaza, tren, playa |

La excepción del día 13 es informativa. En la primera serie se visitaron la orilla y la laguna ese día, se usaron 112 geometrías por primera vez desde su alta y hubo un pico. En esta, solo hubo portada, 48 estrenos y ningún pico equivalente. En las dos series juntas, las siete franjas que incluyen orilla y laguna tienen un pico que retrocede en el control siguiente. La hora por sí sola no lo explica. La primera utilización observada de una geometría tampoco equivale a una asignación de memoria nueva en ese instante.

Entre las 05:30 del segundo y del quinto día hubo 5,31 MiB más de JS, 24 geometrías más y tres texturas más. La diferencia de la reserva de textura fue de 5 632 bytes y entre las dos últimas lecturas fue de cero bytes. Los cinco finales conservaron cuatro documentos y 772 oyentes. En la última madrugada, comparando la 01:00 y las 05:30, salieron tres geometrías, quedaron tantas texturas como antes y se pidieron unos 0,18 MiB menos de búferes. El aumento entre días merece seguimiento. Cinco muestras con planes y lugares distintos no establecen un crecimiento indefinido ni un límite estable.


## Una visita controlada a la orilla

Para separar el destino de la hora del día, [la cámara](896/sondas/orilla.mjs) repite nueve viajes en la Tortuga con la tele en marcha y un solo motor. Cada viaje tarda 300 ms y después se esperan otros 300 ms. Se conserva el reloj y el cuarto viaje a la laguna en las tres pruebas. En los pasos 2, 6 y 8 se pide la portada en el primer control, la orilla en la segunda serie y otra vez la portada en el último control. Se comprueba que la cámara llegó y se registra cada geometría al dibujarla por primera vez bajo el grupo de la orilla. Si se recibe `dispose` volverá a contar en el siguiente uso.

| Mismo instante | Sin orilla | Con orilla | Al retirar la visita |
|---|---:|---:|---:|
| Búferes en portada al inicio, MiB | 90,88 | 91,07 | 91,55 |
| Búferes en el paso 2, MiB | 88,70 | 120,48 | 89,37 |
| Cambio del paso 1 al 2, MiB | −2,18 | +29,41 | −2,18 |
| Geometrías del grupo usadas por primera vez en el paso 2 | 0 | 67 | 0 |
| En el paso 6 | 0 | 0 | 0 |
| En el paso 8 | 0 | 0 | 0 |
| Búferes de vuelta en portada, paso 9, MiB | 92,71 | 126,41 | 93,28 |

Volvieron a dibujarse las mismas 67 geometrías en las dos visitas siguientes. Entre las primeras había piezas de 99 202, 78 770 y 53 387 posiciones. Salir de la orilla no libera todo de inmediato. En `valle3d/fuente/montar.js:1233,1494–1495` se prepara el grupo y en `orilla.js:637–657` se limita su visibilidad. Parte del trabajo se conserva para volver a entrar. El contraste de los cambios iniciales es de **31,59 MiB**. Incluye lo que varía a la vez al mover la cámara y procede de tres sesiones distintas. No es un recuento exclusivo de los atributos de las 67 formas ni se puede imputar todo el aumento de cada amanecer a este grupo.

```bash
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for i in a b vuelta; do
  destino=portada
  if [ "$i" = b ]; then destino=orilla; fi
  CAMARA_896=$destino node "$p/guardia.mjs" tortuga > "$tmp/$i" || exit 1
done
node "$p/compara-orilla.mjs" "$tmp/a" "$tmp/b" "$tmp/vuelta"
```


## Otro problema al apagar el 3D después de visitar la orilla

Mantener la orilla mientras sigue vivo el mismo pueblo permite volver sin subir todas sus piezas. El coste cambia de naturaleza si se apaga el 3D y el pueblo que se acaba de retirar sigue vivo junto al nuevo. La prueba de tres apagados en portada, por sí sola, no cubría este caso.

### Cómo distinguir la ruta, la tele y la retención

En `decb32c2` la [sonda de cierre](896/sondas/suelta-orilla.mjs) visitó la orilla tres veces en Tortuga, volvió a la portada, salió de la tele y apagó el 3D sin recargar. Se conservó exclusivamente una referencia débil por objeto y por bloque de datos, sin contar dos veces el mismo `ArrayBuffer`. Treinta segundos de reloj simulado después, con tres peticiones de recolección en cada medida y sin un lienzo activo, seguían vivas **101 de 105 geometrías** y **532 de 548 bloques** del grupo. Eran 45 258 864 de 45 311 684 bytes de atributos e índices de esas piezas. El objeto público del motor ya había desaparecido. Seguían vivos la escena, el renderizador, el lienzo, el contexto y el grupo de la orilla. La misma comprobación se hizo sin enganchar observadores a las geometrías. En esta referencia el siguiente comando debe indicar que quedan objetos.

```bash
CAMARA_896=orilla APAGA_896=1 node docs/campamentos/896/sondas/guardia.mjs tortuga
```

En `019ad21a` se comprobó de nuevo con [otro recorrido](896/sondas/viaje-real.mjs). Se usó el reloj normal, sin la sonda de geometrías. Se eligió una sola vista, se esperó a que llegara la cámara y se verificó la visibilidad del grupo. Dos veces se apagó y se volvió a encender el 3D en el mismo documento. En la modalidad con tele se entró y se salió de ella antes de cada apagado. Se leyeron las referencias a los 1,8 s y otros 5 s después, y al volver a tener un mapa operativo. En cada punto se solicitó dos veces la recolección. No se seleccionaron objetos desde la consola durante el ensayo.

| Tortuga, con dibujo simulado | Inicial, MiB | Tras un reinicio | Tras dos reinicios | Lienzos anteriores vivos al final |
|---|---:|---:|---:|---:|
| Tele, visita a la orilla | 101,21 | 222,62 | 334,43 | 2 |
| Tele, portada | 101,29 | 111,32 | 111,61 | 0 |
| Sin tele, visita a la orilla | 102,44 | 214,84 | 320,16 | 2 |
| Sin tele, portada | 102,44 | 110,08 | 110,72 | 0 |

La columna en MiB es `backingStorageSize` de V8, incluye más que geometría. En los dos controles de portada aún se encontraba el último renderizador justo después del apagado. Al montar el siguiente se soltaba. En los dos recorridos de orilla, por cada apagado quedaban una escena, un renderizador, un lienzo y un contexto anteriores incluso después de montar el siguiente. Los dos lienzos anteriores estaban desconectados del documento. Contar solamente los lienzos visibles o solo los objetos públicos del motor habría dado un falso negativo.

```bash
# La raíz de la copia de la app tiene sus propias dependencias de tests.
export VILLA_896="$(cd ../referencia-305 && pwd)"
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for tv in 1 0; do
  for vista in orilla portada; do
    toma="$tmp/tortuga-$tv-$vista"
    TELE_896=$tv VISTA_896=$vista DIBUJO=logico VUELTAS=2 \
      node "$p/relevos.mjs" visita tortuga > "$toma" || exit 1
    node "$p/compara-visita.mjs" "$toma" || exit 1
  done
done
```

[El lector](896/sondas/compara-visita.mjs) admite una sola toma o el trío referencia, intervención y retirada con las mismas condiciones. En el trío comprueba que las dos referencias reproduzcan la acumulación y que en la intervención no sobreviva ninguno de los cinco objetos vigilados tras cada reinicio. En `reservas` exige una pérdida intencional de contexto por cada cierre de Three. En `logico` el doble de dibujo no genera esos eventos. Los dos modos comprueban las altas, las bajas, la visibilidad del lienzo, el número de documentos y que no haya errores de página ni peticiones externas.

### Dos cierres con reservas reales de WebGL en Tortuga

Se repitió el recorrido en dos copias de la app compiladas desde `019ad21a`. La segunda añade exclusivamente el experimento de cierre del 937. La tercera toma vuelve a la primera copia. Chromium 161.0.8219.4 con WebGL 2 por software reservó los objetos gráficos de una página normal. Se suprimieron los comandos físicos de dibujo y limpieza del lienzo del mapa, con las comprobaciones de Three y los contadores de recursos activos. La referencia y la retirada tienen que reproducir el crecimiento. De lo contrario no se acepta una diferencia como efecto del experimento.

| Memoria externa de V8 en MiB | Referencia | Cierre del 937 | Retirada |
|---|---:|---:|---:|
| Motor inicial | 103,51 | 104,02 | 103,67 |
| Primera visita | 171,93 | 168,26 | 170,10 |
| Primera espera, 3D apagado | 161,66 | 43,82 | 161,66 |
| Primer reinicio | 232,14 | 114,08 | 232,15 |
| Segunda visita | 278,31 | 160,30 | 277,57 |
| Segunda espera, 3D apagado | 272,34 | 43,56 | 272,34 |
| Segundo reinicio | 343,12 | 114,07 | 343,12 |
| Lienzos de motores anteriores tras dos reinicios | 2 | 0 | 2 |

Se conservaron la página y el mapa. Cada cierre ordenado emitió una pérdida de contexto y cada encendido volvió a dibujar. Los controles conservaban tras cada reinicio cuatro objetos por montaje anterior. En la intervención no sobrevivió ninguno de los cinco vigilados por montaje. El cambio entre los dos reinicios de la intervención fue −0,01 MiB. Al retirar el cambio fue +110,97 MiB. La diferencia al final entre la referencia y la intervención fue **229,05 MiB**. Las diferencias de la última centésima están redondeadas. Este ensayo prueba una retención al volver a abrir el mapa. No permite atribuir una pérdida por hora a una tele que nunca cierra el motor.

```bash
# Dos copias ya compiladas. El 937 identifica las fuentes del segundo montaje.
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
i=0
for raiz in ../referencia-305 ../cierre-305 ../referencia-305; do
  i=$((i+1))
  VILLA_896="$raiz" TELE_896=1 VISTA_896=orilla DIBUJO=reservas VUELTAS=2 \
    node "$p/relevos.mjs" visita tortuga > "$tmp/$i" || exit 1
done
node "$p/compara-visita.mjs" "$tmp/1" "$tmp/2" "$tmp/3"
```

### Ocho geometrías ya preparadas

Con `019ad21a` la comprobación estricta volvió a fallar en Tortuga en ambos lados. De 105 formas y 548 bloques, el mapa original conservaba 101 y 532. Tras el cierre del 937 seguían alcanzables 8 y 36, con 3 001 512 bytes frente a 45 264 984 en el original. Se contaron las mismas 105 formas y 45 317 804 bytes antes de apagar a las 17:30. La madera del cartel se guarda por estado. Los moldes de los osos se guardan por personaje y ropa. Conservar el molde permite montarlo otra vez. El peligro es que ese objeto conserve también al último renderizador.

Para separar estos casos, [el observador](896/sondas/identidad.mjs) asigna un número a cada objeto en un `WeakMap` y mantiene solo referencias débiles. [El segundo lector](896/sondas/lee-identidad.mjs) exige que los objetos que sobrevivan sean los mismos en visitas sucesivas y que se vuelvan a usar. En Tortuga, con el reloj normal de la prueba y dibujo simulado, las tres visitas registraron 105 formas y 548 bloques cada una. Los tres cierres dejaron exactamente los mismos ocho identificadores de forma y los mismos 36 identificadores de bloque. Al volver, las ocho formas y los 36 bloques se reutilizaron en las dos ocasiones. Los bloques sumaron 2 720 616 bytes. El recorrido con reloj normal usa otro momento del día y las parejas de moldes tenían 18 379, 11 202 y 8 710 posiciones, además de las dos tablas de 3 456. No se comparan sus bytes directamente con los del recorrido de las 17:30.

```bash
p=docs/campamentos/896/sondas
toma=$(mktemp)
VILLA_896=../cierre-305 FORMAS_896=1 VUELTAS=3 DIBUJO=logico \
  node "$p/relevos.mjs" visita tortuga > "$toma"
node "$p/lee-identidad.mjs" "$toma"
```

### Al apagar las Islas, antes de volver a encenderlas

Esta pregunta es distinta de la acumulación de dos renderizadores. Se partió siempre de la copia con el cierre del 937 para retirar primero la referencia de los carteles, compartida por los cinco mapas. La última escena de las Islas seguía viva mientras el 3D estaba apagado. El puerto proporciona un camino hasta la escena a través de dos enlaces `parent`. En `valle3d/fuente/islas/puerto.js:187,676–678`, `LONAS.puerto` apunta a la malla que se llama «El puerto al viento». En `islas/engalana.js:15` se obtiene la malla para vestirla en las fiestas. En la instantánea de la página apagada, desde la escena se alcanzaba al renderizador por una función `onBeforeRender`.

Para probar la ruta se cambió **solo el enlace con el padre en objetos ya retirados**. El ensayo se interrumpe si queda un motor en marcha, hay un lienzo activo, o falta la única malla con ese nombre. Tras la destrucción normal del motor y antes de la primera recolección, en la pasada central se llama a `removeFromParent()`. En los controles no se llama. Ningún archivo de las Islas cambia. Con dibujo simulado, las tres sesiones dieron lo siguiente.

| MiB de memoria externa de V8 | Conserva el enlace | Lo separa | Vuelve a conservarlo |
|---|---:|---:|---:|
| En la orilla | 195,84 | 197,60 | 198,93 |
| Tras apagar y esperar | 192,57 | 56,48 | 194,74 |
| Objetos anteriores vivos al apagar, de cinco | 4 | 0 | 4 |
| Tras el siguiente encendido | 161,65 | 165,63 | 164,17 |
| Objetos anteriores vivos al encender | 0 | 0 | 0 |

```bash
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
i=0
for separar in 0 1 0; do
  i=$((i+1))
  VILLA_896=../cierre-305 PUERTO_896=$separar DIBUJO=logico VUELTAS=1 TELE_896=1 \
    node "$p/relevos.mjs" visita islas > "$tmp/$i" || exit 1
  node "$p/compara-visita.mjs" "$tmp/$i" || exit 1
done
```

Para una eventual corrección, revisar la vida de la referencia en `LONAS`. Cuando se destruye el mapa, cualquier limpieza debe comprobar que sigue apuntando al puerto que sale. Un cierre atrasado no debe tocar el puerto que acaba de entrar. No se propone buscar objetos por nombre ni separarlos durante el dibujo en producción. La intervención por nombre sirve exclusivamente para aislar el enlace tras el apagado.

### Volver a abrir con reloj de cine y reservas de WebGL

Se repitieron los nueve viajes, el apagado y la espera de treinta segundos de reloj de cine tres veces en la misma página de la copia del 937. Al principio se ve la tele de las 17:30. Cada reapertura se produce un poco después y debe volver a pintar antes del viaje. Se usa la misma ruta y la misma hora de partida que en la prueba estricta. El control de reutilización es independiente y no anula el fallo del criterio de cero geometrías.

```bash
VILLA_896=../cierre-305 CAMARA_896=orilla REABRIR_896=3 \
  node docs/campamentos/896/sondas/guardia.mjs tortuga
```

Después de cada cierre quedaron ocho geometrías y 36 bloques, 3 001 512 bytes. Las visitas segunda y tercera recuperaron las ocho formas iniciales y los 36 mismos objetos `ArrayBuffer` por identidad. En cada cierre siguieron siendo exactamente los mismos conjuntos. Se liberaron el motor, la escena, el renderizador, el lienzo, el contexto y el grupo de la orilla. No se demostró acumulación de nuevos juegos con ese recorrido. Usar otros personajes o prendas puede incorporar otras claves de molde.

### Retirar y volver a poner la intervención en los cinco mapas

En cada copia se hicieron dos ciclos completos, con la tele y la misma vista de orilla. Las cifras son la memoria externa de V8 tras el segundo reinicio en MiB, con el dibujo simulado. Se comprobó cada ciclo con referencias débiles. Las tres tomas se ejecutan una sola vez por mapa. No son intervalos de confianza.

| Mapa | Referencia | Cierre del 937 | Retirada | Lienzos anteriores vivos tras el segundo reinicio, en ese orden |
|---|---:|---:|---:|---:|
| Valle | 318,16 | 103,89 | 320,55 | 2 / 0 / 2 |
| Reino | 427,13 | 151,42 | 419,61 | 2 / 0 / 2 |
| Remiendo | 338,60 | 114,67 | 338,18 | 2 / 0 / 2 |
| Tortuga | 334,43 | 113,79 | 345,10 | 2 / 0 / 2 |
| Islas | 434,31 | 159,57 | 435,69 | 2 / 0 / 2 |

En los diez controles, un montaje retirado dejaba viva su escena, su renderizador, su lienzo y su contexto. Los motores públicos ya no aparecían. En las cinco intervenciones no quedaba ninguna de las diez referencias tras volver a entrar. **Mientras el 3D permanece apagado** hay una diferencia en Islas. El último puerto conserva enlaces que se sueltan al montar el siguiente. No se atribuye a una tele que nunca apaga el 3D el crecimiento provocado por desmontarlo y montarlo varias veces.

La primera serie se reproduce con los comandos de la segunda prueba de WebGL, cambiando `DIBUJO=reservas` por `DIBUJO=logico` y el último argumento por cada mapa. Para repetir sobre una versión posterior hay que mantener la aplicación, sus paquetes generados y las dependencias en la misma revisión en cada lado. Durante los ensayos en paralelo de este laboratorio se espaciaron las comprobaciones de inicio del servidor local de datos ficticios de 140 a 800 ms antes de la navegación. Los tiempos de los recorridos, sus condiciones de éxito y los archivos del repositorio de pruebas no se cambiaron.
