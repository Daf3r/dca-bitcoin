# Campamento 60 · El nodo: el diseño de Fable (2 dic 2026)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). De dónde viene: el plan ([39–50](39-50-la-vida-del-valle-plan.md), «Campamento 60»), la parte B ya decidida ([decisiones de diseño](39-50-decisiones-diseno.md): tarjeta «Pulso de la red», campana con cada bloque, gestos para lo raro; **no** osito mensajero, **no** osito contador, **no** distintivos coleccionables), [el director del valle (51)](51-el-director-del-valle.md), [la fiesta del hito (59)](59-la-fiesta-del-hito.md), [la campana en su capa (49)](49-el-pueblo-se-mueve-2.md) y [la pantalla grande (D)](D-pantalla-grande-1080.md).

**Implementado el 2 dic 2026: [60 · el nodo](60-el-nodo.md)** (lo hecho, lo que cambió de este diseño y por qué, lo medido). **Esto es diseño, no código.** No se tocó `app/` ni las pruebas. Opus lo implementa con el «Plan para Opus» del final. Los nodos y las animaciones de este documento son **cuentas de maqueta** (qué piezas se añaden), no medidas del banco: Opus las mide al implementar.

**Maquetas** (HTML y SVG estáticos, sin dependencias, en [`docs/pulido-visual/nodo/`](../pulido-visual/nodo/)): [`tarjeta.html`](../pulido-visual/nodo/tarjeta.html) (la tarjeta en todos sus estados, con la vista de quien anota y la del lector), [`valle.html`](../pulido-visual/nodo/valle.html) (el toque y los momentos raros sobre el pueblo de la app de verdad) y [`tele.html`](../pulido-visual/nodo/tele.html) (la pantalla grande a 1920×1080, de día y de noche), con `?tema=claro` u `?tema=oscuro` (`&quieto` deja el gesto a medias); su hoja [`nodo.css`](../pulido-visual/nodo/nodo.css) (las reglas nuevas, listas para pasar a `styles.css`) y el script que arma el valle ([`hacer-valle.mjs`](../pulido-visual/nodo/hacer-valle.mjs)).

## La idea en una frase
**El nodo es la campana del pueblo, y su color es el bronce.** Cada bloque es un toque de la campana de la torre; el dato vive en una tarjeta con carácter propio (el campanario, bloques de piedra, bronce); lo raro de la red es una fiesta de luces del pueblo, nunca de «Tú». Rico pero limpio: todo informa, nada opina, nada se colecciona y nada premia tener la app abierta. **Es de la casa: lo ve toda la familia igual.**

## Los datos reales (del nodo del dueño, medidos el 2 dic 2026)
- Una instancia propia de mempool (versión de desarrollo: **la app tolera campos que falten**), con Bitcoin Core y `txindex`, publicada por un túnel de Cloudflare, sin clave, con límite de 10 peticiones por segundo por IP (ráfagas de 100). Responde en 0.35–0.95 s. **La dirección no se escribe en ningún documento ni maqueta**: va en `MEMPOOL_URL`.
- Altura 978,409. Comisiones `{fastestFee: 2, halfHourFee: 1, hourFee: 1}`. Próximo ajuste en el bloque 979,776 (faltan 1,367; va por el 32 % del periodo). Halving en el **1,050,000** (faltan 71,591). El bloque **1,000,000** está a 21,591 bloques (aprox. mayo de 2027).
- Si el nodo o el túnel caen, no hay respuesta; tras un reinicio salen 502 unos minutos.
- **Fuente única** (decisión del dueño): solo su nodo, sin respaldo en ningún servidor público.

## Qué ve cada quien
El nodo es de la casa, no un dato personal: **la tarjeta, la campana y los momentos raros son iguales para quien anota y para quien solo mira** (y para la pantalla grande). Lo que cambia es la voz.

| | Quien anota (admin) | Quien solo mira (lector) | La pantalla grande |
|---|---|---|---|
| Tarjeta «Pulso de la red» | entera; «desde tu nodo» | **la misma**; «desde el nodo del libro» | sin caja: la altura escrita en el cielo sobre la torre y el camino de bloques por el suelo (ver «La pantalla grande») |
| Sin conexión | «Sin conexión con tu nodo…» | «Sin conexión con el nodo del libro…» | las dos piezas desaparecen |
| El toque del bloque | sí | sí | sí |
| El mil, el halving, el millón (al abrir ese día) | sí, sin «Tú» | sí, sin «Tú» | sí |
| El TXID de una compra | «comprobado con tu nodo» | «comprobado con el nodo del libro» (el lector ve la lista, como todo; no escribe nada) | — |
| «Estado del sistema» (fila «Nodo»), «Probar…» en la guía | sí | no (404/403, como hoy) | — |

- `GET /api/red` es **de lectura para cualquier cuenta con sesión**; sin sesión, 401. **Nunca en la entrada**: no está en `PUBLICAS` y `/api/estado` sigue dando solo `{abierto}`.
- **Nada de «quién abrió y cuándo»**: el servidor no guarda quién pidió `/api/red`, ni quién vio una fiesta de la red (la marca vive en cada aparato, opaca: `red#<altura>`), ni audita lecturas. El nodo solo ve la IP del servidor.
- Los textos de la red no hablan del saldo de nadie; los dos únicos que tutean llevan su forma de `vozLibro()` (`data-libro`).

---

## 1. La tarjeta «Pulso de la red»

**Dónde.** Una sección nueva, `#red` (`data-p="graficos"`), **la última de la pestaña «Gráficos»** (después de «El mejor y el peor precio»). No va en «Resumen»: el resumen es del libro y esto es de la red. En «todo junto» queda en su orden, en la columna principal. Desde 720 px de ancho su cuerpo pasa a tres columnas.

**Cómo se ve** (maqueta: `tarjeta.html`, estados 1 y 2). El material de «una sola tarjeta» y, encima, su identidad:
- **El bronce de la campana** es el color del nodo: variables nuevas `--bronce`, `--bronce-luz`, `--bronce-sombra` y `--bronce-txt` (de `#b48a3a`, el relleno de `.v-ig-campana`), en claro y en oscuro. **No es el naranja** (que sigue siendo de la acción y de lo tuyo) y no marca nada como bueno o malo: es el color de un objeto. Se añade a la guía.
- **El emblema**: el campanario de la torre del pueblo en la esquina, con sus dos caras (la del sol y la de sombra), su cúpula de teja, el arco (encendido en oscuro) y la campana de bronce con su brillo. Cuando llega un bloque con la tarjeta a la vista, **la campana del emblema se mece** (1.1 s, una vez).
- **Luz y relieve**: una luz de bronce entra por la esquina del campanario (un degradado radial, sin desenfoques) y unas **curvas de nivel** talladas la rodean (decorativas, `aria-hidden`, cinco trazos).
- **La altura, grande**: Fraunces de 43 a 56 px, con su rótulo en versalitas.
- **«La última hora»**: una regla de 60 minutos y, sobre ella, **un bloque de piedra por cada bloque de la red**, puesto en el minuto en que llegó: tres caras con volumen (arriba al sol, izquierda a media luz, derecha en sombra), como las caras de la montaña. **El último es de bronce**, algo más grande, con su sombra; al llegar, **cae en su sitio** (0.5 s). Es el ritmo de la red dibujado, sin adjetivos: verlos caer juntos o separados lo cuenta mejor que una cifra y no se puede leer como consejo.
- **Comisiones**: tres **fichas talladas**, iguales (ninguna destaca: no hay «la buena»), cada una con su cifra en Fraunces y su plazo.
- **Fechas de la red**: cada fecha con **su tramo recorrido** en bronce (como el medidor del sendero): el periodo de dificultad, el camino al millón y la época hasta el halving.

**Textos exactos**

| Parte | Texto | De dónde sale |
|---|---|---|
| Título (h2, Fraunces 20 px) | **Pulso de la red** | fijo |
| Bajo el título | «desde tu nodo» · lector: «desde el nodo del libro» (`data-libro`) | fijo |
| Último bloque | «ÚLTIMO BLOQUE» · **978,409** · «llegó hace 4 min» | `bloque.altura`, `bloque.ts` |
| La última hora | «hace 1 h» · **«8 bloques en la última hora»** · «ahora» (`role="img"`, `aria-label`: «En la última hora llegaron 8 bloques; el último, hace 4 minutos.») | `hora[]` |
| Comisiones | «COMISIONES AHORA (sat/vB)» · «**2** próximo bloque» · «**1** en unos 30 min» · «**1** en 1 h o más» | `comisiones` |
| Fechas de la red | «Ajuste de dificultad · **en unos 10 días** · bloque 979,776 · faltan 1,367» · «Bloque 1,000,000 · **aprox. mayo de 2027** · faltan 21,591 bloques» · «Halving · **aprox. abril de 2028** · bloque 1,050,000 · faltan 71,591» | `ajuste`, `millon`, `halving` |
| Línea de un día raro (solo ese día, con la campana de bronce) | «Hoy la red pasó el **bloque 979,000**.» · «Hoy la red ajustó su dificultad (**bloque 979,776**).» · «Hoy fue el halving (**bloque 1,050,000**).» · «Hoy la red llegó al **bloque 1,000,000**.» | `hoy[]` |

