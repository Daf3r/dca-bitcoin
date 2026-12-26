# Campamentos 438 a 440 · El valle en 3D (23 dic 2026)

El dueño probó el valle en 3D y pidió llevarlo a la app con todos sus componentes. Esto cuenta cómo está puesto. Cómo se construye está en [valle3d/LEEME.md](../../valle3d/LEEME.md); qué pasa cada día y a qué hora, en [los guiones](../valle-3d-guiones.md).

## Decidido (no se vuelve a preguntar)

- **El 3D es una elección de cada aparato**, apagada al empezar: «Tu cuenta» → Apariencia → «Valle en 3D» (`libro.tresd`). `/?valle=3d` lo prueba en una visita.
- **La escena SVG se queda de respaldo**: sin tarjeta gráfica, con «Esenciales» o «Ninguno», con ahorro de datos y en la tele se ve la de siempre.
- **Todos los osos son blancos.** El de la izquierda lleva solo su camisita: sin copete y sin nada abajo. El chiquitín va sin ropa (en Navidad, una bufanda).
- **La ropa y los objetos van con lo que pasa**: nada que parezca pegado encima. Cada traje se mira por delante, de lado y por detrás.
- **El precio nunca afea el valle** ni cambia textos ni cielo: si sube se juntan a celebrar; si baja, siguen con lo suyo, acompañados.
- Los guiones se hacen despacio y completos. De 22:00 a 4:30 la plaza descansa. Semana Santa, sin cruces ni procesión.

## Cómo se junta con la app

| Archivo | Qué hace |
|---|---|
| `valle-3d.js` | **Generado** desde `valle3d/fuente/` con `node compilar.mjs --app`. No se edita a mano; el CI comprueba que corresponde |
| `tresd.js` | La elección del aparato y quién pide el módulo |
| `paisaje-3d.js` | Lo monta sobre la portada cuando ya está lista. Avisa con `libro:tresd-listo`; si falla, queda el dibujo |
| `dia-3d.js` | Lo que el valle necesita saber del día (hora, tiempo, fiesta, flor, ánimo, traje) y lo que se cuenta de él. Lo usan la portada, el recorrido y el Modo ambiental |
| `fechas-3d.js` | Las fechas que solo tienen escena en 3D. El dibujo no las cuenta |
| `recorrido.js` | «Recorrer el valle» a pantalla completa: siete lugares y un cartel con lo que pasa |
| `ambiente-3d.js` | El Modo ambiental: la cámara pasea sola y no hay cifras |

**Quién manda en la plaza** (`montar.js: momentoDe`): la meta cruzada, después el turno del calendario, después el ánimo del precio y, si no hay nada, la vida diaria.

## Reglas al tocarlo

- La montaña, el sendero, el río y la laguna salen de `geometria.js`, que son los del dibujo. **No se retocan.**
- **Nadie le tapa la cara a otro.** `valle_3d.mjs` arma cada momento del año; al mover a alguien se mira desde la portada.
- Los osos nunca comparten sitio: los de la fuente se reparten en su turno.
- Todo sale del reloj (`vida.js`, `momentos.js`): no hay estado guardado, así que dos aparatos ven lo mismo a la misma hora.
- Un guion nuevo va en `guiones.js`, con su ficha en [valle-3d-guiones.md](../valle-3d-guiones.md); si su fecha no existe en `cielo.js`, también en `fechas-3d.js`.
- Tope: 320 llamadas de pintado por cuadro (`tests/valle_3d.mjs`).
- El plano cercano de la cámara corta lo que está a menos de 3 o 4 metros: para un primer plano, más lejos y con `fov` menor.

## La barra y el farolero (439 y 440)

La barra de abajo tiene el farol encendido sobre la pestaña elegida y un osito con farol que se asoma y acompaña al cambiar (`farolero`). Las manos de todos los osos se rehicieron: hombro, codo y muñeca, con la palma mirando a lo que agarra (`gestos.js`).

## Pruebas

`tests/valle_3d.mjs` arma cada momento, los 84 turnos y las caminatas, y mide las llamadas. No pinta ni un píxel: solo cuenta (pintando tardaba más de 15 minutos). En el CI va por partes: `PARTE=vecinos`, `caminos`, `andan`, `orilla` y `app`. `tests/valle_ambiental.mjs`, el Modo ambiental. Con la tarjeta gráfica simulada de las pruebas la escena va a pocos cuadros por segundo: **la fluidez real solo se ve en el monitor y en el teléfono del dueño.**

**La película del ascenso salía en blanco con el 3D encendido** (23 dic): la regla que esconde el dibujo de la escena decía `.montana`, y la montaña de la película lleva esa misma clase. Ahora dice `#montana`. Lo vigila `tests/pelicula_visible.mjs`.

## Falta

- Mirarlo en un iPhone y en un Android reales: calor, batería y arranque.
- El trencito y el cambio de turno con la página abierta durante horas.
