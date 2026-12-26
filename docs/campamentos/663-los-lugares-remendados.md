# 663 · Los once lugares, y la montaña que ya viene hecha

Lote 21, PR B, paso 8. La plaza, la escuela, la cumbre, «Tú», la milpa, la laguna, la playa, el tren, la cueva, el recorrido y la maqueta, cada uno con lo suyo del mundo remendado.

![La plaza, la escuela, la cumbre y «Tú»](../pulido-visual/663/lugares-1.webp)

Los demás: [milpa, laguna, playa y cueva](../pulido-visual/663/lugares-2.webp), y [tren, recorrido y maqueta](../pulido-visual/663/lugares-3.webp).

## Qué cambia en cada uno
- **La milpa** es un retazo de tierra cosido al prado, con un botón en cada esquina. El espantapájaros es el rey de la milpa, y de su brazo cuelga un farol: de noche el maíz ya no queda a oscuras.
- **La laguna**, un retazo de agua pespunteado a la pradera, con tres carretes a la orilla.
- **La playa** se acaba en el cielo. Los botones hacen de conchas, y de noche alumbran cinco faroles: dos en las mesas y tres en la arena.
- **La cueva** es el forro de la capa. Los triángulos naranja sueltos que parecían basura son ahora costuras: cada una con su hilo, y las puntadas parejas a los dos lados.
- **La escuela**, con la cámara un poco más cerca: el mural se lee y los tres portales siguen ahí.

## Lo que pesa cada uno
En la foto a 1920 × 1080, un día corriente y con todo al máximo, junto al mismo encuadre del valle de siempre. Solo pesan más la cueva, por sus costuras, y la maqueta.

| Llamadas y millones de triángulos | Día, aquí | Día, el valle | Noche, aquí | Noche, el valle |
|---|---|---|---|---|
| El pueblo | 176 y 2.47 | 194 y 2.87 | 186 y 2.47 | 204 y 2.87 |
| Plaza | 177 y 2.45 | 194 y 2.80 | 187 y 2.45 | 204 y 2.80 |
| Escuela | 146 y 2.06 | 158 y 2.34 | 156 y 2.06 | 168 y 2.34 |
| «Tú» | 118 y 1.62 | 145 y 2.24 | 128 y 1.62 | 155 y 2.24 |
| Cumbre | 132 y 1.94 | 142 y 2.19 | 142 y 1.94 | 152 y 2.19 |
| Milpa | 167 y 2.49 | 183 y 2.78 | 172 y 2.42 | 187 y 2.70 |
| Laguna | 161 y 2.29 | 179 y 2.60 | 168 y 2.20 | 186 y 2.52 |
| Playa | 118 y 1.73 | 128 y 2.04 | 128 y 1.73 | 138 y 2.04 |
| Tren | 138 y 2.06 | 154 y 2.40 | 148 y 2.06 | 164 y 2.40 |
| Cueva | 9 y 0.08 | 7 y 0.03 | 9 y 0.08 | 7 y 0.03 |
| Recorrido | 204 y 2.84 | 221 y 3.26 | 208 y 2.72 | 225 y 3.14 |
| Maqueta | 212 y 2.98 | 209 y 2.90 | 217 y 2.86 | 214 y 2.77 |

## La montaña ya viene hecha
La app bajaba `remiendo.bin` y **no lo usaba**: esculpía la capa y las manos en el aparato, cada vez que se abría. Venía así desde el 661. Ahora usa la malla cocinada, y además va más simple:

| | Antes | Ahora |
|---|---|---|
| Armar la tela, los hierros y las puntadas (en Node) | 9.4 s | 0.6 s |
| Triángulos de la montaña | 206 mil | 48 mil |
| `remiendo.bin` | bajaba sin usarse | 49 KB |

- `moldes.js` dice cuánto se puede apartar cada malla: 20 cm la tela, 5 la capucha y las manos, 3 la cara, que se mira de cerca.
- `cuece.mjs: migas` tira los pedacitos que quedan sueltos al quitar lo que no se ve.
- **La nieve** pide además que la cara misma mire hacia arriba. Solo con la normal de los puntos, un triángulo largo nevaba la pared de abajo de la cumbre.

## Nada en el aire (`posa.js`)
Junto al río, la malla del suelo corta la curva de la orilla y queda hasta medio metro por debajo de la cuenta (`altura`). Lo sembrado ahí se baja hasta ella; antes, las piedras flotaban con su sombra aparte. Lo que caía dentro de un edificio no se ve. **El valle de siempre tiene el mismo defecto en su río**, y no se tocó: solo este mapa pide `posa`.

El gato tiene aquí sus propios sitios en el tejado, la estación, la barca y la cabaña (`mundo.js: GATO`).

## Los letreros de las etapas
![Letreros junto al camino](../pulido-visual/663/letreros.webp)

Desde los 72 m el camino va sobre la tela o un puente, y ahí la app solo pone un letrero en los sitios de una lista (`mundo.js: LETREROS.sobre`), que en este mapa estaba vacía: de 100k en adelante no salía ninguno, y al recorrerlos la cámara se iba bajo tierra. Ahora tiene treinta y seis sitios, buscados con los mismos rayos de la prueba.
- `raiz`: la pata llega solo hasta lo que pisa, y el letrero que está brotando tampoco asoma por debajo de la pasarela.
- `cuida`: ninguno queda delante de «Tú» ni a su espalda, y van en el orden de sus etapas.

El valle y el reino no llevan ninguna de las dos: sus letreros siguen exactamente donde estaban, con doce saldos distintos.

## Cómo se comprueba
- `MUNDO=remiendo node tests/la_subida.mjs`: cada sitio pisa firme, se ve entero y no tapa a nadie, y ningún metro del camino se queda sin uno cerca. `MUNDO=remiendo PARTE=andan node tests/valle_3d.mjs`: con veintiocho etapas, ninguno pegado a otro.
- `tests/nada_flota.mjs` mide los tres mapas: el gato, las piezas en el aire, los árboles metidos en una pared y que armarlo dos veces dé lo mismo.
- `tests/sombras_vuelven.mjs`: al salir de la orilla o de la playa, las sombras quedan como estaban, también si se vuelve a medio viaje. En los tres mapas.