- **«hace N»**: «hace un momento» (< 1 min), «hace N min», «hace N h» (≥ 90 min, redondeado), «hace N días». Se repinta cada 30 s con el reloj del servidor (`ahora`), no con el del aparato.
- **Fechas**: siempre aproximadas y sin día exacto mientras estén lejos: «aprox. *mes* de *año*» (más de 60 días), «en unas N semanas» (14–60 días), «en unos N días» (2–13), «en unas N horas» (< 48 h), «en la próxima hora» (menos de 6 bloques). El porcentaje estimado del ajuste **no se enseña** (se lee como pronóstico).
- La fila «Bloque 1,000,000» desaparece al día siguiente de haber pasado. La del halving pasa sola al siguiente (cada 210,000).
- **Ningún botón** (se actualiza sola). Sin glosario ni ayuda (descartado).

**Estados**

| Estado | Qué se ve |
|---|---|
| **Sin configurar** (no hay `MEMPOOL_URL`) | **Nada**: la sección sigue `hidden`, no hay campana del bloque ni tarjeta en la tele. |
| **Cargando** (antes de la primera respuesta, o el servidor tiene un dato viejo y lo está refrescando) | La primera vez, nada (sigue `hidden`; va al final de «Gráficos»: no empuja nada a la vista; sin esqueleto). Si ya había tarjeta, se queda como estaba hasta que llegue el dato nuevo: **abrir la app tras un rato nunca enseña «Sin conexión» por un dato viejo**. |
| **Al día** | La tarjeta entera. Lo que falte en la respuesta (una parte `null`) esconde su columna; con solo la altura, la tarjeta vale. |
| **Sin conexión** (el **último intento** del servidor falló; no basta con que el dato sea viejo) | **Un renglón** (`.red.vacia`, campamento 64), en voz baja: **sin bronce, sin emblema, sin relieve**, sin icono y sin botón: «**Pulso de la red.** Sin conexión con tu nodo. Último dato: bloque 978,409, hace 2 h.» · lector: «…con el nodo del libro…». Si no hubo ningún dato desde que arrancó el servidor: «**Pulso de la red.** Sin conexión con tu nodo.» Vuelve sola al responder el nodo. |

**Una sola tarjeta**: `#red` entra en la regla de `--tarjeta-radio` / `--tarjeta-relleno`, en la del título (Fraunces 600, 20 px) y en la lista del material; con 16 px de relleno por debajo de 380 px. La guía (`/guia`) la enseña en sus dos estados, con el bronce y los dos símbolos nuevos del sprite (`cubo` y `campanario`; `campana` ya existe), idénticos en `index.html` y `guia.html`.

**Lo que nunca dice**: ningún adjetivo ni color sobre las comisiones o el ritmo. Prueba automática: el texto de la tarjeta (y el de la tele) no contiene, **como palabras enteras** (no como raíces: «faltan» y «hace un momento» son texto de la tarjeta), ninguna de: bajo, baja, bajos, bajas, alto, alta, altos, altas, barato, barata, caro, cara, buen, bueno, buena, mal, malo, mala, conviene, aprovecha, lento, lenta, rápido, rápida, atrasado, atrasada, saturada, congestionada; ni la frase «buen momento».

### Dónde más asoma el nodo (maqueta: `tarjeta.html`, estados 5 y 6)
- **La pantalla grande** (`#tv`): sin tarjeta; ver «La pantalla grande», más abajo.
- **El TXID de una compra** («Movimientos»): al detalle de hoy se le suma «comprobado con tu nodo» (lector: «comprobado con el nodo del libro»). Si no se pudo: «No se pudo comprobar ahora.» (sin nombrar a nadie).
- **«Estado del sistema»** (solo el admin): una fila «Nodo»: «responde · 0.6 s · bloque 978,409 · último dato hace 40 s», o «sin respuesta desde hace 12 min», o «sin configurar · los TXID no se comprueban». Nunca la dirección ni las cabeceras.
- **La tarjeta de la fiesta de la red** (halving y millón): la del hito, **con el filo de bronce en lugar del naranja** (no es un logro del libro): «Hoy, en la red de Bitcoin · **El bloque 1,000,000** · una sola vez» y «Hoy, en la red de Bitcoin · **El halving** · bloque 1,050,000».

---

## 2. Lo vivo en el valle: la campana del bloque

**Qué se dibuja** (maqueta: `valle.html`). La campana de la torre **ya vive en su capa pequeña** (`svg.v-capa-campana`, campamento 49). Con un bloque nuevo pasan tres cosas a la vez, cada una en su capa:
1. **La campana se mece una vez** (ida y vuelta, ±15°, desde arriba): la misma capa y los mismos fotogramas de las doce (`vo-campana`), dos medias vueltas en lugar de infinitas.
2. **El arco del campanario se enciende** un instante, como si la campana soltara luz: una capa pequeña nueva (`svg.red-luz`) con **un trazo** del tamaño del hueco, del color cálido de las ventanas (`--v-calida`), que solo cambia de opacidad (0 → 0.9 → 0). De día es lo que más se ve: una ventanita que se prende y se apaga en la torre encalada.
3. **Un par de arcos** a los lados del campanario, como paréntesis `( )`, se abre y se apaga: otra capa pequeña (`svg.red-toque`, **debajo** de la cabina del teleférico) con **un solo trazo**. Es el `ondasCampana` de la fiesta en pequeño (`arte-fiesta.js: toqueBloque(x, y, k, pares)`): los arcos van **a los lados**, no arriba, para no pisar la cúpula ni la cruz, y **no llevan el naranja de la fiesta**. Su color, con dos reglas y nada más: **de día, al amanecer y al atardecer, el oscuro del hueco del campanario** (`stroke: color-mix(in oklab, #2e2219 60%, var(--monte-sombra))`) sobre la torre encalada; **de noche** (`html[data-cielo="noche"]`), **la cal** (`stroke: var(--nieve)`, que de noche es un blanco azulado) sobre la torre en sombra. Probado y descartado: la cal de día (no se ve contra la torre) y el hueco encendido de noche (sale ámbar, se confunde con el sendero y con la fiesta, y se queda a oscuras cuando `data-luces` apaga la iglesia).

**Tempo.** Cada toque dura `calc(var(--t-gesto) * 1.25)` (2 s, lo mismo que el vaivén de las doce), curva `--t-sale` para los arcos (opacidad 0 → 0.95 → 0, escala 0.55 → 1.3) y `--t-suave` para la campana y la luz. Un bloque cualquiera: **un toque, 4 s en total** (la campana vuelve a su sitio). Solo `transform` y `opacity`, **una animación por capa**, y las capas nuevas se quitan al acabar (el temporizador de JS que las retira dura lo mismo que la animación: si se alarga una, la otra).

**Nunca ruido** (144 bloques al día):
- **Solo con «todos»** (es ambiente: las capas llevan `efecto-ambiente`). Con «esenciales» y «ninguno», nada: el dato está en la tarjeta.
- **Solo si se ve**: página visible y la escena en pantalla (la misma condición de la pausa al deslizar). El toque de un bloque cualquiera o de un ajuste que no viste **no se repite**: no hay «ponerse al día» (lo único que se ve al abrir es lo raro de §3: el mil, el halving y el millón, una vez por aparato).
- **Solo si de verdad acaba de llegar**: la altura sube entre **dos respuestas `al-dia` seguidas de este aparato, con menos de 3 minutos entre una y otra**. Un salto de altura al volver de un rato sin mirar (la pestaña en segundo plano, el servidor con un dato viejo) no es un bloque nuevo: mueve la tarjeta y nada más.
- **Como mucho un toque cada 10 minutos**: si llegan dos bloques seguidos, el segundo solo mueve la tarjeta.
- **De 22:00 a 5:00, nada** (el pueblo duerme; en la tele, además, de 23:00 a 5:00 la escena está en pausa).
- **Cede** ante: la fiesta de un hito (`data-mueve="fiesta-hito"`), el que camina (`data-camina`: la capa de la campana está en pausa), la campana de las doce (12:00–12:05, ya se está meciendo), Jueves y Viernes Santo (`COSTUMBRES.santos`: el pueblo en silencio, sin campana) y la película del ascenso.
- **No es un actor**: no cambia `data-mueve`, no esconde al de la franja ni a los ambientales. Ver «Reglas que se reabren».

