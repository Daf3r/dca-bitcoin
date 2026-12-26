# 659 · El paisaje del reino

El castillo, el pueblo, la escuela y el viaducto ya eran del reino; lo demás era el valle de siempre con otro color. Aquí diez lugares toman forma propia. El castillo y las casas no se tocan, y **el valle sale idéntico, punto por punto**.

![Los primeros siete, antes y después, de día y de noche](../pulido-visual/659/antes-y-despues-1.webp)
![Los demás](../pulido-visual/659/antes-y-despues-2.webp)
![Los últimos retoques](../pulido-visual/659/retoques.webp)

## Los diez lugares
| Lugar | Ahora | Archivo, en `valle3d/fuente/reino/` |
|---|---|---|
| El prado, del pueblo al castillo | Muros bajos, una ermita en ruinas con su hiedra, surcos de lavanda y tres almiares. Un caminito sube a la ermita | `campo.js`, `campo-plano.js` |
| El pie de la muralla | Tierra amontonada, peñascos y hierba alta: la peña ya no sale de golpe del pasto | `campo.js: pie` |
| La puerta grande | Dos braseros que alumbran a los guardas, y la calle de adentro sube hasta un arco con luz | `lumbres.js`, `puertas.js` |
| La laguna | Muelle y puente de piedra, con sus arcos | `muelle-laguna.js` |
| La milpa | Un trigal, con el mismo calendario: brota en mayo, se dora en agosto, se siega en noviembre y quedan las gavillas | `milpa.js` |
| El cafetal | Un viñedo, en los mismos surcos | `cultivo.js` |
| La playa | Andén de sillares, pabellón de lona a rayas y un muellecito | `apeadero.js` |
| La cueva | Una galería labrada: arcos, un estanque con brocal y, detrás de cada cristal, una ventana de vidrios que se enciende con él | `cueva-obra.js` |
| Las torres | Las del pueblo, de sillares trabados y con hiedra; la del cable y sus dos estaciones, de piedra y madera; la antena de la radio, un torreón de señales | `aldea.js: torreon`, `torre-cable.js`, `estacion-cable.js`, `antena.js` |
| El fondo y la espalda | En la bruma se adivina otro castillo. En la maqueta, la montaña tiene por detrás una puerta de agua, con su muelle, y una atalaya | `confines.js`, `detras.js` |

- **Cómo se hizo sin tocar el valle**: lo que cambiaba de un mapa a otro se partió en un archivo pequeño, y el reino pone el suyo. Las medidas son las mismas, porque por ahí andan los mismos osos.
- **La ermita se lee como ermita**: por delante le da la sombra y se perdía en el pasto. Su piedra es más clara, casi sin musgo, y el suelo se oscurece a su alrededor (`pena.js` y `mundo.js: SUELO`).
- El trigo es dorado de día, y el muelle de la playa nace de la arena, con dos gradas medio enterradas: tenía hueco el testero.
- El castillo del fondo, tenue de día; de noche se le encienden diez ventanas chiquitas.
- De noche el agua guarda el azul, y el riachuelo ya no se corta al llegar a las rocas.

## Ningún árbol metido en una pared
Un árbol salía de la pared de la biblioteca, otro de una torre, y había matas dentro de dos casas y en la base de la torre del cable. Los sembraba el azar, a medio metro. Ya no están (`campo-plano.js: PAREDES`), y **`nada_flota.mjs` lo mide**: de cada árbol y cada mata salen rayos a los lados, y falla si dan con algo levantado.

## Un vecino se hace a un lado cuando pasa el gato
En el paseo del gato, la cámara le cortaba la cara a quien quedaba justo en la orilla de la pantalla. Apartar más la cámara no servía. Ahora, si va a cortarlo, **ese vecino da un par de pasos y le abre campo**; lo que lleva en la mano va con él. Vale en los dos mapas (`cede.js`, y quién y adónde, `a-gatas.js: hazSitio`).

- Solo se mueve si de verdad se arregla, nunca se pone en el camino de la cámara ni entre ella y el gato, y vuelve a su sitio cuando el gato se va.
- En 48 paseos, los que cortan una cara más de 1.3 segundos seguidos bajaron de 7 a 2, y el peor, de 2.1 a 1.4 segundos. En total se corta 12 segundos donde eran 30. Los dos que quedan son el mismo momento: el cartero recién llegado a su parada, sin sitio adonde correrse.

## «Tú» ya no se voltea de golpe en las curvas
Al anotar una compra, «Tú» sube andando. En seis curvas del valle y ocho del reino el camino pasa por el fondo, y ahí cambiaba de un hombro al otro en un paso; en otras esquinas giraba con cada trocito del sendero. Pasaba desde siempre, y a su perro también. Ahora los dos **giran con la curva** (`terreno.js: rumbo` y `util.js: volteador`): en lo más cerrado, 51° por metro en el valle y 62° en el reino.

![El metro 93 del valle y el 233 del reino: arriba, antes; abajo, ahora](../pulido-visual/659/tu-no-se-voltea.webp)

- En esas curvas se le ve la espalda un momento, como a cualquiera que sube. Parado mira siempre al frente.
- Si una compra se anula, baja de frente; antes bajaba caminando hacia atrás.

## De la plaza
- **La fogata**: la panadera está 80 cm más cerca de la abuela, y el osezno, con su gorro de diciembre, ya no la tapa.
- **El globero va andando**. En diciembre su sitio cambia en la fogata y al guardar los adornos, y aparecía allá de golpe. Ahora cruza la plaza con sus globos (`momentos.js: sal`).

## Lo que pesa
| El reino | Antes | Ahora |
|---|---|---|
| Lo más pesado, en llamadas (tope, 320) | 294 | 294 |
| Lo más pesado, en triángulos | 4.52 M | 4.54 M |
| Un día corriente: 1920, 390 y 844 × 390 | 3.41, 2.80 y 3.18 M | 3.44, 2.84 y 3.20 M |

Medido con `node valle3d/peso-mundo.mjs reino` (los retoques no lo cambian), sin tarjeta gráfica. Una piedra de torre lleva 4 triángulos (`canteria.js: deMuro`): los costados quedan contra las vecinas.

## Cómo se comprueba
- `node tests/nada_flota.mjs`: nada en el aire y nada metido en una pared.
- `node tests/tu_no_se_voltea.mjs`: recorre el camino entero en los dos mapas, de ida y de vuelta; falla si «Tú» o el perro giran más de 65° por metro.
- `node tests/los_paseos.mjs`: ningún paseo corta una cara más de 1.3 segundos.
- `node tests/valle_3d.mjs`: con `PARTE=vecinos`, el calendario entero; con `PARTE=caminos`, el camino a cada escena y de vuelta; con `PARTE=andan`, un día de una escena a otra, los animales y el teléfono. Antes iban juntas y eran la prueba más larga del CI.
- Falta verlo en el iPhone y en la tele.
