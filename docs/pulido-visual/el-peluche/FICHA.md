# El peluche de la familia, chef del pueblo (boceto)

Aprobado por el dueño el 26 dic 2026 (hora de El Salvador). Su lote se abre después del de los diez vecinos del reino.

Un cachorrito celeste de peluche que vive en la plaza, juega con los oseznos y cocina. Es siempre el mismo; lo que cambia de un mapa a otro es su uniforme, su cocina y su comida. La hoja está en `hoja.webp`.

## Lo que ya está modelado
- `valle3d/fuente/peluche.js` es la entrada de su archivo aparte, `app/static/valle-3d-peluche.js` (y uno por mapa: `-reino`, `-remiendo`). Se pide solo cuando va a salir.
- `peluche-ropa.js`: el cachorrito y sus uniformes, con el mismo esqueleto de los osos: camina, se sienta, parpadea, duerme y mueve la cola.
- `chef.js`, y el de cada mapa en `reino/` y `remiendo/`: su uniforme, su cocina, su charola y sus tazones. Lo que comparten, en `chef-comun.js`.
- `peluche-juega.js`, su rato en la plaza; `peluche-cocina.js`, la cocina; `peluche-cena.js`, la cena arriba; `peluche-manos.js`, cómo pasan los tazones de una patita a otra, y `peluche-lugares.js`, dónde va cada cosa.
- `escenas.json`: los sitios del boceto, con los que se hizo `hoja.webp`.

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

## Primera entrega: el valle
- La cena en `cena.webp`, la cocina en `cocina.webp` y su rato en la plaza en `plaza.webp`, a la hora real. Las medidas, en `medidas.txt`.
- Cocina de 17:45 a 18:45; en época de lluvia, desde las 18:30. La cena es de 18:50 a 19:20. De 7:00 a 17:30 juega con los oseznos, sin uniforme.

## Lo que falta
- El reino y el remendado con sus sitios. Allá, de 18:00 a 20:00, manda el martillo: hay que ver cómo caben la cocina y el rato de los faroles.
- El uniforme remendado pesa 23 mil triángulos y debe bajar a 12 mil: se le pueden quitar las puntadas de atrás.
- Un solo sombrero: en una fiesta con gorro propio, sin el de chef.
- Teléfono, tele, lluvia, Navidad y movimiento reducido; su retrato y su nombre donde se presentan los vecinos; el paseo del Modo ambiental; pruebas y documentos.
