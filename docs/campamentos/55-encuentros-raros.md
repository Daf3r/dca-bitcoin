# Campamento 55 · Encuentros raros y visitas de fuera

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Plan v5 de «La vida del valle»: [39-50-la-vida-del-valle-plan.md](39-50-la-vida-del-valle-plan.md); el reparto del trabajo: [66](66-plan-y-reparto-despues-del-53.md) (**Opus hace la base con los dibujos que ya existen; lo que falte, a Fable**). Antes: [51](51-el-director-del-valle.md) (el director: focos, escalera de rareza y choques), [53C](53c-historias-de-varios-dias.md) (el calendario de las historias, la semana de fiesta, lo levantado en la plaza), [54](54-la-memoria-del-dia.md) (la memoria del día: el rastro), [45](45-animales-de-aqui.md) (el tecolote y su sorteo), [44](44-lluvia-y-verano.md) (la lluvia de calendario), [49](49-el-pueblo-se-mueve-2.md) (el que camina al cambiar de turno). Las ideas: `docs/pulido-visual/vida-del-valle/ideas_v5.py`, ids 256–266; los dibujos, de `prototipo-vida5.patch` (`s-globo1`, `s-foto`, `s-boda`, `s-paletero`).

## Lo hecho (1 dic 2026, solo la base)
*(67a, Fable: la sábana del cine, el telescopio de la maestra y el maletín del viajero (y su pose de espaldas) ya tienen dibujo, cada uno dentro de la caja de la pieza que sustituye: el reparto no cambia. Ver [67a](67a-pulido-de-fable.md).)*

**Visitas de fuera y encuentros raros**, todo de la fecha y la hora: igual en todos los aparatos, no guarda nada en el aparato, no lee nada de la familia (los novios no tienen nombre ni fecha de nadie) y no depende de si se compró. **Todo quieto**: otro reparto de los mismos trazos (los personajes de la maqueta, tal cual, en los tonos de los vecinos), ningún actor ni animación nueva. **Desde 2027** (`VISITAS_DESDE`, como las historias del 53C): 2026, el banco y las pruebas de siempre no cambian.

### El calendario (`cielo.js`)
- `VISITAS`: una línea por visita (su costumbre, su peldaño, dónde, sus horas, los días que pide en un año por orden de preferencia, lo que además pide ese día y sus tres actos).
- `calendarioVisitas(anio)` (memorizado por año): **una visita al día como mucho** (nunca dos a la vez); **ninguna en semana de fiesta** (la del 53C: el día de fiesta y uno a cada lado, la Navidad y Semana Santa enteras) **ni un día de historia** (la plaza o la calle son de ella). Si el día pedido no puede, el siguiente de su grupo; si ninguno, ese mes no viene. **No mira `COSTUMBRES` ni la lluvia**: con una línea apagada, las demás siguen en su día.
- `visitaDelDia(f)` (la de ese día, con su línea encendida y lo que pide: el de los globos no viene si llueve esa tarde; el primer aguacero, solo si llueve), `turnoVisita(f, h)` (su turno, `vi-…`, a sus horas), `plazaDeVisita(f, h)`, `viajeroAhora(f, h)`, `visperaAhora(f, h)` y `visitaAhora(f, h)` (lo que el reparto pide del viajero y de la víspera).
- **El turno de una visita pasa delante del de un día cualquiera** (después de la Navidad y las fiestas del año, que además nunca coinciden): ese rato no hay mejenga, pelota que se mueva (`hayActor`), charcos ni pelota olvidada en la plaza.