**El eco al abrir** (para quien abre justo cuando llega uno): si al cargar la app el último bloque tiene **menos de 90 s** (`0 ≤ ahora − bloque.ts < 90`, **sin recortar**: la hora de un bloque la pone quien lo mina y, si viene adelantada, no hay eco; mejor callar que sonar en cada apertura), la campana da su toque una vez, cuando la escena ya está pintada. No guarda nada y no premia nada: es llegar a la plaza cuando aún suena.

**Con lluvia**: igual (la campana está bajo techo). **En fiestas del calendario** (Navidad, desfile, misa): toca igual, salvo los Santos. **En el teléfono**: la campana mide 4×6 px a 390 (3.5×5 a 320) y el gesto entero unos 16 px: se ve si se mira; queda sobre el dock, a la izquierda (a 390 la torre está a 13 px del borde: los arcos van **sobre** la torre, no fuera, y caben). **En escritorio y en la pantalla grande** el pueblo va a ×1.2–1.35 y se lee de lejos; en la tele (`html[data-tv]`) el toque va **sin la luz del arco** y con los ambientales en pausa mientras dura (por su tope de 24: ver «La pantalla grande»).

**En el director (51).** Un bloque no sale de la fecha y la hora, así que **no es un foco ni un ambiental**: no entra en `FOCOS`, `AMBIENTALES`, `CHOQUES` ni en el mapa del día, y el volcado del director no cambia. Como la fiesta del hito, es un gesto por evento, y se declara aparte:
- `cielo.js: tocaElBloque(f, h)` (pura, en `window.libroCielo`): `false` de 22 a 5, en los Santos y de 12:00 a 12:05; el resto (fiesta viva, `data-camina`, visibilidad, efectos, los 10 minutos) lo mira `red.js` al momento.
- `cielo.js: PESO_TOQUE = { comun: { capas: 3, anim: 1 }, ajuste: { capas: 3, anim: 1 }, mil: { capas: 4, anim: 1 } }` (junto a `PESO_MUEVE`): lo que el banco espera de más durante un toque.
- En la escalera de rareza, el bloque cualquiera está **por debajo del primer peldaño** (más común que `dia`): por eso no tiene frase, ni línea de hoy, ni sitio en la descripción de la montaña.

### La pantalla grande (`#tv`, 1920×1080; maquetas: `tele.html` y la lámina `tele-composiciones.html`)
El nodo se ve también en la sala, y es donde más luce: la tele está siempre abierta, así que **allí la campana toca de verdad con cada bloque**. **En la tele el nodo no lleva caja: vive en la escena.** (La primera versión, una tarjeta apilada bajo «Último movimiento», se descartó: tres cajas en la columna izquierda y el nodo como un añadido.)

**Tres composiciones probadas** sobre la captura real de `#tv`, de día y de noche (la lámina):

| | Qué hace | Lo que se ve en la lámina |
|---|---|---|
| **A · La placa de la torre** (la elegida) | La altura, escrita en el cielo sobre la torre que toca; la última hora, un camino de bloques por el suelo que llega al pueblo | El dato está junto a su campana; la columna del saldo queda intacta; una sola cifra mediana, lejos del saldo; el suelo, que estaba vacío, cuenta algo |
| B · El cielo de la derecha | Todo en el cielo bajo el sol o la luna; el halving, una luz en la sierra del horizonte | La cifra queda suelta, lejos de la torre, y compite con el sol, la luna y el reloj; la luz del horizonte pide un dibujo nuevo sobre la sierra («nada sobresale contra el cielo») |
| C · La cabecera | Una píldora más junto al precio, los bloques por el suelo y la fecha en una línea bajo el último movimiento | Es la más discreta, pero vuelve a apilar (tres píldoras arriba, una línea más en la columna) y de lejos no se lee como nada |

**La composición A, pieza por pieza** (todo es de la tele: `html[data-tv]`):
- **La altura en el cielo** (`#tv-red`, sin fondo ni filo): con la misma voz del saldo (texto sobre el cielo, `--cielo-txt`, con su halo): «ÚLTIMO BLOQUE» (16.4 px, como «ÚLTIMO MOVIMIENTO»), **978,409 en Fraunces de 84 px** (el saldo es bastante mayor: sigue habiendo una sola cifra grande), «llegó hace 4 min» (28 px) y, debajo, en cursiva de 26 px, **la fecha de la red, que cambia cada 20 s** entre «Ajuste de dificultad · en unos 10 días», «Bloque 1,000,000 · aprox. mayo de 2027» y «Halving · aprox. abril de 2028» (cambia el texto de golpe, sin animación; el día raro dice «Hoy la red pasó el bloque 979,000»). Va **sobre el pueblo, a la izquierda** (en la maqueta, x 38–470, y 560–740): encima de la torre que toca.
- **El camino de los bloques** (`svg.tv-camino`, una capa pequeña y quieta): por la franja de suelo entre la salida del sendero y el lago (x 640–1380, y ≈ 1030), una regla fina con sus marcas de diez minutos y **un bloque de piedra por cada bloque de la última hora** (26 px), puestos en el minuto en que llegaron: **«ahora» es el extremo del pueblo** y «hace 1 h» el del lago, así que el más nuevo (de bronce, 32 px) es el que está llegando a la campana. Un rótulo tallado, «la última hora» (cursiva de 26 px, como «hace 1 año»). Cuando llega un bloque, el de bronce aparece en su sitio (opacidad, 0.5 s) y los demás se corren a saltos: no hay nada que camine.
- **Sin comisiones** (no se leen de lejos y son lo más fácil de leer como señal) y **sin «desde tu nodo»**: la tele es una cuenta de la familia (entra con código, nunca admin) y nada tutea.
- **Dónde y contra qué**: las dos piezas las coloca `tv.js: colocarTarjetas`, como a las tarjetas (mide lo dibujado y, **si no cabe, no sale**): la altura busca el cielo libre sobre el pueblo y, si el saldo es tan largo que no hay sitio, no se dibuja (queda el camino); el camino mide la salida del sendero, el lago y los árboles del primer plano. **Nunca en la columna del saldo ni sobre la montaña**: el saldo de la tele sigue sin tocar la montaña (sus 8 px de aire y la deriva de ±12 px no cambian; estas piezas no derivan con el saldo y le dejan los mismos 20 px que los rótulos). Mientras el marco de la historia tapa la pantalla, nada.
- **El toque en la tele**: la campana y los arcos (el pueblo va a ×1.35: la campana mide 9×13 px y el gesto unos 36), **sin la luz del arco**, y **mientras dura (4 s) los ambientales se pausan** (`animation-play-state: paused` sobre `svg.v-capa-amb`): así el toque no suma animaciones a la vista. Medido aquí en `#tv` (todas las animaciones del documento, no solo las que cuenta el banco): 19 de día y 22 a las 20:30, de un tope de 24.
- **Lo raro en la tele**: el mil (dos toques y los tres farolitos) cuando llega, o al despertar si fue de madrugada y sigue siendo ese día; el halving y el millón, con la fiesta del 59 tal como ya va en la tele (**los cohetes a la derecha de la cumbre**, lejos del saldo y del reloj) y `#tv-fiesta` con el filo de bronce: «Hoy, en la red de Bitcoin · El bloque 1,000,000».
- **Mientras duerme (23:00–5:00)**: la escena está en pausa, **no hay toque y `red.js` no consulta `/api/red`** (ni la tele al servidor, ni por tanto el servidor al nodo por ella). Al despertar hace una consulta; el salto de altura de toda la noche no toca la campana (la regla de las dos respuestas seguidas).
- **Sin conexión**: la altura y el camino desaparecen (la tele no da explicaciones) y vuelven solos.
- **Cómo se conecta**: `red.js` pinta `#tv-red` y `svg.tv-camino` con los mismos datos de `/api/red` (`enTV()`); `tv.js` las añade a `colocarTarjetas`, lleva el turno de la fecha (cada 20 s, con el reloj) y avisa a `red.js` de dormir y despertar; el CSS, bajo `html[data-tv]`.
- **Costo**: la altura, 5 elementos de texto (0 nodos de escena); el camino, **una capa pequeña con hasta 25 nodos quietos** (la regla, siete marcas, la sombra y hasta 15 `<use>`), que el banco cuenta en la escena de la tele (medida hoy en 705–921 de 1100); **0 animaciones en reposo**; el toque, 2 animaciones durante 4 s con los ambientales en pausa; el bloque que aparece, una de opacidad de 0.5 s.

**En el teléfono y en el escritorio no hay otra caja sobre la escena**: allí del nodo solo se ve el toque de la campana (y las luces de lo raro); la tarjeta «Pulso de la red» es una sección más de «Gráficos», la última, no un añadido a la cabecera ni al resumen. La altura escrita en el cielo y el camino de bloques **son solo de la tele** (en la app el cielo sobre el pueblo es del saldo y de sus datos, y el suelo queda bajo el dock): ver D18.

