# Libro DCA — contexto para Claude

App familiar para registrar compras DCA de Bitcoin, con el precio en vivo y una montaña ilustrada cuya altura es el saldo. Dueño: Daf3r (El Salvador, habla español, prefiere respuestas **concisas y directas**; usa Windows en su PC y entra al servidor por `ssh vultr`).

Aquí va lo que hace falta siempre: las reglas vigentes y qué leer antes de tocar cada parte. Lo demás está en `docs/`. Mantén este archivo por debajo de 40 KB: el detalle de un campamento va en su documento y su línea en [docs/indice.md](docs/indice.md), no aquí.

## Índice de docs/
El mapa completo, documento por documento, está en [docs/indice.md](docs/indice.md). **Antes de tocar una parte, lee lo suyo.** Si dos documentos no coinciden, manda el más reciente; si un documento y el código no coinciden, manda el código.

| Vas a tocar | Lee antes |
|---|---|
| La escena, el arranque, el desplazamiento o una animación | [escena.md](docs/escena.md) (con las reglas completas) y [rendimiento.md](docs/rendimiento.md) (**una pieza 3D nueva**: su última sección, y el [920](docs/campamentos/920-el-valle-no-repite-cuentas.md)); la calidad automática, [506](docs/campamentos/506-abrir-mas-rapido.md) |
| El motor WebGL (`motor.js`, `sierra.js`, `macizo.js`, `relieve.js`) | [72](docs/campamentos/72-motor-y-sierra.md), [73](docs/campamentos/73-la-sierra.md), [74](docs/campamentos/74-el-macizo.md), [437, la luz](docs/campamentos/437-la-luz-del-valle.md) |
| El valle en 3D, un guion de la plaza o una fiesta en 3D | [438](docs/campamentos/438-el-valle-en-3d.md), [los guiones](docs/valle-3d-guiones.md), [467](docs/campamentos/467-de-una-escena-a-otra-a-pie.md) (cómo caminan), [468](docs/campamentos/468-detalles-vivos.md) (animales, luces, nieve y todo lo que depende de la hora exacta), [LEEME](valle3d/LEEME.md) |
| El color del suelo, la luna, las estrellas, un apagón, la laguna en verano o el adorno de las tarjetas | [530](docs/campamentos/530-verde-en-invierno-dorado-en-verano.md) a [535](docs/campamentos/535-los-menus-cambian-con-la-estacion.md) |
| La isla del faro, la cueva, la vista desde la cumbre, la playa o la montaña que sigue | [550](docs/campamentos/550-la-isla-del-faro.md) a [555](docs/campamentos/555-la-montana-que-sigue.md) |
| **Un mapa**: empezar uno, tocarlo o darlo por terminado | [mapas.md](docs/mapas.md): las reglas para todos, lo que trae cada uno, los topes y en qué va |
| El reino, otro mapa del valle, algo que cambia de un mapa a otro o lo que se ve sin 3D | [650](docs/campamentos/650-los-mundos-del-valle.md) a [659](docs/campamentos/659-el-paisaje-del-reino.md); lo que comparten los mapas, [660](docs/campamentos/660-lo-que-comparten-los-mapas.md); el mundo remendado, de [661](docs/campamentos/661-el-mundo-remendado-en-pie.md) a [669](docs/campamentos/669-las-fiestas-remendadas.md) y [692](docs/campamentos/692-el-remendado-encendido.md) |
| La montaña tortuga, el cuarto mapa | [830](docs/campamentos/830-la-montana-tortuga-en-pie.md) a [859](docs/campamentos/859-la-tortuga-entra-al-selector.md) (Fluffy y los nombres, el [841](docs/campamentos/841-fluffy-la-cria.md)) y su [encargo](docs/pulido-visual/mapa-tortuga/README.md) |
| Las islas del cielo, el quinto mapa | [900](docs/campamentos/900-islas-del-cielo.md) a [905](docs/campamentos/905-las-islas-pulidas.md) |
| Los tres osos de la cumbre cuando andan por el valle | [670](docs/campamentos/670-los-tres-hermanos.md) a [686](docs/campamentos/686-los-tres-en-el-remendado.md); los cinco en la plaza, [941](docs/campamentos/941-los-cinco-en-la-plaza.md) |
| Los diez vecinos del reino, sus ratos, su fiesta de meta o el portal de diciembre | [720](docs/campamentos/720-los-diez-del-reino.md) a [727](docs/campamentos/727-lo-que-se-midio-de-los-diez.md) |
| Puppy, el cachorrito de peluche que cocina, la cena de los tres o su cocina | [730](docs/campamentos/730-puppy-en-su-archivo.md) a [736](docs/campamentos/736-lo-que-se-midio-de-puppy.md) |
| La ropa de los hermanos, el hermano más chico, el almuerzo, la cena, la noche, el tablado de la cumbre, o cómo caminan y juegan los cinco, y dónde está Puppy a cada hora | [760](docs/campamentos/760-la-ropa-de-verdad-y-el-mas-chico.md) a [768](docs/campamentos/768-puppy-a-la-vista-todo-el-dia.md) |
| La maqueta, o lo que se ve por detrás de la montaña y de las casas | [620](docs/campamentos/620-el-valle-por-los-doce-lados.md) a [623](docs/campamentos/623-la-maqueta-ligera.md) |
| La textura de una pieza, la luz según la hora, los ríos, el paisaje de lejos, los trenes o lo que se ve de cerca | [869](docs/campamentos/869-nada-liso.md) (cómo se le da textura a algo), [870](docs/campamentos/870-los-osos-sin-plastico.md), [872](docs/campamentos/872-la-luz-sigue-la-hora.md), del [873](docs/campamentos/873-el-paisaje-del-valle.md) al [876](docs/campamentos/876-los-tres-trenes.md) y [878](docs/campamentos/878-lo-que-seguia-liso.md) |
| El sonido del valle, el valle a solas o la cámara del Modo ambiental | [465](docs/campamentos/465-el-valle-suena.md), [87](docs/campamentos/87-ambiente.md) |
| Un paseo (gato, teleférico o globo), la franja de cada pestaña o cómo viaja la cámara | [560](docs/campamentos/560-a-la-altura-del-gato.md) a [563](docs/campamentos/563-las-pestanas-son-lugares.md) |
| Una foto del valle (`foto-*.webp`), un osito suelto o un objeto pequeño de la interfaz | [441](docs/campamentos/441-la-app-con-el-valle-en-3d.md), [496](docs/campamentos/496-los-objetos-de-las-tarjetas.md), [500](docs/campamentos/500-lo-que-quedaba-dibujado.md) |
| La montaña, la cumbre o la bandera | [21-montana](docs/campamentos/21-montana-asentada.md), con sus tres rondas de «Decidido» |
| «Tú», los osos de la cumbre o los vecinos | [691](docs/campamentos/691-tu-de-cada-mapa.md) (cómo va vestido en cada mapa y qué lleva en la mochila), [31](docs/campamentos/31-tu-sube-como-oso.md), [47](docs/campamentos/47-los-osos-de-la-cumbre.md), [48](docs/campamentos/48-tu-con-mas-gestos.md), [35](docs/campamentos/35-pueblo-de-los-osos.md), [52](docs/campamentos/52-vecinos-con-oficio.md) |
| El dibujo, la ropa, los gestos o el motor de los osos | [435, el pueblo](docs/campamentos/435-osos-del-valle.md), [436, la montaña](docs/campamentos/436-los-cuatro-de-la-montana.md) |
| Qué se mueve en el valle y cuándo | [51, el director](docs/campamentos/51-el-director-del-valle.md), [39b, el tempo](docs/campamentos/39b-el-tempo.md) |
| Fiestas, temporadas, historias o visitas del pueblo | [40](docs/campamentos/40-el-dia-entero-del-pueblo.md) a [44](docs/campamentos/44-lluvia-y-verano.md), [53c](docs/campamentos/53c-historias-de-varios-dias.md), [54](docs/campamentos/54-la-memoria-del-dia.md), [55](docs/campamentos/55-encuentros-raros.md); en 3D, del 580 al [585](docs/campamentos/585-el-cine-proyecta-tu-pelicula.md) |
| La escuela, la talla de los oseznos, la pizarra, las cartas, el osito de cada quien o la casa por dentro | [570](docs/campamentos/570-los-oseznos-crecen.md) a [575](docs/campamentos/575-tu-casa-por-dentro.md) |
| Una meta: paradas, etapas o cumbres | [258, paradas](docs/campamentos/258-paradas-a-tu-ritmo.md), [21-etapas](docs/campamentos/21-etapas-mas-cercanas.md), [83](docs/campamentos/83-mapa-de-metas.md), [494, sus fotos](docs/campamentos/494-metas-y-pueblo-en-3d.md), [522, dónde quedó cada función](docs/campamentos/522-el-menu-repartido.md) |
| Los vecinos que llegan con las etapas, sus casas, las obras de cada seis paradas o el árbol de los años | [630](docs/campamentos/630-el-plano-del-pueblo.md) a [637](docs/campamentos/637-quien-llego-y-quien-sigue.md) |
| Cómo camina, mira o se asienta un oso, o el paso de una escena a otra | [641](docs/campamentos/641-los-osos-con-peso.md), [645](docs/campamentos/645-de-una-escena-a-otra-sin-rozarse.md) y [649](docs/campamentos/649-el-cierre-con-el-pueblo-nuevo.md) |
| Abrir o cerrar una ventana, cambiar de pestaña, una curva o un tiempo de la interfaz | [640](docs/campamentos/640-que-se-mueve-y-como.md) (qué se midió), [642](docs/campamentos/642-una-sola-manera-de-abrir.md) a [644](docs/campamentos/644-lo-que-cambia-sin-brincar.md), [646](docs/campamentos/646-cuatro-curvas-con-nombre.md), [647](docs/campamentos/647-de-una-pestana-a-otra.md) y [648](docs/campamentos/648-de-la-entrada-al-valle.md) |
| La orilla del lago, sus lugares, sus letreros o las paradas | [516](docs/campamentos/516-la-escala-y-el-orden.md) a [522](docs/campamentos/522-el-menu-repartido.md) |
| Los animales del valle o el gato escondido | [610](docs/campamentos/610-los-animales-sueltos.md), [600](docs/campamentos/600-donde-esta-el-gato.md) |
| La rockola, la pesca, un clip, la foto del día o los stickers | [601](docs/campamentos/601-la-rockola-del-pueblo.md) a [606](docs/campamentos/606-pesca-en-la-laguna.md) |
| La entrada y su portón | [507](docs/campamentos/507-el-porton-se-abre.md) |
| Lo que pasa al guardar una compra (el recibo, la cámara, los faroles), el compañero, la acampada o el cartero | [521](docs/campamentos/521-al-guardar-una-compra.md) y [509](docs/campamentos/509-cada-farol-una-semana.md) a [514](docs/campamentos/514-el-cartero-trae-los-avisos.md) |
| El calendario para imprimir | [508](docs/campamentos/508-el-calendario-para-imprimir.md) |
| La celebración o la fiesta del hito | [59](docs/campamentos/59-la-fiesta-del-hito.md) |
| La hoja de anotar, el dinero o la ubicación de los sats | [24-precio](docs/campamentos/24-precio-de-la-compra.md), [70](docs/campamentos/70-metodo-de-compra.md), [63](docs/campamentos/63-anotar-y-buscar.md) |
| Qué va en cada pestaña y en qué orden | [502, Resumen](docs/campamentos/502-el-resumen-de-un-vistazo.md), [503, Gráficos](docs/campamentos/503-como-va-lo-que-compre.md), [504, Historia](docs/campamentos/504-lo-que-hemos-vivido.md), [505, Movimientos](docs/campamentos/505-que-anote-y-donde-esta.md) |
| Reglas de negocio o un aviso push | [interfaz.md](docs/interfaz.md) |
| Corregir, anular o deshacer un movimiento, una copia CSV, un respaldo o el equipo compartido | [769](docs/campamentos/769-integridad-del-libro.md) a [771](docs/campamentos/771-cuentas-y-sesiones.md) |
| Gráficos u Observatorio | [03](docs/campamentos/03-grafico.md), [85](docs/campamentos/85-observatorio.md), [241](docs/campamentos/241-lectura-del-libro.md), [464](docs/campamentos/464-graficos-dentro-del-valle.md) (los que van dentro del valle), [515](docs/campamentos/515-resultado-es-un-lago.md) («Resultado»), [590](docs/campamentos/590-la-luna-del-halving.md) a [592](docs/campamentos/592-los-farolitos-del-lago.md) (la luna, el reloj y los farolitos), [497](docs/campamentos/497-la-red-y-el-observatorio-en-3d.md) |
| Historia, álbum o Anuario | [57-58](docs/campamentos/57-58-tu-historia-a-miles.md), [84](docs/campamentos/84-album-del-valle.md), [493, la Galería](docs/campamentos/493-la-galeria-en-3d.md), [498](docs/campamentos/498-sellos-anuario-y-calendario-en-3d.md) |
| Un botón, una tarjeta, el dock o «Tu cuenta» | [64](docs/campamentos/64-un-solo-material.md), [68](docs/campamentos/68-diseno-pro.md), [69](docs/campamentos/69-los-osos-pro.md), [62](docs/campamentos/62-menus.md), [71](docs/campamentos/71-pulido-de-las-pestanas.md) |
| La portada (qué va arriba), su letrero del prado o los números de las banderas | [695](docs/campamentos/695-la-portada-despejada.md) a [699](docs/campamentos/699-la-portada-revisada.md) |
| La tele | [680, el letrero](docs/campamentos/680-la-tele-despejada.md), [681, el vuelo de la compra](docs/campamentos/681-el-vuelo-de-la-compra.md), [682, la meta](docs/campamentos/682-al-llegar-a-una-meta.md), [683, el cartero](docs/campamentos/683-el-cartero-de-cada-hora.md), [684, en las fiestas](docs/campamentos/684-el-letrero-en-las-fiestas.md), [685, en cada mapa](docs/campamentos/685-el-letrero-en-cada-mapa.md), [686, sin 3D](docs/campamentos/686-el-letrero-sin-3d.md), [687, la montaña crece](docs/campamentos/687-la-montana-crece.md), [710, el encuadre y el cartel del paseo](docs/campamentos/710-la-tele-de-mas-lejos.md), [711, los Reyes](docs/campamentos/711-cinco-arreglos.md), [495, con el valle en 3D](docs/campamentos/495-el-modo-tv-en-3d.md), [21b](docs/campamentos/21b-tele-de-la-sala.md), [D](docs/campamentos/D-pantalla-grande-1080.md), [24-tele](docs/campamentos/24-pulido-final-a-tele.md), [89](docs/campamentos/89-el-valle-en-la-sala.md), [800 a 806, en vivo](docs/campamentos/802-la-camara-del-tiempo.md) (la cámara del tiempo, los programas de cada diez minutos y su parrilla), [807, a dónde mira](docs/campamentos/807-la-tele-va-a-donde-pasan-las-cosas.md), [809, el recuerdo](docs/campamentos/809-el-saldo-vuelve-atras.md) (el saldo vuelve atrás; decidido), [810, todo el día en la PC](docs/campamentos/810-la-tele-todo-el-dia.md), [811, un rato con alguien](docs/campamentos/811-un-rato-con-alguien.md), [813, las tomas](docs/campamentos/813-las-tomas-de-la-tele.md), [814, el cielo del reino](docs/campamentos/814-el-cielo-del-reino.md) |
| Las invitaciones a ver el valle | [263](docs/campamentos/263-visitas-al-valle.md) |
| El nodo, un TXID o la campana | [60](docs/campamentos/60-el-nodo.md), [464](docs/campamentos/464-graficos-dentro-del-valle.md) (el tren de los bloques) |
| El servidor, la base, el acceso, el despliegue o el CI | [operacion.md](docs/operacion.md), [08](docs/campamentos/08-datos-sistema-sesiones-herramientas.md), [61](docs/campamentos/61-pruebas-rapidas.md) |

