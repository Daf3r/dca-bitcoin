# 809 · El saldo vuelve atrás

El dueño, 29 dic 2026: «la historia la cuenta el valle, no un objeto encima». De las dos maneras que se le enseñaron escogió esta. **Decidido, no se vuelve a preguntar.** Reemplaza la nube, el libro, la colcha y los rótulos del [802](802-la-camara-del-tiempo.md) y del [808](808-el-recuerdo-de-cada-mundo.md).

**Veintinueve segundos, y nunca cuatro sin que pase algo:**
1. Anochece de prisa y la cámara alza la mirada a las estrellas, que giran al revés. El saldo baja hasta lo que había aquel día.
2. Al bajar la mirada amanece aquel día: su estación, su zacate, los faroles que había. «Tú» llega andando con Puppy y el más chico; los tres hermanos lo esperan.
3. Se sube la bandera si aquel día se llegó a un campamento, y los seis lo celebran.
4. Una luz sale de «Tú» y recorre el camino hasta hoy. Pasan los meses, el saldo sube con ella y los seis la siguen con la mirada.
5. Cae la noche y amanece hoy, donde estaba.

**Un solo texto, donde ya lo hay:** el saldo y, debajo, «14 de enero de 2026 · Primer campamento». Ni paneles, ni títulos, ni barras. Con la voz del libro para quien solo mira.

**Cada mapa a su manera:** en el valle sube una luz; en el reino, la estrella del bastón del mago, que deja huellas; en el remendado, una aguja que cose el camino.

## Dónde se para cada quien
`valle3d/fuente/recuerdo-sitios.js` lo busca cada vez, sobre el camino, en cualquier metro y en cualquier mapa:
- a cada uno se le ve la cara entera, y nadie queda debajo del saldo;
- Puppy y el más chico, siempre lado a lado;
- nadie se cruza con nadie al llegar: la prueba mide a los seis en cada cuadro;
- si un vecino estorba justo ahí, ese día no sale, y vuelve al regresar a hoy.

Al salir la luz, la cámara se va con ella sin perder a los seis: cómo lo busca está en el [816](816-nada-estorba-en-la-tele.md), punto 6.

Qué tapa la vista lo dice `tapado.js` con lo que hay de verdad en el valle.

## Cada recuerdo, su cielo
Las estrellas giran según la fecha, como las de verdad. En la tele de todos los días, el mismo cielo en los seis recuerdos se reconocía.

## La historia completa
En «Tu cuenta», «Ver la historia completa» abre la tele y pasa los recuerdos seguidos, del primero a hoy. **Solo se ve en el modo TV.** Las flechas van al de antes o al de después, y Escape vuelve a hoy. Mientras, no sale ningún botón.

## Cuándo se corta
Una compra nueva gana siempre, en menos de dos segundos. Al salir de la tele se vuelve a hoy. Cambiar de ventana no lo corta: está en el [810](810-la-tele-todo-el-dia.md).

## Se miró
Los seis recuerdos en los tres mapas; el camino entero de cada mapa, en catorce sitios; de día y de noche; un libro con una sola compra y otro sin campamentos. A los seis se les ve la cara desde que la cámara baja del cielo, y también mientras la luz sube y el saldo va creciendo; lo más que se pierde a uno es un segundo, en el reino, cuando pasa una torre.

`node valle3d/rodar.mjs … --sitios 16` pone el recuerdo en dieciséis lugares del camino para mirarlos todos. `tests/tele_en_vivo.mjs` lo prueba en los tres mapas, y en el valle también la historia completa: los días en orden y una sola vez, las flechas, y Escape, que vuelve a hoy sin salir de la tele.
