# Campamento 50 · Cambios grandes al paisaje (2 dic 2026, Fable)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Antes: [22C](22c-valle-de-verdad.md) (el pueblo delante y la regla de composición que aquí se toca), [34b](34b-pulido-del-pueblo.md) y [35b](35b-pulido-iglesia-paisaje-bajo.md) (las casas, la iglesia y el paisaje bajo), [65b](65b-revision-visual-de-partida.md) (la crítica de partida: «el pueblo es una esquina», «el lago, pequeño y vacío», «el pueblo bajo el velo»), [66](66-plan-y-reparto-despues-del-53.md) (la fila del 50) y [67b](67b-pulido-general-de-fable.md) («Para Opus»: lo que pedía composición).

**Qué es.** Las cuatro ideas aprobadas del plan («La vida del valle», ids 205, 206, 207 y 209), hechas enteras. El dueño pidió un paisaje «cool y moderno», nada minimalista y **nada montado**, y dio libertad para decidir sin pedir visto bueno: todo lo decidido está abajo, con su motivo. La forma de la montaña (`rnd()`), la cumbre y la bandera no se tocan; todo se ve igual para quien anota y para quien solo mira; nada depende de las compras.

En la misma tanda, por encargo del dueño a media sesión, se pulieron **el nodo**, **los menús** y la respuesta al tocar de la app: van al final («Además del paisaje»), en sus propios commits.

## Lo hecho

### 1. La plaza de verdad: kiosko y ceiba (205) · todos los tamaños
- **El kiosko** (`arte-pueblo.js: geoKiosko`, y su dibujo en `pueblo`): en su propio sitio, **entre el atrio de la iglesia y el árbol** (`anchoKiosko`: 10 unidades en el teléfono y acostado, 13 en lo demás). Zócalo de piedra de ocho lados (tres a la vista) con su grada, cuatro pilares blancos con baranda y arcos, tejado de ocho aguas **verde botella** con linterna y remate; de noche, su foco bajo el tejado y su charco de luz. Va **al fondo de la plaza**: la gente se para delante, como delante de una casa (no entra en `lug.ocupado`). Si el sendero deja poco sitio encima, se encoge (hasta un 70 %).
- **La ceiba es el árbol de la plaza** (en el sitio del maquilishuat): tronco claro y recto con sus gambas al pie y dos ramas tendidas, copa ancha y chata en dos pisos facetados. Mide lo que deja el sendero (de 15 a 26 unidades; la torre de la iglesia, 37). En Navidad **deja su sitio al pino**, como hacía el árbol de antes. La rama del tecolote (`lug.rama`) va ahora en su copa.
- **El maquilishuat se muda a la terraza de atrás** (`sit.maqui`), al final de la fila de casas: sigue poniéndose rosado en febrero, y ya no desaparece en Navidad.
- **El núcleo de la plaza no cambió de sitios**: el árbol (o el pino), los dos faroles, los oseznos, las gallinas, el asta y el nacimiento se miden desde `plaza.xr` (donde acaba el kiosko); el perro y la cruz de mayo siguen en la esquina del atrio (`plaza.x`). Así diciembre queda como estaba, con el kiosko a su izquierda.
- En escritorio el pueblo **gana hacia la izquierda** el ancho del kiosko (empieza a 14 px del borde, antes a 30 o más), la primera casa va un paso más cerca de la plaza y **el sitio del kiosko cede antes que una casa** (`sitiosPueblo` prueba 13, 11.5 y 10 unidades y se queda el más ancho que conserva todas las casas del frente): se conservan las mismas casas (dos en el teléfono, a 1440 y en la pantalla grande, donde el kiosko se queda en 10; tres a 1920, la última algo más chica).
- La descripción de la montaña dice «su plaza con un kiosko y una ceiba».

