# 870 · Los osos, sin plástico

El dueño: «o que no sea felpa sino alguna mejor textura como tal, ahí pídele que analice».

**Decidido: «luz con ropa», con la piel lisa** (29 dic 2026: «ponles esa luz»). Está aplicada en todos los osos de los tres mapas: los hermanos, Puppy, los vecinos, las visitas, «Tú» y los de los paseos. No se vuelve a preguntar.

**Decidido: los osos no llevan pelo ni relieve en la piel** (29 dic 2026). La primera muestra traía mechones, terciopelo y lana apretada, y al dueño no le gustó: «con esa cara se verían como raritos con esa textura». No se vuelve a proponer. La piel queda lisa, como hoy; lo que cambia es la luz y la tela de la ropa.

![La plaza y la cumbre de los tres mapas, con el encuadre de la tele](870/tele.webp)

Por seis lados, antes y ahora: [lados](870/lados.webp). A cuatro horas: [horas](870/horas.webp).

## Por qué parecían de plástico
Se miraron de cerca, en la plaza y del tamaño de la portada.

1. **La sombra se rellenaba pareja.** `materialOso` pone un mínimo de luz igual en todo el cuerpo: bajo la barbilla, en la axila y entre las piernas no había sombra.
2. **El blanco se quemaba al sol**, con una raya dura entre el sol y la sombra, y la sombra salía verdosa.
3. **El borde encendido** es una raya fina y lisa, como barniz.
4. **La ropa era de un solo color**, sin trama.
5. De noche, el mismo relleno los dejaba como neblina, y con el contorno más claro que el cuerpo.

## La muestra con la que se escogió
![Hoy, solo la luz, y luz con ropa](870/osos.webp)

De noche: [noche](870/noche.webp). En la portada: [portada](870/portada.webp). El canasto, el pan y dos vecinos de cada mapa: [vecinos](870/vecinos.webp).

- **Solo la luz.** El oso va claro arriba y del lado del sol, y tibio hacia abajo (azulado de noche). Baja un poco más donde la cabeza toca el cuerpo, los brazos la panza y los pies el piso. Todo igual en cabeza, orejas, brazos y patas. Lo que dan el sol o un farol se suma encima y se acerca al blanco sin quemarse. En el piso, la sombra de cada quien se cierra un poco bajo los pies.
- **Luz con ropa** (la escogida). La misma piel, y cada prenda con su tela, suave: overol de mezclilla, algodón, cuero y sombreros de paja. El camisón, casi liso.
- **Puppy**, igual que los demás: liso y con la misma luz. Las letras celestes de su bordado son de un celeste más hondo, para que se lean sobre la felpa.
- **El borde rosado de las orejas** salía en picos porque era una bolita metida en otra: ahora va pegado a la oreja, con su orilla redonda.
- **El canasto** es de mimbre y **el pan** tiene corteza con sus cortes.
- Las caras, las formas y las proporciones no cambian. **Siguen blancos**: en la cara del guía, el lado del sol pasa de (248, 245, 231) a (239, 237, 230), y el de sombra, en la del camisón, de (187, 192, 176), que tiraba a verde, a (231, 222, 211).

## Lo que cambió al aplicarla
- **Más volumen de día.** En la muestra el lado sin sol quedaba casi tan claro como el otro. Ahora baja un punto, y el del sol lleva un tinte tibio que solo sale donde el sol le da de verdad. El blanco no se quema.
- **La luz viene de donde esté el sol**, no de un lado fijo, y toma su color: al amanecer y al atardecer, los blancos salen tibios.
- **Los sombreros de palma** (el pescador, el globero, el del tren, el campesino, el Cipitío, la florista y dos vecinas del reino) son de paja.
- **Los animales y las criaturas del reino** llevan la misma luz; si no, eran los únicos que seguían brillando.
- **Lo negro, los ojos y lo que alumbra solo** quedan como antes.

Se miraron uno por uno los 54 del valle, los 73 del reino y los 70 del remendado, de día y de noche: ninguna ropa oscura, barba ni traje pierde su color. En la plaza, también con lluvia, en el apagón y en Navidad. En la nieve de la cumbre se distinguen por el contorno y la sombra. Al saludar, la sombra del cuello y de los brazos va con el gesto.

## Cómo está hecho
Es un material: ni un triángulo ni una llamada más. La luz se calcula en el mismo sombreador (`osos.js: materialOso`). La sombra donde una parte toca a otra se calcula una vez, al coser cada oso, y va en su malla. La tela se busca con la forma en reposo del oso, así que va pegada a él y no resbala al moverse.

## Lo que se midió
Con la plaza llena más los cinco en fila, sin tarjeta gráfica.

| | Hoy | Solo la luz | Luz con ropa |
|---|---|---|---|
| Un cuadro de cerca | 1125 ms | 1136 (+1 %) | 1152 (+2 %) |
| Los cinco en la plaza | 1599 ms | 1581 | 1533 |
| La portada | 2017 ms | 1823 | 1734 |
| Llamadas y triángulos de la portada | 243 y 3.187 M | iguales | iguales |

En las dos de lejos la diferencia es ruido de la máquina: no cuesta más que hoy. Lo que se baja: 2.7 KB más en el motor común.

## Lo que falta
- Verlo en un iPhone y en una tele de verdad.
- **Las fotos y los retratos que enseñan un oso.** De las 512 tomas de retrato de cada mapa, 236 llevan un oso; hay además unas 355 tomas de lugares, y en casi todas sale la plaza. Se hacen una sola vez, al final, junto con las de la textura (869) y el paisaje.
