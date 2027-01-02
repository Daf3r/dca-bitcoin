# 937 · Lo que aparece en la plaza

Ensayo para la parte C. Complementa la [primera lluvia](936-llegar-a-tiempo-con-la-lluvia.md). Usa la referencia `3465d8c8` y se ejecuta en páginas desechables. La app conserva cómo y cuándo monta las escenas.

## Pregunta y recorrido

¿Cuánto se pide a WebGL durante la primera visita del venado, la nieve, la Navidad y los cohetes? Una preparación útil debe adelantar las mismas órdenes. Si aumentan los programas, las reservas o lo dibujado hay que justificar cada diferencia. La escena no debe aparecer un cuadro antes.

[Durante](937/sondas/durante.mjs) construye en memoria una copia instrumentada de `montar.js`. El [censo](937/sondas/censo.mjs) usa una ventana de 960 × 475, libro ficticio, reloj de cine y el ayudante real de detalle. Se deja llegar la portada y se avanza 65 segundos de reloj simulado. Luego se usa `ponDia` y se avanza en pasos de 50 ms. Se registran 12 pasos de control seco, 60 de visita, 170 de nieve, 48 de fiesta, 62 de cohetes y 170 de salida. Las fechas se cambian juntas para buscar el trabajo que aparece de golpe. No reproduce la probabilidad de que esas actividades coincidan en una sesión.

| Orden | Intervención | Qué se comprueba |
|---|---|---|
| A | Montaje al llegar la Navidad, como en `valle3d/fuente/montar.js:611–619`. | Establecer los enlaces y las subidas durante la escena. |
| B | Crear el mismo grupo de adornos sin añadirlo a la escena. Compilarlo con las luces actuales, primero en el lienzo y luego con la cámara y el destino del lago para las piezas que comparten sus capas. | Comprobar qué enlaces se pueden adelantar y qué subidas siguen pendientes. |
| C | Hacer B y presentar las geometrías únicas en una escena aparte con la lista de materiales vacía. Se desactiva el borrado y se restablecen el destino y la solicitud de sombra. | Exigir cero envíos de piezas durante la reserva y la misma cantidad de cuadros de la app. La llamada interna a `render` tiene un coste aunque no haya envíos. |
| A | Abrir un contexto nuevo y volver al montaje habitual. | Recuperar las peticiones originales por pasada y las mismas cifras de la primera A. |

Se comprueba que el grupo esté separado durante la reserva y sea exactamente el que se incorpora en la fecha prevista. Se registran los envíos del venado, la fiesta y los cohetes. Para la nieve se comprueba también el estado del grupo. `montar.js:1865–1866` respeta el indicador `COPOS` de cada mundo. Una helada con el suelo nevado no exige copos en pantalla.

## Cómo se repite

Con las dependencias de `tests` y `valle3d` y el Chromium del proyecto, ejecutar desde la raíz. La prueba de intervención usa una vuelta en cada contexto. Para detectar qué se repite por segunda vez en un mismo mundo se puede usar `CASOS=A VUELTAS=2` en otra ejecución.

```bash
P=docs/campamentos/937/sondas
for mapa in valle reino remiendo tortuga
do
  CASOS=ABCA VUELTAS=1 node "$P/durante.mjs" "$mapa" > "/tmp/937-$mapa.jsonl" || exit 1
  node "$P/compara.mjs" "/tmp/937-$mapa.jsonl" || exit 1
done
```

[La comparación](937/sondas/compara.mjs) verifica los cuatro finales, los protagonistas, los niveles, los tramos, las llamadas y los triángulos por destino. También comprueba que la primera A y la retirada coincidan en enlaces y peticiones por pasada. El momento de la preparación se contabiliza por separado.

Se cuentan llamadas a `linkProgram` y bytes solicitados por `bufferData`. Quedan fuera las transferencias internas del controlador y los tiempos de ejecución de una tarjeta dedicada. La captura de órdenes usa WebGL 2 por software y omite el pintado físico durante los avances. Los colores se tendrían que comparar en un ensayo de imagen de cualquier cambio que aspire a incorporarse.

## Primer resultado en el Valle

En la primera A se pidieron cuatro enlaces al encender la fiesta y tres al encender los cohetes, dos de estos en el lienzo y uno en el reflejo. B y C adelantaron los siete. Al retirar la preparación volvieron los cuatro y los tres. Durante la visita y la nieve no se solicitó ningún enlace nuevo. Sí se solicitaron formas.

| Tramo | Bytes en A | Bytes en B | Bytes en C | Pico en un paso de A | Pico en un paso de C |
|---|---:|---:|---:|---:|---:|
| Reserva | 0 | 0 | 2 793 372 | 0 | 2 793 372 |
| Visita | 1 476 792 | 1 476 792 | 1 476 792 | 671 828 | 671 828 |
| Nieve | 3 393 380 | 3 393 380 | 3 393 380 | 1 721 912 | 1 721 912 |
| Fiesta | 9 935 656 | 9 935 656 | 7 369 576 | 7 216 938 | 4 650 858 |
| Cohetes | 3 455 514 | 3 455 514 | 3 228 222 | 1 411 452 | 1 184 160 |
| Salida | 1 547 742 | 1 547 742 | 1 547 742 | 1 230 860 | 1 230 860 |

Las cuatro series sumaron cada una 19 809 084 bytes, 86 595 llamadas de dibujo y 1 209 917 564 triángulos a lo largo del recorrido. C trasladó 2 793 372 bytes a la preparación y redujo el pico de la fiesta un 35,6 %. Antes de la visita retenía once geometrías más. Tras salir de la fiesta las cuentas de formas y texturas volvieron a coincidir con A. El ensayo no demuestra que sea gratis preparar la fiesta muchos días antes.

**Decisión provisional.** Conviene explorar la preparación cuando el evento sea inminente, con la fecha y el mapa ya decididos. Al cancelar una visita, cambiar de mapa o perder el contexto hay que liberar lo que no llegó a usarse. El experimento utiliza `compile` para identificar variantes. Una integración tiene que repartir el trabajo y medir la reserva misma, incluida cualquier pausa antes del evento. La política de la pantalla y la duración de la escena no cambian.

## Cinco mapas tras el PR 305

