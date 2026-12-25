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

## La medida, contra `main` con el lote 18
| | `main` | Con el lote 19 |
|---|---|---|
| Llamadas de dibujo, el peor momento del año (tope 320): 1920 y 390 | 298 y 296 | 298 y 296 |
| Lo mismo, en los paseos | 314 y 309 | 314 y 309 |
| Lighthouse móvil, dos medianas de la app | 82 y 84 | 83 y 86 |
| Mover a los osos, por cuadro: plaza, posada, baile | 0.08, 0.05 y 0.05 ms | 0.10, 0.07 y 0.08 ms |

A 200 cuadros por segundo hay 5 ms para cada uno, así que esas centésimas no deberían notarse. Los cuadros por segundo de verdad no se pueden medir aquí, sin tarjeta gráfica: faltan el iPhone y el monitor del dueño.

## Cómo se comprueba
- `node valle3d/caras.mjs --visita costura <escena>`: las caras con el pueblo lleno y ese vecino en la plaza. El nombre es el del paso en que llega (`costura`, `gemelos`…).
- `node valle3d/caras-calle.mjs`: lo mismo en la calle nueva.
- `PESA=1 node tests/un_dibujo.mjs`: las llamadas de dibujo, día por día y en los paseos.
