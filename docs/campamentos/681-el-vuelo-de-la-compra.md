# 681 · El vuelo de la compra

Al entrar una compra con la tele puesta, la cámara va hasta «Tú», sale la cifra en grande («Entró una compra», «+42,900 sats», «Ya son 575,602 sats») y vuelve. Cuando llega de vuelta, el letrero ya dice la compra. Son unos 17 segundos: 1.2 en que se va el saldo, 5 de ida, 5 con él y 5 de vuelta.

![El vuelo a cuatro alturas, en el valle y en el reino, de día y de noche](../pulido-visual/680/vuelo.webp)

- **«Tú» anda lo que subió con esta compra.** Se le ve subir de espaldas mientras la cámara se acerca; un poco antes de que llegue se da la vuelta hacia ella. **Cuando sale la cifra ya tiene la patita arriba y abierta**, con los dedos separados y retirada de la cara, y la mece mientras se lee. No brinca (con el saltito, el sombrero se salía por arriba) y no deja de mirar hasta que la cámara va lejos.

![El saludo, cada cuarto de segundo](../pulido-visual/680/saludo.webp)

- **La tabla no cambia mientras la cámara sale**: se quedaría a medio girar a la vista. Cambia a espaldas de la cámara, y al volver dice la compra durante 40 segundos.
- **Dos compras seguidas no repiten el vuelo**: tienen que pasar diez minutos. La segunda solo gira la tabla.
- Con «Esenciales», «Ninguno» o sin 3D no hay vuelo: la tabla cambia y ya.
- Si la cámara andaba de paseo, primero vuelve a la portada. El paseo, el cuadro de la historia y el cierre de las 18:01 esperan a que acabe.

## Desde dónde se mira a «Tú»
«Tú» puede estar en cualquier metro del camino: en el valle son 178 m, en el reino 372 y en el mundo remendado 331. En el boceto la toma se puso a mano para un solo punto. **Aquí está medida para todos**, y la tele no calcula nada: la lee.

- `node valle3d/vuelos.mjs` (`MUNDO=reino`, `MUNDO=remiendo`) prueba cada 2 m unas 528 tomas con rayos contra todo lo levantado y escribe `vuelo-plano.js`, uno por mundo. Tarda entre uno y tres minutos. **Se vuelve a correr si cambia el camino o se levanta algo junto a él.** Desde el [686](686-los-tres-en-el-remendado.md) deja como está el tramo cuyas tomas siguen valiendo y busca de nuevo solo donde algo se puso en medio (con las casitas de los hermanos cambiaron 3 tramos del valle, 2 del reino y 2 del remendado); `--todo` rehace el plano entero.
- Una toma vale si se ve al menos el 95 % de la cara y el 66 % del cuerpo, si la cámara tiene 2.2 m libres alrededor y si el vuelo recto desde la portada pasa a 1.8 m de todo.
- **La cifra no cae sobre la cara de los tres de la cumbre**, estén o no ese rato.
- De las que valen, gana la que más se parece a la que aprobó el dueño, con cielo detrás de la cifra y nada por delante. Cada fila guarda además hasta once tomas de otro lado o de más arriba, para cuando algo que no está en la medida se cruza en la primera: un letrero del camino, que cambia con cada libro, o un oso. Las seis últimas son las que más se apartan de las demás: destapan a quien queda justo detrás de «Tú». Y desde el mismo sitio se le puede dejar del otro lado de la pantalla: la cámara no se mueve, solo mira a otra parte.
- **Los demás salen enteros o no salen.** Al empezar el vuelo se mira quién va a quedar a la vista y se mide su cuerpo completo, con brazos, orejas y pies. Si el borde lo parte, la cámara se abre o se cierra unos grados, corre a «Tú» un poco a un lado, alza la mirada o, si está medido que por ahí no hay nada, da un paso de hasta dos metros, hasta que cada quien cabe con unos 40 px de aire o queda fuera del todo. Lo último, si nada de eso alcanza, es abrir la mirada hasta 58 grados: «Tú» sale más pequeño, pero caben todos. Tampoco vale que la cifra le caiga en la cara, que «Tú» se la tape, ni que asome por encima de su sombrero, porque parecería parado en él. Detrás de «Tú» se está del todo o nada: una cara a medias tras la patita se ve peor que un oso que no se ve.
- **El globo de las mañanas (562) no se pone en medio.** Se sabe dónde va a estar en los doce segundos que siguen, también posado en el prado, y se escoge la toma que lo deja a un lado. Antes, con «Tú» al principio del camino, la tela podía tapar toda la pantalla.
- **La cifra se detiene antes de la cara del vecino.** `libre` ya no llega siempre hasta «Tú»: si entre los dos hay alguien, llega hasta él.
- Con nadie cerca, la toma es la de siempre. Escoger cuesta aquí unas ocho milésimas de segundo, una sola vez, antes de que la cámara arranque; con los tres hermanos apretados a su lado, de 25 a 100. «Tú» se ve entero siempre: antes se parte a otro que a él.
- **Los tres hermanos** (670 a 685) lo saludan a su lado y andan con él: la toma se escoge por dónde van a quedar cuando él llegue (`tres.js: caras`), no por dónde estaban. Casi siempre caben los tres. Quien todavía viene caminando sí puede cruzar el borde o pasar por detrás. Si la compra es tan grande que lo tienen que esperar en su casa, el vuelo dura lo que él tarda en subir, doce segundos como mucho.

