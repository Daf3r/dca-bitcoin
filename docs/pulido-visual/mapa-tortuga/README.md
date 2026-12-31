# Lote 31 · La montaña tortuga, cuarto mapa de la app

El dueño aprobó la tortuga B («la del arrecife») y dio por terminados los bocetos de su mundo. Aquí se vuelve un mapa completo de la app, al nivel del reino y del remendado. Se trabaja y se sube la rama; el PR, el CI y la mezcla son del orquestador (sesión del lote 7): avísale con `send_message` al terminar cada entrega y no abras PR.

## De dónde sale cada cosa
- **La montaña**: `origin/claude/bocetos-montana-siguiente`, `docs/pulido-visual/montana-siguiente` (`LA-MONTANA.md` §22, `montes/arrecife.js`, `arrecife-piezas.js`, `tortuga-comun.js`, `tortugas.mjs`).
- **El mundo**: `origin/claude/bocetos-tortuga`, `docs/pulido-visual/mundo-tortuga` (56 modelos y 15 bloques, unos 800 KB; empieza por su `LEEME.md`). Esa rama no se mezcla. Las imágenes del boceto están en la página privada que te pasó el orquestador.
- **Los fallos, señalados**: `lo-que-falta.jpg`, aquí al lado.

## Lo que ya se midió
- Los bloques son 371 cambios de texto sobre el código viejo de los bocetos. Ahí encajan todos; sobre `main` fallan 103 y sobre la rama del #294, 106. **No se cosen: se pasan** a la forma de mapa de la app, `valle3d/fuente/tortuga/`, como `reino/` y `remiendo/` (650, 656, 660, 690, 691, 720, 721, 730).
- Un mundo no pide archivos de otro: lo que ya hizo el reino y sirve aquí está en `fuente/` (660).
- El mapa entra con `obra: true` en `static/mapa.js: MAPAS`: se ve solo con `?mundo=tortuga` y no sale en el selector hasta que el dueño lo apruebe completo. (Lo aprobó y salió el 31 de diciembre: [859](../../campamentos/859-la-tortuga-entra-al-selector.md).)
- Portada del boceto: 3.38 M de triángulos y 235 dibujos de día; 240 de noche; 256 con lluvia. Topes: 3.6 M y 320, que no se suben. Lo que se baja: hasta 120 KB, con fiestas y paradas pedidas cuando tocan.
- El error de la cosecha en mayo solo sale si se fuerza a mano; el calendario ese mes siembra. No hay nada que arreglar.

## Lo que hay que corregir del dibujo
1. **La cara**: las rayas de las escamas cruzan los ojos y hay un corte oscuro en la barbilla. La mirada, amable y no seria.
2. **Por detrás y de lado**: la aleta alzada es una losa gris sin escamas y la panza, un muro liso oscuro. Se gira en la app y se ve en la maqueta: debe leerse tortuga desde los ocho lados.
3. **El agua junto a la cabeza** parece hielo: que caiga, se mueva y llegue a algún lado.
4. **Corales y tubos separados del muro** (0.36 a 0.40 m) en (28.9, 36.6, 3.1), (14.5, 47.9, 2.6), (13, 31.6, 10) y (21.5, 36.8, 5.9), y un triángulo azul suelto junto al millón. «Tú», fuera del camino en (-2.2, 19.7, 22.4).
5. **La arena vacía** de delante: en la portada, bajo la plaza y en el teléfono. Con vida que tenga sentido en una playa, sin estorbar al saldo ni al dock.
6. **Los cinco siempre**: la portada normal, la lluvia y la maqueta enseñan tres hermanos; la repisa es para los cuatro y Puppy.
7. **El camino roto** de la montaña del fondo.
8. Patas del cangrejo rojo desparejas; ruedas de la carreta que no giran; machete que no parte el coco.

## Lo que nadie ha visto todavía: el movimiento
Los bocetos son fotos. Todo lo que camina, saluda, vuela o cae se mira en tira de cuadros y se mide (`movimiento.mjs --fino`): pasos, manos, cruces y sombras. El hermano pequeño y Puppy están quietos en sus escenas. La tortuga respira y saluda con la aleta alzada (propuesta apagada): si queda natural y ni el sendero ni el millón van encima de lo que se mueve, se enciende. Las fiestas usan los guiones viejos: que las hagan sus diez vecinos.

## Las entregas
1. **La montaña y el pueblo** en `?mundo=tortuga`, con las correcciones 1 a 7, los cinco en la repisa y «Tú» de este mapa. Tiras de las ocho caras, de día, de noche, 1920×1080 y teléfono. **Aquí se para y se enseña.**
2. **La gente y el día**: los diez vecinos, los de siempre de playa, los trece momentos, las escenas de los hermanos y Puppy con su chef de este mapa.
3. **El camino y los lugares**: campamentos, cumbre, seis paradas, dos hitos, orilla y los once lugares; la tele, la maqueta y el letrero con su piel.
4. **Fiestas, lluvia, animales y sonidos**, y lo que falte para encenderlo: fotos, tarjeta en Apariencia y entrada de novedades.

## Reglas
Las de `CLAUDE.md`, y además: nada queda como oso encima de otro ni manos raras; ningún nombre, emblema ni personaje ajeno en el código, los documentos ni las imágenes (esto es una tortuga gigante, y ya); ninguna foto de casa ni dato de la familia en el repositorio, que es público. Campamentos **830 en adelante** (el #294 usa hasta el 791, la tele del 800, el pulido del 860). Pruebas rápidas aquí; las largas, en el CI.
