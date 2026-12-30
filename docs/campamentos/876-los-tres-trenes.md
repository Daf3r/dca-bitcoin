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
| El valle | 241 dibujos y 3.18 M | 231 y 2.94 M | 4 y 22 mil |
| El reino | 261 y 3.60 M | 243 y 3.32 M | 4 y 43 mil |
| El remendado | 266 y 3.40 M | 248 y 3.09 M | 4 y 40 mil |

## Lo que se corrigió al montarlos
- **La luz de las lámparas** va puesta en cada punto (`alumbra`): alumbra el interior, se cuela por las cortinas y baña el marco y el costado. Las ventanas ya no son un papel amarillo.
- **Los pasajeros** enseñan la cara, cada uno en lo suyo (`COMO`: saluda, mira, lee, duerme o platica) y con ropa de su lugar. Donde no va nadie hay una cortina o se ve el asiento. De noche los entibia su lámpara.
- **La cápsula** es de láminas cepilladas que se traslapan, con remaches y un brillo que corre al pasar. Tiene parabrisas atrás.
- **El humo** es blanco, corto (se deshace en el segundo vagón) y de noche solo la primera bocanada sale rosada.
- **El farol** quedó centrado en su vidrio, más chico y con lente.
- **Las dovelas del viaducto** son cuñas que se tocan y siguen la curva, apenas salidas del muro.
- **La vista desde la cola**: la loma del valle y la del reino llevan zacate alto, veredas, matas y piedras (`ladera-oeste.js`); la del remendado, su colcha; y el verde de la peña del reino, matas en vez de manchas.
- **La cabina del reino** lleva un lucero entre dos ramas de laurel, tallados.
- **Al acercarse la cámara** salía un cuadro con las bielas en el suelo y el maquinista sin saludar: la forma de cerca aparecía antes de que la pusieran en su sitio. Ya entra como iba.

## Lo que pesa
Cada tren va en su propio archivo, que se baja después de abrir: 13 KB el del valle, 15 el del reino y 18 el del remendado. El archivo principal del reino sube a 158.3 KB (tope, 168) y el del remendado a 117.2 (tope, 120).

## Lo que se comprobó con ellos montados
- **La parada en el andén**: frena, se queda quieto y vuelve a salir. Los visitantes se levantan detrás de la cortina de junto a la puerta, bajan con su maleta y saludan. Antes nacían a la vista, encima de un pasajero: se corrieron dos pasajeros y la cortina también está cuando la puerta se abre. `movimiento.mjs` mide que nadie quede a menos de 44 cm de otro.
- **El ramal de la playa**: llega, se detiene y se va. De cerca se quedaba con la forma de lejos, porque se medía antes de ponerlo en la vía. El equipaje del techo ya no es liso: salvavidas con cuerda, hielera de madera, sombrilla y canasta.
- **La sombrilla de la playa del remendado** le cortaba la gorra al cartero cuando jugaba a la pelota. Ya venía así en `main`; se corrió a la cuesta, con su mesa y su farol.
- **La mañana de la chimenea torcida**: la mano llega al borde, la llave aprieta el collar y el humo sale blanco cuando queda derecha.
- **El cambio de mapa** con el tren a media vía: el otro mapa se abre bajo las nubes y su tren ya está vestido. Si el archivo tarda más que el valle, espera a la vuelta siguiente; nunca aparece en medio del puente.

La fiesta más pesada de cada mapa, en la tele y con el tren pasando (`EN=4 node peso-mundo.mjs`), con el pueblo lleno: dieciséis vecinos y las seis obras.

| | Dibujos (tope, 320) | Triángulos | En `main` |
|---|---|---|---|
| El valle | 263, las uvas | 3.78 M, agosto | 293 y 4.12 M |
| El reino | 281, las uvas | 4.11 M, agosto | 303 y 4.36 M |
| El remendado | 301, las uvas | 4.42 M, las uvas | 305 y 4.43 M |

El tope de 3.6 M es el de la portada de un día cualquiera, y ahí caben los tres. Con el pueblo lleno en fiesta se pasa, igual que en `main`.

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