![Los tres hermanos junto a «Tú», en cuatro puntos del camino](../pulido-visual/680/hermanos.webp)

- En el valle, del metro 9 al 11, la copa de un árbol roza la mejilla de «Tú» desde cualquier lado (hoy también pasa en la portada). Ahí se ve el 80 % de la cara, y el plano lo dice en el último número de cada toma.
- **Un letrero del camino que caiga detrás de «Tú» se guarda en la tierra mientras dura la toma** (`letreros.js: guarda`) y vuelve a salir cuando la cámara se va: ni la patita lo pisa ni se queda a medias en el borde.
- La altura del encuadre sale de lo que «Tú» lleva ese día en la cabeza: con la gorra de cabina o el sombrero de lluvia se salía por arriba.
- `node tests/vuelo_tele.mjs` lo comprueba en los tres mapas, en 60 puntos del camino cada uno y con toda la ropa: «Tú» cabe entero, la cifra no pisa ninguna cara, el borde no parte a ninguno de los tres de la cumbre, el globo no lo tapa en ningún momento de su vuelta y el letrero queda dentro de lo que ninguna tele recorta. Tarda unos cuarenta segundos.
- `node tests/hermanos_tele.mjs` hace el vuelo con los tres hermanos en 48 puntos del camino, en los tres mapas, y en 16 más con ellos sentados en su nieve, y mide sus cuerpos de verdad en la pantalla, no solo la cara: nadie partido, nadie bajo la cifra, nadie tapado a medias. Con más puntos (`node tests/hermanos_tele.mjs 83`) queda uno en el reino, por la altitud 0.451, donde la patita en alto de «Tú» le tapa al de la camisita parte de la cara: ahí no hay toma sin eso. Se mide sin globo: los tres hermanos y el globo posado al lado, a la vez, es el único caso en que alguno puede quedar medio tapado (a «Tú» se le ve siempre).

## La cifra se lee
Va al lado contrario de «Tú» y su ancho sale del sitio que de verdad queda hasta la patita o el bastón (`libre`, que da `vuelo-tele.js`). De día va en tinta sobre una niebla clara, también con una pared o con lluvia detrás. De noche y al atardecer, en claro sobre un velo oscuro que entra desde ese borde.

## Dónde está
`valle3d/fuente/vuelo-tele.js` (encuadra), `tele.js` (la vista `compra` y hacia dónde mira «Tú»), `app/static/tele-3d.js: compra` (los tiempos: espera a que la cámara llegue, no a que pasen los segundos) y `tv-letrero.js: entraCompra` (el texto).
