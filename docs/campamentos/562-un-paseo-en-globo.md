# 562 · Un paseo en globo

Lote 11, idea 33. Algunas mañanas sale un globo desde el claro del prado, donde de noche va la fogata, con una aeronauta y el chiquitín, que saludan desde la canasta. Pasa frente al pueblo, da la vuelta por detrás, se arrima a la montaña y vuelve. También se puede subir: se toca el globo, o en «Recorrer el valle», cartel de la **Milpa**, botón **Subir al globo**.

## Qué pasa
- **Qué mañanas**: unas tres por semana, según la fecha (`app/static/globo.js: hayGlobo`). Ese día lo ven todos y no se guarda nada. No sale con lluvia ni viento, la semana del circo (la carpa ocupa el prado), Jueves y Viernes Santo, ni los días en que ya anda otro globo: el de la historia o los del vendedor. **Nunca hay dos a la vez.**
- **El horario**: se infla en el prado de 6:24 a 6:30, da vueltas hasta las 9:30 y a las 9:36 ya se guardó. La vuelta dura seis minutos, 44 segundos de ellos en tierra. Va por el reloj: todos los aparatos lo ven en el mismo punto.
- **En la canasta**: ella tira del cordón y sale el fuego, saluda entre fuego y fuego y se apoya en el borde; el chiquitín se asoma parado en un cajoncito.
- **Al subir**, ella se voltea y saluda; después se mira el pueblo, la montaña y la cumbre, y de regreso ella señala la plaza. El cartel dice por dónde se va. Con el mouse se mira alrededor. Si dan las 9:30 con alguien dentro, el globo sigue.

## Por qué va por ahí
- **El saldo manda.** En el monitor cruza casi toda la pantalla y pasa por debajo del texto. En una pantalla acostada y de poca altura (1280 × 720, el teléfono acostado) el texto llega a media escena: ahí da **una vuelta más corta**, siempre a la derecha del saldo. Lo decide `montar.js: mide`, y solo cambia estando en tierra.
- En el teléfono parado se ve cerca de dos tercios de la vuelta; el resto queda fuera por los lados.
- No pasa sobre la cámara de «Tren». La de «Tú» depende del saldo y a veces queda justo en su camino: entonces el globo **la rodea** a trece metros, despacio (`globo.js: aparta`).

## Cómo está hecho
- `valle3d/fuente/globo.js`: la tela (16 gajos, con la franja de montañitas), la canasta de mimbre, la ruta y quienes van. Se arma la primera mañana que hace falta. `ropa-aeronauta.js`: gorro de cuero con gafas, chaqueta y bufanda.
- `valle3d/fuente/en-globo.js`: la vista desde dentro. La canasta **gira despacio con la mirada**, como un globo de verdad: así siempre se mira por el claro entre dos postes.
- **Quien pilota sale entera o no sale.** Al principio, media cabeza suya se quedaba en la orilla de la pantalla casi toda la vuelta. Ahora uno va parado junto al borde de adelante (`SITIO`), con ella fuera del cuadro, y del mimbre se ve solo una franja abajo. Entra dos veces, entera y de frente: al recibir a quien sube y ya bajando, cuando se voltea a saludar otra vez (`VOLTEA`, `ATRAS`, `MIRALA`, `VUELVE`).
- La hora del globo en una foto sale de la hora de la foto (`montar.js: laHora`): antes, sin un reloj aparte, volaba también de noche.
- **La cámara, al subir y al bajar**, prueba 84 caminos y toma el primero que no roza la tela, los postes, el borde, a quienes van, los árboles, las casas ni la torre.
- **La mirada gira pareja** durante todo el vuelo (`montar.js: entrePoses`). Antes el punto de mira iba en línea recta y, al pasarle cerca, daba un latigazo de más de 400° por segundo. También mejora la entrada al teleférico.
- `recorrido.js`: el cartel de cualquier lugar puede llevar el botón de un paseo; antes solo la plaza y la laguna.

- **El lago se alarga mientras se va por el aire** (`otra-orilla.js: ve`, con `lejos`), también en el teleférico. Hacia el sur y el poniente se veía dónde acababa el agua, con una cuña pálida antes del horizonte. El borde recto del terreno en x = −150, el que apuntó el lote 17, asoma a más de 140 m y con el agua detrás se lee como una punta de tierra.

## Medido
- 110 vuelos de subida y bajada, en horizontal y en vertical: ninguno toca nada. Al juntar los otros lotes, el aterrizaje se corrió de junto a la milpa al claro de la fogata: la vista de la Escuela (570) quedaba justo encima del globo inflado, y el camino a la escuela pasaba al lado.
- Una vuelta entera por dentro: giro de menos de 32° por segundo y tirón de menos de 2 m/s².
- Quien pilota, a medias en la orilla: 1.3 s seguidos como mucho, mientras entra o sale del cuadro; entera, unos 7 s por vuelta.
- En tierra queda a 19 m o más de cualquier escondite del gato (600): con el aterrizaje de antes, junto a la milpa, el gato amanecía pegado a la canasta.
- La canasta pasa a 1 m o más de lo que tiene debajo en toda la vuelta (lo más justo, una copa junto a la plaza en la vuelta corta), también con el árbol de Navidad y las fiestas de la plaza.
- Suma 14 llamadas de dibujo. La mañana que más dibuja queda en 275 de 320.
- `tests/los_paseos.mjs` repite en el CI ocho subidas y bajadas, una vuelta entera, el rodeo a la cámara de «Tú» y el botón de la milpa.
- Mirado a 1920 × 1080 (solo la escena), 1280 × 720, 768 × 1024, 390 × 844, 320 × 640 y 844 × 390. Sin tarjeta gráfica aquí, en la app va en cámara lenta: su velocidad real no la pude ver.

El lote 8 tiene previsto otro globo, en el cerro de la orilla. Si llega a volar a la vista de este valle, tiene que mirar `hayGlobo` para no coincidir.
