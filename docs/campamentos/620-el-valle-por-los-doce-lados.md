# 620 · El valle visto por los doce lados

Primer paso de la idea 43, «La maqueta que giras». Antes de construir nada se miró el valle de hoy cada 30 grados y se contó lo que cuesta.
La herramienta quedó en `valle3d/giros.mjs`: saca la hoja completa en unos 15 segundos (`node giros.mjs hoja.png --alto 28 --hora tarde`).

- [Desde arriba, 26 grados](../pulido-visual/maqueta/620-hoy-desde-arriba.webp)
- [A ras, 9 grados, al atardecer](../pulido-visual/maqueta/620-hoy-a-ras.webp)
- [Cada lugar por detrás](../pulido-visual/maqueta/620-hoy-por-detras.webp)

## Qué se ve mal en cada ángulo
0° es la portada; se gira hacia el naciente (la derecha).

| Ángulo | Lo que se ve | Lo que está mal | Llamadas |
|---|---|---|---|
| 0° | El valle de siempre | La plaza sigue como una losa lisa hasta un corte recto en x = −90; el prado de delante está vacío | 282 |
| 30° | Pueblo, sendero y río | El viaducto acaba en el aire; el prado, vacío | 282 |
| 60° y 90° | El bosque del naciente | Un corte recto en z = 14: al norte no hay un solo árbol. El horizonte se acaba (a los 90° ya asoma el borde del agua) | 280 |
| 120° y 150° | La espalda de la montaña | La falda de atrás es un domo verde y liso, sin lomas, árboles ni piedras; una esquina del bosque cae a pico en el agua | 276 |
| 180° | La espalda de frente | Lo mismo, y toda a la sombra: la luz viene siempre de delante. El agua se corta en línea recta | 277 |
| 210° y 240° | La playa y el puente | Se ve el revés de la playa; la montaña nevada de detrás se mete en el cuadro o tapa la cámara | 276 |
| 270° | El viaducto a lo largo | La vía termina en la nada, en x = −152 | 276 |
| 300° y 330° | Pueblo y cafetal | El cafetal y el terreno se cortan rectos en el poniente | 277 a 279 |

Los lugares, de cerca y por detrás: las casas, la iglesia, la escuela, la biblioteca y las estaciones **ya tienen techo por los cuatro lados y pared de atrás, pero la pared está vacía**;
las de la plaza llevan dos ventanas desde el 553, solo cuando se mira desde la cumbre. Un árbol redondo tapa la cabaña por detrás. El puente, el tren, el teleférico, la laguna y el
muelle están completos por todos los lados.

## Lo que cuesta
Un cuadro entero, con todo a la vez (lo que se ve, las sombras y el espejo del lago), un día cualquiera y la Nochebuena con cohetes:

| | Día cualquiera | Nochebuena |
|---|---|---|
| Lo que se ve | 153 | 181 |
| Las sombras | 69 | 81 |
| El espejo del lago | 62 | 65 |
| **Todo** | **284** | **327** (se pasa de 320) |

El ángulo casi no cambia la cuenta: desde lejos siempre cabe todo. De los 1.75 millones de triángulos que se ven, a esa distancia sobra más de la mitad (490).

## Lo que se decidió
1. **La maqueta es un corte del valle**, no el valle con la cámara suelta: una pieza de 190 × 230 metros con las esquinas redondas, sobre una mesa de madera. Fuera quedan el borde del
   mundo, las sierras del fondo, la montaña nevada y el faro (está a 150 metros, en medio del agua).
2. **El canto se ve**: capas de tierra donde hay suelo, y agua cortada como resina donde hay lago.
3. **El agua de la maqueta no hace de espejo.** Ahorra 65 llamadas y medio millón de triángulos, y es lo que tendría una maqueta de verdad. Con eso Nochebuena baja a unas 262 y queda
   sitio para lo nuevo sin recortar nada.
4. **El tren sale de un túnel**, como en las maquetas de trenes: una loma en el canto del poniente, con su boca. El que se va no desaparece en el aire.
5. **La espalda de la montaña es de verdad**: se talla en el terreno (`terreno.js`), solo detrás del filo, así que la portada queda igual punto por punto. El bosque de atrás y los fondos de
   las casas se arman la primera vez que se abre la maqueta; quien no la abre no paga nada.
6. **La luz es la de la hora**, con un relleno que acompaña a la cámara, para que la espalda no sea una mancha.
7. **Se acerca hasta ver un osito a la quinta parte de la pantalla**, y no más: la cámara se queda siempre fuera de las casas, los árboles y los osos.
8. **Los rótulos que solo se leen de frente** (la escuela, los letreros del sendero, la parada) no se repiten detrás: por detrás se ve la madera.
9. **En el Modo ambiental gira sola**, muy despacio, y se detiene en cuanto alguien la toca.

Sigue en [621](621-la-espalda-del-valle.md) (la espalda), [622](622-la-maqueta.md) (la maqueta) y [623](623-la-maqueta-ligera.md) (lo que cuesta).
