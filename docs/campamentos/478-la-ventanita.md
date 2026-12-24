# 478 · El valle en una ventanita

Idea 99 de [la próxima versión](../proxima-version.md). En la computadora, desde «Recorrer el valle», un botón deja el valle en una ventana pequeña encima de las
demás, con el precio y la hora. Al tocarla, la cámara va a otro lugar.

- **Es el mismo valle.** `paisaje-3d.js: mudar` lleva el lienzo a la otra ventana (como al recorrido) y lo devuelve al cerrarla: no se arma otro. Mientras tanto la página
  enseña el dibujo de siempre y funciona completa.
- **Sigue vivo con la app tapada** (`montar.js: enVentanita`): los cuadros y los relojes son los de la ventanita, que sí está a la vista. Va a treinta cuadros parejos:
  es pequeña y está ahí mientras haces otra cosa.
- **Nada del libro**: ni saldo ni metas. El precio es el de siempre y se pide cada treinta segundos aunque la app esté tapada.
- **Solo Chrome y Edge de computadora** (`documentPictureInPicture`). Donde no existe, el botón no sale.
- Los estilos van en una hoja armada por código (`CSSStyleSheet`), sin nada en línea; las letras salen de `tipos.css`.

Prueba: `tests/ventanita.mjs`. Falta verla en una computadora de verdad: aquí el navegador la abre sin pantalla.
