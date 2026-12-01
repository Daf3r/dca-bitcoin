# Campamento 54 · La memoria del día

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Plan v5 de «La vida del valle»: [39-50-la-vida-del-valle-plan.md](39-50-la-vida-del-valle-plan.md); el reparto del trabajo: [66](66-plan-y-reparto-despues-del-53.md) (**Opus hace la base con los dibujos que ya existen; lo que falte, a Fable**). Antes: [44](44-lluvia-y-verano.md) (la lluvia de calendario y los charcos 166, que se funden aquí), [45](45-animales-de-aqui.md) (el perro y los animales de la hora), [46](46-luna-y-estrellas.md) (el animal de la hora también rehace a los vecinos), [53C](53c-historias-de-varios-dias.md) (las historias y lo levantado en la plaza), [38b](38b-pulido-integral.md) y [30](30-hacer-sitio.md). Las ideas: `docs/pulido-visual/vida-del-valle/ideas_v5.py`, ids 249–255; los dibujos, de `prototipo-vida5.patch` (`s-confeti`, `s-charco3/2/1`).

## Lo hecho (1 dic 2026, solo la base)
*(67a, Fable: los papelitos, más grandes y sin el tono de la brasa (ese rato, un nodo menos), y un brillo en cada charco. Ver [67a](67a-pulido-de-fable.md).)*

**Lo que pasó deja rastro, y el rastro sustituye a algo (no se suma).** Todo sale de la fecha y la hora: igual en todos los aparatos, no guarda nada en el aparato, no lee nada de la familia y no depende de si se compró. **Todo quieto**: otro reparto de los mismos trazos, en el grupo de los vecinos (`.v-vecinos`); ningún actor ni animación nueva.

`cielo.js: memoriaDelDia(f, h)` devuelve `{ rastro, barre, charcos, mesa, pelota, perro }`; `montana.js` se la pasa al reparto (`arte-vecinos.js: reparto`, opción `memoria`). Sin memoria (`null`), el reparto es el de siempre: las pruebas viejas no cambian.

| Idea | Qué | Cuándo | Dibujo |
|---|---|---|---|
| 249 · Lo que quedó de ayer | Los papelitos de la piñata en la plaza; desde las 7:00, alguien (con su escoba, quieto) los barre; a las 9:00, nada | El 2 de octubre (después del Día del Niño, 42), de 5:00 a 9:00 | `confeti` de la maqueta, tal cual |
| 250 · Charcos que se secan (sustituye a la 166) | Tres charcos y dos oseznos saltando al escampar; a las 18:30, dos charcos y un osezno; a las 19:30, un charquito; a las 21:00, ninguno. En **junio y septiembre** (llueve fuerte), cada paso **una hora después** | Las tardes que llueve (la regla del 44: `llueveLaTarde`, la canícula, `aguacero`, `charcos`); con la plaza ocupada (53C), ninguno | `charcos3/2/1` de la maqueta |
| 252 · Las sillas se quedan (**solo la mesa**) | La mesa de la cena de Nochebuena sigue en la calle, sin nadie | El 25, de 1:00 (pasados los abrazos) a 7:00 (empieza la pólvora) | La mesa de la cena (41), la misma y en el mismo sitio |
| 254 · La pelota olvidada | La pelota se queda en la plaza, donde cayó, quieta | De 17:45 a 7:00 (de 16:30 a 17:45 ya está, la de la vuelta), si esa tarde se jugó (`vuelta`, la mejenga, la atolada, el Día del Padre, el 10 de mayo); tras la lluvia no; ni en Navidad ni con la plaza ocupada | La pelota de siempre |
| 255 · El chucho se acuerda | El perro duerme junto al puesto de la pupusera (si hubo pupusas) o en el corredor de la abuela (si hubo fresca; con las dos, el sorteo de la noche); la madrugada después del circo, junto al redondel de aserrín (su sitio de siempre en la plaza ya queda al lado) | De 22:00 a 6:00, fuera de la Navidad entera | El perro de siempre |