Referencia `019ad21a`, Three r188 y Chromium 161.0.8219.4 con WebGL por software. Esta vuelta dura 522 pasos de reloj por intervención. La primera columna mide las peticiones a `linkProgram` dentro de las pasadas de dibujo. Los bytes corresponden a `bufferData`. El pico abarca un paso de la parte activa, sin contar la reserva. En cada fila el total, **incluida** la reserva, fue igual en A, B, C y al retirar la preparación.

| Mapa | Enlaces al dibujar A / B / C / A | Bytes movidos por C | Pico A | Pico C | Bytes totales | Llamadas totales |
|---|---:|---:|---:|---:|---:|---:|
| Valle | 7 / 0 / 0 / 7 | 2 793 372 | 7 216 938 | 4 650 858 | 20 013 008 | 86 600 |
| Reino | 5 / 0 / 0 / 5 | 2 800 156 | 7 218 238 | 4 645 374 | 22 314 486 | 88 624 |
| Remiendo | 5 / 0 / 0 / 5 | 2 774 332 | 7 191 322 | 4 644 282 | 20 902 660 | 99 878 |
| Tortuga | 7 / 0 / 0 / 7 | 3 808 132 | 8 559 242 | 4 978 402 | 21 690 508 | 87 344 |
| Islas | 8 / 1 / 1 / 8 | 2 524 960 | 6 817 786 | 4 520 118 | 20 009 970 | 90 774 |

B anticipó siete enlaces por mapa. Una parte ya se pedía fuera del dibujo en Reino y Remiendo. C añadió once geometrías a la espera previa sin subir entonces ninguna textura. En la salida las geometrías y texturas en uso coincidían con las de A. En estas series no aumentaron el número de enlaces, el volumen de subidas ni los triángulos totales. Esto mueve el trabajo de una fecha a otra. Aún hay que averiguar cuánto cuesta el propio paso de preparación en una PC física y qué ocurre si se cancela la fecha.

### Control del momento de aparición

Las primeras series de Reino, Remiendo y Tortuga **fallaron** la comparación estricta. En el tramo de fiesta aparecieron cinco llamadas de diferencia en Reino y tres en los otros dos. Hasta las dos A de Tortuga diferían. Al observar la entrega de los adornos con `DETALLE_937=1` y entregar una respuesta del ayudante por paso con `COLA_937=1` se pudieron cerrar los cuatro recorridos de Reino y Remiendo. El ayudante sigue construyendo el detalle real.

En Tortuga, aun controlando el ayudante, la promesa del compilador se resolvió a 50 ms en la primera A y a 0 en la última. Hubo 330 y 333 envíos de los adornos en la pasada principal de fiesta. En una serie independiente sin ofrecer `KHR_parallel_shader_compile` a Three se recuperaron los mismos actores, cargas y pasadas en los cuatro casos de los tres mapas. Esta prueba explica por qué un cambio en la cola puede contaminar la comparación. La ruta sin KHR de Tortuga dio 87 381 llamadas y los mismos picos de subidas que en la tabla. No se propone retirar la extensión de la app.

Repetí la misma secuencia en Tortuga con la extensión activa. Los cuatro montajes resolvieron los adornos a 50 ms, con 330 envíos cada uno. Pasó entonces la comparación de actores y de todas las pasadas. La fila de Tortuga recoge esa serie completa. Para distinguir los dos efectos conviene comparar las A entre sí antes de atribuir una diferencia a la reserva.

### Un grupo que aún pide un programa en las Islas

`islas/engalana.js:43` entrega un grupo entre los hijos inmediatos. La función de `montar.js:2019` solo recorre los elementos de esa lista. En esa entrega se observó un elemento directo sin material y ocho mallas con material debajo. En el primer dibujo quedó un programa Lambert en el lienzo, a los 50 ms de fiesta. Se mantuvo C para el pueblo en las cuatro series y se varió únicamente el tratamiento de la lista local, en memoria.

- Añadir las ocho mallas al trabajo que espera el grupo **retrasó la entrada** en un paso de 50 ms. Hubo 322 envíos de los adornos en lugar de 329. Se descartó.
- Iniciar las ocho compilaciones con `compile` por separado y devolver la misma promesa original conservó el momento de entrada. [La comprobación local](937/sondas/compara-gala.mjs) dio 1 / 0 / 0 / 1 enlaces al dibujar y 7 / 8 / 8 / 7 previos. Hubo 106 programas al terminar cada vez. No cambiaron las subidas por tramo, los actores ni los envíos. Los ocho materiales comparten programas. Esta llamada síncrona puede costar tiempo incluso cuando desaparece la petición tardía. Falta medirla.

### Pasadas de altura de la cámara

En `tapado.js:75–99,190,220` cada plano de altura crea su material y lo libera al terminar la lectura. [La sonda](937/sondas/techo.mjs) intercepta el código de la copia en memoria y ensaya conservar un material para la plaza y otro para el camino. La textura de suelo se actualiza en cada uso y se desconecta antes de liberarla. Cada lectura conserva un destino independiente.

[El recorrido](937/sondas/alturas.mjs) detiene el paisaje, solicita dos planos de plaza, dos de camino y los dos a la vez. Repite en el mismo contexto con A, B, retirada y B. Se comprueban las cuatro partes de cada plano y los cuatro canales de cada punto de 576 × 576. La prueba lee el resultado de alturas que consume la cámara. La decisión de cámara en un viaje real también depende del momento en que se termina cada lectura.

| Control por mapa | A | B | Retirada | B hasta cerrar |
|---|---:|---:|---:|---:|
| Planos leídos | 6 | 6 | 6 | 6 |
| Materiales creados | 6 | 2 | 6 | 2 |
| Enlaces pedidos | 18 | 6 | 18 | 6 |
| Programas adicionales mientras se conservan | 0 | 6 | 0 | 6 |

Los cinco mapas dieron los mismos recuentos. Las 120 lecturas incluyeron 30 planos de referencia. El resto coincidió con su referencia, sin un solo punto distinto. En la primera retirada se recuperó el recuento inicial de programas. En el cierre se liberaron los dieciséis materiales de las cuatro tandas de cada mapa y no quedaron lecturas pendientes. El coste de la opción B es retener seis programas durante la sesión. Aún faltan los viajes encadenados, una pérdida de contexto y la medida de los enlaces recurrentes en el dispositivo. Ni el código de la cámara ni el de la tele se modificaron.

