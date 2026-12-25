# 575 · Tu casa por dentro

Idea 50. Tocas la puerta de la cabaña y entras. Cada meta deja algo en el estante, y por la ventana se ve la montaña a la hora que es.

## Qué se ve
- **La sala**, a pantalla completa: la ventana en arco, el estante y, abajo, un cartel que cuenta el recuerdo elegido: «La cámara. Llegó con 15M sats, el 23 dic 2025, a 1,743 días de empezar».
- **El estante**: un recuerdo por etapa, desde 100k. Son 37 objetos distintos: 21 hasta los 10 millones (el bosque, el pueblo, el lago y la altura) y 16 para cada campamento siguiente, que se repiten.
  Se ven cuatro tablas y lo último va siempre arriba; «Inicio» y «Hoy» las corren de una vez.
- **Lo que sigue** está en su sitio, en silueta: «Aquí irá algo más. Llega con 17.5M sats. Faltan 546,218 sats».
- **La sala también crece**, con cada campamento: 100k, el farol y la alfombra; 1M, las cortinas, el sillón, la mesa y el gato; 10M, la estufa, los libros y las matas; 100M, las luces.
- **Por la ventana** está el valle de verdad, en vivo. Sin el 3D, una foto de la montaña de día, de tarde, de noche o al amanecer.
- De noche la sala baja la luz y quien alumbra es el farol.

## Por dónde se entra
- **La puerta de la cabaña**, en la portada y en «Recorrer». Dice «Tu casa» y se abre.
- **«Recorrer» → «Tú»**: «Entrar a tu casa».
- **«Tus metas» → «Tu casa»**, junto a las etapas ([522](522-el-menu-repartido.md)): con teclado, con lector de pantalla o sin el valle en 3D.

## Cómo está hecho
- **`casa-planos.js`**: las cuentas. Dónde caen la ventana y cada tabla en la foto, y qué recuerdo deja cada meta. Lo importan la app y el modelo (`valle3d/fuente/casa.js`): así la foto y los botones no se separan.
- **`casa-dentro.js`**: la ventana (`#d-sala`). Se pide al abrirla. El valle no se vuelve a montar: su lienzo se muda detrás del cristal (`paisaje-3d.js: mudar`) y al salir regresa. No suma ninguna llamada de dibujo.
- **La foto** es un `webp` con la ventana transparente, una por campamento y por forma (ancha y alta), de menos de 100 KB. Los recuerdos van en dos hojas. Solo se baja lo que se ve.
- **`valle3d/fuente/casa.js` y `recuerdos.js`**: los modelos. No entran en la app. Las tomas están en `sala.json` y `recuerdos.json`, y las corta `fotos.py`.
- **La puerta** se reconoce en `montar.js: toca`. `avisar.js: esperarVista` acepta ahora la ventana desde la que se pide algo (`sobre`): antes, lo que se abría encima de otra ventana no salía la primera vez.
- No guarda nada: ni tabla, ni ruta, ni preferencia. Todo sale de `R.camino`.

## Decidido
- **Un recuerdo no se quita** aunque el saldo baje después: manda la primera llegada, igual que en los refugios.
- **Los refugios siguen como estaban** (`interiores.js`). Son los del camino, uno por campamento; esta es la casa.
- **Las tablas se corren, no hay un segundo estante.** Con dos estantes, al pasar de 10 millones el nuevo salía casi vacío, justo al llegar a lo más grande.
- **En una pantalla de 320 px un recuerdo mide unos 40 px**, menos que los 48 de siempre: son seis por tabla. Con las flechas del cartel, de 48, se llega a todos.
- **A quien solo mira** le dice «La casa del libro». El Modo ambiental y las visitas no la tienen: ahí no hay cifras.

Los 37 objetos y los muebles se revisaron por seis lados, de cerca y en la sala.

Pruebas: `tests/casa_por_dentro.mjs` (las cuentas, el teclado, el lector, el libro vacío y trece tamaños) y `valle_3d` con `PARTE=app` (tocar la puerta y el botón de «Recorrer»).
