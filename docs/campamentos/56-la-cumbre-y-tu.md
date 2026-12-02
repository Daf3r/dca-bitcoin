# Campamento 56 · La cumbre y «Tú», a tu ritmo

*(Campamento 67b: la semana de la cumbre (271) ya tiene dibujo, `montana.js: objetoSemana`, en el sitio de las tazas; los regalos del 25, más grandes y al pie. Ver [67b](67b-pulido-general-de-fable.md).)*

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Plan v5 de «La vida del valle»: [39-50-la-vida-del-valle-plan.md](39-50-la-vida-del-valle-plan.md); el reparto del trabajo: [66](66-plan-y-reparto-despues-del-53.md) (**Opus hace la base con los dibujos que ya existen; lo que falte, a Fable**). Antes: [47](47-los-osos-de-la-cumbre.md) (los osos de la cumbre, lo plantado a su lado, tope de osos 46), [48](48-tu-con-mas-gestos.md) (`cielo.js: TU`, `html[data-tu]`, `lib.llevaTu`), [31](31-tu-sube-como-oso.md), [25](25-osos.md), [41](41-la-navidad-entera.md) (los regalos de la cumbre), [53C](53c-historias-de-varios-dias.md) (el globo que llega a la cumbre), [59](59-la-fiesta-del-hito.md) (la marca del servidor y quién ve la fiesta), [54](54-la-memoria-del-dia.md) y [55](55-encuentros-raros.md). Las ideas: `docs/pulido-visual/vida-del-valle/ideas_v5.py`, ids 267–272; el único dibujo de maqueta que hay para este campamento, el de las tazas (`c-tazas`), está en `scratchpad/vida5/js/cumbre.mjs` (no en los `.patch`).

## Lo hecho (1 dic 2026, solo la base)
*(67a, Fable: las tazas son ahora tazones con asa, más grandes y en racimo, y van primero **al pie de los osos** (delante, sobre la nieve limpia); el oso de nieve lleva su cara desde el 8 de diciembre (+1 nodo). Ver [67a](67a-pulido-de-fable.md).)*

**Todo quieto, todo de la fecha y de lo ya alcanzado**: no guarda nada en el aparato (salvo lo que ya se guardaba: las fiestas vistas del 59), no lee nada de la familia y ninguna animación nueva.

| Idea | Qué | Dónde | Dibujo |
|---|---|---|---|
| 267 · el baúl de la cumbre | Junto a los osos, **una sola cosa al día**: la más rara de las que tocan | `cielo.js: BAUL`, `baulDeLaCumbre(f, { tazas })`, `relevoDelBaul`; `montana.js: colocarOsos` dibuja solo esa (con su sitio de siempre) | Los de siempre (47, 41, 53C) |
| 268 · chocolate el día de una etapa | Tres tacitas junto a los osos hasta la medianoche | `lib.chocolateDelHito`, `celebracion.js: chocolateHoy`, `montana.js: tazasCumbre` | `c-tazas` de la maqueta v5, tal cual |
| 269 · el cordel de banderines | Un banderín por cada 25 compras, hasta doce | `lib.banderinesTu`, `llevaTu().banderines`, `.tu-carpa[data-banderines]` | **Sin dibujo**: solo la lógica (fila del 65) |
| 270 · la regla de oro | La escena de quien lleva 60 días sin anotar es la de quien anotó ayer, salvo lo alcanzado | `test_lib` y `test_ui` («campamento 56») | — |
| 271 · la semana de la cumbre | Lunes un libro, miércoles cartas, viernes un termo, domingo binoculares, los días libres | `cielo.js: BAUL` (las cuatro últimas filas) | **Sin dibujo**: el sitio queda libre (fila del 65) |
| 272 · las noches de «Tú» | Luna llena, tras la lluvia, lunes leyendo, jueves calcetines | `cielo.js: nocheDeTu`, `html[data-noche-tu]` | **Sin dibujo** (fila del 65) |

### 267 · El baúl: el orden de rareza
| Orden | Qué | Cuándo | Días de 2026 a 2100 |
|---|---|---|---|
| 1 | las tazas (268) | el día que una compra cruza una etapa por primera vez | — (una vez por etapa, en la vida del libro) |
| 2 | los regalos (41, 186) | el 25 de diciembre | 75 |
| 3 | el globo (53C, 242) | el martes que el globo llega a la cumbre (desde 2027) | 148 |
| 4 | la banderita (47, 190) | del 13 al 15 de septiembre | 225 |
| 5 | el oso de nieve (47, 185) | del 1 de diciembre al 6 de enero | 2,775 |
| 6 | el sombrero (47, 189) | marzo y abril (el CSS, de 10:00 a 15:00) | 4,575 |
| 7 | el paraguas (47, 26) | las tardes que llueve (la regla del 44; el CSS, de 13:00 a 18:00) | 9,128 |
| — | la semana (271) | los días que queda libre: lunes, miércoles, viernes y domingo | (no va por rareza) |

