# 876 · Los tres trenes

Cada mapa tiene su propio tren, con otra forma y no solo otro color. **Estado: aprobados por el dueño y montados en la rama; no entran a `main` hasta que vea el pulido completo.**

![Los tres trenes, de día y de noche](876/tres.webp)

Uno por uno, de lado, de cerca y de noche: [el valle](876/valle.webp), [el reino](876/reino.webp) y [el remendado](876/remiendo.webp).

## Cómo es cada uno
- **El valle: vapor de montaña.** Caldera verde con flejes de latón gastado, chimenea de bala, carbonera con leña apilada, dos coches de tablas y uno abierto con toldo y bancas.
- **El reino: una fila de carrozas.** La máquina lleva una sola rueda grande de cada lado y la chimenea termina en corona. Los coches tienen la panza curva, ventanas de arco con cortina y techo de escamas con nervios de oro. El último es un balcón con balaustres bajo un dosel de terciopelo. Sin escudos.
- **El remendado: cada pieza vino de otro mundo.** La máquina es mitad hierro remachado y mitad colcha, unidas con lana; su cabina es una casita tejida y en la carbonera lleva ovillos. La siguen un tranvía viejo, una cápsula del futuro y una barca con toldo de retazos. Unas ruedas son botones, y el quitapiedras, agujas de tejer.

## Lo que comparten
- **Las ruedas y las bielas** giran con lo que avanza el tren, y al frenar los vagones se asientan.
- **El humo** (`humareda.js`) sale a bocanadas: nace chico y denso, se abre, se rompe por los bordes y se deshace. También sale por la boca del túnel cuando el tren ya entró.
- **La gente**: el maquinista y unos pocos pasajeros. Dos de ellos saludan de vez en cuando.
- **De noche** hay luz con fondo en las ventanas, y el farol alumbra los rieles.
- **El túnel** tiene bóveda y la vía se pierde adentro (`horada.js` abre el suelo detrás del arco; por fuera la peña es la misma). En el remendado sigue el aro de luz.
- **Las piedritas** que volaban dentro del arco del viaducto quedaron metidas en el pilar.

## Cuántas vueltas llevó
![Antes, primera vuelta y ahora](876/vueltas.webp)

| | Primera vuelta | Lo que se corrigió |
|---|---|---|
| El valle | La forma, las ruedas y la gente | Pasajeros muy grandes, humo azulado, farol que encandilaba, ventanas de un amarillo plano y el fondo negro del túnel |
| El reino | La forma de carroza | Oro muy mostaza, techo liso, puntas sin nada y faroles que tapaban a los pasajeros; después, las escamas de atrás, que salían como gradas |
| El remendado | Las cuatro piezas y las costuras | Huecos en las puntas de la cápsula, remo y borla que no se entendían y la popa lisa |

## De lejos y de cerca
En la portada de la tele el tren mide 10 puntos por metro: ahí no se ve un remache, pero pesaba 324 mil triángulos en el reino. Ahora cada pieza se arma dos veces con el mismo plano (`tren-piezas.js`: `pieza()` y `nivel.lejos`):
- **De lejos** (menos de 18 puntos por metro): pocos lados y nada más chico que 17 cm. Los pasajeros llevan cabeza, ojos, gorro y ropa (`bultos`), para que el cambio no se note.
- **De cerca**: todo. Se arma sola, una pieza a la vez, al rato de abrir o en cuanto la cámara se acerca (`tren.js`: `mira`).

Lo que pesa la portada de la tele a las 10:00 con el tren a la vista:

| | Antes | Ahora | De eso, el tren |
|---|---|---|---|
| El valle | 241 dibujos y 3.18 M | 231 y 2.93 M | 4 y 21 mil |
| El reino | 261 y 3.60 M | 242 y 3.31 M | 4 y 41 mil |
| El remendado | 266 y 3.40 M | 248 y 3.02 M | 4 y 36 mil |

## Lo que se corrigió al montarlos
- **La luz de las lámparas** va puesta en cada punto (`alumbra`): alumbra el interior, se cuela por las cortinas y baña el marco y el costado. Las ventanas ya no son un papel amarillo.
- **Los pasajeros** enseñan la cara, cada uno en lo suyo (`COMO`: saluda, mira, lee, duerme o platica) y con ropa de su lugar. Donde no va nadie hay una cortina o se ve el asiento. De noche los entibia su lámpara.
- **La cápsula** es de láminas cepilladas que se traslapan, con remaches y un brillo que corre al pasar. Tiene parabrisas atrás.
- **El humo** es blanco, corto (se deshace en el segundo vagón) y de noche solo la primera bocanada sale rosada. De día dura una cuarta parte menos que de noche (`humareda.js`: `DURA`).
- **El farol** quedó centrado en su vidrio, más chico y con lente.
- **Las dovelas del viaducto** son cuñas que se tocan y siguen la curva, apenas salidas del muro, con su junta. El anillo va completo en los tres mapas, también en los arcos de debajo del andén (`arcos.js`: `anillo`).
- **El andén lleva el color de su mapa**: baranda, farol y macetas verdes en el valle, azules con oro en el reino y moradas con barrotes verdes de remiendo en el remendado. Son las mismas piezas; el color sale de `tintes.js`.
- **La vista desde la cola**: la loma del valle y la del reino llevan zacate alto, veredas, matas y piedras (`ladera-oeste.js`); la del remendado, su colcha; y el verde de la peña del reino, matas en vez de manchas.
- **La cabina del reino** lleva un lucero entre dos ramas de laurel, tallados.
- **Al acercarse la cámara** salía un cuadro con las bielas en el suelo y el maquinista sin saludar: la forma de cerca aparecía antes de que la pusieran en su sitio. Ya entra como iba.

