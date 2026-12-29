# 870 · Los osos, sin plástico

El dueño: «o que no sea felpa sino alguna mejor textura como tal, ahí pídele que analice».

**Estado: es una muestra en imagen.** En la app no hay nada aplicado. Falta que el dueño escoja.

![Hoy, mechones, terciopelo y lana apretada, con los cuatro hermanos y Puppy](870/osos.webp)

En la portada, de día y de noche: [portada](870/portada.webp). De noche y de cerca: [noche](870/noche.webp). Dos vecinos de cada mapa: [vecinos](870/vecinos.webp). Por seis lados y saludando: [lados](870/lados.webp).

## Por qué parecían de plástico
Se miraron de cerca, en la plaza y del tamaño de la portada.

1. **La sombra se rellenaba pareja.** `materialOso` pone un mínimo de luz igual en todo el cuerpo: bajo la barbilla, en la axila y entre las piernas no había sombra.
2. **El blanco se quemaba al sol**, y ahí se perdía toda forma.
3. **El borde encendido** es una raya fina y lisa, como barniz.
4. **La ropa era de un solo color**, sin trama.
5. De noche, el mismo relleno los dejaba como neblina.

## Las tres maneras
| | Qué es | Cómo se ve |
|---|---|---|
| **Mechones** (la que recomiendo) | Pelo en mechones pintados, los de arriba encima de los de abajo | La que más se aleja del plástico y de la felpa. Son osos polares de cuento |
| **Terciopelo** | Pelito muy corto, peinado a trozos | Fina y discreta. Es la que más se acerca a un peluche |
| **Lana apretada** | Hebras finas para todos lados y bolitas suaves | Parece tejida; de lejos casi no se nota |

- **Puppy va en terciopelo** también con la opción de mechones: él sí es un peluche, y así se distingue de sus hermanos.
- También se probó **solo la luz**, sin dibujo: ya no parecen de plástico, pero siguen lisos. Esa luz va en las tres y serviría sola en los niveles bajos de la calidad automática.
- **Cada ropa con su tela**: mezclilla con sarga, algodón, punto en las bufandas, paja, cuero y metal. El camisón sigue liso, sin botones.
- Las caras, los ojos, la nariz, las proporciones y el blanco no cambian. En el hocico y los cachetes el pelo va a la mitad o menos.

## Cómo está hecho
Es un material, no pelo de verdad: ni un triángulo ni una llamada más. El dibujo se busca con la forma en reposo del oso, así que va pegado a él y no resbala al moverse. La sombra de los pliegues se calcula una vez, al coser cada oso, y va en su malla.

## Lo que se midió
Con la plaza llena más los cinco en fila, sin tarjeta gráfica. Dos vueltas en la portada y una de cerca.

| | Hoy | Mechones | Terciopelo | Lana |
|---|---|---|---|---|
| Un cuadro de la portada | 1699 y 1718 ms | 1787 y 1726 | 1706 y 1719 | 1713 y 1714 |
| Un cuadro de cerca | 1431 ms | 1551 (+8 %) | 1542 (+8 %) | 1494 (+4 %) |
| Llamadas y triángulos | 242 y 3.189 M | iguales | iguales | iguales |

- Lo que se baja: unos 3 KB más en el motor común, con los tres dibujos dentro. Con uno solo será menos.
- Parpadeo: en seis cuadros seguidos de la portada, los puntos de la plaza cambian lo mismo que hoy (1.23 contra 1.21 de 255).

## Lo que falta
- Aplicarlo donde el dueño diga y verlo en un iPhone y en una tele de verdad.
- En la muestra, la tela sale del color de la pieza y a veces no acierta (el sombrero del pescador salió de metal). Al aplicarla se le dice a cada prenda.
- Los picos en el borde del parche, de las mangas y por dentro de las orejas: vienen de la malla, no de la textura.
- **Las fotos y los retratos que enseñan un oso.** De las 512 tomas de retrato de cada mapa, 236 llevan un oso; hay además unas 355 tomas de lugares, y en casi todas sale la plaza. La textura de los mapas (869) ya obliga a rehacer esas mismas fotos: se hacen una sola vez, al final.
