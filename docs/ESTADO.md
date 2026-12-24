# Estado del proyecto (24 dic 2026)

Una página para seguir sin leer todo lo demás. Las reglas están en [CLAUDE.md](../CLAUDE.md) y el detalle, en [el índice](indice.md).

## Qué quedó listo
- **Los cuatro lotes de la versión nueva, en `main`**: campamentos 464 a 501, PR 244, 245, 246 y 247.
- **Toda la app en 3D**: la portada, el modo TV, la película, el Modo ambiental, la entrada, los iconos y cada tarjeta, ventana y lámina. La lista, con lo que se revisó y cómo: [todo-en-3d.md](todo-en-3d.md).
- **Más ligero**: en el monitor de 240 Hz el valle pasó de 134 a 200 cuadros por segundo con el lote 1, y el lote 3 dibuja un tercio de los triángulos. El iPhone 15 Pro Max va a 59.

## Qué se decidió, y por qué
- **El 3D viene encendido donde hay tarjeta gráfica**; el dibujo SVG queda solo de respaldo. Lo pidió el dueño: «FULL 3D, y no SVG como antes». [499]
- **Nada nuevo se dibuja en SVG**: un lugar es una foto del valle; un osito, un retrato; un objeto, una pieza modelada. Así todo tiene la misma luz y el mismo material. [496, 500]
- **No se tocan los cálculos ni los datos** al cambiar cómo se ve algo.
- **Los PR van por lotes**, y cada uno se mezcla con su CI en verde: cuida los minutos gratis de GitHub.
- **El dueño usa la app en su portátil, a 1920 × 1080**: lo nuevo se mira primero ahí. En el teléfono casi solo anota.

## Qué falta
- Medir los cuadros por segundo del lote 3 en el PC del dueño («Tu cuenta» → «Medir este aparato», con el cargador puesto).
- Oír el sonido del valle: nadie lo ha escuchado todavía.
- Pedir antes la foto de la entrada: desde que es una foto, su Lighthouse bajó de 99 a 90–92. [499]
- Lo que solo puede hacer el dueño: [pendientes.md](pendientes.md). De las cien ideas, lo que queda está en [proxima-version.md](proxima-version.md).

