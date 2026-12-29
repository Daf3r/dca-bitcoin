# 863 · Lo que se midió de los rincones

Las cuentas de la primera entrega del pulido: [la laguna](860-el-rincon-de-la-laguna.md), [la puerta grande](861-la-puerta-grande.md) y [el recodo cosido](862-el-recodo-cosido.md).

## Antes y ahora
En la misma máquina, un cuadro tras otro y sin nada más corriendo (`rincones.mjs --mide`). El tiempo es el de en medio de once cuadros, **dibujados sin tarjeta gráfica**: sirve para comparar, no dice lo que tarda un aparato.

| | El valle | El reino | El remendado |
|---|---|---|---|
| Triángulos, en millones | 3.20 → 3.36 | 3.53 → 3.78 | 3.00 → 3.20 |
| Llamadas de dibujo | 243 → 243 | 248 → 250 | 240 → 242 |
| Memoria de las formas, en MB | 68.6 → 71.6 | 91.7 → 99.5 | 76.8 → 80.4 |
| Archivo del mapa comprimido, en KB | 787 → 793 | 852 → 862 | 856 → 862 |
| Un cuadro de la portada, en ms | 1247 → 1330 | 1592 → 1723 | 1468 → 1536 |
| Un cuadro del teléfono, en ms | 588 → 600 | 768 → 816 | 658 → 674 |
| Un cuadro del rincón de cerca, en ms | 787 → 1058 | 1129 → 1291 | 856 → 938 |

- **Llamadas de dibujo**: el peor cuadro del año va por 304 (295 en el teléfono), con tope de 320. Lo cuida `tests/un_dibujo.mjs`.
- **Con el optimizador puesto y quitado** la imagen es la misma: 0 píxeles distintos en 42 tomas, de día y de noche (`rincones.mjs --iguales`). Se compara en dos páginas: dos valles en la misma comparten cuentas y el segundo no sale igual, también en la versión de partida.
- **El tiempo** sube de 5 a 8 % en la portada y de 2 a 6 % en el teléfono. De cerca sube más, un 34 % en la laguna, 14 % en la puerta y 10 % en el recodo: el agua, la piedra y la tela se calculan en cada píxel. La calidad automática (506) sigue cuidando los aparatos lentos.

## El peso
El remendado había llegado justo a su tope. `compilar.mjs` quita ahora los espacios que sobran de los textos de los sombreadores: entre 5 y 7 KB menos por mapa, ya comprimidos. No toca las líneas que empiezan por `#`, el espacio antes de `{` (hay piezas que buscan `void main() {`) ni los signos seguidos. Se comprobó que los 123, 115 y 148 sombreadores de cada mapa son los mismos sin contar espacios.

## Las fiestas
La Navidad, las lluvias, el 15 de septiembre y la época seca se miraron en los tres rincones; en el reino, también los difuntos, la Semana Santa y las agostinas. Los regalos y el ayote quedaban dentro del pilón nuevo: ahora están al pie de la casa de guardia.

## `rincones.mjs`
Retrata un mapa siempre desde las mismas cámaras (`rincones.json`). Con `--fuente` arma el de otra copia del repositorio: así salen el antes y el ahora. Las opciones están arriba del archivo.

## Lo que falta
- **Fuera de los rincones** cada mapa sigue como estaba: el prado de abajo, los pinos, las jardineras y los bordillos del reino, la luz de la plataforma de noche, y la ola del prado del remendado.
- **Los pies** que se deslizan al arrancar y al girar siguen igual que en el 791.
- **En el teléfono**, la laguna del valle queda fuera del encuadre: ahí el valle se ve como antes.
- **Las fotos de la app** (`foto-*.webp`) que enseñan estos lugares son todavía las de antes: se vuelven a hacer en los tres mapas cuando el dueño apruebe los rincones.
- No se ha visto en un iPhone ni en una tele de verdad.
