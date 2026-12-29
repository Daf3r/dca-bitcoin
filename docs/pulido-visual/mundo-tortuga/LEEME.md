# El mundo de la tortuga: los modelos del boceto

56 modelos y 15 bloques, escritos sobre el código de los bocetos (`claude/bocetos-montana-siguiente`). **Esta rama no se mezcla**: es de donde lee el lote. Los bloques son cambios de texto; sobre esa rama encajan los 371 y sobre `main` fallan 103, así que se pasan a `valle3d/fuente/tortuga/`, no se cosen.

- `modelos/bloque-*.mjs`: qué archivo de la fuente cambia y qué modelo pone. El orden, en `modelos/vestidos.mjs`.
- `modelos/*.js`: las piezas, por tema (`pueblo-`, `gente-`, `dia-`, `camp-`, `paradas-`, `sitios-`, `fiestas-`, `medianas-`, `tiempo-`, `animales-`, `orilla-`, `siempre-`, `tu-`).
- `encaja.mjs`: con qué se contó lo que encaja.
- `img/lo-que-falta.jpg`: los fallos del dibujo que corrige el lote.