### Comparación de imágenes y reproducción

[Las imágenes](937/sondas/vistas.mjs) son lecturas RGBA reales a 960 × 475. Hay seis instantes en cada recorrido, en seco, con el venado, con nieve, durante la fiesta, durante los cohetes y al salir. Se comparó A, C y retirada, con otra C en las Islas que además anticipa el material local. En total fueron 66 pares, **30 096 000 píxeles**, sin diferencias de color, llamadas o triángulos en esos instantes. No se infiere igualdad en los intervalos sin lectura.

```bash
p=docs/campamentos/937/sondas
tmp=$(mktemp -d)
for m in valle reino remiendo tortuga islas; do
  VISTAS_937=1 node "$p/durante.mjs" "$m" > "$tmp/$m-fotos" || exit 1
  node "$p/techo.mjs" "$m" > "$tmp/$m-planos" || exit 1
  node "$p/revisar.mjs" "$tmp/$m-fotos" "$tmp/$m-planos" || exit 1
done
for m in reino remiendo tortuga; do
  for sin in 0 1; do
    VUELTAS=1 COLA_937=1 DETALLE_937=1 SIN_KHR_937=$sin \
      node "$p/durante.mjs" "$m" > "$tmp/$m-$sin" || exit 1
    node "$p/compara.mjs" "$tmp/$m-$sin" || echo "Revisar cuándo entran los adornos en $m, sin KHR = $sin"
  done
done
GALA=ACCA VUELTAS=1 node "$p/durante.mjs" islas > "$tmp/local" &&
  GALA=ACCA node "$p/compara-gala.mjs" "$tmp/local"
```

Para repetir el contraste que retrasó la aparición en las Islas, usar `GALA=ABCA` en las dos últimas llamadas. Si el verificador rechaza una serie hay que conservarla para revisar la diferencia antes de presentar una cifra.


## Al apagar tras una visita a la orilla

Una escena que aparece por primera vez también necesita una salida. En los cinco mapas se pudo dejar vivo un renderizador anterior por visita seguida de apagar y encender el 3D. Se reprodujo en `019ad21a` con el mismo documento, cambiando de vista, saliendo de la tele y apagando el dibujo. La comparación en Tortuga se repitió fuera de la tele y también sin entrar en la orilla. La memoria creció con la entrada en la orilla en ambos modos. En los recorridos de control por la portada, al volver a montar el mapa ya no estaba vivo el anterior.

### Lo que lo mantenía vivo

La investigación siguió referencias desde las raíces de V8 hasta objetos de Three. Se cambió un enlace a la vez en copias independientes. Las rutas se nombran por el código fuente de `019ad21a`. Las capturas de memoria se mantienen fuera del repositorio.

| Paso | Enlace que sobrevive al cierre y efecto | Retirada del enlace en el ensayo |
|---|---|---|
| 1, todos los mapas | `carteles.js:20–29,40,63,103` comparte dos formas y el material de madera `OBRA`. El cartel privado suelta su texto. `orilla.js:412–424` separa el grupo y conserva la madera compartida. El renderizador escucha `dispose` del material y queda alcanzable desde el módulo. En `montar.js:2517,2530` el recorrido final ya no encuentra ese grupo. | Llamar a `sueltaCarteles` una vez al destruir la orilla. Permite que Three retire sus escuchas. La madera sigue compartida mientras se pasea. |
| 2, Tortuga | `tortuga/vida-playa.js:201–205` conserva el grupo `G` con el suelo. El grupo pertenece al pueblo y se puede llegar a la escena por sus padres. | Al cerrar el grupo se sueltan ambos enlaces si todavía son de este montaje. |
| 3, Tortuga | `tortuga/en-la-arena.js:136–139` guarda en la función de la tela el material que usan `hamaca.js:54` y `vela.js:54`. Ese material no entraba en la última liberación de los compartidos de la orilla. | Registrarlo en la tabla de materiales existente, que se vacía en `orilla.js:675`. Conserva el mismo creador, opciones y sombreado. |
| 4, Tortuga | `tortuga/atras-tarde.js:4–26` publica el último grupo y una función de disponibilidad. Con los tres primeros cambios no se acumulaban motores al volver a entrar, pero se podía retener el último mientras el 3D permanecía apagado. La respuesta pendiente de una descarga aún podía montar un grupo retirado. | Al apagar, devolver los dos enlaces a sus valores de reposo. Ignorar la respuesta que llega cuando su grupo ya no es el actual. No se modifica el dibujo del agua. |

La regla para piezas diferidas es que el cierre siga funcionando tanto si la descarga acabó como si aún está en vuelo. [El ensayo de llegada tardía](937/sondas/cierre-tarde.mjs) falló en la referencia al terminar una descarga después de cerrar. En la intervención comprueba la descarga tardía, la sustitución por un mapa nuevo, el cierre repetido y la llegada normal. [El parche aislado para reproducir la intervención](937/sondas/cierre.patch) se aplica solo a una copia de trabajo. No activa un cambio en la aplicación.

```sh
p=docs/campamentos/937/sondas
# Una copia limpia de la referencia por lado, con las dependencias del proyecto.
VILLA_937=../referencia-305 node "$p/cierre-tarde.mjs"  # debe fallar en la referencia
git -C ../cierre-305 apply --check "$PWD/$p/cierre.patch"
git -C ../cierre-305 apply "$PWD/$p/cierre.patch"
VILLA_937=../cierre-305 node "$p/cierre-tarde.mjs"
(cd ../cierre-305/valle3d && node compilar.mjs --app)
(cd ../cierre-305 && node tests/la_malla.mjs)
```

Al compilar con Node 22.24.0 respecto a la referencia, las diferencias del paquete inicial comprimido fueron +14, +59, +65, +85 y +48 bytes en Valle, Reino, Remiendo, Tortuga e Islas. Solo un módulo de descarga posterior cambió, el de la orilla de Tortuga, de 54 543 a 54 546 bytes comprimidos. Se mantuvieron los topes. Los cambios de ciclo de vida no piden descargas al arrancar.


### Tres visitas y un apagado en la Tortuga

