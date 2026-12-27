# El peluche de la familia, chef del pueblo (boceto)

Aprobado por el dueño el 26 dic 2026 (hora de El Salvador). Su lote se abre después del de los diez vecinos del reino.

Un cachorrito celeste de peluche que vive en la plaza, juega con los oseznos y cocina. Es siempre el mismo; lo que cambia de un mapa a otro es su uniforme, su cocina y su comida. La hoja está en `hoja.webp`.

## Lo que ya está modelado
- `valle3d/fuente/peluche.js`: el cachorrito de pie (`peluche`) y sentado (`pelucheSentado`), con el mismo esqueleto de los osos: camina, se sienta, parpadea, duerme y mueve la cola. También sus tres gorros, sus tres mandiles y el cucharón.
- `valle3d/fuente/chef.js`: las tres cocinas y lo que lleva al subir (charolas y tazones).
- `valle3d/chefs.mjs` pone actores a mano en la escena, con las tomas de `escenas.json`:
  `MUNDO=reino node chefs.mjs hoja.jpg --hora 8:21 --an 960 --al 600 --n 1 --ojo=-30.4,6.2,118.6,-30.2,2,103,27 --luz dia --pon ../docs/pulido-visual/el-peluche/escenas.json --toma reino-plaza --fuera globero,cartero,osezno,osezna,abuela,peluche,maestra,perro,panadera`

| Mapa | Gorro | Mandil | Cocina | Comida |
|---|---|---|---|---|
| Valle | Alto y blanco, cinta azul | Blanco, orilla azul | Carrito celeste | Pupusas y sopa |
| Reino | Ancho, con corona | Añil, orilla dorada de ondas | Fogón de piedra | Estofado, pan y pastel |
| Mundo remendado | De retazos, con cinta de medir y botón | De retazos con puntadas | Caja de costura con patas de carrete | Fideos de estambre en un dedal y galletas de botón |

## Los mapas que todavía no se hacen (solo el diseño)

| Mapa | Gorro | Cocina | Comida |
|---|---|---|---|
| La ola | Gorro de marinero, de lona | Medio barril sobre un trineo, con la olla del barco | Sopa de pescado y pan de barco |
| Los pinares | Pañuelo anudado en la frente | Torre de vaporeras de bambú | Bolitas de arroz y té |
| El volcán | Gorro de cuero con lentes en alto | Parrilla de hierro sobre una grieta con lava | Brochetas y elotes |
| La ceiba | Hoja grande doblada | Comal sobre piedras de río | Tamales en hoja de plátano |
| Las islas | Gorro de aviador | Hornillo colgado de un globo | Nubes de algodón de azúcar |

En todos, el mandil es de cintura: el bordado del pecho no se tapa.

## Sus tres momentos
1. **Juega**, sin uniforme: corre alrededor de la fuente detrás de los oseznos (ya está en `vida.js`, a prueba).
2. **Cocina** en la plaza, en [-31, 103.6]: revuelve la olla y sirve; la osezna, el osezno y la abuela comen al lado.
3. **Lleva la cena** a los tres hermanos, de 18:50 a 19:20, antes del cuento de las 19:30. En la manta caben los cuatro sin taparse la cara.

## Para el lote
- Falta el camino: que suba con la charola y baje después, y que los tazones pasen de la charola a las patitas de cada hermano. Hoy es una escena quieta con respiración.
- `chefs.mjs` pone a los hermanos a mano; en la app son los de `tres.js`, y ahí va el momento nuevo («cenan»).
- Un archivo aparte (`valle-3d-peluche.js`), pedido solo cuando sale: el del reino ya está en 168.7 KB y su tope es 168.
- Peso en triángulos: el cachorrito, 34 mil; el uniforme, 9 mil en el valle, 10 mil en el reino y 23 mil en el remendado; la cocina, entre 7 y 13 mil. El uniforme remendado se puede bajar quitando puntadas de atrás.
- Un solo sombrero: en una fiesta con gorro propio, sin el de chef.
- Su salto por cuadro al correr es de 0.17 m en la medida fina, por ser más bajito que los oseznos (0.14) y correr a su paso; en metros reales es el mismo. En la medida normal pasa.
- Los oseznos comen sin su rehilete y la abuela sin su bastón (`guarda`).
- Por mirar todavía: teléfono, tele, lluvia, Navidad y movimiento reducido.
