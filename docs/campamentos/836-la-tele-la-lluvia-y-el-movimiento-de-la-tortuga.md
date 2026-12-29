# 836 · La tele, la lluvia y el movimiento de la tortuga

Lote 31, tercera entrega. Lo que hace la cámara de la tele en este mapa, qué se apaga con la lluvia o con un apagón, qué se miró en tira de cuadros y qué tren hay.

## La cámara de la tele
- **El saldo y la montaña no se tocan.** El letrero cae en uno de tres claros: el cielo de la izquierda, el mar de la derecha o la arena de en medio. En los tres se lee sobre su tabla de caparazón (`piel-letrero.js`).
- **Los paseos de siempre** (gato, teleférico, globo y «El vuelo de la compra») andan por aquí sin cambios: `los_paseos.mjs` pasa con este mapa. El vuelo tiene su plano propio (`vuelo-plano.js`).
- **«Un rato con…»** sigue a quien esté en su rato, sea un hermano, Puppy o uno de los diez. No necesita nada del mapa.
- **El recuerdo y «Cuesta abajo»** piden cuatro piezas por mapa. Están hechas y probadas con el lote 29 al lado, y entran a la rama cuando ese lote esté mezclado, porque se apoyan en archivos suyos:

| Pieza | Qué hace en la tortuga |
|---|---|
| `recuerdo-mundo.js` | La luz que sube por el camino es una tortuguita que va remando y deja encendida la huella de sus aletas |
| `rueda-viva.js` | Por la cuesta baja un coco seco. Se asienta, tiembla dos veces, se abre como un cofre y un cangrejo saluda |
| `bajada-plano.js` | Por dónde lo sigue la cámara, con tres paradas. Ninguna casa se le atraviesa |
| `aire-viva.js` | En «Una luz por cada semana», las luces dibujan una tortuga que nada |

## Si llueve o se va la luz
| | Lluvia | Apagón |
|---|---|---|
| Las casas y la plaza | Se encienden, como en los otros mapas | Oscuras, con velas y una fogata en la plaza |
| Los faroles del camino y los campamentos | Encendidos | Encendidos: su luz es la de los faroles de siempre, no la del pueblo |
| La fogata de la playa de atrás | Se apaga | Sigue |
| Los diez | Con lo suyo para el agua | A lo suyo, alrededor de las velas |
| La montaña | Del caparazón caen chorritos | Más estrellas |
| La arena | Un poco más oscura; sigue siendo arena | Igual |

## Lo que se miró en movimiento
Todo en tira de cuadros, además de medirlo. Las tiras, en `docs/pulido-visual/mapa-tortuga/entrega-3/`.
- **Los diez**, cada uno en uno de sus ratos.
- **La ola**, una vuelta completa: llega, rompe, deja la espuma y se retira.
- **La golfina**, que sube, da la vuelta y regresa al mar.
- **Los correlimos**: corren hacia el agua cuando se va y huyen cuando vuelve. Nunca los alcanza ni se cruzan.
- **El recuerdo, el coco y las luces de la semana**, filmados en la app.

## El tren
Hoy es el del valle: la misma locomotora y los mismos vagones, por una vía propia sobre pilotes que pasa entre el pueblo y el mar (`via-suya.js`, `malecon.js`).

**El que le tocaría**: el tren de la marea. La caldera es un caracol grande acostado y el humo sale por la punta de la espiral. Los vagones son lanchas volteadas sobre ruedas, con toldo de palma y rueditas de timón; los faroles, boyas de vidrio con su red. El maquinista y los pasajeros serían los que ponga la pieza común. Se hace cuando esté el humo, las ruedas y la gente que van a compartir los cuatro mapas.

## Los colores de cada hora
Cuando la luz siga al reloj (872), el mar es lo que más cambia. Lo que se va a probar, sobre los tonos de `mundo.js: AIRE`:

| Momento | Lo hondo | Lo bajito | Qué se busca |
|---|---|---|---|
| Madrugada | `#173a6b` | `#3b7f9c` | La luna se va; el agua ya no es negra |
| Alba | `#4b76a6` | `#a9b4c4` | Nácar: el rosado del cielo sobre el agua quieta |
| Mañana | `#1f9dbc` | `#8be6d6` | Limpia, con el sol bajo encima |
| Mediodía | `#0a93bd` | `#6cebd8` | La más transparente: se ve el fondo |
| Tarde dorada | `#2497b0` | `#9adfc6` | Turquesa que empieza a dorarse |
| Hora azul | `#2f4a8c` | `#5f86ae` | Añil, con la franja encendida del cielo |
