# 808 · El recuerdo de cada mundo

El dueño pidió la Historia de la tele «incrustada en cada mundo como tal». Con el sonido apagado y sin leer nada, tiene que saberse en cuál estás. La cámara y los tiempos son los del [802](802-la-camara-del-tiempo.md); lo que cambia es todo lo demás:

| | El valle | El reino | El mundo remendado |
|---|---|---|---|
| **Es** | un paseo por el sendero | un libro | una costura |
| **Se va hoy** | el sol corre hacia atrás | las huellas del camino se levantan una por una | se jala el hilo y el camino se descose |
| **La pantalla se tapa** | niebla dorada con luciérnagas | hojas de pergamino con orla de oro que pasan hacia atrás | dos colchas de retazos que una aguja cose de abajo arriba |
| **Se abre** | la niebla se deshace | la última hoja trae el otro día dentro de su marco | las puntadas se sueltan y las colchas se apartan |
| **Sube por el camino** | una luz que enciende el sendero | huellas de osito, moradas, sobre el oro | una aguja que entra y sale del suelo, y sus puntadas de hilo menta, que se quedan |
| **Se lee en** | un rótulo de tablas labradas, con tejadito y farol | un libro abierto en su atril de piedra, con dos velas; pasa unas hojas y se escribe solo | un paño que se desenrolla de una cuerda, entre dos alfileres clavados en la ladera |
| **«Tú»** | con casco y mochila | de mago, con su bastón | con boina, y una aguja por bastón |

**Y qué cambia según lo que pasó aquel día:**

| | El valle | El reino | El mundo remendado |
|---|---|---|---|
| **La primera compra** | el camino empieza a oscuras y se enciende por primera vez; el rótulo se planta en el prado, frente al pueblo | el libro se abre frente a la aldea y las primeras huellas suben desde el pie del camino | la aguja da las primeras puntadas; el paño cuelga sobre la laguna |
| **Un campamento** | se iza su bandera y del rótulo se descuelga una medalla de madera que se mece | se iza su bandera y la página se cierra con un sello de lacre rojo, con la bandera grabada | se iza su bandera y en la punta del paño se cose un parche naranja con la bandera |
| **Una etapa** | la medalla lleva un cerro | el lacre lleva un cerro | el parche lleva un cerro |

La medalla, el lacre y el parche salen un segundo después de acabar de leer, no antes: primero qué pasó, después el premio.

**Lo que se lee está plantado en el valle.** No flota ni es un cartel de la pantalla: tiene patas, sombra y suelo. `plantado.js` busca dónde cabe con el valle de aquel día: que nada lo atraviese ni se le ponga delante, que no tape a «Tú», a un vecino ni el camino, que quepa entero, que se le vean los pies y, si se puede, que no le quede una casa pegada detrás.

**A nadie lo corta el borde.** Con la pantalla tapada se mira quién hay, con lo que mide cada uno, y por dónde andarán los hermanos en los veinte segundos que siguen (`tres.js: irian`: todo sale del reloj, así que se sabe). Con eso la toma se abre, se corre a un lado o mira más arriba (`recuerdo-ruta.js: sinCortar`). Si alguien pasa pegado a la cámara, ella sube o se aleja; nunca se acerca.

La Historia del teléfono usa la misma regla (`filaSinCortar`). En una pantalla de pie cabe poco a los lados: quien camina puede cruzar el borde.

**De lejos también se entiende.** Lo que corre por el camino en los primeros segundos (la chispa, las huellas, la aguja) crece con la distancia: a los 170 metros de la portada, a su tamaño de verdad, no se veía.

**El velo del saldo se va con él.** Es la claridad que sostiene la tinta arriba a la izquierda. Se quedaba puesta durante el recuerdo y le bajaba el contraste a lo que se lee.

**Dónde está:** `valle3d/fuente/recuerdo-mundo.js` y sus dos hermanos en `reino/` y `remiendo/` (en qué se lee y qué corre por el camino), `aire-viva.js: CUBRE` (con qué se tapa), `plantado.js` (dónde se planta), `sello.js` (el dibujo del premio) y `brasa.js` (lo que brilla en el camino).

## Medido
Con `valle3d/recorte.js`, que pinta el mismo cuadro dos veces, con el recorte del [775](775-envios-visibles.md) y sin él, y compara punto por punto. En la película de «Primer campamento» (34 cuadros por mapa) y en cinco minutos de paseo a las 10:00 (31 cuadros por mapa):

| Mapa | Película: triángulos con · sin | Paseo: triángulos con · sin | Puntos que cambian | Dibujos, lo más |
|---|---|---|---|---|
| El valle | 1.51 · 1.56 M (−2.8 %) | 1.62 · 1.66 M (−2.7 %) | 0 | 228 |
| El reino | 1.45 · 1.58 M (−8.5 %) | 1.82 · 1.92 M (−5.1 %) | 0 | 221 |
| El remendado | 1.28 · 1.41 M (−8.9 %) | 1.52 · 1.58 M (−3.4 %) | 0 | 219 |

En ningún vuelo desaparece un trozo de montaña. El tope sigue en 320 dibujos por cuadro.
