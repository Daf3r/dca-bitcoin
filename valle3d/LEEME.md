# El valle en 3D

La portada del Libro DCA en 3D de verdad: la misma montaña, el pueblo de los ositos, la laguna, el viaducto y el tren. Sale de aquí a dos sitios:

- **Demostración**, una página suelta con saldo de ejemplo. No lee datos.
- **La app**: `app/static/valle-3d.js` (generado, no se edita a mano) y `app/static/paisaje-3d.js`, que lo monta sobre la portada. Está **apagado** hasta que se elige en «Tu cuenta» → Apariencia (`libro.tresd`); `/?valle=3d` lo prueba en una visita. Donde no puede correr (sin tarjeta gráfica, ahorro de datos, «Esenciales», «Ninguno», la tele) se queda el dibujo de siempre.

```bash
cd valle3d
npm ci
node compilar.mjs          # la demostración, en salida/ (o en la carpeta que se le pase)
node compilar.mjs --app    # app/static/valle-3d.js, valle-3d-reino.js y reino.bin
node compilar.mjs --grafica <carpeta>    # la página que mide una gráfica con este valle (490)
```

La demostración se abre con doble clic en `index.html`: son cinco archivos con rutas relativas y no llama a nadie. Three.js va a versión exacta en este `package.json` y se empaqueta con esbuild; `node_modules/` y `salida/` no se suben.

| Control | Qué hace |
|---|---|
| Día, Atardecer, Noche (o 1, 2, 3) | Cambia la hora: sol o luna, sombras, niebla, faroles y ventanas |
| Portada, Cumbre, Tú, Plaza, Laguna, Tren | Lleva la cámara a cada sitio; Esc vuelve a la portada |
| Navidad, Las doce | La época entera, y la medianoche del 24: cohetes, volcancitos, regalos en la cumbre y los brazos arriba |
| Mirar alrededor | Arrastrar gira, la rueda acerca y el botón derecho mueve, con topes |
| Tocar un osito | Saluda y dice quién es |
| F, H, I | Pantalla completa, esconder los controles, y las cifras (fps, llamadas y triángulos) |

Para las capturas: `?foto` pinta un solo cuadro; se combina con `hora=dia|tarde|noche`, `vista=cumbre|tu|plaza|laguna|tren`, `t=<segundos>`, `limpio`, `alt=<0 a 1>`, `campos=<1 a 3>`, `navidad`, `regalos`, `cohetes` y `ver=x,y,z,tx,ty,tz,fov`. `?fijo` apaga la calidad automática.

## Cómo está hecho

