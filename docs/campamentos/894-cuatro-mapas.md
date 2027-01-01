# 894 · Cuánto cuesta pintar cada mapa

**Nota para interpretar los resultados.** Este ensayo histórico podía ejecutar el simplificador en el hilo de la página si el navegador rechazaba el módulo al abrir el archivo desde disco. No guardaba las respuestas del ayudante. Para medir el ritmo de la app con ese dato confirmado, usar [la 895 revisada](895-cuadro-a-cuadro.md). La limitación afecta también a las comparaciones locales con página en blanco.

Medición de portada con datos ficticios. Base de la aplicación `decb32c2`, Three.js r188, sonda 894 v2. Se publican los cuatro resultados de rendimiento autorizados. El archivo original y la identidad del equipo se quedan fuera del repositorio.

**Conclusión.** En la misma pasada hay una señal positiva en los cuatro mapas al aislar Lambert, los materiales Shader, el área de dibujo y la renovación de la sombra. La capa transparente supera el control en tres. Ninguna de las pruebas de lluvia, humo, nubes, velos o agua, por separado, supera el criterio en ningún mapa. Con esta evidencia conservaría todos esos efectos. Quitar una familia sirve para encontrar trabajo caro. La calidad visual aprobada se mantiene.

## En movimiento

La superficie fue idéntica en los cuatro mapas, 3,15 millones de píxeles, nivel 0. El objetivo de 100 cuadros por segundo deja 10 ms por cuadro. La última columna cuenta los intervalos por encima de ese presupuesto. Los intervalos son entre envíos del motor, sin comprobar la presentación física.

| Mapa | Tiempo | Intervalos | Cuadros/s | p95 en ms | Peor medio segundo, cuadros/s | >10 ms |
|---|---|---:|---:|---:|---:|---:|
| Valle | Seco | 241 | 128,9 | 10,30 | 114,2 | 15 |
| Valle | Lluvia | 209 | 112,5 | 14,80 | 95,0 | 46 |
| Reino | Seco | 255 | 134,6 | 10,00 | 119,4 | 12 |
| Reino | Lluvia | 252 | 135,0 | 10,00 | 133,4 | 10 |
| Remiendo | Seco | 204 | 109,9 | 14,70 | 64,0 | 24 |
| Remiendo | Lluvia | 237 | 127,4 | 10,00 | 119,8 | 11 |
| Tortuga | Seco | 203 | 109,3 | 18,20 | 69,7 | 42 |
| Tortuga | Lluvia | 252 | 135,5 | 10,10 | 130,7 | 13 |

Todas las medias superan el objetivo. Tres ventanas cortas caen por debajo. Cada mapa tuvo dos tramos secos y dos de lluvia en orden seco, lluvia, lluvia, seco. **El dato seco une el primer tramo y el último**. La 894 no anotaba en cuál cayó el peor medio segundo. Atribuirlo al arranque, a la sequedad o a la lluvia sigue pendiente. Los 11,7 segundos por mapa incluyen la toma fija posterior. La parte de movimiento empezó mucho antes, después de la primera portada y un breve calentamiento.

## Qué llegó a la cámara principal

Censo de un cuadro fijo con lluvia a continuación de la prueba en movimiento. Geometrías, texturas y programas son contadores del renderizador. Los envíos corresponden a la cámara principal. Cero líneas en los cuatro casos.

| Mapa | Materiales | Objetos | Llamadas | Triángulos | Puntos | Geometrías | Texturas | Programas |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Valle | 100 | 151 | 151 | 2 387 514 | 1060 | 195 | 38 | 106 |
| Reino | 101 | 157 | 157 | 2 668 525 | 1060 | 193 | 43 | 102 |
| Remiendo | 123 | 179 | 180 | 2 759 478 | 1060 | 229 | 41 | 126 |
| Tortuga | 111 | 161 | 161 | 2 285 130 | 1062 | 209 | 37 | 105 |

## Contrastes en GPU

