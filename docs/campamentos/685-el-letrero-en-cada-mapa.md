# 685 · El letrero de la tele en cada mapa

El letrero ([680](680-la-tele-despejada.md)) es la misma pieza en los tres mapas: las medidas, las letras, la vuelta de la tabla y el farolito no cambian. Lo que cambia es la piel, que cada mapa escribe en su `piel-letrero.js`.

![En el valle, en el reino y en el mundo remendado](../pulido-visual/680/pieles.webp)

| Mapa | Los postes | Arriba | Las tablas |
|---|---|---|---|
| El valle | madera con zunchos | las tejas del pueblo | madera claveteada |
| El reino | sillares con sus almenas | una viga de piedra | azules en marco de piedra; la que gira, un pendón entre dos varas |
| El mundo remendado | medio de sillares y medio de madera, amarrados con cuerda | un pedazo de cada techo, cosidos | una de tablas y otra de pizarra, con puntadas y remaches de latón; la que gira, tablas con punta de pizarra |

- **Un mapa nuevo escribe la suya**: `poste`, `remate`, `fija` y `gira` reciben el modelo y las medidas, y tres listas dan los colores (`TONO`), el sobre del cartero (`LACRE`) y cuánto sobresalen las letras (`HONDO`).
- **El centro de cada tabla es de las cifras**: los adornos van en las esquinas. La cifra va siempre en crema sobre oscuro.
- Los seis lados se miran con `poste`, `remate` y las tablas puestos en su prado, de día y de noche: por detrás también está terminado, porque se ve al pasear la cámara.

## Dónde está
`valle3d/fuente/piel-letrero.js`, `reino/piel-letrero.js` y `remiendo/piel-letrero.js`. `letrero-tele.js` pone las medidas.
