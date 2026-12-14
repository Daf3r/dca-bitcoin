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

## 256 · Encuentro en el puesto de señales

En **Resumen → Equipo → Cima** se puede saludar a los tres juntos o tocar cada peluche por separado. El mayor mueve el catalejo, el del mameluco agita la bandera y el pequeño ofrece un corazón. Las patas sujetan cada objeto en su posición. De vuelta a Equipo se mantiene el traje que se estaba probando.

La postal toma su hora del valle. El sombrero de palma, la lluvia bajo la lona, las fiestas, los faroles al ocaso, las mantas para el sueño y las Gemínidas tienen dibujos propios. Del 1 de diciembre al 6 de enero hay guirnaldas. La lluvia de estrellas y el sueño conviven con ellas. Las doce en Nochebuena y fin de año llevan flores de luz. En la montaña también hay un relevo de día, a los minutos 02, 12, 22, 32, 42 y 52. Comparte el reloj del valle y deja libres los gestos que empiezan tres minutos después.

- La ilustración ampliada se pide al entrar en Cima. Los dibujos y el observador de la luz se retiran al salir. Al apagar los efectos o pedir movimiento reducido, una respuesta estática y un mensaje breve conservan la interacción.
- La visita usa tres botones sobre la ilustración. Se pueden enfocar y activar con espacio o Intro. En un teléfono acostado los mandos se sitúan a la derecha para ver el saludo completo.
- Las pruebas de dibujo recorren 1.440 minutos y diez escenas. En navegador se verifica que el recurso se descargue al entrar, que los tres botones respondan, que la hora actualice el dibujo y que Escape devuelva el foco. El diálogo también se revisó con letra ampliada.

## 257 · La expedición completa

Pruebas de integración con los refugios y gráficos ya incorporados y con el itinerario de las compras, sin desplegar.

| Comprobación | Resultado local |
| --- | --- |
| `node tests/trajes_del_valle.mjs` | Siete cortes, escala, relevo, calendario y escenas |
| `node tests/vigias_de_cumbre.mjs` | 390 y 1360 px con administración, 320 px con lector y letra grande. Teclado, axe, foco, cierre y vuelta al vestuario |
| Banco de rendimiento · selección de siete escenas | Dentro de los límites de elementos y animaciones en día normal, Nochebuena, cena, cohetes, dos días con las tazas y la tele |
| Día normal en la integración | 836 elementos en la escena y 31 en el grupo de los osos |
| Tele de Nochebuena | 11 animaciones a la vista de un máximo de 24 |
| Revisión visual | Retrato, ventana apaisada, mediodía, dos luces, Navidad, medianoche, lluvia de estrellas, sueño, fiesta patria y respuesta de los tres |

Se grabaron seis escenas en el navegador con datos de ejemplo. Se recorrió el tiempo de las animaciones de la lámina a 24 fotogramas por segundo para la película de 18 segundos. Esta cadencia es de exportación, no una medición de rendimiento. Quedan para los aparatos reales el tacto, el ahorro de batería y los lectores de pantalla.

### Espacio del guía y duración del saludo

La miniatura vestida mide 46 px de ancho. En el mapa de etapas la orilla opuesta reserva media miniatura, los 5 px entre pasos y un píxel para redondeo. El cálculo vale con el refugio en cualquiera de los dos lados. El prado de la pantalla ambiental conserva su escala independiente.

Al abrir Equipo se reproduce un saludo de 0.68 s una sola vez. La respiración de 4.8 s comienza cuando acaba el gesto. El bloque 39b comprueba los dos tiempos, el retraso y las repeticiones. El bloque de etapas comprueba el paso por el centro con 320 px y letra muy grande.
