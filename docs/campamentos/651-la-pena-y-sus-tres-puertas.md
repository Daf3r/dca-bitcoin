# 651 · La peña y sus tres puertas

La montaña del reino, dentro de la app: una peña con tres anillos de muralla, un camino de losas que entra por cada puerta y, arriba, la capital. El diseño es el que aprobó el dueño (`LA-MONTANA.md`, apartado 11, en la rama `claude/bocetos-montana-siguiente`); aquí, lo que quedó en el código. Solo se ve con [`?mundo=reino`](650-los-mundos-del-valle.md).

![A 1920, de día](../pulido-visual/651/1920-dia.webp)

| | De noche | En el teléfono |
|---|---|---|
| | ![A 1920, de noche](../pulido-visual/651/1920-noche.webp) | ![A 390, de día](../pulido-visual/651/390-dia.webp) |

## Los campamentos
La cifra, la altura y la bandera son las de siempre. **Nada se enciende por comprar**: todo sale de por dónde va «Tú» (`uTu`).

| | 100k · La puerta | 1M · El arco del árbol | 10M · La corona |
|---|---|---|---|
| Antes de llegar | Rastrillo abajo, braseros apagados | El árbol, verde | Ventanas y vitral apagados |
| Al llegar | Sube el rastrillo y se encienden los braseros | Florece | Se enciende la capital |
| Quién lo cuida | Quien guarda la puerta | [Quien riega el árbol](652-el-reino-por-dentro.md) | Quien ordena los libros |

## La regla de las puertas
En dos tramos, del metro 89 al 111 y del 240 al 250, una puerta tapa a «Tú». **Esos metros se andan, pero no se cuentan**: los cruza a pie y ningún saldo lo deja ahí. Es solo dónde se dibuja; ninguna cifra, parada ni etapa cambia. (`reino/monte.js: OCULTOS`, `terreno.js: enCamino`)

## De qué está hecho
| Archivo de `valle3d/fuente/reino/` | Qué es |
|---|---|
| `forma.js`, `monte.js` | La peña, la ruta, los rellanos y por dónde baja el agua |
| `cuaja.js`, `piel.js`, `pena.js` | De la forma a una sola malla, y su material: roca, sillares, musgo, nieve, ventanas y fuego |
| `murallas.js`, `puertas.js`, `casas.js`, `capital.js`, `cascada.js`, `canteria.js` | Una función por pieza |
| `sendero.js`, `postes.js` | El camino de losas, sus gradas y sus 76 faroles |
| `gente.js`, `ropa-mundo.js` | Los nueve vecinos y su ropa |

**Los vecinos**, de lejos, son una sola malla; cuando la cámara se acerca a menos de 34 metros se arman los de verdad, con los moldes de la plaza.

## Cómo se comprueba
- `node tests/la_subida.mjs`, sin navegador, con rayos contra las mallas de verdad: con mil saldos y con uno, dos o tres campamentos, ninguno queda detrás de una puerta ni camino abajo; la cara de «Tú» se ve entera en los 342 metros que cuentan, desde el monitor y desde el teléfono, y de cuerpo entero en los tres campamentos.
- `MUNDO=reino node tests/subida_3d.mjs`: la subida, en la escena.