Milisegundos de A menos B. Cada celda da el centro entre las medianas de los dos órdenes. **Negrita** si la diferencia supera el control, se mantiene el signo en ambos órdenes y se cumplen los requisitos de muestra. Una sola ejecución por mapa. Se necesitan repeticiones independientes para estimar la variabilidad entre sesiones.

| Prueba | Valle | Reino | Remiendo | Tortuga |
|---|---:|---:|---:|---:|
| Ruido p75 del control | 0,233 | 0,306 | 0,284 | 0,345 |
| Control idéntico A/A | −0,046 | 0,003 | −0,003 | −0,180 |
| Actualizar sombra | **0,559** | **0,602** | **0,445** | **0,759** |
| Actualizar reflejo | **0,276** | **0,324** | 0,029 | 0,265 |
| Mitad de área | **1,135** | **1,362** | **1,379** | **1,285** |
| Lluvia | 0,200 | 0,037 | 0,240 | 0,182 |
| Agua | 0,197 | −0,096 | 0,046 | 0,225 |
| Transparentes | **0,541** | 0,281 | **1,090** | **0,485** |
| Humo | 0,000 | 0,154 | 0,165 | −0,012 |
| Nubes | −0,032 | 0,067 | 0,177 | 0,053 |
| Velos | 0,038 | −0,056 | 0,027 | 0,014 |
| Suelo | **0,574** | 0,260 | 0,260 | **0,512** |
| Mate, familia Lambert | **2,096** | **2,785** | **1,465** | **2,267** |
| Basic | 0,127 | −0,051 | 0,122 | 0,066 |
| Shader | **1,051** | **0,871** | **1,518** | **1,124** |

No quedaron consultas pendientes ni nulas. Hubo de 18 a 25 pares válidos por orden y contraste. El coste de una actualización se paga cuando toca. En la portada normal las sombras y el reflejo se alternan (`valle3d/fuente/montar.js`, 1949–1958). El reflejo en viaje queda fuera de este ensayo.

**Las filas se solapan.** Un material puede ser transparente y Shader a la vez. Al retirar una superficie se deja trabajar a otras antes ocultas y cambia el orden de profundidad. Reducir el área afecta a muchas filas. Sumar las cifras tampoco mide el tiempo total de GPU ni lo que ahorraría una optimización. Para distinguir el límite gráfico del de JavaScript hace falta emparejar el tiempo del cuadro completo con el intervalo del mismo cuadro.

## Repetición en los mapas presentes y futuros

1. Con Node 24 y las dependencias de desarrollo instaladas en `valle3d`, ejecutar en la raíz `node docs/campamentos/894/sondas/generar.mjs > ../Mapas-894.html` con salida UTF-8.
2. Abrir el HTML en el navegador. Elegir **Comparar los mapas** para recorrer el catálogo en unos 11,6 s por mapa más la carga. Elegir **Un mapa en detalle** para dedicar unos 53 s a sus materiales. Dejar la pestaña visible y conservar el tamaño. El tamaño del dibujo, la pausa y el clima solo afectan a esta página aislada.
3. Usar **Guardar texto** o **Copiar resultado**. No hace falta consola, cuenta, red ni servidor para ejecutar la página. Los recuentos sirven sin la extensión de GPU. En ese caso el tiempo se marca como desconocido.
4. Al incorporar un mapa, regenerar el HTML. Se lee `LISTOS` de `app/static/mapa.js` y se contrasta con `valle3d/mundos.mjs`. El generador comprueba que exista una fábrica por mapa y que las claves sean únicas. La ejecución avisa si falta el clima común. Los mapas en obra no se presentan como terminados. La herramienta integra la malla precocinada cuando existe y utiliza el camino en crudo en los demás casos. El HTML ya descargado conserva su versión.
5. Comparar dentro de una misma superficie, nivel, versión, cámara y sesión. El inventario por material se ordena por triángulos y llamadas. Sus identificadores cambian entre tomas. El navegador y la app completa pueden ajustar resolución o ritmo de forma distinta.

