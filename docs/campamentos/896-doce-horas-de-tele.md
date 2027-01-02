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

## El relevo entre cinco mapas y la pérdida de contexto tras el PR 305

Se repitieron los dos recorridos en Chromium 161.0.8219.4 con el libro ficticio. Se usaron el original `019ad21a`, la copia compilada con el cierre del 937 y otra vez el original. El recorrido de tele cambia de documento. El de pérdida de contexto ocurre **en la portada y en el mismo documento**. No se mezclan con la visita controlada a la orilla, que descubre otro defecto.

En cada combinación se hizo una vuelta de Valle a Reino, Remiendo, Tortuga, Islas y de regreso al Valle, y se repitió una vez. En los 66 puntos de lectura de las seis series había un solo lienzo activo y el mapa elegido estaba dibujando. Cada visita a otro mapa cargó un documento nuevo. Esta prueba no establece cuánta memoria conserva la caché de navegación.

| Ventana de prueba | Versión | Cambios en tele | Contextos perdidos en portada | Motor de reemplazo conectado en la primera lectura | Con dibujo al final | Avisos de recuperación del contexto antiguo |
|---|---|---:|---:|---:|---:|---:|
| 1280 × 720 | Original | 10 | 5 | 5 | 5 | 0 |
| 1280 × 720 | Cierre | 10 | 5 | 4 | 5 | 0 |
| 1280 × 720 | Retirada | 10 | 5 | 5 | 5 | 0 |
| 390 × 844 | Original | 10 | 5 | 4 | 5 | 0 |
| 390 × 844 | Cierre | 10 | 5 | 4 | 5 | 0 |
| 390 × 844 | Retirada | 10 | 5 | 5 | 5 | 0 |

Se utilizó `DIBUJO=reservas`, con WebGL por software y escala de prueba 0,5. El cambio de ventana no reproduce el navegador ni la tarjeta del teléfono. Se envían recursos y se cuentan los cuadros, sin rasterizar cada dibujo. Se comprueban lienzo conectado, recursos, eventos y referencias débiles. Para comprobar la imagen se usan otras pruebas.

La sonda llamó a `WEBGL_lose_context.loseContext()` en cada mapa. En los 30 casos se registraron dos altas del renderizador y una baja. El lienzo anterior ya había sido reemplazado en la primera lectura. Se puede comprobar el reemplazo porque la referencia débil al anterior, su contexto, su escena, su motor y su renderizador ya no devolvían objeto. El primer control empieza después de esperar 700 ms y de recoger memoria. En tres tomas del Valle aún no figuraba el motor nuevo como conectado. Ese dato **no es una medición de latencia**.

Se solicitó `restoreContext()` al contexto anterior tras esa lectura. No se observó un solo evento de restauración del anterior. Al volver a medir, las 30 portadas estaban conectadas con recursos de dibujo, sin usar el interruptor manual. Pasaron las comprobaciones de recursos y no se registraron errores de página ni solicitudes HTTP externas. La evidencia describe la sustitución en este ensayo. No demuestra recuperación tras una suspensión física de la tarjeta.

### Cómo repetir el relevo

La [comprobación del relevo](896/sondas/verifica-relevos.mjs) carga la lista de mapas de la referencia indicada por `VILLA_896`. Requiere dos vueltas en tele, una pérdida por mapa, datos del mismo perfil y navegador y la secuencia de reemplazo descrita. Una plataforma que recupere el mismo contexto requeriría revisar sus eventos antes de interpretar la prueba.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for movil in 0 1; do
  n=0
  for raiz in ../referencia-305 ../cierre-305 ../referencia-305; do
    n=$((n+1))
    salida="$tmp/$movil-$n"
    VILLA_896="$raiz" TELEFONO="$movil" VUELTAS=2 DIBUJO=reservas \
      node "$p/relevos.mjs" mapas valle > "$salida-mapas-valle.jsonl" || exit 1
    for mapa in valle reino remiendo tortuga islas; do
      VILLA_896="$raiz" TELEFONO="$movil" VUELTAS=1 DIBUJO=reservas \
        node "$p/relevos.mjs" perdida "$mapa" > "$salida-perdida-$mapa.jsonl" || exit 1
    done
  done
  VILLA_896=../referencia-305 node "$p/verifica-relevos.mjs" \
    "$tmp/$movil-1" "$tmp/$movil-2" "$tmp/$movil-3" || exit 1
