# 793 · La comisión se resta sola

Al retirar todo de Quantfury había que hacer la resta a mano: «Seleccionar
todo» ponía en los sats la suma entera, y al escribir la comisión de red la
hoja decía que no alcanzaba. La comisión sale de esos mismos sats.

## Qué hace ahora

- **Con compras seleccionadas**, «Sats que llegaron» es su suma menos la
  comisión, y se recalcula cifra por cifra mientras se escribe. Da igual si se
  marcan primero las compras o se escribe antes la comisión. La ayuda lo
  cuenta: «Seleccionaste 9 compras: 259,396 sats. Menos 169 de comisión,
  llegan 259,227. Quedarán 259,227 sats en tu wallet y 0 en Quantfury.»
- **Lo que escribes tú se respeta.** Si cambias los sats a mano, la comisión ya
  no los toca. Si con ella no caben, la ayuda dice la cifra que cuadra: «Si
  retiraste todo, llegaron 259,227.» Entre wallets, lo mismo: «Si moviste
  todo, llegaron…».
- **Una comisión mayor que lo seleccionado** deja los sats vacíos y lo dice;
  nunca sale una cifra negativa.

![Todo seleccionado y la comisión puesta](793/hoja.webp)

## Dónde está

`hoja.js`: `lleganDe` hace la resta y `aplicarQf` la pone en el campo. `qf.puesto`
guarda la cifra que puso la selección: si los sats siguen siendo esa, la
comisión puede cambiarlos; si no, los escribió una persona.

No cambia nada en el servidor ni en lo que se guarda: `sats` sigue siendo lo
que llegó y la comisión, un gasto aparte (70). «Seleccionar todo» sigue
marcando las 30 compras más antiguas, y su nota dice cuántas quedan fuera.

Sin entrada en «Qué hay de nuevo»: solo lo ve quien anota.

## Cómo se prueba

`node tests/retirar_todo.mjs`: las dos formas de empezar, la selección que
cambia, lo escrito a mano, la comisión que no cabe, el guardado (en Quantfury
queda cero) y el traslado entre wallets.
