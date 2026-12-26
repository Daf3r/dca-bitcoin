# 667 · Las paradas propias y los campamentos que se encienden

Lote 21, PR C. El mundo remendado deja de caminar por los lugares de otro mapa: trae seis paradas suyas, una de cada clase, dos hitos y luces en la montaña que se prenden cuando «Tú» llega.

**En imagen**: [las ocho, de día y de noche](../pulido-visual/667/paradas-dia-y-noche.webp).

## Las seis paradas y los dos hitos
| Clase | Lugar | Qué hace «Tú» |
|---|---|---|
| Descanso | **El alfiletero** | Se deja caer de espaldas y la loma de terciopelo se hunde con él. El sombrero se le va hacia atrás: se le ve la cara |
| Oficio | **El telar de los puentes** | Se pasa la lanzadera, de mano a mano, con el carpintero |
| Viaje | **La parada de los dos relojes** | Mete la mano en el bastidor y la saca con nieve |
| Animales | **La gata y su ovillo** | Se sienta en un carrete y un gatito se le sube al lado. La gata respira y no despierta |
| Cruce | **El puente de cierre** | Lo cruza jalando el tirador, y los dientes se cierran a su paso |
| Naturaleza | **El jardín de dos estaciones** | Se para en la costura: en una mano le cae un copo; en la otra, un pétalo |
| Hito | **El dedal** | Entra, sube por dentro (se le ve por dos ventanas) y saluda desde el balcón |
| Hito | **La gran puntada** | Jala el hilo dos veces y la luz cruza el lago |

- **Hay un solo «Tú»** (`detenido.js`): sale de su metro, hace lo suyo una vez y, si alguien viene a saludar, se acampa o entra una compra, vuelve andando. El puente no lleva reloj: depende de por dónde va.
- **Van en su archivo** (`orilla-remiendo.js`, 103 KB sin comprimir), que se pide después de pintar ([665](665-los-diez-llegan-despues.md)). No suman a la portada.

## Lo ya caminado no cambia de nombre
Cada mapa puede tener su lista de lugares, y cuenta **desde el día en que ese mapa es el que se ve** (`mapa.js: desde`).

- Una parada alcanzada antes de ese día conserva su lugar en todos los mapas. Desde ahí van las seis propias, después las seis del lago y otra vez desde el principio.
- `rumbo.js: enTurnos` le pone a cada parada su cuenta (`suya`) y `orilla.js: PROPIAS` dice cuál le toca. **La cuenta sale de las compras: no se guarda nada**, ni en el servidor ni en el aparato.
- Las etapas de 4 y 4.5 millones siguen siendo el arco y la escalinata. Las demás se turnan el dedal y la gran puntada.
- En el valle y en el reino no cambia nada: no tienen `desde`.
- **El día del cambio** (PR D) hay que poner en `desde` esa fecha. Si queda una anterior, alguna parada ya caminada cambiaría de nombre.

## Los campamentos se encienden
Al llegar al taller de la hebilla (100k) se prende la puerta y «Tú» jala el hilo; en la palma (1M), la esfera da dos vueltas y se ilumina; en la cumbre corre la luz por el dobladillo de la capucha. Sale solo de por dónde va «Tú» (`llegadas.js`): si el saldo baja, se apaga igual que se prendió.

La bandera del millón y la esfera se corrieron a la izquierda, porque recién llegado «Tú» las tapaba.

## Cuánto pesa
Millones de triángulos y llamadas, en un día corriente (tope: 3.6 y 320).

| Lugar | 1920 | Teléfono de pie | Teléfono acostado |
|---|---|---|---|
| El alfiletero | 3.22 · 249 | 1.92 · 180 | 2.90 · 274 |
| El telar | 3.08 · 254 | 1.80 · 178 | 2.82 · 280 |
| Los dos relojes | 2.87 · 250 | 1.93 · 185 | 2.59 · 276 |
| La gata | 2.94 · 241 | 1.90 · 184 | 2.77 · 271 |
| El puente de cierre | 2.94 · 234 | 1.94 · 189 | 2.63 · 255 |
| El jardín | 3.05 · 235 | 1.91 · 176 | 2.79 · 262 |
| El dedal | 2.70 · 200 | 1.93 · 163 | 2.61 · 242 |
| La gran puntada | 2.69 · 199 | 1.77 · 161 | 2.43 · 220 |
| La peor: Nochebuena en la escalinata | 3.46 · 276 | 2.18 · 209 | 3.23 · 302 |

## Cómo se mira
```bash
node tests/rumbo_del_libro.mjs                                  # que lo ya caminado conserve su lugar
MUNDO=remiendo node valle3d/postales.mjs lista.json salida/     # con "lugar": "gata" y "t": los segundos desde que llegó
UNO=1 node valle3d/peso-mundo.mjs remiendo                      # cada lugar, uno por uno
```
**Las fotos de estos lugares** (las del álbum y las de la hoja) aún no existen: hasta el PR D se ve la del prado (`orilla.js: conFoto`).