- **Dónde va cada cosa** (`arte-vecinos.js`): los papelitos y quien barre, antes que el turno (como lo de las historias: no se quedan fuera); los charcos de la hora de las pupusas, con sus oseznos, como en el 44; **lo que se queda** (la pelota, los charcos de la fresca) va el último y **solo donde no tapa ni pisa a nadie** (si no cabe, ese rato no sale); el perro prueba sus sitios en orden (`CHUCHO`) y, si no cabe, el de su turno o el de siempre. El perro de siempre (`#m-v-pie`) se esconde con `html[data-chucho]` (lo pone `cielo.js`), con la misma regla que lo dibuja con los vecinos.
- **Con la página abierta** (`cielo.js: claveMemoria`): cuando la memoria cambia sin que cambie el turno ni el animal, el mismo aviso `libro:turno` rehace solo `.v-vecinos` (como el animal del 46); `montana.js` solo repinta si lo dibujado cambia (`firma`). Casi todo cae en un cambio de turno (5:00, 7:00, 17:45, 18:30, 20:00, 22:00) o en el del gallo (6:00); **fuera de ellos, como mucho dos repintados al día** (los charcos de las 19:30 y las 21:00, o 20:30 en junio y septiembre) **y tres el 2 de octubre si llueve** (más los papelitos barridos a las 9:00). Lo comprueba `test_lib`.

### Las líneas de `COSTUMBRES`
| Línea | Qué apaga (con `false`, ese rato es el de siempre) |
|---|---|
| `rastro: true` | los papelitos del 2 de octubre (también con `nino` en false: sin piñata no hay rastro) |
| `secan: true` | los charcos que se secan (vuelven los del 44: solo de 17:45 a 18:30) |
| `mesaVacia: true` | la mesa de Nochebuena de madrugada |
| `pelotaOlvidada: true` | la pelota de la noche |
| `chucho: true` | el perro de madrugada (vuelve a su sitio de siempre) |

Con las cinco en `false`, el reparto es idéntico al de antes (`test_lib`).

«Qué hay de nuevo»: `2026-12-ze` (cuatro frases; resume también `2026-12-zd`).

## Decidido (este campamento; no se vuelve a preguntar)
- **Solo con dibujos que ya existen** (regla del reparto, 26 nov 2026). Lo que pedía un dibujo nuevo no se hizo y va a [65](65-arte-para-fable.md): las huellas en la nieve (251), las sillas de la fresca que se quedan (252), el día que se acumula (253), el arroz, los farolitos apagados y los pétalos (249), el perro **sobre** el aserrín.
- **El rastro de la 249, solo el 2 de octubre**: es el único con dibujo (los papelitos). No se estiró a otras fiestas.
- **El perro de 22:00 a 6:00, como dice la idea**: de 4:30 a 6:00 ya no sigue al panadero (antes, desde el alba), salvo si su sitio de memoria está ocupado (el panadero con su horno, la abuela que se estira a las 5:00): entonces va al del turno, como antes (pasa en cerca de la mitad de los tamaños de 5:00 a 6:00). Desde las 6:00, como antes (el panadero cruza y él lo sigue). **Para el visto bueno del dueño.**
- **Tras el circo, sin efecto visible**: el perro iría «junto al aserrín», pero su sitio de siempre en la plaza ya queda al lado del redondel, así que se ve igual que cualquier noche. Encima del aserrín no puede ir (ver abajo).
- **`montana.js`: se repinta si lo dibujado cambia** (`firma`: tipo y sitio de cada figura). Sustituye a la regla del 46 («si el animal dibujado no cambió, no se repinta»): ahora, en un aviso de animal o de memoria, también se repinta si un vecino con oficio se movió con la hora. Es más fiel a la hora y no cambia cuántos avisos hay.
- **La pelota, desde las 17:45**: de 16:30 a 17:45 ya estaba en la plaza (la de la vuelta, quieta tras su franja); así no hay un repintado de más a las 16:30.
- **Los charcos de la 250 en junio y septiembre**: cada paso una hora después (tres hasta las 19:30, dos hasta las 20:30, uno hasta las 22:00). Con dos charcos salta un osezno (de la maqueta `s-charco2`); con uno, ninguno; en la fresca los oseznos ya están adentro.
- **La mesa de Nochebuena, de la 1:00 a las 7:00 del 25**: durante la misa de gallo y los abrazos (21:00–1:00) hay vecinos en ese tramo de calle y la mesa no está (como antes); vuelve cuando la calle se vacía. Es la mesa de la cena tal cual, **con sus platos** (para el visto bueno del dueño: «vacía» quiere decir sin gente).
- **El perro y la Navidad**: del 1 de diciembre al 6 de enero el perro de madrugada sigue en su sitio (las noches de la Navidad tienen su guion y sus cohetes).
- **Sin «antes de 2027»**: a diferencia de las historias (53C), la memoria vale desde ya (no cambia fechas de calendario, solo el reparto de esas horas). Por eso suben un poco algunas noches de 2026 del banco (abajo).
- **Un repintado más, como el del animal (46)**: la regla «nada se redibuja al cambiar de hora, salvo los vecinos al cambiar de turno» se amplía igual que en el 46 (solo `.v-vecinos`, como mucho dos veces más al día). **Para el visto bueno del dueño**: si no lo quiere, los charcos pueden secarse solo en los cambios de turno (tres hasta las 18:30, uno en las pupusas, ninguno en la fresca).