## Stack
- **Servidor**, `app/server.py`: Flask y SQLite (WAL, `synchronous=FULL`), gunicorn con 2 workers × 4 hilos. Cuentas en `auth.py` y `usuarios.py`; avisos en `push.py` (envío), `avisos.py` (servicio programado) y `ritmo.py` (las mismas reglas que `lib.js`); `backup.py`, `salud.py`, `importar.py` y `recorte.py` (quita comentarios al servir). La lista de rutas con permisos y validaciones está en [docs/operacion.md](docs/operacion.md).
- **Cliente**, `app/static/`: módulos ES **sin paso de build** (unos 190 archivos). `app.js` es la entrada, `lib.js` las cuentas puras (JSDoc revisado por `tsc`), `montana.js` la escena SVG, `cielo.js` la hora y el calendario, y los `arte-*.js` funciones que devuelven SVG como texto.
- **Dos motores para el paisaje dibujado**, el que se ve con el 3D apagado o sin él. Con «todos» los efectos y GPU, PixiJS 8 pinta la sierra y la roca en un lienzo y a los vecinos del pueblo en otro. La tele, la película, «Esenciales», «Ninguno», el ahorro de datos y los aparatos sin aceleración usan solo SVG. **Un cambio de paisaje se mira en los dos**: `?motor=pixi` y `?motor=svg`.
- **El valle en 3D viene encendido donde hay tarjeta gráfica** (portada, tele, película, Modo ambiental y visitas). Se monta sobre la escena SVG, que se queda de respaldo; mientras llega se ve una foto suya. Se cambia en «Tu cuenta» → Apariencia, o con `?valle=3d` y `?valle=2d`; `?motor=…` pide el dibujo. Las pruebas del CI no tienen tarjeta y ven el dibujo: una de 3D lo pide. [438, 499]
- **Dos librerías, generadas**: `pixi-valle.js` desde `motor/` (`npm ci --prefix motor && npm run build --prefix motor`) y `valle-3d.js`, `valle-3d-reino.js` y `reino.bin` (Three.js) desde `valle3d/` (`npm ci --prefix valle3d` y, dentro, `node compilar.mjs --app`). No se editan a mano; el CI comprueba que corresponden a su fuente. No hay instalación en producción.
- **Estilos**: `tipos.css`, `styles.css` y `/inicio.css`, que el servidor saca de `styles.css` (`recorte.estilos_apertura`) para pintar la portada antes. La entrada carga solo `/entrada.css`, que también sale de ahí (`estilos_entrada`). [507] Las reglas nuevas van **antes** de `:root { --fin-estilos: 1; }`, que debe seguir siendo la última.
- **Antes de pintar** (`<head>`): `tema.js`, `accesibilidad.js`, `efectos.js`, `cielo.js` (con `blocking="render"`) y `errores.js` son scripts clásicos.
- PWA instalable. `sw.js` es solo para avisos push: **sin evento `fetch` ni caché**. **Cero llamadas a terceros** desde el navegador; las de precio pasan por `_get_json` en el servidor (las pruebas lo simulan).
- **Docker**: servicios `app`, `backup` y `avisos`, endurecidos; la app publica solo `127.0.0.1:18082`.

