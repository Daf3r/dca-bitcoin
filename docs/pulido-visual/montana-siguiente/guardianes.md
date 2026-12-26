# Los tres guardianes del mundo remendado

Ficha para ponerlos en la app (26 dic 2026). Segunda vuelta terminada: modelos, movimiento, horas y gestos. El dueño aprobó los tres en la primera.

En el cielo del mundo remendado crece otro mundo mientras «Tú» sube. Tres guardianes lo sostienen en su sitio hasta que «Tú» llegue arriba. No es una amenaza: es un trabajo que se hace entre los tres. Se les nombra siempre por su oficio, sin nombres oficiales, emblemas ni marcas.

## Cómo se ponen

```bash
node docs/pulido-visual/montana-siguiente/guardianes/pon.mjs .   # copia 3 módulos y cambia 10 archivos; si algo no está como espera, no toca nada
node valle3d/compilar.mjs --app
```

Se probó el 26 dic sobre el `main` de ese día (87fd9228), que ya trae el lote 21. Entra sin conflictos.

| Archivo nuevo en `valle3d/fuente/remiendo/` | Qué es |
|---|---|
| `guardianes-gente.js` | los tres trajes |
| `guardianes-motor.js` | las piezas sueltas (aros, metales, plancha) y los pies plantados |
| `guardianes.js` | la escena: puestos, posturas, fuerza, horas y gestos |

Lo que cambia en los demás, con su porqué dentro de `pon.mjs`:
- `oficios-diez.js`: arma a los guardianes, los mueve en cada cuadro y ofrece `compra(t)`. **`losEspera` pasa a ser siempre cierto**: el archivo aparte de los diez se pide todos los días, no solo cuando a uno le toca.
- `montar.js`: les pasa el ojo y la forma de la pantalla, y les avisa cuando «Tú» sube por una compra.
- `osos.js`: un oso puede traer piezas con hueso propio (`piezas`), quien lo mueva (`mueve`) y su holgura. Los demás osos quedan igual.
- `detalle.js`: usa la holgura del oso, si trae una.
- `otro-mundo.js` y `capa.js`: el borde del otro mundo cede donde empujan, la onda de la compra, la vuelta de oro de la meta y la sombra del que lleva el sol.

## Quiénes son

| Quién | Qué lleva | Cómo sostiene |
|---|---|---|
| **El de los diez aros** | chaqueta roja de escamas con vivo negro, pantalón oscuro, pelo corto a los lados y flequillo hacia un lado | de pie en una plancha de hierro, rodillas abiertas y una palma adelante; los diez aros se prenden, salen en dos filas, empujan y vuelven a los brazos |
| **El señor del metal** | casco carmesí de borde morado con la cara a la vista, capa morada larga | sobre un engrane acostado, a un metro; una mano abierta con esfuerzo, hilos violetas hasta el borde y piezas de metal que le dan vueltas despacio |
| **El del sol** | traje dorado, capa azul, cinto ancho, melena al hombro peinada hacia atrás | el más alto; luz en las dos manos. Su sombra, en la capucha del rey, es más grande y oscura de lo debido; de noche tiene dos ojitos |

Miden 8 m. Ninguno lleva sombrero encima de otro: el casco del metal es su único sombrero.

## Dónde van (`guardianes.js: PUESTOS` y `TOCA`)

| Quién | Monitor | Teléfono |
|---|---|---|
| Los diez aros | 61.8, 29.4, 8.4 | 62.2, 31.7, 8.4 |
| El metal | 75.8, 25.6, 2 | 77, 23, 2 |
| El sol | 43.6, 59.6, -8 | 43.6, 65.6, -8 |

- La fila de los aros va a un punto fijo del otro mundo (`TOCA`), contado en radios desde su centro. Así sube entre la pasarela y los hilos violetas, sin cruzarse con ninguno, crezca lo que crezca el otro mundo.
- No se cruzan con nadie: la ruta del globo pasa a más de 50 metros y las cabinas a unos 20. El hechicero (20 a 22) y el que trepa (7 a 9) se miraron en su turno.
- En el monitor, el del sol se corre diez metros mientras «Tú» cruza el puente, y vuelve. En el teléfono no hace falta.

## A qué hora hacen qué

Todo sale del reloj; no se guarda nada.