## Lo que queda para Fable o después (y por qué)
- **251 · Huellas en la nieve**: pide un trazo de puntos nuevo junto a los osos de la cumbre (dentro de la nieve, nunca contra el cielo); la cumbre no se reabre sin dibujo aprobado. Fila en [65](65-arte-para-fable.md).
- **252 · Las sillas**: no hay silla vacía (los de la fresca van sentados en su silla, que es parte de la figura). Fila en 65.
- **253 · El día se acumula**: no hay variantes (canasto del panadero lleno y vacío, pila de tortillas, canasto de mangos, leña). Fila en 65 (el canasto de mangos ya estaba, del 43).
- **249 · El resto del rastro**: el arroz tras una boda (la boda es del 55), los farolitos apagados del 15 de septiembre y los pétalos del lunes de Pascua. Fila en 65.
- **255 · Sobre el aserrín**: el pueblo va en un trazo por tono y el del aserrín se pinta después que el del perro: encima, el aserrín lo taparía. Duerme a su lado. Fila en 65.
- **Lo provisional** (con capturas en 65): los charcos a 390 px (3 a 6 px; el charquito casi no se ve), el perro de noche (casi negro sobre la calle de noche), los papelitos (unos puntos de color a 1440 px; a 390 px, apenas unas motas junto a la que barre; uno de ellos va en el tono de la brasa, que de noche brilla: a las 5:30 no se nota, pero conviene mirarlo).

## Medido
Banco `--rapido` (390×664, mil compras, nodos con «esenciales»), entero, antes (`origin/main`) y después en el mismo sandbox. **Ninguna animación cambia** (las mismas a la vista en cada capa, en cada momento). Lo que sube, todo por debajo de lo declarado (no se tocó ningún `declara`):
- **Las madrugadas: +2** («madrugada, duermen» 802 → 804; «el tecolote» 804 → 806; a 1440, 1920 y 2560, el tecolote +2): el perro y la pelota van con los vecinos (el grupo, vacío de noche, gana sus dos tonos; el perro de siempre sigue en el dibujo, escondido).
- **+1**: «historia: circo, la carpa de noche» 796 → 797 y «fiesta del hito, noche de lluvia» 857 → 858 (el perro con los vecinos).
- **Momento nuevo (declarado)**: «memoria: los papelitos de la piñata» (2 oct 2026, 7:30) **855** (los papelitos traen el azul y la brasa, dos tonos que esa mañana no salían).
- Todo lo demás, igual (nodos, valle, osos y animaciones).