## Módulos de `app.js`
- `estado.js` tiene `$`, `S` (estado), `R` (resumen; **solo se reasigna con `fijarR`**), `api()` y `esAdmin`. **No importa de otros módulos de la app**, solo de `lib.js`.
- Las importaciones entre módulos son cíclicas a propósito. Por eso, en el nivel superior de un módulo usa solo `$()` y `S`/`R`; lo de otros módulos, dentro de una función.
- El servidor pone `?v=<hash>` a todas las importaciones, también a `import './x.js'`. Sin él, el navegador cargaría el módulo dos veces.

## Reglas permanentes
Valen para cualquier cambio. Entre corchetes, el campamento con el detalle. El texto largo, con ejemplos y excepciones, está en [docs/reglas-completas.md](docs/reglas-completas.md).

**Producto**
- La app **informa y nunca recomienda**: sin «compra ahora» ni colores de alarma.
- **Privacidad de la familia**: nada de «quién abrió y cuándo». La entrada no enseña ningún dato (`/api/estado` solo da `{abierto}`; el nombre de la montaña nunca sale ahí). El aparato recuerda preferencias, nunca datos (`localStorage` siempre con try/catch).
- **Voz del lector**: a quien solo mira (`vozLibro()`) no se le tutea en nada que hable del saldo («Saldo del libro»). Un texto fijo con «tu…» lleva su otra forma en `data-libro` o `data-libro-aria`; uno armado en JS recibe `libro`. «Tu cuenta» y el libro de cumbre se quedan con «tú». [17, 20]
- **Ganancia neutra**: verde o rojo solo dentro de `.rep-ganancia` o con `html[data-ganancia="color"]`. [17]
- **Tres clases de meta**, que no se mezclan:
  - *Parada*: la meta cercana, calculada con tu ritmo (unas dos semanas). Es la del Resumen, la orilla y la hoja de anotar. [258]
  - *Etapa*: la escalera permanente (100k; cada 250k hasta 2.5M; cada 500k hasta 5M; cada 1M hasta 10M; y así ×10). [21-etapas]
  - *Campamento*: las banderas de la montaña, potencias de 10. La cima es la siguiente por encima del saldo.