### 2. La orilla del lago, con vida (206) y el muelle (209) · solo pantallas anchas
- **El lago crece desde 1440 px** (`montana.js: geoLago`, `ancho`): de 120 px de medio ancho a un 11 % del ancho de la pantalla (158 px a 1440, 211 a 1920, 240 a 2560) y casi el doble de alto. **El bosque de las compras le abre un claro** (`bosque`: su ancho «se salta», como la marca de la salida; no se pierde ningún pino): antes los pinos tapaban la mitad de abajo.
- **`arte-valle.js: orillaLago`** (un grupo `.lago-orilla`, fuera de `.lago-nivel`: el agua baja en la seca, lo de la orilla no):
  - **El muelle** (desde 1920 px): de perfil, en la orilla izquierda, por delante del tule: tablado claro con su canto, pilotes y norays, **un farolito en la punta** (de noche, con halo y reflejo) y **dos cayucos amarrados**.
  - **La atarraya tendida** a secar en dos palos y **un cayuco varado**, en la orilla de delante (siempre: son cosas).
  - **El osezno de la caña** (`.lo-cana`): en la punta del muelle (a 1440, sin muelle, en la orilla), con su caña, el hilo y la boya roja. Sale por la tarde (15:00–17:30, si no llueve) y, los días sin escuela, también de 8:00 a 11:30.
  - **Los bañistas** del **Sábado de Gloria y el Domingo de Pascua** (10:00–16:00): tres oseznos con el agua al pecho, uno en su llanta. Los demás días ni se dibujan (`fueraDeTemporada`).
- El calendario, en `cielo.js: orillaDelLago` (`html[data-orilla]`, aparte de `data-valle`), con dos líneas en `COSTUMBRES` (`orilla`, `banistas`). **Todo quieto: 0 capas, 0 animaciones**; no pasa por el director.
- El teléfono y la tablet **no cargan un solo nodo** de esto.

### 3. El valle por encima del velo (207) · teléfonos bajos y acostado, por pestañas
- Por pestañas (el dock va debajo de la escena) y **sin franja de valle** (320×568, 360×640, 390×664, 844×390), el velo del pie tapaba la calle y los pies de los vecinos. Ahora **el velo es fino** (`montana.js: veloFino`: sin el primer velo, y el último mide el 2 % del alto en vez del 3.5 %) y **la calle sube 8 px** en el teléfono y 9 acostado (`sitiosPueblo`, `alza`).
- **La montaña y el sendero no se mueven** (la idea proponía subir el valle 70–90 px: a 320 px habría dejado la subida en 125 px). En «todo junto» nada cambia (decidido en el 22C: ahí flota «Anotar compra»).