### Cómo se descarta el ruido

[El censo](894/sondas/materiales.mjs) intercepta las llamadas efectivas al renderizador y cuenta puntos y líneas además de triángulos. [La prueba](894/sondas/pruebas.mjs) usa `EXT_disjoint_timer_query_webgl2` sin bloquear a la tarjeta. En cada pulso dibuja A y B consecutivos, alternando AB, BA, BA, AB. A/A no cambia nada. Su ruido es el percentil 75 del valor absoluto de la diferencia media de dos pares de orden opuesto. Se piden al menos ocho pares por orden y ocho bloques de dos pares, medianas del mismo signo y el tramo entre cuartiles separado de cero. Es un criterio de exploración. El informe pide repetir las señales que lo superan.

Las superficies de sombra y espejo conservan el último contenido salvo en su contraste de renovación. La mitad de área modifica el viewport y conserva el tamaño de los buffers y el borrado. La sonda oculta temporalmente grupos en una copia aislada. Ninguna de esas omisiones se propone para el paisaje.

[Generador](894/sondas/generar.mjs) · [Ejecución y limpieza](894/sondas/banco.mjs) · [Interfaz](894/sondas/pantalla.mjs) · [Primera sonda sobre la portada](893-un-minuto-para-la-tarjeta.md)

## Diagnóstico de píxeles y memoria, separado de los tiempos

El laboratorio usa datos ficticios y la misma cámara fija para las dos opciones y la retirada. Es un control lento. `readPixels` obliga a terminar el trabajo antes de leer el resultado. No se usa en el motor ni en la 895. Los milisegundos de este entorno con representación por software no son una medida de una PC con GPU dedicada.

```bash
for equipo in pc telefono
do
  for mapa in valle reino remiendo tortuga
  do
    node docs/campamentos/894/sondas/pixeles.mjs "$mapa" "$equipo" > "/tmp/color-$mapa-$equipo.jsonl" || exit 1
  done
done
node docs/campamentos/894/sondas/resume.mjs /tmp/color-*.jsonl > /tmp/color.tsv
```

Se puede aislar un caso con `CLIMAS=seco`, `lluvia` o `noche`. `SOMBRA=0` o `COLOR=0` permiten repetir solo la otra parte. `FOTOS` acepta una carpeta fuera del repo para conservar las imágenes de la prueba de memoria. El primer control devuelve la configuración efectiva, incluidos tamaño del reflejo, lado de la sombra, muestras y versión del motor.

**Qué cuenta un píxel.** En la pasada de pantalla y la del reflejo se lee el color tras cada envío. Se guardan píxeles únicos con cambios, suma de cambios y distribución del número de escrituras visibles. La suma puede superar el tamaño del lienzo al repintar un mismo sitio. Cambiar la profundidad sin cambiar el color, fallar una prueba de profundidad o producir exactamente el mismo tono no suma un cambio. Tampoco se obtiene el número de invocaciones del programa de fragmentos. Para la sombra se registran envíos, triángulos y reservas. El color por sí solo no describe la profundidad.

### Comparaciones que conservan la calidad como condición

