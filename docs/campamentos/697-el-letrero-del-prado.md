# 697 · El letrero del prado

El letrero de la [portada despejada](695-la-portada-despejada.md): un poste clavado en el prado, con el precio y la próxima parada. Cada tabla se toca: la del precio abre su ventana y la de la parada lleva a la orilla.
No es el de la [tele](680-la-tele-despejada.md): aquel tiene tejado y se turna; este es un poste de camino con dos tablas fijas.

![El letrero en los tres mapas, de día y de noche](../pulido-visual/697/mapas.webp)

![En el teléfono, de pie y acostado](../pulido-visual/697/telefono.webp)

## Dónde va en cada pantalla

| Pantalla | Tablas | Dónde |
|---|---|---|
| Monitor, desde 1260 px de ancho y 560 de alto | dos, con el farolito colgado a un lado | a la derecha de la barra |
| Monitor más angosto (1100 a 1259) | la parada; el precio, arriba a la derecha | encima de la barra, con el poste a un lado para no quedar delante de quien pesca |
| Tableta | la parada | al lado de la barra si cabe; si no, encima |
| Teléfono de pie | la parada | encima de la barra, a la derecha de «Anotar»; el poste baja por detrás de la barra |
| Teléfono acostado | la parada | abajo a la derecha, al borde de la laguna |
| «Todo junto» | la parada | abajo a la derecha; no hay barra que la acompañe |
| Paisaje dibujado, por debajo de 1100 px | la parada | si taparía la laguna, o el teléfono está acostado, en la otra orilla: la laguna y el comienzo del camino quedan libres y se pueden tocar (abajo, «En el paisaje dibujado») |

- El tamaño lo da la pantalla: a 1920 el precio mide 26 px y a 2560, 35. Con la letra grande la tabla crece hasta donde hay sitio, y nunca queda con la letra más chica que sin ella.
- Un nombre largo se achica un poco para caber en un renglón, hasta 13 px. Si aun así no cabe, va en dos, y la tabla se ciñe al más largo.
- Sin precio, la tabla dice que el mensajero no ha llegado. Un libro vacío no tiene parada: en el monitor queda la del precio, y en el teléfono no hay letrero.

## Cómo está hecho
- **`app/static/letrero.js` decide dónde va y cuánto mide**, en píxeles de la portada, y pone las letras de la página encima de la madera. Así se leen nítidas, se seleccionan, crecen con la letra grande y las lee el lector de pantalla.
- **`valle3d/fuente/letrero-prado.js` lo construye** con esas medidas y `montar.js: plantaPoste` lo clava en el suelo que se ve en ese punto. Está más cerca de la cámara que cualquier mata, así que nada le crece delante.
- **La piel es la de cada mapa** (`piel-letrero.js`, la misma de la tele): madera y hierro en el valle; piedra, azul y oro en el reino; pizarra y madera cosidas en el remendado. Un mapa nuevo escribe además `cabeza`, la punta del poste donde asienta el farolito.
- **Las letras siguen a la tabla en cada cuadro** (`correPoste`), porque la cámara se mece. Cuando la cámara se va a otro lado, las letras de la página se apagan y el letrero enseña las suyas, sin cuánto falta: una foto se comparte.
- El farolito se enciende con los del pueblo.
- **`#m-parada` mide 48 px de alto para el dedo** aunque la tabla sea más baja.

## En el paisaje dibujado
Ahí la montaña, los rótulos y los osos se acomodan solos, y el letrero es uno más (`letrero.js: colocaLetrero`, `montana.js: estado.cartel`):

- **En la otra orilla no pisa una bandera.** Si hay una, se pega al borde de la pantalla. Con el teléfono acostado, sube por encima de ella con el poste más largo. De pie, si no cabe, se queda delante de la laguna, y el agua se toca hasta donde empieza la tabla.
- **El rótulo de «Tú» y los osos de la cumbre lo esquivan**, como a cualquier rótulo.
- **La zona de tocar la plaza acaba donde él empieza.**
- **El tabulador va de arriba abajo**: la laguna, detrás del letrero cuando él está en la otra orilla.
- Con la montaña más alta cabe en el teléfono una raya de etapa más (dos nodos), y el grabado de la roca se dibuja solo en luna llena, que es cuando se ve (tres nodos).

Se miró con ocho libros, de 36 mil sats a más de 1,000 BTC, en 16 pantallas, con y sin pestañas y con la letra muy grande: 384 casos sin un cruce. Tres saldos, a 320 y a 390 px, en [dibujo.webp](../pulido-visual/697/dibujo.webp).

## A quién tapa
Se midió el calendario de un año entero: los 179 ratos distintos del pueblo, y en cuántos el letrero le tapa a alguien más de un tercio del cuerpo.

| | El valle | El reino | El remendado |
|---|---|---|---|
| 1920 × 925 | 0 | 0 | 0 |
| 1440 × 800 | 0 | 0 | 2, sin tocar la cara |
| Teléfono, 390 × 844 | 0 (antes, 5) | 0 (antes, 5) | 8 (antes, 104); a uno la cara, y es el farolero que va de paso |
| 320 × 640 | 1 | 1 | 1; con un nombre de dos renglones le roza la cara |
| Teléfono acostado | 3 | 3 | 3 |

- **Con el teléfono acostado quedan tres ratos** en los que sí tapa a quien se baña: dos del Sábado de Gloria y uno de la canícula. El único otro sitio libre tapa todo el año a quien pesca, así que se dejó.
- Quien pesca, su boya y la barca se ven enteros en todos los tamaños.
- **Los animales, de pie, se mudaron** al césped que queda entre la plaza y la tabla (`paseo.js`, `visitas.js`, `prado.js`): donde iban antes, la tabla los tapaba. A 390 px y más se les ve casi todo el tiempo; a 360 y 320, buena parte del rato queda alguno medio cubierto.
- El botón que sigue a un animal se aparta de la tabla por donde menos se mueva.

## Cuánto pesa
Medido en Nochebuena con `peso-mundo.mjs`, con el letrero y sin él (`SIN_LETRERO=1`): **suma 5 llamadas y unos diez mil triángulos**. Con el pueblo lleno, la portada queda así (el tope son 320 llamadas):

| | El valle | El reino | El remendado |
|---|---|---|---|
| 1920 | 277 | 272 | 287 |
| 390 | 277 | 269 | 278 |
| Acostado | 309 | 300 | 308 |

`peso-mundo.mjs` lo lleva puesto desde ahora.

## Lo que se corrigió al mirarlo por seis lados
- El farolito del teléfono flotaba sobre la punta del poste, más en el remendado. Ahora cada mapa tiene su tapa.
- El techo del farolito y las briznas del pie estaban al revés: `Modelo.cil` recibe primero el radio de **abajo**.
