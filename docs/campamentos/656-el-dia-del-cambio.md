# 656 · El día del cambio

**La familia ve el reino de la montaña**, y cada aparato puede escoger otro mapa. Fue en dos pasos: primero se pudo escoger, con todas sus fotos, para que el dueño lo probara en su computadora, su teléfono y su tele; con su visto bueno pasó a ser el de todos.

## Encenderlo y volver
| Para | Qué se hace |
|---|---|
| Que la familia vea un mapa | En `app/static/mapa.js: MAPAS`, sube al primer renglón: la familia ve el primero. En ese mismo cambio va su entrada en «Qué hay de nuevo». Las pruebas toman el orden de esa lista |
| Que un aparato vuelva al valle | «Tu cuenta» → Apariencia → «Mapa» |
| Volver todos al valle sin esperar otra versión | `MUNDO=valle` en el `.env` del servidor y `docker compose up -d` |
| Ver uno u otro en una pestaña, sin cambiar nada | `/?mundo=reino` o `/?mundo=valle`, como en el [650](650-los-mundos-del-valle.md) |

- **Lo decide el servidor, para todos a la vez.** Pone `data-mundo` en la página antes de pintar, y de ahí sale qué valle en 3D se baja. Un nombre que no existe da el de la familia y deja un aviso en el registro.
- **Nada se queda a medias en los aparatos**: el mapa entra en la huella de la versión, así que al cambiar se piden de nuevo las hojas y los módulos. Las fotos también, porque llevan su huella.
- **Quien ya había escogido se queda con lo suyo**: su cookie vence al orden de la lista.
- **Las pruebas de siempre siguen con el valle de siempre** (`servidor_prueba.py` y `test_api.py` ponen `MUNDO=valle` si nadie dice otra cosa): es el único que tiene dibujo, y muchas lo miden. El reino tiene las suyas: `el_reino.mjs`, `la_subida.mjs`, `la_foto_fija.mjs` y `elegir_mapa.mjs`, que parte del mapa de la familia.

## Cada aparato escoge el suyo
«Tu cuenta» → Apariencia, **«Mapa»**: una tarjeta por mapa, con su foto y su nombre. Lo pidió el dueño después de probar el reino. Es de cada aparato, como el tema; quien no escoge ve el de la familia, también en la tele y en las visitas.

![«Mapa» a 1920 y a 390, en claro y en oscuro](../pulido-visual/656/el-selector.webp)
![El cambio, en la computadora y en el teléfono](../pulido-visual/656/el-cambio.webp)

- **El orden**: `?mundo=` en la pestaña, luego lo que escogió el aparato y, al final, el servidor.
- **Va en una cookie**, `__Host-mapa`, con el nombre del mapa y nada más: así el servidor ya sabe cuál es antes de mandar la página, y no se ve ni un instante la foto del otro. Es la única fuente; en `localStorage` no se guarda. No da ningún permiso ni queda en la auditoría. Si falta o trae otra cosa, sale el de la familia.
- **La pone el servidor** (`POST /api/mapa`) y no la página, porque Safari borra a los siete días las que escribe una página. Vale también para un lector y con `SOLO_LECTURA`.
- **Cada mapa tiene su propio `?v=`** (`server.py: version_de`), así que cada foto tiene una dirección por mapa y ninguna caché puede dar la de otro. Lo que se pide sin versión depende de la cookie y lo dice (`Vary: Cookie`).
- **El cambio no corta**: se cierran las nubes, la página nueva se pinta ya debajo de ellas y se abren cuando el valle está puesto (`nubes.js`). Mientras se cierran se va adelantando lo que hará falta. Con «Ninguno», directo; sin red, no se mueve nada y se dice.
- Las nubes son tres piezas modeladas, una por luz (`valle3d/nubes.json`, `fuente/nubarron.js`), y las tarjetas, dos fotos (`mapas.json`). Las revela `mapas.py`.
- **Un mapa nuevo es una línea en `static/mapa.js: MAPAS` y su foto**, `mapa-<nombre>.webp`: la tarjeta, la cookie, el servidor y lo que se baja salen de ahí. Lo suyo se busca por su nombre: `valle-3d-<nombre>.js`, `<nombre>.bin` y la carpeta `<nombre>/`. Con ocho mapas, las tarjetas siguen cabiendo.
- **Uno que aún se está haciendo lleva `obra: true`** en su línea: se ve solo con `?mundo=<nombre>`, no sale en Apariencia y `/api/mapa` lo rechaza. Sus fotos son las del valle hasta que tenga las suyas, y sin 3D se ve el dibujo (`data-obra`). Se quita al terminarlo. Hoy, el mundo remendado.