## Lo que sigue: las cuatro pestañas
**Meta**: repensar Resumen, Gráficos, Historia y Movimientos: qué es lo principal de cada una, en qué orden va y cuál es la mejor manera de contarlo, sin repetir. Palabras del dueño: «no solo rehacerlo, sino pensar una mejor manera de representar todo, más ordenado jerárquicamente», con permiso para eliminar lo que se rehaga mejor.
- **Punto de partida**: la propuesta [El orden nuevo de las pestañas](https://claude.ai/artifact/CX4k35mTyBws6HwFLosstq): de 29 tarjetas a 16 (Resumen de 9 a 4, Gráficos de 8 a 6, Historia de 9 a 3, Movimientos se queda en 3). **El dueño la aprobó el 24 dic 2026.**
- **Van dentro** las ideas 84 (las casitas de tus wallets) y 77 (cómo se forma tu promedio).
- **Cómo**: una pestaña por paso, con 1 o 2 agentes como mucho, y capturas antes de seguir con la siguiente. Los cálculos y los datos no se tocan.
- **Terminado** cuando cada pestaña se entiende de un vistazo a 1920 × 1080 y en el teléfono, no se perdió ningún dato, y pasa la «Definición de terminado» de CLAUDE.md.

## Los lotes que faltan
Lo pidió el dueño el 24 dic 2026: las 59 ideas que quedan van por lotes, **una sesión por lote**. El reparto es una propuesta: él puede cambiar el orden cuando quiera. Qué es cada idea está en [proxima-version.md](proxima-version.md).

| Lote | Qué es | Ideas | Ojo |
|---|---|---|---|
| 5 | Las cuatro pestañas | 77 Mira cómo se forma tu promedio · 84 Cada wallet tiene su casa | En curso. Orden aprobado el 24 dic 2026 |
| 6 | Abrir más rápido, la entrada y la tele | 31 La calidad se ajusta sola · 32 Primero la plaza · 98 El portón se abre · 19 El valle en 3D en la tele · 49 El calendario 2027 | Primero lo que aligera, porque los demás lotes añaden cosas al valle. La 19 se mide antes en la tele de verdad. La 49 va aquí porque es el calendario de 2027 |
| 7 | Anotar y subir | 7 La cámara te acompaña · 8 La noche en la parada · 94 El recibo sale de la caja · 54 El cartero trae los avisos · 55 Un compañero para la subida · 86 Cada farol, una semana | Lo que se ve al guardar una compra |
| 8 | El cielo y las estaciones | 10 Verde en invierno, dorado en verano · 11 Noche de Gemínidas · 12 Verano en la laguna · 13 Luna llena · 40 La noche que se va la luz · 100 Los menús cambian con la estación | La 10 conviene antes de mayo, cuando reverdece |
| 9 | Lugares nuevos | 64 La isla del faro · 82 El faro late con cada bloque · 65 La cueva detrás de la cascada · 39 Un día en la playa · 70 La vista desde arriba · 56 La montaña siguiente | La 82 necesita el faro de la 64 |
| 10 | La cámara y los paseos | 43 La maqueta que giras · 63 Las pestañas son lugares · 68 Súbete al teleférico · 71 A la altura del gato · 33 Un paseo en globo | La 63 parte del orden nuevo de las pestañas |
| 11 | Tu casa y la familia | 50 Tu casa por dentro · 51 La cápsula del tiempo · 52 Los oseznos crecen · 22 El osito de cada quien · 53 La pizarra del domingo · 75 El mural de la escuela |  |
| 12 | Pasa algo en el pueblo | 6 Una obra que dura un mes · 34 El tren trae visitas · 37 Regateo en el mercado · 38 Barquitos de papel · 74 El huerto de la abuela · 41 Llega el circo |  |
| 13 | Las fiestas que faltan | 27 El desfile con sus trajes · 28 Los farolitos de septiembre · 29 Noches de cuento · 30 Flores y palmas · 35 El cine proyecta tu película · 36 Concurso de piscuchas | La 30 es de mayo; la 27 y la 28, de septiembre |
| 14 | Gráficos y Resumen | 78 Los farolitos del lago · 79 El reloj del precio · 80 La luna del halving · 83 La mesa del guía | Antes de la 83, mirar si aún hace falta con el Resumen nuevo |
| 15 | Jugar y compartir | 42 ¿Dónde está el gato? · 46 Pesca en la laguna · 47 La rockola del pueblo · 23 Un clip para tus historias · 24 La foto del día · 25 Postales que respiran · 48 Stickers del pueblo |  |

**Al cerrar un lote**, en este orden:
1. Todo probado («Definición de terminado» de CLAUDE.md), subido a su rama, y cada idea hecha marcada en proxima-version.md con su campamento.
2. Esta página al día: qué quedó listo, qué se decidió, qué falta y el lote que sigue; el cerrado sale de la tabla.
3. El PR, solo si el dueño lo pide. La sesión nueva parte de `main` si el lote ya se mezcló; si no, de la rama del lote.
4. Se abre una sesión nueva para el lote que sigue, con el encargo de leer esta página y CLAUDE.md, y se le da el enlace al dueño.

## Páginas aprobadas
[El valle en 3D](https://claude.ai/artifact/W4is3bmY2wXen8ew9jMbry) · [Las ideas](https://claude.ai/artifact/6fZdaqmxhe7ZVmjr9GK6GL) · [Los menús](https://claude.ai/artifact/Kfs9WgLw76WRm2CAU4oCoo) · [Los osos del valle](https://claude.ai/artifact/EfeqiWtq6ZV32hTKcF65GF) · [Avance](https://claude.ai/artifact/LehnZETRr6KnDre6dc55WJ). Son privadas: solo las abre la cuenta del dueño.
