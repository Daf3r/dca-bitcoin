# 669b · Los tres guardianes

Lote 21, PR D1. En el cielo de este mapa crece otro mundo mientras «Tú» sube. Tres osos lo sostienen en su sitio, a la vista desde la portada, hasta que «Tú» llegue arriba. El dueño los aprobó en boceto; la ficha con cada postura está en la rama `claude/bocetos-guardianes`.

| Quién | Dónde | Cómo sostiene |
|---|---|---|
| **El de los diez aros** | De pie en una plancha de hierro, bajo la pasarela del puño | Los aros se prenden, salen en dos filas, empujan y vuelven a los brazos, cada 24 segundos |
| **El señor del metal** | En el aire, del lado de afuera, sobre un engrane | Hilos violetas de su mano al borde, con piezas de metal que le dan vueltas |
| **El del sol** | Por encima de la capucha | Luz en las dos manos. Su sombra, detrás, es más grande de lo debido |

Miden 8 m, medio más que «Tú».

## A qué hora
Todo sale del reloj.

| Cuándo | Qué pasa |
|---|---|
| De día | Los tres. En cada hora descansa uno del minuto 10 al 18, otro del 30 al 38 y otro del 50 al 58; los demás cargan más |
| De 22:00 a 4:30 | Uno solo, y cada noche otro. Los demás se van volando por detrás de la montaña |
| Al entrar una compra | Cinco segundos: empujan los tres a la vez y le hacen una venia a «Tú» |
| Al cruzar una meta | Quince segundos, y se repite mientras dure la fiesta: alzan los brazos y una vuelta de oro recorre el borde. De noche vienen los tres |
| Jueves y Viernes Santo | Quietos, con las manos juntas y sin luces |

Con «esenciales» no hay luces ni hilos. Con el movimiento reducido del sistema, aparecen ya en su puesto.

## Dónde está cada cosa
Todo en `valle3d/fuente/remiendo/`:
- **`los-guardianes.js`** es su archivo aparte: 18 KB comprimidos. Se pide siempre, con el valle ya pintado, y ellos llegan volando. Los diez siguen en el suyo y se bajan solo cuando tocan: de noche son 18 KB en vez de 73.
- **`guardianes.js`**: puestos, posturas, horas y gestos. `guardianes-gente.js`, los trajes; `guardianes-motor.js`, las piezas sueltas.
- **`costuras.js`**: las telas y los adornos que comparten con los diez. Va en los dos archivos, y repetirlo cuesta unos 4 KB.
- `guiones-mundo.js: VIGILAN` dice qué archivo es. En los demás mapas está vacío.

## Lo que se arregló al ponerlos
- **El letrero de «Tú»** le tapaba la cara a uno en tres tramos del camino, en el teléfono. Ahora los esquiva como a los osos de la cumbre, tiene un sitio más (encima de la cabeza) y, si ninguno queda libre, escoge el que menos tapa (`rotulos-3d.js: ladoTu`). Vale para todos los mapas.
- **La cifra de 1M** va a la derecha de su bandera con el teléfono acostado: encima quedaba uno de ellos.
- **Al irse o al llegar, uno podía dar un giro de golpe**, según la fase en que lo pillara la hora. El rumbo sale ahora de la curva por donde vuela.
- **Si la fiesta de una meta acababa a medio gesto**, se cortaba. Ahora lo terminan.
- **En el cruce de las 11:30**, en el teléfono el del escudo pisaba detrás del botón de «Anotar». Ahora está al otro lado del paso, detrás de los oseznos: se ve entero y no les tapa la cara.
- **Por detrás de la montaña**, en la maqueta, los rayos y los hilos salían hacia atrás o le cruzaban el cuerpo a otro, porque el otro mundo queda pintado en el cielo del frente. Al dar la vuelta se apagan poco a poco, y los aros vuelven a los brazos (`guardianes.js: frente`).

## Que no estorben
- «Tú» les pasa a 10 metros o más. El globo, las cabinas y los tres que trabajan fuera de la plaza quedan más lejos.
- Ningún letrero les tapa la cara en once tamaños, ni ellos a «Tú», ande por donde ande.

## Cómo se mira
```bash
node tests/los_guardianes.mjs                 # turnos, descansos y movimiento; 5 segundos
CAIDA=1 node tests/los_guardianes.mjs         # si su archivo no baja, la montaña sigue ahí
MAPA=remiendo node tests/los_rotulos.mjs      # letreros y caras, con «Tú» en varias alturas
```
Para una toma, `dia.guardia` dice en qué momento están: `{ seg, compra, meta, esta, fuera, descansa }`.

## Cuánto pesan
Son 51 mil triángulos y 7 llamadas de día; de noche, 18 mil y 3. Con ellos, la escena ya simplificada queda así (los topes son 3.6 millones y 320):

| Qué día | Triángulos | Llamadas |
|---|---|---|
| Corriente, a 1920 | 1.50 M | 203 |
| Las uvas de fin de año, con el pueblo lleno | 1.94 M | 248 |
| La fiesta de una meta, con el pueblo lleno | 1.89 M | 210 |
| Las uvas, en un teléfono de 390 | 1.18 M | 223 |

La portada sigue en 107 KB sobre el valle de siempre: ellos llegan después. Aquí no hay tarjeta gráfica, así que los cuadros por segundo están sin medir.
