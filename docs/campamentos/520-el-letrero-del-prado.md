# 520 · El letrero del prado

La carpa deja la montaña. En su lugar hay un poste de madera en el prado, con dos flechas y un farolito, que dice la próxima parada y cuánto falta. Tocarlo
**no abre ningún menú**: la cámara cruza el lago hasta ella ([519](519-la-ida-y-la-vuelta.md)).

## Cómo está hecho
- **El poste es una pieza del valle** (`valle3d/fuente/poste.js`). El botón (`#m-parada`) se coloca abajo y el poste se planta en el prado justo en el
  hueco que el botón le deja (`paisaje-3d.js: letrero`, `montar.js: plantaPoste`). Así el nombre, que es texto, y la madera siempre van juntos.
- **Dónde va**: en el escritorio, a la derecha de la barra y a su altura, en un prado donde no hay nadie. Desde 1100 px y hasta que quepa ahí (unos 1290), encima de la
  barra, en su punta derecha. El nombre usa hasta dos renglones.
- **En vertical las letras van al pie del poste**, en dos renglones, entre él y la barra (`paisaje-3d.js: letreroAlPie`). Antes iban a su izquierda y tapaban la fuente y
  a los vecinos. El nombre va en un renglón a la derecha de «Anotar»; si se pasa por poco, le va por encima al círculo; si no cabe, en dos. Le quedan 12 px hasta el borde. La zona de la plaza se
  recorta para no cruzarse con la del letrero (`sinElLetrero`) y la del animal se corre a su lado; ninguna baja de 48 px. En «Todo junto» no hay barra: el nombre va encima de «Anotar compra» ([656](656-el-dia-del-cambio.md)).
- **El poste tiene dos sitios fijos en el valle** (`paseo.js: POSTES`): el borde del prado, libre de todo, donde la pantalla llega hasta ahí (320 × 568, 375 × 667, 768 × 1024), y si no,
  en medio del prado (390 × 844 y los demás teléfonos altos). Desde el [610](610-los-animales-sueltos.md) los animales andan
  sueltos por ese prado: los dos están en la lista de lo que rodean, y `animales_sueltos` mira que ninguno atraviese el poste, ni a pie ni volando bajo. El palo seco,
  que en vertical estaba ahí, pasó al otro lado del tocón, y la venada y su cría tienen semillas nuevas.
- **De noche se enciende su farolito**, y se apaga con la luz del día.
- **Con el paisaje dibujado** es la foto de la misma pieza (`pz-poste`). En un teléfono no cabe el nombre: queda el poste, y el lector de pantalla lo dice completo.
- El botón se oye así: «Molino del río, faltan 48,377 sats para llegar a 3,940,000 sats. Próxima parada: ir a la orilla». Empieza por lo mismo que se lee.

## Lo que se quitó
- La carpa de la parada en la montaña, su luz y su botón, en los dos motores (`ponerPoste`, `ponParada`, `cajaParada`).
- La muesca de la etapa ya no esconde su cifra por coincidir con la parada: no hay dos cifras juntas en la ladera.

## De paso
La cifra que flota al llegar ya no pisa el valor en dólares con el teléfono acostado (`montana.js: situarCompra` reserva también `.saldo-d`).

## Pruebas
`letrero` (en vertical, con el nombre más largo y letra grande: cabe entero, no se cruza con nada y no tapa el poste), `animales_sueltos` (nadie atraviesa el poste), `paradas_del_valle` (el letrero lleva a la orilla y el foco vuelve), `diecisiete_cumbre` (nueve tamaños sin cruces), `quince_llegada` y `catorce_agilidad` (se escribe
sin medir la escena).