- `encuadre.js` y `terreno.js`: el lienzo de la app (1920 × 880) puesto en el espacio. Los puntos de la silueta, del sendero y del río son los del dibujo de hoy, lanzados sobre la ladera; por eso desde la portada la montaña tiene su forma de siempre.
- `osos.js`: cada osito es una sola malla con dieciocho huesos (respira, parpadea, saluda, camina; el último, la falda [641]), más su contorno. `vida.js` los coloca y les pone horario.
- `pueblo.js`, `tren.js`, `laguna.js`, `camino.js`, `vegetacion.js`: todo se modela con código, sin archivos de modelos ni imágenes. Lo repetido va en instancias.
- `agua.js`, `suelo.js`, `cielo.js`, `materiales.js`, `horas.js`: sombreadores y las paletas de cada hora. Cambiar de hora mezcla números; no se vuelve a construir nada.
- `navidad.js`: la época. `ponDia({ navidad, regalos, cohetes })` la pone y la quita; en la app lo decide el calendario de `cielo.js` (`data-navidad`, `data-festivo`, `data-cohetes`). Cada fiesta nueva entra por ahí.
- `montar.js`: `montar(lienzo, opciones)` arma la escena por partes y lleva la cámara y la calidad. `principal.js` pone los controles de la demostración.
- `pelicula.js`: la cámara de la película del ascenso, las chispas de cada etapa y por qué lado se mira cada tramo ([484](../docs/campamentos/484-la-pelicula-en-3d.md)). La mueve `montar.js: rueda`.
- `orilla.js`: la franja de las paradas, al otro lado del lago ([517](../docs/campamentos/517-la-franja-en-el-valle.md)): el suelo, el agua, el sendero y qué lugares están armados. Cada lugar está en `lago.js`; `plantas.js` y `carteles.js` tienen lo que crece y los letreros. El faro y el molino salen de `lugares.js`, que además hace las fotos de los seis lugares de antes.
- `letreros.js`: un letrero de madera por cada etapa pasada, junto al sendero ([489](../docs/campamentos/489-los-letreros-del-camino.md)).
- `detalle.js` y `sombras.js`: qué pieza va entera y cuál con lo justo según lo lejos que esté, y las sombras de lo quieto, guardadas ([490](../docs/campamentos/490-el-valle-mas-ligero.md)). El cálculo está en `app/static/detalle-3d.js`, porque va en un hilo aparte. Lo que mide menos de 40 cm no hace sombra (`util.js: geometria`): una pieza hecha solo de cosas menudas baja `m.chica` en su molde ([690](../docs/campamentos/690-la-sombra-ligera.md)).
- `maqueta.js`: el valle sobre una mesa, para darle la vuelta ([622](../docs/campamentos/622-la-maqueta.md)). `maqueta-corte.js` lo recorta por el borde y hace el canto; `maqueta-cielo.js`, las nubes de algodón y la lluvia. Se arma la primera vez que se abre.
- `talla.js`, `espalda.js` y `fondos.js`: la ladera de atrás de la montaña, su bosque y los patios de las casas ([621](../docs/campamentos/621-la-espalda-del-valle.md)).
- `una-pieza.js`: lo pequeño que comparte material se dibuja de una vez ([631](../docs/campamentos/631-las-casas-y-la-calle-nueva.md), «Cuánto pesa»). Un enser nuevo entra solo si usa el material de `enseres.js: arma`, y entonces no cuesta un dibujo más; con un `mate()` propio cuesta dos o tres. Los pájaros van aparte (`bichos`): esos sí se juntan enteros, aunque lleven huesos. El tope, con los días de verdad y también en los paseos, lo mide `tests/un_dibujo.mjs`.
- **Los mundos** ([650](../docs/campamentos/650-los-mundos-del-valle.md)): `fuente/reino/x.js` toma el lugar de `fuente/x.js` en el reino, que se ve con `?mundo=reino`. Lo que cambia de un mapa a otro va en su módulo, no con un `if`: si cambia **de forma**, en `aldea.js` (casas), `ribera.js` (orilla), `flora.js`, `enseres.js` y `enseres-ano.js` (mesas, toldos, faroles) o `ropa-mundo.js`; si cambia **solo de color**, en `tintes.js`, que dice cuál toma el lugar de cuál, cosa por cosa (`new Modelo('kiosco')` o `tela('kiosco', '#…')`); si es **un dato suelto**, en `mundo.js`; lo que se añade a una escena, en `decorado.js`; lo que se cuelga de la montaña en una fiesta grande, en `engalana.js`. ([653](../docs/campamentos/653-el-pueblo-del-reino.md), [654](../docs/campamentos/654-las-fiestas-del-reino.md)) **Todas las herramientas y pruebas dibujan el mundo de `MUNDO`** (`MUNDO=reino node postales.mjs …`); sin eso, el valle de siempre. Lo que usan dos mapas va en `fuente/`, no en la carpeta de uno ([660](../docs/campamentos/660-lo-que-comparten-los-mapas.md)): `pizarra.js`, `canteria.js`, `tramos.js`, `caidas.js`, `piel.js`. `cuece.mjs` esculpe la peña y la guarda apretada en `reino.bin` (`aprieta.mjs`); `compilar.mjs --app` lo llama solo si hace falta. `peso-mundo.mjs` pesa un mapa al lado del otro. Un cambio en algo común se mira en los dos.
- `grafica.html` y `grafica.js`: la página que mide una gráfica: el valle como estaba, como está y con cada vez más carga.

**Mirar el valle por todos los lados** (620 a 623): `giros.mjs` saca una hoja con la vuelta completa o con las cámaras que se le den (`--tomas`), y con `--maqueta`, sobre su mesa; debajo de cada foto van las llamadas y los triángulos. `camara-maqueta.mjs` comprueba que su cámara va pareja y no se mete en nada, y `peso-maqueta.mjs`, lo que pesa en vivo.