## Decidido (Fable, 2 dic 2026; no se vuelve a preguntar)
- **El kiosko va a la izquierda del árbol, no a la derecha.** A la derecha, en diciembre, el nacimiento (17 unidades de ancho) lo tapaba o tapaba la primera casa con su corredor. A la izquierda, todo lo de Navidad queda igual que estaba y el kiosko se ve los doce meses. Se probó antes pegado a la nave con la teja de las casas (0 nodos): se confundía con la iglesia; por eso tiene **color propio** (+3 nodos).
- **La ceiba toma el sitio del árbol de la plaza y cede al pino en Navidad** (reabre «el maquilishuat es el árbol de la plaza» del 22C: la idea 205, aprobada después, pide la ceiba). Se probó la ceiba detrás del kiosko, además del maquilishuat: tres copas juntas en 80 px eran un borrón. En diciembre se ve el kiosko; la ceiba, desde el 7 de enero.
- **El maquilishuat no se pierde**: en la terraza de atrás, al final de la fila; donde no cabe después de la fila (el teléfono), se arrima a su última casa. Sin terraza (teléfonos bajos), no sale.
- **El kiosko no «ocupa»** (no está en `lug.ocupado`): es fondo, como las casas. Nadie del reparto cambió de sitio por él, y los oseznos conservan su corro. **La banda del domingo en el kiosko** (la idea la sugería) pide un turno nuevo: queda anotado su sitio (`lug.kiosko`) y la fila en el [65](65-arte-para-fable.md).
- **En escritorio, el sitio de la calle junto a la última casa no pasa de `xTope`** (menos lo que mide la mesa del recalentado del 25): con la fila más larga, quien se sentaba a su derecha quedaba bajo la marca de la salida del sendero.
- **El kiosko cede antes que una casa**: en la pantalla grande (`#tv`, el pueblo a ×1.35) el de 13 unidades se llevaba la segunda casa del frente, y con ella dos ventanas (una por persona con cuenta). Con 10 caben las dos.
- **La película del ascenso no cambia** (`veloFino` solo en la escena de la página): su anfitrión tiene su propio pie.
- **El lago más grande solo desde 1440 px**, y con un claro en el bosque: a 1× (el monitor del dueño) una caña o un muelle no se leían con el lago de 240 px medio tapado por pinos. De 1100 a 1439 px el lago es el de siempre.
- **El muelle, de perfil y a la izquierda**: el lago es un óvalo de 50 px de alto; un muelle «hacia dentro» medía 14 px. De perfil mide 100 px y se lee. A la izquierda no pisa a la garza de la tarde ni las vacas (a la derecha).
- **En la orilla, de la gente del pueblo no hay nadie**: el pescador (233) está en su cayuco hasta las 9:00 y después en el pueblo; ponerlo en la orilla sería verlo dos veces. Por eso el de la caña es **un osezno** (no es uno de los ocho vecinos con oficio) y lo demás son **cosas**. **El oso que lanza la atarraya al amanecer** (parte de la 206) queda fuera: es el pescador, y su sitio a esa hora es el cayuco (decisión abierta del 51, §5 del 66). Fila en el 65.
- **Los bañistas, el Sábado de Gloria y el Domingo de Pascua**, no el Jueves ni el Viernes (son los días de recogimiento del 42). El de la caña no sale esos dos días.
- **`data-orilla` aparte de `data-valle`**: las poses del 45 tienen pruebas con su texto exacto; no se tocan.
- **207 sin mover la montaña**: velo fino y 8 px de calle. Vale también para 390×664 (la pantalla de referencia del banco): no cambia un nodo ni la geometría del sendero, de «Tú» o de los osos.
- **Nada apagado**: las dos costumbres nuevas, en `true`.
- **«Qué hay de nuevo»**: `2026-12-zl` (cinco frases; resume también el pulso del nodo y los menús). Cabe a 360×640 sin desplazar: el diálogo mide 472 px (con letra grande, 542; `scrollHeight` = `clientHeight`). Con seis frases medía 646 y desplazaba: por eso son cinco.

## Lo que pesa (medido)
Banco `--rapido`, entero (390×664, mil compras; los 91 momentos del teléfono, los 51 de pantallas anchas y los 29 de la tele), en el mismo sandbox. **«Después» está medido; «antes» es lo medido menos lo que se añadió** (el banco entero de `origin/main` no se corrió aquí: tarda más de dos horas con la máquina cargada). La diferencia sí está medida en directo, contando los nodos de la escena en la base y en la rama (10 mar 2027, por pestañas, a mediodía): 320×568, 720 → 727; 390×664, 750 → 757; 844×390, 744 → 746; y el «día normal» del banco, 821 → 829. En pantallas anchas (la base a mediodía, la rama a las 16:00, con el osezno de la caña): 1440, 810 → 830; 1920, 821 → 845; 2560, 831 → 850.

| | Antes | Después | Tope |
|---|---|---|---|
| Teléfono, día normal (25 nov, 12:00) | 821 | **829** | 1100 |
| Teléfono, Nochebuena 21:00 | 889 | **897** | 1100 |
| Teléfono, el momento más cargado (la fiesta del hito en Nochebuena a las 23:55) | 970 | **978** | 1100 |
| Teléfono, valle (el más cargado) | 228 | **236** | 300 |
| Osos de la cumbre | 38 | 38 | 46 |
| 1440 px, el más cargado (31 dic) | 966 | **985** | 1100 |
| 1920 px, el más cargado (31 dic) | 983 | **1002** | 1100 |
| 2560 px, el más cargado (31 dic) | 978 | **997** | 1100 |
| La tele (1920×1080), el más cargado (Nochebuena, la cena) | 997 | **1016** | 1100 |
| La tele, animaciones a la vista (el peor caso) | 21 | 21 | 24 |

