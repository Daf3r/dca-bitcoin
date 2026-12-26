# 600 · ¿Dónde está el gato?

Lote 16, idea 42. El gato de la plaza amanece cada día en otro sitio del valle. Si lo tocas, maúlla y su foto queda en el cuaderno de campo.

- **Catorce escondites**: la banca de siempre, detrás del puesto de frutas, el borde de la fuente, el kiosco, el pie de la ceiba, la casa amarilla, dormido en el toldo, el tejado de la panadería, el muelle, la barca, la milpa, la estación del teleférico, la primera puerta (en el valle, la de la cabaña; en el reino, la del pie de la montaña) y un tejado del fondo.
- Sale de la fecha: todos los aparatos ven lo mismo. En catorce días pasa por los catorce, en otro orden cada vez y sin repetir el de ayer.
- **La pista** está en el cuaderno («¿Dónde está el gato?»), con las fotos de los sitios donde ya apareció y «Buscarlo en el valle». Los que faltan son un signo de pregunta, sin decir cuáles son.
- Dormido, los ojos son dos curvas hacia abajo (`animales.js: ovillo`): los de siempre, aplastados, le daban cara de enojado. Vale también para el compañero dormido.
- Al tocarlo brinca; si duerme, abre los ojos y levanta la cabeza. El maullido solo suena con el altavoz encendido, como todo.
- A las doce sigue yendo al claro del prado (es la visita de esa hora) y a la una vuelve. Si llueve, no se queda donde se moja.
- El gato de compañero es gris con collar rojo (511) y el de la plaza, naranja con collar verde azulado: nunca salen dos iguales. Al tocarlos también se distinguen (`montar.js: toca`): «El gato escondido» es el que cuenta en el cuaderno; «El gato», el que sube contigo.

## Cómo está hecho
- **`app/static/gato.js` es el único sitio que dice dónde está cada día**: `dondeEstaElGato(fecha)` da el escondite y `ESCONDITES[id].en`, sus metros en el valle. Ahí se guarda también lo encontrado (`libro.gato`: la primera fecha de cada sitio, en el aparato).
- **Para una vista «a la altura del gato» (idea 71)**: `valle.gato` da `{ id, cabeza: [x, y, z], pantalla }`, o nulo si en ese momento no se ve.
- `valle3d/fuente/escondite.js` lo pone, lo esconde y lo hace brincar. Los días de banca lo sigue moviendo `mascotas.js`, con su paseo hasta la abuela.
- En la barca, el gato cuelga de ella (`sobre: 'barca'`) y se mece igual. La barca estrenó piso: de cerca se veía el agua adentro.
- `cuaderno-gato.js` se pide al abrir el cuaderno. Las fotos son una tira, `foto-gatos.webp` (tomas en `valle3d/gato.json`, en el orden de `gato.js`).
- El valle avisa con `libro:gato` y quien tenga el altavoz lo hace maullar (`orquesta.js: miau`).

## Lo que muerde
- **Un escondite nuevo se comprueba contra todos los momentos de la plaza**, no solo en un día cualquiera: el kiosco lo ocupan los oseznos cuando llueve, la escalera del papel picado llega al toldo y los farolitos pasan por delante del puesto. `tests/el_gato.mjs` mira a los vecinos un minuto entero en cada momento.
- Se descartaron la canasta de la bici (no cabe y flotaba), la librería (lo tapa un árbol) y el campanario (choca con la campana).
- En los tejados se hunde un poco para quedar montado en la cumbrera, y a la derecha de la chimenea: a la izquierda lo tapa la copa de la ceiba.
- Dos cabinas del teleférico pasan por el centro de la estación: su sitio es la esquina de la baranda.
- **Una prueba de la app con 3D puede ir sin tarjeta gráfica** (`sin_tarjeta.mjs: appSinTarjeta`): once segundos en vez de varios minutos. Sirve para quién está dónde y a quién se toca, no para lo que se ve.