---

## 3. Los momentos raros: un idioma de toques y de luces

Una función pura decide qué es cada bloque, con la precedencia escrita: `lib.js: tipoBloque(altura)` → `'millon'` (1,000,000) › `'halving'` (múltiplo de 210,000) › `'ajuste'` (múltiplo de 2,016) › `'mil'` (múltiplo de 1,000) › `''`. Coincidencias conocidas: 1,000,000 y 1,050,000 son múltiplos de 1,000 (manda lo más raro); **1,008,000 es a la vez ajuste y múltiplo de 1,000** (y así cada 126,000): manda el ajuste. Si entre dos consultas llegaron varios bloques, se hace **un solo gesto, el del más raro**.

| Qué pasa | Cada cuánto | Qué se ve | Dura | Quién lo ve | Cómo no se repite |
|---|---|---|---|---|---|
| **Un bloque cualquiera** | ~10 min | un toque: la campana, la luz del arco y un par de arcos | 4 s | quien tiene la escena a la vista, o abre en los 90 s siguientes | no guarda nada; uno cada 10 min como mucho |
| **Ajuste de dificultad** | ~14 días | **tres toques pausados** (tres pares de arcos, tres veces la luz), sin farolitos: es un hecho técnico, no redondo; en la tarjeta, «Hoy la red ajustó su dificultad (bloque 979,776).» | 7 s | como el común; la línea de la tarjeta, todos ese día | como el común |
| **Múltiplo de 1,000** | ~7 días | **dos toques y tres farolitos** que suben juntos de la plaza y se pierden sobre los tejados (`farolitos(3)`, los de la fiesta: una capa, tres trazos); sin tarjeta encima, sin vecinos, sin cohetes; en la tarjeta, «Hoy la red pasó el bloque 979,000.» | 12 s; se salta con un toque | **toda la familia, la primera vez que abre ese día** (de 5 a 22), y quien lo tenga a la vista cuando llega | la marca del aparato: `red#979000` |
| **Halving** (1,050,000; aprox. abril de 2028) | cada ~4 años | **la fiesta del pueblo** del 59 (`guionFiesta('halving')`: dos toques, salen, rueda de 8 y el bombo, un cohete; **sin «Tú» ni la cumbre**) con su gesto propio: **suben ocho farolitos y, a media altura, cuatro se apagan**: la mitad. Es el halving contado con luz. Su tarjeta de bronce y el farol del hito hasta la medianoche | 12 s; **se salta con un toque** | toda la familia, al abrir ese día (y el siguiente si el bloque llegó después de las 18:00) | `red#1050000` |
| **Bloque 1,000,000** («la noche del millón»; aprox. mayo de 2027) | **una sola vez** | una escala nueva del mismo guion, `guionFiesta('millon')`: tres toques, salen, rueda de 8 y el bombo, brazos arriba en la plaza, un cohete, chocolate, y **diez farolitos en hilera, uno por cada cien mil, que suben como una escalera de luz hacia la cumbre; el décimo, de oro y más grande**; **sin «Tú» ni la cumbre**; su tarjeta de bronce («El bloque 1,000,000 · una sola vez»); el farol del hito hasta la medianoche | 18 s; se salta con un toque | toda la familia, al abrir ese día (y el siguiente si llegó después de las 18:00) | `red#1000000`; el bloque no vuelve a pasar |

- **Por qué el mil se ve al abrir y el ajuste no**: el mil es el único raro frecuente que una familia puede sentir («otro millar»), y doce segundos de tres luces en un rincón, una vez a la semana y por aparato, sin tarjeta ni nada que bloquee, no son ruido. El ajuste es técnico: quien no estaba lo lee en la tarjeta.
- **Versiones** del halving y del millón: las de la fiesta (59), sin tocar: de noche sin vecinos (las luces sí), con lluvia sin farolitos (queda la campana, la rueda y el cohete), «esenciales» a saltos, «ninguno» el estado final (la tarjeta y el farol). En la hora de los cohetes del calendario, lo que ya decide el 59. Si coincide con una fiesta de hito del libro ese día, **primero la del libro** y después la de la red (cada una con su marca).
- El mil con lluvia (`data-lluvia`): sin farolitos (los dos toques). Con «esenciales» o «ninguno»: nada (la línea de la tarjeta). De 22 a 5: nada; si se abre de noche, se ve a la mañana siguiente solo si aún es el mismo día.
- **El halving por altura**: `/api/red` dice `hoy: [{ tipo: 'halving', … }]` y `celebracion.js` lo trata como hoy trata `halving: true` de `/api/fiesta`. `HALVING_FECHA` **se queda en el código, vacía** (es del 59 y tiene sus pruebas): sirve solo de respaldo manual si ese día el nodo estuviera caído; las dos fuentes comparten la marca `red#1050000`, así que nunca hay dos fiestas (la marca del 59, `día#halving`, pasa a `red#<altura>`).
- **En el teléfono**, los farolitos suben de la plaza hacia la cumbre por donde ya suben los de la fiesta (59): nunca por encima del saldo ni de la tarjeta (`techoDe`).
- **«Probar la celebración»** gana un botón, «El bloque un millón» (ocho; «Halving» enseña ya los ocho farolitos); y la guía, junto al almanaque, «Probar el toque del bloque» (común, 1,000 y ajuste), para verlos sin esperar una semana.

---

## 4. Fechas tranquilas
Las tres filas de «Fechas de la red» de la tarjeta (ajuste, bloque 1,000,000 mientras no pase, halving), cada una con su tramo de bronce y la aproximación de arriba. **En ningún otro sitio**: ni en la cabecera, ni en la entrada, ni en un push, ni en el Diario. La estimación la hace el servidor: el ajuste, con `estimatedRetargetDate` del nodo; el millón y el halving, desde ahí a **10 minutos por bloque** (`ts_ajuste + (faltan − faltan_ajuste) × 600`), siempre «aprox.». Los tramos: el ajuste, `1 − faltan/2016`; el millón, `altura/1,000,000`; el halving, lo recorrido de su época de 210,000.

---

## 5. Contrato de datos (lo que Opus construye)

### Entorno
| Variable | Qué es |
|---|---|
| `MEMPOOL_URL` | La base de la API del nodo, **con `/api` y sin barra final** (solo `http://` o `https://`; otra cosa se ignora y se avisa una vez en el registro, sin escribir el valor). En los servicios **`app` y `avisos`** (los dos llaman a `verificar_tx`). Vacía = sin nodo: ni tarjeta, ni campana, ni comprobación de TXID. |
| `MEMPOOL_CABECERAS` | Opcional. Un objeto JSON de cabeceras de más (por si el dueño pone Cloudflare Access: `CF-Access-Client-Id`, `CF-Access-Client-Secret`). Son secretos: en `.env`, **nunca** en el registro, en la auditoría ni en `/api/sistema`. JSON mal escrito = se ignora. |
| `HALVING_FECHA` | Como está (59). Vacía en producción. |

**Fuente única, sin respaldo público** (decisión del dueño), **y sin excepción**: la dirección del servidor público **desaparece del código** (hoy es la constante `MEMPOOL` de `server.py`). La altura, las comisiones, el ajuste **y el TXID** salen solo del nodo; si no responde, se dice y se usa el último dato bueno. **Sin `MEMPOOL_URL`** no hay tarjeta, ni campana, **ni comprobación de TXID** (la lista enseña el TXID sin estado y `/api/tx` responde 503 «No se pudo comprobar ahora.»): así, si la variable falta en un servicio (sobre todo en `avisos`, que nadie mira), **ningún TXID sale a un tercero sin que se note**; lo peor que pasa es que no se comprueba. `scripts/verificar-despliegue.sh` comprueba que `/api/red` dice `configurado: true` **y** que el servicio `avisos` tiene la variable.

### Lo que se le pide al nodo (todo por `_get_json`, que las pruebas simulan)
| Petición | Para qué | Campos que se leen |
|---|---|---|
| `GET {base}/v1/blocks` | los últimos 15 bloques: la altura, la hora del último y «la última hora» en **una** petición (comprobado el formato: lista de `{height, timestamp, …}`, el primero es la punta) | `height`, `timestamp` |
| `GET {base}/blocks/tip/height` | reserva si la anterior falta o cambia (da solo la altura: la tarjeta sale sin «hace» ni «la última hora») y lo que ya usa `_altura_punta` | número |
| `GET {base}/v1/fees/recommended` | comisiones | `fastestFee`, `halfHourFee`, `hourFee` |
| `GET {base}/v1/difficulty-adjustment` | ajuste | `nextRetargetHeight`, `remainingBlocks`, `estimatedRetargetDate` (ms) |
| `GET {base}/v1/blocks/<altura>` | solo si un bloque raro de hoy ya no está entre los 15: su hora (se guarda en memoria por altura; no cambia) | `height`, `timestamp` |
| `GET {base}/tx/<txid>` | verificar el TXID (igual que hoy) | `status.confirmed`, `status.block_height`, `status.block_time`, `fee` |