## Verificado
- `test_lib` (1306 comprobaciones; el bloque suma unos 10 s), bloque «memoria»: cada regla con sus bordes (5:00, 7:00, 9:00; 17:45, 18:30, 19:30, 21:00 y la hora más de septiembre; 1:00 y 7:00 del 25; 17:45 y 7:00 de la pelota; 22:00 y 6:00 del perro), los charcos solo con la lluvia del 44 y nunca con la plaza ocupada, la pelota no tras la lluvia, ni en Navidad, ni con la carpa, sí tras la mejenga; el perro, unas noches en cada sitio; cada línea apagada; **un año entero en seis escenas** (teléfono, acostado y escritorio, con la luz de cada lado): sin NaN, ocho como mucho, un perro como mucho (de madrugada, siempre uno), lo que se queda nunca debajo de nadie; **de madrugada el perro está de verdad junto al puesto o en el corredor de la abuela** (más del 98 % de las veces; si no cabe, otro sitio); con las cinco líneas en false, el reparto de siempre; todo sin tocar el aparato; y los repintados de más por día.
- `test_ui` entero por partes (`PARTE=k/6`, de dos en dos): 327 + 532 + 350 + 388 + 648 + 604, en verde. **Prueba vieja cambiada** (cambio intencional): en el bloque del 35, a las 19:00 de un miércoles de lluvia de octubre (pupusas) caben hasta **seis** vecinos (antes cinco): ahora aún quedan dos charcos y un osezno saltando en ellos hasta las 19:30 (250). Bloque nuevo «campamento 54» (a 390 y 1440 px, cambiando día y hora con la página abierta): los papelitos de 5:00 a 9:00, el último charco que se seca a las 21:00 sin cambiar de turno, la pelota y el perro de madrugada (el de siempre escondido) y no tras la lluvia, la mesa del 25; todo quieto, sin NaN, bajo 1000 nodos y la consola limpia.
- axe, `tsc`, Biome (0 avisos), `comprobar_recorte` y el banco entero antes y después: «OK».
- Capturas (de cada rastro) a 390 y 1440 (la escena y el pueblo de cerca) y a 1920 (solo el pueblo de cerca) en su hora (claro, «todos»), y a 390 y 1440 en oscuro y con «ninguno» solo en cuatro momentos (los papelitos con la que barre, dos charcos, la pelota y el perro, la mesa): en el scratchpad de la sesión, `/tmp/claude-0/-home-user-dca-bitcoin/a4559b60-eb1b-544b-95bf-bb999d91cf6d/scratchpad/c54/capturas/` (las filas del 54 en [65](65-arte-para-fable.md) las citan como `c54/capturas/…`; se borran con el sandbox: el guion que las hace, `capturas.mjs`, está junto a ellas).
- La entrada (`/login`) de madrugada, a 390 y 1440 px: un perro y solo uno (el de la memoria; en Navidad, el de siempre).
- `test_api`: **falla en «Espacio en disco» («con 500 MB libres avisa []»)**, que no tiene que ver con este campamento (no se tocó ningún archivo de Python ni `test_api.py`; parece depender de la hora del sandbox: el aviso no suena fuera de su horario). Lo dirá el CI.
- **No se corrieron**: los barridos (`rapido` y por pestañas), Lighthouse (en rojo en `main` por el corredor: ver 66) ni la regresión visual.

## Sin probar aquí
- iPhone real y Safari: los papelitos, los charcos y el perro de noche a 390 px con la luz real; que el repintado de las 19:30 y las 21:00 con la app abierta no se note.
- La tele de la sala de madrugada (duerme de 23:00 a 5:00) y la entrada (la memoria también sale en ella: no lleva nada de la familia).