## Lo que cada mapa retrata distinto
Las fotos del reino están en `app/static/reino/`, **con el mismo nombre** que las de siempre. Quien pide `foto-vista-dia.webp?v=…` recibe la del mapa de esa versión y, si ahí no hay, la de siempre (`server.py: Libro.send_static_file`). Las del valle no se tocan ni se borran: hacen falta para volver.

`static/reino/medidas.css` lleva lo que mide otra cosa porque sale de su propia foto (las láminas del libro y las capas de «El pueblo»). El servidor lo añade al final de los estilos.

## Donde no hay 3D
Con «Esenciales», «Ninguno», ahorro de datos o sin tarjeta gráfica se veía el dibujo, que es de **otra montaña**. En el reino se ve su foto a la hora que es, la misma con la que se espera al 3D, y encima lo que es de cada libro:

![La portada, el teléfono, la tele y la película, sin 3D](../pulido-visual/656/sin-3d.webp)

- **«Tú» en su sitio del camino** según el saldo, y el camino encendido hasta él. El recorrido, metro a metro, está en `foto-camino.js`; lo escribe `valle3d/fija.py` a partir del mismo camino del 3D.
- Las cifras de los campamentos, los letreros y sus botones son los del 3D (`rotulos-3d.js`, que antes vivía dentro de `paisaje-3d.js`).
- Vale en la portada, la tele, la película y el Modo ambiental. Con «Ninguno», quieta.
- El valle de siempre se queda con su dibujo, sin cambios.

Es una excepción a «el paisaje no se convierte en imágenes» (67c): dibujar el reino en SVG sería hacer otra montaña entera para quien no puede ver la buena.

## Las fotos, todas de una vez
```bash
cd valle3d
MUNDO=reino node todas.mjs <carpeta> --a-la-vez 2     # los PNG de todas las listas; más o menos una hora
MUNDO=reino python3 todas.py <carpeta> [--mira]       # los revela y guarda solo los que cambian
```

- `todas.mjs` recorre las listas con su herramienta (`--de tomas,libro` para unas pocas). `todas.py` revela sobre una copia, compara con la foto de siempre y **guarda solo la que cambia**.
- **Una toma que en un mapa pide otro encuadre** va en `tomas-<mapa>.json`, por su nombre: solo lo que cambia. Las fotos que se mueven, en `vivas-<mapa>.json`.
- `SOLO='<nombre>'` repite una sola toma, y `todas.py … --solo laminas.py`, un solo paso.
- **Un oso de la familia, el pino, el trencito o un farol, solos sobre fondo liso, son los mismos en los dos mapas** y no se copian, aunque al repetirlos caigan un punto más allá (`todas.py: IGUALES`).
- **Se miran una por una.** Es lo que más tiempo lleva y lo que no se puede saltar.

### Seis fallos que salieron al repetirlas
- **El guía ya no levantaba los brazos al celebrar**: desde el 546 lleva siempre algo en la mano. En una foto se pide con `enAlto`.
- **Un oso salía a medio gesto del de la foto anterior**: los gestos se enlazan desde el 641. Ahora cada toma lo pone antes en otra hora.
- **Dos listas con piezas del mismo nombre se confundían** (la caja de los recuerdos y la del correo): cada lista mira primero las suyas (`retrato.js: SUYA`).
- **Una toma que no dice cuánto se ha subido heredaba la altura de la anterior**, y «Tú» podía cruzarse delante. Si no lo dice, todo.
- **La lámina del tren salía sin tren**, solo con el humo: desde el 631 los vagones se dibujan en una pieza que cuelga aparte. Con `capas`, `postales.mjs` pone cada uno por su lado.
- **El faro y el molino salían con la foto de antes del paseo**, porque dos listas usan el mismo nombre. Los de hoy son los de `orilla.json`; `todas.mjs` ya no pide los otros.

