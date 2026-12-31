# 847 · Las fiestas que llegan por mar

Lote 31, entrega 4. El circo, el cine, la fogata y las piscuchas eran los del valle, puestos en la arena. Ahora están hechos con lo que hay en la playa. Láminas 27 y 28 en `docs/pulido-visual/mapa-tortuga/mas-pro/`.

| Fiesta | De qué está hecha |
|---|---|
| El circo, en enero | La carpa son doce velas de lancha cosidas, con sus cabos y sus remiendos. El mástil lleva canasta de vigía y las sogas terminan en anclas. La pista es de arena rastrillada, con boyas y conchas alrededor. El malabarista lanza cocos, el osezno camina sobre una boya y la tarima es medio barril |
| El cine | La pantalla es la vela mayor, templada entre dos troncos. La linterna es un barrilito con su lente y una caracola de bocina. Sin película, sombras de recorte: la luna, las olas y una tortuga que nada |
| La fogata del viernes | Madera de mar, rueda de piedra de coral y conchas. La sal de la madera arde celeste por abajo. Troncos lavados con su manta, y la leña amarrada |
| Las piscuchas, en octubre | Mantarrayas de papel, con motas, cuernitos y varitas |

**No cambia nada de lo que hacen los osos**: las medidas, los sitios y los guiones son los del valle. Solo cambian las piezas.

## Cómo está hecho
- **`fiestas-carpa.js`** trae las piezas y se pide solo ese día (9 KB comprimidos). `circo-piezas.js`, `cine-piezas.js` y `fogata-piezas.js` de esta carpeta apartan el sitio y se llenan al llegar (`fiesta-que-llega.js: luegoDe`). `piscucha-forma.js` va con el mapa, porque las diez se arman juntas.
- **La soga de cada ancla sube con la tela**, y el ancla queda clavada desde antes. Si la soga fuera con el ancla, a media tarde quedaría en el aire.
- **El rótulo va arriba de la entrada**, no en el alero: ahí lo tapaba el sombrero del malabarista.
- **Para no tocar los otros mapas**, lo común solo ganó huecos: el color de más de la llama (`enseres-ano.js: fuego`), el grano del papel (`GRANO`), la bola del malabar (`bola`) y que la vela y la linterna puedan venir hechas. Las cuatro fiestas salen idénticas en el valle, el reino y el remendado.

## Lo que se midió
| | Triángulos | Llamadas |
|---|---|---|
| La función, en la tele | 2.94 M | 275 |
| La fogata, en la tele | 2.89 M | 268 |

`movimiento.mjs --fino` marca los cocos porque van rápido por el aire; en el valle marca lo mismo con las bolas.
