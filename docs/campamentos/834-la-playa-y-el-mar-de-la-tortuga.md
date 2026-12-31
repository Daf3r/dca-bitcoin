# 834 · La playa de atrás, el arenal y el mar de la tortuga

Lote 31, tercera entrega. Lo que se ve al ir a la playa, el centro de la portada y el agua de todo el mapa.

## La playa de atrás
Se mira desde la arena: el mar que rompe a los pies y la tortuga entera de costado, con su aleta de atrás en el agua (`tortuga/mundo.js: VISTAS.playa`, una para monitor y otra para teléfono).

- **Un mar propio** (`tortuga/mar-de-atras.js`): se le ve la arena del fondo en lo bajito, la ola llega, deja la espuma, y la espuma se deshace en encaje. Donde se retira, la arena mojada refleja el cielo. En los otros mapas la playa sigue con las olas de antes (`olas-playa.js`).
- **La espuma no es una red**: son huecos redondos de tamaños distintos que se la comen según su edad (`mar-de-atras.js: POROS`, `espumita`). Recién rota es un cordón de burbujas chicas; al irse se estira, se adelgaza y se abre, y mar adentro quedan jirones con el color del agua. El tamaño del dibujo es fijo: si se escala con algo que cambia de punto a punto, salen líneas de nivel.
- **El agua devuelve el cielo**: el reflejo va corrido a los lados, sin filos, y al atardecer el agua de cerca se tiñe con `uNiebla` y `uNieblaSol`, que ya siguen la hora.
- **La golfina** lleva sus trece placas y las veintidós del borde, cada una su pieza (`tortugas-de-orilla.js: caparazon`), y aletas largas con escamas. Es la misma de su parada y de la laguna.
- **Los correlimos** guardan casi un metro entre ellos a cualquier hora; antes se metían uno en otro.
- **Se pide al salir de la portada** (`tortuga/playa-tortuga.js`, 18 KB, con `atras-tarde.js`): la ola, la golfina, los correlimos, la red y la fogata no se ven desde ahí. Al volver se guardan cuando la cámara ya llegó, nunca antes. Lo que hace «Tú» en las paradas de la orilla (`en-su-parada.js`) viaja igual, con la orilla.
- **Los letreros dicen lo de este mapa**: arena clara y no de volcán, y «Las salinas» donde el valle tiene milpa, con su mes (`mapa.js: PARCELA`, `dia-3d.js: cartelDeMilpa`).
- **La malla va unos centímetros por encima del espejo común** y sube más donde se aleja de la orilla: a ras, con la cámara bajita, el espejo la tapaba a parches.
- **La golfina no se corta con el nido**: al darse la vuelta sube un poco (`vida-de-atras.js: alza`), porque el borde de la cama le partía las aletas.
- **Con lluvia la fogata se apaga**, y de noche el agua se oscurece con el cielo: el turquesa de día ya no brilla a las ocho.
- **Vida** (`tortuga/vida-de-atras.js`): una golfina que sube, pone su nido y vuelve al mar en diez minutos de reloj, con su huella y su hoyo; ocho correlimos que corren delante de la ola; una red entre dos palmeras, un canasto con dos flotadores, dos troncos, y una fogata que se prende al caer la tarde y se apaga cuando el pueblo duerme. El día de playa, todo eso deja el sitio a la gente (`playa-gente.js: suyo`).

## El arenal de en medio
Entre el sendero y la escuela había mucha arena pareja. Ahora hay tres rincones, y arena limpia entre ellos (`tortuga/arenal.js`):

1. En la loma, dos matas de avena de mar que peina el viento.
2. Junto a la escuela, **el nido que alguien señaló**: su cama de arena, seis estacas con soga y banderitas, y una tabla con una tortuga, sin letras.
3. Detrás de la cerca, el tronco que dejó la marea, con la raíz al aire y dos flotadores enredados.

Van donde no pasa nadie. Para saber qué sitio está libre: `flora-suya.js: SUYA.estorba(x, z, radio, alto)`.

## El mar
`tortuga/bajos.js` hace una hoja de 168 × 136 puntos que dice a qué distancia queda la tierra: 1 en la orilla, 0 a unos treinta metros. El agua la lee una vez por punto y de ahí sale todo:

- **Claro y turquesa sobre la arena, hondo afuera.** Alrededor de la costa, de la isla del faro y de la tortuga, y en cuatro bancos que no llegan a asomar (`BANCOS`). Lo hondo va a franjas anchas, no de un solo azul.
- **Manchas de coral** donde el agua es media: ni en la orilla ni en lo hondo.
- **Una línea de espuma donde toca su cuerpo**, también en las dos aletas de atrás, con su sombra en el agua. Sale de la misma cuenta que dibuja los costados (`deElla`): si cambian los costados o esas aletas, se cambia ahí.
- **De día refleja menos el cielo**: el amarillo del horizonte la volvía gris verdosa.
- La raya entre el espejo y el mar abierto (`lejania.js: marAbierto`) se funde a cualquier hora.

El gancho nuevo es `mundo.js: MAR.propios(uniformes)`: lo que el agua de un mapa quiere leer de más. Los otros mapas no lo tienen y su agua no cambia.

## Dos arreglos de la portada
- **El letrero de la escuela** se lee entero: las conchas van por fuera (`tortuga/escuela-ola.js`).
- **El pesebre del 24** ya no le tapa el pecho a quien atiende detrás: cada mapa dice dónde nace y de qué tamaño (`donde-nace.js: NACE`, `TALLA_NACE`).