| Idea | Qué | Cuándo (desde 2027) | Dónde · dibujo |
|---|---|---|---|
| 257 · El de los globos | El de los globos con su racimo (bajo el sendero: si no cabe, se encoge) y un osezno con el suyo, rojo | Un domingo al mes (el primero libre), 15:00–17:30, si esa tarde no llueve | La plaza · `globero`, `oseznoGlobo` (los del 53C) |
| 258 · El fotógrafo | Su cámara de cajón en el trípode y el caballito donde posa un osezno | Un domingo de los meses impares (el cuarto, o el tercero, o el segundo), 9:00–12:00 | La plaza · `fotografo`, `caballito` (maqueta). **Apagado** |
| 259 · La boda | Los novios salen de la iglesia, el padre a la puerta, dos vecinas echan arroz y uno toca la guitarra | El último sábado de febrero, 16:30–17:45 | El atrio · `novios`, `arroz` (maqueta) |
| 260 · El paletero, a pie | Con su hielera al hombro y una paleta; los oseznos lo rodean (sin carretón ni campana) | Los domingos de marzo y abril que quedan libres, 14:00–15:30 | La plaza · `paletero` (maqueta) |
| 261 · El cine en una sábana | La sábana (por ahora, la del tendedero) y los vecinos de espaldas | Un sábado al mes de noviembre a abril (el segundo libre), 19:30–21:30 | La plaza · provisional (Fable la mejora). **Encendido** |
| 262 · El viajero | Un oso de fuera con sombrero y camisa azul (nadie del pueblo la lleva): llega por una punta de la calle, come junto a la tortillera, mira la iglesia desde el atrio y se va por la otra punta | Una vez al mes, el último martes libre (o el anterior, o un jueves), 8:00–17:45; la tarde que llueve, bajo un corredor | El pueblo, con los turnos de siempre (sin turno propio) · `campesino` en azul (el maletín falta) |
| 263 · El telescopio de luna nueva | La maestra en la plaza y tres oseznos en fila, de espaldas, esperando su turno | La noche de luna nueva (una por lunación), 19:30–21:00, si no cae en fiesta ni en historia | La plaza · provisional (el telescopio falta) |
| 264 · Los raros de la madrugada | Una noche de cada cuatro, uno solo, en el sitio del tecolote | 22:00 (el tecolote) o 23:00 (los demás) a 4:30, nunca con luna llena ni en Navidad | Hoy solo el tecolote (el cusuco y el tacuazín faltan) |
| 265 · El primer aguacero | Los oseznos saltando con los brazos en alto, la abuela en su corredor, uno mirando el cielo y la ropa a medio recoger | El primer día desde el 15 de mayo que no es domingo (si esa tarde llueve; si no, ese año no), 15:00–16:00 | La calle y la plaza · `oseznoSalta`, `estira`, `tendederoCorto` |
| 266 · Los historiantes | **No se hace** («después» y dudoso: espera a la familia) | — | Fila en [65](65-arte-para-fable.md) |

### 256 · Víspera, día y rastro
Cada visita declara sus tres actos (`actos`): `{ cosa }` si tiene dibujo, `{ falta }` si espera el suyo (con su fila en [65](65-arte-para-fable.md)); **nunca un cartel con letras**. Hoy tienen dibujo:
- **La víspera de la boda**: la tarde antes (14:00–17:45, los turnos de la tarde) una vecina lleva flores al atrio (`flores`).
- **El día** de cada una (los de la tabla).
- **El rastro** va por la memoria del día (54: `rastroDeAyer` mira también el rastro de la visita de ayer). Ninguno tiene dibujo todavía (el arroz de la boda, los palitos del paletero, el globo atorado): con el suyo, saldría de 5:00 a 9:00 y alguien lo barrería desde las 7:00, como los papelitos del 2 de octubre (`test_lib` lo prueba con uno de mentira).

### 264 · Los raros (`cielo.js: RAROS`)
El tecolote, el cusuco y el tacuazín, una línea cada uno (su costumbre, su dibujo y desde qué hora). La noche es la del tecolote de siempre (`sorteo(noche, 4) === 0`); cuál de los que tienen dibujo, un segundo sorteo (`sorteo(noche, 4k)`: con uno solo es el mismo número). Con el cusuco y el tacuazín sin dibujo, **el tecolote es idéntico al de antes** (comprobado).