- **Se decide por día, nunca por hora**: lo de la hora lo sigue enseñando el CSS como antes, y al cambiar de día la escena se vuelve a dibujar (`libro:dia`). **Ningún repintado nuevo.**
- **Si lo que toca no cabe, ese día no sale nada** (no pasa al siguiente de la tabla).
- **El relevo del 24** (la 216 del 41): ese día van dibujados el oso de nieve y los regalos; a las 23:40 (`nb-doce`) llegan los regalos y el oso de nieve se aparta (CSS: `html[data-turno="nb-doce"] .osos[data-baul] ~ .c-plantado`). Uno a la vez, y el 24 pesa lo mismo que antes. Si el 24 son las tazas, se quedan hasta la medianoche y los regalos llegan ya el 25.
- **El sitio**: cada cosa conserva el suyo (el globo y los regalos, delante; lo clavado, a un lado, a la altura de los pies: el 47 decidió «nunca más abajo»). **Las tazas**, juntas: en pantallas anchas primero a la derecha de los osos (como en la maqueta), y si no, **pegadas a ellos, delante de sus pies** (pueden pisar su sombra; ni las tazas ni su vapor tocan el cuerpo de ningún oso), sobre la nieve, lejos del sendero y de los rótulos. En el teléfono la derecha se acaba enseguida (lo decía la idea): salen delante.
- `#m-osos[data-baul]` dice qué tocaba (`libre` si nada); `data-tazas` (`pegadas` o `aparte`), dónde fueron. Los lee el CSS y las pruebas.
- **Con `COSTUMBRES.baul` en `false`**, la cumbre de antes (todo lo plantado del día a la vez).

### 268 · Las tazas: cuándo y quién las ve
- **Cuándo**: con la marca de la fiesta del hito del servidor (`/api/fiesta`: la etapa cruzada **por primera vez** hoy; anular la compra la quita, editar o vender nunca la ponen). Así las tazas y el festejo nunca discrepan (una compra con fecha de otro día, o anular y volver a anotar, siguen la misma regla que la fiesta). **Hasta la medianoche** (`hoy`, como el farol).
- **Quién**: **toda la familia** (también quien solo mira y la tele), como la fiesta del 59: son de los osos de la cumbre (la familia), no de «Tú», y no dicen ninguna cifra. Si la etapa trae fiesta para todos (campamento o principal), las tazas esperan a que este aparato la haya visto (como el farol: no se adelantan); **la intermedia** no trae fiesta para todos (59), y sus tazas salen enseguida, quietas.
- **El halving no** (no es una compra). **La entrada no** (no sabe nada del libro). **La película no** (es otro día).
- Para probarlas sin anotar: `localStorage` `libro.chocolate` = 1 (como `libro.animo`). Lo usan el banco y las pruebas.

### 269 · Los banderines: lo que cuenta
Compras hechas (`resumen().nCompras`): una pausa de meses o una venta no quitan nada, y solo crece. **Las anuladas no cuentan** (anular corrige un error: esa compra no pasó), así que anular una puede quitar el último banderín, igual que su parche o su árbol de honor. Hasta doce (300 compras). Lo ven todos (como los parches: es lo alcanzado del libro); no va en la entrada ni en la película.

### 272 · Las noches de «Tú»
`nocheDeTu(f, h)`, solo mientras acampa (22:00–5:00, la pose `carpa` del 48), una a la vez: `luna` (la noche de luna llena) > `lluvia` (la noche después de una tarde de lluvia) > `leyendo` (la noche del lunes) > `calcetines` (la del jueves). La noche es la de su fecha (de 0:00 a 5:00, la del día antes). Va en su propio atributo (`html[data-noche-tu]`), **no en `data-tu`**: el director, el mapa del día y el banco leen `data-tu` y no cambian. Sin dibujo, el CSS no enseña nada todavía; la luz de la carpa no cambia nunca.

### Las líneas de `COSTUMBRES`
| Línea | Qué apaga (con `false`, como antes) |
|---|---|
| `baul: true` | el baúl: con `false`, todo lo plantado del día a la vez (la cumbre del 47) |
| `chocolate: true` | las tazas del día de una etapa |
| `banderines: true` | los banderines del cordel (aún sin dibujo) |
| `semanaCumbre: true` | la semana de la cumbre (aún sin dibujo) |
| `nochesTu: true` | las noches de «Tú» (aún sin dibujo) |

