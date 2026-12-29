# 806 · La Historia dentro del mapa

Un boceto que se mueve, en la app: el valle grande y, debajo, la tira de fechas del libro. Se toca una y el valle va a ese día; se toca «Hoy» y vuelve. Aún no tiene botón: se abre con `/?historia=mapa`.

- **El mismo valle, no una foto.** Se le presta el lienzo a la ventana (`paisaje-3d.js: mudar`) y al cerrar vuelve a la portada, en hoy.
- **Al pasar de una fecha a la siguiente, la luz sigue desde donde iba.** Se puede tocar otra a mitad de camino: gana la última.
- **Con el teclado**: flechas a los lados, y Escape para salir. Lo elegido va en su píldora de tinta.
- **Con la voz del libro** para quien solo mira.

**Lo que falta, si gusta:** los demás momentos (hoy salen todas las etapas, pero solo se miraron de cerca la primera compra y el primer campamento), «Lugares», el año junto a la fecha en los libros largos y su entrada desde Historia.

Dónde está: `app/static/historia-mapa.js`, `valle3d/fuente/historia-viva.js` y `.hm-…` en `styles.css`.
