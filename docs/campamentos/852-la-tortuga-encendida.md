# 852 · La tortuga, encendida

Lote 31, entrega 4. Lo que le faltaba al cuarto mapa para poder escogerse en «Tu cuenta» → Apariencia: su foto, sus tomas, sus textos y cómo se ve donde no hay 3D. **Sigue con `obra: true`** hasta que el dueño lo vea y diga que sí.

![La tarjeta y la tortuga sin 3D](../pulido-visual/mapa-tortuga/mas-pro/34-la-tarjeta-y-la-foto-fija.jpg)

## La tarjeta
Con cuatro mapas, las tarjetas van **dos y dos en todos los tamaños** (`styles.css: .dc-op-mapa`). El panel nunca pasa de 416 px: cuatro en un renglón quedaban apretadas y con el nombre en tres líneas.

## Las tomas propias
En `valle3d/tomas-tortuga.json`, las que con el encuadre del valle salían mal; las paradas de la orilla y los tres animales de la costa, en `orilla-tortuga.json` y `fauna-tortuga.json`.

| Dónde | Qué pasaba | Ahora |
|---|---|---|
| Las láminas de «Tu libro» | Dos no salían: aquí no hay mirador | Su propia toma, y sus frases (`libro-abierto.js: OTROS`) |
| La espera y la foto fija, de pie | Eran las del valle: la cumbre quedaba a la izquierda y la aleta, cortada | La cámara de la app, corrida a la izquierda. Es de un momento en que ningún vecino tapa a otro (`CARAS=0.03 node postales.mjs` los cuenta) |
| Las mismas, con el sol y la luna | El borde los partía | `astro` dice en qué punto quedan (`postales.mjs`); sin él, todo sale igual |
| Las visitas a la orilla | Una mata quedaba delante de los tres | Un paso más adelante |
| «Mi casa» | Los tres tejados se veían iguales | La palma toma el tono del color escogido (`tortuga/aldea.js: PALMAS`) |
| El árbol en flor, en febrero y en abril | La flor también pintaba el tronco | Solo la copa (`tortuga/nervios.js`) |
| Los lugares de antes (el tren, la casa de cristal, el nido y la cabina) | Detrás había montañas nevadas y pinos | El mar, con islotes bajos y uvas de playa (`tortuga/confines.js: fondoDeFranja` y `copaLejana`) |
| Las palmas de «Año por año» y de diciembre | No cabían, y sus luces quedaban en el aire, como las de un pino | Más lejos, y las luces enrolladas al tronco (`flora-suya.js: prende`) |
| Las láminas que se mueven | Se recortaba la bandera donde la tiene el valle: aquí, un pedazo de cielo | `vivas-tortuga.json`: se mueven la bandera de la cumbre y las pozas |
| «El pueblo» del panel (la casa, la escuela y el mercado) y la cumbre del mirador | La escuelita de la loma asomaba detrás del techo, y su palma tapaba una esquina | Se aparta de esas fotos (`borra`, que ahora también quita lo que no da sombra: unas letras) |
| La cumbre del lago | Un leño cruzaba la carpa y la rueda de piedra quedaba enterrada | Va dentro de la poza, rodeada de agua |
| La plaza de la feria, la amistad, la película, el búho y los animales del prado | Algo tapaba una cara o cortaba a alguien | Otro ángulo |

## Donde no hay 3D
Se ve su foto a la hora que es, con «Tú», el sendero encendido y las cifras encima, como en los otros mapas.

- La foto encendida se toma casi al final del camino (`altitud: 0.995`). Al llegar del todo se abre el abanico de la cumbre, y aquí la luz va recortada al camino: salía un pedazo.
- El letrero no tapa la cara a nadie (`foto-fija.js: CARAS`), de 320 × 568 a 430 × 932, con barra y en «Todo junto».
- En los teléfonos bajitos el sendero pasa justo por debajo del saldo: ahí el renglón del valor va más pegado.
- El mapa de «Tus metas» enciende su propio sendero (`arte-ruta.js: SENDEROS`).

## Las fotos
Se hacen en grande **una sola vez, después de mezclar el pulido**, con `MUNDO=tortuga node todas.mjs` y `todas.py`. Hasta entonces, todas están vistas en chico, de prueba.

## Cómo se comprueba
```bash
MAPA=tortuga node tests/la_foto_fija.mjs     # sin 3D: su foto, «Tú», y que nada se monte
node tests/elegir_mapa.mjs                   # las tarjetas, ir y volver
node tests/arrancan_los_mapas.mjs            # cada paquete se arma
```

## Para encenderla
Un solo commit, cuando el dueño diga que sí:

1. Quitar `obra: true` y poner en `desde` el día en que entre a `main` (`static/mapa.js`): ahí empiezan sus propias paradas.
2. En `cambios.js`, arriba:

```js
  {
    id: '2026-12-wz-la-montana-tortuga', // o el que toque: por encima del último
    items: [
      'Hay un mapa nuevo: la montaña tortuga. Se llama Marea, y el camino sube por su caparazón.',
      'Fluffy, su cría, anda por la playa. Tócala y te responde.',
      'Tiene su pueblo a la orilla del mar, diez vecinos, sus fiestas y sus sonidos.',
      'De noche, otras tortugas salen del agua a poner sus huevos en la arena.',
      'Se escoge en «Tu cuenta», en Apariencia.',
      'El cuaderno de campo ahora es solo para mirar: dice a qué hora anda cada animal y te lleva a verlo.',
    ],
  },
```

`elegir_mapa` ya cuenta los mapas que haya: pasa con tres y con cuatro.

## Falta
- Nada más que el sí del dueño. El pulido ya está puesto y las fotos en grande, hechas ([854](854-la-union-con-el-pulido.md)).