**Rendimiento.** Todo lo que se mueve es función del reloj. El espejo del agua y las sombras se turnan, nunca en el mismo cuadro. La calidad se ajusta sola en cuatro niveles (`ajuste.js`, [506](../docs/campamentos/506-abrir-mas-rapido.md)): baja si el equipo no da y vuelve a subir. Se detiene con la pestaña oculta, y con «reducir movimiento» solo pinta cuando algo cambia.

## Las fotos de la app

`postales.mjs` (el valle con su cámara), `retratos.mjs` (un oso, un animal o un pino con fondo transparente) y `lugares.mjs` (los lugares de antes del paseo) sacan PNG; `fotos.py` los pasa a `app/static/foto-*.webp`. Cada toma está en su lista: `tomas.json`, `orilla.json` (los lugares del paseo, [518](../docs/campamentos/518-el-lago.md)), `fondos.json`, `fauna.json`, `bosques.json`, `pinos.json`, `meses.json` (las doce hojas del calendario), `caja.json`, `companeros.json` y `cartero.json` (la caja, los compañeros, el cartero y su buzón). El portón de la entrada (`porton.json`) lleva su propio paso, `porton.py`, y la luna del halving (`luna.json`), `luna.py`. La tabla completa, en [docs/campamentos/441](../docs/campamentos/441-la-app-con-el-valle-en-3d.md). Tienen su propio estudio: las cumbres (`cumbres.mjs`) y «El pueblo» por capas (`pueblo.mjs` y `capas.py`), los dos en [494](../docs/campamentos/494-metas-y-pueblo-en-3d.md); las medallas (`medallas.mjs` y `medallas.py`, [487](../docs/campamentos/487-la-vitrina.md)) y los cerros de cada año (`cerros.mjs` y `cerros.py`, [488](../docs/campamentos/488-la-sierra-de-los-anos.md)).

**Lo que estorba delante de alguien** se quita solo en esa foto, en su `reparto`: `tala` (árboles), `quita` (piezas sueltas) y `borra`, que recoge lo que va fundido con lo demás (`[x, z, radio, desde qué altura]`, y un `1` al final si no hace sombra). **La luz de noche** va por zonas: una vista entre dos lleva cada lámpara en las dos y `firmes: true`, o se corta en línea recta ([879](../docs/campamentos/879-lo-que-las-pruebas-encontraron.md)).

**Todas las de un mapa, de una vez** ([656](../docs/campamentos/656-el-dia-del-cambio.md)): `MUNDO=reino node todas.mjs <carpeta> --a-la-vez 2` hace los PNG de todas las listas (`--de tomas,libro`, unas pocas) y `MUNDO=reino python3 todas.py <carpeta>` los revela y guarda en `app/static/reino/` solo los que cambian (`--solo laminas.py` repite un paso; `--mira` no guarda nada). `SOLO='<nombre>'` repite una toma. Una que en un mapa pide otro encuadre va en `tomas-<mapa>.json`; una que se mueve, en `vivas-<mapa>.json`. Para que un oso lleve en una foto lo mismo que en la plaza, `"que": "mano:paraguas"`; para que levante los brazos aunque lleve algo, `"enAlto"`.

**El equipo de «Tú»** ([691](../docs/campamentos/691-tu-de-cada-mapa.md)): `node equipo.mjs > lista.json`, después `node retratos.mjs lista.json <carpeta>` y `python3 equipo.py <carpeta> lista.json`, en cada mapa con su `MUNDO`. Los recuerdos salen con el valle de siempre, y sus sitios se copian a `mochila.js` y a `styles.css`.

**Los vigías de la cumbre y el cronista del álbum** (768): `node cumbre-album.mjs > lista.json`, después `node retratos.mjs lista.json <carpeta>` y `python3 cumbre-album.py <carpeta>`. Usa la cámara de `foto-cima-dia` y de `foto-album-oro` (`tomas.json`): si una cambia, se repite.

**Un mismo rincón, antes y después** (860): `MUNDO=reino node rincones.mjs <carpeta> [--solo puerta] [--horas noche] [--fuente <otra copia>/valle3d]` retrata cada mapa desde las cámaras de `rincones.json`: la portada, la tele, el teléfono, de cerca y por seis lados. Con `--tira 48 --cada 0.0625` saca los cuadros de un video; con `--mide` dice las llamadas, los triángulos y lo que tarda un cuadro; con `--iguales` compara la imagen con el optimizador puesto y quitado.