- **El teléfono: hasta +8 nodos en cada momento** (el kiosko, 3; el maquilishuat en la terraza, 5; la ceiba ocupa los cinco del árbol de antes; en las pantallas más chicas, algo menos). Por eso cada `declara` del banco sube 8.
- **Pantallas anchas: +11 a 1440 px y +19 desde 1920** sobre esos 8 (la orilla: madera, cascos, bordas, la red y su malla; el osezno de la caña con su vara, su hilo y su boya; el muelle con su tablado, el farolito, su halo y su reflejo). Los bañistas (+5) solo dos días al año.
- **Animaciones: ninguna nueva en la escena, por construcción** (nada de lo dibujado lleva animación ni capa propia; el banco entero queda dentro de su presupuesto por capa y de los 24 de la tele). No se comparó momento a momento con la base. El valle sigue con un actor principal.
- **Los casos nuevos del banco** (la orilla, solo en pantallas anchas: la tarde del osezno de la caña y los bañistas del Sábado de Gloria): 891 y 893 nodos a 1440; 913 y 915 a 1920; 907 y 909 a 2560; la tele con bañistas, 925 nodos y 14 animaciones a la vista.
- **0 nodos en el teléfono** de la orilla y del muelle (`test_lib` lo mira: `geoLago` solo da `ancho` desde 1440 px).
- La montaña no se movió: su `rnd()` se gasta antes de calcular el lago, y el bosque usa su propio azar.

**Lighthouse móvil** (el mismo guion del CI, en este sandbox; base y rama intercaladas): doce corridas de la app de cada lado (cuatro tandas de tres, base y rama una tras otra, sin nada más corriendo).

| | Las doce corridas | Mediana | Media |
|---|---|---|---|
| `origin/main` | 61 · 58 · 58 · 65 · 59 · 61 · 64 · 57 · 63 · 64 · 63 · 61 | **61** | 61.2 |
| esta rama (todo: paisaje, nodo, menús) | 60 · 58 · 62 · 56 · 54 · 63 · 63 · 60 · 59 · 66 · 63 · 60 | **60** | 60.3 |

Un punto de diferencia, dentro del ruido (la base va de 57 a 65 y la rama de 54 a 66): **no se ve una caída que se pueda atribuir**, pero tampoco se puede afirmar que sea cero. Las dos quedan bajo el mínimo del CI (70) en este sandbox, como ya pasaba con `main` ([66](66-plan-y-reparto-despues-del-53.md), §7). La entrada: 87–90 en los dos lados; accesibilidad y buenas prácticas, 100. **Lo decide el CI.**

## Fuera de los bloques propios (para quien integre)
- `arte-pueblo.js`: `sitiosPueblo` (`plaza.xr`, `altoK`, `maqui`, `xTope`, `alza`, el `x0` de escritorio y el paso de la primera casa), `lugaresPueblo` (todo lo del núcleo desde `xr`; `lug.kiosko`; `lug.rama` en la ceiba; el sitio de la calle acotado), `pueblo` (la función `plaza` recibe la pieza; el perro y la cruz de mayo desde `pz.x0`; el kiosko, la ceiba y el maquilishuat de la terraza). **El trazo `.v-ig-atrio` lleva también el zócalo del kiosko** (su primer subtrazo es el atrio).
- `montana.js`: `geoLago` (`ancho`), `lago` (la orilla), `bosque` (el claro), `fueraDeTemporada` (`.lo-banistas`), el velo fino y `alza`, el arranque del camino real (`xr`).
- `cielo.js`: `COSTUMBRES.orilla` y `.banistas`, `ORILLA`, `orillaDelLago`, `banistas`, `data-orilla`.
- `lib.js`: `textoValle`. `styles.css`: `.v-ceiba…`, `.v-ki-…`, `.lo-…`.
- Pruebas: `test_lib` (bloque «Campamento 50», 83 comprobaciones; y cuatro pruebas viejas al día: los árboles del 22B, el tecolote del 45 en la copa de la ceiba, el nacimiento del 36 desde `xr`), `test_ui` («pulido de la iglesia»: el atrio es el primer subtrazo y el maquilishuat tiene el pie en la terraza), el banco (`declara` + 8).

