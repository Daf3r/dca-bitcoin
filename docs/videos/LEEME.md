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