La sonda `896/sondas/guardia.mjs`, con `CAMARA_896=orilla APAGA_896=1`, recorre tres veces la orilla. Vuelve a la portada, abandona la tele y apaga el 3D dentro del mismo documento. Se toman referencias débiles a las formas y a los bloques de memoria de los atributos e índices. Cada bloque se cuenta una sola vez, aunque lo compartan dos formas. Los dos lados usaron `019ad21a`, el mismo libro de prueba, la misma hora y el mismo orden de cámara.

| Después de 30 segundos de reloj simulado y tres recolecciones | Referencia | Ensayo de cierre |
|---|---:|---:|
| Formas antes de apagar | 105 | 105 |
| Bloques antes de apagar | 548 | 548 |
| Bytes antes de apagar | 45 317 804 | 45 317 804 |
| Formas que siguen al alcance de JavaScript | 101 | 8 |
| Con más de 40 000 posiciones | 9 | 0 |
| Bloques que siguen al alcance de JavaScript | 532 | 36 |
| Bytes aún alcanzables | 45 264 984 | 3 001 512 |
| Objetos vivos entre motor, escena, renderizador, lienzo, contexto y grupo de la orilla | 5 | 0 |

Son 42 263 472 bytes menos en estos bloques concretos. **La comprobación estricta de cero formas y cero bloques sigue fallando**. Debe distinguirse si las ocho restantes se comparten entre visitas o si cada visita deja otro juego. La ausencia del motor por sí sola no responde a esa pregunta. Tampoco equivale a medir la memoria física del dispositivo.


La instantánea de memoria **después** de contar las supervivientes dio estas rutas. Se identificaron los objetos por referencia débil y se siguieron enlaces fuertes desde las raíces de V8. Las dos rutas terminan en variables de módulo.

| Formas | Posiciones por forma | Dónde se guardan |
|---|---:|---|
| 2 | 3 456 | `carteles.js:20–29`, la obra terminada y la pendiente, claves `true` y `false` |
| 2 + 2 + 2 | 18 379, 13 318 y 10 840 | `osos.js:1118–1123,1165`, tres claves de `moldes` con dos versiones cada una |

El método `dispose()` de Three libera la relación con el renderizador. El objeto de geometría de JavaScript permanece accesible si el módulo lo conserva para otro uso. Aun sin un enlace al renderizador, las posiciones e índices siguen ocupando memoria en V8. El contraste de identidad del 896 compara estos objetos entre visitas sin conservarlos desde la sonda. Se guarda solo la identidad numérica y una referencia débil.


### Un caso que se deja para la integración de las Islas

Incluso con el cierre del 937, al apagar el mapa de las Islas el último puerto sigue dentro de la escena. La ruta fuerte parte de `islas/puerto.js:187,676–678`. El módulo guarda en `LONAS.puerto` la malla «El puerto al viento». Sus padres llevan a la escena y desde allí a un `onBeforeRender` que recuerda al renderizador. `islas/engalana.js:15` toma esa referencia para las fiestas. Montar el mapa siguiente reemplaza el puerto y permite soltar el anterior. El problema aparece durante el tiempo con el 3D apagado.

En la sonda del 896 se repitió la misma visita en tres páginas, en esta copia y con dibujo simulado. **Después de apagar y sin lienzo**, solo en la pasada central se separó esa malla de su padre en memoria. Al medir tras la espera quedaron 192,57 / 56,48 / 194,74 MiB externos de V8 y 4 / 0 / 4 referencias anteriores. Después de encender de nuevo las tres quedaron a cero. Son sesiones independientes, aparte de la prueba de acumulación. Los demás mapas no dependen de este puerto.

Para quien integra las Islas, conviene soltar la referencia a la malla en su cierre si todavía es la de `LONAS.puerto`. Verificar también que la fiesta siguiente recibe su propio puerto y que un cierre retrasado no lo borra. La intervención de laboratorio prueba la ruta. **No se editó la carpeta de las Islas.**


### Comprobación de la reutilización

Con la misma copia compilada se repitieron las nueve vistas de Tortuga tres veces en un solo documento. Se activó `REABRIR_896=3` en vez de `APAGA_896=1`. Tras cada apagado había 8 formas y 36 bloques, los mismos 3 001 512 bytes. La segunda visita recuperó los mismos 8 objetos de geometría y los mismos 36 bloques de la primera. La tercera también. Tras los tres cierres ya no se encontraba ninguno de los seis objetos del mapa. La prueba estricta sigue detectando la reserva de moldes. La de identidad muestra que se reutiliza. Esta comprobación sirve para la ruta y las prendas ensayadas.

En un segundo control se dejó correr el reloj del navegador y se activó la tele manualmente en cada pasada. También se reprodujo la retención anterior con reservas de WebGL 2, tres documentos de prueba independientes y dos apagados en cada uno. Se conservan los comandos de preparación de WebGL y se omite la rasterización física en esta serie.

| Memoria externa de V8 en Tortuga, MiB | Original | Con el cierre | Se retira |
|---|---:|---:|---:|
| Inicio | 103,51 | 104,02 | 103,67 |
| Tras un reinicio | 232,14 | 114,08 | 232,15 |
| Tras dos reinicios | 343,12 | 114,07 | 343,12 |
| Escenas anteriores vivas al final | 2 | 0 | 2 |

Al retirar la intervención volvió el crecimiento. La diferencia final fue 229,05 MiB. No se infiere una cantidad por hora con la misma tele abierta, un ahorro de memoria física de la tarjeta ni una ganancia de velocidad.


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

Los programas de comprobación se guardan en la rama de investigación, en `docs/campamentos/896/sondas`. Desde esa copia, con los dos directorios de la aplicación compilados antes, se ejecuta un control, la intervención y otro control por mapa. Se pueden repetir las dos esperas con reservas reales de WebGL sustituyendo `logico` por `reservas`.

```bash
p=docs/campamentos/896/sondas
tmp=$(mktemp -d)
for mapa in valle reino remiendo tortuga islas; do
  i=0
  for raiz in ../referencia-305 ../cierre-305 ../referencia-305; do
    i=$((i+1))
    VILLA_896="$raiz" TELE_896=1 VISTA_896=orilla DIBUJO=logico VUELTAS=2 \
      node "$p/relevos.mjs" visita "$mapa" > "$tmp/$mapa-$i" || exit 1
  done
  node "$p/compara-visita.mjs" "$tmp/$mapa-1" "$tmp/$mapa-2" "$tmp/$mapa-3" || exit 1
done
```


