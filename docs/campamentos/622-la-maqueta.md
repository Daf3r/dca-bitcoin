# 622 · La maqueta que giras

Idea 43 de las cien. El valle entero sobre una mesa: se le da la vuelta completa, uno se acerca y todos siguen en lo suyo, a la hora de siempre.

- [La vuelta completa, de día y de noche](../pulido-visual/maqueta/622-la-vuelta.webp)
- [De cerca: la plaza por tres lados, la cumbre, «Tú», la laguna, la escuela, el teleférico y el andén](../pulido-visual/maqueta/622-de-cerca.webp)
- [Los días especiales: circo, playa, piscuchas, desfile, farolitos, Gemínidas y apagón](../pulido-visual/maqueta/622-dias-especiales.webp)
- [En la app, de noche, en el teléfono y acostada](../pulido-visual/maqueta/622-en-la-app.webp)

## Cómo se llega y cómo se sale
- **«Recorrer el valle» → Maqueta**, el lugar once de la barra. La barra cambia por sus mandos: girar a un lado y al otro, acercar, alejar y **«Volver al valle»**, que regresa al lugar
  donde se estaba. Escape sale primero de la maqueta; otra vez, del recorrido.
- **En el Modo ambiental**, con el botón de los lugares, después de «Girar», o con `/ambiente?lugar=maqueta`. Da la vuelta sola, a 3 grados por segundo; si alguien la mueve, espera ocho
  segundos y sigue. El mismo botón dice ahí «Volver al valle».
- Se entra y se sale con el lienzo fundido, en poco más de medio segundo. Volar desde la portada obligaría a ver el valle recortarse a medio camino. Si se entra y se sale seguido, lo
  enciende el último cambio (`fundido`): antes el primero destapaba el lienzo con la vista vieja.
- **La barra tiene once lugares**: las columnas miden lo mismo mientras los nombres quepan; si no, cada una mide al menos su nombre con 5 px de aire a cada lado y las cortas ceden sitio. Vale con
  cualquier letra.

## Cómo se mueve
| | |
|---|---|
| Ratón | arrastrar gira y levanta; la rueda acerca hacia donde está el puntero |
| Dedo | arrastrar gira; dos dedos acercan |
| Teclado | ← → giran, ↑ ↓ suben y bajan, + y − acercan y alejan |
| Botones | un toque da un paso; apretados, siguen |

- Las teclas y los botones arrancan y frenan suave, como un resorte. Al acercarse se va hacia el lugar que se tiene delante (`SITIOS`); al alejarse, vuelve al centro.
- **La cámara nunca queda dentro de nada.** `techos` guarda, cada pocos metros, lo más alto que hay (casas, árboles, el tren, el cable, un oso) y la cámara pasa por encima. Lo más cerca
  es ver un osito a la quinta parte de la pantalla.
- `node valle3d/camara-maqueta.mjs` comprueba las dos cosas: la velocidad de cada gesto, y en qué cae la cámara en mil sitios al azar. En 3,900 posiciones, con «Tú» a tres alturas y
  también en Navidad, nunca quedó dentro de nada; lo más cerca, a un metro de un pino.
- En el Modo ambiental ↓ sigue llevando a los mandos, que es como se llega a ellos con el control; las otras flechas mueven la maqueta y no la luz.

## Qué es de la maqueta y qué es del valle
**Es el mismo valle**, no una copia: los osos, el tren, el teleférico, los animales y lo que pasa ese día. Se arma la primera vez que se abre y al salir todo vuelve a su sitio.
- **El corte** (`maqueta-corte.js`): 204 × 220 metros con las esquinas redondas. El suelo se parte por la línea; un árbol o un sillar que no cabe entero no está, así que nada sale
  cortado por la mitad. El canto enseña la tierra por capas y el agua como resina.
- **El tren sale de una peña** en el borde del poniente, con su túnel, su bosquecito encima y su corte de piedra. No desaparece en el aire.
- **El cielo** (`maqueta-cielo.js`): nubes de algodón que dan vueltas sobre la cumbre. Con lluvia llegan tres más y llueve solo sobre la mesa. Los cohetes de Nochebuena estallan encima.
- **La isla del faro va en su propia pieza**, más cerca que en el valle (`maqueta-faro.js`): de noche su luz barre la mesa, y con cada bloque da su destello. Al salir vuelve a su sitio.
- **Lo que no cabe en una mesa se guarda**: el cielo, los cerros, el espejo del lago y la montaña que sigue. La luna y las Gemínidas tampoco salen, pero la familia que
  las mira sí está en el prado.
- **La mesa y el cuarto**: tablas de madera y una pared lisa con luz, que cambia con la hora (`cuarto`, en `horas.js`): crema de día, durazno al atardecer, azul hondo de noche y azul gris
  claro con lluvia. De día, la hora del Modo ambiental va en tinta oscura para que se lea sobre el crema.
- **El agua es resina**, con destellos finos y sueltos. Un brillo ancho dejaba una mancha blanca al mirarla desde el poniente.
- **El camino bajo la torre de la cumbre es la mitad más ancho en la maqueta** (`camino.js: ensancha`). De cerca y desde abajo se veía angosto y torcido, como una cinta. En la portada no
  cambia: solo se ensancha con `uMesa`.

## Que quepa en cada pantalla
La distancia no es fija: `mirada` calcula la más corta con la que cabe la pieza entera entre lo que dejan libre el cartel y la barra. La página le dice cuánto es (`maqueta-3d.js: margen`).
- A lo ancho cabe también la isla del faro, con 24 px de aire sobre la barra.
- Si el cartel llega hasta la isla del faro (1440 × 900, 1024 × 768 o el teléfono acostado), se abre un poco más de esquina, hasta que queda a su derecha con 24 px de aire (`llegada`).
  Al cambiar el tamaño de la ventana se acomoda igual, salvo que alguien ya la haya girado.
- De pie, la pieza toma casi todo el ancho y va al centro entre el cartel y la barra; si los botones van en columna, baja lo justo para que no pisen el lago. El faro se ve entero al girar.
- Con el dedo, el cartel dice «Dale la vuelta con el dedo y acércate con dos dedos».

## Decisiones
- **El director del Modo ambiental no va solo a la maqueta**: el paseo encadena vuelos, y un fundido a una mesa lo rompería. Se va a mano y a los dos minutos el paseo sigue.
- La ventanita que queda encima de otras ventanas no la lleva: ahí no hay cómo girarla. Se queda en la plaza.
- Solo existe donde hay valle en 3D. Con el dibujo no aparece, igual que el recorrido.
- El sonido es el del valle, el mismo que en la portada.

## Dónde está cada cosa
`valle3d/fuente/maqueta.js` la arma y lleva su cámara; `montar.js` solo la llama (`maqueta: { prepara, sola, mueve }`). En la app, `maqueta-3d.js` tiene los mandos, las teclas y el fundido; lo
usan `recorrido.js` y `ambiente-3d.js`. La prueba es `tests/la_maqueta.mjs`; en el CI va en tres
partes, de una en una, porque sin tarjeta gráfica el primer cuadro de la maqueta tarda unos diez segundos.

**Falta probar en aparatos de verdad**: los dos dedos en el iPhone, y si ahí va pareja ([623](623-la-maqueta-ligera.md)).
