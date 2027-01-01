# 901 · Las islas del cielo entran a la app

Lote 34. El mapa viene del [900](900-islas-del-cielo.md); aquí se une con lo último de `main` y se vuelve el quinto que se puede escoger en «Tu cuenta» → Apariencia. El valle de siempre sigue siendo el primero.

## Qué se registró
| Qué | Dónde |
|---|---|
| Su nombre y el día en que empiezan sus paradas | `app/static/mapa.js: MAPAS` (`desde` se pone en el día en que entra a `main`) |
| Lo que baja después de pintar | `valle3d/mundos.mjs: APARTE.islas`: las fiestas, las obras, la orilla, la guardia y los diez, además de lo de todos |
| Lo que comparte nombre con lo del valle y es suyo | `REPITE.islas`: `los-diez`, `los-juegos`, `cueva` y `vuelo-plano` |
| **No hay `islas.bin`.** Su montaña se arma con números, sin moldes cocidos: no se escribe ni se pide | `efectos.js`, `mallas: ''` |

## Lo que la app dice y hace ahí
- **Ocho paradas propias** en la orilla, cada una con su nombre y su recuerdo para la mochila: `orilla.js: PROPIAS.islas`, `valle3d/orilla-islas.json`. Los recuerdos cuelgan donde en el valle, así que `mochila.js` no cambia; su hoja sale de `MUNDO=islas node equipo.mjs`.
- **Tres momentos del puerto** en «Hoy en el valle»: la regla de mareas (de clases, de 10 a 11), el pan de turno (de 12 a 13:30) y el cuento de la bruma (sábados y domingos a las 13:30). `dia-3d.js`, `rockola.js`.
- **El color del techo** que escoge cada quien se llama Coral, Madera o Turquesa, y se ve en su casa: `casa.js: TEJADO`, `islas/casas.js: ELEGIDO`.
- **La playa, el mar y las velas**: su texto en `playa-3d.js` y sus sonidos en `sonidos-del-mar.js: ISLAS`. En la orilla suenan las olas y las gaviotas; en el puerto, las velas. Las hojas y los grillos se quedan como en el valle.
- La bajada desde la cumbre, el globo y el teleférico van por caminos medidos aquí: `islas/bajada-plano.js`, `islas/vuelo-plano.js`.
- El sendero encendido del mapa de metas sale de su propia foto: `arte-ruta.js: SENDEROS.islas`.

## Qué pesa
| | Medido | Tope |
|---|---|---|
| Lo que baja de más sobre el valle, al abrir | 60.6 KB | 120 KB |
| Con la tripulación, las fiestas y las obras | 117.9 KB | 120 KB |

Las llamadas y los triángulos están en el [904](904-las-islas-en-la-tele.md). Ningún tope subió.