### El director (51)
Cada visita es un foco (`focoVisita`): la boda y el primer aguacero, de peldaño «año»; el de los globos, el fotógrafo, el cine, el viajero y el telescopio, «mes»; el paletero, «semana». **Ninguno trae a nadie que se mueva** y **ninguno tiene frase** en la línea de hoy (256: lo raro se encuentra sin avisos; además, el tope de frases de dos años ya iba en 91 de 100). La descripción de la montaña sí lo cuenta (`lib.FRASE_TURNO`, un `vi-…` cada uno). Choques declarados (los que da el recorrido de diez años con todas encendidas): los azacuanes con el de los globos y con el viajero, los zompopos y una mañana de milpa con el viajero, y el cine con la luna llena: manda el primero y los demás siguen (los azacuanes vuelan igual).

### Dónde va cada cosa (`arte-vecinos.js`)
- Los turnos `vi-…` en `reparto`, con los personajes de la maqueta (`fotografo`, `caballito`, `novios`, `arroz`, `paletero`, añadidos tal cual). La figura de la visita va la primera (`visita: id`).
- **El caballito ocupa su sitio** (`ESTRUCTURAS`) y el osezno que posa va montado encima a propósito (`monta`: se pone donde quedó el caballito; si no salió, tampoco él). La sábana del cine y la ropa a medio recoger del aguacero también ocupan su sitio (`levanta`).
- **El viajero** (`visita.viajero`) va antes que el turno (con ocho como mucho, no se queda fuera) y con `quien: 'viajero'`: al cambiar de turno puede ser el que camina a su sitio nuevo (49). Su sitio sale de la hora **al dibujar el turno** (como los vecinos con oficio): cada tramo, salvo la llegada de las 8:00, empieza con un cambio de turno, así que **no hay repintados de más**.

### Las líneas de `COSTUMBRES`
| Línea | Qué apaga (con `false`, ese día es el de siempre; el calendario de las demás no se mueve) |
|---|---|
| `globos: true` | el de los globos (257) |
| `fotografo: true` | el fotógrafo (258): encendido (1 dic 2026: el dueño pidió que no quede nada apagado) |
| `boda: true` | la boda y su víspera (259) |
| `paletero: true` | el paletero (260) |
| `cine: true` | el cine en una sábana (261): encendido (1 dic 2026: el dueño pidió que no quede nada apagado) |
| `viajero: true` | el viajero (262) |
| `telescopio: true` | el telescopio de luna nueva (263) |
| `raros: true` | el cusuco y el tacuazín (264), cuando tengan dibujo (el tecolote sigue con su línea, `tecolote`) |
| `primerAguacero: true` | el primer aguacero (265; también con `aguacero` en `false`: es su tarde) |

Con todas en `false`, el turno, lo que se mueve, el foco, el animal, la memoria, las luces y el perro, cada cinco minutos de 2026 a 2028, son **idénticos** a los de antes (volcado de 315,648 líneas). Con todas encendidas, 2026 es idéntico (las visitas empiezan en 2027).

«Qué hay de nuevo»: `2026-12-zf` (cuatro frases; resume también `2026-12-ze`).

