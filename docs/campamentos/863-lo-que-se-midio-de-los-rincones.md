# 863 · Lo que se midió de los rincones

Las cuentas de los tres rincones del pulido, ya corregidos en el [864](864-los-rincones-corregidos.md): [la laguna](860-el-rincon-de-la-laguna.md), [la puerta grande](861-la-puerta-grande.md) y [el recodo cosido](862-el-recodo-cosido.md).

## Antes y ahora
En la misma máquina, un cuadro tras otro y sin nada más corriendo (`rincones.mjs --mide`). El tiempo es el de en medio de once cuadros en la mejor de varias vueltas, **dibujados sin tarjeta gráfica**: sirve para comparar, no dice lo que tarda un aparato. De una vuelta a otra cambia hasta un 5 %.

| | El valle | El reino | El remendado |
|---|---|---|---|
| Triángulos, en millones | 3.20 → 3.03 | 3.53 → 3.41 | 3.00 → 2.96 |
| Llamadas de dibujo | 243 → 222 | 248 → 233 | 240 → 232 |
| Memoria de las formas, en MB | 68.6 → 71.8 | 91.7 → 98.9 | 76.8 → 80.3 |
| Archivo del mapa comprimido, en KB | 787 → 794 | 852 → 863 | 856 → 863 |
| Un cuadro de la portada, en ms | 1158 → 1266 (+9 %) | 1540 → 1641 (+7 %) | 1414 → 1509 (+7 %) |
| Un cuadro del teléfono, en ms | 590 → 568 (-4 %) | 756 → 781 (+3 %) | 659 → 670 (+2 %) |
| Un cuadro del rincón de cerca, en ms | 787 → 1069 (+36 %) | 1042 → 1210 (+16 %) | 840 → 931 (+11 %) |

- **Llamadas de dibujo**: el peor cuadro del año bajó de 304 a 285 (279 en el teléfono), con tope de 320. Lo cuida `tests/un_dibujo.mjs`.
- **Con el optimizador puesto y quitado** la imagen es la misma: 0 píxeles distintos en 42 tomas, de día y de noche (`rincones.mjs --iguales`). Se compara en dos páginas: dos valles en la misma comparten cuentas y el segundo no sale igual, también en la versión de partida.
- **Los triángulos**: los tres mapas usan menos que antes de empezar. La primera entrega los había subido a 3.36, 3.78 y 3.20 millones; de dónde bajaron está en el 864.
- **El tiempo** de la portada sube de 7 a 9 % aunque haya menos formas: lo que cuesta es el agua, la piedra y la tela, que se calculan en cada píxel. En el teléfono queda entre −4 y +3 %. De cerca sube más, un 36 % en la laguna, 16 % en la puerta y 11 % en el recodo. La calidad automática (506) sigue cuidando los aparatos lentos. **El margen que queda hasta el 10 % es poco:** cada zona del [plan](865-el-plan-por-zonas.md) tiene que devolver tiempo, y no solo triángulos.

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
