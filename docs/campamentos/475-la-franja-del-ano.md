# 475 · La franja del año

Idea 96 de [la próxima versión](../proxima-version.md). Los doce meses encima de la lista de «Movimientos» (`franja-ano.js`): tocas uno y la lista va ahí.

## Qué se ve
- Cada mes lleva una barrita con **cuántos movimientos tiene en la lista**, no cuántos sats: dice cuánta lista hay ahí. No lleva precio ni compara montos (el mapa
  de calor y el histograma de precios siguen descartados). Va con raíz cuadrada: recto, un mes de trescientas compras dejaba a los demás en una raya. El número
  exacto está en el nombre («octubre 2026: 15 compras, 1 traslado»), que se ve al pasar el ratón. Todos los años comparten la misma escala.
- Un mes vacío sale apagado, sin barrita, y no se toca. El que se está viendo lleva la píldora de tinta y cambia al bajar.
- Cuenta lo que la lista enseña: respeta la búsqueda, los filtros y las fechas.
- **No sale** con menos de dos meses, con la lista corta (8 movimientos o menos, que tampoco lleva buscador) ni ordenada por monto o por sats, porque ahí la lista
  no va por meses.
- No sustituye al filtro «Mes»: ese deja solo un mes; la franja lleva la lista a él y se puede seguir bajando.

## En cada pantalla
- **Monitor**: un año entero, con sus flechas para pasar de año. **Teléfono**: se desliza, y el año se queda pegado a la izquierda; al saltar nunca queda un mes partido
  junto a él (`acomodar`).
- Se queda bajo la mini-cabecera al bajar, solo con pestañas y con 600 px de alto o más. En un teléfono acostado y en «Todo junto» se queda en su sitio.
- **Teclado**: una sola entrada con el tabulador; ← y → van de mes en mes y saltan los vacíos, Inicio y Fin, y Re Pág y Av Pág de año en año. Las flechas no mueven
  la lista: eso lo hace Intro. El tabulador sigue en la cabecera del mes marcado y Mayús + Tab vuelve de ahí a la franja.

## El salto
- `lib.js: tramoHasta` decide qué filas pintar. Cerca, la lista se amplía. Lejos (más de `TOPE_SALTO`, 100 filas) **empieza en ese mes**, y arriba sale «Ver N más
  recientes» (`#ver-antes`), que añade meses enteros sin mover lo que se está leyendo. Así un libro de miles nunca pinta miles de filas para llegar a 2021.
- `F.inicio` (`lista.js`) es siempre la primera fila de un mes (`inicioDeMes`), y vuelve a 0 al buscar, filtrar u ordenar.
- El viaje se anima si queda a menos de tres pantallas; de lejos, o con efectos en «Ninguno», va directo. Mientras dura no se marcan los meses que pasan de largo.
  Si se interrumpe a medio camino, manda lo que se ve.
- El mes más viejo puede no llegar hasta arriba, porque la página se acaba: la marca se queda en el que se tocó.
- Quien sube otra vez nada más llegar a un mes también ve la marca subir con él. Antes se quedaba en el mes tocado.

## Lo que muerde
- La marca es `aria-selected` (un `listbox`) y no `aria-current`: hay reglas `:has([aria-current])` y con ellas cada cambio de mes repasaba los estilos de toda la
  página (72 ms, medido; ahora 0.3).
- El nombre de un mes es su propio texto: tres letras a la vista y el resto detrás, sin tamaño (`.fr-mes small`). Con `aria-label`, axe avisa de que «oct» no está
  en «octubre».
- Cada mes son dos nodos y su barrita es un `::before`: con mil compras, `test_ui` no deja crecer la página más de 1100 nodos y ahí va incluida la franja.
- Del título a la primera fila hay 73 px más que antes, los de la franja. `test_ui` (63·307) y `tests/tercera_meses.mjs` la miden aparte; lo demás conserva su tope.
- Lo que recibe el foco en la lista lleva `scroll-margin-top` para no quedar debajo de la franja. Un control nuevo encima de la lista lo hereda.

Pruebas: `node tests/franja_ano.mjs` y las cuentas en `tests/test_lib.mjs`. Falta verla en un iPhone de verdad: el deslizamiento con el dedo y el salto animado en Safari.