**Las tarjetas de «Mapa» y las nubes del cambio** (656): `node postales.mjs mapas.json <carpeta>/valle`, lo mismo con `MUNDO=reino` en `<carpeta>/reino` y con `MUNDO=remiendo` en `<carpeta>/remiendo`, `node retratos.mjs nubes.json <carpeta>` y `python3 mapas.py <carpeta>`.

**El letrero de la portada** ([698](../docs/campamentos/698-el-letrero-en-foto.md)): `node letrero-prado.mjs <carpeta>` y `python3 letrero-prado.py <carpeta>`. Su modelo es `fuente/letrero-prado.js` y la piel de cada mapa, `piel-letrero.js`, que comparte con el de la tele.

`utileria.js`, `retrato.js`, `nubarron.js`, `bosque.js`, `cerros.js`, `cumbres.js`, `calles.js`, `galeria.js`, `mostrador.js`, `luna.js`, `reloj.js`, `farolitos-lago.js` y `porton.js` son solo para fotos: no entran en `valle-3d.js`.

## Revisión de un modelo

Lo pidió el dueño el 24 dic 2026, después de ver el gato de la mochila mal puesto y un oso con dos sombreros. **Nada en 3D se da por hecho sin verlo en imagen**, y vale igual para la app, las fotos y los videos:

1. **Por seis lados** (frente, tres cuartos, los dos perfiles y la espalda), de cerca y a tamaño completo. De frente casi todo parece bien: así pasaron la rendija de las boinas y el velo de la novia, café por detrás. `node vueltas.mjs <hoja.png> guia+bonete osezno+gorro animal:gato` saca la hoja en segundos; con `--cuerpo`, de cuerpo entero.
   Un paño suelto se modela por sus dos caras.
2. **Sombreros: uno por cabeza.** La panadera, el cartero, el músico, el globero, el pescador y «Tú» ya llevan el suyo; la abuela lleva moño, la maestra una flor y la osezna un lazo. El gorro de Navidad y el bonete son para el guía, el osezno, el farolero y los dos pequeños de la cumbre. Lo que tape la cabeza asienta en ella, deja fuera las orejas y no deja que el copete lo atraviese.
3. **Nada atraviesa nada**: ropa, mochilas, bufandas, manos, muebles y postes. Lo que se lleva se agarra: ni flota ni entra en la palma.
4. **Todo pisa el suelo** y tiene su sombra. Nadie dentro de la fuente, de una banca o de una mesa, tampoco de camino.
5. **Todas las caras se ven** en el encuadre final: ni otro oso, ni un farol, ni un objeto por delante. Un vaso junto a la oreja parece un teléfono: se separa. En la calle nueva lo mide `caras-calle.mjs`.
6. **La escala es la de su lugar**: en la cumbre los osos miden el doble que en la plaza.
7. **En movimiento**, una tira de seis a ocho cuadros de cada cosa que cambia de manos, se abre o camina: los pies no resbalan y lo que pasa de uno a otro no queda en el aire.
   Antes, `node movimiento.mjs --fino <momento>` lo mide cuadro por cuadro, sin navegador y en segundos: ni saltos, ni brazos estirados de más, ni muñecas que giran de golpe. Con `--llega`, cómo caminan hasta su puesto; sin nombres, todos los momentos. Con `--talla 2035-09-15`, los oseznos de ese día, que crecen. `--seguidos 24 nada <momento> nada` revisa que al ir y volver a pie nadie se encime. `--reales 1/4 [escena …]` lo revisa en los cambios que de verdad da el calendario, y es la medida que manda [645]. `node hojas.mjs <carpeta> [escena …]` saca la hoja de contacto en el valle: la llegada y la escena ya puesta.
8. **En su escena**, de día y de noche, en 16:9 y en vertical, y que no salga dos veces quien ya está en la plaza (el perro, el gato). Se juzga desde la cámara de la app (los `MIRADOR_…` de `montar.js`), no desde una inventada.

9. **Nada liso y hasta tres vueltas**: las dos reglas del dueño, con lo que cuentan y su excepción, están en [mapas.md](../docs/mapas.md), «Las reglas del dueño». Los materiales salen de `texturas.js`, a la fuerza media (0.75). Nada parpadea al mover la cámara. Lo que de verdad deba quedar liso se dice, con su porqué. [869]