| Pregunta | Cambio durante B | Prueba para aceptarlo |
|---|---|---|
| ¿Compensa pintar antes los objetos mate cercanos? | Dentro del mismo grupo y orden, solo en tramos seguidos de Lambert opacos con pruebas y escritura de profundidad. | Igualdad de píxeles, menos trabajo de color y sin penalización por cambios de material. |
| ¿Se pueden descartar piezas lejanas sin simplificarlas? | El recorte actual de `visible.js` deja juntas piezas interiores. Se intenta dividir cada envío una vez en su mayor hueco íntegramente fuera del campo visual, con un mínimo de 4 096 o de 128 triángulos. | Comparar triángulos ahorrados con envíos adicionales, coste de recorrer cajas y riesgo de recorte. Repetir moviendo la cámara antes de adoptar nada. |
| ¿Cuánto queda totalmente tapado? | Solo para ese fotograma, identificar transparencias sin cambios de color y volver a pintar sin ellas. | Repetir la comparación final por si la profundidad cambió. El resultado es un máximo teórico. No permite ocultar permanentemente un objeto ni leer la GPU por cuadro en producción. |
| ¿Se puede evitar una segunda pasada de transparencias? | Solo cuando haya materiales transparentes de dos caras con doble pasada, probar `forceSinglePass` y restaurarlo. | Cero píxeles distintos y ausencia de cruces de caras en todo el movimiento. Si no hay candidatos, se deja constancia. |
| ¿Hay espacio reservado para color que la sombra no consume? | Solo en la copia de laboratorio, pasar una y luego las dos superficies auxiliares de color de RGBA8 a R8. Conservar la profundidad, resolución y filtro. Volver a RGBA8. | Destinos completos, copia renovada, misma imagen, ninguna alerta GL y retorno a la reserva inicial. Comprobar en dispositivos reales antes de considerar el cambio. |

[Sonda](894/sondas/pixeles.mjs) · [Escena y comparación de reservas](894/sondas/cuadro.mjs) · [Lecturas](894/sondas/pintura.mjs) · [Contrastes](894/sondas/contrastes.mjs) · [Recorte experimental](894/sondas/cortes.mjs) · [Resumen](894/sondas/resume.mjs)

En el piloto del Valle seco, el lienzo de prueba de 390 × 844 tuvo 329 160 píxeles con cambio y 544 059 cambios acumulados. El reflejo de 215 × 464 tuvo 99 760 y 105 612, respectivamente. Se contaron 124 envíos a la pantalla, 22 al reflejo y 20 a la sombra. El orden por cercanía cambió un píxel y pasó de 60 a 73 cambios de material opaco. Queda descartado en esa forma. El corte de 4 096 retiró 67 328 triángulos pero añadió tres envíos. Omitir por diagnóstico los transparentes sin cambio retiró cuatro envíos y 142 triángulos. Estas cifras describen una portada congelada.

La prueba de reserva, en este mismo mapa, liberaría **48 MiB por destino de 4096² o 12 MiB por destino de 2048²** según los formatos solicitados. La cuenta es tres bytes por píxel. Con dos destinos vivos serían 96 o 24 MiB. No se midió cuánta memoria física devuelve cada controlador. Tampoco se propone alterar la resolución de la sombra ni se atribuye una mejora de cuadros por segundo.

### Las ocho vistas, con retirada

Se completaron tres condiciones por vista en Chromium 161.0.8219.4 con Three r188 y cuatro muestras. Los intervalos de las tablas dan el mínimo y máximo de los tres cuadros, en seco, con lluvia y de noche. Son lecturas independientes de la prueba de tiempos de la tarjeta. La vista de escritorio fue de 640 × 360 y su espejo de 352 × 198. La de teléfono fue de 390 × 844 y su espejo de 215 × 464. El escritorio usa menos píxeles para poder leer los destinos después de cada envío. No corresponde al tamaño de la medición de tiempos del dueño. El teléfono es la rama ligera del motor en Chromium, sin un iPhone físico.

`COMPLETA_894=1` en el comando del resumen exige las tres condiciones de cada pantalla, la intervención de memoria con sus cuatro etapas, coincidencia del número de dibujos de la referencia, y que cierren las sumas de cada pasada. El resumen mantiene un registro por material agrupado en familias. Un reflejo sin ningún envío Basic tiene cero en esa familia.

**Dibujos y superficies.** Cada fila reúne el recuento de llamadas, los triángulos y las actualizaciones de color. En las parejas de extremos, la primera cifra de una columna y la primera de otra pueden corresponder a horas distintas.