En las fotos del valle de hoy se repitió solo lo que estaba mal; lo demás es lo mismo que había.

Y seis de encuadre, porque en el reino las cosas están en otro sitio: el mes de la flor y el árbol familiar del Anuario salían sin su árbol rosado, el cartero le tapaba la cara a la abuela en el diario, el perro y los pericos quedaban cortados o muy lejos, y el claro de «el mirador», en las dos cumbres, caía entre la escuela y las ruinas: en el reino está más arriba, junto a la cascada (`cumbres.mjs`). En la postal de «la estación», un pino pegado a la cámara tapaba la orilla.

### Cuántas son y cuánto pesan
**640 fotos, 43.8 MB** en el repositorio, además de las 979 de siempre. Cada quien baja solo las de su mapa y solo las que mira. Al abrir la app por primera vez, comprimido, con 52 compras:

| Baja al abrir | El valle | El reino |
|---|---|---|
| Computadora (1920), con 3D | 2,784 KB | 2,988 KB |
| Teléfono (390), con 3D | 2,689 KB | 2,892 KB |
| Computadora, sin 3D | 1,895 KB | 2,158 KB |
| Teléfono, sin 3D | 1,852 KB | 2,069 KB |

Con 3D, lo de más es la peña ya esculpida (99 KB) y su código. Sin 3D, la foto fija y el camino encendido en vez del dibujo.

## Lo que se escoge se ve
En el reino, escoger el tejado de «Mi casa» no cambiaba nada: la pizarra no hacía caso del color. Al buscar si pasaba en otro sitio salieron más.

- **El tejado**: pizarra azul (la de siempre), café y verde pino, distintas de día, de tarde y de noche. La primera opción se llama «Azul» en el reino y «Barro» en el valle; lo guardado es lo mismo (`barro`), así que cada quien conserva su elección al cambiar de mapa. (`calles.js: LAJAS`, `casa.js`)
- **La ropa de «Mi osito»**: en el reino, los nueve colores del músico daban la misma foto, y el «Azul» del cartero salía vino. (`osos.js: tinte`, `reino/ropa-mundo.js`)
- **«La de siempre»**: su muestra y la puerta de esa casa llevan el color que ese vecino usa en cada mapa. (`ositos-familia.js: EN_EL_REINO`)
- **El fotógrafo del árbol de las estaciones** seguía con la ropa del valle: `fotos.py` lo pegaba antes de revelarlo. Es la foto de más.
- Las paredes, el patio, la mascota y los nombres de las casas ya cambiaban bien. La casa por dentro no tiene nada que escoger.

## Ninguna cara tapada en las fotos
Veintiuna fotos se repitieron **en los dos mapas**, porque a alguien le tapaban la cara el portal, un farol, unas chispas u otro oso:

![Las veintiuna, valle y reino, y los tejados](../pulido-visual/656/las-caras-y-los-tejados.webp)

- Las dos del mercado de diciembre, las tres del Año Nuevo, las cuatro del álbum (el perro pasa ahora por el claro), la del millón (el rótulo del pan parecía un segundo sombrero) y la de la ardilla (la cola parecía un gorro).
- Y las que encontró la medida nueva: el día del niño, el halving, el café, los juegos, los músicos, la primera posada, las perseidas y tres fondos de pantalla. En la de los músicos, la maestra baila de espaldas: es la pareja que gira.
- **La medida**: `CARAS=1 node postales.mjs <lista> <carpeta>` dice en cada foto a quién le tapa la cara algo, cuánto y qué. `CARAS=0.12` es más estricto. Lo transparente (chispas, chorros de agua) no lo cuenta: eso se mira.
- Solo cambia la cámara o el momento de la foto. Las escenas de la app son las mismas.

