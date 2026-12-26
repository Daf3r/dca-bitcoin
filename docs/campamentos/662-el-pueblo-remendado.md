# 662 · El pueblo del mundo remendado

Lote 21, PR B, paso 7. Un barrio de cada mundo alrededor de la plaza de siempre. Nadie se muda y no falta ningún lugar: cambian las paredes, no el plano. Solo se ve con `/?mundo=remiendo`.

![La plaza y la escuela, de día y de noche](../pulido-visual/662/pueblo.webp)

## Las casas (`remiendo/casas.js`, y quién lleva cuál, en `remiendo/aldea.js`)
| Mundo | Cómo es |
|---|---|
| La ciudad | Una torre que se va metiendo, con aletas y aguja. La otra es el taller, con su cúpula de vidrio |
| La selva | Una casita redonda subida en su árbol, con techo de hoja y escalera de cuerda |
| El desierto | Cuerpos de adobe uno encima de otro. En la panadería, la cúpula es el horno |
| La nieve | Techo hasta el suelo, con su colchón de nieve y sus carámbanos |
| El puerto | Paredes de tablas, ventanas de barco y una vela tendida por techo |
| Las piedras | Las de sillares y pizarra que ya eran de dos mapas (`pizarra.js`, 660) |

Todas caben en la misma planta, con la puerta, el alero y el vecino donde estaban: el gato, las luces de Navidad y la gente no se enteran. Van cosidas de techo a techo con cuerda.

- **Se acabó el rojo de los techos.** La iglesia y las casas de teja van en verde con la orilla dorada, y la escuela, en morado (`tintes.js`).
- **El piso de la plaza** son siete retazos cosidos con luz, y cada uno se reconoce de día por su material: adoquín, baldosa de barro, piedra con musgo, tablas, basalto con brasa en la junta, nieve pisada y mármol a cuadros (`suelo-plaza.js`).
- **El túnel del tren** es un aro de luz: entra en un mundo y sale en otro (`tunel.js`).
- **La ciudad de la falda** no se mete en la calle ni en la vuelta del globo: bajo su canasta, ninguna torre pasa de 13.4 m.

- **Lo que se escoge en «Tu casa» se ve también aquí**: los tres tejados (azul el de siempre, café y pino) y las cuatro paredes salen distintos. Se miró en foto; la prueba para todos los mapas la trae el lote 20.

## La cámara de la plaza
Es nueva (`mundo.js: VISTAS`), y se corrió 2.7 m a la izquierda: en la misa, la maestra le tapaba más de media cara al osezno durante toda la escena. Con esa, `plaza_sin_taparse` pasa a toda hora y en diciembre.

## Los letreros
- **La máscara del rey cuenta como una cara**: ningún letrero se le pone encima. Para eso, el de «Tú» tiene un quinto sitio, abajo y aparte, que en los demás mapas solo se usaría si los otros cuatro taparan algo (`rotulos-3d.js: sitioTu`).
- En un teléfono de menos de 380 px, el segundo campamento lleva su cifra a la derecha de la bandera, y así no la pisa «Tú».

## Cómo se comprueba
- `MAPA=remiendo node tests/plaza_sin_taparse.mjs` (los 43 momentos de la plaza, con los ratos de los diez a su hora) y `MAPA=remiendo node tests/los_rotulos.mjs` (once tamaños, dos saldos). Van aparte en `expediciones.mjs`, porque los tres mapas juntos pasan de tres minutos.
