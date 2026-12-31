# 845 · Las cuatro que anidan

Lote 31, grupo B, punto 9. Las cuatro tortugas marinas que anidan en El Salvador suben a dejar sus huevos, cada una en su temporada, con su caparazón y su talla. Lámina 23 en `docs/pulido-visual/mapa-tortuga/mas-pro/`.

## Quién viene y cuándo
| | Nombre | Temporada en el mapa | Cómo se la reconoce |
|---|---|---|---|
| Golfina | Lola | Todo el año; de mayo a octubre es la que más viene | Verde oliva, casi redonda, con seis o siete placas a cada lado |
| Carey | Ámbar | Del 15 de abril al 15 de octubre | Carey con rayos de ámbar, placas encimadas, orilla de sierra atrás y pico angosto |
| Prieta | Canela | De noviembre a marzo | Casi negra, con rayos cafés, caparazón en gota |
| Baule | Luna | De noviembre a febrero, unas veintitrés noches al año | Enorme, sin placas: siete quillas, lunares blancos y la mancha rosada de la frente |

De dónde salen las fechas:
- **Golfina**: anida todo el año, sobre todo de mayo a octubre, con el pico en agosto y septiembre. Hasbún y Vásquez, *Sea Turtles of El Salvador*, Marine Turtle Newsletter 85 (1999), https://www.seaturtle.org/mtn/archives/mtn85/mtn85p7.shtml
- **Carey**: de mediados de abril a mediados de octubre, con el pico en junio y julio; prefiere la arena junto a las matas. Liles y otros, *Endangered Species Research* 14 (2011), https://www.int-res.com/articles/esr_oa/n014p023.pdf
- **Prieta**: de noviembre a marzo. https://www.elsalvador.com/noticias/nacional/tortugas-el-salvador-playas-reservas-marinas/1236621/2026/
- **Baule**: esporádica, de noviembre a febrero. Hasbún y Vásquez (1999) y Herrera (2016).
- **Las tallas** guardan la proporción real del caparazón: 65, 82, 85 y 158 cm (`anidan-especies.js: LARGO`).

## Qué hacen (`anidan-dia.js`)
Suben nadando por debajo, asoman, salen a la arena, barren su **cama** con las aletas de adelante, abren el **hoyo** con las de atrás por turnos, **ponen** quietas y con los ojos cerrados (de rato en rato miran), **tapan** y se dan la vuelta para volver al mar. Dura entre seis y nueve minutos. La golfina apisona meciéndose de lado a lado; las demás borran el nido tirando arena.

- **Adelante**, de noche: a las 7:12, a las 9:12 y a las 4:32. La baule, su noche, a las 8:12. La semana del circo no suben ahí: la carpa, su luz y el público quedan encima, y van todas a la de atrás.
- **Atrás**, que es solo de ellas, una cada veinte minutos, también de día. Ahí estaba la golfina vieja, que ya no está. Los días de playa no suben.

Todo sale de la fecha y la hora: no se guarda nada y todos los aparatos ven lo mismo. Al tocarlas levantan la cabeza y contestan con su nombre (`nombres.js: TORTUGAS`).

## Cómo están hechas
- **Un cuerpo para todas** (`cuerpo-de-tortuga.js` y `piel-de-tortuga.js`): sale del de Fluffy, que quedó idéntica, geometría y sombreadores. Cada especie es una ficha: placas, quillas, sierra, cabeza, aletas y cómo se pinta.
- **La aleta se clava**: cada paso fija su punto en la arena y la aleta gira para no soltarlo mientras el cuerpo avanza. La golfina y la carey mueven una y después la otra; la prieta y la baule, las dos a la vez. Por eso cada huella es distinta.
- **La panza se asienta** casi hasta la orilla del caparazón y va arrastrando la arena; en su cama se hunde más. Cada una apoya las aletas al ángulo que le toca por su largo (`anidan.js: ASIENTA`, `apoya`).
- **La huella** marca donde de verdad se apoyó, con el surco de la panza, y se borra del mar para arriba. Es arena hundida: un montón atrás, y una pared clara y otra en sombra **según de dónde da el sol o la luna** a esa hora.
- **La baule** acaba en punta y sus aletas nacen redondas del cuerpo (`nace`, en `ALETAS`).
- **En el agua** llevan el ruedo de espuma y lo que se ve por debajo, los mismos de Fluffy.
- **Se arman por partes**, una en cada cuadro, 45 segundos antes de que salgan; se sueltan cuando su huella ya se borró.

## Para quien siga
- **El camino de adelante** (`PLAYAS.frente`) sale por la poza de enfrente y termina donde ni el letrero de la portada ni el de la tele le caen encima. En `costa.js: DONDE_SUBEN` van los círculos donde no se siembra nada ni deja sargazo la marea: si mueves el camino, muévelos.
- **Un camino con una curva cerrada** hace resbalar las aletas de la baule, que son larguísimas. Lo dice `tests/las_que_anidan.mjs`.
- **En una ventana baja** (1280 × 720) el menú tapa el nido: se la ve de camino y desde la tele.

- **Los segundos del día**: de mediodía en adelante la app los da en negativo (`dia-3d.js: desdeLasDoce`). `cria-llega.js: mueve` los pasa a 0…86 400 para todo lo que vive en el mar. Sin eso, las fotos salían bien y en la app no aparecía nadie.

## Desde dónde se las ve
En la portada y en la tele, en la arena de adelante, a la derecha del menú y del letrero: la baule mide unos 300 píxeles en un monitor de 1920. Su toma de cerca, su hora y su letrero para la tele están en `valle3d/fuente/tortuga/anidan-tele.js`. Está escrito y sin conectar: falta que el paseo de la tele lo lea (`actos.js: anota`).

**Nadie las molesta**: a esas horas ningún oso pasa por su camino ni hay farol encima. Se miró en la app compilada, con veintitrés fechas, incluidas las fiestas.

## Qué se midió
`tests/las_que_anidan.mjs`: un año entero de visitas sin que dos se encimen; la aleta apoyada queda entre 1 y 7 cm dentro de la arena; la aleta apoyada resbala menos del 42 % de lo que avanza el cuerpo; nada gira a más de 0.4 radianes por segundo; Fluffy les pasa a más de 200 m. De 13 000 a 18 000 triángulos cada una, y nunca hay más de una por playa. Descarga común del mapa: 102.0 KB de 120. Lo más pesado del mapa sigue siendo la maqueta en las uvas: 3.57 M de triángulos de 3.6. Abierta en la app compilada, a 1920 × 925, Lola se ve en su nido y contesta con su nombre.
