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
- **El teleférico** sube hasta una estación alta sobre pilotes, a un lado de la peña de lava. Las cabinas pasan a 30 cm o más de todo.
- **El globo** da su vuelta por delante de la ciudad (`RUTA_GLOBO`), porque la de siempre rozaba los edificios.
- **El huerto** va en el prado, a este lado del camino: en su sitio de siempre pasa la calle.

## Lo que pesa
Un cuadro entero, el peor caso, con `node valle3d/peso-mundo.mjs remiendo`:

| | Llamadas | Triángulos |
|---|---|---|
| 1920, día corriente | 226 | 3.52 M |
| 390, día corriente | 206 | 2.87 M |
| 1920, Nochebuena | 246 | 3.77 M |
| 1920, agosto con el pueblo lleno | 228 | 4.69 M |

El pueblo lleno suma cerca de un millón en cualquier mapa: el valle de siempre, en Nochebuena y lleno, llega a 4.45 M; este, a 4.60. Se descargan 91 KB más que en el valle de siempre (tope, 120 KB).

Bajó de 4.26 M así:
- **`pesado` (`montar.js`)**: lo que desde el valle no se nota en el espejo del agua sale de él y **vuelve al mirarlo desde la otra orilla**, donde el rey sí se refleja entero. Solo en los mapas con `AHORRA` en su `mundo.js`; en el valle y el reino se probó y se notaba, así que ahí no se toca nada.
- Las sombras de los cultivos, las linternas y el viaducto se quitan.
- La máscara y las manos van con cubos de 30 y 32 cm en vez de 24 y 26: se miraron de cerca y se ven iguales.

## Cómo se comprueba
- `MUNDO=remiendo node tests/la_subida.mjs`: cara, faroles, campamentos, globo, cable y huerto. También `MUNDO=remiendo node tests/tu_no_se_voltea.mjs`.
- `tests/el_reino.mjs` recorre ya los tres mapas: qué se baja, que sigue al recargar, que sin su malla queda el dibujo y que el saldo no toca la montaña.
- El valle y el reino salen **idénticos, punto por punto**, a los de `main` en 23 fotos de cada uno.
- Aquí no hay tarjeta gráfica: los cuadros por segundo no se han medido.
