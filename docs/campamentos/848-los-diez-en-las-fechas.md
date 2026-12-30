# 848 · Los diez en las fechas del pueblo

Lote 31, entrega 4. En las fechas del año salía el pueblo de siempre, aunque el mapa tuviera sus diez vecinos. Ahora van ellos: en 50 momentos con fecha hay uno, dos o tres. Láminas 29 y 30 en `docs/pulido-visual/mapa-tortuga/mas-pro/`; quién va a cada una, en [la tabla de guiones](../valle-3d-guiones.md).

**El guion no cambia.** La fila de la posada, la mesa, la piñata o la rueda son las de siempre, y quien no es de aquí le deja su turno a uno de los diez. Así nadie se suma: hasta nueve osos, o los que ya hubiera.

**Lo que traen es de la costa**, hecho para la fecha (`cosas-fechas.js`): la botella con su mensaje el Día del Correo, el corazón de vidrio de mar, las cocadas, el mecate del nudo, el salabre que junta papelillos, los medios cocos, el mangle, el farolito de botella y el moño de la tabla.

## Cómo está hecho
- **`fiestas-arrecife.js`** va en el archivo de los diez. `con('fecha', { de siempre: quien llega }, …)` toma el guion que ya existe y cambia lo que haga falta.
- **Lo que llevaba el que se fue pasa a la mano del que llega** (`pasa`). Cada oso descansa la patita con otro giro: sin deshacer el de uno y poner el del otro, la palma de Ramos salía de cabeza.
- **Quien cuida las tortugas no va a las mesas**: con el ala de su sombrero le tapaba la cara al de al lado.
- **El caracol suena cuando debe.** El gesto tiene su vuelta de quince segundos; el guion le dice en qué segundo va (`huesos[0].userData.suena`). Mientras sopla no alza la cara: la boquilla le quedaba bajo la barbilla.
- **En los días de silencio nadie brinca** ni trae nada que suene.

## De paso, en los cuatro mapas
**El bombón de la fogata** prendía fuego al lado y no en la punta: la llama no crecía, se corría. `enseres-ano.js: fuego` tiene ahora `uCrece`, y `fogata.js` la usa. Solo cambia ese segundo. Comparado cuadro por cuadro en el valle, el reino y el remendado: cambian solo la llamita al prender y al apagarse, y nada más. `caminan_igual` no lo nota.

**La muñeca de quien toma aire.** `movimiento.mjs` marcaba un giro donde no lo había: con el pecho inflado, el giro de la mano llega sin normalizar. Ya lo normaliza.

## Cómo se comprueba
`node tests/fechas_de_la_tortuga.mjs`, en menos de un minuto: quién va a cada fecha; un solo sombrero; a tres metros o más de la fuente; nada en la mano de quien no está; dos minutos sin rozarse; si su archivo llega con la fiesta empezada, nadie salta; y la meta con los hermanos en la plaza.

**En la mesa caben los cuatro.** La visera del lanchero y el lazo de la redera ocupan más que la gorra y el moño de siempre; se abren un poco y ningún vaso queda delante de una cara. Por lo mismo, en siete fechas alguien se corre a un lado: `caras.mjs`, en 36 escenas y desde sus cinco cámaras, no encuentra ya a nadie tapado más de cinco segundos.

Lo que pesa el día más lleno, en la tele y con todas las sombras rehechas: las uvas, 273 dibujos y 3.25 M de triángulos; la meta, 240 y 3.49 M. En la maqueta, las uvas llegan a 3.54 M. Los topes son 320 y 3.6 M.
