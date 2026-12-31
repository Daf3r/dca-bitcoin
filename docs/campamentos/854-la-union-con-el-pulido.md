# 854 · La tortuga recibe el pulido

Lote 31. La montaña tortuga se unió con el pulido de los tres mapas (del 869 al 878), y con él recibe la luz de los osos (870) y la hora (872).

## Lo que se decidió al unir
- **La forma de llamar es una sola.** `vegetacion.js: agrupa(pinos, { libre, tapa, cerca })` y `pueblo.js: hojasMate({ … })` reciben lo suyo por nombre. La tortuga usa las del pulido, sin copias.
- **Lo que solo es de la tortuga vive en su carpeta.** El cambio de la palma de Ramos, por ejemplo, está en `tortuga/fiestas-arrecife.js`, y `guiones.js` queda igual en todos.
- **Los tres mapas de siempre no cambian**: 48 tomas (16 de cada uno), iguales punto por punto a las de antes de unir.

## Lo que se rompió, y cómo se ve ahora
- **Dos nombres iguales en un sombreador.** El pulido y la tortuga le daban el nombre `cerca` a dos cosas distintas dentro del agua. Cada trozo compilaba solo; juntos, el agua de la tortuga no se pintaba, y ninguna prueba lo decía porque el paquete sí se armaba. El de la tortuga se llama ahora `frente`.
- **`tests/arrancan_los_mapas.mjs` pinta cada mapa.** Antes solo comprobaba que se armaran. Ahora pinta cuatro cuadros de cada uno y falla con el primer error de un sombreador. Regla que queda: un trozo de GLSL que se mete en otro lleva nombres que no se repitan.
- **Un módulo que reemplaza a otro exporta lo mismo** (`tests/los_reemplazos.mjs`): `tortuga/cueva-obra.js` no traía `PIEL_CUEVA`.

## Lo que se repasó en la tortuga
- **La palma de la costa** (la del camino, junto al agua) se ponía amarilla en la época seca; ahora solo se le tuestan las puntas, como a las demás.
- **La espuma alrededor de Fluffy** era una mancha lisa que de noche parecía un plato blanco. Va delgada y rota, por dentro se ve el agua y de noche no brilla sola (`cria-agua.js`). Es la misma de las que salen a anidar.
- **El búho de «Tu equipo»** se posa en la punta de la caracola de la vara.

## Lo que pesa, a 1920 × 1080
El tope es de 3.6 millones de triángulos y 320 dibujos.

| Día | Portada | Maqueta | Tele |
|---|---|---|---|
| Corriente | 2.73 M · 216 | 2.64 M · 219 | 2.79 M · 237 |
| Las uvas | 3.20 M · 254 | 3.54 M · 266 | 3.26 M · 273 |
| Una meta | 3.44 M · 222 | 3.41 M · 232 | 3.50 M · 240 |
| Agosto | 3.49 M · 221 | 3.46 M · 232 | 3.54 M · 239 |

Con la garza, la meta sube a 3.57 M en la tele: los tres animales de la costa salen también ese día. Con el pelícano, agosto llegaba a 3.604 M: se le quitaron lados a las plumas del ala, que son láminas finas y se ven igual, y queda en 3.591 M.

## Un choque del reino que no se veía
El 16 de diciembre, a las 14:11, los hermanos atravesaban al cantero camino al prado. Desde el 878 en diciembre rodean al cartero, y el cantero dormía la siesta justo en ese paso. Ya pasaba antes de unir: la prueba miraba la plaza sin esperar a que bajaran los diez del reino, y a veces no lo veía. Ahora los espera, y en diciembre el cantero duerme detrás de los dos trompos, en [-32.8, 106] (`reino/guiones-reino.js: sobremesa`). El sitio lo puso el pulido ([879](879-lo-que-las-pruebas-encontraron.md)): el primero que se probó aquí, al otro lado de la mesa, lo tapaba el portal.

## Las salinas, más chicas
A las nueve, en la poza de la marea, Puppy y el más chico quedaban parados dentro de los estanques de sal, y los tres hermanos los cruzaban al llegar y al irse. Las salinas ocupaban el sitio entero de la milpa, que llega hasta la orilla de la poza.

Ahora son cuatro estanques en vez de seis, corridos a la izquierda (`tortuga/milpa-plano.js`). Queda libre la franja junto a la poza: ahí se paran Puppy y el más chico, y los caminos de los cinco pasan por detrás o por delante de la sal, nunca por encima. Quien pesca, su canasto y el espantapájaros se corrieron con ellas. Lo cuenta `los_cinco_juntos MUNDO=tortuga` y se miró en una tira de cuadros, de las 9:00 a las 9:07.

## La arena de Marea, sin grietas
El pulido pinta grietas de roca viva en todo lo que el suelo llama «roca». En la tortuga, el banco donde descansa la cabeza de Marea se pinta como roca pero es arena, y de cerca se veía rajado. Lleva ahora la textura de la arena (`tortuga/mundo.js: SUELO.capa`). Regla que queda: un mapa que le cambie el color a la roca revisa también su `capa`.

## Las fotos en grande
Todas las fotos de la app, con el pulido ya puesto, en `app/static/tortuga/`: solo las que cambian respecto al valle. Se miraron una por una y también juntas:

| | |
|---|---|
| Los lugares, las casas y la foto fija | [contactos](../pulido-visual/mapa-tortuga/fotos/contactos-lugares.webp) |
| Las tortugas y los animales | [contactos](../pulido-visual/mapa-tortuga/fotos/contactos-tortugas.webp) |
| La orilla, a cuatro horas | [contactos](../pulido-visual/mapa-tortuga/fotos/contactos-orilla.webp) |
| Las visitas a la orilla | [contactos](../pulido-visual/mapa-tortuga/fotos/contactos-visitas.webp) |
| Las fiestas y las fechas | [contactos](../pulido-visual/mapa-tortuga/fotos/contactos-fiestas.webp) |
| El pueblo | [contactos](../pulido-visual/mapa-tortuga/fotos/contactos-pueblo.webp) |

«Mi casa», el mercado y la escuela de «El pueblo» tenían el césped y los árboles del valle. Ahora son de arena, con palmeras de cerca, zacate de duna y conchas (`tortuga/calles.js`; el resto de la calle es el de todos). El tejado de siempre es de palma teñida de barro, y así se llama: «Barro», como en el valle.

En el Modo ambiental, la vista de la escuela cortaba la cara de Marea; la tortuga lleva la suya, desde más atrás (`tortuga/mundo.js: VISTAS`).

## Lo que se prestaba vacío
«Verlas en el valle», en el cuaderno, a veces no abría el recorrido. El valle le presta sus piezas a lo que se baja después (`presta.js`), y las copiaba al arrancar: si un módulo estaba en un ciclo con ese y corría después, la copia quedaba vacía. En la tortuga pasaba con dos, el oro de Navidad y lo sembrado, así que solo fallaba en su temporada y al llegar a la playa. Ahora lo prestado se junta al pedirlo (`mundos.mjs`), y `tests/arrancan_los_mapas.mjs` lo revisa en los tres mapas que prestan.
