# 815 · La noche y el lago, de cerca

Segundo grupo de las veinte ideas de la tele: la luna en el lago, un viaje en la cabina, detrás de las ventanas, una mañana de pesca y buenas noches. Son tomas ([813](813-las-tomas-de-la-tele.md)): solo cámara y lo que ya vive en el valle, en los cinco mapas. Nada va encima de la pantalla.

## Qué se ve

| Toma | A qué hora | Cuánto dura | Qué pasa |
|---|---|---|---|
| La luna en el lago | De 20:30 a 22:48, si hay más de un tercio de luna | 36 s | Su camino en el agua, con el faro dando vueltas. La cámara alza la vista y está arriba. Al final pasa el tren |
| Un viaje en la cabina | De 6:00 a 22:00, mientras ande el teleférico | 30 s | La cámara va a su lado y se le ve la cara. Pasan los pinos, se cruza con la otra, y al final se abre el valle |
| Detrás de las ventanas | De 19:00 a 22:35 | unos 45 s | Alguien lee y cabecea; alguien trae algo del horno; alguien da las buenas noches, corre la cortina y apaga |
| Una mañana de pesca | De 6:00 a 9:00 | 43 s | El lance, la boya que se hunde, una bota, y después uno de verdad, que vuelve al agua |
| Buenas noches | A las 22:55, la última del día | 55 s | Alguien saluda por la ventana, corre la cortina y apaga. Se apagan las demás, una por una. La última, de un clic, la de la librería |

## Cómo está hecho
- **La luna** se mira desde la orilla de atrás del pueblo, que es de donde se ven juntas ella, su camino y el faro. Antes de las ocho y media la tapan los cerros de la otra orilla; en la tortuga, donde atrás es mar abierto, basta con que haya subido la mitad, y en el remendado se espera hasta las 20:52, cuando ya salió de detrás de los volcanes (`tomas-lugares.js: SUBIO`). Se espera en la portada hasta que falten 16 segundos para el tren, y así pasa por abajo cuando la cámara ya se abrió.
- **La cabina** se mira por el lado de afuera del cable. Por el otro, el del valle, las dos torres y la otra cabina se le cruzaban a la cámara y tapaban a quien viaja uno o dos segundos cada vez. Por fuera no hay nada en más de tres metros en todo el camino, y la otra pasa saludando por detrás. Quien viaja se asoma por esa ventana y no se voltea al llegar ni al salir (`en-cabina.js: acompana`).
- Por dónde va la cámara en cada tramo está en `tomas-lugares.js: CABINA`, uno por mapa, contado desde que sale de arriba; de subida es el mismo camino al revés. El cable no cambia de lugar, así que la cámara no busca: va por donde se midió, y `tomas_tele` lo revisa de bajada y de subida.
- En la tortuga, por fuera están las palmas. Ahí la cámara va por delante, cuesta abajo, y quien viaja mira hacia ella (`ASOMA`): detrás quedan el mar y la cola de la tortuga.
- **La cámara no roza nada.** Si la casa que sigue queda lejos, pasa por encima de los árboles de la calle; hacia la librería, por encima del farol. Y se arregló algo que ya estaba: en su ronda de la noche, el cartero cruzaba la parte de atrás de la fuente (pasaba a 2.1 m del centro, y el borde está a 2.75). Ahora le da la vuelta (`momentos.js: DE_NOCHE`).
- **Las ventanas** se escogen de una lista de casas que dan a la calle de atrás (`NOCHE`). Quién se ve adentro lo pone `ventanas-vivas.js`. En el reino la última es la del tejado: se mira de frente y por encima del alero.
- **La pesca** es la misma de la laguna ([606](606-pesca-en-la-laguna.md)), con lo que pica ya contado. Si la tele se va a otra cosa, suelta la caña.
- **Buenas noches** necesitaba ventanas que apagar: antes se apagaban solas a las 22:48. Ahora tres de cada ocho siguen encendidas hasta las 22:57, en todos los aparatos (`fechas-3d.js: ULTIMAS`), y la tele las apaga delante de uno. La casa es la misma que despierta al alba en «Casa por casa».
- Si una toma no se puede contar en ese momento (se fue la luz, el pescador anda en la fiesta), en su lugar sale un rato con alguien del pueblo.

## Lo que se corrigió al mirarlas (1 ene 2027)
- **Nada le tapa la cara más de medio segundo a quien viaja en la cabina.** El camino de la cámara se midió otra vez en los cuatro mapas, de bajada y de subida, contra las torres, los postes y los parales de la propia cabina. Lo revisa `tomas_tele`.
- **El camino de la luna se ve.** La cámara empieza a ras del agua y de frente a él. El agua no se tocó: en luna llena el lago se llena de escamas de plata ([531](531-luna-llena.md)), y desde arriba se confundían con el camino.
- **Las casas que se apagan van al centro**, no a un lado con zacate vacío en medio.
- **El giro de regreso es parejo.** De la cabina a la portada hay media vuelta: ahora se reparte en todo el vuelo y la cámara sube siete metros, así no pasa pegada al techo de la estación.
- **Las patitas, de cerca**: la caña va dentro del puño y quien saluda lo hace con la palma abierta.

## Segundo repaso, y las islas (1 ene 2027)
- **El sedal nace siempre en la punta de la caña.** A veces quedaba suelto en el aire: la caña se veía recta aunque estuviera doblada. Lo que se dobla cuadro por cuadro ya no lleva versión ligera para lejos (`detalle.js`), porque al soltarla la tarjeta gráfica se quedaba con la forma vieja.
- **La cabina del reino arranca cuando el poste ya pasó** (`reino/tomas-lugares.js: CABINA`).
- **La cena del remendado se ve de cerca y cambia de mirada**: los cinco, las caras de los tres hermanos y los dos amigos del tablado. Va de una a otra despacio, en la misma visita (`remiendo/peluche-lugares.js: MIRA.tele`, `tele.js: recorre`). Solo en la tele; en la app y en el teléfono sigue la de antes.
- **La ciudad del remendado también se duerme.** Sus ventanas se apagan con las del pueblo, una por una, y de madrugada quedan unas pocas (`retazos.js`). Lo mismo la torre, el taller y las casas de la rama, que seguían a los faroles y no se apagaban nunca (`remiendo/luz-propia.js: farol`). No cuesta ni un dibujo más.
- **En las islas**: quien viaja va en la canasta de un globo amarrado, y la luna se mira por el hueco entre dos islas, encima de la escala encendida; después la cámara se aleja hasta que cabe el barco entero. Como la luna se corre con las horas, la cámara se pone donde se vea siempre por ahí, entera y desde el primer segundo (`islas/tomas-lugares.js: LUNA`). En la tortuga también se ve entera todo el rato.
- **El farol de las casas con lona**, en las islas, atravesaba el toldo. Ahora cuelga de un brazo al lado de la puerta, debajo de él (`islas/aldea.js: casa`).
- **La bota sale con menos hilo que el pez** (`pesca.js: ALZA`): así pasa por encima del gato y no le tapa la cara, y al dejarla en el muelle las manos van bajas, que el carrete le quedaba delante de un ojo.
- **La suela de la bota va con el pie** (`peces.js: plantilla`): antes era una tabla más larga que la bota. Ahora tiene su misma forma, la punta apenas levantada, una vira clara entre las dos y el tacón del ancho de la caña. Gasta 450 triángulos menos.

![Las patitas, de cerca: el pescador, la cabina, la hornada y el cartero](../pulido-visual/tele-en-vivo/manos.webp)