- **La fiesta del hito** es una vez por etapa; la marca la guarda el servidor. Al cruzar varias se celebra la destacada (campamento > principal > intermedia). [59]
- **Un solo lenguaje para los controles** [16-pulido-2, 64, 68]:
  - El naranja relleno es solo para la acción («Anotar compra», «Guardar») y para lo tuyo en los dibujos.
  - Lo elegido en un selector se marca con una píldora de tinta (`background: var(--txt); color: var(--fondo)`); en el dock, con el farol.
  - Hay tres niveles de botón: la acción, `.secundario` y `.enlace`. Uno nuevo usa uno de los tres.
  - El bronce (`--bronce`) es el color del nodo y de nada más.
- «Hoy» es siempre el de `America/El_Salvador` (`lib.hoyISO`), en el servidor y en el navegador.
- **«Qué hay de nuevo»** (`cambios.js`): si el cambio se ve, una entrada **arriba** de `CAMBIOS` con 3 a 6 frases sin tecnicismos. Su `id` se compara como texto y debe quedar por encima del último. La tarjeta enseña solo `CAMBIOS[0]` y cabe entera en 360×640. Lo que solo ve el admin no lleva entrada.

**Código y servir**
- **Sin paso de build y sin librerías nuevas** en el navegador o la imagen. Las únicas excepciones son Pixi y Three. Las de desarrollo van en `tests/package.json`, a versión exacta.
- **CSP estricta, sin scripts ni estilos en línea**: solo CSSOM (`el.style.x =`) y SVG generado por JS. **Nunca `style` en línea, tampoco dentro de un SVG**: los retrasos van por clase o `:nth-child`. Imágenes solo de `'self'`.
- Un módulo que se importa al abrir lleva su `modulepreload` en `index.html` (y en `login.html` si lo usa); `test_api` comprueba que no falta ni sobra. Lo que se usa poco se pide al abrirlo, con `import(url.href)` y su versión.
- Un icono nuevo: su `<symbol>` en el sprite de `index.html` **y** en el de `guia.html`, idénticos, y su nombre en `ICONOS`. Un color o icono nuevo se añade también a la guía.
- Una tarjeta nueva usa `--tarjeta-radio`, `--tarjeta-relleno` y título Fraunces de 20 px, y entra en la lista del material de `styles.css`. Lo que aún no tiene nada ocupa un renglón, no una tarjeta vacía. [64]
- Un observador de tamaño que redibuje algo cuyo alto sale del dibujo repinta en el cuadro siguiente (`mercado.js: alCuadro`). Un observador puede entregar varios avisos juntos: **usa el último, no el primero**.
- Lo que escribe una persona entra siempre con `textContent`.
- Las fechas AAAA-MM-DD **se comparan como texto, nunca con `Math.max`** (da `NaN`). El saldo principal y el valor nunca se abrevian.
- **Ninguna escritura se repite sola.** `api()` reintenta solo lecturas; tras una desconexión se consulta si se guardó (`/api/envios/estado`).
- El diagrama Mermaid del README se mantiene al día con la arquitectura.