## Por donde sube «Tú», nada cruzado
Se midió el camino entero de cada mapa, cada 25 cm y a cinco anchos. Había cuatro cosas mal, ninguna en el valle:

![Antes y después: el toldo, la entrada de la calle y la mano del mundo remendado](../pulido-visual/656/la-calle.webp)

- **El toldo del metro 175**: el tercer puesto del mercado quedaba debajo de la subida y su toldo la atravesaba, a la altura de la barriga de «Tú». Entre la calle y la subida solo caben dos puestos: el amarillo se separó del muro y el verde se mudó al patio de arriba, al otro lado del pozo. Se probó cada medio metro de la calle y en todos los giros, y no hay otro sitio. (`reino/casas.js: mercado`, `patio`)
- **La entrada de la calle, en el metro 93**: la primera losa colgaba en el aire. Ahora hay dos gradas de lado a lado y su base. (`reino/ladera.js: gradas`)
- **Los pies**: las losas de la calle son 28 cm más altas que las del prado, y «Tú», el perro y sus huellas iban medio hundidos en ellas. `mundo.js: PISA` dice cuánto más alto se pisa en cada metro; en los otros dos mapas, nada.
- **La espuma de la cascada** invadía la subida en el metro 179. La caída termina ahora sobre el pasto. (`reino/cascada.js`)
- **En el mundo remendado**, el dorso de la mano que descansa salía metro y medio por encima del camino y «Tú» la cruzaba con las piernas dentro. El camino va cavado también en ella. (`remiendo/moldes.js`)
- Ninguna foto enseña de cerca el puesto que se mudó ni ese patio, así que no se repitió ninguna.

## El río se hundía
Al sacar las fotos seguidas, la boca del río en la laguna salía cortada, y más cortada en cada una. **Pasaba también en la app, en los dos mapas**: cada vez que el valle se arma otra vez en la misma página (al volver de la película, la tele o el Modo ambiental), `camino.js: rio` hundía el último tramo en la misma lista de puntos con que se hace el terreno. Ahora trabaja sobre una copia. La primera vez se ve como antes.

## El paraguas
De la revisión del 655: a cuatro vecinos **el palo del paraguas les cruzaba la cara**, y atravesaba el ala de los sombreros. Vale para los dos mapas.

![Antes y después](../pulido-visual/656/el-paraguas.webp)

- La mano lo lleva hacia afuera, el palo sube por un lado de la mejilla y la copa, más alta y un poco más ancha, libra la gorra, el sombrero y el moño. (`enseres-ano.js: paraguas`, `gestos.js: TOMA.parasol`)
- Con la copa más arriba se tapaban entre ellos, así que en la lluvia cada quien tiene otro sitio: se les ve la cara a los siete desde la portada, la plaza y el teléfono. La osezna va junto a la abuela, con el palo entre las dos.
- También el último viaje con aguacero y las seis fotos donde sale (la época lluviosa, el mes, la familia y la lámina del libro). En las fotos es el mismo de la plaza: `"que": "mano:paraguas"`.
- **`caras.mjs` no lo había visto** porque escondía lo que llevan en la mano y en la cabeza, que se dibuja junto en una pieza aparte. Ya cuenta.

## La hamaca de la siesta
Colgaba tan alto que le tapaba media cara a la abuela en la portada. Cuelga 65 cm más abajo y ella se paró un poco más atrás: el osezno, al levantarse, ya no la roza.

## El letrero de la parada, sin barra y sin 3D
Salió al correr las pruebas grandes con el reino de mapa principal.

![Antes y después: el letrero en la foto, en «Todo junto» y el patio del pozo](../pulido-visual/656/el-letrero-y-el-puesto.webp)