`/blocks/tip/hash` **no se usa** (devuelve texto, no JSON). `_get_json` gana un parámetro opcional de cabeceras que solo se pasa si hay `MEMPOOL_CABECERAS` (así los simulacros de las pruebas de hoy siguen valiendo).

### Cómo se consulta
- **Nunca dentro del request**: `/api/red` responde con lo que hay en memoria y, si el dato tiene más de **45 s** (`RED_TTL`), lanza **un** hilo daemon que lo refresca (una bandera bajo el candado: nunca dos a la vez; el candado no se retiene mientras se habla con el nodo). Es el patrón del relleno del histórico.
- **Tiempo de espera 5 s** por petición. Si la primera (`/v1/blocks`) falla, no se hacen las demás. **Un solo reintento, con espera**: tras un 502/503 (el nodo reiniciando), una vez más a los 2 s; después, nada hasta **20 s** más tarde (caché negativa). Sin ráfagas.
- Carga máxima: 2 procesos × 3 peticiones cada 45 s ≈ **8 por minuto**, muy por debajo del límite del nodo (10 por segundo). **No hace falta pedirle nada al dueño**: basta con respetarlo. El navegador nunca le habla.
- **Validación** de cada parte por separado (lo que no valga queda `null` y no rompe lo demás): altura entera entre 800,000 y 10,000,000 y nunca más de 6 por debajo de la última buena; para «la última hora», solo horas dentro de los últimos 60 minutos del reloj del servidor (una hora adelantada no se dibuja); comisiones enteras de 1 a 100,000.
- **Qué se guarda**: nada en la base. El último dato bueno, en memoria de cada proceso, con su antigüedad. `tx_cache` sigue como hoy. **Nunca** se guardan ni se devuelven la dirección, las cabeceras ni quién preguntó.

### `GET /api/red`
Lectura, cualquier cuenta con sesión (también lectores y la tele); sin sesión, 401 (no está en `PUBLICAS`; la entrada no sabe nada del nodo). Solo `GET`. `Cache-Control: no-store`, `Vary: Cookie`. No escribe ni audita. **Siempre 200**:

```json
{
  "configurado": true,
  "estado": "al-dia",
  "ahora": 1796177221,
  "edad": 12,
  "bloque": { "altura": 978409, "ts": 1796176981 },
  "hora": [1796176981, 1796176903, 1796176614, 1796176124, 1796175417, 1796174952, 1796174032, 1796173961],
  "comisiones": { "pronto": 2, "media": 1, "hora": 1 },
  "ajuste": { "altura": 979776, "faltan": 1367, "ts": 1797065740, "tramo": 0.322 },
  "millon": { "altura": 1000000, "faltan": 21591, "ts": 1809200000, "tramo": 0.978 },
  "halving": { "altura": 1050000, "faltan": 71591, "ts": 1839200000, "tramo": 0.659 },
  "hoy": []
}
```
- `configurado: false` → es todo lo que trae.
- `estado` (el servidor solo pregunta al nodo cuando alguien pregunta al servidor, así que **un dato viejo no es una caída**):
  - `"al-dia"`: el último intento salió bien y el dato tiene 180 s o menos.
  - `"cargando"`: no hay dato todavía, o el que hay tiene más de 180 s y **se acaba de lanzar el refresco** (nadie preguntaba). Trae lo que haya, con su `edad`. El cliente vuelve a preguntar a los 3 s (dos veces como mucho; después, su ritmo de 60 s) y **no toca la campana** con esa respuesta.
  - `"sin-conexion"`: **el último intento falló** (espera agotada, 502, respuesta sin altura válida). Trae el último `bloque` bueno si lo hay, con su `edad` (`null` si nunca hubo dato).
- `ahora`: el reloj del servidor, en segundos (el cliente calcula «hace» con él; «hace» nunca es negativo: una hora adelantada se enseña como «hace un momento»). `hora`: las horas de los bloques de los últimos 60 minutos, del más nuevo al más viejo.
- `hoy`: los bloques raros cuyo día de El Salvador es hoy: `{ "tipo": "mil" | "ajuste" | "halving" | "millon", "altura", "ts" }`; el halving y el millón, también al día siguiente si llegaron después de las 18:00. Sale de la altura (los candidatos a menos de 300 bloques de la punta) y de la hora de cada uno; **no hace falta tabla ni migración** (el nodo recuerda cuándo fue cada bloque).
- Cualquier parte puede venir `null`.

### `GET /api/tx/<txid>` (lo que cambia)
- Usa siempre la base del nodo. Sin `MEMPOOL_URL`: 503 «No se pudo comprobar ahora.» si no hay nada en `tx_cache`, o lo guardado marcado `desactualizado`. `_altura_punta` reutiliza la altura de `/api/red` si es fresca.
- Si el nodo no responde: lo guardado en `tx_cache`, marcado `desactualizado` (como hoy), o 503 con **«No se pudo comprobar ahora.»** (hoy nombra al servidor público: se quita; nadie tiene la culpa). **Nunca** se pregunta a un tercero por un TXID.
- `avisos.py` no cambia de lógica (reintenta en su siguiente pasada; sin la variable, no pregunta a nadie), pero **necesita `MEMPOOL_URL` y `MEMPOOL_CABECERAS` en su servicio**.

### `GET /api/sistema` (admin)
Suma `nodo: { configurado, responde, ms, altura, edad }` (del proceso `app`; el de `avisos` lo mira la prueba de humo). Sin dirección ni cabeceras.

### El cliente
- Módulo nuevo `red.js` (su `modulepreload`; hoy hay 70 módulos): `cargarRed()` después del primer pintado y luego **cada 60 s con la página visible** (con `actualizarSuave`); `api()` (lectura: reintenta sola). Pinta la tarjeta y la de la tele, detecta el bloque nuevo y pide el toque. Sin `localStorage` salvo las marcas de `libro.fiestas` (`red#<altura>`, opacas, con `try/catch`).
- **Cero llamadas a terceros** desde el navegador; la CSP no cambia. Los bloques de «la última hora» son `<use>` con su atributo `x` (no `style`).
- `lib.js` (puras, con JSDoc y pruebas): `tipoBloque(altura)`, `haceCuanto(s)`, `fechaAprox(ts, ahora)`, `puntosUltimaHora(hora, ahora)`.

### Seguridad y operación (para `docs/operacion.md`)
- El nodo ya limita a 10 peticiones por segundo por IP y la app pregunta unas 8 veces por minuto: se respeta sin más (caché de 45 s, un reintento con espera, último valor bueno).
- Los contenedores `app` y `avisos` necesitan salida HTTPS al host del nodo (hoy ya salen a internet para el precio, los TXID y el push: `docker-compose.yml` solo gana las dos variables en los dos servicios).
- El nodo ve solo la IP del servidor; nunca la de la familia ni qué cuenta pregunta.

---

## 6. Presupuesto (cuentas de maqueta; Opus las mide)

| Pieza | Nodos | Animaciones a la vista | Contra qué tope |
|---|---|---|---|
| Tarjeta «Pulso de la red» | **0 en la escena** (unos 70 elementos de interfaz: el emblema 11, el relieve 5, hasta 15 `<use>` de bloques, la regla y sus marcas, tres fichas, tres tramos) | 0 en reposo (la campana del emblema y el bloque que cae: una vez, ≤ 1.1 s) | — |
| La tele: la altura en el cielo y el camino de bloques | la altura, 0; el camino, **hasta 25 quietos** en su capa | 0 en reposo | la escena de la tele mide 705–921 de 1100 |
| **Bloque cualquiera** | **+4 durante 4 s** (dos `<svg>` pequeños con un trazo cada uno: la luz y los arcos); la campana ya está | **+3 durante 4 s**, una por capa (campana, luz, arcos) | teléfono: ~830 → 834 de 1100; día normal 17–20 animaciones → 20–23 de 110; **tele: sin la luz y con los ambientales en pausa, no sube (ver «La pantalla grande»)** |
| **Ajuste** (tres toques) | +4 durante 7 s | +3 durante 7 s | igual |
| **Múltiplo de 1,000** | **+8 durante 12 s** (el toque, 4; la capa de los tres farolitos, 4) | +4, una por capa | igual (tele: ver «La pantalla grande») |
| **Halving** | lo del 59 (medido: 839 en el clímax) **+4** (la segunda capa de farolitos, la de los cuatro que se apagan) | 15 + 1 | ya declarado; +4 |
| **La noche del millón** | como una fiesta de «campamento» sin «Tú» ni cumbre; los diez farolitos son una capa de cinco trazos (halos, cuerpos, llamas, y el halo y el cuerpo del de oro): **+2** sobre la de siete | ≤ 20 (el campamento midió 20) | tope 1100; frente sin cambios |
| Valle (300) y osos (46) | **0** | 0 | no se tocan |

