# 866 · La vista desde la cumbre, en el mundo remendado

En el mundo remendado, al sentarse en la cumbre con los tres, algo verde y oscuro tapaba media pantalla. Parecía el cactus grande. No era el cactus: era **la capucha, vista por dentro**. El asiento está medido en metros desde los tres ([553](553-la-vista-desde-la-cumbre.md)), y en este mapa ese punto cae dentro de la montaña.

![Antes: la capucha tapaba la vista](866/cumbre-antes.webp)
![Ahora: por el otro hombro, con el lago y los volcanes](866/cumbre-ahora.webp)

## Qué cambió
- **El asiento es de cada mapa** (`mundo.js: ASIENTO`). En el remendado se mira por el hombro del poniente. Se ven los tres, la ciudad, el cafetal, el tren, el lago y los volcanes.
- **El vuelo entra por ese mismo lado** (`otra-orilla.js: LADO`). Antes daba la vuelta por el naciente y cruzaba la montaña. Ahora pasa por delante de los tres y se acerca un poco antes, para no cruzarse con la punta del respaldo.
- **Los tres se corren a la orilla de la manta** (`remiendo/tres-lugares.js: A_UN_LADO`), en el mismo orden en que ya estaban. Los puntos de antes eran para la cámara del otro lado, y el guía le tapaba la cabeza al de la camisita.
- **La otra orilla empieza más allá y acaba antes** en este mapa: de camino se le veían las dos puntas, cortadas a plomo.

La montaña, la cumbre, la bandera y los cactus están donde estaban. En el valle y en el reino no cambia ni un píxel.

## Se miró en imagen
- En seis tamaños: 1920 × 1080, teléfono de pie y acostado, tableta, cuadrada y ultraancha. De día, de tarde, de noche y en Navidad.
- El vuelo en dieciséis cuadros desde la portada, y en tres más desde la cumbre, «Tú», la playa, los hermanos y la laguna.
- Con los hermanos en su manta, en el cuento, en la cena y dormidos. Y en la app, con su cartel y su barra.

Queda igual que en los otros mapas: en la cena, en el cuento y dormidos no se corren, así que de noche el guía le tapa un poco la cabeza al de la camisita.

## Cómo se prueba
`tests/la_subida.mjs` mira, en los tres mapas y en seis proporciones, que desde el asiento se vea a los tres y que en la segunda mitad del vuelo no haya nada a menos de dos metros de la cámara. Con el asiento de antes, falla: 0 de 3 a la vista.

`tests/valle_3d.mjs` (parte `andan`) sigue pidiendo que las cabezas de los tres queden por debajo del 40 % de arriba, para que se vea el paisaje.