done
```

## Diez sesiones con la referencia del 305

Una copia de `019ad21a` y otra con la reutilización del grupo lejano del tren, B6 del documento 939. Se comprobaron los 4 741 archivos de la aplicación y del entorno de prueba por copia. Solo difieren los cinco paquetes compilados de los mapas. Se tomó una sesión de doce horas simuladas por mapa y versión. Cada una empieza a las 17:30, cruza medianoche en el minuto 390 y termina a las 05:30. Son **120 horas simuladas y 250 lecturas**. No son 120 horas de funcionamiento físico ni un ensayo de velocidad de una tarjeta.

Chromium `161.0.8219.4`, rasterización por software, página de 1 280 × 720, lienzo de 640 × 360, nivel 0, datos ficticios y modo tele despierto. Paso de dos segundos en el reloj de cine, con la preparación de WebGL en todos los pasos y dibujo completo en cada corte de media hora. Los 324 752 incrementos del contador de Three incluyen sus pasadas, no equivalen a imágenes presentadas. Hubo un solo renderizador del mapa por sesión, cero pérdidas de contexto, fallos de página o solicitudes externas y cero formatos de memoria sin clasificar. El balance por tipo cerró en cada lectura.

Cada celda contiene **máximo / final**. JS indica el montón de JavaScript después de dos recolecciones. JS, búferes y almacenamiento de texturas están en MiB. La última columna es la mediana de las pendientes tras la tercera hora, en MiB por hora.

| Mapa y versión | JS | Búferes GL | Texturas GL | Geometrías | Texturas | Programas | JS por hora |
|---|---:|---:|---:|---:|---:|---:|---:|
| Valle A | 63,27 / 63,27 | 129,36 / 93,40 | 270,05 / 254,73 | 532 / 465 | 70 / 61 | 130 / 127 | 0,53 |
| Valle B6 | 63,33 / 63,33 | 130,15 / 94,52 | 270,05 / 254,73 | 536 / 466 | 70 / 61 | 130 / 127 | 0,53 |
| Reino A | 72,24 / 72,24 | 188,01 / 154,35 | 272,93 / 255,12 | 660 / 590 | 111 / 103 | 129 / 125 | 0,56 |
| Reino B6 | 72,51 / 72,51 | 187,28 / 154,54 | 272,93 / 255,12 | 661 / 597 | 111 / 103 | 129 / 125 | 0,56 |
| Remiendo A | 68,84 / 68,84 | 140,33 / 111,62 | 271,39 / 256,17 | 593 / 539 | 73 / 69 | 159 / 159 | 0,54 |
| Remiendo B6 | 69,34 / 69,34 | 140,10 / 112,14 | 271,39 / 256,17 | 597 / 548 | 73 / 69 | 160 / 160 | 0,57 |
| Tortuga A | 76,06 / 76,06 | 142,72 / 111,48 | 276,85 / 259,06 | 626 / 542 | 70 / 69 | 145 / 143 | 0,66 |
| Tortuga B6 | 76,95 / 76,95 | 142,59 / 111,07 | 276,85 / 259,06 | 624 / 546 | 70 / 69 | 146 / 146 | 0,70 |
| Islas A | 65,27 / 65,27 | 140,89 / 116,24 | 269,54 / 256,71 | 526 / 471 | 71 / 67 | 131 / 131 | 0,54 |
| Islas B6 | 64,25 / 64,25 | 140,04 / 115,91 | 274,50 / 256,71 | 516 / 461 | 68 / 66 | 130 / 130 | 0,56 |

Se contrastaron los destinos de la cámara al minuto 1, 2, 3 y luego cada cinco minutos. Cambiaron entre A y B6 en 23 de 147 muestras del Valle, 39 del Reino, 44 de Remiendo, 37 de Tortuga y 54 de Islas. Los cambios de destino pueden estrenar recursos diferentes. **No se puede usar la diferencia entre los finales para adjudicarle un ahorro al tren.** La comparación de trabajo del 939 fija las respuestas y la cámara por separado.

- En las diez sesiones quedó una subida de JS de 0,53 a 0,70 MiB/h. La pendiente de oyentes y temporizadores fue cero. Hay que separar las reservas de la agenda, las visitas y la medición misma antes de extrapolar la subida a otra noche.
- La mediana de la pendiente de bytes de textura fue cero en los diez casos. Los búferes, las formas y el número de texturas suben en algunos tramos del Reino y la Tortuga. Las reservas pueden cambiar en saltos, incluso con mediana cero. La última parte incluye el amanecer.
- Las columnas de WebGL expresan capacidad lógica. No incluyen todo el trabajo del sistema, ni indican cuántos bytes de memoria física acaba de liberar el controlador.

Para repetir se necesitan las dos aplicaciones ya compiladas y sus dependencias. `ANTES` apunta a la referencia y `TREN` a esa misma referencia con B6. El [lector de guardias](896/sondas/compara-guardia.mjs) coteja todos los minutos, las 25 muestras y el recuento de reservas, incluidas las que perdieron la referencia de JavaScript. El [resumen](896/sondas/resume.mjs) da los valores y pendientes.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for mapa in valle reino remiendo tortuga islas; do
  for caso in A B; do
    raiz=$ANTES
    if [ "$caso" = B ]; then raiz=$TREN; fi
    VILLA_896="$raiz" PASO=2000 MINUTOS=720 \
      node "$p/guardia.mjs" "$mapa" > "$tmp/$mapa-$caso" || exit 1
  done
  node "$p/compara-guardia.mjs" "$tmp/$mapa-A" "$tmp/$mapa-B" || exit 1
  node "$p/resume.mjs" "$tmp/$mapa-A" "$tmp/$mapa-B" || exit 1
done
```

