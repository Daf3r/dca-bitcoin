# 835 · La arena y las texturas de la tortuga

Lote 31. La textura es la común (`texturas.js`), a la misma fuerza que en los otros mapas. Lo que solo tiene este va en `tortuga/texturas-mundo.js`, y una capa con el nombre de una común la reemplaza aquí y en ningún otro sitio.

## Lo que se corrigió después de verla
- **La arena bajo la cabeza y junto al caracol** salía con manchas grises: llevaba la capa del coral. Ahora es arena seca, con sombra suave.
- **La piedra redonda del prado** parecía estrujada: la mitad del relieve.
- **Las conchas y el toldo** cogían una mugre gris de lejos: menos fuerza en lo claro, y la tela sin manchas grandes.

## Nada liso: el barrido pieza por pieza
El dueño lo pidió para todo el 3D: «todo debe llevar una buena textura y verse más pro, sin cosas lisas como tal». Se miró cada pieza de cerca y se corrigió hasta tres veces. Las fotos, con sus vueltas, en `docs/pulido-visual/mapa-tortuga/entrega-3/barrido-*.jpg`.

| Pieza | Qué lleva ahora | Dónde |
|---|---|---|
| Penachos de palmera | Fibras a lo largo de cada hoja, el nervio claro y las puntas secas. `fibra`, un dato por punto, dice por dónde va cada una | `arboleda.js: PENCA`, `flora-suya.js: palmera` |
| Hojas gruesas (mangle, uva de playa, riñonina) | Capa nueva, `hoja`: venas que salen del nervio y verde a manchas. La copa, sin caras de piedra | `texturas-mundo.js`, `costa.js: bulto` |
| La laguna y la orilla de enfrente | En lo bajito se ve el fondo: rizos de arena y la red de luz que tiembla encima | `bajos.js`, `orilla-suelo.js: ESPUMA` |
| La arena de las ocho paradas | Seca, pisada o mojada, según lo alto que quede | `orilla.js: deArena` |
| Los chorros del río | Hilos de agua que caen, con el canto deshecho | `cascada.js` |
| Los escudos azules y crema de la piel | Anillos de crecimiento y rayones, como el carey, sin la miel | `pellejo.js` (`cuero.z` = -0.75) |
| Las gradas del primer campamento | La huella clara y el frente oscuro: se cuentan los escalones | `ladera.js` |
| La fogata | Piedras rodadas, carbón y brasas; antes eran cubos | `vida-de-atras.js` |
| Los cangrejos | Caparazón ancho con granitos, ocho patas dobladas y tenazas | `playa-abajo.js: cangrejo` |
| Las piedras de la orilla | Piedra de coral redonda, con sus copitas | `orilla-plantas.js: porosa` |

**Lo que se queda liso, y por qué**
- **La piel de los osos y de los animales**: lo decidió el dueño.
- **Los ojos, la boca y el hocico de la tortuga**: una textura ahí se lee como mugre.
- **Las islas y los cerros de lejos**: el dibujo cabría en menos de un punto de la pantalla y brillaría al mover la cámara.
- **Los vidrios, la perla y las luces**: su material es ser lisos.

Los triángulos y los dibujos no suben: casi todo es del sombreador, y lo que se rehízo pesa parecido.

## Si se toca una capa
- En lo claro, la fuerza del color se nota el doble. Se mira de cerca **y** a tamaño de portada.
- Una forma que se arma aparte y se pega después pierde su material: hay que pasárselo (`orilla-plantas.js: pega`).
- `seca`, `pisada` y `mojada` van seguidas en la lista: el suelo pasa de una a otra a media cara. Si se mete una capa entre ellas, sale una raya de otra cosa.
- Lo que es una sola pieza con dos materiales dice cuál es cada parte (`m.es('capa', fn)` o `hecho('capa', fn)`). Si no, se decide por el color y se equivoca: un nido de arena salió con grietas de roca.

## Que ningún paquete se quede sin arrancar
Una compilación puede salir sin error y no abrir en el navegador, por un ciclo entre módulos. Pasó una vez con este mapa. `tests/arrancan_los_mapas.mjs` abre los 35 paquetes en un navegador y falla si uno no carga; tarda cinco segundos y va en el CI. **Se corre después de cada compilación, antes de subirla.**

También falla si un paquete principal lleva la librería de 3D entera (`ObjectLoader`). Le pasó a la tortuga: un `import * as T` reexportado arrastraba 58 KB que nadie usaba. Sin eso, y con la playa aparte, el mapa baja 80 KB más que el valle; el tope es 120.
