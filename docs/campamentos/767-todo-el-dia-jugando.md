# 767 · Todo el día jugando

Lote 28, tercera entrega, segunda parte. En la primera los cinco ya caminaban juntos, pero de 7:00 a 18:00 solo andaban o jugaban el 19 % del tiempo. El dueño quería más: **sentarse es la pausa, no el día**.

![El barrilete, en el valle](../pulido-visual/lote-28/el-barrilete.webp)

## El día
Un día corriente, sin fiesta, sin lluvia y sin visita (`hermanos-3d.js: RATOS`):

| Hora | Qué hacen |
|---|---|
| 7:30 | Saludan a «Tú» |
| 8:06 | **Juegan** |
| 9:06 | La pesca, o la ronda, o el telar |
| 9:27 | **Juegan** |
| 10:27 | La escuela, o el castillo, o las capitas |
| 10:48 | **Juegan** |
| 11:30 | Las cartas y la librería; si ese día no hay, **juegan** |
| 12:20 | Almuerzan, y después la siesta |
| 14:12 | **Juegan** |
| 15:15 | Buscan al gato |
| 15:39 y 16:39 | **Juegan** a dos cosas seguidas |
| 17:36 | Ven irse el sol |

Los ratos tranquilos de la mañana duran ahora unos quince minutos en vez de cuarenta: van, hacen lo suyo y se van a jugar.

## Los juegos
Son diez, y cada mapa tiene ocho: los siete comunes y el suyo. **Van rotando por la fecha y ninguno se repite el mismo día** (`hermanos-3d.js: juegosDe`). Todos empiezan en la misma ronda del prado, así que de uno a otro nadie tiene que acomodarse.

| Juego | Cómo va | Dónde |
|---|---|---|
| La lleva y la pelota | Como en la [766](766-los-cinco-juntos.md) | Los tres mapas |
| **Una carrera** | De una punta del prado a la otra. Los grandes van pisándole los talones y siempre gana el más chico | Los tres |
| **Las escondidas** | Cuenta el de la camisita. El más chico se tapa los ojos en medio del prado: si él no ve, nadie lo ve | Los tres |
| **El avioncito** | El más chico, volando en las dos manos del guía, con los brazos abiertos; después, de la mano del de la camisita | Los tres |
| **Como los meseros** | Puppy le enseña a llevar la bandeja, en las manos y en la cabeza. Los demás los siguen | Los tres |
| **El barrilete** | El chiquitín lo suelta y el guía corre con el hilo. Se lo presta al más chico, y el viento casi se lo lleva. De octubre a febrero, que es cuando hay viento | Los tres |
| **La cuerda** | La mueven el guía y el chiquitín. Saltan el más chico, Puppy y el de la camisita | El valle |
| **Espadas de madera** | Puppy da la salida. Siempre ganan los chicos | El reino |
| **De retazo en retazo** | En ronda, brincando de una tela a otra; a media vuelta, estatuas | El remendado |

Los que no se pueden sin Puppy (la lleva, la pelota y las bandejas) nunca caen en la última hora: los días que cocina en la plaza, a esa hora ya se está yendo. En el avioncito no va a hombros: la cabeza del guía mide el doble que las piernas del más chico, así que ahí los pies se le quedaban metidos en la nuca. Lo toma por los costados, lo acuesta hacia delante y lo lleva volando a la altura de su panza, y se les ven las dos caras.

![La cuerda en el valle, las espadas en el reino y los retazos en el remendado](../pulido-visual/lote-28/los-de-cada-mapa.webp)

![Una carrera, las escondidas, el avioncito y las bandejas](../pulido-visual/lote-28/los-demas-juegos.webp)

El árbol seco del prado se corrió unos metros a la derecha (`prado.js: PALO`): les tapaba la cara a dos de ellos.

## Lo que hace Puppy cuando nadie corre
Cada rato tranquilo tiene ahora su papel (`juntos-papeles.js`):

- **La pesca**: el pescado salta de la cubeta y él corre por la orilla a ver dónde cayó, brinca y lo enseña.
- **La escuela**: él también se mide, muy derechito. Le sale lo mismo que ayer, porque es de felpa, y le da igual.
- **Las cartas**: huele el paquete de lejos y estornuda.
- **El gato**: olfatea, lo encuentra antes que nadie, mueve la cola y se lo dice al guía. Nadie le hace caso hasta que el chiquitín también lo ve.
- **La siesta**: se sienta junto a los chicos y se duerme. Sueña que cocina: se le mueve la cola.

![Puppy en la pesca, en la escuela y con el gato](../pulido-visual/lote-28/los-ratos-de-puppy.webp)

## De un rato a otro, sin encimarse
Con más viajes salieron cruces que antes no pasaban: del mural y de la calle de atrás al prado, el chiquitín se topaba con sus hermanos; en el remendado, al ir al telar, el de la camisita pasaba por encima del más chico. Ahora cada quien entra a la ronda por su lado (`DE_LA_LOMA` y los `desde` de cada mapa), y Puppy sale unos segundos antes del mural y de las cartas, porque estaba parado justo en el paso.

`tests/los_cinco_juntos.mjs` lo cuenta ahora en **todos los viajes de 75 días y los tres mapas**, de camino y mientras esperan. Lo más cerca que quedan es lo de siempre: sentados en el muelle.

## Lo que se midió

| De 7:00 a 18:00, los días sin fiesta ni lluvia | Valle | Reino | Remendado |
|---|---|---|---|
| Andan o juegan (lo pedido, 50 %) | 54 % | 57 % | 54 % |
| Lo más que se quedan quietos, sin contar almuerzo ni siesta (lo pedido, 25 min) | 25 min | 24 min | 25 min |
| **A Puppy se le ve, de 7:00 a 22:00** (lo pedido, 80 %) | 93 % | 94 % | 88 % |
| El día que menos (lo pedido, 9 h) | 12.9 h | 13.3 h | 12.2 h |

**Corregido en la [768](768-puppy-a-la-vista-todo-el-dia.md):** esta tabla contaba la hora de cada juego, y en el segundo de la tarde no estaban jugando. Las cifras buenas, y lo que ya se ve Puppy, están allá.

- Los minutos quietos se cuentan de 8:00 a 17:30. Antes están saludando a «Tú», y si anda cerca de la cumbre se quedan ahí hasta las 8:05; después ven irse el sol.
- La misma prueba mira que nadie se acerque de más jugando (lo más cerca, 1.15 cuerpos; 1 es tocarse), que cada patita tenga su sitio en cada segundo y que nadie atraviese una planta.
- **El peso**: los juegos y los papeles van en `valle-3d-los-juegos*.js`, 49 KB por mapa sin comprimir, que se piden después de abrir. Lo común no creció.

## Lo que se sabe
- En el teléfono el prado queda fuera de la portada, a la derecha: los juegos se ven al pasear la vista o desde la escena que los sigue.
- En el reino y en el remendado, en los ratos tranquilos de la mañana ellos dos se quedan en su tablado: todavía no tienen sitio en la ronda, el castillo, el telar ni las capitas.
- Puppy no lleva sobre en las cartas: no quedaba claro de dónde lo sacaba ni a quién se lo daba.
