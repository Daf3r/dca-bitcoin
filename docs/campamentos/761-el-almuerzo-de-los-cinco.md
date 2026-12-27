# 761 · El almuerzo de los cinco

Lote 28. El dueño, el 27 dic 2026: «ahorita los hermanos estan comiendo y no lo veo participando», sobre Puppy.

![El almuerzo, en el valle](../pulido-visual/lote-28/almuerzo-valle.webp)

De 12:20 a 13:24, todos los días que los tres bajan a comer. En el reino y en el remendado es igual, con el uniforme y la pupusa de cada mapa: [reino](../pulido-visual/lote-28/almuerzo-reino.webp) y [remendado](../pulido-visual/lote-28/almuerzo-remiendo.webp).

## Qué pasa
1. Los tres se sientan en su banca, como antes. El más chico llega detrás de ellos y se sube a su banquito, en la cabecera de la derecha.
2. A los quince segundos sale Puppy de atrás de las casas con la bandeja y pasa por delante de la mesa. En cada parada tira una pupusa con la patita de adentro: da una vuelta en el aire y cae en el plato. Cada quien lo mira cuando le toca.
3. Se sube a su banquito, en la otra cabecera. La bandeja es su plato, y come con ellos.
4. Cada seis o siete minutos se baja, va por más y vuelve a servir.
5. Al acabar se van juntos: los hermanos a la siesta y Puppy por donde vino.

El más chico no come hasta que le sirven. Mientras, mira a Puppy.

## La mesa para cinco
- La mesa mide 7.8 m en vez de 6.4, con dos banquitos redondos en las cabeceras (`tres-lugares.js: MESA.bancos`). Nadie queda de espaldas a la cámara.
- **Puppy va a la izquierda**: del otro lado, su gorro le tapaba la cara a la panadera.
- La panadera y el cartero se corrieron, solo a esa hora: dónde y por qué, en el [763](763-las-caras-de-los-cinco.md).

## Dónde está cada cosa
| Archivo (`valle3d/fuente/`) | Qué tiene |
|---|---|
| `peluche-almuerzo.js` | Los tiempos, las paradas, el tiro de cada pupusa y todo lo que hace Puppy |
| `peque-dia.js` | Lo que hace el más chico, a esta hora y el resto del día |
| `compania.js` | Dibuja a los dos y las pupusas, y hace que los tres miren cuando les sirven |
| `montar.js: conCena` | Pide el archivo y crea cada visita cuando le toca |

Todo sale del reloj: a la misma hora, todos los aparatos ven lo mismo.

## Lo que se midió
- `node valle3d/movimiento.mjs --fino almuerzo`: parejo de principio a fin en los tres mapas. Lo corre `tests/el_puppy_chef.mjs`.
- `node tests/los_tres_hermanos.mjs`, en los tres mapas: nadie se mete en nadie al llegar ni al irse.
- El archivo de Puppy pasó de 19 a 28 KB comprimido (de 42 a 63 sin comprimir), con el cuerpo del más chico dentro. Lo común de cada mapa quedó en 162.3 KB en el reino (tope, 168) y 114.8 en el remendado (tope, 120).