| Vista | Llamadas de sombra | Espejo | Principal | Triángulos de sombra | Espejo | Principal | Cambios de color en espejo | En pantalla |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PC · Valle | 74–75 | 27–28 | 141–156 | 1 143 360–1 150 952 | 277 650–285 896 | 2 028 479–2 035 884 | 77 325–94 038 | 362 802–741 105 |
| PC · Reino | 72–73 | 22–23 | 137–153 | 1 234 255–1 241 847 | 211 463–211 465 | 2 216 109–2 245 308 | 76 554–90 600 | 356 167–714 484 |
| PC · Remiendo | 65–66 | 18–19 | 159–174 | 1 133 029–1 144 201 | 112 394–112 396 | 2 318 651–2 322 469 | 73 634–90 499 | 385 183–746 843 |
| PC · Tortuga | 63–71 | 15–16 | 146–167 | 962 136–969 528 | 162 739–182 655 | 1 968 894–1 996 127 | 72 779–89 062 | 335 781–703 225 |
| Móvil · Valle | 77–84 | 22–23 | 123–140 | 1 034 104–1 039 544 | 161 283–169 214 | 1 846 773–1 849 716 | 105 612–150 404 | 544 059–1 011 864 |
| Móvil · Reino | 82 | 19–20 | 121–139 | 1 113 233–1 118 673 | 178 771–178 773 | 1 999 232–2 028 431 | 107 039–147 390 | 508 315–959 272 |
| Móvil · Remiendo | 73–74 | 13–14 | 133–149 | 967 361–974 665 | 66 598–66 600 | 2 050 526–2 054 892 | 105 244–151 474 | 539 280–1 000 515 |
| Móvil · Tortuga | 76–77 | 9–10 | 122–142 | 879 906–887 298 | 121 992–121 994 | 1 753 417–1 764 982 | 103 897–144 551 | 498 100–964 473 |

**Color por familia.** Los píxeles únicos son del conjunto de la pasada. Las siguientes tres columnas suman actualizaciones, incluidas las de distintos objetos que afectaron el mismo píxel.

| Vista | Pasada | Píxeles únicos | Cambios Lambert | Cambios Basic | Cambios Shader |
|---|---|---:|---:|---:|---:|
| PC · Valle | principal | 230 400 | 196 774–196 781 | 3 349–3 351 | 162 672–540 980 |
| PC · Valle | reflejo | 69 696 | 21 487–21 488 | 1 | 55 836–72 549 |
| PC · Reino | principal | 230 400 | 216 496–216 521 | 3 697–3 704 | 135 942–494 289 |
| PC · Reino | reflejo | 69 696 | 21 549 | 0 | 55 005–69 051 |
| PC · Remiendo | principal | 230 400 | 194 092–194 214 | 5 368 | 185 601–547 383 |
| PC · Remiendo | reflejo | 69 696 | 5 277 | 1 | 68 356–85 221 |
| PC · Tortuga | principal | 230 400 | 172 434–173 499 | 3 439–3 443 | 159 881–526 283 |
| PC · Tortuga | reflejo | 69 696 | 7 390–7 391 | 2 | 65 386–81 669 |
| Móvil · Valle | principal | 329 160 | 300 390–300 430 | 5 131–5 132 | 238 513–706 303 |
| Móvil · Valle | reflejo | 99 760 | 22 246 | 0 | 83 366–128 158 |
| Móvil · Reino | principal | 329 160 | 321 822–321 850 | 5 595–5 596 | 180 880–631 854 |
| Móvil · Reino | reflejo | 99 760 | 24 974 | 0 | 82 065–122 416 |
| Móvil · Remiendo | principal | 329 160 | 305 335–305 357 | 8 294–8 298 | 225 625–686 877 |
| Móvil · Remiendo | reflejo | 99 760 | 5 069 | 0 | 100 175–146 405 |
| Móvil · Tortuga | principal | 329 160 | 293 273–295 233 | 5 354–5 355 | 199 472–663 886 |
| Móvil · Tortuga | reflejo | 99 760 | 12 254 | 0 | 91 643–132 297 |