## Control de la fiesta en la Tortuga

La primera repetición con respuestas del módulo dio una diferencia de 621 píxeles entre dos montajes sin intervención. Solo cambió la imagen de la fiesta. La intervención intermedia coincidió con la primera imagen. No se acepta esa serie como prueba de identidad.

En `tortuga/engalana.js:39–47,59–69` el grupo espera la notificación de que se puede dibujar. Mientras está esperando, su animación de entrada no avanza. En la última referencia de la prueba, la notificación llegó un paso de 50 ms antes. Los tres montajes sumaron 785 dibujos cada uno.

Se repitió **con tres referencias originales**. Se dejó acabar la compilación en las tres y se controló en cuál de los dos primeros pasos se daba el aviso. La prueba de causa usa la ruta de Three sin `KHR_parallel_shader_compile` para poder adelantar la notificación de forma reproducible sin decirle al motor que terminó una compilación que sigue pendiente. La referencia de imagen es la primera de cada serie. El reloj de la prueba avanza 16 ms por pulso durante la apertura y 50 ms por pulso durante la fiesta.

| Serie | Dibujos por montaje | Aviso local en ms | Diferencias contra la primera fiesta | Mayor diferencia de canal | Primera coordenada distinta |
|---|---:|---|---|---:|---|
| Observación inicial, con compilación paralela | 785 | 100 / 100 / 50 | 0 / 621 | 144 | 615, 305 |
| Tres referencias, reloj del arranque corto | 784 | 100 / 50 / 100 | 625 / 0 | 140 | 615, 305 |
| Tres referencias, con el pulso de arranque que faltaba | 785 | 100 / 50 / 100 | 621 / 0 | 144 | 615, 305 |
| Referencia, preparación y retirada con tiempos iguales | 784 | 50 / 50 / 50 | 0 / 0 | 0 | Ninguna |

Se recuperaron el número, el máximo y la primera coordenada de la diferencia. Esas tres cifras no identifican por sí solas las 621 coordenadas. Las otras cinco imágenes de cada montaje coincidieron. Cuando la entrada fue la misma, los doce pares de la Tortuga tuvieron cero diferencias. El experimento permite distinguir el instante de entrada de una alteración de los adornos. No autoriza a adelantar ni a retrasar la animación del producto.

```sh
p=docs/campamentos/937/sondas
for pulso in 0 1; do
  VISTAS_937=1 SIN_KHR_937=1 DEMORA_937=1 PULSO_937="$pulso" \
    node "$p/durante.mjs" tortuga || exit 1
done
VISTAS_937=1 SIN_KHR_937=1 node "$p/durante.mjs" tortuga
```

La modalidad `DEMORA_937` exige una discrepancia limitada a la fiesta de la segunda referencia y que la tercera se recupere. El modo normal sigue exigiendo cero píxeles de diferencia en todas las imágenes.

### El mismo control en Remiendo

En `remiendo/engalana.js:80,101`, cada grupo espera para empezar a entrar. Al revisar los cinco mapas se vio también en Remiendo una diferencia en la fiesta. El aviso llegó a los 100, 50 y 100 ms, respectivamente, en la referencia, la preparación y la retirada. Solo la segunda imagen cambió. En los tres recorridos se hicieron 785 dibujos.

Al repetir el comando de demora con `remiendo` y `PULSO_937=1`, esta vez **sin preparación en ninguna de las tres copias**, se reprodujeron los 385 píxeles distintos, la diferencia máxima de 172 por canal y la primera posición (907, 366). La tercera referencia volvió a coincidir con la primera. Con la misma espera de 50 ms en los tres montajes normales y 784 dibujos en cada uno, los doce pares fueron idénticos.

El control final con respuestas del ayudante da **66 pares y 30 096 000 píxeles idénticos** entre los cinco mapas. Incluye la comparación adicional en Islas. En Valle, Reino e Islas se usó la compilación paralela. En Tortuga y Remiendo se comprobó la otra ruta de Three para igualar el instante de entrada. En paralelo se repitieron las 120 lecturas de planos y la secuencia de enlaces fue de 18, 6, 18 y 6 en cada mapa. Queda pendiente observar en la máquina de destino si preparar con antelación mueve el primer instante visible. La igualdad con el mismo reloj no demuestra esa parte.


## Qué detectan las pruebas habituales al apagar

Con los paquetes del ensayo de cierre se pasó `tests/un_solo_motor.mjs` en los cinco mapas, con los tiempos de espera originales. La prueba activa y desactiva el 3D tres veces en la portada y otras tres en la tele. En cada uno de los treinta apagados se revisaron los objetos que seguían accesibles. El límite de `tests/un_solo_motor.mjs:45` admite que quede uno de cada clase. Los resultados siguientes indican cuántos quedaron después de **cada** apagado, sin acumular entre las tres vueltas.

| Mapa | Lugar | Renderizadores | Objetos devueltos por el motor | Lienzos |
|---|---|---|---|---|
| Valle, Reino, Remiendo y Tortuga | Portada y tele, cada una por separado | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| Islas | Portada y tele, cada una por separado | 1 / 1 / 1 | 0 / 0 / 0 | 1 / 1 / 1 |

Por eso, aunque la prueba pasa, conviene revisar el último puerto de las Islas. No son tres lienzos al cabo de tres apagados. La raíz de la última escena puede seguir viva mientras el 3D permanece apagado. Para observar la acumulación que sí producía el cartel en todos los mapas hay que visitar primero la orilla y comparar también tras volver a encender.


### Qué se mantiene al medir el trabajo del ayudante

Con el módulo activo y `SIN_KHR_937=1` se repitieron A, B, C y A para cada mapa, con un recorrido por montaje. En los veinte montajes se recibieron 2 464 respuestas. Se revisaron las llamadas y los triángulos de cada tramo, las apariciones y la retirada. Esta es la base para las cantidades totales de trabajo. La primera tabla del 937 sirvió para localizar los enlaces, pero sus montajes no verificaban la ruta del detalle. Ninguna de las dos tablas es una medición de milisegundos de tarjeta.

