# Campamento 437 · La luz del valle (23 dic 2026)

El dueño quería la escena «lo más pro posible y moderna» y que no se viera plana, sin perder la que ya tiene. Se conserva el dibujo entero: cambia cómo recibe la luz y cómo se mueve.

## Decidido (no se vuelve a preguntar)

- **La escena de hoy se queda.** El paisaje redibujado al estilo del pueblo (`docs/pulido-visual/valle-nuevo/`) está en pausa.
- **El 3D completo va en su propia rama** (`claude/valle-3d`), como demostración. Aquí no entra nada de eso.
- La forma de la montaña, la cumbre y las semillas (`rnd()`) no se tocan.

## La montaña con relieve

| Archivo | Qué hace |
|---|---|
| `macizo.js` | Al pintar la roca pinta también, con los mismos puntos, una **lámina de la forma**: rojo y verde dicen hacia dónde mira cada cara; azul, cuánto se mece cada copa. El dibujo de color es el de siempre |
| `relieve.js` | Los programas de la tarjeta gráfica. `monteConLuz`: luz del astro, sombra teñida, filo encendido, destello corto, copas que se mecen y bruma entre la roca y el bosque. `hacesDeLuz`: haces que nacen del sol y que la montaña tapa. `LUCES`: los colores y las medidas de cada hora |
| `sierra.js` | El lago refleja el sol o la luna (`embalse`) y junta las piezas |

- **Solo con motor.** Con `?motor=svg`, «Esenciales», «Ninguno», la tele y el ahorro de datos, el SVG de siempre. En aparatos marcados `data-ligero`, el motor pinta la montaña como antes.
- Lo más claro se comprime (`pintura - 0.72`): sin eso la nieve se quemaba de día.
- El nombre `uColor` está reservado por Pixi: el uniforme se llama `uPintura`.
- Con ratón y sin `data-ligero`, la sierra va a 60 cuadros por segundo; en lo demás, a 30.
- Con motor se ocultan las cuñas de luz dibujadas (`.rayos`, `.abanico-sol`).
- Los bordes de la escena bajan un punto con un degradado en `.montana::before`. **No** en `.escena::before`: ese es el velo que protege la lectura del saldo.

## La plaza

Losas en perspectiva (finas junto a las casas, grandes delante), luz del lado del astro, penumbra hacia quien mira, un canto de piedra y pasto que se mete en el borde (`arte-pueblo.js: empedrado`). De noche, los charcos de luz de los faroles son degradados.

## La profundidad con el ratón (`parallax.js`)

La montaña es el eje y no se mueve. Detrás, cada plano va más cuanto más lejos está: cielo 18 px, volcanes 15, valle con motor 12, sierra cercana 9. Las matas y rocas del borde (`v-lindero`) van en su propia franja `svg.par-frente`, solo desde 1100 px, 17 px **al revés**. El puntero llega con calma: ya no salta.

## Los osos

- **La cara gira.** Los rasgos van en un grupo `faz` que se corre dentro de la cabeza; las orejas, un poco al revés. Vale para los del pueblo, los de la cumbre y «Tú».
- **Miran a su alrededor** (`postura-oso.js: mirada`): casi siempre al frente y, cada tres a seis segundos, a un lado, con un parpadeo en el giro.
- **Platican** (`vida-quieta.js: turnoDeCharla`): los que están juntos, una pareja a la vez. Uno habla y el otro asiente.
- **Se fijan en el ratón** si pasa cerca y mientras se mueve (`puntero-osos.js`). No se toca nada: solo miran.
- De pie, el peso pasa de un pie al otro; al andar, el cuerpo va por delante y las orejas llegan después.

## Pruebas

`tests/diecinueve_luz.mjs` (en el CI): la mirada no salta, los cuatro planos en su orden, la montaña quieta, el velo del saldo, «Esenciales» y el teléfono sin capas de más.

`tests/resistencia_expedicion.mjs` contaba el total de láminas en la tarjeta gráfica y fallaba al azar desde el 435: el humo, las aves y los osos que se giran suben su dibujo la primera vez que se ven. Ahora mira en qué encuadre nació cada una y exige que no quede viva **ninguna** de los anteriores.

Sin probar aquí: una tarjeta gráfica real con la app completa y Safari de iOS.

## Cierre de la revisión

- El pueblo del teléfono pesa 142 nodos (antes, 120): los 22 de más son la luz del suelo, y once de ellos son degradados y sus paradas. Su tope parcial pasa a 145; el del valle entero sigue en 300.
- Los comentarios de los sombreadores van al final de su renglón: `recorte.py` quita los que ocupan una línea entera y cambiaba el código servido.
- Con el ahorro de datos encendido a media sesión, la calle suelta también el lienzo de sus osos (`calle-viva.js: revisar`).