## Lo que queda fuera
- **La banda del domingo en el kiosko** y **el que lanza la atarraya al amanecer** (arriba): al 65.
- **El pueblo «es una esquina» en pantallas anchas** (65b): mejora (la plaza con kiosko y ceiba le da un centro, gana 16–26 px a la izquierda y el lago hace de contrapeso a la derecha), pero la recomposición entera (más ancho, otra salida del sendero) no se hizo: movería a todos los vecinos de todos los turnos.
- **208 y 123**: descartadas por el dueño; no se tocaron.

## Además del paisaje (misma tanda, commits aparte)
El dueño pidió, ya empezado el 50, pulir el nodo, los menús y la app («veo mucha simpleza: buscamos que sea intuitiva y bien pro, moderna»), buscando antes inspiración: el tablero, con sus fuentes y lo que se tomó de cada una, en [docs/pulido-visual/tablero-de-ideas-dic-2026.md](../pulido-visual/tablero-de-ideas-dic-2026.md).

**Lo que este encargo ampliado no llegó a tener** (por delante, para que no se lea de más):
- **El nodo**: cambió **solo la tarjeta** «Pulso de la red». La campana, el eco al abrir, el mil y **la tele** (la altura en el cielo y el camino de bloques) están como los dejó el 60.
- **Los menús**: es un pulido de material y de respuesta al tocar; en una captura quieta, el antes y el después del dock casi no se distinguen. No es un rediseño.
- **«Historia» y el resto de la app**: solo la respuesta al tocar. No se rediseñó ningún componente.

### El nodo: «Pulso de la red» con pulso (commit propio)
- **El pulso** (`lib.latidoUltimaHora`, `red.js`): bajo la regla de la última hora, una **línea de latidos de bronce** con un pico en el minuto de cada bloque, y **un punto vivo** en el último (late despacio, solo con «todos»: una animación de `transform` y `opacity`; con menos efectos, quieto).
- **El minutero**: diez cuentas, una por minuto desde el último bloque, con su nota («la red apunta a un bloque cada 10 min»: un dato de la red, no una opinión).
- **La emisión** (`lib.emisionRed`, pura, sale solo de la altura): cuántos BTC existen ya de los 21 millones, el tramo emitido con **una muesca por cada halving**, la recompensa de cada bloque y la era. No pide nada más al nodo.
- **Las fechas de la red** dicen su porcentaje recorrido.
- Sigue siendo bronce y solo informa (la prueba de adjetivos del 60 corre igual). La guía (`/guia`) enseña la tarjeta con lo nuevo.
- **Para que lo mire el dueño**: el minutero compara con «un bloque cada 10 min». Es un dato de la red (su objetivo), sin adjetivo ni color, pero roza el «no opinar sobre el ritmo» del 60: si no convence, se quita con borrar el párrafo `#red-min` de `index.html` y sus dos líneas de `red.js`.
- **Decidido**: no hay bandas de color en las comisiones ni «bloques que vienen» (dirían barato o caro, y piden más datos); las tres fichas se quedan iguales («ninguna destaca», 60). La tele no cambia.

### Los menús (commit propio)
- **El dock** con más cuerpo (velo de luz, filo, sombra en tres capas), la pestaña activa levantada un punto y **respuesta al tocar** (la pestaña y «Anotar» se hunden un punto, 110 ms). «Anotar», con volumen. Solo CSS: los tamaños de toque, las columnas del 62 y los colores del texto no cambian.
- **Decidido**: sin vidrio esmerilado (`backdrop-filter` está prohibido por rendimiento); sin que «Anotar» lata o brille (nada que presione).

### La app (commit propio)
- **Lo que se toca responde**: el botón secundario, «Guardar» y el selector de «Cómo ver tu historia» se hunden al pulsarlos; la flechita de «sigue» da un paso con el puntero; en escritorio, la fila de «Movimientos» bajo el puntero se marca.
- **Lo que no se hizo** (con honestidad): el rediseño a fondo de «Historia», de las tarjetas, de «Tu cuenta» y de las hojas. Mirados en capturas (390 y 1440, claro y oscuro), ya tienen jerarquía y material (64, 62, 57–58); lo que les falta no es de una tarde y pide su campamento, con capturas por componente y sus pruebas (`test_ui` tiene bloques enteros que fijan su geometría).