En recorridos auxiliares simultáneos el servidor de datos ficticios llegó tarde a un arranque. Se repitió el inventario ordinario con el plazo original. En las pasadas auxiliares de identidad y destino del recurso, las del rótulo y las del muestreo de JS, la espera **antes de abrir la página** usó hasta cien intentos de 800 ms frente a los cien de 140 ms de `segunda_base.mjs`. Se hizo en el lanzador local y se mantuvieron las mismas comprobaciones. Ni la aplicación ni las pruebas del repositorio dependen de ese ajuste. No se midió rapidez de arranque con esas pasadas.


### Reino al cerrar el teleférico

Se investigó la subida nocturna fuera de las diez sesiones anteriores. El [inventario](896/sondas/propiedad.mjs) se instala después de abrir la tele. Identifica formas y texturas cuando reciben un oyente de `dispose` y las sigue por referencias débiles. El corte compara lo que queda con los objetos del árbol completo, incluidos los escondidos, las geometrías alternativas de detalle, los materiales, sus uniformes y las texturas de huesos. Una entrada no equivale necesariamente a una reserva de la tarjeta. Puede haber oyentes de otras partes del motor y recursos que ya estaban al abrir. Una forma fuera del árbol puede seguir guardada para el siguiente viaje.

Tres sesiones adicionales de 24 horas, de 17:30 a 17:30. Las columnas con pares indican formas / texturas.

| Sesión | Altas | Bajas explícitas | En la escena al final | Fuera al final | Sin objeto antes de la baja |
|---|---:|---:|---:|---:|---:|
| Referencia | 5 416 / 2 097 | 4 857 / 2 016 | 549 / 81 | 10 / 0 | 0 / 0 |
| B6 | 5 329 / 2 046 | 4 775 / 1 965 | 543 / 81 | 11 / 0 | 0 / 0 |
| Referencia con [seguimiento de identidades](896/sondas/rastro.mjs) | 5 975 / 2 300 | 5 415 / 2 219 | 550 / 81 | 10 / 0 | 0 / 0 |

En los tres casos quedaron nueve formas fuera a las 22:30. A las 06:00 quedaban cero. A las 06:30 eran 26, 27 y 26 respectivamente. En la sesión con seguimiento las primeras nueve **volvieron a la escena con su identidad original**. Hubo 41 retornos de 26 identidades diferentes a lo largo del día. Una misma forma puede retirarse y regresar varias veces.

