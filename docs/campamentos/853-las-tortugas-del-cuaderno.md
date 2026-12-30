# 853 · Las tortugas, en el cuaderno de campo

Lote 31. En la montaña tortuga, el cuaderno de campo trae una hoja más: **Las tortugas**, con las siete que tienen nombre. Solo sale en este mapa.

- **Se conocen tocándolas en el valle.** La primera vez, el letrero dice su nombre y que queda en el cuaderno; ahí aparecen su foto, quién es y desde qué día se la conoce. Mientras no, hay una seña para dar con ella («Es verde oliva y casi redonda»).
- **Qué pasa hoy**, en una frase: quién sube a la playa de adelante y a qué hora, si hay una ahí en ese momento, si es noche de arribada, si nacen tortuguitas o si está la carpa del circo.
- **Se guarda solo en ese dispositivo** (`libro.tortugas`), como el gato y la pesca. No toca los datos del libro ni el servidor.
- **«Buscarlas en el valle»** abre el recorrido en la laguna, al lado de la playa donde anidan.

## Dónde está
| Qué | Archivo |
|---|---|
| Los nombres, las señas, las fechas y las horas | `app/static/tortugas.js`. De ahí los lee también el valle en 3D (`tortuga/nombres.js`, `noches.js` y `anidan-dia.js`): están escritos una sola vez |
| La hoja | `app/static/cuaderno-tortugas.js`, que se pide al abrir el cuaderno |
| El toque | `app/static/paisaje-3d.js: conocela` |
| Sus fotos | `valle3d/fauna-tortuga.json`, `foto-tortuga-…` |

La prueba es `tests/tortugas_del_cuaderno.mjs`: recorre un año entero y comprueba que la que se anuncia sube de verdad a esa hora.