**Efectos, movimiento y accesibilidad**
- `html[data-efectos]` vale `todos`, `esenciales` o `ninguno`. **Ningún módulo mira `prefers-reduced-motion` directamente**: usa `movimiento.js`.
- **Un adorno de ambiente lleva la clase `efecto-ambiente`** (solo con «todos»). Lo que acompaña a una acción se ve también con «esenciales»; con «ninguno», el estado final. [01]
- **El tempo**: lo que vive en la escena usa `--t-gesto`, `--t-accion` o `--t-ambiente`, con su pausa dentro del ciclo. La interfaz no los usa: es rápida. Si alargas una animación, alarga también el temporizador de JS que la retira. [39b]
- **Mejores animaciones y mejor flujo en todo** (el dueño, 24 dic 2026: «tenemos que tener mejores animaciones en todo y mejor flujo para todo como tal»). Nada aparece ni se corta de golpe: lo que se mueve arranca y frena suave, una cosa lleva a la otra (la cámara, la ventana, el gesto) y nunca hace esperar. Se mira en una tira de cuadros, también la interfaz.
- **Solo se anima `transform` y `opacity`.** Sin `mix-blend-mode`, `backdrop-filter` ni desenfoques nuevos.
- **El foco se mueve en el mismo toque**, nunca dentro de un `requestAnimationFrame`: un cuadro después se lo quita a quien ya se movió, y su tecla se pierde. Lo que sí espera al cuadro es el desplazamiento.
- WCAG 2.1 AA, zonas de toque de 48 px (`--toque`), foco visible y nunca tapado por el dock ni la mini cabecera, `aria-hidden` en lo decorativo. Nada interactivo dentro de un `role="img"`. Los atajos de teclado se pueden apagar.