**Lo que se exige para entrar a `main`** (el dueño, 24 dic 2026): «todo el modelaje o cosas 3d debe quedar de buena forma no deben quedar como osos encima o raros, etc. el movimiento de las manos acorde». En cada escena, varios momentos de principio a fin, no uno:

1. **Ningún oso encima de otro**, dentro de otro ni dentro de un objeto; tampoco al cruzarse o al llegar.
2. **Nada raro**: proporciones, cuellos, brazos y patas en su sitio; nada flota ni se hunde.
3. **Las manos hacen lo que hace el oso**: lo que sostiene está en la mano y la sigue, la mano llega a lo que toca, y no se mete en el cuerpo ni se dobla al revés. Quien lleva algo saluda con la otra (`brazo: -1` o `1`; con `0` saludan las dos). Lo que se agarra lleva el puño cerrado (`gestos.js: empuna`), lo que se recibe o se ofrece, la palma abierta (`cierra: [izquierda, derecha]`), y en un aplauso las palmas se tocan. [[817](../docs/campamentos/817-arreglos-de-enero.md)]
4. **El movimiento es parejo**, sin tirones ni deformaciones.

`movimiento.mjs` ya mide casi todo: cabezas y torsos que se enciman, patitas dentro de un cuerpo, picos en la malla (un puño o una falda que se estira al mover el brazo) y tirones. `--seguidos` lo mide también de camino, y `cumbre`, `rueda`, `playa`, `ronda`, `geminidas` y `orilla`, lo que no es un momento de la plaza. No ve si un gesto se entiende: eso se mira en imagen.

`node rodar.mjs <tira.jpg|video.mp4> --haz "…"` **filma la app de verdad** con el reloj detenido, y es como se mira una escena de la tele en movimiento. [[800](../docs/campamentos/800-filmar-el-valle.md)] Si cambia el camino de un mapa o lo que hay a su lado, se mira el recuerdo en todo el camino con `--sitios 16` ([809](../docs/campamentos/809-el-saldo-vuelve-atras.md)) y se vuelve a medir «Cuesta abajo»: `node bajada.mjs`, con `MUNDO=reino` y `MUNDO=remiendo` para los otros dos. [[801](../docs/campamentos/801-los-recuerdos-del-libro.md), [803](../docs/campamentos/803-cuesta-abajo.md)]

`MUNDO=remiendo node holgura.mjs [momento…]` dice **cuánto aire deja al andar** quien es más ancho que los demás (capa, escudo, martillo), con los otros osos y con los muebles. Solo mira a los que tienen `anchos` en su mundo. [669]

`node pies.mjs` dice **cuánto se desliza un pie mientras pisa**: al arrancar, al girar, al frenar y en marcha pareja, con el peor de cada uno. [879]

`node lisos.mjs <carpeta>` pinta en rojo **lo que se ve liso** en cada foto de la carpeta y deja el resultado al lado, en `-liso.png`. Sirve para barrer un mapa entero sin fiarse del ojo. No juzga: el cielo, las nubes, el agua quieta y la piel de los osos salen siempre en rojo, y de lejos cualquier canto cuenta como detalle.

`node caras.mjs <escena>` dice **quién le tapa la cara a quién**, un minuto entero y desde las cámaras de la app; cuenta también lo que cada quien lleva en la mano y en la cabeza, suyo o de otro. [656] Se pasa siempre que se mueve a alguien, junto con `node movimiento.mjs --reales 1/1 <escena>`, que dice si el sitio nuevo hace que se rocen al llegar o al irse. [645] Antes de cerrar, `node movimiento.mjs --dias 1/4` (y 2/4, 3/4 y 4/4) camina **días enteros** del calendario: un cambio suelto parte de una plaza recién puesta, y ahí se escapan roces de verdad. [[817](../docs/campamentos/817-arreglos-de-enero.md)] En una foto lo dice `CARAS=1 node postales.mjs <lista> <carpeta>`, con el portal y los faroles también; las chispas no las cuenta. [656]

## Lo que falta

- Mirarlo en teléfonos reales: fluidez, calor y batería.