**Qué gana y qué pierde cada intervención.** Los cortes solo afectan a triángulos fuera de la cámara. En las columnas de transparencias tapadas se omite para el diagnóstico lo que no contribuyó al color de la referencia de ese instante. La última pareja de columnas mide otra hipótesis, dibujar dos caras con una sola pasada. Un guion significa que no se vio un caso aplicable.

| Vista | Píxeles alterados por orden mate | Triángulos evitados con mínimo 4096 | Con mínimo 128 | Llamadas extra con 128 | Píxeles alterados con 128 | Llamadas tapadas | Triángulos tapados | Llamadas menos con una pasada | Píxeles alterados por esa pasada |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| PC · Valle | 0 | 43 392 | 43 648 | 4 | 0 | 3 | 120 | — | — |
| PC · Reino | 2 | 41 984 | 41 984 | 3 | 0 | 4 | 144 | — | — |
| PC · Remiendo | 0 | 46 720 | 48 512 | 5 | 0 | 3 | 120 | 1 | 10 |
| PC · Tortuga | 0 | 43 264 | 45 056 | 6 | 0 | 3 | 120 | — | — |
| Móvil · Valle | 1 | 67 328 | 70 272 | 4 | 0 | 4–7 | 142–154 | — | — |
| Móvil · Reino | 1 | 63 232 | 63 232 | 4 | 0 | 5–9 | 166–1 300 | — | — |
| Móvil · Remiendo | 2 | 52 224 | 54 784 | 5 | 0 | 4–8 | 142–168 | — | — |
| Móvil · Tortuga | 0 | 56 320 | 59 264 | 7 | 0 | 6–11 | 33 924–33 944 | — | — |

1. **Orden mate.** Alteró 18 píxeles en 12 de las 24 imágenes. En todas, las transiciones entre materiales opacos aumentaron entre 7 y 16. La pantalla del Valle de escritorio evitó de 18 157 a 18 175 cambios de color Lambert. Remiendo de escritorio añadió de 892 a 898. En el perfil móvil se evitaron de 569 a 2 852 según la vista. No se adopta este orden.
2. **Bloques interiores.** Ambos tamaños conservaron íntegros los píxeles. Con 4 096 hubo de tres a cinco llamadas adicionales. En Reino el umbral de 128 no evitó ningún triángulo adicional respecto al de 4 096. La alternativa de 4 096 es la primera que mediría durante un viaje real, con el mismo movimiento y la misma calidad, contando también el trabajo de CPU.
3. **Transparencias.** Al omitir únicamente las que no cambiaron el color, la imagen final se mantuvo en los 24 controles. La cifra alta de Tortuga en vertical solo describe esas cámaras. No hay una regla para anticipar qué quedará tapado a lo largo de una animación. En Remiendo, ahorrar una segunda pasada de caras cambió diez píxeles en cada una de las tres vistas de escritorio. Se conserva el orden original y se conservan todos los efectos.
4. **Sombra.** La copia con R8, los dos destinos con R8 y la vuelta al formato original coincidieron en los 24 casos, con la misma profundidad y las mismas dimensiones. Los cuatro mapas pasaron la comprobación de los bytes pedidos por WebGL. Queda pendiente la prueba de compatibilidad en Safari y la de recuperación de contexto con esa configuración. No se ha activado en la app.

Los cuatro mapas anteriores usan `decb32c2` como base. Para ensayar otro catálogo con las mismas herramientas, indicar `VILLA_894=/ruta/a/la/copia` al ejecutar `pixeles.mjs` y pasar el identificador de un mundo de esa copia. Si el motor cambia la forma de recortar o la ubicación de las pasadas, hay que revisar las marcas antes de extrapolar estos resultados.

### El quinto mapa, ya en la aplicación

Repetí el recorrido para las Islas sobre `019ad21a` en el mismo navegador. Este es un corte posterior con los dos perfiles, tres condiciones y el mismo control de sumas. Las tablas agrupan esas seis vistas por separado para evitar atribuir al cambio de versión las diferencias entre mundos.

