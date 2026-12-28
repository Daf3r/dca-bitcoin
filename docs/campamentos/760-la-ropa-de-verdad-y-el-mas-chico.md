# 760 · La ropa de verdad, y el hermano más chico

Lote 28. El dueño, el 27 dic 2026: «Vístelos como de verdad», «el de la camisita es solo camisa tipo camison no lleva botones en ningun lado», y «Apruebo al osito nuevo».

![Los cinco en la cumbre, por horas y en los tres mapas](../pulido-visual/lote-28/cumbre-de-cinco.webp)

## Cómo va cada uno
Es igual en los tres mapas. Las caras y el blanco no cambiaron.

| Quién | Qué lleva |
|---|---|
| El guía | Overol azul marino hasta media panza, dos tirantes rojos que se cruzan atrás, una florecita blanca donde nace uno, el parche naranja con la montañita, y descalzo |
| El de la camisita | Solo un camisón celeste, de una pieza: sin botones, sin bolsa y sin nada abajo. Sentado le cae sobre las piernas, y acostado o en la escalera las piernas no lo atraviesan |
| El chiquitín | Sin ropa |
| El más chico | Sin ropa; un redondel rojo cosido en el pecho, con su arco turquesa y la montañita |

La ropa de los tres va en `valle3d/fuente/osos.js` (`overol`, `camison`), porque la portada la necesita desde el primer cuadro. En Navidad y en su cumpleaños llevan encima lo mismo que antes: un solo gorro por cabeza.

## El más chico
Es el más pequeño: 0.585 del guía, casi del tamaño de Puppy. Tiene orejas de pelusa, el hocico grande, una sonrisa cosida que sube más de un lado, las plantas negras y las almohadillas de las manos del mismo negro, y colita de pelusa.

- **Su nombre está en un solo lugar**: `NOMBRE.peque`, en `valle3d/fuente/vida.js`. Mientras el dueño no lo diga, es «El más chico».
- **Su carácter**: copia a sus hermanos. Hace lo que hace el chiquitín, un compás después y a su manera, y se queda cerca de Puppy. [762](762-el-tablado-del-mas-chico.md)
- **Va en el archivo de Puppy** (`valle-3d-peluche*.js`), que se pide después. Si no baja, los tres hermanos siguen como siempre.
- `peque` es el cuerpo sentado y `pequePie` el de pie; los dos salen de `peque-ropa.js`.

## Lo dibujado y las fotos
- En el respaldo en SVG (`arte-cumbre.js`), la misma ropa con lo mínimo. El más chico no se dibuja: nada nuevo va en SVG.
- Las fotos y los retratos donde salían con la ropa de antes se rehicieron en los tres mapas. Quedaron más de cien sin rehacer, y se terminaron en el [768](768-puppy-a-la-vista-todo-el-dia.md). `todas.py` tiene una opción nueva, `--unas`, que revela solo los PNG que haya en la carpeta y deja las demás fotos como están: `MUNDO= python3 todas.py <carpeta> --unas`.
- En la foto de espera de la portada se movió el momento, porque el cartero le tapaba la cara a un osezno.