| Mapa | Enlaces durante el dibujo, A / B / C / A | Bytes anticipados en C | Bytes en las cuatro variantes, incluida la reserva | Llamadas por recorrido | Triángulos sumados por recorrido |
|---|---|---:|---:|---:|---:|
| Valle | 7 / 0 / 0 / 7 | 2 793 372 | 18 962 054 | 86 632 | 753 864 749 |
| Reino | 5 / 0 / 0 / 5 | 2 800 156 | 21 228 372 | 88 659 | 872 937 312 |
| Remiendo | 5 / 0 / 0 / 5 | 2 774 332 | 19 758 994 | 99 915 | 766 768 383 |
| Tortuga | 7 / 0 / 0 / 7 | 3 808 132 | 20 060 452 | 87 381 | 679 065 608 |
| Islas | 8 / 1 / 1 / 8 | 2 524 960 | 19 045 074 | 90 846 | 1 033 561 731 |

Cada intervención conservó el total de solicitudes de búfer por recorrido. B adelantó siete enlaces sin preparar geometrías. C adelantó además once geometrías, consumiendo en la reserva lo que después dejó de enviar. Con la retirada se recuperaron las cifras de referencia. No se evita el tráfico total. Una visita y el comienzo de la nieve siguieron haciendo su propio trabajo. No se justifica reservar a ciegas todas las visitas ni sustituir el material de la nieve.

Se repitió aparte el control de las Islas con A, C, C y A, todas con la reserva común. La variante que considera los hijos de los adornos locales volvió a dar 1, 0, 0 y 1 enlaces dentro del dibujo. El total anterior a la aparición fue respectivamente 7, 8, 8 y 7. La cámara y los objetos son los mismos. Esta experiencia de laboratorio no modifica la carpeta del mapa.


### Dos vueltas de tele con la referencia y con el cierre

Se ejecutó `node tests/tele_no_crece.mjs` con `MUNDO` para cada mapa en las copias compiladas A y C4. En ambas se respetaron los plazos y los umbrales de la prueba. Se revisaron veinte vueltas en total. Ninguna acabó con formas sueltas en la tarjeta. Se muestran solo los programas pedidos durante el dibujo y materiales descartados en **la segunda vuelta** de cada ejecución completa.

| Mapa | Programas A / C4 | Límite | Materiales A / C4 | Límite |
|---|---:|---:|---:|---:|
| Valle | 9 / 9 | 11 | 57 / 57 | 64 |
| Reino | 12 / 12 | 14 | 64 / 64 | 72 |
| Remiendo | 13 / 13 | 15 | 64 / 64 | 72 |
| Tortuga | 13 / 13 | 15 | 97 / 93 | 104 |
| Islas | 12 / 12 | 13 | 54 / 54 | 57 |

La prueba usa la tele y puede elegir planos distintos. La diferencia de cuatro materiales en Tortuga no se atribuye a la intervención. Estas cifras corresponden al ensayo de cierre y no incluyen las reservas de la fiesta. El control visual separado de la primera visita hizo 40 comparaciones a 960 × 475 y 390 × 844 en los cinco mapas. En ellas coincidieron los 15 703 200 píxeles, las llamadas y los triángulos. Se contaron 3 104 respuestas del ayudante.


## 895 · Dos visitas a la orilla y vuelta a la portada

La [prueba para la PC](937/sondas/genera-visita.mjs) funciona desde un archivo local. Usa datos de ejemplo, no abre el libro del dueño y no necesita acceder a la red. Es independiente de la primera lluvia y de la prueba de los vagones. Mantenerla separada evita incluir el coste del cierre en los tiempos del arranque.

Elegir un mapa y un orden. A conserva el cierre de `019ad21a`. B usa únicamente el [candidato C4](937/sondas/cierre.patch). En A, B y A se compara la referencia con la intervención y se retira esta última. B, A y B invierte el orden. Se mantienen la pestaña visible, el nivel 0 y el tamaño del lienzo durante las nueve aperturas. Guardar el texto solo si acabaron las nueve.

1. En cada grupo se comparte la misma fábrica de mapa entre los tres montajes. Si se descargara el programa al salir de la primera visita, también desaparecería el enlace que se pretende comprobar.
2. En los dos primeros montajes, la cámara viaja a la orilla. Se comprueba que termine, que el grupo sea visible y que haya dos letreros. En la tercera apertura se exige volver a la portada con la orilla oculta.
3. La [lectura](937/sondas/visita-pc.mjs) usa referencias débiles a los dos grupos anteriores. Se cuentan por separado escenas, lienzos, renderizadores y contextos. Cero significa que ya no se pudo recuperar ninguno de los objetos consultados. Dos significa que ambos seguían presentes.
4. Cada visita deja además dos testigos. Si al consultar sobrevive el objeto neutro o el motor público, la prueba **no es concluyente**. El navegador decide cuándo recoger memoria. No se le provoca una carga para forzar esa decisión.
5. La duración de `destruye()` abarca la solicitud de pérdida del contexto. No mide la devolución efectiva de la memoria al sistema. Ninguno de estos recuentos se multiplica por un supuesto número de MiB.

Para repetir se necesitan las dependencias del proyecto, una copia de referencia, otra con `cierre.patch` y la carpeta de sondas de la investigación. El archivo incluye el proceso auxiliar comprobado al inicio de la 895. Los dos motores se construyen al generar el HTML, fuera de los archivos de la aplicación.

```sh
p=docs/campamentos/937/sondas
tmp=$(mktemp -d)
ANTES=../referencia-305 DESPUES=../cierre-305 \
  SONDAS_895=../investigacion-rendimiento MARCA_895=019ad21a \
  node "$p/genera-visita.mjs" > "$tmp/Mapas-895-orilla.html" || exit 1
node "$p/verifica-visita.mjs"
# Después de guardar los resultados de la página
node "$p/verifica-visita.mjs" "$tmp"/*.txt
```

La huella SHA-256 del HTML de este ensayo es `936f9123f03f6b89432f883710ab6fadba390820a5176467ef7cc50a69ba76d8`. El [control de la lectura](937/sondas/verifica-visita.mjs) incluye los dos órdenes, una liberación parcial, testigos todavía activos y 32 rechazos de resultados que contienen inconsistencias.


### Lectura del HTML de la orilla sin conexión

