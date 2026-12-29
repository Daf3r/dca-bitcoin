# 862 · El recodo cosido del remendado

El rincón del mundo remendado: la curva de la calle, entre la ciudad, la puerta roja y la ola. Sigue lo decidido en [860](860-el-rincon-de-la-laguna.md).

**Decidido:** aquí todo es costura. Este mapa se hizo con pedazos de otros, así que lo suyo es lo que los une: lana, fieltro, hilo, botones y latón. Es lo que ningún otro mapa tiene.

| Antes | Ahora |
|---|---|
| ![El recodo antes](862/recodo-antes.webp) | ![El recodo de lana, mezclilla y bastidores](862/recodo-ahora.webp) |
| ![La calle de noche, antes](862/calle-antes.webp) | ![La calle de noche, con sus faroles de costurera](862/calle-ahora.webp) |

## Qué hay
- **Árboles de ovillo y pinos tejidos**, alfileteros en vez de matas, piedras de fieltro recosidas, zacate de hebras y flores con botón. Cada uno está donde estaba el que reemplaza. (`remiendo/ovillo.js`, `remiendo/rincon.js`)
- **El prado acolchado**: retazos de pana, cuadros, punto y lunares, unidos con dos pespuntes. (`remiendo/prado-cosido.js`)
- **La calle**: asfalto con grano, grietas y remiendos de mezclilla; la raya del medio, de puntadas largas de lana. (`remiendo/sendero.js`)
- **La ola** es de raso en pliegues y su espuma, de encaje. El suelo de la ciudad son muros de retazos (864). (`remiendo/tela.js`)
- **Las fachadas**: ventanas hondas con su marco y su reflejo, pisos remachados y uno que otro remiendo cosido. De noche no se encienden todas ni con el mismo tono. (`remiendo/retazos.js: FACHADA`)
- **Los tres portales** son bastidores de bordar, con su tornillo de latón y el paisaje en puntadas. (`remiendo/portales.js`)
- **Los faroles** son un carrete, una aguja, un botón y un dedal. (`remiendo/postes.js`)
- **La puerta roja** es de sarga, gastada donde roza. (`remiendo/tres-cosas.js: PANO`)
- **El carrete de la abuela** se ve enrollado vuelta por vuelta, y su hilo tiene tres cabos.

## Las estaciones siguen
El árbol de la librería florece en rosa en febrero y en rojo en abril, como en el valle: su lana toma el color de `uFlor`. En Navidad el hilo se tiñe de los colores de la fecha.

![En febrero, el árbol de la librería en flor](862/febrero.webp)

## Para tocarlo
- `cuerda(m, puntos, radio, [surco, lomo])` hace cualquier hilo grueso. Las puntadas del camino no pueden pasar de 0.152 de radio: con más tapaban el farol 56 desde el teléfono. Lo cuida `tests/la_subida.mjs`.
- El pie de un farol no puede ser más ancho que el de siempre: `ASIENTOS` lo mide en cada losa.
- De lejos los tejidos se desvanecen (`fwidth` y la distancia): sin eso, en la portada hacían aguas.