**Escena y arte** (texto completo, con medidas, al final de [docs/escena.md](docs/escena.md))
- **La forma de la montaña no cambia**: en el dibujo no se tocan `rnd()` ni el orden en que se gasta; lo nuevo usa su `azar(n)` con semilla. En el reino, la forma es la de `reino/forma.js` y tampoco se toca. La cumbre y la bandera de la meta no se reabren.
- **Todo tallado**: nada sobresale contra el cielo (en el reino, solo la bandera, las torres y los libros), un solo símbolo por campamento, rótulos limpios sin cajas. El arte va en funciones puras que devuelven SVG como texto.
- Si cambias cómo se arma el trazo `d` del sendero, cambia igual `tramos` (`montana.js: medidor`).
- Los colores van por variables que mueve `cielo.js` según la hora: **nada se redibuja al cambiar de hora**, salvo las excepciones de docs/escena.md (`libro:turno`, `libro:dia`, `libro:cohetes`, `libro:carpa`).
- **Lo de otra temporada no se dibuja ese día** (`montana.js: fueraDeTemporada`): una pieza de temporada nueva se añade ahí. [30]
- **El director reparte el movimiento del valle** (`cielo.js: FOCOS` y `AMBIENTALES`): un actor principal a la vez (dos desde 1100 px) y hasta tres ambientales lentos. Nada depende de si se compró, salvo la fiesta del hito y las tazas de la cumbre. [51, 59, 56]
- **Topes**: 1100 nodos la escena, 300 el valle, 46 los osos, 24 animaciones a la vista en la tele y 400 nodos cada dibujo de «Tu historia» (con 10,000 compras). Una fecha nueva declara lo que pesa en `tests/banco_rendimiento.mjs` (`declara`).
- **Escena por capas** (`montana.js: enCapas`): en cada fotograma solo cambia `transform` u `opacity` de una capa o de un elemento HTML; mover un `<g>` dentro de un SVG repinta todo en Safari. Lo que cruza el valle va en su propio `<svg>` pequeño.
- **Una animación infinita corre solo cuando su pieza se ve** y se para al deslizar. Una sola escena viva a la vez. [38b]
- **El paisaje no se convierte en imágenes** (medido y decidido en el 67c), con una excepción: en el reino, donde no hay 3D se ve su foto con «Tú» y las cifras encima. [656]
- **El mapa que ve la familia es el primero de `static/mapa.js: MAPAS`**, la única lista (el servidor la lee de ahí); cada aparato puede escoger otro en Apariencia, y eso va en una cookie, nunca en `localStorage`. Uno sin terminar lleva `obra: true` y se ve solo con `?mundo=`. Lo que un mapa retrata distinto va en `static/<mapa>/` con el mismo nombre: una foto nueva que enseñe el valle se hace en los tres (`valle3d/todas.mjs` y `todas.py`). [656]
- **El saldo de la tele nunca toca la montaña** (8 px de aire, con cualquier saldo). Si se rompe, se arregla el saldo, no la montaña. [24-tele]
- Para probar otra hora o día: `localStorage` `libro.hora` (decimal) y `libro.dia` (AAAA-MM-DD). Las pruebas fijan siempre `libro.hora`. El velo nocturno, de 22:00 a 5:00, cambia los colores: para juzgarlos de noche usa las 20.

**El valle en 3D y sus fotos** [438, 441, 496, 500]
- **Nada nuevo se dibuja en SVG** (lo pidió el dueño: toda la app en 3D). Un lugar o una escena es una foto del valle; un osito, un retrato (`osito()`); un objeto pequeño, una pieza (`<i class="pz pz-…">`). En SVG quedan los iconos de un trazo, las líneas de los gráficos y el respaldo. La lista está en [docs/todo-en-3d.md](docs/todo-en-3d.md).
- **Todos los osos son blancos.** El guía lleva overol azul marino, dos tirantes rojos cruzados atrás, una florecita y su parche, descalzo; el de la camisita, **solo un camisón celeste, sin botones ni nada abajo**; el chiquitín y el más chico van sin ropa. [760] La ropa y los objetos van con lo que pasa y se miran por todos los lados: nada que parezca pegado encima.
- **Puppy y el más chico son parte del grupo**: van con los tres hermanos en todos los mapas, también en los que vengan, y de 4:30 a 22:00 Puppy nunca falta más de dos minutos. [768]
- Quién manda en la plaza: la meta cruzada, el turno del calendario, el ánimo del precio, la vida diaria. El precio nunca afea el valle. De 22:00 a 4:30 la plaza descansa.
- **Todo sale del reloj**: a la misma hora, todos los aparatos ven lo mismo y no se guarda nada. `cielo.js: hora()` cambia cada minuto; los segundos los da `dia-3d.js: desdeLasDoce`. [468]
- **El sonido empieza siempre apagado** y no se recuerda. Jueves y Viernes Santo, sin campana ni música. Un momento nuevo que suene va en `escenas-sonoras.js` y, si es fiesta, en `FIESTA` de `director-camara.js`. [465]
- **Todo modelo o escena en 3D se revisa en imagen antes de darlo por hecho** (lo pidió el dueño): por seis lados, de cerca y en su escena, con la lista de [LEEME](valle3d/LEEME.md), «Revisión de un modelo». **Y siempre en movimiento** (24 dic 2026): parejo, sin saltos y sin deformarse; lo mide `node valle3d/movimiento.mjs --fino <momento>` y se mira en una tira de cuadros. [546]
- **Condición para entrar a `main`** (el dueño, 24 dic 2026): «todo el modelaje o cosas 3d debe quedar de buena forma no deben quedar como osos encima o raros, etc. el movimiento de las manos acorde». En cada escena se miran varios momentos, de principio a fin: ningún oso encima ni dentro de otro o de un objeto, tampoco al cruzarse; nada raro, flotando ni hundido; las manos hacen lo que hace el oso, y todo se mueve parejo. Los cuatro puntos, en [LEEME](valle3d/LEEME.md). [546]
- **Nada liso** (el dueño, 29 dic 2026): ninguna pieza 3D nueva entra sin la textura de lo que es, a la fuerza media; solo la piel de los osos va lisa. Y cada pieza se repasa hasta tres veces antes de enseñarla. [LEEME](valle3d/LEEME.md), «Revisión de un modelo». [869]
- **Un solo sombrero por oso**: quien ya lleva algo en la cabeza (gorro de cocina, gorra, sombrero, moño) no se pone otro encima.
- **Nadie le tapa la cara a otro** ni comparte sitio. Un guion nuevo lleva su ficha en `docs/valle-3d-guiones.md`.
- Una foto se hace con `valle3d/postales.mjs`, `retratos.mjs` o `lugares.mjs` y `fotos.py`, y su toma se guarda en su lista `.json`. Un `background:` con id pisa la foto: usa `background-color`.

