# 802 · La cámara del tiempo

> **Lo que se ve cambió:** ya no hay nube ni rótulos. Los pasos de ahora están en el [809](809-el-saldo-vuelve-atras.md). De aquí sigue valiendo «Lo que cuida».

Cada diez minutos la tele tapaba el valle con un cuadro. Con el 3D ya no: el valle mismo vuelve a un día del libro, sin cortes, y regresa.

**Los cuarenta segundos:**
1. El saldo se va, el letrero se guarda en el prado y hoy se deshace. Se ve el valle entero: la cámara no se acerca.
2. La pantalla se tapa.
3. Se abre y es aquel día: su estación, su suelo, los faroles que había y «Tú» donde iba.
4. Una luz sube por el camino y lo enciende. «Tú» anda los últimos metros, se voltea y saluda; baja la patita y vuelve a saludar. Si aquel día se llegó a un campamento, se iza su bandera.
5. Se lee la fecha y lo que pasó: «14 de enero de 2026 · Primer campamento», en algo que hay plantado en el valle.
6. Se vuelve a tapar, y es hoy. La luz sigue desde aquel punto hasta donde va el libro.

Cómo se deshace hoy, con qué se tapa y en qué se lee es de cada mapa: está en el [808](808-el-recuerdo-de-cada-mundo.md).

**Lo que se corrigió de los bocetos:** la voz es la del libro, el camino encendido se ve entero, al mago se le ven los pies y «Tú» no se encoge.

**Lo que cuida:**
- **A nadie lo corta el borde.** Quién anda por ahí depende de la hora: con la pantalla tapada se mira quién hay y por dónde andarán los hermanos, y la toma se abre o se corre a un lado (`recuerdo-sitios.js`).
- **Una compra gana siempre.** En cualquier segundo vuelve hoy y sale el vuelo de la compra ([681](681-el-vuelo-de-la-compra.md)) en menos de dos segundos.
- **Al salir de la tele o al abrir las visitas**, se vuelve a hoy sin dejar nada.
- **Un turno empezado no se alcanza**: si pasaron más de nueve segundos, se espera al siguiente.
- **La deriva contra la marca en la pantalla ahora es continua** (`lib.derivaSeguida`). Antes brincaba detrás del cuadro.
- Sin 3D, o con «Esenciales» o «Ninguno», quedan los cuadros de siempre.

**Medido** (`tests/tele_en_vivo.mjs`, en los tres mapas): sin tirones, y siempre por debajo de 320 dibujos por cuadro.

Dónde está: `app/static/tele-viaje.js` y `tele-3d.js: envivo`; en el valle, `fuente/tele-viva.js`, `recuerdo-ruta.js` y `aire-viva.js`, que se bajan la primera vez que toca (`valle-3d-tele-viva.js`, de 58 a 69 KB según el mapa).