| Cuándo | Qué pasa |
|---|---|
| De día | los tres. La vuelta de los aros dura 24 segundos: se prenden, salen, empujan diez segundos y vuelven |
| Minutos 10 a 18 de cada hora | descansa el de los aros, y los otros dos cargan más |
| Minutos 30 a 38 | descansa el del metal |
| Minutos 50 a 58 | descansa el del sol. El que descansa baja las manos y a ratos mira cómo sube «Tú» |
| De 22:00 a 4:30 | queda uno de guardia: aros, metal y sol, una noche cada uno (`deGuardia`). Los otros dos se van volando por detrás de la montaña y vuelven a las 4:30 |
| Al entrar una compra | 5.4 segundos: recogen las manos, empujan los tres a la vez, una onda cruza el otro mundo y le hacen una venia a «Tú». El que descansa también ayuda |
| Al cruzar una meta | 15 segundos, y se repite mientras dure la fiesta: alzan los brazos, los aros se cierran en un círculo, el metal hace corona, una vuelta de oro recorre el borde y saludan. De noche vienen los tres |
| Jueves y Viernes Santo | quietos, con las manos juntas y la cabeza baja, sin luces |

Con «esenciales» no hay luces ni hilos y todo lo demás sigue. Con «ninguno», una postura fija: la de sostener.

## Qué no hay que romper

- **Los aros son diez**, siempre: nacen de los brazos y vuelven a los brazos.
- **De noche se ve uno solo**, y de 22:00 a 4:30 nadie más vuelve, salvo en la fiesta de una meta.
- **Jueves y Viernes Santo**: nada de luces, ni compra ni meta que los mueva.
- **La vuelta de los metales es de 40 segundos**: así a medianoche no brincan.
- **La capucha del rey es la única pared** donde cae la sombra del que lleva el sol. Si se mueve el rey o cambia la capucha, se mira otra vez.
- **El hueso de una pieza suelta** (`osos.js: molde`) depende de cuántos tenga el oso. Los trajes de «Tú» por mapa usan lo mismo: su `pon.mjs` va después de este y lo ajusta.
- Si se mueve la pasarela, el globo o las cabinas, hay que volver a mirar los puestos (`PUESTOS` y `TOCA`).

## Medido

- **Peso** de los tres con sus efectos, ya simplificados como en la app: 49,125 triángulos y 7 llamadas a 1920, de día y de noche; 40,328 y 7 en el teléfono. Topes: 60 mil y 9. La escena entera queda en 1.58 millones a 1920.
- **Bajada** (comprimido): 14 KB más en el archivo aparte (de 59 a 73) y 1.6 KB en el del mapa. El valle de siempre sube 0.1 KB.
- **Movimiento**, con la vara de `valle3d/movimiento.mjs --fino`, treinta veces por segundo:

| Momento | Salto mayor (tope 0.1 m) | Muñeca (tope 34°) | Brazo (tope 1.31) |
|---|---|---|---|
| Una hora de día, con las vueltas y los tres descansos | 0.061 | 7.9° | 1.30 |
| Una compra, con los tres en su puesto | 0.076 | 2.1° | 1.29 |
| Una compra mientras descansa el de los aros | 0.096 | 9.4° | 1.30 |
| Una compra mientras descansa el del metal | 0.070 | 4.6° | 1.30 |
| Una compra mientras descansa el del sol | 0.075 | 3.8° | 1.30 |
| La fiesta de una meta, un minuto | 0.058 | 2.8° | 1.20 |
| 22:00, se van dos | 0.059 | 2.8° | 1.20 |
| 4:30, vuelven | 0.058 | 2.9° | 1.20 |
| Jueves Santo | 0.001 | 3.7° | 1.00 |

## Cómo se mira

```bash
node docs/pulido-visual/montana-siguiente/guardianes/mira.mjs <carpeta ya puesta> tomas.json <salida>
```

Cada toma es una foto, una tira de cuadros (`n`, `cada`), una medida de movimiento (`mide`) o el peso (`pesa`). Los campos están al principio del archivo. Un tamaño de pantalla por proceso: con dos, el segundo se queda en segundo plano y tarda el triple.

Las imágenes están en `pagina/img/m-g-*.webp`.

## Sin comprobar

- Una tarjeta gráfica de verdad, un iPhone y la tele.
- Las pruebas de la app (`verificar_todo.mjs`) con ellos puestos: son del lote que los meta.