| Vista | Llamadas de sombra | Espejo | Principal | Triángulos de sombra | Espejo | Principal | Cambios de color en espejo | En pantalla |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| PC · Islas | 76–77 | 15–16 | 152–167 | 787 893–794 333 | 122 512–122 514 | 2 286 893–2 304 470 | 73 341–90 301 | 366 579–739 162 |
| Móvil · Islas | 77–84 | 9–10 | 136–153 | 724 679–729 123 | 47 448–47 450 | 2 069 589–2 087 166 | 104 278–156 329 | 534 031–996 389 |

| Vista | Pasada | Píxeles únicos | Cambios Lambert | Cambios Basic | Cambios Shader |
|---|---|---:|---:|---:|---:|
| PC · Islas | principal | 230 400 | 204 489–205 034 | 4 788–4 790 | 157 287–529 338 |
| PC · Islas | reflejo | 69 696 | 5 947 | 1 | 67 393–84 353 |
| Móvil · Islas | principal | 329 160 | 313 562–314 157 | 7 262 | 213 188–674 970 |
| Móvil · Islas | reflejo | 99 760 | 5 542 | 0 | 98 736–150 787 |

| Vista | Píxeles alterados por orden mate | Triángulos evitados con mínimo 4096 | Con mínimo 128 | Llamadas extra con 128 | Píxeles alterados con 128 | Llamadas tapadas | Triángulos tapados | Llamadas menos con una pasada | Píxeles alterados por esa pasada |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| PC · Islas | 1 | 8 320 | 8 320 | 1 | 0 | 4 | 156 | — | — |
| Móvil · Islas | 4 | 8 064 | 8 064 | 1 | 0 | 4–7 | 142–156 | — | — |

El orden por cercanía alteró las seis imágenes. El recorte de 4 096 evitó la misma cantidad de triángulos que el de 128 y añadió una llamada en ambos perfiles. En el principal son menos del 0,4 % de los triángulos. En el reflejo ligero no hubo envíos Basic. No aparecieron transparencias de doble pasada aptas para el otro contraste.

La prueba de formato de la sombra conservó llamadas, triángulos e imagen en las seis series. Una superficie de color de un solo canal en lugar de cuatro pidió 48 MiB menos en PC y 12 MiB menos en el perfil de teléfono. La intervención en las dos superficies duplicó esas cifras. Al volver al formato inicial también volvió la reserva. Son tamaños pedidos al controlador. La memoria física y los tiempos del dispositivo siguen por medir.

### Segundo control en Tortuga

En la serie inicial las 24 vistas conservaron la imagen, pero en tres de ellas cambió el trabajo de sombra entre las cuatro lecturas. En Tortuga de día en PC, las llamadas fueron 199 / 199 / 264 / 198. Con lluvia fueron 209 / 209 / 259 / 208 en PC y 174 / 174 / 230 / 173 en el perfil de teléfono. Descarto esos tres contrastes para comparar comandos de dibujo.

Repetí las seis vistas de Tortuga con `AISLA_894=1 COLOR=0`. Antes del ensayo el mismo motor hizo ocho dibujos sin cambiar el formato, con idénticas peticiones de renovación. Sin tocar la textura, con lluvia la sexta pasada admitió una pieza más en la sombra guardada, de 52 a 53 en PC y de 58 a 59 en teléfono. En ambas apareció una copia adicional. Coincide con el umbral inicial de seis de `valle3d/fuente/sombras.js:19–37`. En seco no pude reproducir esa admisión en el control. Los 48 dibujos de control conservaron los píxeles.

Después del control, los cuatro formatos de cada vista pidieron las mismas llamadas y triángulos. En PC fueron 199, 208 y 198 llamadas para seco, lluvia y noche. En teléfono fueron 150, 173 y 166. Cero píxeles distintos al cambiar y restaurar el formato en los 18 pares. Para comparar trabajo uso las seis repeticiones de Tortuga junto con las 18 vistas originales de los otros tres mapas. El resultado mide la reserva solicitada y el dibujo en este navegador, sin estimar una mejora de milisegundos en equipo real.
