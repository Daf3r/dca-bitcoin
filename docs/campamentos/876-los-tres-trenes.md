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

## Lo que pesa
Cada tren va en su propio archivo, que se baja después de abrir: 9 KB el del valle, 11 el del reino y 13 el del remendado. El archivo principal del reino sube a 158.3 KB (tope, 168) y el del remendado a 117.2 (tope, 120).

## Falta
Revisar la parada en el andén, la bajada de los visitantes, el ramal de la playa y la mañana de la chimenea torcida; las fotos que enseñan el tren; las fiestas, dentro de los topes; y el tiempo por cuadro.