Las nueve pertenecen a las dos cabinas con puerta del último viaje. Se observó su recorrido por los hijos 2 y 3 de un grupo con `focos` y `mueve`. `teleferico.js:195–212` coloca allí las cabinas. `ultimo-viaje.js:171,192–197` crea y conserva las piezas huecas y `427–433,474–484` las monta o retira en cada paso. Son siete formas completas y dos variantes de detalle. Contarlas como nueve objetos abandonados daría un diagnóstico equivocado.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for caso in A B R; do
  raiz=$ANTES
  if [ "$caso" = B ]; then raiz=$TREN; fi
  rastro=0
  if [ "$caso" = R ]; then rastro=1; fi
  VILLA_896="$raiz" PROPIEDAD_896=1 RASTRO_896="$rastro" PASO=2000 MINUTOS=1440 \
    node "$p/guardia.mjs" reino > "$tmp/$caso" || exit 1
done
node "$p/lee-propiedad.mjs" "$tmp/A" "$tmp/B" "$tmp/R"
MINUTOS=1440 node "$p/lee-rastro.mjs" "$tmp/R"
```

### Las dos mañanas del mismo Reino

Se repitió el seguimiento en una sola sesión de 38 horas simuladas. Se obtuvieron 77 cortes de media hora, con dos medianoches y dos amaneceres. El [lector de identidades](896/sondas/lee-rastro.mjs) coteja las retiradas y los regresos con el conjunto de piezas de cada corte. La hora de la tabla es la del primer corte en que se detectó cada situación.

| Observación de la referencia | Formas fuera | De ellas, fuera al menos una hora | Texturas fuera |
|---|---:|---:|---:|
| Primera noche, 22:30 | 9 | 0 | 0 |
| Primera mañana, 06:00 | 0 | 0 | 0 |
| Primera mañana, 06:30 | 26 | 0 | 0 |
| Segundo día, 17:30 | 10 | 10 | 0 |
| Segunda noche, 22:00 | 0 | 0 | 0 |
| Segunda noche, 22:30 | 11 | 0 | 0 |
| Segunda mañana, 06:00 | 0 | 0 | 0 |
| Segunda mañana, 06:30 | 11 | 0 | 1 |
| Segunda mañana, 07:30 | 11 | 11 | 0 |

Se observaron 46 retornos de 27 identidades. Las nueve de la primera noche volvieron a las 06:00, salieron a las 06:30, volvieron a las 22:00, salieron a las 22:30 y se reconocieron otra vez a las 06:00. Las dos identidades adicionales de la segunda noche apuntaban mediante `userData.entera` a otras dos formas de las mismas cabinas. Cada una conserva 425 posiciones y tiene arreglos de 18 796 bytes frente a 23 020 en su versión completa. Las once piezas observadas fuera al terminar ya habían vuelto al menos una vez. Las cuatro observaciones de una textura fuera fueron aisladas, en cada corte siguiente el recuento volvió a cero. No hubo ninguna desaparición de objetos de este inventario sin una baja explícita. No hay razón para destruir las puertas cuando termina el viaje.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
VILLA_896="$ANTES" PROPIEDAD_896=1 RASTRO_896=1 PASO=2000 MINUTOS=2280 \
  node "$p/guardia.mjs" reino > "$tmp/dos" &&
  MINUTOS=2280 node "$p/lee-rastro.mjs" "$tmp/dos"
```

### Búferes que pierden la referencia sin recibir una baja

En una serie independiente con la referencia de `019ad21a` se siguieron seis horas en cada mapa. Se observaron los objetos que dejó de poder recuperar JavaScript sin que se hubiera registrado la llamada de WebGL para destruirlos. El [observador](896/sondas/destino-gl.mjs) enlaza la carga del arreglo con el atributo en el dibujo. Distingue matriz, color, posición y otros atributos. El [lector](896/sondas/lee-destino.mjs) coteja cada baja implícita con el balance de WebGL. Se repitió Islas con la identificación de matriz y color habilitada. Se conserva esa última pasada para la tabla.

| Mapa | Búferes | Bytes lógicos sumados | Instancias de luz por retirada | Objetos de sombreado sin uso |
|---|---:|---:|---:|---:|
| Valle | 0 | 0 | — | 10 |
| Reino | 8 | 166 288 | 547 | 8 |
| Remiendo | 12 | 68 560 | 225 | 10 |
| Tortuga | 8 | 91 200 | 300 | 28 |
| Islas | 16 | 109 440 | 268 y 92 | 12 |

