# 585 · El cine proyecta tu película

Idea 35 de [la próxima versión](../proxima-version.md). La noche de cine ya existía (un sábado al mes de noviembre a abril, de 19:30 a 21:30) y en la sábana pasaban siempre las mismas sombras. Ahora pasan el libro: la montaña con su sendero, que se enciende desde la primera compra.

## Qué dice la sábana, y qué no
- **El paso es el de verdad**: el tiempo entre la primera compra y hoy se reparte parejo en 22 segundos. Si el libro esperó tres meses, «Tú» espera. Cada campamento que se pasa levanta su bandera.
- **Ni una cifra**, ni fechas. Al valle le llegan 65 alturas de 0 a 1 y cuántos campamentos se ven; nada más (`app/static/cine-del-valle.js: alturasDelLibro`).
- **Sin libro, las sombras de siempre**: el Modo ambiental, un pase de visita y un libro sin compras. No es una condición que se pueda olvidar: `ambiente-3d.js` y `visita.js` no cargan ese archivo, y la prueba lo revisa siguiendo sus importaciones. La entrada no enseña el valle.
- **El cartel** dice «Hoy pasan tu película» a quien lleva el libro y «Hoy pasan la película del libro» a quien solo mira (`cartelConCine`; lo usan «Recorrer el valle» y la tele).

## La película (`valle3d/fuente/cine.js`)
Dura 40 segundos y vuelve a empezar, según el reloj:

| Segundos | Qué pasa |
|---|---|
| 0 a 3 | El iris se abre en el pueblo, con «Tú» al pie del sendero |
| 3 a 25 | Sube y el sendero se enciende detrás, farol por farol; pasan dos días y dos noches |
| 26 a 33 | Llega a hoy, de noche: brinca y hay cohetes |
| 33 a 40 | El iris se cierra sobre él y queda un corazón |

- La montaña, el sendero y el río salen de los mismos trazos que la montaña de la app (`geometria.js` y `terreno.js: camino`): es la de verdad, en chiquito. Va en una sola malla y una sola llamada, sin texturas.
- **Todo está a la misma altura y se pinta en orden**, sin escribir profundidad. Con capas separadas por milímetros, las de atrás se asomaban.

## La plaza
- **El proyector** es nuevo: dos carretes, haz de luz hasta las cuatro esquinas de la sábana y una manivela que gira el osezno. La patita va con ella en toda la vuelta.
- **El público**, en media luna y con la sábana libre. La osezna y el globero comen palomitas; los demás aplauden cuando «Tú» llega.
- La sábana es más grande y está más alta: antes las cabezas tapaban la orilla de abajo. La cámara se acerca (`MIRADOR_CINE`).
- El globero está a la derecha del todo: más adentro, en la portada quedaba encima del osezno.

- **El osezno crece** [570] y la manivela no: se para según lo que mida ese día (`cine.js: puesto`), y la patita sigue en su sitio.

En la app: `libro.dia` = `2027-01-16` y `libro.hora` = `20`. Pruebas: `noche_de_cine.mjs`, `movimiento.mjs --fino cine`, `--llega cine` y `--seguidos 30 pupusas cine fresca`; con libro, `cine='{"a":[…],"c":3}'`.
