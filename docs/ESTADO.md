# Estado del proyecto (24 dic 2026)

Una página para seguir sin leer todo lo demás. Las reglas están en [CLAUDE.md](../CLAUDE.md) y el detalle, en [el índice](indice.md).

## Qué quedó listo
- **Los cuatro lotes de la versión nueva, en `main`**: campamentos 464 a 501, PR 244, 245, 246 y 247.
- **Las cuatro pestañas, repensadas** (lote 5, campamentos 502 a 505, PR 248, en `main`): Resumen de 9 tarjetas a 4, Gráficos de 8 a 6, Historia
  de 9 a 3 y Movimientos en 3. Van dentro las ideas 77 y 84. Ningún dato se perdió: cada documento dice a dónde se fue lo demás.
- **Abrir más rápido, el portón y el calendario** (lote 6, campamentos 506 a 508, PR 249, en `main`): el valle llega antes y ajusta su calidad solo;
  la entrada es el portón del valle, que se abre al poner la contraseña; y el almanaque trae el calendario de 2027 para imprimir. Ideas 31, 32, 98, 49 y 19 (esta ya venía del 495).
- **Anotar y subir** (lote 7, campamentos 509 a 515, PR 250, en `main`): al guardar sale el recibo y la cámara sube contigo; cada farol es una
  semana; se elige un compañero; el día que llegas a una meta se acampa ahí, y los avisos los trae el cartero. Ideas 7, 8, 54, 55, 86 y 94.
  Y «Resultado», en Gráficos, es un lago: la barca flota a la altura de lo que vale el saldo. Lo pidió el dueño ese día. [515]
  El tablón de Doomsday se quitó de la plaza (tapaba al cartero); las estampas siguen en Historia. [501]
- **El cielo y las estaciones** (lote 9, campamentos 530 a 535, PR 251, en `main`): el suelo reverdece en mayo y se dora de noviembre a abril; la luna llena de plata, con serenata;
  las Gemínidas desde el prado; la noche que se va la luz; el Sábado de Gloria y la canícula en la laguna, y las tarjetas con lo de cada época en el borde. Ideas 10, 11, 12, 13, 40 y 100.
- **La orilla** (lote 8, campamentos 516 a 522, rama `claude/lote-8-la-orilla`): las paradas son un paseo al otro lado del lago, con seis lugares y los hitos de 4M y 4.5M. Al guardar una compra
  se ve caminar a «Tú» allá, y ahí se acampa la noche en que se llega. El mapa de metas se repartió: el ritmo en Resumen, la simulación en Gráficos, las postales en Historia y las cumbres en «Tus metas».
- **Tu casa y la familia** (lote 12, campamentos 570 a 575, PR 253, en `main`): la escuela, donde los oseznos se miden y pintan un mural cada mes; la pizarra del domingo;
  cada quien sella su carta y el día que se abre la desentierran bajo la ceiba; cada persona escoge su osito, su ropa y su casa; y se entra a la cabaña, con un recuerdo por meta. Ideas 22, 50, 51, 52, 53 y 75.
- **Pasa algo en el pueblo** (lote 13, campamentos 540 a 546, PR 252, en `main`): una obra que dura un mes (la biblioteca), el huerto de la abuela, el circo, las visitas
  del tren, el regateo del sábado y los barquitos de papel. Ideas 6, 34, 37, 38, 41 y 74. Y una regla nueva del dueño: todo lo que se mueve en 3D se mide y se mira en movimiento, y nadie queda encima de nadie. [546]
- **Las fiestas que faltan** (lote 14, campamentos 580 a 585, rama `claude/lote-14-fiestas-que-faltan`): los farolitos de Ahuachapán, el desfile del 15 con trajes típicos y banda de paz, el concurso
  de piscuchas, las flores y palmas de Panchimalco, las noches de cuento (26, y se leen en la app) y el cine, que proyecta el libro sin una cifra. Ideas 27, 28, 29, 30, 35 y 36.