**Datos y servidor**
- **Migraciones** (hoy 32): una nueva AL FINAL con el número siguiente, **idempotente** y con su prueba. Nunca se editan ni reordenan las anteriores. [08]
- **Paridad Python ↔ JS**: `ritmo.py` repite reglas de `lib.js`, y la ubicación de los sats está en los dos lados. Si cambias una, cambia la otra (`test_api` las compara).
- Borrar una compra o un traslado es **anular** (`anulada_ts`; no se desanula, se vuelve a anotar). Una wallet se archiva. Ninguna wallet queda en negativo. [70]
- La auditoría es de solo añadir, va en la misma transacción que el cambio y **nunca guarda secretos** ni el texto de una carta. Los textos sellados no viajan.
- **Roles**: el dueño es admin; la familia, lectores. Lo decide el servidor (`before_request`), no la interfaz: `libro.rol` no da ningún permiso.
- Una escritura lleva la cabecera `X-Libro: 1`. Un lector recibe 403 salvo en lo suyo. Límite de 120 por cuenta y minuto (`LIMITE_ESCRITURAS`).
- Un pase de visita da acceso **solo al paisaje**, sin cifras; en la base va solo su hash. [263]
- La dirección del nodo (`MEMPOOL_URL`) nunca va en el repo.
- Push solo a Apple, Google, Mozilla y Windows (`push._HOST_PUSH`), y fuera del horario de cada aparato no suena. El histórico y el push van en segundo plano, **nunca dentro del request**.

**Pruebas (lo que muerde)**
- `test_ui`: **cada bloque es un título y, justo debajo, `await bloque(async () => { … });`**, porque el CI lo reparte por partes. Las pruebas viejas corren en «todo junto» (`libro.pestanas = todo`); **una nueva elige antes su pestaña**. [14]
- Cierra «Qué hay de nuevo» al entrar. Lee con `innerText` (`textContent` trae también las formas cortas ocultas).
- Usa los ayudantes que ya hay: `verVista`, `ponerFecha`, `editarFila`, `abrirFiltros`, `abrirFechas`, `masAjustes`, `vigilarPiezas`. Abre `#ley-det` antes de tocar la leyenda.
- Una prueba que simule una base vieja borra también su fila de `esquema`.
- Las expediciones (`tests/segunda_base.mjs`) viven en el 12 dic 2026: `new Date()` y los datos son de ese día, así que no caducan. Si una compara fechas con el servidor, abre su página con `diaReal: true`; si necesita otra semana, con `hoy: 'AAAA-MM-DD'`. El valle en 3D se pide con `config: { tresd: '3d' }`: sin tarjeta gráfica (el CI) sale el dibujo, y `?motor=` también lo pide. [499]
- Espera por una condición, no por un tiempo fijo. Si algo falla solo en paralelo, repítelo solo antes de tocar la prueba.

## Definición de terminado (regla del dueño, para todo campamento nuevo)
El dueño pidió que **todo quede bien en teléfono y en escritorio, y optimizado**. Un cambio no está terminado hasta cumplir todo esto:
- **Todos los tamaños**: capturas a 320, 390, 768, 1440 y 2560 px, en claro y oscuro, de día y de noche, con letra grande, alto contraste, teléfono acostado (844×390) y los tres niveles de efectos. Si algo no cabe en el teléfono, se diseña una versión propia.
- **Optimizado**: el Lighthouse móvil de la app no baja (mediana de 93 en el CI el 21 dic 2026; mínimo 70). Si se toca la escena, el arranque o el desplazamiento, se mide antes y después.
- **Verificado por completo**: `node tests/verificar_todo.mjs` en verde, más capturas reales de lo nuevo. Lo que no se puede probar aquí (iPhone real, tele real) se dice y se le pide al dueño antes de desplegar.
- **Documentado**: `CAMBIOS` si hay algo visible, su documento en `docs/campamentos/` y su línea en [docs/indice.md](docs/indice.md).

## Cómo se prueba y el CI
Preparar: `npm ci --prefix tests` y `npx --prefix tests playwright install chromium`. El detalle, en [docs/operacion.md](docs/operacion.md), «Pruebas rápidas».

```bash
node tests/verificar_todo.mjs          # todo a la vez; el banco y Lighthouse, solos al final
node tests/verificar_todo.mjs rapidas  # lo de menos de un minuto
node tests/verificar_todo.mjs ui:2/6   # una parte suelta: ui, axe, barrido, pestanas, banco, lighthouse…
BLOQUE='campamento 72:' node tests/test_ui.mjs   # un solo bloque
```

- Sueltas: `python tests/test_api.py`, `node tests/test_lib.mjs`, `cd tests && npx tsc -p tsconfig.json`, `npx --prefix tests biome check app/static tests` (0 avisos).
- `tests/servidor_prueba.py <puerto> <escenario>` levanta la app con datos ficticios (`hoy`, `anio`, `largo`, `ballena`, `milbtc`, `mil`, `miles`, `vacio`, `sinprecio`, `sinhist`…) y las cuentas Daf3r (admin) y Ana (lectora).
- **CI** (`.github/workflows/`): `pruebas.yml` en cada PR y en `main`; `semanal.yml`, los lunes, con el barrido completo; `version.yml`. Los trabajos «Dependencias» y «Regresión visual» son informativos. Un push nuevo cancela la corrida anterior: **agrupa los cambios**. Una prueba suelta nueva se apunta en `tests/expediciones.mjs` con lo que tarda, no en el flujo.
- Aquí no se puede probar: iPhone y tele reales, Safari de iOS, el envío real de push, Caddy ni Cloudflare. El recorrido pendiente está en [docs/pruebas-aparatos.md](docs/pruebas-aparatos.md).

