# 646 · Cuatro curvas con nombre

**De la medida del [640](640-que-se-mueve-y-como.md):** en los estilos había unas 50 curvas distintas, casi todas parecidas y ninguna con nombre. Por eso dos cosas que hacían lo mismo no se movían igual. El [642](642-una-sola-manera-de-abrir.md) puso nombre a dos; aquí se añaden otras dos y toda la interfaz usa esas cuatro.

## Cuál usar
| Nombre | En JS (`movimiento.js`) | Para qué |
|---|---|---|
| `--m-llega` | `LLEGA` | Lo que entra: una ventana, una fila, una tarjeta. Sale rápido y frena suave |
| `--m-va` | `VA` | Lo que se va |
| `--m-cambia` | `CAMBIA` | Lo que ya se veía y pasa a otro sitio o a otro valor: la moneda que se voltea, el nivel del lago, el sobre que se abre |
| `--m-asoma` | `ASOMA` | Lo pequeño que aparece y se pasa un poquito antes de quedarse: el osito del aviso, un icono del dock, una marca |

Los tiempos siguen siendo tres: `--m-corto` (160 ms), `--m-medio` (260) y `--m-largo` (340). Una llegada larga de adorno, de más de 0.7 s, usa `--t-sale`, que es más tranquila.

**Una animación nueva de la interfaz usa estos nombres.** Lo comprueba `tests/ventanas.mjs`: cuenta las curvas escritas a mano en los estilos y falla si aparece una más.

## Lo que sigue escrito a mano, y por qué
- **La escena.** Lo que va con `--t-gesto`, `--t-accion` o `--t-ambiente` lleva su tempo propio [39b] y no se toca: la fogata que prende, la bandera que se iza, el brinco de los osos.
- **Los trenes, los portones y la moneda que se hunde en el lago.** Aceleran y frenan como lo que son.
- **Dos adornos muy largos** (9 y 26 segundos): el acercamiento de la entrada y el de una lámina.
- **El farol del dock y el osito que camina hasta él.** Van con el paso entre pestañas, que se afina cuando entre el lote 11.
