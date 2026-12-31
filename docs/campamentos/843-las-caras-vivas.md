# 843 · Las caras vivas

Lote 31, grupo «que esté viva». Láminas 15, 16 y 17 en `docs/pulido-visual/mapa-tortuga/mas-pro/`. Los ojos y la forma de la cara no se tocaron: se mueven los párpados, la mirada, la quijada y el cuello.

## Marea, la montaña (`tortuga/cara-viva.js`)
Todo sale del segundo del día, menos dos cosas que son de cada aparato: seguir a «Tú» y contestar al dedo.

| Cuándo | Qué hace |
|---|---|
| Siempre | Respira con toda la cabeza (cada 7.5 s) y cambia la mirada cada nueve segundos; casi siempre vuelve al pueblo |
| Mientras «Tú» camina, y 3.5 s después | Lo sigue con los ojos |
| Cuando Fluffy saluda | La busca con los ojos, vuelve un poco la cabeza y le sonríe |
| 15:00 a 17:30, si no llueve | Entrecierra los ojos: el sol le da de frente |
| 5:02, y de 17:52 a 19:28 cada ocho minutos | Bosteza: siete segundos |
| 19:40 a 21:50, con luna llena y sin lluvia | Levanta la cabeza |
| Al tocarla | Sonríe con los ojos cerrados y dice que sí |

Los bostezos van en minuto par y el saludo de la aleta en impar, así que nunca coinciden. `BOSTEZO` y `LUNA_LLENA` son también para los avisos de la tele.

## La boca (`tortuga/boca.js`)
Sirve para las dos. **No hay ni un triángulo nuevo**: la piel se estira entre un labio y el otro y ahí el sombreador pinta el paladar, la lengua y la garganta. `raya` es la misma cuenta que dibuja la sonrisa: si la cambias, cambia en los dos sitios a la vez.

## Fluffy
Ladea la cabeza antes de saludar, se ríe al saludar, sacude el agua cuando sale y busca a su mamá con los ojos. En la playa mira a las tortuguitas. Los tiempos, en `cria-dia.js` (`ladea`, `busca`, `sacude`, `playa`).

## Bruma, la del horizonte (`tortuga/bruma.js`)
Cuando Marea termina de saludar, vuelve la cabeza, levanta la aleta, la baja dos veces y sigue su camino. Ahora tiene cara, y su caparazón lo pinta el sombreador placa por placa: de cerca ya no se ve borroso.

## Al tocarlas (`cria-llega.js: toca`)
Las tres contestan y sale su nombre: Marea, Fluffy y Bruma.

## El suelo, junto a la casa caracola (`mundo.js: SUELO.senda`)
- **Los parches de bordes rectos** bajo la aleta los hacía la pendiente, que es una por triángulo. El color usa ahora la pendiente suave (`suave`) con el ruido del suelo; la dura queda solo para lo que de verdad es pared.
- **El muro de detrás** lleva la roca rosada en capas.

## La luna
Se miró llena a las 19:12, 19:36, 20:00, 20:18, 20:48, 21:42, 3:24 y 4:24: siempre queda detrás de la isla del fondo, del arrecife, de las nubes y de Bruma. Va pintada en el cielo.

## Queda anotado
- **El humo del tren**, de cerca y desde la izquierda, parece una cuerda trenzada. No se arregla aquí: el lote 30 cambia el de los tres trenes y este lo toma de ahí.
- Para una foto, la hora de los gestos cortos (el saludo, el parpadeo, Bruma) sale de `foto.t`, no de `doce`.

## Lo que encontraron las pruebas del mapa
- **Un abanico rojo cruzaba el sendero** cerca de la cumbre, a la altura de la cara de «Tú». Ahora crece de la pared. Y la esponja amarilla de al lado le tapaba un poco la cara desde el teléfono: es más baja (`arrecife.js: sube`).
- **El zacate** ya no sale por dentro del muro de una poza ni del tronco de la playa (`flora-suya.js: estorbaAlZacate`).
- `tests/la_subida.mjs` cuenta aparte lo que no es de la fiesta y arma el caparazón antes de medir las luces de la meta.