Qué significa la cuenta de las cinco sesiones.

- De 44 búferes, 40 son atributos de luces. Se retiraron en los intervalos que terminan a los 60, 180, 240 y 300 minutos. Cada ejemplar necesita 64 bytes para su matriz y 12 para su color. Las referencias a los atributos y a sus geometrías ya no estaban vivas al detectarlos.
- Otros cuatro en Remiendo corresponden a dos pares de normal y coordenadas de textura de planos de cuatro vértices. Suman 160 bytes. No se los carga al alumbrado.
- Los 68 objetos de sombreado estaban asociados a programas nunca seleccionados mediante `useProgram` y que ya habían recibido `deleteProgram`. En Three r188, `WebGLProgram.js:817,904–905` retira los dos objetos en el primer uso. El cierre de `965–969` elimina el programa. El recuento no indica que queden 68 programas vivos.
- **435 488 bytes** es la suma de las capacidades de los búferes cuya referencia se perdió durante las cinco sesiones. No es una medida de una fuga ni del consumo simultáneo. El navegador puede recuperarlos. El objetivo del control siguiente es que el motor solicite la liberación explícita en el momento de retirar las luces.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for mapa in valle reino remiendo tortuga islas; do
  VILLA_896="$ANTES" PASO=2000 MINUTOS=360 DESTINO_GL_896=1 \
    node "$p/guardia.mjs" "$mapa" > "$tmp/$mapa" || exit 1