Se abrieron los cinco mapas por separado en los dos órdenes. Se comprobó el protocolo de la sonda con reloj y tarjeta simulados. El módulo de detalle trabajó realmente. En los diez archivos se contaron 1 933 respuestas para 2 104 solicitudes. No todas las solicitudes habían vuelto al terminar los montajes. La prueba exige una respuesta como mínimo y ningún error en cada apertura. Las consultas de la tarjeta se simularon solo para revisar que se cerraran y no se anidaran.

| Mapa | Aperturas A / B | Visitas a la orilla | Retornos a la portada | Escenas anteriores en A, por retorno | Escenas anteriores en B, por retorno |
|---|---:|---:|---:|---:|---:|
| Valle | 9 / 9 | 12 | 6 | 2 | 0 |
| Reino | 9 / 9 | 12 | 6 | 2 | 0 |
| Remiendo | 9 / 9 | 12 | 6 | 2 | 0 |
| Tortuga | 9 / 9 | 12 | 6 | 2 | 0 |
| Islas | 9 / 9 | 12 | 6 | 2 | 0 |

En los treinta retornos dejaron de ser accesibles los dos tipos de testigo de las visitas anteriores. Los recuentos de lienzos, renderizadores y contextos siguieron a los de escenas. Ninguna de estas 90 aperturas sirve para estimar una ganancia en la computadora del dueño. Las cifras de memoria con reservas reales de WebGL corresponden al ensayo de la Tortuga descrito más arriba.

### Prueba de sustitución del lienzo en la app

Se probaron por separado dos vueltas de tele cambiando de mapa y una pérdida de contexto por mapa en la portada. Se usó la versión original, la que solo incorpora el cierre y la retirada. El documento 896 de la investigación contiene el recorrido y la lectura `verifica-relevos.mjs`.

| Perfil en Chromium | Cambios de mapa | Pérdidas provocadas | Dibujos recuperados sin usar el interruptor | Avisos de restauración del lienzo antiguo |
|---|---:|---:|---:|---:|
| Escritorio | 30 | 15 | 15 | 0 |
| Teléfono | 30 | 15 | 15 | 0 |

Se comprobó el número de lienzos, que se liberaran los objetos del motor anterior, el retorno de los cuadros y la existencia de programas, texturas y búferes. Los dos perfiles usan WebGL por software con reservas y llamadas de rasterizado omitidas. Lo observado en esta prueba es una sustitución del motor. La pérdida provocada en portada no recorre los letreros de la orilla. Para ese problema sí se debe hacer el viaje de cámara.


### Reabrir sin descargar el módulo

Al liberar recursos compartidos importa la siguiente visita. En una misma página se abrió una orilla con seis destinos ficticios, se cerró, se dejó el módulo cargado y se abrió de nuevo el mismo mapa con un lienzo nuevo. En cada visita se comparó la referencia con C4 en el primer dibujo y a las 11:00, 15:30 con lluvia y 21:00. Se usó el mismo origen de reloj por visita a ambos lados de la comparación.

| Visita, cinco mapas y dos perfiles | Pares | Píxeles | Píxeles distintos | Respuestas del ayudante |
|---|---:|---:|---:|---:|
| Primera | 40 | 15 703 200 | 0 | 3 104 |
| Segunda | 40 | 15 703 200 | 0 | 3 097 |

En los 40 montajes hubo 6 220 solicitudes y 6 201 respuestas antes del cierre. Todos los ayudantes respondieron y se cerraron sin error. Se cuentan las respuestas efectivas. No se espera a que el trabajo pendiente continúe después de cerrar. Coinciden también las llamadas y los triángulos de cada pareja. La comparación es entre versiones para la misma visita, no entre horas ni entre aperturas distintas. Esto comprueba la imagen, no los tiempos en Brave.

```sh
for mapa in valle reino remiendo tortuga islas; do
  for perfil in pc telefono; do
    ANTES="$ANTES" DESPUES="$CIERRE" PAR=no,si ORIGEN_932=fijo \
      COSTA_932=1 REABRE_932=1 \
      node docs/campamentos/932/sondas/portadas.mjs "$mapa" "$perfil" || exit 1
  done
done
```

`ANTES` es la referencia de `019ad21a`. `CIERRE` es el árbol de fuentes con solo [el parche de cierre](937/sondas/cierre.patch). Se necesitan las dependencias del 932.


## C5 · Las dos cuerdas de un rótulo de Remiendo

La tele retira el dibujo completo de la escena y aun así sube el contador de geometrías. La pista apareció al seguir las bajas de los adornos. Dos atributos en Remiendo tenían cuatro vértices, color `#1f9a72`, orden de dibujo 79 y tamaño 0,0075 × 6. Es la pieza con la que se cuelga el rótulo de tela. Se comprobó por separado del problema de la orilla y del alumbrado.

- `remiendo/aire-viva.js:3` activa la tela. `letras-cielo.js:140–154` crea una malla y un duplicado que comparten la geometría y el material. Los otros cuatro mapas no usan cuerdas en este dibujo.
- `tele-ideas.js:215–225` pide destruir el letrero al terminar. `letras-cielo.js:185` elimina la textura, la hoja y los puntos. Falta cerrar el par de recursos de las cuerdas.
- [El cambio que se ensayó](937/sondas/hilos.patch) añade una sola de las dos mallas a la lista de recursos propios. Su forma y su material se liberan juntos una vez al retirar el cartel. El parche se conserva como archivo de prueba. No se modificó el código de la tele.

### Ocho entradas y salidas en el mismo lienzo

Se hicieron tres montajes independientes por mapa y tamaño. Primero el original, después solo C5 y al final el original de nuevo. Cada montaje crea, dibuja y destruye el rótulo ocho veces con el mismo motor. Se vuelve a dibujar la escena vacía, se lee el balance y se piden dos recolecciones de basura entre vueltas. Se compara la huella de todos los píxeles RGBA de la misma pose al volver a abrir. El control de retirada debe devolver el registro entero del original.

| Cambio respecto al inicio después de ocho cierres en Remiendo | Original | C5 | Retirada |
|---|---:|---:|---:|
| Geometrías en el contador de Three | +8 | 0 | +8 |
| Texturas en el contador de Three | 0 | 0 | 0 |
| Programas enlazados en el motor | +1 | 0 | +1 |
| Búferes creados menos bajas explícitas | +32 | 0 | +32 |
| Objetos de matriz de vértices creados menos bajas explícitas | +8 | 0 | +8 |
| Eventos de cierre de la geometría y el material de los hilos | 0 y 0 | 8 y 8 | 0 y 0 |