- **Lugares nuevos** (lote 10, campamentos 550 a 555, rama `claude/lote-10-lugares-nuevos`): en el lago hay una isla con su faro, que da un destello con cada bloque; detrás de la cascada, una cueva con un cristal por
  campamento; tocando la cumbre uno se sienta con los tres y ve la montaña que sigue; y detrás del puente hay una playa a donde el pueblo se va en tren en Semana Santa y en agosto. Ideas 64, 82, 65, 70, 39 y 56.
  De la 56 está hecho lo que se ve; el viaje en tren y el valle nuevo quedan diseñados y esperan tres decisiones del dueño. [555]
- **Toda la app en 3D**: la portada, el modo TV, la película, el Modo ambiental, la entrada, los iconos y cada tarjeta, ventana y lámina. La lista, con lo que se revisó y cómo: [todo-en-3d.md](todo-en-3d.md).
- **Más ligero**: en el monitor de 240 Hz el valle pasó de 134 a 200 cuadros por segundo con el lote 1, y el lote 3 dibuja un tercio de los triángulos. El iPhone 15 Pro Max va a 59.

## Qué se decidió, y por qué
- **El 3D viene encendido donde hay tarjeta gráfica**; el dibujo SVG queda solo de respaldo. Lo pidió el dueño: «FULL 3D, y no SVG como antes». [499]
- **Nada nuevo se dibuja en SVG**: un lugar es una foto del valle; un osito, un retrato; un objeto, una pieza modelada. Así todo tiene la misma luz y el mismo material. [496, 500]
- **No se tocan los cálculos ni los datos** al cambiar cómo se ve algo.
- **Cada lote se mezcla en `main` antes de abrir la sesión del siguiente.** Lo hace la sesión del lote, sin preguntar: un PR por lote, contra `main` y con su CI en verde.
  Lo pidió el dueño el 24 dic 2026: «Documenta eso para cada lote deben subir todo a main antes de comenzar la nueva sesión con el nuevo lote». Sustituye a los PR apilados.
  **Excepción, solo por el 24 dic 2026: tres o cuatro lotes a la vez**, para aprovechar el día. El dueño avisa cuándo se vuelve a uno a la vez, y va mirando el límite de uso, que se reinicia cada 5 horas.
  Cómo se trabaja mientras dure: [«Varios lotes a la vez»](#varios-lotes-a-la-vez), más abajo.
- **Las sesiones nuevas se abren con esfuerzo extra alto** (`effort: xhigh` al crearlas). Lo pidió el dueño el 24 dic 2026.
- **Las pruebas largas las corre GitHub.** Aquí, antes de subir: `verificar_todo.mjs rapidas`, los bloques y expediciones de lo que se tocó, y `barrido pestanas`, que el CI no corre. La interfaz
  completa, las expediciones, accesibilidad, el banco y Lighthouse se ven en el PR, que tarda unos 13 minutos; con el CI en rojo no se mezcla. Lo pidió el dueño el 24 dic 2026, para avanzar más rápido.
- **Las sesiones se hablan antes de mezclar** si hay otra abierta en este repositorio, «para no hacer algo que arruine lo ya trabajado».
- **Desplegar en el servidor** lo sigue haciendo el dueño: estar en `main` no cambia la app que usa la familia.
- **El orden de las pestañas**: cada una responde una pregunta, y lo principal va arriba y en grande. La propuesta que aprobó:
  [El orden nuevo de las pestañas](https://claude.ai/artifact/CX4k35mTyBws6HwFLosstq). Se puede quitar una tarjeta si se rehace mejor y no se pierde ningún dato.
- **Los avisos llegan con el cartero solo donde hay 3D**; con el dibujo se abren como siempre. Y el compañero empieza en «Nadie»: lo elige cada quien. [511, 514]
- **El dueño usa la app en su portátil, a 1920 × 1080**: lo nuevo se mira primero ahí. En el teléfono casi solo anota.

## Qué falta
- Medir los cuadros por segundo del lote 3 en el PC del dueño («Tu cuenta» → «Medir este aparato», con el cargador puesto).
- Oír el sonido del valle: nadie lo ha escuchado todavía.
- Que cada quien escoja su osito en «Tu cuenta» → «Mi osito», y que alguien más que el dueño selle su primera carta. [573, 574]
- Probar en la tele de la sala que el valle va fluido (idea 19): ahora baja la calidad solo si le cuesta, y «Medir este aparato» dice en qué nivel quedó. [506]
- Imprimir una hoja del calendario en la impresora de casa, y ver el portón en el iPhone. [507, 508]
- Guardar una compra en el iPhone y ver si el viaje a la orilla va fluido y dura lo justo; y si al tocar el letrero por primera vez hay que esperar. [519, 521]
- Lo que solo puede hacer el dueño: [pendientes.md](pendientes.md). De las cien ideas, lo que queda está en [proxima-version.md](proxima-version.md).

## Los lotes que faltan
Lo pidió el dueño el 24 dic 2026: las 57 ideas que quedaban ese día van por lotes, **una sesión por lote**. El reparto es una propuesta: él puede cambiar el orden cuando quiera. Qué es cada idea está en [proxima-version.md](proxima-version.md).

| Lote | Qué es | Ideas | Ojo |
|---|---|---|---|
| 11 | La cámara y los paseos | 43 La maqueta que giras · 63 Las pestañas son lugares · 68 Súbete al teleférico · 71 A la altura del gato · 33 Un paseo en globo | La 63 parte del orden nuevo de las pestañas |
| 15 | Gráficos y Resumen | 78 Los farolitos del lago · 79 El reloj del precio · 80 La luna del halving · 83 La mesa del guía | Antes de la 83, mirar si aún hace falta con el Resumen nuevo |
| 16 | Jugar y compartir | 42 ¿Dónde está el gato? · 46 Pesca en la laguna · 47 La rockola del pueblo · 23 Un clip para tus historias · 24 La foto del día · 25 Postales que respiran · 48 Stickers del pueblo · y los animales, sueltos | Los animales los pidió el dueño aparte: ver «Los animales, sueltos», debajo de la tabla |

**La orilla, región por región.** El lote 8 hizo el lago y sus cuentas; faltan cinco regiones. Son 36 lugares en
seis regiones, 18 metros por parada, y un hito de 36 metros en cada etapa. Ahí sí se nota una compra pequeña.
- **La base es la página [Paradas en el paisaje](https://claude.ai/artifact/NHvpPZBEFTzvUoHuNieVsw)**: bocetos, la regla del orden, qué pasa con cada función del mapa de metas, el costo medido y el
  plan de siete campamentos. Se lee otra vez antes de empezar una región, porque el dueño la sigue ampliando. En su carpeta `modelos/` van los 20 modelos nuevos; son bocetos y hay que pasarlos a
  `valle3d/fuente`, con la revisión de [LEEME](../valle3d/LEEME.md).
- **Cómo se añade una región**: sus lugares van en un archivo como `valle3d/fuente/lago.js`, con la ficha y las medidas de [517](campamentos/517-la-franja-en-el-valle.md) y [518](campamentos/518-el-lago.md). Las seis van en el orden de la página.
- **Después, una región cada tres meses**, con las fechas que da la página: el bosque antes del 22 mar 2027, el cafetal antes del 5 jul, los talleres antes del 27 sep, el cañón antes del 27 dic y el
  cerro del viento antes de abril de 2028. Cada una se intercala entre los lotes de la tabla.
- **Lo que choca**: la isla del faro (64) con el faro del lago, y la montaña siguiente (56), que también está al otro lado del agua. Se acomodan antes de hacer esas ideas. El globo (33) y la pesca (46)
  encajan en el paseo.
- **El peso**: hasta 320 llamadas de dibujo. En Navidad la página midió 319, sin gorro ni sombra en los osos de los lugares vecinos.

**Los animales, sueltos (lote 16, campamentos 610 a 614).** Lo pidió el dueño el 24 dic 2026: «veo los animales como estáticos […] los pájaros giran en el mismo lugar, sería bueno darle más libertad en la app». Tiene
razón: de las visitas del claro (`visitas.js: SITIO`) solo la venada con su cría llega andando, y en la plaza solo pasean el perro y el gato. Los pericos dan vueltas en una elipse sobre el claro
(`animales.js: bandada`), los demás hacen su gesto en un punto fijo, y al cambiar de visita uno se encoge y el otro crece.
- **Primero se piensa** (también lo pidió él): una tabla con cada animal, de dónde llega, por dónde anda, dónde se para, cómo se va y con quién podría cruzarse. Después se hace.
- **Las aves cruzan el valle**: los pericos llegan volando, van de la milpa a la ceiba y a la laguna, se posan un rato y se van; el torogoz y los zanates cambian de rama.
- **Los de tierra caminan**: el conejo, la ardilla, la gallina, el cusuco y la rana salen del monte, andan, se paran a comer y se vuelven a meter. En la plaza, el gallo y el garrobo también se mueven.
- **De flor en flor**: el colibrí, la mariposa y la abeja recorren el prado, no una sola mata.
- **Nadie aparece ni desaparece encogiéndose**: se entra y se sale por el monte o por el cielo.
- **Lo que se respeta**: todo sale del reloj; una visita a la vez; nadie atraviesa osos, casas ni otro animal; el botón del cuaderno sigue al animal; con «esenciales» y «ninguno», lo de siempre; y se revisa
  en tiras y con `movimiento.mjs`, igual que los osos. Va en un archivo propio, con lo mínimo en `visitas.js`, `mascotas.js` y `animales.js`.

### Varios lotes a la vez
Vale mientras dure la excepción del 24 dic 2026. **La sesión del lote 7 es la que organiza**, por pedido del dueño: sigue los PR y su CI, da el turno para entrar a `main` y abre los lotes que faltan,
**con cuatro sesiones trabajando siempre** (lo pidió así ese día): en cuanto una entrega y solo espera su turno, se abre la siguiente. En marcha: 8, 10, 15 y 16; el 9, el 12 y el 13 ya están en `main`, y el
14 (PR 255) ya entregó. El 10 y el 15 partieron de la rama del 8: uno por su faro y el paseo del lago, el otro por lo que mudó a Gráficos. Una sesión que solo espera su turno o un detalle del CI no cuenta entre las cuatro. Falta por abrir el 11. Lo que falle en el CI lo arregla la que organiza; lo que sea del código de un lote, la sesión de ese lote.

| Lote | Rama | Campamentos | Con quién roza |
|---|---|---|---|
| 8 | `claude/lote-8-la-orilla` | 516 a 529 | Con todos los del lago: es suya la otra orilla |
| 10 | `claude/lote-10-lugares-nuevos` | 550 a 559 | 8: el faro (64 y 82) y la otra orilla (56) |
| 11 | `claude/lote-11-camara-y-paseos` | 560 a 569 | 8 (el viaje de la cámara y el globo) y 16 (el gato) |
| 14 | `claude/lote-14-fiestas-que-faltan` | 580 a 589 | 13 (la plaza) y 9 (la noche sin postes) |
| 15 | `claude/lote-15-graficos-y-resumen` | 590 a 599 | 8 (lo que muda a Gráficos y Resumen) y 9 (la luna) |
| 16 | `claude/lote-16-jugar-y-compartir` | 600 a 614 | 8 (la pesca) y 11 (el gato) |

- **Las demás sesiones no abren otra.** Cada lote parte de la rama del 7, o de `main` si el 7 ya entró, y no toca la rama de otro.
- **Para chocar poco**: lo nuevo va en archivos propios y en los compartidos (`montar.js`, `paisaje-3d.js`, `terreno.js`, `agua.js`, `styles.css`, `index.html`, `app.js`) queda solo la línea que lo llama.
  En esta página cada lote cambia solo su renglón y añade el suyo en «Qué quedó listo». Si dos lotes necesitan lo mismo, se escriben y lo hace uno.
- **Los PR los lleva la sesión que organiza**, no la del lote (lo aclaró el dueño). El lote termina así: trae `main`, recompila `valle-3d.js` (es generado: un conflicto ahí nunca se resuelve a mano), pone su
  entrada de `CAMBIOS` arriba con un `id` mayor que el último, sube todo con sus pruebas locales en verde y avisa con un resumen. La que organiza abre el PR, sigue su CI, arregla lo que salga o se lo
  pasa al lote si es suyo, y lo mezcla con commit de mezcla. **A `main` se entra de uno en uno**, y con el CI en rojo no entra nada. Cuando el lote ya está en `main`, y no antes, archiva su sesión.
- **Todo lo 3D, bien colocado, o no entra.** El dueño, el 24 dic 2026: «todo el modelaje o cosas 3d debe quedar de buena forma no deben quedar como osos encima o raros, etc. el movimiento de las manos acorde».
  El lote dice qué escenas miró y en qué momentos, y la que organiza las mira por tiras, de principio a fin, antes de mezclar.
- **Lo que quede por afinar no detiene el lote**: se apunta aquí debajo, en «Por afinar», y el dueño lo verá en una sesión aparte. Un fallo de verdad (algo roto, un dato mal, una prueba en rojo) sí se arregla antes.

**Por afinar**:
- La orilla sale sola en la tele; en el Modo ambiental todavía no. [519]
- Lote 13: al ir de una escena a otra, a veces una patita roza un instante a otro (de una a cuatro décimas de segundo), según la hora; por ejemplo camino de `cumple`, `clases`, `ensayo`, `arbol` y `desfile`. Dos cabezas se rozan una o dos décimas en `posada` (maestra y globero) y al volver de `cumple` (cartero y panadera). [546]

**Al cerrar un lote**, en este orden:
1. Todo probado («Definición de terminado» de CLAUDE.md), subido a su rama, y cada idea hecha marcada en proxima-version.md con su campamento.
2. Esta página al día: qué quedó listo, qué se decidió, qué falta y el lote que sigue; el cerrado sale de la tabla.
3. El PR del lote contra `main`, sin esperar a que lo pida. Si `main` avanzó, se trae antes a la rama. Se sigue hasta dejar su CI en verde.
4. Si otra sesión trabaja en el repositorio, se le avisa y se le pregunta si algo suyo choca. Después se mezcla en `main` **con commit de mezcla** (ni squash ni rebase:
   así no se rompe una rama que parta de esta) y se comprueba que `main` quedó igual que lo probado. Con el CI en rojo o un conflicto sin resolver no se mezcla.
5. Solo entonces se abre una sesión nueva para el lote que sigue, que parte de `main`, con el encargo de leer esta página y CLAUDE.md y de hacer lo mismo al terminar,
   y se le da el enlace al dueño, con lo que le toca desplegar y mirar. Así hasta que no queden lotes.

## Páginas aprobadas
[El valle en 3D](https://claude.ai/artifact/W4is3bmY2wXen8ew9jMbry) · [Las ideas](https://claude.ai/artifact/6fZdaqmxhe7ZVmjr9GK6GL) · [Los menús](https://claude.ai/artifact/Kfs9WgLw76WRm2CAU4oCoo) · [Los osos del valle](https://claude.ai/artifact/EfeqiWtq6ZV32hTKcF65GF) · [Avance](https://claude.ai/artifact/LehnZETRr6KnDre6dc55WJ). Son privadas: solo las abre la cuenta del dueño.