**No hay que recortar en otro sitio**: fuera de esos segundos, **la escena pesa lo mismo que hoy** (nada nuevo dibujado en reposo); el carácter nuevo está en la tarjeta, que es interfaz y no cuenta para los topes de la escena. De noche (22–5) y con «esenciales» o «ninguno», 0.

**En el banco** (`tests/banco_rendimiento.mjs`; cada caso suma minutos al CI: solo cuatro):
- `{ caso: 'bloque, día', dia: '2026-11-25', hora: 10, declara: +4 sobre el día normal, red: 'comun', en: 1000 }`: medido a mitad del toque; el banco espera las capas de `PESO_TOQUE.comun`, cada una con 1 animación, y **los mismos ambientales** que declara el mapa.
- `{ caso: 'bloque 1,000, tarde', hora: 16, declara: +8, red: 'mil', en: 3000 }`.
- En `TELE`: todos los casos de hoy suman el camino (hasta +25 nodos, con el nodo simulado), y uno nuevo, `{ caso: 'tele noche, bloque 1,000', hora: 20.5, red: 'mil' }` contra `TOPE_TV` (la noche es cuando la tele va más cargada: el caso que puede pasarse; si se pasa, en la tele el mil va con los dos toques y sin farolitos).
- `{ caso: 'la noche del millón', dia: '2026-11-25', hora: 19, fiesta: 'millon', en: 9000 }`.
El toque se lanza en el banco con la misma función de la guía («Probar el toque del bloque»), sin red.

---

## 7. El menú de ideas (pedido del dueño: creatividad, todo en el 60)

### Las que entran en el campamento 60
| # | Idea | Dónde está diseñada | Costo |
|---|---|---|---|
| N1 | **La campana del bloque**: un toque por bloque, con los arcos a los lados | §2 | +2 nodos, 4 s |
| N2 | **La luz del arco**: el campanario se enciende un instante con cada toque | §2 | +2 nodos, 1 animación |
| N3 | **«La última hora» en bloques de piedra**: el ritmo de la red, tallado; el último, de bronce, cae en su sitio | §1 | 0 en la escena |
| N4 | **El bronce como color del nodo** y **el campanario como emblema** de la tarjeta (su campana se mece con cada bloque) | §1 | 0 en la escena; 4 variables y 2 símbolos |
| N5 | **El eco al abrir**: si el bloque llegó hace menos de 90 s, suena al entrar | §2 | 0 |
| N6 | **Los toques tienen idioma**: uno (bloque), tres pausados (ajuste), dos con tres farolitos (el mil) | §3 | +4 a +8, segundos |
| N7 | **El halving contado con luz**: de ocho farolitos, cuatro se apagan a media altura | §3 | +4 nodos sobre la fiesta del 59 |
| N8 | **La noche del millón**: diez farolitos en escalera, el décimo de oro; una vez en la vida de la app | §3 | como una fiesta de hito |
| N9 | **Fechas de la red con su tramo recorrido** en bronce, siempre «aprox.» | §1 y §4 | 0 |
| N10 | **La línea del día raro** en la tarjeta («Hoy la red pasó el bloque 979,000.») | §1 | 0 |
| N11 | **En la tele, el nodo en la escena**: la altura escrita en el cielo sobre la torre, **el camino de bloques** por el suelo hasta el pueblo y la campana que toca en la sala | «La pantalla grande» | hasta 25 nodos quietos en una capa; ≤ 24 animaciones |
| N12 | **«Comprobado con tu nodo»** en el TXID, la fila «Nodo» del estado del sistema y la tarjeta de bronce de la fiesta de la red | §1 y §5 | 0 |

### Ideas para después (numeradas; ninguna entra ahora)
| # | Idea | Costo estimado | Por qué no entró |
|---|---|---|---|
| D1 | **La mempool como paisaje**: las transacciones en espera como niebla del lago, nubes o piscuchas | 0–6 nodos, 1 ambiental | Se lee como señal («hay cola, espera») y roza «clima real», descartado; el cielo y la niebla tienen sus reglas (53A, 53B). **No recomendada.** |
| D2 | **El reloj de la torre** marca los minutos desde el último bloque | +3 nodos y un repintado por minuto | Es el contador con otro nombre, rompe «nada se redibuja al cambiar de hora» y un reloj «atrasado» inquieta. **No recomendada.** |
| D3 | **Una ventana del pueblo se enciende por bloque** de noche | 0 nodos, repintados | Choca con el horario de las luces (`data-luces`, 40 y 52) y con la noche quieta; las ventanas «no llevan nada de nadie». **No recomendada.** |
| D4 | **El farol de la torre late de noche** con cada bloque | +1 animación de noche | De noche la escena ya va en 40 animaciones y el pueblo duerme. **No recomendada.** |
| D5 | **La altura del bloque bajo el precio**, siempre a la vista | 0 nodos | La cabecera ya va justa (en la pantalla grande el D le quitó dos datos); para eso está la tarjeta. Barata si el dueño la pide. |
| D6 | **La piedra del millón**: una obra más del pueblo (`obrasDelPueblo`), una losa con «1,000,000» en el atrio desde ese día | +1 nodo fijo (tope de obras: 12) | Hay que esperar a que pase y fijar su fecha en el código; se decide viendo la noche del millón. La mejor candidata a quedarse. |
| D7 | **El millón en «tal día como hoy»** (23): cada aniversario, «Hace un año la red llegó al bloque 1,000,000.» | 0 nodos; una constante con la fecha | Solo se puede escribir después de que pase. Una línea de código entonces. |
| D8 | **Un sello único del millón en «Tu historia»** | ≤ 12 nodos en un dibujo | Roza los distintivos coleccionables (descartados) y «Tu historia» es de quien anota; D6 y D7 lo cuentan mejor y para todos. |
| D9 | **«En tiempos del bloque…»**: cada compra guarda la altura del momento en que se anotó, y el comprobante la dice (solo quien anota; al lector, en voz del libro) | 0 nodos; **migración 20** | Hace depender el anotar de un dato del nodo (nunca debe frenar una compra) y pide migración; bonito para el comprobante, sin prisa. |
| D10 | **El Diario del domingo cuenta la semana de la red** («Esta semana la red sumó 1,012 bloques.») | 0 nodos; paridad `ritmo.py` ↔ `lib.js` | El Diario es del libro y sin cifras de más; y `avisos` dependería del nodo para un texto. |
| D11 | **Aviso push el día del halving o del millón** | 0 nodos; categoría nueva | Es un aviso de la red, no del libro; la fiesta al abrir ya lo cuenta. |
| D12 | **La víspera del halving como historia de varios días** (53C): el pueblo arma la ramada los tres días antes | 0 nodos (reusa la ramada) | El motor de historias sale solo de la fecha y la del halving no se sabe hasta días antes; habría que alimentarlo con un dato del servidor. La más bonita de las que esperan. |
| D13 | **Los bloques en el sismógrafo de la tele** | +1 trazo en `#tv-sismo` | La tele acaba de perder dos datos; primero ver el renglón del reloj en la sala. |
| D14 | **Comparar el saldo anotado con una wallet de solo lectura** | servidor; guarda un xpub | Delicado (privacidad y seguridad); el plan ya lo deja «más adelante». |
| D15 | **Lo que pagó de comisión cada compra, en contexto** | 0 nodos | Es «comisiones exactas por compra», descartado por el dueño. **No.** |
| D16 | **La escalera en la torre el día del ajuste** (alguien subió a ponerla en hora) | +2 nodos ese día | **Probada y descartada con captura** ([`descartado-escalera.png`](../pulido-visual/nodo/descartado-escalera.png)): a 390 px es un rayón marrón y a 1440 se ve montada, apoyada contra la fachada. Los tres toques lo dicen mejor sin dibujar nada. |
| D18 | **El camino de bloques y la altura en el cielo, también en la app de escritorio** (de 1600 px en adelante) | hasta 25 nodos quietos | En la app el suelo queda junto a «Anotar compra» y el cielo de la izquierda es del saldo y sus tres datos; se decide viendo la tele en la sala. |
| D19 | **El halving como una luz en la sierra del horizonte** (composición B) | +2 nodos y un rótulo | Pide un dibujo nuevo sobre la sierra lejana, contra el cielo, para algo que falta año y medio; la fecha ya está en la tarjeta y en la tele. |
| D17 | **El emblema de la tarjeta sigue la hora** (la torre con los colores del cielo de la escena, no los del tema) | 0 en la escena | La tarjeta es interfaz y sigue el tema, como todas; mezclar los dos relojes en una tarjeta confunde. Para una pasada de pulido. |

---