## Decidido (este campamento; no se vuelve a preguntar)
- **Solo con dibujos que ya existen** (regla del reparto). Lo que no tenía dibujo se quedó en lo más cercano o fuera, con su fila en [65](65-arte-para-fable.md): el telescopio, la sábana con su luz, el maletín del viajero (y el viajero de espaldas con su sombrero), el cusuco, el tacuazín, el arroz, los palitos, el globo atorado.
- **Desde 2027**, como las historias: nada cambia en lo ya vivido, en el banco ni en las pruebas de 2026.
- **Una visita al día**: la regla de «nunca dos a la vez» es por día, no por hora (más simple de explicar y de probar). La luna nueva es fija y elige primero; el paletero toma los domingos que quedan.
- **Ninguna visita en semana de fiesta ni en un día de historia** (aunque la historia no ocupe la plaza): una sola regla.
- **Los días de cada una**, elegidos además para no pisar las fechas que ya usan el banco y las pruebas (el miércoles 10 de febrero de 2027, el domingo 14, el 28 de noviembre de 2040): el de los globos, el primer domingo libre del mes; la boda, el último sábado de febrero; el viajero, el último martes libre; el cine, el segundo sábado; el fotógrafo, el cuarto domingo de los meses impares.
- **El telescopio, unas 4 a 11 noches al año**: la noche de luna nueva no viene si cae en fiesta o en historia (no se mueve a otra noche: sería otra luna).
- **El viajero, de 8:00 a 17:45** (la idea dice hasta las 18:00): se va con el cambio de turno de las 17:45 y así no repinta nada. De camisa **azul** (el tono del 15 de septiembre y de los globos: nadie del pueblo lo lleva) y con sombrero; **+1 nodo** esos días (medido). La tarde que llueve, bajo un corredor.
- **Los repintados**: una visita con turno propio son dos cambios de turno más ese día como mucho (al empezar y al acabar; algunos caen en uno que ya había, como las 17:45 de las pupusas al acabar la boda o las 15:00 de la mejenga al empezar el de los globos), con el mismo aviso de siempre (`libro:turno`) y solo el grupo de los vecinos. El viajero y la víspera no añaden ninguno.
- **La víspera solo en la boda** (es la única con dibujo: las flores al atrio).
- **El primer aguacero** es el primer día desde el 15 de mayo que no es domingo ni de fiesta (el domingo de la mejenga no llueve) y solo si esa tarde llueve (la lluvia de calendario del 44: no el clima real) y el pueblo sale de 15:00 a 16:00. Es el primer aguacero **grande** (la lluvia del 44 ya empieza el 1 de mayo con tardes más suaves: decidido el 1 dic 2026, se queda así).
- **Las estrellas de la noche del telescopio**: todas las estrellas ya se ven cada noche (la luna no apaga ninguna); no se tocó nada.
- **El tecolote, idéntico**: el mismo sorteo y desde las 22:00; las 23:00 de la idea valen solo para los raros nuevos.

## Decidido (1 dic 2026: el dueño pidió que no quede nada apagado y que las decisiones las tomen Sonnet, Opus y Fable)
- **Todo encendido**, también el fotógrafo (258) y el cine (261): ya no esperan a la familia. Cada visita sigue con su línea en `COSTUMBRES` por si algún día se quiere apagar.
- **El paletero (260)** sigue encendido (va a pie, sin carretón ni campana: no es la carreta descartada).
- **El telescopio (263)** sigue encendido sin su telescopio (la maestra y los oseznos en fila, de espaldas): Fable lo dibuja (fila en el 65).
- **El primer aguacero** se queda donde está: es el primer aguacero **grande** del año (el pueblo sale a mirarlo), después de las primeras tardes de lluvia del 44. No se toca `llueveLaTarde`.
- **Los historiantes (266)** no se hicieron: se dibujan con Fable (fila en el 65).

## Lo que queda para Fable o después (y por qué)
Todo con su fila en [65](65-arte-para-fable.md) (filas «55»): el telescopio que apunta al cielo; la sábana blanca con su luz quieta; el maletín del viajero (y una pose de espaldas con sombrero); el cusuco y el tacuazín (el tacuazín en un tejado con loma detrás, nunca contra el cielo); el arroz en el atrio; la víspera y el rastro de cada visita que no tienen dibujo; el caballito con un color más vivo (lo pedía la idea); los historiantes.

## Medido
Banco `--rapido` (390×664, mil compras, nodos con «esenciales»), entero, antes (`origin/claude/vida-54`) y después en el mismo sandbox: **los 172 momentos de antes, idénticos** (nodos de la escena, del valle y de los osos y animaciones a la vista por capa; todos son de 2026 o de fechas de 2027+ sin visita). «OK» en los dos. **Ninguna animación nueva.**
- Momentos nuevos (declarados): «visita: el de los globos» (17 ene 2027, 15:30) **803** (sin visita, ese mismo momento: 804, y una animación menos: la pelota de la tarde no se mueve con la plaza ocupada) y «visita: el viajero, a mediodía» (26 ene 2027, 12:00) **808** (sin él: 807; +1, su azul).