- **En «Todo junto», en un teléfono, el letrero y el botón de la plaza quedaban fuera de la pantalla, por arriba.** Pasaba en todos los mapas y desde antes: se colocaban según la barra de pestañas, que ahí no existe. Ahora van por encima de «Anotar compra», y la cámara deja abajo el mismo sitio que con la barra. (`rotulos-3d.js: pie`, `letreroAlPie`)
- **Donde se ve la foto del reino, el poste le tapaba la cara al globero.** En la foto no está plantado y sube hasta que caben sus letras. Si llega a la plaza va al claro de la derecha, y las letras tampoco le pasan por encima. (`foto-fija.js: caja('globero')`)

## Cómo se comprueba
- `node tests/elegir_mapa.mjs`: las tarjetas (también con ocho mapas y uno en obra), ir y volver, la cookie, qué fotos se piden, la entrada sin sesión, sin red, con «Ninguno», y que las nubes lo tapan todo a cada tamaño.
- `node tests/cada_opcion_se_ve.mjs`: en cada mapa abre «Mi casa» y «Mi osito», retrata cada opción (la casa, con sus cuatro luces) y comprueba que no hay dos iguales, que cada muestra es del color de su foto y que el tejado de siempre se llama como se ve. Recorre toda la lista de mapas: el mundo remendado enseña hoy las fotos del valle y dice «Barro»; el día que tenga las suyas, con el tejado azul, la prueba pedirá el nombre. Con las fotos de antes falla en el tejado.
- `node tests/un_mapa_en_todas_partes.mjs`: con el 3D encendido, la tele, el Modo ambiental y su pantalla son del mapa que escogió el aparato, con sus fotos y sin bajar nada del otro; una visita ve el de la familia.
- `node tests/la_foto_fija.mjs`: sin 3D, cada tamaño ve la foto de su hora; ni el dibujo ni un byte del 3D; «Tú» sube con el saldo; la tele y la película van con ella; y, en doce tamaños con barra y sin ella, el letrero sale entero y no le tapa la cara al globero. También con una lectura que tarda: la foto queda lista antes que el libro y «Tú» sale igual. El 26 de diciembre falló en `main` por eso: cuando el valle se dibuja por adelantado (`valle-inicial.js`), nadie avisaba con `libro:montana`, y ni el 3D ni la foto se enteraban de que ya había saldo.
- `node tests/nada_flota.mjs`: en los tres mapas, armarlo otra vez en la misma página da las mismas piezas, nada cruza el camino entre uno y tres metros de alto y «Tú» lo pisa por encima. Con el toldo de antes falla.
- `tests/test_api.py`: cada mapa sirve su foto, lo que no cambia sale de la carpeta de siempre, nada se escapa de ella, y un nombre que no existe da el de la familia.
- `node valle3d/caras.mjs --todo` en todas las escenas, con el paraguas y los sombreros ya contados: solo queda la fila de la calabiuza, que pasa por delante del músico. La lluvia y la siesta, también en el reino.
- `node valle3d/movimiento.mjs --reales 1/1` de la lluvia y la siesta: nadie se encima ni salta.
- Las fotos, miradas por parejas, la de hoy junto a la del reino: [los lugares](../pulido-visual/656/parejas-lugares.webp), [el calendario](../pulido-visual/656/parejas-calendario.webp) y [los sellos](../pulido-visual/656/parejas-sellos.webp). La foto fija no tiene pareja.
- **Con el reino de mapa principal**, las pruebas grandes que miran el valle: `MUNDO=reino node tests/tele_3d.mjs` y `MUNDO=reino node tests/pelicula_3d.mjs`, que ya van en el CI.
- **`test_ui` se queda en el valle.** Se corrió entera con el reino: 85 de sus 124 bloques pasan igual. De los otros 39, uno fue por tiempo y 38 miden el dibujo (estrellas, gallinas, gestos de «Tú»…), que en el reino no se ve porque está la foto. Con el dibujo a la vista, los 39 pasan.
- **Aquí no se puede probar** un iPhone ni una tele de verdad.