done
node "$p/lee-destino.mjs" "$tmp"/*
```


### Qué se libera al quitar las luces de una fiesta

`navidad.js:20–39` crea un disco exclusivo y un `InstancedMesh` para dibujar toda una tira de luces. Posición y color de los ejemplares van en los atributos `instanceMatrix` e `instanceColor` de la malla. Los cierres de fiesta de `reino/engalana.js:19`, `remiendo/engalana.js:72`, `tortuga/engalana.js:27` e `islas/fiestas-islas.js:261` liberan la geometría y el material. En Three r188, `WebGLObjects.js:24–36,70–80` libera los atributos de los ejemplares al recibir el evento de la propia malla. Son rutas distintas. `WebGLAttributes.js:163–171` es donde acaba la baja del búfer.

Primero se probó dejando que la tele decidiera a qué hora retirar los adornos. En Islas la primera baja ocurrió en el minuto 46 de una ejecución y en el 45 de otra. En Reino la segunda varió del 165 al 166. El comparador exige la misma secuencia. Se descartaron esos recorridos para la comparación emparejada.

Se repitió con el [observador de luces](896/sondas/luces.mjs) y el mismo calendario en una página nueva por condición. El método normal del motor `ponDia` pide retirar la gala a los minutos 4, 10 y 16 y volverla a poner a los 6, 12 y 18. Se conservan el alumbrado original y la misma forma de dibujarlo. El único cambio de B en la página de prueba consiste en liberar el `InstancedMesh` dueño del disco cuando se retira su geometría. Se rechaza un disco compartido por dos mallas, un atributo compartido o una baja doble.

| Tres retiradas por condición | Búferes que pierden la referencia sin baja, A / B / retirada | Bajas explícitas en B | Bytes lógicos de esos búferes |
|---|---:|---:|---:|
| Reino | 6 / 0 / 6 | 6 | 124 716 |
| Remiendo | 6 / 0 / 6 | 6 | 51 300 |
| Tortuga | 6 / 0 / 6 | 6 | 68 400 |
| Islas | 12 / 0 / 12 | 12 | 82 080 |

En los doce montajes se cotejaron las cantidades y los minutos de entrada y salida. La intervención pidió la baja de los **30 búferes** junto con su disco. Al retirarla reaparecieron las 30 bajas implícitas. Los 326 496 bytes de las doce retiradas de B ya acababan perdiendo su referencia en el original. La prueba permite adelantar la petición de liberación, no demostrar una reducción de ese tamaño en la memoria residente. No se midió una ganancia de tiempo ni se usó esta intervención para hacer una comparación de imagen. Queda como recomendación de mantenimiento de baja prioridad. Si se lleva al producto conviene actuar al quitar el grupo definitivo y comprobar que la malla sea exclusiva. No se propone liberar un atributo todavía compartido ni modificar cómo se ven las lámparas.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for mapa in reino remiendo tortuga islas; do
  for tipo in A B V; do
    modo=A
    if [ "$tipo" = B ]; then modo=B; fi
    VILLA_896="$ANTES" DESTINO_GL_896=1 LUCES_896="$modo" LUCES_FIJAS_896=1 \
      MINUTOS=30 PASO=2000 node "$p/guardia.mjs" "$mapa" > "$tmp/$mapa-$tipo" || exit 1
  done
  MINUTOS=30 node "$p/compara-luces.mjs" "$tmp/$mapa-A" "$tmp/$mapa-B" "$tmp/$mapa-V" || exit 1
done
```

Para observar el horario elegido por la tele se omite `LUCES_FIJAS_896` y se usan 180 minutos en ambos comandos. Si el horario difiere, la [comprobación](896/sondas/compara-luces.mjs) rechaza la pareja.


### Los otros cuatro búferes de Remiendo

Se repitió el rastreo con el tamaño y el color del objeto en el registro. El plano tenía 0,0075 × 6, material básico transparente, color `#1f9a72` y orden 79. En `letras-cielo.js:140–154` cuelga de él un letrero. Los dos hilos tienen una sola geometría y un solo material. `remiendo/aire-viva.js:3` pide ese acabado y `tele-ideas.js:225` llama al cierre. `letras-cielo.js:185` quita la textura, la hoja y los puntos, pero deja las dos sujeciones sin baja.

Se aisló el rótulo en un lienzo real de WebGL 2 con el mismo motor durante ocho entradas y salidas. Se dibujó la escena vacía después de cada cierre. Para el ensayo se liberó una vez la geometría y el material que comparten las dos cuerdas. Se repitió con el original y con el cambio retirado.

| Resultado al octavo cierre | Original | Liberar una vez | Retirada |
|---|---:|---:|---:|
| Geometrías de más en el contador de Three | 8 | 0 | 8 |
| Programas de más en el motor | 1 | 0 | 1 |
| Búferes sin baja explícita | 32 | 0 | 32 |
| Objetos de matriz de vértices sin baja explícita | 8 | 0 | 8 |

El programa se comparte desde la primera aparición. Se acumula una geometría por cierre. Los cuatro búferes de la sesión larga de arriba son solo aquellos cuya referencia débil se perdió **durante esa sesión**. En la prueba aislada se cuentan todas las creaciones menos todas las bajas de WebGL. Son contadores distintos. Los cuatro mapas sin tela terminaron cada vuelta en su estado inicial.

Las dos revisiones `019ad21a` y `541b44cc` dieron el mismo resultado. En cada una se compararon 80 pares de la misma pose al reabrir, entre los cinco mapas y los dos tamaños. No cambió ningún píxel. Al esconder solo las cuerdas para comprobar que eran visibles cambiaron 771 píxeles en horizontal y 808 en vertical. El [experimento C5 del 937](https://github.com/Daf3r/dca-bitcoin/blob/codex/valle-preparado/docs/campamentos/937-lo-que-aparece-en-la-plaza.md) incluye la reproducción, la prueba que falla antes del arreglo y el parche aislado. Es un defecto de cierre. Las cifras no miden el consumo físico ni una ganancia de cuadros por segundo.

### El rótulo en la propia tele

Se confirmó con el flujo normal de la app en Remiendo, sin llamar al letrero desde la prueba. Se verificaron 4 741 archivos por copia. Solo variaron los cinco paquetes diferidos de `tele-viva` obtenidos con `node compilar.mjs --app` en la copia con C5. Los originales corresponden a `019ad21a`. Se usó el libro ficticio en tres sesiones de 150 minutos simulados del 12 de diciembre, de 17:30 a 20:00, paso de dos segundos. Como en las otras guardias, se preparan los envíos de WebGL y se completa el dibujo en cada corte de media hora.

[El observador de las cuerdas](896/sondas/cuerdas.mjs) identifica el plano al dibujarlo, comprueba que haya dos mallas con la misma forma y material, escucha la retirada del grupo y los cierres de sus recursos y asocia los cuatro arreglos con sus propios búferes. No retiene las mallas. Se observó una aparición en la vista `envivo` por sesión y una duración de 184 segundos hasta retirar el grupo.

| Programa de Remiendo | Primer dibujo detectado | Retirada del grupo | Bajas de forma / material | Bajas explícitas de sus cuatro búferes |
|---|---|---|---:|---:|
| Original | 18:58:38 | 19:01:42 | 0 / 0 | 0 |
| C5 | 18:59:02 | 19:02:06 | 1 / 1 | 4 |
| Original de nuevo | 18:58:38 | 19:01:42 | 0 / 0 | 0 |

En la copia con C5 **las seis bajas llegaron en el mismo paso que la retirada del grupo**. El índice, las posiciones, las normales y las coordenadas de textura suman 12 + 48 + 48 + 32 bytes por aparición. En los dos controles se perdió la referencia a los dos últimos búferes sin haber pedido su baja, detectada en el corte de las 19:30. Son los mismos dos atributos encontrados al investigar las luces. La diferencia de 24 segundos en el inicio de la emisión impide interpretar como efecto del parche la diferencia de cuadros o memoria global entre sesiones. El contraste es del mismo objeto entre su entrada y su retirada en cada sesión. La imagen se comprobó por separado con el reloj fijo.

`ANTES` y `HILOS` son copias compiladas de la misma referencia. Solo la segunda lleva el [parche del rótulo](https://github.com/Daf3r/dca-bitcoin/blob/codex/valle-preparado/docs/campamentos/937/sondas/hilos.patch). El [comparador de la tele](896/sondas/compara-cuerdas.mjs) comprueba las bajas y el tiempo de vida. Rechazó también los tres controles negativos obtenidos cambiando de sitio las versiones o quitando la intervención.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for caso in A B V; do
  raiz=$ANTES
  if [ "$caso" = B ]; then raiz=$HILOS; fi
  VILLA_896="$raiz" PASO=2000 MINUTOS=150 DESTINO_GL_896=1 HILOS_896=1 \
    node "$p/guardia.mjs" remiendo > "$tmp/$caso" || exit 1
done
node "$p/compara-cuerdas.mjs" "$tmp/A" "$tmp/B" "$tmp/V"
```

## Qué queda de los recorridos de la familia en el JS

A las diez sesiones de la referencia del 305 se añadieron perfiles independientes. En el Valle y en Tortuga se muestrearon las asignaciones del hilo de la página durante doce horas simuladas de tele. Se empezó después de abrir el mapa con el reloj de la prueba. Cada media hora se pidió dos veces la recolección de basura y se leyó el tamaño del montón de V8. A cada hora se extrajo también una muestra de las reservas nuevas que seguían vivas.

[El observador](896/sondas/reservas-js.mjs) usa `HeapProfiler.startSampling` de Chromium, intervalo medio de 32 768 bytes, sin incluir lo ya recuperado. El [lector](896/sondas/lee-reservas.mjs) agrupa por la primera ubicación local, comprueba los totales y compara las horas 3 y 12. Se guardan los nombres de los archivos JS, línea y columna, sin URL, argumentos ni contenido de los objetos. En el [control local](896/sondas/prueba-reservas.mjs) se añadió un arreglo temporal de 165 000 objetos. La señal asignada a ese archivo pasó de cero a 3 938 008 bytes y volvió a cero al soltar el arreglo. La cifra exacta cambia con el muestreo.

| Hora desde la apertura | Valle, JS en MiB | Valle, estimación de reservas nuevas vivas en MiB | Tortuga, JS en MiB | Tortuga, estimación en MiB |
|---|---:|---:|---:|---:|
| 0 | 46,91 | 0,06 | 48,64 | 0,06 |
| 3 | 57,29 | 6,53 | 67,70 | 11,50 |
| 6 | 60,12 | 8,32 | 71,96 | 15,83 |
| 7 | 62,06 | 11,42 | 73,85 | 18,63 |
| 10 | 62,48 | 11,33 | 74,94 | 19,13 |
| 12 | 63,46 | 11,92 | 77,02 | 20,37 |

El muestreo termina con 360 y 617 observaciones respectivamente. No se pueden sumar las dos columnas de cada mapa. La estimación corresponde a una parte del JS, varía con el azar y no describe el hilo auxiliar, los arreglos externos ni WebGL. Las horas 6 y 7 abarcan el paso de las 23:30 a las 00:30. En ambos tramos aparecen recorridos de una nueva fecha.

| Origen en `019ad21a` | Ubicación en el paquete del Valle | Ubicación en el paquete de Tortuga | Aumento estimado de la hora 3 a la 12 en bytes, Valle / Tortuga |
|---|---|---|---:|
| `camina.js:205–209`, suavizar el paseo y calcular sus distancias | `valle-3d.js`, línea 68, columnas 1 024 156 y 1 024 200 | `valle-3d-tortuga.js`, línea 68, columnas 1 247 584 y 1 247 628 | 1 744 224 / 2 955 212 |
| `juntos-plan.js:34–36`, posiciones de los hermanos a lo largo de la ruta | `valle-3d-los-juegos.js`, línea 1, columna 36 886 | `valle-3d-los-juegos-tortuga.js`, línea 1, columna 40 106 | 557 584 / 360 752 |

Estos puntos identifican dónde se construyeron los datos. La pila de llamadas de una asignación no permite saber qué referencia los mantiene vivos. Por eso se hizo un segundo control sobre el almacén de planes, al acabar el recorrido, sin cambiar la imagen ni el reloj.


### Retirada de planes en el último cuadro

Se repitieron ambos recorridos con el observador de la agenda. Se pidieron dos recogidas de basura sin tocar el límite de seis y otras dos tras dejar la última entrada del almacén. En esa retirada de diagnóstico el [control](896/sondas/cierra-agenda.mjs) exige que no avancen el reloj ni el número de cuadros, que no se cree un plan adicional y que coincidan las geometrías, texturas, programas y bytes de WebGL.

| Lectura al final de la sesión | Valle | Tortuga |
|---|---:|---:|
| Planes creados durante el seguimiento | 20 | 21 |
| Entradas antes / después | 6 / 1 | 6 / 1 |
| Planes vivos antes / después | 6 / 2 | 6 / 1 |
| JS a las doce horas, MiB | 63,58 | 75,97 |
| Control sin retirar entradas, MiB | 63,58 | 75,98 |
| Tras dejar una entrada, MiB | 62,15 | 75,81 |
| Diferencia sin redondear, bytes | 1 505 108 | 170 472 |
| Reservas muestreadas antes / después, MiB | 12,33 / 10,58 | 21,42 / 21,36 |

Al conservar solo la última entrada, **el JS bajó 1,44 MiB en el Valle y 0,16 en Tortuga**, calculado antes de redondear. En el Valle las dos ubicaciones de `paseo` aportan juntas 1 299 008 bytes de las reservas muestreadas que desaparecen. En Tortuga no se detectó una reducción de ese tipo en `paseo`. Puede haber trayectorias alcanzables desde otros objetos. El observador solo tiene referencias débiles a los planes. Una entrada del almacén y dos planes vivos son compatibles si otra parte del motor usa el segundo.

En ambos casos el almacén ya tenía seis entradas al cumplirse dos horas. Los datos impiden atribuirle por sí solo el aumento de memoria de toda la noche y tampoco prueban una fuga en `paseo`. El contraste de las ocho medianoches produjo un valor mayor en otro recorrido. No se puede multiplicar ese resultado por noches de uso. **Se conserva la agenda de seis entradas.** Reducirla durante el uso podría obligar a rehacer recorridos justo cuando cambia una escena.

```sh
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
node "$p/prueba-reservas.mjs" || exit 1
for mapa in valle tortuga; do
  for agenda in 0 1; do
    VILLA_896="$ANTES" MUESTRA_JS_896=1 AGENDA_JS_896="$agenda" PASO=2000 MINUTOS=720 \
      node "$p/guardia.mjs" "$mapa" > "$tmp/$mapa-$agenda" || exit 1
  done
  node "$p/lee-reservas.mjs" "$tmp/$mapa-0" "$tmp/$mapa-1" || exit 1
done
```

Las cifras anteriores corresponden a sesiones independientes dentro de Chromium 161.0.8219.4 con el mismo libro de prueba. El reloj simulado, WebGL por software, las recolecciones forzadas y la instrumentación alteran el tiempo. No se usaron para estimar los cuadros por segundo, la temperatura o la memoria del iPhone.