## Los commits, por área
En orden. **(a) Paisaje**: «Campamento 50 (1)», «(2)», «(3)», «(4)» y los dos últimos arreglos del paisaje. **(b) Nodo**: «Nodo: «Pulso de la red» con pulso…» y «Nodo: el punto vivo…». **(c) Menús**: «Menús: el dock…». **(d) App**: «App: lo que se toca responde…». Y uno de documentos.
- **No son del todo separables**: la entrada de `CAMBIOS` (`2026-12-zl`) y la línea del índice de `CLAUDE.md` van en «Campamento 50 (3)» y nombran también el nodo y los menús. Si se deja fuera un área, se quita su frase: «“Pulso de la red” ya tiene pulso: un latido por bloque.» (nodo) o «Los menús y los botones responden al tocarlos.» (menús y app), y su mención en el índice.
- (b), (c) y (d) tocan `styles.css` en bloques distintos (el del nodo, dentro de la sección `.red`; los otros dos, al final del archivo, cada uno con su cabecera).

## Verificado
En local, 2 dic 2026, con el estado final de la rama:
- **`test_lib`**: 1515 comprobaciones, en verde (95 nuevas: el bloque «Campamento 50» y el del pulido del nodo).
- **`test_ui`, por bloques** (`BLOQUE=…`, uno a uno), en verde: 22, 22B, 22C, pulido del pueblo, pulido de la iglesia, aurora y lago, 15B, 16, 17, 18, 20, 21B, 23, 30, 32, 34, 35, 36, 37, 39b (la tabla del tempo), 40, 41, 42, 43, 45, 49, 51, 52, 53C, 54, 55, 57, 59, 60, 62, 63, 64, D, 13C, teléfono acostado, mil compras e identidad (unas 1,500 comprobaciones de navegador). Los del pueblo en escritorio (40, 35, 36, 52, D, 53C, 49, 32, 45, 55 y los dos pulidos) se repitieron después del último cambio de composición. Tres fallaron a la primera y se arreglaron: «pulido de la iglesia» (la prueba medía el atrio con el zócalo del kiosko dentro y pedía el pie del maquilishuat en la calle), «40» (a 1440 px, la mesa del recalentado del 25 quedaba bajo la marca de la salida: el sitio de la calle se acotó) y «39b» (el punto vivo del nodo usaba una curva de los tempos de la escena).
- **axe**: 174 estados en claro y 174 en oscuro, sin violaciones.
- **El banco** (`--rapido`, entero): todos los topes en verde (ver «Lo que pesa»); nueve momentos pasaban de lo declarado y se repitieron en verde con el `declara` nuevo.
- **Biome** (0 avisos), **`tsc`**, **`comprobar_recorte`**: en verde.
- **`test_api`**: en verde hasta «Espacio en disco» (línea 1664), que falla solo en este sandbox, igual que en la base; lo de después no corre aquí (aquí no se tocó el servidor: solo `app/static`).
- **Capturas** (en el scratchpad de la sesión, `c50/final…`): 390×844, 768×1024, 1440×900, 1920×1080 y 2560×1440, en claro y oscuro, un día de diciembre, una tarde y una noche de marzo; 320×568, 390×664, 360×640 y 844×390 por pestañas; efectos «todos», «esenciales» y «ninguno»; letra grande con alto contraste; como lectora (la misma escena, nodo por nodo); el Sábado de Gloria; la tarjeta del nodo y el dock en claro y oscuro.

- **El barrido** `rapido` con los escenarios `hoy` y `anio`: 32 combinaciones, todo en orden.

**No se corrió aquí**: `test_ui` entero en sus seis partes (los bloques que no están en la lista), el barrido con los demás escenarios y por pestañas (`PESTANAS=1`), la regresión visual, `test_aleatorio` y `test_push_real`. Los confirma el CI.

**Sin probar aquí** (para el dueño): el iPhone de verdad («Medir este aparato» de día y de noche: la escena del teléfono pesa 8 nodos más y ninguna animación más), Safari/WebKit (el `<svg>` anidado de la línea de latidos con `vector-effect`, la propiedad `translate` de la flechita), y cómo se leen a tamaño real, en el monitor de 1920×1080, el osezno de la caña (unos 14 px) y el farolito del muelle.