«Qué hay de nuevo»: `2026-12-zg` (cuatro frases: las tazas y el baúl; resume también `2026-12-zf`). La regla de oro, el cordel, la semana y las noches no llevan frase (no se ven).

## Decidido (este campamento; no se vuelve a preguntar)
Regla del dueño (1 dic 2026): **nada queda apagado** (las cinco líneas nuevas de `COSTUMBRES` van en `true`; lo dudoso, encendido y anotado en el 65) y **las decisiones las toman los agentes** (Sonnet, Opus y Fable), no el dueño: todo lo de abajo está decidido.
- **Solo con dibujos que ya existen** (regla del reparto). El cordel (269), la semana (271) y las cuatro noches (272) no tienen dibujo en ninguna maqueta: **la lógica, sin provisional visible**, y su fila en [65](65-arte-para-fable.md).
- **Las tazas, primero en la rareza**: cada etapa se cruza una sola vez en la vida del libro; lo del calendario que ese día se aparta vuelve al año siguiente. Lo del calendario, ordenado por los días que tiene de 2026 a 2100 (lo comprueba `test_lib`). Por eso el 25 con etapa salen las tazas, no los regalos (los regalos vuelven el año siguiente).
- **El 24, el relevo a las doce** (los regalos llegan con los cohetes y el oso de nieve se aparta): así la prueba del 41 («los regalos desde las doce del 24») sigue y ese día pesa lo mismo que antes.
- **Las tazas, con la marca del servidor** (la de la fiesta del hito), no con la fecha de la compra: el mismo «por primera vez» y el mismo «anular la quita».
- **Las tazas para toda la familia**; la intermedia, enseguida (ver arriba).
- **Las tazas pegadas a los osos, delante de sus pies**, cuando a su lado no caben: pueden pisar su sombra, nunca su cuerpo.
- **Lo clavado sigue a un lado** en el teléfono (no se movió delante): el 47 decidió «nunca más abajo que los pies» y en las capturas a 390 px no estorba. Va como «revisar» en el 65.
- **Banderines**: las anuladas no cuentan (arriba).
- **La regla de oro tiene una excepción conocida**: **la aurora de la racha** (campamento 5: con doce semanas seguidas, la aurora de noche). Si se deja de anotar, la racha se acaba y la aurora se apaga: es lo único de la escena que cambia con una ausencia. No es un gesto que sale (es uno que se va), pero la regla de oro lo deja ver. Las dos pruebas la nombran a propósito (`test_lib`: `hayAurora`; `test_ui`: se quita de la comparación por su nombre, junto con su cara alzada de los osos) para que cualquier otra cosa falle. **Decidido: se queda como está** (es del campamento 5, que no se reabre aquí: es de lo alcanzado mientras la racha dura y no sale ningún gesto nuevo por la ausencia); la prueba la nombra para que nada más se cuele.

