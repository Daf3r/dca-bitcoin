# Videos del valle

Cada video va en su carpeta, con lo que hace falta para volver a hacerlo. Los `.mp4` no se guardan en el repositorio: pesan mucho; se le mandan al dueño.

## `el-ultimo-regalo/` · Navidad de 2026, un minuto
Nochebuena en el valle: queda un regalo por entregar, un osezno lo sube con su farol y adentro solo había luz, que alcanza para todos. Salió en vertical (1080 × 1920, Instagram, TikTok y estados) y en horizontal (1920 × 1080), cada uno con su versión ligera para WhatsApp (menos de 16 MB).

- `planos.js`: el guion. Cada plano lleva `{ nombre, de, a, cine(t, u), actua(t, u) }`: la cámara y lo que hace cada oso. Los tiempos van en compases de 2.5 s, los de la música.
- `escena.js` y `abre.mjs`: montan el valle de `valle3d/fuente` en una página, con el reloj parado, para pedir cualquier instante con `cuadro(t)`.
- `graba.mjs`: saca los cuadros, a 24 por segundo. Se reparte en partes y sigue donde se quedó.
- `musica.mjs`: la música, hecha con el sintetizador del navegador (nada con derechos de nadie). `textos.mjs`: los letreros y sus tiempos.
- `monta.sh v|h salida.mp4`: cuadros, brillo, letreros y música. `ligera.sh`: la versión para WhatsApp.

Orden: `musica.mjs`, `textos.mjs`, `graba.mjs cv 1080x1920 0 1`, `monta.sh v v.mp4`. Los cuadros y el audio van en una carpeta temporal, no aquí.

## Lo que se aprendió
- Primero el guion y una tira de cuadros chicos; los cuadros grandes, al final: sin tarjeta gráfica, grabar es lo más lento. Se reparte en 3 o 4 partes a la vez.
- Antes de grabar se mira cada escena en una tira, de principio a fin: ningún oso encima de otro, un solo sombrero por oso, las manos con lo que hacen y todo parejo.
- En vertical, los letreros van arriba y lejos de los bordes: los botones de cada aplicación tapan abajo y a la derecha.
- Nunca salen cifras, nombres ni nada de la familia.

## `ano-nuevo/` · «Ya huele a Año Nuevo», 16 s, con voces (borrador)
El primero para el canal del valle: la osezna habla a la cámara, llega la abuela y el pueblo baila. Letreros palabra por palabra, cumbia propia y cohetes.

- `guion.json`: lo que dice cada oso, con su voz, tono y ritmo. `voces.py`: las saca con [Kokoro](https://github.com/thewh1teagle/kokoro-onnx) (Apache 2.0, español latino) y les sube el tono.
- `sonido.py`: la música (notas propias, instrumentos de FluidR3, licencia MIT), las voces encima, los cohetes y `bocas.json`, cuánto abre la boca cada oso en cada cuadro.
- `planos.js` y `graba.mjs`: la escena y los cuadros. La boca se pinta sobre el hocico y solo vale para quien la tiene cerrada (osezna, abuela, cartero). Los cohetes son de aquí, cerca de la cámara.
- `letreros.mjs` (con los tiempos de cada palabra) y `arma.py`: el video.

Hace falta, además de lo de siempre: `pip install kokoro-onnx soundfile numpy mido pillow`, `apt install fluidsynth fluid-soundfont-gm` y los dos archivos del modelo (`kokoro-v1.0.onnx` y `voices-v1.0.bin`, en sus descargas de GitHub).

Orden: `voces.py guion.json modelo/ obra/`, `sonido.py obra/`, `graba.mjs obra 540x960 0 1`, `letreros.mjs obra`, `arma.py obra 540 borrador.mp4`. En grande, `1080x1920`.

Lo que se aprendió: los signos como «¡Psst!» se leen letra por letra; conviene volver a escuchar cada voz (o pasarla por Whisper) antes de grabar. En vertical caben tres osos grandes: el más chico va adelante y en medio, para que nadie tape una cara.

Narrador: `ano-nuevo/narrador.py` saca voces mucho mejores que las de Kokoro (unos 45 a 70 s de cómputo por frase, sin tarjeta gráfica). Cada vez que se diseña una voz sale otra: la elegida hay que guardarla y repetirla desde ese audio con el modelo «Base» de la misma familia.