Se repitió sobre `019ad21a` y `541b44cc`, Chromium 161.0.8219.4 y WebGL por software. En cada revisión se ejecutaron 30 montajes. El control estricto falló exactamente en los cuatro casos previstos, el original y la retirada en Remiendo a los dos tamaños. C5 devolvió los contadores al inicio en cada vuelta. Los otros cuatro mapas volvían al inicio en las tres condiciones. El programa pendiente es uno desde el primer uso. Solo la geometría, los búferes y las matrices suben en cada repetición. Las altas menos bajas de WebGL no permiten saber cuánta memoria física retuvo el controlador.

Por revisión se compararon 80 pares de imagen, **31 406 400 píxeles y cero diferencias**, con las mismas llamadas y triángulos. Es una pose repetida para verificar la reapertura. Se ocultaron únicamente las cuerdas durante un dibujo de control en Remiendo. Cambiaron 771 píxeles a 960 × 475 y 808 a 390 × 844. Al mostrarlas se recuperó la huella original. Así se comprueba que el rótulo y sus dos sujeciones realmente estaban en pantalla. No se midió un cambio de velocidad en el equipo del dueño.

### Reproducción de C5

Usar árboles desechables con las dependencias del 932. `ANTES` y `HILOS` apuntan a copias limpias del mismo commit. En la segunda se aplica únicamente `git apply` con la ruta absoluta de `937/sondas/hilos.patch`. Los dos scripts se ejecutan desde la rama de las sondas. [La primera prueba](937/sondas/hilos.mjs) escribe el registro antes de exigir el cierre. El [comparador](937/sondas/compara-hilos.mjs) verifica el defecto y su retirada, además de rechazar un cartel sin cuerdas visibles en Remiendo.

```sh
p=docs/campamentos/937/sondas
tmp=$(mktemp -d)
for mapa in valle reino remiendo tortuga islas; do
  for perfil in pc telefono; do
    salida="$tmp/$mapa-$perfil"
    for caso in A B V; do
      raiz=$ANTES
      if [ "$caso" = B ]; then raiz=$HILOS; fi
      rc=0
      VILLA_937="$raiz" VUELTAS_937=8 EXIGE_CIERRE_937=1 \
        node "$p/hilos.mjs" "$mapa" "$perfil" > "$salida-$caso" 2> "$salida-$caso.err" || rc=$?
      if [ "$mapa" = remiendo ] && [ "$caso" != B ]; then
        test "$rc" = 1 && grep -q 'Queda una geometría' "$salida-$caso.err" || exit 1
      else
        test "$rc" = 0 || exit 1
      fi
    done
    node "$p/compara-hilos.mjs" "$salida-A" "$salida-B" "$salida-V" || exit 1
  done
done
```


### Peso del cierre del rótulo

Se compiló por separado cada árbol de prueba mediante `node compilar.mjs --app` desde `valle3d`, con Node 22.24.0. La referencia de `019ad21a` reprodujo las 77 huellas de los archivos de mapas y binarios. Las dos referencias y sus dos variantes de las cuerdas pasaron `node tests/la_malla.mjs` desde la raíz, sin cambiar topes. Los binarios de Reino y Remiendo siguieron siendo idénticos.

| Bytes comprimidos que añade C5 en el módulo de tele de cada mapa | Valle | Reino | Remiendo | Tortuga | Islas |
|---|---:|---:|---:|---:|---:|
| `019ad21a` | 22 | 20 | 18 | 21 | 26 |
| `541b44cc` | 39 | 10 | 26 | 22 | 16 |

Son diferencias de gzip, una por archivo. No hay que sumar los cinco para abrir un solo mapa. En cada revisión solo cambiaron los cinco módulos `valle-3d-tele-viva*.js`, que comparten el constructor del rótulo. **El aumento del paquete inicial fue cero** en todos los mapas. Los módulos se generaron en copias de laboratorio y no se subieron.


### C5 en la emisión de la tele

Se confirmó el cierre del rótulo en tres sesiones de 150 minutos simulados dentro de la aplicación de `019ad21a`. La tele eligió la escena y la retiró a los 184 segundos en las tres. Solo la copia compilada con C5 liberó la geometría, el material y los cuatro búferes de las sujeciones en el mismo paso en que se retiró el grupo. La vuelta al original recuperó el defecto. En las sesiones de control los dos atributos que perdieron la referencia sin una baja explícita fueron la normal y las coordenadas de textura.

La escena comenzó 24 segundos más tarde en una de las sesiones. Se contrastan los eventos propios del letrero, sin inferir ahorro de memoria de toda la jornada ni tiempo de dibujo. Se puede seguir la [prueba del 896](https://github.com/Daf3r/dca-bitcoin/blob/cc190d9f0f5e4efbdfa8f0229f058513b9f90da4/docs/campamentos/896-doce-horas-de-tele.md#el-rótulo-en-la-propia-tele) con los dos árboles compilados. El cambio queda independiente de los demás ensayos de preparación.


### Compatibilidad del cierre de la orilla

En `541b44cc` se aplicó solamente `cierre.patch` a la segunda copia. Se repitió la prueba de [volver a abrir sin descargar el módulo](#reabrir-sin-descargar-el-módulo) sobre los cinco mapas y los dos perfiles. Quedan 80 pares de imagen en 40 montajes, **31 406 400 píxeles y ninguna diferencia**. También coincidieron llamadas y triángulos de cada pareja. Hubo 6 220 solicitudes y 6 200 respuestas del ayudante antes de cerrar. Esta comprobación protege el dibujo de las dos aperturas en esa versión. Las cuentas de memoria de la orilla siguen identificadas con `019ad21a`.

Tras `node compilar.mjs --app` desde `valle3d` con Node 22.24.0 pasaron los topes de `tests/la_malla.mjs`. El cambio en bytes gzip del paquete inicial al comparar con esa misma revisión fue +20 en Valle, +16 en Reino, −13 en Remiendo, +141 en Tortuga y +61 en Islas. Solo cambió además la orilla diferida de Tortuga, +3 bytes. Las Islas con tripulación, fiestas y obras quedaron en 118,8 KB sobre el Valle. No se cambió la integración de la rama.