## Cómo es la prueba de la regla de oro (270)
- **`test_lib`**: dos años de compras semanales que acaban ayer (A) y las mismas con las de los últimos 59 días anotadas hace 60 (B) dan los mismos datos de la escena (saldo, compras, árboles, eco, equipo, flor, tecomate, banderines, baúl, noche); los parches pueden ser otros, nunca más por la ausencia; noventa días sin anotar no cambian nada de lo que lleva «Tú» (la flor, solo su aniversario) ni quitan parches; una venta de hoy no trae tecomate, banderín, equipo ni tazas; y el control: una compra de hoy sí trae el tecomate.
- **`test_ui`**: la página de verdad, con las compras servidas de varias maneras (`page.route`, sin ETag), el mismo día y las 21:00 en punto, con «todos» y la racha del año (la aurora encendida). Se compara **la escena entera** (`#montana`: cada elemento, sus clases y atributos, con las cifras en «#», porque el alto de la escena varía unos píxeles de una carga a otra según llega el precio) y los atributos de `<html>`: dos cargas iguales dan lo mismo (control de estabilidad); sesenta días sin anotar = anotar ayer, quitando solo los parches y la aurora (con su cara alzada) por su nombre; una venta de hoy = la misma venta ayer; un traslado de hoy = sin traslado; y el control: una compra de hoy **sí** cambia la escena (el tecomate). **Se comprobó que falla de verdad**: con una clase de mentira en los osos cuando no hay racha, la prueba se pone en rojo.

## Medido
Banco `--rapido` (390×664, mil compras, nodos con «esenciales»), entero, antes (`origin/claude/vida-55`) y después, en el mismo sandbox: «OK» en los dos. **172 de los 174 momentos de antes, idénticos** (nodos de la escena, del valle y de los osos, y animaciones a la vista por capa). Los dos que cambian:
- **«25 dic, estrenos»: 887 → 884** (−3): el oso de nieve ya no está junto a los regalos (un solo objeto). Es el único día de las fechas del banco en que la regla de «uno solo» se nota en los nodos; el 14 de septiembre (la banderita) y la tarde de lluvia no cambian (esas tardes no coinciden con un paraguas en el banco).
- «fiesta del hito, noche de lluvia»: 25 → 24 animaciones a la vista: la segunda capa de palmas de la fiesta (`fiesta-palma.fi-p1`), que según el momento de la medida ya está o no (lo anotaron el 47 y el 48); no es de este campamento.
- **Momentos nuevos (declarados)**: «cumbre: las tazas del día de una etapa» (25 nov 2026, 12:00) **822** (el mismo día sin etapa: 817; +5, las tazas) y «cumbre: las tazas en lugar del oso de nieve» (10 dic 2026, 12:00) **863** (con el oso de nieve: 860; +3). Osos: 30 y 32, sin cambio (las tazas van fuera de su grupo). Ninguna animación nueva.
- **El peor día del baúl** pesa lo que el oso de nieve de antes: el 24 (oso de nieve con bufanda y regalos, 5 trazos, como antes) o un día con tazas (5 trazos); el 24 con etapa, las tazas solas (sin regalos ese día).

## Verificado
- `test_lib`: 1362 comprobaciones (bloque «cumbre 56», 24): el orden de rareza contado de 2026 a 2100, un solo objeto cada día con y sin etapa, las coincidencias (24, 25, 14 de septiembre, 10 de diciembre, abril, el globo, la lluvia), la semana, las cinco líneas de `COSTUMBRES`, las noches de «Tú», los banderines (0 a 12, nunca bajan, 0 nodos), las tazas (`chocolateDelHito`) y la regla de oro pura; sin tocar el aparato. **Prueba vieja cambiada**: la del 48 (`llevaTu` devuelve también `banderines`).
- `test_ui` entero por partes (`PARTE=k/6`, de dos en dos): 492 + 392 + 518 + 504 + 519 + 460, en verde. Bloque nuevo «campamento 56» (22 comprobaciones, unos 170 s): a 320, 390, 768, 1440, 1920 y 2560 px, once días con la página abierta: qué tocaba en el baúl y que se vea **una sola cosa**, fuera del grupo de los osos, sin NaN ni estilos, **sin tapar a ningún oso, a «Tú» ni un rótulo**, la escena del teléfono bajo 1000 nodos y los osos bajo 46; las tazas **salen** a 390 y 1440 (también en lugar del oso de nieve, de los regalos y de la banderita); la noche del lunes con `data-noche-tu` y los banderines dichos; y la regla de oro con la página de verdad (arriba).
- Los bloques viejos que tocan la cumbre (25, 41, 44, 47, 48, 53C, 59), uno a uno después del cambio: en verde.
- axe: 348 estados, sin violaciones. `tsc`, Biome (0 avisos) y `comprobar_recorte`: en verde.
- `test_api`: no se corrió (no se tocó Python ni la API; en este sandbox falla en «Espacio en disco», como en el 54 y el 55).
- **No se corrieron**: los barridos, Lighthouse (en rojo en `main` por el corredor: ver 66) ni la regresión visual.
- Capturas (la cumbre de cada día del baúl y la carpa de noche, a 390 y 1440, en claro; las tazas, los regalos y la carpa también en oscuro; las tazas con «ninguno»; y las mismas fechas antes del cambio, `antes-…`): `/tmp/claude-0/-home-user-dca-bitcoin/a4559b60-eb1b-544b-95bf-bb999d91cf6d/scratchpad/c56/capturas/` (las filas del 56 en [65](65-arte-para-fable.md) las citan como `c56/capturas/…`; el guion, `capturas.mjs`, está junto a ellas).

## Sin probar aquí
- iPhone real y Safari: las tazas a 390 px con la luz real (miden 2 a 3 px), el relevo del 24 a las 23:40 con la app abierta.
- La tele de la sala el día de una etapa (las tazas también salen en ella: no llevan nada de la familia).
- Una etapa cruzada de verdad desde la hoja (en las pruebas, con `libro.chocolate` y con la regla pura `chocolateDelHito`; la marca del servidor la prueba el 59).
