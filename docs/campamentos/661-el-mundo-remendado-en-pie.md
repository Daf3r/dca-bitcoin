# 661 · El mundo remendado, en pie dentro de la app

Lote 21, PR B, pasos 4 a 6 del encargo (`LA-MONTANA.md`, apartado 18, en la rama de los bocetos). Un rey de tela y hierro sentado frente al valle: su capa está cosida con retazos de once mundos y el camino es la costura que los une. Solo lo ve quien entra con `/?mundo=remiendo`; la familia sigue viendo el valle de siempre.

![A 1920, de día](../pulido-visual/661/monitor-dia.webp)

De noche y en el teléfono: [monitor-noche](../pulido-visual/661/monitor-noche.webp), [telefono](../pulido-visual/661/telefono.webp). Los tres campamentos: [campamentos](../pulido-visual/661/campamentos.webp).

## Dónde está cada cosa (`valle3d/fuente/remiendo/`)
| Archivo | Qué es |
|---|---|
| `forma.js` | La forma del rey, el trazado del camino, dónde va cada campamento (`RELLANOS`, `PISO`) y dónde se para «Tú» (`PARA`). No se toca. |
| `monte.js`, `moldes.js` | Lo que el resto del valle pregunta sobre la montaña, y lo que se cocina en `remiendo.bin`. |
| `capa.js`, `tela.js` | La tela con sus once retazos, la nieve y la luz de las costuras. |
| `rey.js` | La máscara, las manos, el vitral, los ojos y las brumas. |
| `sendero.js`, `postes.js` | El camino cosido y sus 76 faroles. |
| `carrete.js`, `portales.js`, `otro-mundo.js` | El carrete del que sale el hilo, los portales y el mundo que viene por la rasgadura del cielo. |
| `campamentos.js`, `cascada.js` | El taller, la esfera y el mirador de la cumbre; el río, que nace en el regazo del rey. |
| `lejania.js`, `borde.js`, `lumbres.js` | Los bancos de nubes y el cielo roto; dónde se acaba el mar, y el color del hilo de luz, que cambia en las fiestas. |
| `retazos.js` | Lo pequeño de cada retazo, la ciudad y las puntadas de cuerda. |
| `mundo.js` | Lo que cambia respecto al valle de siempre: el cable, el globo, el huerto, el cielo, los rótulos y el encuadre. |

## Lo que se resolvió
- **La aguja de «Tú»** ya no flota: es la que lleva en la mano, enhebrada (`ropa-mundo.js: vara`). El carrete y su aguja grande estaban encima del camino y él los atravesaba; ahora están detrás, y el hilo pasa por debajo.
- **La cara de «Tú» se ve en todo el camino**, desde el monitor y desde el teléfono, y los 76 faroles también. En 100k, desde el teléfono, la tela le tapa las botas: se acepta. En 1M se para 2 m antes, y así la esfera queda entera.
- **El teleférico** sube hasta una estación alta sobre pilotes, a un lado de la peña de lava. Las cabinas pasan a 60 cm o más de todo, y el cable sube parejo: con la segunda torre más alta hacía un pico y la cabina daba un tirón.
- **El globo** da su vuelta por delante de la ciudad (`RUTA_GLOBO`), porque la de siempre rozaba los edificios.
- **El huerto** va en el prado, a este lado del camino: en su sitio de siempre pasa la calle.

## Lo que pesa
Hay dos medidas, siempre junto al valle de siempre en la misma fecha. **Funcionando**, que es lo que dibuja la app de verdad: lo lejano ya aligerado y las sombras guardadas (`VIVO=1 node valle3d/peso-mundo.mjs valle remiendo`). Y **la foto**, con todo al máximo y las sombras recién hechas: es el peor cuadro, y con ella se compara contra el tope de 3.6 M y 320 llamadas (`node valle3d/peso-mundo.mjs remiendo`).

| Llamadas y millones de triángulos | Funcionando, aquí | Funcionando, el valle | La foto, aquí | La foto, el valle |
|---|---|---|---|---|
| 1920, día corriente | 186 y 1.48 | 198 y 1.59 | 223 y 2.99 | 238 y 3.36 |
| 1920, Nochebuena | 212 y 1.58 | 220 y 1.72 | 243 y 3.18 | 258 y 3.62 |
| 1920, agosto con el pueblo lleno | 186 y 1.88 | 196 y 1.97 | 225 y 4.16 | 240 y 4.53 |
| 390, día corriente | 158 y 0.88 | 177 y 0.97 | 201 y 2.33 | 228 y 2.81 |
| 390, Nochebuena | 182 y 0.94 | 200 y 1.04 | 226 y 2.59 | 250 y 3.06 |
| 390, agosto con el pueblo lleno | 162 y 1.39 | 183 y 1.48 | 208 y 3.40 | 235 y 3.87 |

Funcionando, este mapa pesa menos que el valle en las seis, entre un 5 y un 10 % en triángulos (dos corridas seguidas; varían menos de un 3 %). **Con el pueblo de hoy, la foto no pasa de 3.45 M ni de 287 llamadas** en ninguna fecha ni pantalla, tampoco en la orilla (el valle llega ahí a 4.14 M) ni en la maqueta. Con el pueblo lleno los dos mapas pasan de 3.6 M en la foto. En la portada, este queda siempre por debajo del valle; **sobre la mesa, no**: la maqueta lo pasa por hasta un 2 % (en agosto, 4.18 M contra 4.10; en los farolitos, 4.05 contra 3.97). Nochebuena es la más pesada, igual en los dos: 4.42.

`peso-mundo.mjs` no medía la maqueta hasta el cierre de este PR: `cuadro()` saca el valle de la mesa si no se le pide `mesa: true`, y lo que salía era otra vez la portada. Ya la mide, también con el pueblo lleno.

**Se descargan 116 KB más** que en el valle de siempre, con la orilla dentro (tope, 120; lo cuida `tests/la_malla.mjs`).

De dónde salió lo que se ahorró:
- **La montaña cocinada y más simple**, de 206 mil triángulos a 48 mil. [663]
- **`AHORRA`** (en el `mundo.js` de cada mapa): lo que desde el valle no se nota en el espejo del agua sale de él, y vuelve al mirarlo desde la otra orilla, donde el rey sí se refleja entero. En el valle y el reino se probó y se notaba: ahí no se toca nada.
- Las sombras de los cultivos, las linternas y el viaducto se quitan en la portada y vuelven en su lugar.

## Cómo se comprueba
- `MUNDO=remiendo node tests/la_subida.mjs`: cara, faroles, campamentos, globo, cable y huerto. También `MUNDO=remiendo node tests/tu_no_se_voltea.mjs`.
- `la_subida` mide también que el camino nunca baje y que ninguna cuesta pase de 26 grados (la más parada, 25), con veinte mil saldos en vez de mil; `los_paseos`, el gato, el teleférico y el globo.
- `tests/el_reino.mjs` recorre ya los tres mapas: qué se baja, que sigue al recargar, que sin su malla queda el dibujo y que el saldo no toca la montaña.
- El valle y el reino salen **idénticos, punto por punto**, a los de `main` en 23 fotos de cada uno.
- Aquí no hay tarjeta gráfica: los cuadros por segundo no se han medido.
