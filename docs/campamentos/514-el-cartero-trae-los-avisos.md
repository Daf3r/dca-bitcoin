# 514 · El cartero trae los avisos

Lote 7, idea 54. Lo que antes se abría solo en medio de la pantalla llega ahora con el cartero.

- Trae dos cartas: «Qué hay de nuevo» y, a quien solo mira, lo que pasó desde su última visita.
- Camina hasta el frente, enseña el sobre y espera 14 segundos con dos botones: «Abrir» y «Al buzón». Mientras el ratón o el teclado estén encima, no se va.
- Lo que no se abre queda en **el buzón**, arriba del Resumen, hasta que se abra. No vuelve con la misma carta.
- Nada tapa el saldo ni la barra, y «Anotar» sigue a mano todo el tiempo.

## Cómo está hecho
- `cartero.js`, que se pide solo si hay carta; `cuenta.js: traeCarta` decide. Fotos: `foto-cartero.webp` (nueve cuadros) y `foto-buzon.webp`.
- El aparato recuerda qué cartas ya trajo (`libro.carta`): sus nombres, nunca lo que dicen.
- Solo camina con «todos» los efectos; con los demás aparece ya parado.
- **Donde no hay 3D**, los avisos se abren como siempre. La primera bienvenida de un lector, también.
- Los avisos push del teléfono no cambian.