## Verificado
- `test_lib`: bloque «visitas» (el calendario de 2027 a 2100 contra las fiestas y las historias, cada una en su día y su mes, las cuentas por año, la luna nueva una por lunación en catorce años, las horas de cada visita, el viajero tramo a tramo y sin repintados de más, el de los globos sin lluvia y el aguacero con ella, sin pelota ni charcos con la plaza ocupada, el fotógrafo y el cine apagados y listos, cada línea apagada sin mover las demás, todas apagadas sin rastro de visita, los raros (con uno «dibujado» de prueba: las mismas noches, uno solo, desde las 23:00), la víspera, el rastro por la memoria, sin frase en la línea de hoy, y **el reparto de cada visita** cada cuarto de hora de sus horas en 2027 y 2028, en siete tamaños —320, 390, 844 acostado, 768, 1440, 1920 y 2560— con la luz de cada lado: sin NaN, ocho como mucho, su figura casi siempre, **nadie encima de nadie** ni dentro de lo que ocupa su sitio, el osezno montado sobre su caballito); el mismo calendario en otro aparato. **Prueba vieja cambiada**: el director 224 deja que un foco de visita pese un nodo (el viajero).
- `test_ui`: bloque nuevo «campamento 55» a 320, 390, 768, 1440, 1920 y 2560 px con la página abierta, doce momentos: nada pintado después de los vecinos les queda encima (el árbol del primer día, las torres, el perro y las gallinas, «Tú», los rótulos, el cable del teleférico y la salida —la caja de cada vecino llega a 9.6 unidades: los globos de arriba no se miran—), ningún NaN ni animación en los vecinos, la escena del teléfono bajo 1000 nodos, la consola limpia; a 390 y 1440, el de los globos sin pelota que se mueva, el paletero, la boda, el telescopio, el aguacero con su lluvia y el viajero tramo a tramo (también cuando es él el que camina, 49).
- `test_lib` 1338 comprobaciones (3 min 5 s en total; el viajero nunca fuera de la calle); `test_ui` entero por partes (`PARTE=k/6`, de dos en dos): 433 + 468 + 360 + 429 + 703 + 470, en verde; axe: 348 estados, sin violaciones; `tsc`, Biome (0 avisos) y `comprobar_recorte`: en verde. `test_api`: **falla en «Espacio en disco» («con 500 MB libres avisa []»)**, como en el 54 (el sandbox; no se tocó Python). **No se corrieron**: los barridos, Lighthouse (en rojo en `main` por el corredor: ver 66) ni la regresión visual (sus fechas son de 2026: no cambian).
- Capturas de cada visita en su hora a 390 y 1440 (la escena y el pueblo de cerca) y a 1920 (el pueblo), en claro con «todos», y cuatro (el de los globos, el viajero a mediodía, el telescopio, la boda) en oscuro y con «ninguno»; el fotógrafo y el cine, encendidos para la captura: `/tmp/claude-0/-home-user-dca-bitcoin/a4559b60-eb1b-544b-95bf-bb999d91cf6d/scratchpad/c55/capturas/` (las filas del 55 en [65](65-arte-para-fable.md) las citan como `c55/capturas/…`; se borran con el sandbox: el guion, `capturas.mjs`, está junto a ellas).
- El volcado de turno, movimiento, foco, animal, memoria, luces y perro cada cinco minutos de 2026 a 2028: con las líneas nuevas apagadas, idéntico al de antes; con todas encendidas, 2026 idéntico.

## Sin probar aquí
- iPhone real y Safari: los personajes de la maqueta a 390 px con la luz real (el globero alto bajo el sendero, el caballito), el viajero azul de noche no sale (se va a las 17:45).
- La tele de la sala y la entrada (`/login`) en un día de visita (las visitas también salen en ella: no llevan nada de la familia).

- Con el fotógrafo y el cine encendidos (1 dic 2026), medidos aparte en el banco: «el fotógrafo» (24 ene 2027, 10:30) **800** y «el cine en la sábana» (16 ene 2027, 20:30) **801**, por debajo de los otros dos; no se declaran (no prueban nada nuevo).
