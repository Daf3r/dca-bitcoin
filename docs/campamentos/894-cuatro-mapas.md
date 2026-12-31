# 894 · Cuánto cuesta pintar cada mapa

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
