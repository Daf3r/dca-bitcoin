# 649 · El cierre, con el pueblo nuevo

El lote 19 se midió sin los once vecinos del [lote 18](630-el-plano-del-pueblo.md). Aquí se juntó con ellos y se volvió a mirar todo.

| Qué se miró | Resultado |
|---|---|
| Los once, andando, de cerca y en una tira de cuadros | Pisan firme, las faldas no se deforman y lo que llevan va en la mano |
| El vecino que baja a la plaza, en los 66 cambios de escena que le tocan | No roza a nadie; lo más justo, la costurera con la maestra camino de `palmas` |
| Las caras, con el pueblo lleno: la plaza, la calle nueva y la visita | Ninguna tapada, después de corregir `amanece` |

![La bandada en la maqueta y el amanecer: antes y ahora](../pulido-visual/649/bandada-y-amanece.webp)

## Lo que se corrigió
- **Al amanecer**, desde el monitor, la osezna le tapaba a la abuela casi media cara. Ahora está medio paso más adelante y la abuela, medio paso a la izquierda.
- **La bandada que migra** (octubre y abril) volaba en la maqueta más baja que la cumbre: atravesaba la roca y salía sobre la madera como unos rayones. Ahora cruza por encima de la cumbre y solo sobre el valle: cada ave crece al entrar y se encoge al salir. En la portada vuela como siempre. (`temporada.js: mueve`)

## Los dos tirones que quedaban
| | Antes | Ahora |
|---|---|---|
| Quien sale de la laguna, lo que sube en una décima | 25 a 28 cm | 11 cm |
| Los tres de la orilla al irse de noche, el tirón de la cabeza | 11 a 19 cm | 11 a 13 cm, el brinco de siempre |

![La osezna al salir de la laguna y el chiquitín al irse por el puente: antes y ahora](../pulido-visual/649/tirones.webp)

- **La laguna.** En el agua se anda despacio, pero la cuenta acababa en la orilla: al pisar el prado, todavía cuesta arriba, pasaban de uno a cuatro metros por segundo de golpe. Ahora la cuesta también frena, y sueltan el paso al llegar a lo llano. Vale igual para quien entra. (`camina.js: pesa`)
- **La orilla.** Eran cuatro cosas juntas: dos avances que se cruzaban y hacían un pico en el camino, la prisa (casi 8 m por segundo), las tablas del puente, que empezaban y acababan en seco, y el carril. Se apartaban del sendero todo el trayecto, así que cruzaban el arroyo por el agua y dos de ellos atravesaban la carpa. Ahora se apartan solo para pasar junto a «Tú», van más despacio y vuelven al sendero: cruzan por el puente y rodean la carpa. (`gente-orilla.js: porElCarril`, `util.js: rampa`)
- **Queda como estaba**: las patitas dan hasta 37 cm de tirón al llegar corriendo y celebrar. Es el gesto, y ya era así.

## El valle se pintaba dos veces por cuadro
Salió buscando por qué `tele_3d` tardaba tanto en el CI. Ya pasaba en `main`, antes de este lote: al montar, el primer cuadro se pinta a mano con otro ya pedido, y desde ahí quedaban dos bucles. Medido en la portada, la tele y el Modo ambiental, siempre; en la película, a veces.

| | Antes | Ahora |
|---|---|---|
| Veces que se pinta cada cuadro, en la computadora y en la tele | 2 | 1 |
| Cuadros en 3 segundos, sin tarjeta gráfica y sin dibujar: portada, tele, Modo ambiental | 35, 35 y 43 | 52, 54 y 57 |
| `tele_3d` entera, en la misma máquina | 338 s | 156 s |

- **El teléfono no lo notaba**: va a treinta y la segunda vuelta se saltaba sola.
- **La calidad automática** (506) contaba doble: a 30 cuadros por segundo creía ir a 60 y no bajaba el detalle. Ahora cuenta bien, así que una computadora justa puede bajar un nivel que antes no bajaba.
- **El peso de los osos** (641) se borraba en la segunda vuelta, que iba con el reloj parado. En la portada y en la tele casi no se veía; ahora se ve como en las tiras. (`montar.js: pide`)

## Con el reloj parado, nadie se mueve
Los osos guardan de un cuadro a otro lo que llevaban (el giro, el paso, un gesto a medias). La regla, en `peso.js`, `gestos.js` y `vida.js: voltea`: el mismo instante otra vez se queda como iba; a otra hora de un salto, no queda nada de lo de antes.
- **El modo foto** daba un respingo a quien iba andando, hasta 29 cm: venía de este lote. Y en `main` ya había otros, como el de la osezna en la boda, de 30 cm. Ahora, ninguno.
- **Una hora fija** (una foto del valle, una prueba) podía salir con el cuerpo girado según los cuadros que hubieran corrido antes: la osezna, hasta 32 cm. También venía de este lote, y es lo que hacía fallar a veces `valle_ligero` en el CI, con 248 puntos.
- **Medido en las 102 escenas**, con 5, 40 y 250 cuadros antes, contando también lo que sacan a la plaza: solo cambia una pieza de `obra`, igual que en `main`, y únicamente si el reloj va hacia atrás.

## La medida, contra `main` con el lote 18
| | `main` | Con el lote 19 |
|---|---|---|
| Llamadas de dibujo, el peor momento del año (tope 320): 1920 y 390 | 298 y 296 | 298 y 296 |
| Lo mismo, en los paseos | 314 y 309 | 314 y 309 |
| Lighthouse móvil, dos medianas de la app | 82 y 84 | 83 y 86 |
| Mover a los osos, por cuadro: plaza, posada, baile | 0.08, 0.05 y 0.05 ms | 0.10, 0.07 y 0.08 ms |

A 200 cuadros por segundo hay 5 ms para cada uno, así que esas centésimas no deberían notarse. Los cuadros por segundo de verdad no se pueden medir aquí, sin tarjeta gráfica: faltan el iPhone y el monitor del dueño.

## Cómo se comprueba
- `node tests/como_se_mueven.mjs`: lo que se sube al salir de la laguna (hasta 15 cm por décima) y el tirón de la cabeza en la orilla (hasta 14 cm). Con el movimiento de antes, las dos fallan.
- La misma prueba mira que una hora fija dé la misma pose venga de donde venga, y que con el reloj parado nadie se mueva. Lo ve en cuatro escenas. Con lo de antes falla.
- `node tests/tele_3d.mjs`: cada cuadro se pinta una sola vez. Con lo de antes, dos.
- `node valle3d/movimiento.mjs --fino --solo cabeza orilla`: los ocho lugares de la orilla, solo las cabezas.
- `node valle3d/caras.mjs --visita costura <escena>`: las caras con el pueblo lleno y ese vecino en la plaza. El nombre es el del paso en que llega (`costura`, `gemelos`…).
- `node valle3d/caras-calle.mjs`: lo mismo en la calle nueva.
- `PESA=1 node tests/un_dibujo.mjs`: las llamadas de dibujo, día por día y en los paseos.
