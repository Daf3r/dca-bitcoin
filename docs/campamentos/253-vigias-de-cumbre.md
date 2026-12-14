# 253 a 257 · Vigías de cumbre

Una compra pequeña también mueve el paisaje. El equipo acompaña las paradas calculadas en [Paradas a tu ritmo](258-paradas-a-tu-ritmo.md). Los refugios permanentes y el historial de ascensos mantienen su significado.

## 253 · La ropa cuenta dónde se estuvo

El guía lleva en la montaña y en la pista de Resumen la ropa de la última llegada real. La mochila naranja sigue ayudando a encontrarlo. El uniforme de una estación futura se puede descubrir al llegar, aunque quede muy lejos la siguiente bandera grande.

| Lugar | Equipo |
| --- | --- |
| Salida | Sombrero de fieltro, chaqueta naranja y tirantes |
| Faro del lago | Impermeable amarillo con cuello azul y gorra de farero |
| Molino del río | Pañuelo de lunares y peto de trabajo |
| Paso del pinar | Visera de estación y pañuelo rojo |
| Jardín de cristal | Sombrero con flor y delantal |
| Nido de nubes | Boina con pluma y bandolera de observación |
| Teleférico | Parka y gafas de nieve |

`trajeDeRuta` consulta la última visita que ya reconstruye el libro en el dispositivo. Una venta no le quita al oso lo ganado. Cambiar una compra rectifica también la ruta. El eco y la película mantienen la silueta que ya tenían para no atribuirles el equipo de hoy.

Los siete cortes se dibujan dentro de `CAJA_TU`. Comparten trazos y suman uno de ribete. Siguen presentes la cuerda, el piolet, los parches, la flor de aniversario, el tecomate y el capote. El gorrito de cumpleaños sustituye al tocado del lugar. La carpa y la mochila de espaldas se imponen a la ropa al descansar.

Prueba reproducible con `node tests/trajes_del_valle.mjs`. Recorre 38 aportes ficticios, la llegada antes de que haya ritmo estimado, una salida, las seis visitas, los límites de los trazos en tres escalas y el cumpleaños.

## 254 · Equipo del guía

**Resumen → Equipo** presenta el muelle y los siete trajes. Al elegir uno, el guía muestra el corte junto al lugar que lo inspira. En diciembre y hasta Reyes hay guirnaldas. Los botones de muestra se quedan quietos, también mientras saluda el guía ampliado.

- Se pueden mirar todos. El visto identifica la ropa en uso. Si falta visitar un lugar de la ruta, «Ver parada en Metas» abre directamente su distancia y devuelve al mismo botón al cerrar.
- «Vestir al guía» cambia tres trazos en la montaña y actualiza la miniatura. No reinicia el paisaje. La elección se descarta al recargar o al conseguir otra llegada. «Automático» recupera al instante el traje de la última visita.
- El diálogo se genera al abrir y al cerrar se desmontan las figuras. Las flechas izquierda y derecha recorren los trajes. Inicio y Fin llevan a los extremos. Escape permite deshacer una prueba.
- `node tests/vigias_de_cumbre.mjs` recorre el diálogo con datos inventados a 320, 390 y 1360 px. Incluye lector, letra grande, teclado, regreso desde Metas, efectos apagados, auditoría con axe y cambios de historial sin peticiones de escritura ni preferencias nuevas. También se revisó el teléfono acostado a 844 × 390.

## 255 · Tres señales desde la cima

Al acabar la subida inicial, el mayor avista al guía con un catalejo. El del mameluco levanta una banderita y el pequeño alza las patas. El guía les contesta en el sendero. Al anotar una compra, el relevo espera al final del salto. Si solo cabe un oso, hace los tres papeles. Si no caben los brazos, dibuja un corazón contra el pecho.

La señal de cada vigía usa el mismo trazo de brazos durante poco más de un segundo. Se restaura al cambiar de turno, al volver a subir o al interrumpir el gesto. La montaña conserva su número de nodos, sin bucle de dibujo ni mediciones de posición. Solo se activa con todos los efectos, sin movimiento reducido y con la montaña a la vista. Respeta el descanso, las Gemínidas, la puesta de sol y los actos de medianoche.

Además de los contornos que revisa `tests/trajes_del_valle.mjs`, `tests/vigias_de_cumbre.mjs` observa los tres cambios al simular una subida con compra. Verifica las patas del guía, el recuento de elementos, la restauración de los trazos, una cancelación y el caso sin efectos. Se miraron las tres fases a 320, 390, 844 y 1440 px con datos de prueba.
