# 473 · El valle ligero del teléfono

El dueño midió su iPhone con el valle en 3D puesto (23 dic 2026, «Medir este aparato»): 29 fps con la montaña a la vista, 47 en todo el recorrido y **15 en
reposo**. En su PC va fluido. Pidió que el teléfono fuera más optimizado **sin quitar nada**.

## Qué cambia en un teléfono o una tableta
`montar.js: LIGERO` (puntero grueso y menos de 900 px en el lado corto; `op.ligero` lo fuerza en las pruebas). En el PC no cambia nada.

| Qué | PC | Teléfono |
|---|---|---|
| Bosque (`vegetacion.js: enFranjas`) | Cada especie entera | En cinco franjas: lo que cae fuera de la pantalla no se dibuja |
| Lo redondo (`util.js: obra`, `osos.js: calidad`) | Cortes de siempre | Menos cortes; a ese tamaño no se nota |
| Mapa de sombras | 4096 × 4096, cada 2 cuadros | 2048 × 2048, cada 4 |
| Reflejo de la laguna | Cada 2 cuadros | Cada 4 |
| Ritmo | El de la pantalla | 30 cuadros por segundo, parejos |
| Al deslizar la página | Sigue vivo | Se para, como el dibujo, y retoma donde iba |

## Medido
En 430 × 873, el 23 de diciembre a las 11:00, triángulos por cuadro (la prueba no depende de la gráfica):

| | Antes | Ahora |
|---|---|---|
| Vista principal | 1.85 M | 1.59 M |
| Media de un cuadro, con sombras y reflejo | 2.76 M | 2.00 M |
| Puntos de sombra por cuadro | 8.4 M | 1.0 M |

A la mitad de cuadros por segundo, la gráfica dibuja cerca de un tercio de lo que se le pedía antes. **Falta medirlo en el iPhone del dueño**: aquí no hay uno.

## Decidido
- **En el teléfono no se quita nada**: `tests/valle_3d.mjs` cuenta pinos, matas y vecinos en los dos y exige que sean los mismos.
- Treinta parejos se ven mejor que un ritmo que sube y baja, y calientan menos.
- «Medir este aparato» dice ahora «Valle en 3D» cuando está puesto. Antes decía «SVG» y confundía.