![El andén de cada mapa, con sus arcos completos](876/anden.webp)

## Lo que pesa
Cada tren va en su propio archivo, que se baja después de abrir: 13 KB el del valle, 15 el del reino y 18 el del remendado. El archivo principal del reino sube a 158.5 KB (tope, 168) y el del remendado a 117.6 (tope, 120).

## Lo que se comprobó con ellos montados
- **La parada en el andén**: frena, se queda quieto y vuelve a salir. Los visitantes se levantan detrás de la cortina de junto a la puerta, bajan con su maleta y saludan. Antes nacían a la vista, encima de un pasajero: se corrieron dos pasajeros y la cortina también está cuando la puerta se abre. `movimiento.mjs` mide que nadie quede a menos de 44 cm de otro.
- **El ramal de la playa**: llega, se detiene y se va. De cerca se quedaba con la forma de lejos, porque se medía antes de ponerlo en la vía. El equipaje del techo ya no es liso: salvavidas con cuerda, hielera de madera, sombrilla y canasta.
- **La sombrilla de la playa del remendado** le cortaba la gorra al cartero cuando jugaba a la pelota. Ya venía así en `main`; se corrió a la cuesta, con su mesa y su farol.
- **La mañana de la chimenea torcida**: la mano llega al borde, la llave aprieta el collar y el humo sale blanco cuando queda derecha.
- **El cambio de mapa** con el tren a media vía: el otro mapa se abre bajo las nubes y su tren ya está vestido. Si el archivo tarda más que el valle, espera a la vuelta siguiente; nunca aparece en medio del puente.

Los días más pesados del año, con el tren pasando, el pueblo lleno (dieciséis vecinos) y las seis obras. En millones de triángulos; entre paréntesis, lo que pesa hoy en `main`:

| | En la tele | Girando la maqueta |
|---|---|---|
| El valle, fiesta de agosto | 3.75 (4.11) | 3.48 (3.58) |
| El valle, meta cruzada | 3.74 (4.10) | 3.47 (3.57) |
| El valle, las uvas | 3.46 (3.97) | 3.59 (3.84) |
| El reino, fiesta de agosto | 4.09 (4.34) | 3.86 (3.86) |
| El reino, meta cruzada | 4.08 (4.35) | 3.86 (3.87) |
| El reino, las uvas | 3.80 (4.24) | 3.98 (4.17) |
| El remendado, fiesta de agosto | 4.07 (4.08) | 4.01 (4.01) |
| El remendado, meta cruzada | 4.14 (4.16) | 4.09 (4.09) |
| El remendado, las uvas | 4.34 (4.42) | 4.28 (4.35) |

En dibujos, lo más alto en la tele son las uvas: 263 en el valle, 281 en el reino y 301 en el remendado (tope, 320; en `main`, 293, 303 y 305).

Ningún día pesa más que en `main`. Para lograrlo se quitó solo lo que no se ve, comparado en imagen antes y después: la sombra de lo que va pegado encima de otra cosa (mecates, clavos, puntadas, alfileres) y la del zacate; las puntas de las puntadas de la orilla, que van bajo la tierra; cortes de más en las piedras de fieltro y en los faroles; y, en la maqueta, los pinos de lejos (`maqueta-corte.js`: `deMesa`).

El tope de 3.6 M es el de la portada de un día cualquiera, y ahí caben los tres. Con el pueblo lleno en fiesta se pasa, y siempre por menos que hoy.

El tiempo por cuadro, sin tarjeta gráfica, en milisegundos (mediana de tres vueltas intercaladas):

| | Antes de los trenes | Con ellos |
|---|---|---|
| El valle | 1962 | 1926 |
| El reino | 2308 | 2368 |
| El remendado | 2110 | 2065 |

Es lo mismo: la diferencia es más chica que la que hay entre una vuelta y otra.

`tests/los_tres_trenes.mjs` cuida lo que pesa de lejos, el cambio de cerca a lejos, los asientos y que ninguno aparezca a media vía.

![Rodando, frenando y entrando al túnel](876/tiras.webp)

![Los que se bajan en el andén del remendado, el ramal de la playa y la chimenea torcida](876/paradas.webp)

![Los tres, de noche](876/noche.webp)

![La portada de la tele con el tren, a las 10:00 y a las 20:00](876/tele.webp)

## Falta
Las fotos que enseñan el tren, que se hacen una sola vez, al final, con todo el paisaje; y los tiempos en el PC y el iPhone del dueño.
