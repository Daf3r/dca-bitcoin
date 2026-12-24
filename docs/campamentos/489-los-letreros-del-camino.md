# 489 · Los letreros del camino

La idea 90: «En cada meta que pasaste queda un letrero de madera con la cifra y el día. Al recorrer el sendero te los vas encontrando.»

## Qué hay
- En el valle en 3D, junto al sendero, **un letrero por cada etapa que se pasó, donde se pasó**: la cifra corta («1.25M») y el día con su año. Sale de
  `R.camino` (la misma lista que Historia), así que siempre dicen lo mismo. Quien no ha pasado ninguna etapa no ve ninguno.
- **Los de los campamentos llevan una punta de oro**; los demás, la punta tallada.
- Aparecen solos **al pasar**: en la película del ascenso y en «El mismo lugar» solo están los que ya se habían ganado ese día.
- **De uno en uno.** «Recorrer el valle» → «Tú» → «Ver los letreros del camino»: la cámara va al más reciente y el cartel dice cuándo se pasó por ahí y a cuántos
  días de empezar. Con ‹ y › se baja y se sube; pasado el último, se vuelve a donde va «Tú». A quien solo mira le dice «Por aquí pasó el libro».

## Cuáles se ponen
La escalera tiene muchas etapas pequeñas, y con decenas de millones serían casi treinta letreros amontonados. Van siempre los campamentos, las etapas
principales y la última; de las intermedias, solo las que quedan a más de 4.2 m de camino de otro letrero (`letreros.js: caben`).

## Dónde (`letreros.js: sitio`)
Se prueban sitios a los dos lados del sendero, a 2 m como mucho de donde se cruzó la etapa, y gana el de menos «costo». Suma costo:
- estar delante del camino (taparía a quien pasa), sobre un rellano, a otra altura o lejos del punto exacto;
- tener un árbol encima o delante, u otro letrero a menos de 3 m;
- que la roca de delante se coma las tablas.

Si **«Tú» está parado ahí mismo** (acaba de cruzarla), el letrero va hasta 8 m más abajo, a su espalda, para que nada se le monte encima. En la peña muy empinada el poste
va clavado sin las piedras del pie, que parecían flotar.

## Desde dónde se miran (`montar.js: VISTAS.letrero`)
Nueve ángulos a tres distancias (15, 9 y 6 m); gana el que no tiene delante un árbol, otro letrero ni a «Tú». Al acercarse abre el ángulo, para que el letrero se
vea del mismo tamaño.

## Cuánto cuesta
Dos llamadas de dibujo para todos: la madera en una malla y las letras en otra, con un solo atlas de 352 × 152 por letrero. Los que faltan por salir no se
dibujan (`drawRange`). De noche las letras cogen un poco de la luz de los faroles.

## Pruebas
`valle_3d.mjs`: con 28 etapas, cuáles se ponen, que no se peguen, que salgan conforme se pasa y que la cámara quede cerca; y en la app, el paseo entero con su foco.
