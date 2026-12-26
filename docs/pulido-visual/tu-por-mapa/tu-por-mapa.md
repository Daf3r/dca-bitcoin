# Un «Tú» propio para cada mapa (bocetos, primera vuelta)

Lo pidió el dueño: «pensaba mejorar el oso escalador, siempre es el mismo en todos los mapas». Aquí está el modelo de los seis y los tres primeros puestos en su mapa. **Falta su visto bueno**; el movimiento va en la segunda vuelta.

**Lo que no cambia**: la cara, la talla, el pelo blanco, la mochila naranja, la peana y la cinta naranja en lo que lleva en la mano. Un solo sombrero.

![Los seis, por seis lados](img/seis-lados.webp)

| Mapa | Quién es | En la cabeza | En la mano | En la mochila | De noche alumbra |
|---|---|---|---|---|---|
| Valle | Montañista: chaqueta roja, arnés y la cuerda cruzada al pecho | Casco amarillo | Piolet | La manta enrollada | La linterna del casco |
| Reino | Aprendiz de mago: túnica y capa corta, por detrás de los brazos | Sombrero de punta doblada | Bastón enroscado | Pergaminos y manta | **El libro que flota a su lado** |
| Remendado | Aventurero: chaqueta de retazos, **un parche por mundo cruzado** (en el pecho y en la mochila) | **Boina de retazos** (propuesta; ver abajo) | Aguja larga, con el hilo del camino en el ojo | Un carrete de hilo | El hilo |
| Islas | Viajero del aire: chaqueta cruzada y bufanda al viento | Gafas en la frente | Caña con rehilete | El planeador plegado | Por decidir |
| Volcán | Abrigo de lona, pañuelo grande, botas gruesas y tecomate | Sombrero de fieltro | Vara de gancho | Una cobija | **El farol**, que cuelga de la vara |
| Ceiba | Arnés de cintas y mosquetones | Cinta tejida con una flor | Hoja gigante de sombrilla | La cuerda enrollada | Por decidir |

## En su mapa

| | Día | Noche |
|---|---|---|
| Valle | ![](img/valle-pc-dia.webp) | ![](img/valle-pc-noche.webp) |
| Reino | ![](img/reino-pc-dia.webp) | ![](img/reino-pc-noche.webp) |
| Remendado | ![](img/remiendo-pc-dia.webp) | ![](img/remiendo-pc-noche.webp) |

En el teléfono (390 × 844), donde mide unos 55 px de alto: [las seis juntas](img/telefono.webp). De cerca: [img/de-cerca.webp](img/de-cerca.webp).

## Lo que propongo distinto del encargo

- **El sombrero del remendado.** El dedal dorado de la primera vuelta se leía como un colador (sigue en `seis-lados`, `de-cerca`, `telefono` y `remiendo-*`, que son de antes). Hay tres opciones en `img/remendado-sombreros.webp` y en `tu-remiendo-sombreros.js`; se elige con `cabeza` en `tu-remiendo.js`, que hoy trae la boina:
  - **a · Boina de retazos: la recomendada.** Es la que mejor se reconoce de lejos: ancha, ladeada y de color, se separa de la cara blanca y va con la chaqueta. Tapa media oreja derecha. 53,142 triángulos.
  - **b · Dedal de plata.** Más bajo, con hoyuelos finos y borde liso, y aun así de lejos parece un colador; de noche se confunde con los edificios. 52,292.
  - **c · Capucha corta.** Deja libres las orejas y se ve bonita de lado, pero de frente casi solo se ve la cara: pierde los retazos. 52,982.
- **El rehilete** (islas): dice de dónde sopla el viento y puede girar más rápido el día que entra una compra.
- **Cada uno lleva su luz**: así de noche también se distinguen.

## Medido

Triángulos con su contorno, al mismo detalle que usa la app. El «Tú» de hoy tiene 40,488; el tope del encargo es 52,634.

| Mapa | Triángulos | Respecto al de hoy | Lo que suma a la descarga (comprimido) |
|---|---|---|---|
| Valle | 48,996 | +21 % | 2.8 KB |
| Reino | 50,832 | +26 % | 3.0 KB |
| Remendado (con el dedal dorado) | 52,638 | +30 % | 3.0 KB |
| Islas | 51,292 | +27 % | ~3 KB |
| Volcán | 42,876 | +6 % | ~3 KB |
| Ceiba | 50,952 | +26 % | ~3 KB |

Se ve un solo traje a la vez. De noche suma un dibujo más por el halo de su luz. Los KB de islas, volcán y ceiba son un cálculo, porque su mapa no existe.

**Sin comprobar**: la app completa con los trajes puestos (las fotos son de la escena sola, sin textos encima), una tarjeta gráfica real, un iPhone y la tele, la orilla y el movimiento.

## Lo que ya se ganó y el clima

En la escena en 3D de hoy **no están** el capote, ni la cuerda, el piolet y los parches del campamento 48: solo existen en el dibujo. La bufanda de Navidad sí está. Así quedaría cada cosa:

- **Bufanda de Navidad**: la misma de hoy encima de la ropa, probada en los tres primeros. En el remendado ese día se le quita el pañuelo, porque el nudo asomaba. En islas y volcán ocupa el lugar de su bufanda y de su pañuelo.
- **Capote**: del color de cada mapa y siempre por encima de la mochila. En la ceiba no hace falta: la hoja es el paraguas.
- **Cuerda, piolet y parches**: en el valle ya son parte del traje, así que lo ganado se nota en que son dorados; en los otros, la cuerda va enrollada a un lado de la mochila y los parches, en su bolsillo.
- **Las siete ropas de las paradas** (`arte-paradas.js: trajeDeRuta`): ver la pregunta de abajo.

## Falta decidir

1. **Las ropas de las paradas.** Hoy «Tú» se cambia de ropa en cada parada. Propongo que mande el traje del mapa y que la parada solo deje un recuerdo prendido en la mochila.
2. **Boina, dedal o capucha** en el remendado. La boina y la capucha pasan el tope por 508 y 348 triángulos: en la segunda vuelta se baja con la que se elija.

## Segunda vuelta, con el visto bueno

El paso con peso y apoyo en la vara, la compra (el libro se abre, el hilo corre, el piolet se levanta), el reposo y la noche de cada uno, en tiras de cuadros; y las variantes sentadas y sin vara que usa la orilla. El libro, el rehilete y el farol ya tienen su propio hueso para moverse.

## Cómo se prueba

`pon.mjs` pone los trajes en una copia del repositorio, `mira.mjs` saca las fotos de `tomas.json` y `hoja.mjs`, la hoja de seis lados. Cada mundo compila solo su traje. Si también van los guardianes, primero su `pon.mjs` y después este: se probó con los dos en el mapa remendado.

```bash
node pon.mjs <copia del repositorio>           # cada mapa, con el suyo
node pon.mjs <copia del repositorio> --todos   # los seis en el valle, para la hoja
MUNDO=reino node mira.mjs <copia> tomas.json <salida> reino-pc-noche
```
