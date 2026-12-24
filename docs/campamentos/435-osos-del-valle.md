# Campamento 435 · Los osos del valle, con dibujo nuevo y con motor (22 dic 2026)

Los vecinos del pueblo, los que caminan y los que están en su sitio, pasan al dibujo del boceto «Osos del valle» ([docs/pulido-visual/osos-del-valle](../pulido-visual/osos-del-valle/LEEME.md)). Los pinta PixiJS, el mismo motor de la sierra.

## Decidido (no se vuelve a preguntar)

- **Motor solo para el valle.** El dueño lo midió en su PC (Brave, 1697 × 781 a 1.5×, 36 osos): 236 cuadros por segundo con motor y 49 sin él. El resto de la app sigue sin motor.
- **También los vecinos del fondo**, no solo los de la calle.
- Los osos de la cumbre, «Tú» y la familia que baja a jugar pasaron al dibujo nuevo después, en el [436](436-los-cuatro-de-la-montana.md).
- **Sin motor siguen los osos de siempre**: `?motor=svg`, sin aceleración, «Esenciales», «Ninguno», la tele, la película y el ahorro de datos.

## Cómo funciona

`arte-vecinos.js` y `calle-viva.js` siguen decidiendo quién está, dónde, con qué ropa y qué hace. Lo nuevo solo les da cuerpo.

| Archivo | Qué hace |
|---|---|
| `arte-oso.js` | El oso: SVG como texto, con clases en cada articulación (`bz`, `co`, `pi`, `cab`, `ojo`…) y su eje en `data-p`. Tres vistas y nueve vecinos |
| `arte-gorros.js` | Los sombreros, tocados y peinados, en sus tres vistas |
| `vestuario-oso.js` | Los papeles de quien camina (pan, correo, farol, flores…), la lluvia y la Navidad. `repartir` no repite oso |
| `vestuario-vecinos.js` | Los 121 tipos de vecino quieto: `elenco` mira lo que lleva cada uno (`arte-vecinos.js: despiece`) y le pone el oso que toca. Lo que carga y no tiene dibujo propio conserva su forma de siempre |
| `muneco.js` | Convierte ese SVG en una lámina de piezas, una sola vez (unos 7 ms por oso). La CSP no deja usar un SVG como imagen, así que lo recorre y lo pinta con Canvas 2D |
| `postura-oso.js` | Los gestos de quien camina: grados de cada articulación, sin estado |
| `vida-quieta.js` | Lo que se mueve en cada vecino quieto. Lo decide el director (`data-mueve`, `data-ambiente`); los demás respiran y parpadean, y cada 11 segundos saluda uno |
| `osos-calle.js` | El escenario: un lienzo con todos, de atrás a delante, con la pila de la fuente en medio |

- **Se cargan al final.** `osos-calle.js` se pide cuando la calle ya se ve; nada de esto está en la apertura.
- **El relevo.** Los quietos se preparan de uno en uno, uno por cuadro. Cuando están todos entran fundiéndose y entonces `montana.js` los quita del SVG (`calle.enLienzo`). Un turno nuevo hace lo mismo sin volver al dibujo de antes: quien no cambia de sitio no parpadea.
- **La vuelta.** Con la fiesta del hito, la cubierta de privacidad, menos efectos o si se pierde el contexto, los vecinos regresan al SVG.
- **Los animales** (gallo, zanates, garrobo, tecolote y perro) se quedan en el SVG: ahí se tocan.
- **Tres lienzos en la calle**: el de siempre (fondo), los osos y uno delante para el agua y lo que se pasan de mano en mano. En los juegos y talleres los quietos van detrás.
- **Tope**: el lienzo de los osos no pasa de 1.6 millones de píxeles. Respirar va a la mitad de cuadros que caminar.
- Al salir se guarda 4 segundos por si la calle vuelve (al girar o al cambiar el saldo); después suelta la memoria.

## Detalles

- El brillo del farol, la estrella y la cámara sale de la mano de cada oso (`muneco.js: manoDeMuneco`).
- Los dos que se encuentran dejan más sitio (`calle-viva.js: dejarSitio`): los osos nuevos son más anchos.
- Al cambiar de turno ya no camina un vecino de un sitio a otro (campamento 49): con motor, entran y salen fundiéndose.
- El contorno engorda cuando el oso se ve pequeño, para que se siga leyendo de lejos.

## Los sombreros

El dueño vio «raritos» algunos sombreros. Se rehicieron todos en `app/static/arte-gorros.js`, y el boceto usa ese mismo archivo: hay un solo dibujo. Las reglas:

- El ala es un óvalo con canto en sombra y la copa es redonda; nada de tiras planas.
- Las orejas asoman siempre: sobre el ala o, con gorra, chacó y gorro de panadera, por detrás y a los lados. Un sombrero que las coloca él mismo devuelve `1` como tercer valor. El gorro de Navidad y las capuchas las tapan.
- De espaldas se dibuja la parte de atrás: sin visera, sin estrella y con el pelo o el pañuelo cayendo.
- El corcho de pesca es solo del pescador (`pesca`); los demás llevan `palma`.
- El ala o la visera nunca tapan los ojos: el sombrero se apoya en la frente, tres unidades más arriba que la primera vez.
- El cartero lleva gorra de plato, con un sobre dorado y cordón. La visera es una media luna de frente y sale hacia el hocico de lado.

## Las caras y las manos

El dueño pidió mirar con ojo crítico todo el oso, no solo el sombrero:

- Cada vecino tiene su cara: ancho de cabeza (`cab.w`), nariz (`nariz`), separación de ojos (`sep`), pestañas, cejas y boca. El pescador es canoso, con barba y bigote; la abuela, arrugas de reír; los cristales de los lentes son casi transparentes.
- La mano agarra: los dedos van por encima de lo que lleva. En algo ancho que tapa la mano (el regalo, la canasta, la cámara) se quita con `dedo: 0`.
- Los zapatos van separados y con punta redonda. El overol sigue la forma del cuerpo. El tambor lleva chaqueta.

## El color

**Todos los osos son blancos** (dicho por el dueño el 22 dic). Los cuatro pelajes de `arte-oso.js: PELOS` cambian solo en el tono de la sombra; a cada vecino se le reconoce por su ropa. De noche el filtro los lleva a un blanco azulado, no al rosa.

## Pruebas

`tests/diecinueve_osos.mjs` (en el CI): los 121 tipos con tres luces, sin `style` en línea; el director manda; la bicicleta y los encuentros no dan saltos; monitor, teléfono y sin motor; turno nuevo, «Esenciales» y cubierta de privacidad.

En `test_ui`, el salto del índice a «Movimientos» se espera hasta que llega: el desplazamiento suave tarda más de dos segundos sin tarjeta gráfica y la espera fija de 900 ms fallaba a veces.

Sin probar aquí: una tarjeta gráfica real con la app completa y Safari de iOS.

**Corrección (24 dic 2026).** Si la sierra perdía la tarjeta gráfica con los osos ya en su lienzo, ese lienzo se quedaba puesto hasta el siguiente cambio de turno. Ahora la calle lo mira en cada cuadro
(`calle-viva.js: dibujar`) y los osos vuelven a su dibujo de siempre. El bloque «campamento 72» de `test_ui` espera a los osos antes de quitar la tarjeta, así que lo comprueba siempre.