## Decidido (por Fable; no se vuelve a preguntar)
- **El nodo es la campana, y su color es el bronce.** Sin osito mensajero, sin osito contador, sin distintivos, sin sonido (las campanas siguen mudas).
- **Nada de minimalismo, y tampoco ruido** (pedido del dueño): la tarjeta lleva emblema, luz, relieve, bloques con volumen, fichas talladas y tramos de bronce; el valle, la luz del arco; lo raro, luces con significado. El carácter se pone con diseño (forma, luz, color propio), no con más movimiento.
- **En la pantalla grande el nodo no lleva caja**: de tres composiciones probadas se elige «la placa de la torre» (la altura escrita en el cielo sobre la torre, con la voz del saldo y a la mitad de su tamaño; la última hora, un camino de bloques por el suelo que llega al pueblo). Sin comisiones y sin tutear. La columna del saldo no se toca. Es solo de la tele: en la app, sobre la escena, del nodo solo va el toque.
- **Lo ve toda la familia igual** (admin, lectores y la pantalla grande): es de la casa. Solo cambia la voz («tu nodo» / «el nodo del libro»). `/api/red` es de lectura con sesión, nunca en la entrada, y nadie guarda quién miró.
- **La tarjeta va al final de «Gráficos»**, se llama «Pulso de la red», no tiene botones y **no existe si no hay nodo**. Sin conexión es **un renglón** en voz baja (sin bronce), con el último dato y su antigüedad; **un dato viejo no es «sin conexión»**.
- **«La última hora»** entra, en bloques de piedra; el último, de bronce. **Las comisiones son tres fichas iguales**, sin adjetivo ni color, y hay una prueba de palabras enteras que lo vigila. El porcentaje del ajuste no se enseña. **Las fechas, siempre «aprox.»**, con su tramo, y solo en la tarjeta.
- **El toque del bloque**: la campana, la luz del arco y un par de arcos; una vez, 4 s, solo con «todos», solo si se ve y si de verdad acaba de llegar, uno cada 10 minutos como mucho, nunca de 22 a 5, y cede ante la fiesta, el que camina, la campana de las doce y los Santos. El toque que no se vio no se repite, salvo el eco de 90 s al abrir (el mil, el halving y el millón sí se ven al abrir ese día: van aparte).
- **Los arcos van a los lados del campanario**: oscuros de día (el tono del hueco apagado) y de cal de noche (`--nieve`); nunca ámbar: el naranja queda para la fiesta.
- **El ajuste son tres toques; el mil, dos toques y tres farolitos**, y el mil se ve al abrir ese día, una vez por aparato.
- **El halving sale de la altura** (bloque 1,050,000), usa la fiesta del 59 y gana su gesto: **de ocho farolitos, cuatro se apagan**. `HALVING_FECHA` se queda vacía, de respaldo manual. **El millón** es una escala nueva del mismo guion (18 s, diez farolitos en escalera, el décimo de oro, sin «Tú» ni la cumbre), una sola vez. Las dos se ven al abrir ese día (y el siguiente si el bloque llegó después de las 18:00), se saltan con un toque, y su tarjeta lleva filo de bronce; la marca es `red#<altura>`.
- **Sin tabla ni migración**: lo raro de hoy sale de la altura y de la hora de cada bloque, que el nodo recuerda.
- **Fuente única, sin excepción**: nada se le pregunta a un tercero, tampoco un TXID; la dirección del servidor público sale del código. Sin `MEMPOOL_URL` no se comprueba ningún TXID (y se ve).
- **El servidor consulta en segundo plano**, con caché de 45 s, espera de 5 s y un solo reintento; `/api/red` siempre responde 200.
- **Ni push, ni Diario, ni entrada, ni línea de hoy** hablan del nodo.
- La escalera del ajuste, la mempool como paisaje y el reloj de la torre: **no**.

## Reglas que se reabren (dicho claro)
- **«Un principal y hasta tres ambientales»** (51) gana una tercera cosa: **el toque**, un gesto breve que no es actor. Límites: como mucho 12 s, hasta 4 capas pequeñas con 1 animación cada una, uno cada 10 minutos, solo con «todos», nunca de noche, y convive con el principal y los ambientales sin esconderlos. Hoy solo existe el del bloque; un toque nuevo se declara en `PESO_TOQUE`.
- **El naranja ya no es el único color con oficio**: el **bronce** es el del nodo (la tarjeta, la de la tele y la de la fiesta de la red). No se usa para nada más. Con el acento dorado (`html[data-acento="oro"]`, campamento 05), donde la acción ya es de oro, el del nodo pasa a **cobre** (`--bronce: #b9744a` y sus tres tonos), para que sigan sin confundirse.
- **Lo que cambia de la parte B ya adoptada** (24 nov): el múltiplo de 1,000 **sí se ve al abrir** ese día (B3 decía que lo que no viste no se repite) y lleva **tres farolitos** en lugar de uno; el ajuste va **sin el sacristán a la puerta de la torre** (tres toques; el sacristán ya tiene su recorrido del 52 y moverlo por un dato del servidor obligaba a rehacer `.v-vecinos`); los arcos del toque van a los lados y no arriba; el millón lleva los diez farolitos **en hilera** y el halving pasa de cuatro a ocho, de los que cuatro se apagan; la tarjeta deja de ser «un dato tranquilo» sin adornos (pedido del dueño: nada de minimalismo); y en la tele, el nodo en la escena (la altura en el cielo y el camino de bloques) en lugar de una línea.
- **«La escena sigue lo real»** se amplía: además de la hora, la luna y la época, sigue la red (solo si hay nodo).
- **La tele** gana dos piezas en la escena (la altura en el cielo y el camino de bloques), después de que el D le quitara dos datos; y **«nada que cambie en la escena salvo lo que mueve la hora»** gana otra excepción: el camino de bloques de la tele se rehace cuando llega un bloque (su capa pequeña, unos 25 nodos; no el dibujo grande).
- **«Probar la celebración»** pasa de siete a ocho botones; la fiesta del halving del 59 pasa de cuatro farolitos a ocho (cuatro se apagan).
- El texto del 503 de `/api/tx` deja de nombrar al servidor público, y **una instalación sin `MEMPOOL_URL` deja de comprobar TXID** (hoy lo hace en un servidor público).

## Lo que puede no verse bien (avisado)
- En el teléfono el toque mide unos 16 px: es discreto a propósito (la luz del arco es lo que más se nota). Si al dueño le parece poco, la salida es subir el grosor del trazo (1.2 → 1.6), no agrandar los arcos (a 390 la torre está pegada al borde).
- A 320 px el sendero naranja arranca justo detrás de la torre: es el sitio más apretado de todos los tamaños.
- Con la cabina del teleférico parada junto a la torre (pantallas anchas), el arco derecho pasa por detrás de ella: por eso la capa del toque va debajo de la de la cabina.
- La tarjeta en el teléfono es larga (unos 700 px): va la última de su pestaña para no empujar los gráficos.
- El tramo del millón va al 98 %: es verdad, pero parece «casi lleno» durante meses.
- En el recorte de lo raro de la maqueta, la tarjeta de la fiesta tapa en parte las tarjetas de arriba de la app: en la app va donde va la del hito.
- La tele de noche va justa de animaciones (ver «La pantalla grande»): por eso allí el toque pausa los ambientales. Con los tres farolitos del mil, de noche, puede rozar el tope: lo decide el banco.

## Sin probar aquí
- Nada de esto corre: son maquetas. Las capturas son del pueblo real de la app (recortado) con lo nuevo dibujado encima, y la tarjeta es HTML con las variables de la app copiadas a mano.
- El contraste de `--bronce-txt` y de los textos sobre la luz de la esquina no pasó por axe (la maqueta no usa `--bronce-txt` para texto; si Opus lo usa, que lo mida: 4.5:1).
- El nodo de verdad desde el servidor (`/v1/blocks` en su versión de desarrollo: comprobado el formato en la API pública, **no en su instancia**), el túnel caído y el 502 tras un reinicio.
- iPhone, Safari y la tele real: el toque son capas pequeñas con una animación de `transform`/`opacity` cada una, lo mismo que la campana de las doce, que ya está en producción.

---

## Plan para Opus (en orden; una rama, un PR)

