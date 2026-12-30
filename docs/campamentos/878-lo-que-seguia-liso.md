# 878 · Lo que seguía liso

El barrido que pide el [869](869-nada-liso.md) antes de cerrar el pulido: cada mapa retratado de cerca, a su tamaño, y todo lo que no tenía textura, corregido. Lo que ya estaba aprobado (los árboles de ovillo, los bastidores, la hiedra, la casa de guardia y la laguna) no se tocó, y la piel de los osos tampoco.

`node valle3d/lisos.mjs <carpeta de fotos>` pinta en rojo lo que no tiene grano y dice qué parte es. Se pasó antes y después, con las mismas cámaras.

| Parte lisa de las fotos de cerca | Antes | Después |
|---|---|---|
| El valle (31 fotos) | 38.3 % | 29.0 % |
| El reino (34) | 29.2 % | 23.3 % |
| El remendado (32) | 33.9 % | 29.9 % |

Lo que queda en rojo es, casi todo, el cielo, el agua lejana y la piel de los osos, que salen siempre.

## Qué cambió

| Dónde | Antes | Ahora |
|---|---|---|
| **El camino** | Encendido, parecía lava | Losas con su junta; de noche, luz tibia entre ellas |
| **Los faroles** | Apagados eran un bulto amarillo, con el sombrero al revés | Vidrio con reflejo, y un poste propio en cada mapa |
| **Las paredes** | Un color parejo | Repello con lo que se le cayó al pie, y vidrios que reflejan el cielo |
| **La cueva** | Brochazos en el valle, facetas en el remendado | Roca con vetas; en el remendado, paño de canal |
| **El agua, de cerca** | Una mancha con espuma | Rizo, fondo y destellos |
| **El suelo, de cerca** | A pocos pasos se veía borroso | Un segundo grano, más menudo, que solo sale cerca |
| **Las flores** | Bolitas rojas sobre bolas verdes | Geranios con su tallo, en las macetas y en las jardineras (`flores.js`) |
| **Los tejados chicos** | Buhardillas lisas | Hileras de pizarra que se montan una sobre otra |
| **La lona** | Quiosco, sombrillas y toallas sin tejido | Tela con pliegue; los globos, de gajos |
| **La nieve, el desierto y la meseta del remendado** | Parches de un color | Nieve con hoyuelos, arena con ondas y roca en capas |
| **La ropa de «Tú»** | Plástico | Cada prenda, de su tela |
| **El telón del reino** | Un paño morado | Pana con pliegues y estrellas bordadas |

![Los cinco ajustes de la revisión](878/ajustes.webp)

![Paredes, vidrios y tejados](878/paredes.webp)

![Flores, suelo y playa](878/flores.webp)

![El remendado](878/remendado.webp)

**La cascada que es puerta de la cueva.** La cámara se le pega hasta ver metro y medio de agua, y ahí era un manchón; en el reino, además, un mordisco del borde dejaba ver la roca oscura. Ahora caen paños, hebras, hilos y gotas, cada uno a su paso, y al pie hierve la espuma y se abre en ondas por la poza. Es más ancha, y donde cae de más bajo la cámara la mira más abajo. Está en `caida-cerca.js`, para los tres mapas; a más de diecisiete metros no se calcula nada.

![Las tres cascadas, de cerca](878/cascadas.webp)

Cada pieza se repitió hasta tres veces. Aquí, algunas de las vueltas:

![Las vueltas](878/vueltas.webp)

## Lo que se encontró de paso
- El reino no tenía boca de túnel del lado de la playa: el tren entraba en la loma. Ya la tiene.
- El sol se colaba por debajo de la peña del castillo y dejaba una raya de luz.
- La espuma de la playa se subía al pasto, junto a la montaña.
- Las nubes tenían la base cortada en línea recta.
- **La cena, en la tele**: la ficha tapaba a la familia en los tres mapas. Ahora la mesa queda a un lado, también en un teléfono chico acostado (`tele.js`, `mundo.js: TELE`).
- **La portada**: en el reino, la tarima baja cuando el precio va arriba a la derecha. En el remendado, el hielo y la lava flotan debajo del saldo, no detrás. Eran dos de los tres hallazgos del [892](892-retiros-y-saldo-a-la-vista.md); el tercero es el de la cena.
- **El cartero, en diciembre**: al acabar la siesta, a las 14:11, los hermanos, Puppy y el más chico pasaban por encima de él, porque el camino que deja libre el portal cruzaba justo por donde está parado. Se van por detrás. El 16 de diciembre queda fijo en `tests/los_tres_hermanos.mjs`.
- **La tablita de la cumbre**: desde la vista de arriba se le mira la espalda, y era una plancha. Ahora son tablas con travesaños y clavos; en el remendado, con un retazo cosido.
- **Frente a la iglesia**: en la misa de gallo, los domingos y en Ramos, la maestra se le montaba en la cara al osezno al mirarlos desde la plaza. Se corrió hacia la fuente, y el pescador, un paso al lado (`momentos.js`, `guiones.js`).
- **Un texto**: dos letreros del prado decían «a el más chico». Ahora dicen «al más chico» (`hermanos-3d.js: AL_MAS_CHICO`).

![La portada y la cena](878/pantalla.webp)

![Frente a la iglesia: arriba, antes; abajo, ahora](878/iglesia.webp)

![La siesta de diciembre: se van por detrás del cartero](878/cartero.webp)

## Lo que se queda liso, y por qué
- **La piel de los osos**: lo decidió el dueño. [870]
- **El cielo, las nubes de lejos y la niebla**: son aire.
- **Los globos**: el látex es liso; el grano los hacía ver de estambre.
- **Las bombillas y las ventanas encendidas**: son la luz misma.
- **El agua quieta de lejos**: el rizo se apaga con la distancia, porque ahí solo haría ruido.

## Lo que pesa
- Cada mapa sigue por debajo de sus topes: el reino, 158.3 KB más que el valle (tope, 168), y el remendado, 118.8 (tope, 120). En ese mapa ya no cabe nada nuevo sin quitar algo.
- Las flores nuevas pesan menos que las bolitas de antes.
- **El agua de cerca**, medida sin tarjeta gráfica, en milisegundos por cuadro: en la portada y en la playa no se distingue de no tenerla; en la laguna, en el PC, es a lo más un 3 % del cuadro, y en el teléfono, un 1 %. Se queda entera en los dos.

## Las temporadas
Mirado en los tres mapas en Navidad a las 19:12, en las lluvias a las 16:30, el 15 de septiembre a las 9:30 y en la seca a las 11:00: las flores, los faroles, el suelo y el túnel siguen la luz y el color de cada época.

## Falta
Los pies que se deslizan al arrancar, al frenar y al girar siguen igual que en el [641](641-los-osos-con-peso.md). Es el motor de los osos, que ahora tocan también las ramas de la tele y de la tortuga: conviene hacerlo después de juntarlas. Cuánto, en el [879](879-lo-que-las-pruebas-encontraron.md).
