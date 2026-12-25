# 641 · Los osos, con peso

**De la lista del [640](640-que-se-mueve-y-como.md):** el pie que resbala, la cabeza que no se adelanta, el cuerpo que arranca y frena sin sentirlo, y la ropa y las orejas clavadas al hueso. Se arregla en el motor, una sola vez, y lo heredan todas las escenas: los guiones no cambian.

![Antes, arriba de cada par; ahora, debajo](../pulido-visual/641/antes-y-ahora.webp)

## Qué hace ahora un oso
| Momento | Qué se ve |
|---|---|
| Antes de echar a andar | Mira hacia donde va, se encoge un poco y luego voltea y sale. La cara va un cuarto de segundo por delante del cuerpo |
| Al andar | El pie que apoya se queda donde pisó: talón, planta y punta. El paso cuenta los metros que de verdad avanza, también cuando se aparta de alguien |
| Al voltear | El cuerpo tarda un instante en seguir a la cara y al final se pasa un poquito |
| Al arrancar y al parar | Se inclina hacia donde acelera y hacia atrás al frenar; al parar se asienta |
| De un camino a otro | No se frena en seco: gasta el impulso que traía. Antes un osezno pasaba de 3.15 m/s a 0.06 en un cuadro |
| Al cambiar de papel | Sigue con el pie que iba y se pone al paso de los demás poco a poco |
| Orejas, falda, globos, farol e hilo de pescar | Llegan un instante después, con su muelle |
| Falda y manto | Cuelgan a plomo, se mecen y se abren lo que piden los pies |

## Cómo está hecho
- **`valle3d/fuente/peso.js`** mira cada cuadro cuánto se movió el oso y de ahí saca todo. No guarda nada entre visitas. En una foto, o si el reloj salta, queda la postura del guion, sin muelles: dos aparatos ven la misma foto.
- **`gestos.js`** lo suma encima de lo que pide cada guion, así que sirve igual andando, bailando o de lado.
- **La falda es un hueso nuevo, el 17**, de la cintura al ruedo. Lo que cae sobre ella (delantal, manto, lazos) la obedece según su altura. Los abrigos cortos del faro y del teleférico no lo usan: son tiesos y de ellos cuelga la mochila; con ellos solo se acorta el paso.
- **`camina.js: antesDeIr`** da la mirada y el impulso de antes de salir; lo usan los que cambian de escena (`momentos.js`) y los que pasean por la plaza (`vida.js`).
- **A brincos, el cuerpo casi no se inclina** por la velocidad: en la rueda de la cumbre, el chiquitín y el guía juntaban la cabeza.

## Medido
| | Antes | Ahora |
|---|---|---|
| El pie que apoya resbala: plaza, posada, desfile | 52, 52 y 46 % | 29, 19 y 9 % |
| Al llegar a la posada, la misa, la cena y la cosecha | 52, 51, 51 y 54 % | 20, 25, 22 y 26 % |
| La cabeza se adelanta al voltear en la plaza | 0.00 s | 0.10 s |
| Las orejas se quedan atrás (plaza, posada) | 2° y 0° | 9° y 12° |
| Cada cuadro, los osos de la plaza | 0.10 ms | 0.14 ms |
| Saltos en las escenas ya puestas, con la medida fina (91 momentos) | 256 | 330 |
| Saltos al llegar a cada escena, con la medida normal | 33 | 40 |

**Por qué hay más avisos y se ve mejor:** los que suben son los del pie (de 10 a 78 en la medida fina), y son el pisotón. Un pie que resbala va y viene como un péndulo, sin sobresaltos; uno que pisa se para de verdad. Se miraron en tiras los que más puntuaban: los oseznos corriendo por los charcos y el cartero en su esquina. Los de cabeza y mano quedan como estaban.

**Lo que resbala todavía** es casi todo al arrancar, al frenar y al dar la vuelta en el sitio, y debajo de las faldas, donde el paso es más corto para que el zapato no atraviese la tela.

## Lo que se dejó y por qué
- **Las puntas de la bufanda no tienen hueso.** Van pegadas al pecho y caen sobre los brazos: sueltas, se meterían en ellos.
- **José y la mano.** Al andar, la mano le entraba en el manto; ya pasaba antes. Ahora pasa por fuera.
- **Los que se cruzan al cambiar de escena** siguen tocándose casi igual que antes (428 avisos y 465 ahora, con las 91 escenas una tras otra). No es del motor sino de los caminos, y va en el 645.

## Cómo se comprueba
- `node valle3d/peso.mjs nada posada` da las cifras de arriba; con `--fuente <carpeta>`, las de otra versión.
- `node valle3d/tiras.mjs hoja.png posada --quien jose --desde 50 --solo --pies` baja la cámara a las patas y quita a los demás.
- Hecho para quien añada vecinos (lote 18): nada cambió de nombre. Una prenda con vuelo se hace con `falda()` y ya trae su hueso.
