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
- `node valle3d/movimiento.mjs --fino --solo cabeza orilla`: los ocho lugares de la orilla, solo las cabezas.
- `node valle3d/caras.mjs --visita costura <escena>`: las caras con el pueblo lleno y ese vecino en la plaza. El nombre es el del paso en que llega (`costura`, `gemelos`…).
- `node valle3d/caras-calle.mjs`: lo mismo en la calle nueva.
- `PESA=1 node tests/un_dibujo.mjs`: las llamadas de dibujo, día por día y en los paseos.