1. **Servidor, la base** (`app/server.py`): `MEMPOOL_URL` y `MEMPOOL_CABECERAS` (validadas, nunca al registro); `_base_mempool()`; `_get_json` con cabeceras opcionales; `verificar_tx` y `_altura_punta` sobre la base; **quitar la constante del servidor público**; el texto nuevo del 503. Pruebas (`test_api`, simulando `_get_json`; las de TXID de hoy pasan a fijar `MEMPOOL_URL` a una base de prueba): con la variable, todas las direcciones pedidas empiezan por la base (también cuando el nodo falla); **sin ella, `_get_json` no se llama ni una vez** al verificar un TXID (ni desde `avisos._txid`) y `/api/tx` da 503 o lo guardado; en todo `app/` no queda la dirección del servidor público (una prueba la busca en el código); variable mal escrita se ignora; las cabeceras llegan a `_get_json` y no aparecen en ninguna respuesta ni en el registro.
2. **`/api/red`**: el estado en memoria, el hilo de refresco (bandera, candado suelto), TTL 45 s, espera 5 s, un reintento a los 2 s tras 502/503, caché negativa de 20 s, validación por partes, las estimaciones y los tramos, `hoy`. Pruebas: sin configurar `{configurado: false}`; primera vez `cargando` y después `al-dia` (en las pruebas el refresco se llama de forma síncrona: `server._refrescar_red()`); **un dato de hace 10 minutos sin fallo da `cargando`, no `sin-conexion`**, y tras el refresco, `al-dia`; cada parte `null` si su petición falla o trae basura (texto, negativos, booleanos, alturas absurdas, una altura 50 bloques por debajo); `sin-conexion` solo tras un intento fallido, con el último dato y su `edad`; **nunca 5xx**; un solo refresco aunque lleguen 20 peticiones a la vez; no más de una tanda por TTL; el reintento único; 401 sin sesión; **la lectora lo lee igual que el admin**; `/api/estado` sigue dando solo `{abierto}`; `POST` 405; `no-store` y `Vary: Cookie`; no escribe en la base ni en la auditoría (contar filas antes y después); la respuesta no contiene la dirección ni las cabeceras; `hoy` con un bloque 979,000 de hoy, de ayer (no), el halving de ayer a las 19:00 (sí) y a las 10:00 (no); 1,008,000 sale como `ajuste`. `/api/sistema` con su fila `nodo` (solo el admin).
3. **`lib.js`**: `tipoBloque`, `haceCuanto`, `fechaAprox`, `puntosUltimaHora`, `guionFiesta('millon')` con `MS_FIESTA.millon = 18000`, y el halving con sus ocho farolitos en dos tandas. `arte-fiesta.js`: `toqueBloque`, `luzDelArco`, `farolitos` hasta 10 con el de oro (`fi-oro`), y la tanda que se apaga. `test_lib`: la precedencia y las coincidencias (1,000,000; 1,050,000; 1,008,000; 2,016; 0), los textos de «hace» y de las fechas en cada tramo (nunca un día exacto a más de 60 días), los puntos de la última hora (ninguno fuera de 0–100 %, las horas adelantadas fuera), el guion del millón y el del halving en sus cuatro versiones (noche, lluvia, «esenciales», «ninguno») y sin «Tú» ni cumbre, el arte sin `style` ni `NaN`. `tsc` en verde.
4. **La tarjeta** (`red.js`, `index.html`, `styles.css` desde `nodo.css`, `guia.html`): `#red` con `data-p="graficos"`, el bronce (variables en claro, oscuro y alto contraste), el emblema, el relieve, «la última hora», las fichas, los tramos (el ancho, por CSSOM: `el.style.width`), sus estados, la voz del lector (`data-libro`), la línea del día raro; «comprobado con tu nodo» en la lista; la fila «Nodo» del sistema; la tarjeta de bronce de la fiesta. Los símbolos `cubo` y `campanario` en los dos sprites e `ICONOS`; `#red` en «una sola tarjeta» y en la lista del material; `modulepreload`; el servidor de pruebas (`tests/servidor_prueba.py`) gana un nodo simulado con una variable (`RED=al-dia|caido|sin|mil|ajuste|millon|halving`) que fija lo que devuelve `_get_json` para la base de prueba. Lo de la tele (`#tv-red` y `svg.tv-camino`, en `colocarTarjetas`; sin caja, sin comisiones ni «tu»; la fecha que gira; sin consultas mientras duerme). `test_ui` (bloque nuevo «campamento 60», eligiendo la pestaña «Gráficos»; y en `#tv` a 1920×1080: ni la altura ni el camino tocan el saldo, la montaña, el sendero, «Tú», el lago ni los rótulos en las esquinas de la deriva; sus textos a 26 px o más salvo el rótulo de 16.4; con un saldo de nueve cifras la altura no sale y el camino sí; desaparecen sin conexión y de 23 a 5 no hay peticiones a `/api/red`): sin nodo no hay sección, ni tarjeta en la tele, ni capas; al día, los textos exactos con `innerText`; **la lectora ve la misma tarjeta con «desde el nodo del libro»** y ningún «tu»; sin conexión, el renglón, sin emblema y sin botón; la prueba de las palabras prohibidas (enteras); a 320, 390, 768, 1440 y 2560 sin desbordar, con letra grande y alto contraste; axe en los dos estados, claro y oscuro (el contraste de todo texto sobre la luz de bronce).
5. **El valle** (`red.js`, `cielo.js: tocaElBloque` y `PESO_TOQUE`, `COSTUMBRES.bloque = true`, `styles.css`): el toque sobre la capa de la campana y sus dos capas (debajo de la cabina), las condiciones de «nunca ruido», el eco de 90 s, el ajuste, el mil (al abrir, con su marca; sin farolitos con `data-lluvia`); en la tele (`html[data-tv]`, que ya tiene la capa de la campana: medido), el toque va sin la luz y con los ambientales en pausa mientras dura. `test_ui`: con el nodo simulado subiendo la altura, aparecen las capas, cada una con una animación de solo `transform`/`opacity`, sin `style` de más ni `NaN`, y se quitan al acabar (`vigilarPiezas`); no cambia `data-mueve` ni `data-ambiente`; un segundo bloque antes de 10 minutos no toca; de noche, con «esenciales», con «ninguno», en Viernes Santo, a las 12:02, con `data-camina` y con la página oculta, nada; el eco con un bloque de hace 30 s (sí), de hace 5 min (no) y con la hora 40 s adelantada (no); la altura que sube tras una respuesta `cargando` o tras 5 minutos sin preguntar no toca; el mil al abrir una vez (admin y lectora), no al recargar, y con y sin lluvia; la lista de la pausa al deslizar.
6. **Lo raro grande** (`celebracion.js`, `fiesta.js`): `hoy` de `/api/red` alimenta la fiesta del halving (junto a `HALVING_FECHA`) y la del millón; la marca `red#<altura>`; primero la fiesta del libro si coinciden; el botón «El bloque un millón» y «Probar el toque del bloque» en la guía. `test_ui`: la lectora ve la del millón al abrir, sin «Tú», con su tarjeta de bronce; al recargar no se repite; se salta con una tecla; el halving por altura y por `HALVING_FECHA` a la vez da **una** fiesta; en el halving hay dos capas de farolitos.
7. **El banco**: los cuatro casos de §6 y `PESO_TOQUE`; correrlo entero antes y después (los casos de hoy no deben cambiar ni un nodo, salvo el del halving: +4).
8. **Documentos y cierre**: `CAMBIOS` (una entrada arriba, 3 a 6 frases sin tecnicismos; cabe en 360×640), el documento del campamento (`60-el-nodo.md`: lo hecho, lo medido, lo que cambió de este diseño y por qué), su línea en el índice de `CLAUDE.md` (API: `/api/red`; módulos: 71; «Probar la celebración»: ocho; el bronce en «Un solo lenguaje»), `docs/operacion.md` («Stack»: la ruta, las variables, el hilo; «Producción»: `MEMPOOL_URL` en `app` y `avisos`), `.env.example`, el README (la sección del nodo y **el diagrama Mermaid**: `app` y `avisos` hablan con el nodo del dueño por el túnel; **el servidor público de TXID sale del diagrama**), `scripts/verificar-despliegue.sh` (`/api/red` configurado y la variable en `avisos`) y la fila del 60 en el 66.
9. **Verificación**: la «Definición de terminado» entera (`verificar_todo.mjs`, capturas a 320, 390, 768, 1440 y 2560, claro y oscuro, día y noche, letra grande, alto contraste, acostado, tres niveles de efectos) y lo que solo puede hacer el dueño (abajo).

### Lo que Opus necesita del dueño
- **`MEMPOOL_URL`** en el `.env` del servidor (la dirección que ya pasó, con `/api`), en `app` y en `avisos`, **antes de desplegar** (sin ella los TXID dejan de comprobarse). Nada más para arrancar.
- Desde el servidor, un `curl` a `{base}/v1/blocks` y a `{base}/v1/blocks/978000` (confirmar que su versión los tiene; si no, la tarjeta sale sin «la última hora» y se le dice).
- Si algún día pone Cloudflare Access: las dos cabeceras, en `MEMPOOL_CABECERAS`.
- Dejar `HALVING_FECHA` vacía.
- Mirar en su iPhone y en el monitor de la sala si el toque se ve lo justo (ni invisible ni inquieto) y «Medir este aparato» de día.
