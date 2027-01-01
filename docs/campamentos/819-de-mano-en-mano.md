# 819 · De mano en mano

Tercer grupo de las veinte ideas de la tele: un paseo en globo, la primera hornada, el cartero en su reparto y la manta en el telar. Son tomas ([813](813-las-tomas-de-la-tele.md)), en los cinco mapas, y nada va encima de la pantalla. En tres de ellas **las patitas son la escena**: la canasta, la carta y la naveta.

## Qué se ve

| Toma | A qué hora | Qué pasa |
|---|---|---|
| Un paseo en globo | Mientras ande el globo | La cámara vuela a su lado y se les ve la cara a los dos. Se cuenta el tramo que esté por empezar: despega, la plaza, el lago, la montaña o baja |
| La primera hornada | De 5:12 a 6:45 | El humo, la puerta por la que sale la panadera con la canasta, y los que ya esperan su pan |
| El cartero en su reparto | De 7:00 a 18:30, si no hay fiesta | Va de un vecino a otro y a cada uno le da su carta, de mano en mano |
| La manta en el telar | De 8:00 a 18:00, si no hay fiesta | Una franja por cada semana, tendida por la plaza. Arriba se teje la de ahora, y al final se enciende el farol de esa misma semana |

Un lugar no vuelve antes de unos diez minutos y la misma idea no vuelve antes de una hora. Si una toma no se puede contar en ese momento, en su lugar sale un rato con alguien del pueblo.

## Cómo está hecho

- **Quién participa se pide, no se pone** (`de-visita.js`). A quien va a salir en la toma se le pide que camine hasta su sitio, por donde de veras cabe y sin toparse con nadie; al acabar vuelve a lo suyo. Si tiene las patitas ocupadas, no se le pide.
- **La carta pasa de una mano a la otra** (`reparto-tele.js`). Los dos la estiran hasta la mitad del camino; quien la recibe guarda antes lo que llevaba. En la tortuga no son cartas: son botellas con el papel adentro (`tortuga/carta-tele.js`).
- **El telar** (`telar-tele.js`) se pone cuando la cámara no mira la plaza y se quita cuando vuelve a dejar de mirarla. Aunque una compra corte la toma, nadie lo ve aparecer ni desaparecer. La naveta pasa de una patita a la otra por detrás de los hilos, y la que queda libre baja el peine dos veces.
- **Quién teje**: la abuela y, si anda en otra cosa, quien sepa de hilos o de paños; si no, cualquier grande de la plaza con las patitas libres (`manta-tele.js: TEJEN`).
- **Dónde cabe**: se revisa por dónde van a pasar todos, segundo a segundo, mientras dura la toma. La manta nunca queda en el camino de nadie, y nadie queda pegado a quien teje. Esa búsqueda se reparte en varios cuadros para que la imagen no se trabe.
- **Cada mapa teje a su manera** (`telar-suyo.js`): en el valle, añil en un telar de madera; en el reino, un tapiz granate con filo de oro; en el remendado, retazos entre dos agujas clavadas; en la tortuga, un petate de palma teñida; en las islas, la vela de la próxima salida, entre dos palos de barco.
- Un libro sin estrenar teje su primera franja, la de esta semana, clara.
- La franja sale más oscura cuanto más se guardó esa semana y queda clara si no hubo compra. No dice ninguna cifra.

## La mañana de los hermanos

«Un rato con un hermano» fallaba algunas veces según el segundo en que empezaba: la cámara pasaba rozando algo, o perdía la cara de quien jugaba. Ahora se probó desde doce segundos distintos o más en cada uno de los cinco mapas, no desde uno.

- **Mira más lejos antes de moverse** (`acompana.js: porArriba`): revisa metro a metro por dónde va a pasar en los próximos tres segundos, y empieza a subir antes de llegar.
- **Revisa todo lo que la rodea** (`tapado.js: holgada`). Antes preguntaba por ocho puntos alrededor, y entre uno y otro se colaban la veleta de la escuela y la estrella del árbol de la plaza.
- **Los postes también cuentan** (`tapado.js: poste`). Desde arriba, de un farol solo se ve la cabeza, y la cámara pasaba junto al palo.
- **Lo que pasa cerca se dibuja entero.** La cámara no pinta lo que tiene a menos de cuatro metros, y a la estrella se le veía por dentro. Al pasar por encima de algo, esa distancia baja a uno.
- **Si no cabe a un lado, se acerca o pasa por arriba** (`MANERAS`), y al alejarse da menos vuelta (`CALMA`).

## De una toma a la que sigue

- En el reino, la cabina para justo debajo de la tarima que flota. Si después tocaba la función del cielo, la cámara subía rozándola, a 1.4 m, y se le veía el casco por dentro. Cuando para pasar por encima de algo haría falta subir muchísimo, ahora **le da la vuelta por un lado**, a tres metros como mínimo (`tapado.js: arco`). Ahí pasa a 5.6 m.

![Las patitas, de cerca: el pescador, la cabina, la hornada y el cartero](../pulido-visual/tele-en-vivo/manos.webp)

## Lo que falta

El globo, la hornada, el reparto y el telar siguen apagados (`hecho: false`). Falta mirar el reparto en el reino y en la tortuga, el globo en las islas y el telar en cada mapa, y repetir `tomas_tele` en los cinco.
