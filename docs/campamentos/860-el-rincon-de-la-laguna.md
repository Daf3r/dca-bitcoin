# 860 · El rincón de la laguna

Primer rincón del pulido de los tres mapas: la laguna y el último tramo del río, en el valle. Los otros dos son [la puerta grande del reino](861-la-puerta-grande.md) y [el recodo del remendado](862-el-recodo-cosido.md). Lo que se midió está en [863](863-lo-que-se-midio-de-los-rincones.md).

**Decidido:** se trabaja por rincones, uno por mapa y llevado al máximo, y no por capas en los tres a la vez. Así el dueño ve de una vez hasta dónde puede llegar cada paisaje y dice que sí antes de extenderlo. Cada rincón trae su árbol, su piedra, su zacate, su farol y su agua: ninguno es de otro mapa con otro color.

| Antes | Ahora |
|---|---|
| ![La laguna antes](860/laguna-antes.webp) | ![La laguna, con fondo, tule y muelle con veta](860/laguna-ahora.webp) |
| ![La laguna de noche, antes](860/noche-antes.webp) | ![De noche, con el farol del muelle en el agua](860/noche-ahora.webp) |

## Qué hay
- **El agua tiene fondo.** En lo bajo se ven los cantos; hacia el centro se pone honda. La orilla está mojada y la espuma nace donde el agua topa, no en una raya pareja. (`laguna-viva.js`)
- **El río corre parejo.** Dos corrientes se relevan, así que el dibujo no se estira ni da un salto al repetirse. Cada piedra de la corriente parte el agua y deja su estela río abajo. (`rio-vivo.js`)
- **Las peñas** son redondas por el uso, con caras de fractura, capas y musgo arriba. (`piedra-viva.js`)
- **Las plantas van hoja por hoja**: tule, zacate, platanillo, nenúfares con su tallo y un sauce. Cada una se mece desde su raíz. (`hierbas-vivas.js`)
- **El muelle** tiene veta, cabezas de clavo y el pie oscuro donde moja. (`muelle-laguna.js`)
- **La sombra de contacto** oscurece el suelo donde algo se apoya. Es una imagen pequeña que lee el suelo, sin dibujos de más. (`asiento.js`)

## Para tocarlo
- Lo que se siembra está en `rincon.js`, con sus listas de sitios. Lo que ya estaba sembrado al azar en ese pedazo se quita ahí mismo.
- `hierbas-vivas.js`, `piedra-viva.js`, `asiento.js` y `guijas.js` son de los tres mapas. Para una planta nueva: un `Modelo` con la raíz anotada en `hueso` (10 más la altura de la raíz) y se mece sola.
- Las piedras de la corriente se plantan en el lecho aunque no se vea, y el gato necesita la peña de la orilla para bajar de la barca. Lo cuida `tests/nada_flota.mjs`.
