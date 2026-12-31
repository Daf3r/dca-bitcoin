# 903 · Las fotos de las islas

Donde no hay 3D, y en cada tarjeta que enseña un lugar, la app pone una foto del valle. Cada mapa lleva las suyas con el mismo nombre en su carpeta (`app/static/islas/`), y ahí va solo lo que sale distinto del valle. [656] Son 738 fotos, 52 MB.

## Cómo se hacen
Desde `valle3d/`:

```bash
MUNDO=islas node todas.mjs /tmp/fotos --a-la-vez 2      # los retratos y las fotos, a su tamaño
MUNDO=islas python3 todas.py /tmp/fotos --mira          # las hojas de contacto, para revisar
MUNDO=islas python3 todas.py /tmp/fotos                 # las revela y las guarda
```

Una sola tanda: `--de tomas,libro`. Una foto que cambió: su nombre en una lista corta, con `node postales.mjs lista.json /tmp/fotos`.

## Lo que en las islas se toma desde otro sitio
La lista es [`valle3d/tomas-islas.json`](../../valle3d/tomas-islas.json), una toma por renglón; todo lo demás sale con la cámara del valle.

- **La montaña no está en el suelo**: lo que en el valle se ve de frente, aquí queda arriba. La portada fija, las pestañas, las cumbres y las paradas suben la mira o se alejan.
- **Los fondos altos del teléfono** (alba, noche) enseñan las islas enteras. Con la cámara del valle salían medio dirigible y medio barco.
- **Las tres láminas del libro que pasan arriba** (el campamento, la torre y la cumbre) usan una sola cámara para el fondo y para el primer plano. En el valle son dos, porque la ladera sigue hasta el borde de la hoja; aquí la isla se acaba y las dos mitades no casaban. En el campamento se quita el cerezo, que tapaba la caseta.
- **El árbol en flor** es el de la isla del campamento, y los osos van debajo, corridos para que ningún farol les quede en la cara.
- **La cima del mapa de metas** mira un poco más a la izquierda: por la orilla asomaba una tira de globo.
- **La foto alta de la tarde** es de otro segundo: a los 33.1 pasaba el globo por delante de los hermanos.
- **La parada de los barriles y la botadura** se miran de un poco más lejos: el osezno salía cortado por la orilla y de las islas quedaban solo las puntas (`orilla-islas.json`).
- **El paseo de la noche** (`foto-paseo-3` y `-4`): el búho se posa en el techo de la caseta de aquí. Con las medidas del valle quedaba en el aire.

## Las láminas que se mueven
Lo que ondea en cada lámina cae en otro lugar, y eso va en [`valle3d/vivas-islas.json`](../../valle3d/vivas-islas.json). La cascada de la cumbre no sale en esa lámina, así que ahí no se mueve nada.

Las banderas del valle repiten cada 2.03 s. Las de las islas llevan otro ritmo (`velamen.js`: 1.7 y 3.1), y su vuelta justa es de 3.7 s: va en `onda`, y `postales.mjs` les acomoda la segunda onda mientras se retratan. Entre el último cuadro y el primero no se nota la costura.

## La foto fija
En las islas «Tú» anda casi arriba en cuanto llega al barco, y eso pide dos cosas que los otros mapas no necesitan (`foto-fija.js`):

- **En el teléfono la foto no sube** para destaparle la cara a quien atiende el puesto: metería a «Tú» en el saldo. La cara queda debajo de la tabla, y si no alcanza, la foto se amplía lo justo (un 3 % a 320 × 640).
- **El botón de la cima** va a la misma altura que su cifra; con la letra grande bajan los dos, enteros, por debajo del saldo.

El último tramo cruza la cubierta: de 1M a 10M se avanza mucho y se sube poco. `la_foto_fija` lo mide así en este mapa.

## Una piedra de sombrero
En la portada y en la tele, una piedra del cerro le quedaba al pescador justo encima, como un casco. Está en la lista de lo que no se siembra (`vegetacion.js: DE_PASO`), con su sitio exacto: en los otros mapas ahí no hay nada y no cambian.