## Producción (completo en [docs/operacion.md](docs/operacion.md), «Producción»)
- Vultr, Ubuntu 24.04, host `remesafam-vpn`; carpeta `~/libro-dca-selfhost`, datos en `./data` (uid 1000). Caddy publica `dca.polarzero.dev` → `127.0.0.1:18082`, con proxy de Cloudflare. Protege el login propio más una regla de límite para todo lo que empieza por `/api/login`. El 443 solo acepta IPs de Cloudflare.
- En el mismo servidor, **no tocar**: RemesaFam, Vaultwarden (127.0.0.1:18081), AdGuard, wg-easy.
- `data/vapid_private.pem` **no se borra**: si no, todos tendrían que reactivar los avisos.
- Emergencia: `SOLO_LECTURA=1` en el entorno de `app` deja todo en solo mirar.
- Desplegar lo hace el dueño, con su propio comando: **no se le pasan los pasos** (lo pidió el 25 dic 2026); se le dice qué entró a `main` y si su CI está en verde. De referencia, el orden es:

```bash
docker compose exec backup python backup.py
export VERSION_GIT=$(git rev-parse --short HEAD); docker compose up -d --build
DOMINIO=dca.polarzero.dev bash scripts/verificar-despliegue.sh
```

- Cuentas: `docker compose exec app python usuarios.py crear|clave|activar|desactivar|cerrar-sesiones|desbloquear|listar`.

## Decidido y descartado
Lo marcado «Decidido … no se vuelve a preguntar» en un documento **no se vuelve a preguntar**. El porqué de cada idea está en [docs/decisiones-roadmap.md](docs/decisiones-roadmap.md) y la lista completa en [docs/pendientes.md](docs/pendientes.md). Criterio del dueño, en este orden: la experiencia manda; informar sin recomendar; privacidad de la familia; la escena sigue lo real; simple de mantener.

**No volver a proponer:**
- *Producto*: passkeys, glosario o mini ayuda, cambio obligatorio de la contraseña generada, botón «Compartir resumen», resumen por correo, escenarios de precio, compra programada, comisiones exactas por compra, «precios clave» o sugerir dónde comprar, avisos de precio fijados por el usuario, «Si me pasa algo», «Esta va por…», gracias de vuelta a las piedritas, «Pregúntale al libro», alcancías por etiqueta, histograma de precios, mapa de calor, sierra de precios, hoja como balanza.
- *Interfaz*: «Anotar» que se encoge, abrir con el último saldo guardado, la lista al lado en tablet, alerta a Discord de los respaldos.
- *Escena*: bandera de la cumbre a elegir, bolas de fuego de Nejapa, rueda de agosto, Izalco humeante, clima real de la ciudad, «todo se puede tocar», sombras de nube, carreta, cielo en WebGL, nieve en partículas, parallax por `animation-timeline`.

**Descartado en noviembre y hecho después.** Está en la app y no es un error: el Anuario, el cuaderno de avistamientos, la cubierta de privacidad, los sonidos, el presupuesto por mes, las postales, los patos, las golondrinas, el arcoíris, el cafetal, las alfombras de Semana Santa, la carga de módulos al pedirlos (`import(url.href)`) y `content-visibility`.

## Estado (24 dic 2026)
- **En qué va todo, y lo que sigue: [docs/ESTADO.md](docs/ESTADO.md)**, una página. Se pone al día al cerrar cada lote.
- El dueño aprobó [cien ideas](docs/proxima-version.md) y pidió los PR por lotes: uno por lote y una sesión por lote. **Cada lote se mezcla en `main`, con su CI en verde, antes de abrir la sesión del siguiente**; cómo, en ESTADO.md. En la lista, cada idea hecha lleva su campamento. Los cuatro primeros lotes van del 464 al 501; el quinto, las cuatro pestañas, del 502 al 505, el sexto, del 506 al 508, el séptimo, del 509 al 515, el octavo, la orilla, del 516 al 522, el noveno, del 530 al 535, el doce, del 570 al 575, el trece, del 540 al 546, el catorce, del 580 al 585, el quince, del 590 al 592, el dieciséis, del 600 al 614, el décimo, del 550 al 555, el once, la cámara y los paseos, del 560 al 563, el diecisiete, la maqueta, del 620 al 623, el dieciocho, el pueblo que crece, del 630 al 637, y el diecinueve, las animaciones y el flujo, del 640 al 649.
- El paisaje redibujado (`docs/pulido-visual/valle-nuevo/`) está en pausa: el dueño prefiere la escena de hoy, mejorada.
- El dueño usa la app sobre todo en un monitor de 1920 × 1080: lo nuevo se mira primero ahí y después en el teléfono.
- PR de Dependabot abiertos: #20 y #21 (acciones de GitHub) y #22 (Playwright 1.65), ya superado porque el repositorio usa una versión más nueva.
- Lo que solo puede hacer el dueño (iPhone, tele, Cloudflare, restauración de ensayo) está en [docs/pendientes.md](docs/pendientes.md).

## Cuidado
- Nunca subir `.env`, `data/` ni la base `libro.db`.
- La app escucha solo en localhost, detrás de Caddy y Cloudflare. No publicar el puerto.
