# 652 · El reino, por dentro

Todo lo que ya vivía en la montaña de siempre, puesto en el reino: faroles, letreros, teleférico, cueva, gato, paseos y maqueta. Y quienes viven ahí, vivos cuando la cámara se acerca.

![El paseo, cada dos segundos, en el monitor y en el teléfono](../pulido-visual/652/el-paseo.webp)

## Quien cuida el árbol
El arco del millón no tenía a nadie. **Propuesta**: una osa con sombrero de paja y una flor del árbol en la cinta, peto verde con los tirantes cruzados por detrás, y una regadera de cobre. Está junto al arco, del lado del pozo. Se acerca a una maceta con un retoño del mismo árbol, inclina la regadera, cae el agua, se endereza y levanta la vista al árbol.

![Por seis lados, su gesto y en su sitio](../pulido-visual/652/quien-cuida-el-arbol.webp)

## Los gestos
| Quién | Qué hace |
|---|---|
| «Tú», en la puerta | Voltea y saluda a quien la guarda, que le contesta un momento después |
| «Tú», bajo el arco | En vez de saludar al frente, levanta la vista al árbol |
| Quien guarda la puerta | Alza un poco el farol y recorre el camino con la mirada |
| Quien hierra | Sopesa el martillo |
| Quien ordena los libros | Se asoma a la pila |
| Los demás | Respiran, parpadean y miran, como en la plaza |

![«Tú» en la puerta y bajo el arco](../pulido-visual/652/tu-saluda-y-mira.webp)

Los vecinos de cerca eran estatuas; ahora son los osos de verdad, y cuestan los mismos dibujos. Todo sale del reloj: nada se guarda. (`reino/gestos-mundo.js`, `reino/gente.js`)

## Lo que cambió al ponerlo ahí
- **Los letreros de las etapas** van también sobre el muro: en el reino casi no hay ladera donde clavarlos. Hay 35 sitios revisados; ninguno flota ni le tapa la cara a nadie. (`mundo.js: LETREROS.sobre`)
- **El teleférico**: lleva una torre de 8 m, donde la foto aprobada tenía dos. La segunda quedaba delante de la muralla y, con su altura, el cable pasaba de largo la estación de arriba. Es lo único que se aparta de la foto. Las torres de cada mapa están en `mundo.js: POSTES`. [655]
- **El último viaje de las 22:00** sale un segundo antes, en los dos mapas: así quien se baja primero no se alcanza con quien viene detrás.
- **Los faroles** se encienden con los metros andados, no con la altura: en el reino el camino a veces baja.
- **La tele**: ninguna tarjeta tapa la capital ni la torre de los libros. Como la peña es ancha arriba, bajo el precio ya no cabe nada: la traza del precio y el último bloque se turnan el sitio de la izquierda, cuarenta segundos cada uno y con un fundido. (`mundo.js: LUCE`, `tv.js: colocarTarjetas`)
- **El gato** tiene otros dos escondites. En los de siempre quedaba en el aire o dentro de una casa. «En la puerta de la cabaña» cambia de nombre en el PR 3.

![La tele, a 1920](../pulido-visual/652/la-tele.webp)
![Los letreros, de cerca](../pulido-visual/652/letreros.webp)
![El gato, en la estación y junto a la casa de guardia](../pulido-visual/652/el-gato.webp)

## La medida
Llamadas de dibujo en la portada, el valle → el reino. El tope son 320.

| | 1920 × 1080 | 390 × 844 | 844 × 390 |
|---|---|---|---|
| Un día corriente | 238 → 227 | 228 → 217 | 267 → 252 |
| De noche | 242 → 231 | 235 → 224 | 271 → 256 |
| Nochebuena | 258 → 247 | 250 → 239 | 287 → 272 |
| Nochebuena, con el pueblo lleno | 270 → 259 | 266 → 255 | 302 → 287 |
| El peor momento del año | 298 → 287 | 296 → 281 | – |

Triángulos en Nochebuena con el pueblo lleno: de 4.49 a 4.63 millones en el monitor y de 4.21 a 4.30 en el teléfono. Las formas ocupan 11 MB más en el monitor y 8 en el teléfono. Armar el valle, sin tarjeta gráfica, pasa de 1.2 a 1.5 segundos.

## Queda para después
- **PR 2**: el pueblo vestido, las fiestas del reino y los copos, que junto a la bandera se ven como puntos sueltos.
- **PR 3** ([656](656-el-dia-del-cambio.md)): las fotos, el respaldo sin 3D y los textos.
- **La fluidez, medida por el dueño** (25 dic 2026, con la primera parte): 100 cuadros por segundo en su monitor y 60 en su iPhone. Falta la tele.

## Cómo se comprueba
- `node tests/la_subida.mjs`: se ven los 76 faroles; los letreros y el gato pisan firme y se ven; el globo pasa a 6 m de la peña y las cabinas no la rozan; ningún vecino da tirones y lo que llevan no se despega de la mano.
- `MUNDO=reino node tests/los_paseos.mjs`, `el_gato.mjs`, `la_maqueta.mjs`, `tele_3d.mjs` y `valle_3d.mjs`: lo mismo que en el valle de siempre.
- `MUNDO=reino PESA=1 node tests/un_dibujo.mjs`: las llamadas, día por día.
- `node valle3d/peso-mundo.mjs`: lo que pesa cada mapa, lado a lado.
