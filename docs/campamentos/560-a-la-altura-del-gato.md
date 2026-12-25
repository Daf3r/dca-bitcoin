# 560 · A la altura del gato

Lote 11, idea 71. En «Recorrer el valle», cartel de la **Plaza**, botón **Seguir al gato**: la cámara baja al suelo y va detrás de él. Los ositos se ven enormes.

## Qué pasa
- El gato es **el mismo de siempre** (600, 610). Deja su banca, su escondite o el claro del mediodía y sale a dar una vuelta: camina, se sienta un rato a mirar algo y sigue. Si llueve, va más de prisa. Si lo tocan, maúlla, pero **no cuenta como encontrado** los días de escondite: hay que hallarlo en su sitio.
- Si está lejos o escondido, asoma por el callejón de la ceiba; la cámara lo espera ahí. Si está en su banca, baja de un brinco.
- Al volver a la plaza o irse a otro lugar, se va por el callejón y regresa a pie a lo suyo, a la hora que le toque de su rutina.
- El cartel dice por dónde va: viene, anda o se sentó. No habla del libro: vale igual para quien solo mira.
- Con el movimiento reducido del aparato no pasea: se ve la plaza desde el suelo, con él sentado.

## Por qué en el cartel y no en la barra
La barra de lugares ya tiene siete; con ocho, en 320 px cada botón quedaba de 32. Y este lote trae más paseos (el teleférico, el globo). Así que un **paseo** sale del lugar donde empieza: su botón está en ese cartel, y mientras dura el cartel es suyo, con «Volver». Están todos en `app/static/paseos.js`; uno nuevo es una entrada más en `PASEOS`.

## Cómo está hecho
- `valle3d/fuente/a-gatas.js`: el paseo y la cámara. Nada está escrito: escoge a dónde ir de una lista de catorce sitios (`SITIOS`) según quién y qué haya hoy en la plaza, y traza el camino con el mismo mapa de los ositos (`camina.js`).
- **La cámara va por donde él ya pisó.** Es lo que resolvió todo: por ahí seguro se cabe. Sigue su rastro a unos cuatro metros (cinco en vertical); si él se le viene de frente, lo espera y lo mira pasar; si algo lo tapa, se arrima o rodea.
- Antes probé una cámara con un brazo que giraba a su alrededor y se encogía. Se metía en la fuente y daba tirones: no volver a eso.
- Lo que no se mueve no se atraviesa nunca: al arrimarse, resbala por el borde. De quien camina se aparta a un lado de su paso, mirando por dónde va a ir en el próximo segundo y medio (también si corre en redondo). Mientras corretean alrededor de la fuente, ese redondel es suyo y ni el gato ni la cámara entran.
- **Con el gato sentado, la cámara se acomoda** (`acomoda`). A esta altura, a quien queda a menos de tres metros se le corta la cara con la orilla. Cuando la cámara se para, busca un sitio desde donde a nadie se le corte y nadie tape al gato, y camina hasta ahí. Él solo escoge caminos por los que quepan los dos (`cabeCam`): si no, la cámara se quedaba atorada contra alguien.
- **Andando, una fila de gente se rodea** (`traza`): de los caminos que guardan 2.8, 2.3 o 1.8 m con quien está parado, el más ancho que no dé un rodeo enorme.
- **Y la mirada esquiva las orillas** (`ladea`). Seis veces por segundo calcula, para los próximos dos segundos, a quién se le va a cortar la cara, y corre un poco la vista a un lado o la abre hacia arriba: esa cara sale entera o no sale. Cuenta también con lo que tarda en girar, para no cambiar de idea a medio camino. En vertical, donde casi no hay para dónde correrla, además se aparta (`huye`).
- **Sentado, la imagen se queda quieta**, y ahí se cuida también a los de más lejos, hasta ocho metros: cada vecino entero o fuera. En 98 momentos, los segundos con alguien cortado mientras está sentado bajaron de 86 a 16 en apaisado (ninguno seguido de más de 0.8 s) y de 98 a 22 en vertical, donde quedan dos casos de cinco segundos con gente a más de cinco metros.
- **No marea**: la vista nunca gira a más de 46° por segundo ni la cámara cambia de paso de golpe. Baja a la plaza por encima de todos y desciende al final (`posa`, en `montar.js: entrePoses`).
- `montar.js: VIVAS` son las vistas que se mueven solas: `ve('gato')` llama a `empieza` y al irse a `acaba`. Ahí van también los otros paseos.
- `valle.aGatas` da la fase, dónde va y la cámara: lo usan el cartel y las pruebas.

## Lo que salió de paso
- **El cielo tenía una costura** al sur, donde el ángulo da la vuelta: nadie la veía porque la cámara nunca miraba para allá. Ahora un lado se funde con el otro (`cielo.js`, `sur`). Hacia el norte no cambia nada.
- **La maceta de la panadería** estaba en la boca del callejón, y todo el que salía por ahí la atravesaba. Se corrió bajo la otra ventana (`pueblo.js`).

## Medido
En los ochenta momentos de la plaza, un minuto cada uno, a 1280 × 720 y a 390 × 844: la cámara nunca a menos de 0.4 m de algo o de alguien, el gato nunca encima de nadie, y alguien tapándolo cinco segundos como mucho. Dibuja de 165 a 232 llamadas, menos que la portada. `tests/los_paseos.mjs` repite seis de esos días en el CI, con el tope de 1.3 s.

**Caras cortadas en la orilla**, quieta o andando, a menos de 3.4 m, en 98 momentos de la plaza de 80 segundos cada uno:

| | Ventanas con más de 1.3 s seguidos | La peor |
|---|---|---|
| Con los minutos con los que se ajustó, a 1240 × 700 | 0 de 98 (antes, 30) | 1.1 s (antes, 4.2) |
| Con los mismos minutos, a 390 × 844 | 0 de 98 | 1.3 s |
| Con otros minutos, que no se miraron al ajustar, en los dos tamaños | **15 de 392** (antes, 102) | 2.9 s (antes, 4.4) |

La que cuenta es la última: en los demás minutos del día queda cerca de un 4 % de ventanas por encima del tope. Las que miré eran gente que camina en grupo (la procesión de palmas, un desfile) y alguien que se cruza con la cámara. Probé otras cinco variantes de los pesos y ninguna bajaba de ahí: seguir afinando era ajustar a la medida.
