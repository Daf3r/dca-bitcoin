# 552 · La cueva de los cristales

Idea 65 de las cien. Detrás de la cascada hay una cueva con un cristal de color por cada campamento alcanzado. El farolero entra delante y los va encendiendo.

## Cómo se entra
- **Tocando la cascada** (la portada o el recorrido) o con el botón «Cueva» del recorrido. Unas peñas y dos puntas de cristal junto al agua la delatan.
- La cámara se acerca hasta que solo se ve agua. Ahí se cambia una escena por la otra y, por dentro, se empieza pegado a la misma agua: el corte no se nota.
- Al salir es al revés. Con «menos movimiento» se entra y se sale de una vez, con todo encendido.

## Qué cuenta
- **Un campamento es una potencia de 10 desde 100k**, los de siempre. Cuentan los que hay hasta el saldo de hoy, igual que las banderas de la montaña.
- Cada uno tiene su color fijo (`boca-cueva.js: COLORES`). El de 1 BTC es dorado, como el acento de la app desde ahí.
- **El que sigue está, gris y sin luz**: «todavía duerme». No se dice cuánto falta: eso ya lo dice la portada.
- Al tocar un cristal da un destello y dice su campamento y su fecha. Al valle solo le llega cuántos hay, ninguna cifra (`cueva-3d.js`).
- Quien solo mira lee «que alcanzó el libro».

## Cómo está hecha
- `cueva.js` es **otra escena de Three.js, con la misma cámara y el mismo lienzo**. Dentro, el valle ni se mueve ni se dibuja: hay una sola escena viva, y son **7 llamadas** en vez de 260.
- Se arma la primera vez que se entra, mientras la cámara vuela. Si no está lista al llegar, se espera mirando el agua.
- La luz que entra tiene el color de la hora: azul de luna, dorada de tarde.
- La poza refleja cristales, boca y farol calculando el rayo, sin dibujar la cueva dos veces.
- **Dos acomodos.** De lado, los cristales van a los dos costados, unos en el suelo y otros en repisas de la pared. De pie, o casi cuadrada (hasta 1.6 de ancho por alto), la cueva es más angosta y van uno sobre otro (`ANCHO` y `DE_PIE`). En los dos se ven enteros los primeros cinco y el que duerme; hay sitio para once. Ninguna estalactita queda delante de un cristal.
- Por fuera, las peñas van en el mismo modelo que las piedras de la poza: ninguna llamada más.
- **Con «reducir movimiento»** el valle solo dibuja los cuadros que se piden. Si los cristales estaban listos antes de que la cámara llegara, nadie pedía el cuadro que abre la cueva y se quedaba uno mirando el agua (la mitad de las veces, con el aparato cargado). Ahora ese cuadro se pide siempre.

## El recorrido
Con diez lugares ya no cabían en el teléfono con una zona de toque de 48 px. La barra se desliza, el último queda a medias para que se note y el elegido se trae al centro. Hasta 680 px de ancho, solo el elegido lleva su nombre.

## Se miró en imagen
El cristal por seis lados; el farolero de frente, de lado y de espaldas; la entrada, el paso junto a cada cristal, el farol en alto y el saludo en tira de cuadros; de día, de tarde y de noche; con 0, 2, 3, 4, 5, 8 y 11 campamentos; en
1920 × 1080, en el teléfono de pie y acostado, en tableta y casi cuadrada.

Prueba: `tests/lugares_nuevos.mjs`.
