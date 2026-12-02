# Campamento 60 · El nodo: el diseño de Fable (2 dic 2026)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). De dónde viene: el plan ([39–50](39-50-la-vida-del-valle-plan.md), «Campamento 60»), la parte B ya decidida ([decisiones de diseño](39-50-decisiones-diseno.md): tarjeta «Pulso de la red», campana con cada bloque, gestos para lo raro; **no** osito mensajero, **no** osito contador, **no** distintivos coleccionables), [el director del valle (51)](51-el-director-del-valle.md), [la fiesta del hito (59)](59-la-fiesta-del-hito.md), [la campana en su capa (49)](49-el-pueblo-se-mueve-2.md) y [la pantalla grande (D)](D-pantalla-grande-1080.md).

**Esto es diseño, no código.** No se tocó `app/` ni las pruebas. Opus lo implementa con el «Plan para Opus» del final. Los nodos y las animaciones de este documento son **cuentas de maqueta** (qué piezas se añaden), no medidas del banco: Opus las mide al implementar.

**Maquetas** (HTML y SVG estáticos, sin dependencias): [`docs/pulido-visual/nodo/tarjeta.html`](../pulido-visual/nodo/tarjeta.html) y [`valle.html`](../pulido-visual/nodo/valle.html) (con `?tema=claro` u `?tema=oscuro`; `&quieto` deja el gesto a medias), su hoja [`nodo.css`](../pulido-visual/nodo/nodo.css) (las reglas nuevas que se proponen, listas para pasar a `styles.css`) y el script que arma el valle sobre el pueblo de la app de verdad ([`hacer-valle.mjs`](../pulido-visual/nodo/hacer-valle.mjs)).

## La idea en una frase
**El nodo es la campana del pueblo.** Cada bloque es un toque de la campana de la torre; el dato tranquilo vive en una sola tarjeta; lo raro de la red es una fiesta del pueblo, nunca de «Tú». Todo informa; nada opina, nada se colecciona y nada premia tener la app abierta.

## Los datos reales (del nodo del dueño, medidos el 2 dic 2026)
- Una instancia propia de mempool (versión de desarrollo: **la app tolera campos que falten**), con Bitcoin Core y `txindex`, publicada por un túnel de Cloudflare, sin clave, con límite de 10 peticiones por segundo por IP (ráfagas de 100). Responde en 0.35–0.95 s. **La dirección no se escribe en ningún documento ni maqueta**: va en `MEMPOOL_URL`.
- Altura 978,409. Comisiones `{fastestFee: 2, halfHourFee: 1, hourFee: 1}`. Próximo ajuste en el bloque 979,776 (faltan 1,367). Halving en el **1,050,000** (faltan 71,591). El bloque **1,000,000** está a 21,591 bloques (aprox. mayo de 2027).
- Si el nodo o el túnel caen, no hay respuesta; tras un reinicio salen 502 unos minutos.
- **Fuente única** (decisión del dueño): solo su nodo, sin respaldo en ningún servidor público.

---

## 1. La tarjeta «Pulso de la red»

**Dónde.** Una sección nueva, `#red` (`data-p="graficos"`), **la última de la pestaña «Gráficos»** (después de «El mejor y el peor precio»). No va en «Resumen»: el resumen es del libro y esto es de la red. En «todo junto» queda en su orden, en la columna principal. En escritorio (desde 720 px de ancho de la tarjeta) su cuerpo pasa a tres columnas.

**Qué enseña** (maqueta: `tarjeta.html`, estado 1):

| Bloque de la tarjeta | Texto exacto | De dónde sale |
|---|---|---|
| Título (h2, Fraunces 20 px) | **Pulso de la red** | fijo |
| Etiqueta a la derecha | «desde tu nodo» · lector: «desde el nodo del libro» (`data-libro`) | fijo |
| Último bloque | «Último bloque» · **978,409** · «llegó hace 4 min» | `bloque.altura`, `bloque.ts` |
| **La última hora** | una regla de 60 minutos con un punto por bloque (el último, relleno) · «hace 1 h» · **«8 bloques en la última hora»** · «ahora» | `hora[]` |
| Comisiones | «Comisiones ahora (sat/vB)» · «para el próximo bloque **2**» · «en unos 30 min **1**» · «en 1 hora o más **1**» | `comisiones` |
| Fechas de la red | «Ajuste de dificultad · **en unos 10 días** · bloque 979,776» · «Bloque 1,000,000 · **aprox. mayo de 2027** · faltan 21,591 bloques» · «Halving · **aprox. abril de 2028** · bloque 1,050,000 · faltan 71,591» | `ajuste`, `millon`, `halving` |
| Línea de un día raro (solo ese día) | «Hoy la red pasó el **bloque 979,000**.» · «Hoy la red ajustó su dificultad (**bloque 979,776**).» · «Hoy fue el halving (**bloque 1,050,000**).» · «Hoy la red llegó al **bloque 1,000,000**.» | `hoy[]` |

- **«La última hora»** es lo nuevo respecto a la propuesta B: el ritmo de la red **dibujado**, sin adjetivos. Un bloque cada ~10 minutos es un promedio; verlos caer juntos o separados lo cuenta mejor que una cifra, y no se puede leer como consejo. Es un SVG de la tarjeta (`role="img"`, `aria-label`: «En la última hora llegaron 8 bloques; el último, hace 4 minutos.»), en **tinta, no en naranja** (el naranja es de la acción y de lo tuyo). Cuando llega un bloque con la tarjeta a la vista, el punto nuevo aparece en 0.5 s (interfaz: rápido, no usa los tempos de la escena); con «ninguno», sin transición.
- **«hace N»**: «hace un momento» (< 1 min), «hace N min», «hace N h» (≥ 90 min, redondeado), «hace N días». Se repinta cada 30 s con el reloj del servidor (`ahora`), no con el del aparato.
- **Fechas**: siempre aproximadas y sin día exacto mientras estén lejos: «aprox. *mes* de *año*» (más de 60 días), «en unas N semanas» (14–60 días), «en unos N días» (2–13), «en unas N horas» (< 48 h), «en la próxima hora» (menos de 6 bloques). El porcentaje estimado del ajuste **no se enseña** (es un tecnicismo y se lee como pronóstico).
- La fila «Bloque 1,000,000» desaparece al día siguiente de haber pasado. La del halving pasa sola al siguiente (cada 210,000).
- **Ningún botón** en la tarjeta (no hay «actualizar»: se actualiza sola). Así no hay que elegir entre los tres niveles.
- Sin glosario ni ayuda (descartado); los nombres son los de la red y basta.

**Estados**

| Estado | Qué se ve |
|---|---|
| **Sin configurar** (no hay `MEMPOOL_URL`) | **Nada**: la sección sigue `hidden`, no hay campana del bloque ni renglón en la tele. |
| **Cargando** (antes de la primera respuesta) | Nada (sigue `hidden`; va al final de «Gráficos»: no empuja nada a la vista). Sin esqueleto. |
| **Al día** | La tarjeta entera. Lo que falte en la respuesta (un bloque de datos `null`) esconde su columna; con solo la altura, la tarjeta vale. |
| **Sin conexión** (el servidor no consigue dato nuevo desde hace más de 3 min) | **Un renglón** (`.red.vacia`, campamento 64), sin título de tarjeta, sin icono, sin color y sin botón: «**Pulso de la red.** Sin conexión con tu nodo. Último dato: bloque 978,409, hace 2 h.» · lector: «…con el nodo del libro…». Si no hubo ningún dato desde que arrancó el servidor: «**Pulso de la red.** Sin conexión con tu nodo.» Vuelve sola al responder el nodo. |

**Una sola tarjeta**: `#red` entra en la regla de `--tarjeta-radio` / `--tarjeta-relleno`, en la del título (Fraunces 600, 20 px) y en la lista del material (`--velo-tarjeta`, filo y sombra); con 16 px de relleno por debajo de 380 px. La guía (`/guia`) la enseña en sus dos estados.

**La voz del lector**: solo dos textos tutean («desde tu nodo», «Sin conexión con tu nodo») y llevan su otra forma. Lo demás habla de la red.

**Lo que nunca dice**: ningún adjetivo ni color sobre las comisiones o el ritmo. Prueba automática: el texto de la tarjeta (y el de la tele) no contiene «baj», «alt», «barat», «car», «buen», «mal», «conviene», «momento», «aprovech», «lento», «rápid», «atras».

### Dónde más asoma el nodo (maqueta: `tarjeta.html`, estado 5)
- **La pantalla grande** (`#tv`): un renglón más en la tarjeta del reloj, bajo la fecha: «bloque 978,409 · hace 4 min» (26 px a 1080p, en `--txt3`). Sin conexión, el renglón desaparece (la tele no da explicaciones). Es un dato más en la tele (el D quitó dos): se acepta porque la tele es donde la campana más se ve y sin el número el gesto no se entiende.
- **El TXID de una compra** («Movimientos»): al detalle de hoy se le suma «comprobado con tu nodo» (lector: «comprobado con el nodo del libro») cuando la respuesta trae `fuente: "propio"`. Si no se pudo: «No se pudo comprobar ahora.» (sin nombrar a nadie).
- **«Estado del sistema»** (solo el admin): una fila «Nodo»: «responde · 0.6 s · bloque 978,409 · último dato hace 40 s · el TXID se comprueba con tu nodo», o «sin respuesta desde hace 12 min», o «sin configurar · el TXID se comprueba en un servidor público». Nunca la dirección ni las cabeceras.

---

## 2. Lo vivo en el valle: la campana del bloque

**Qué se dibuja** (maqueta: `valle.html`). La campana de la torre **ya vive en su capa pequeña** (`svg.v-capa-campana`, campamento 49). Con un bloque nuevo:
1. **La campana se mece una vez** (ida y vuelta, ±15°, desde arriba): la misma capa y los mismos fotogramas de las doce (`vo-campana`), dos medias vueltas en lugar de infinitas.
2. **Un par de arcos** a los lados del campanario, como paréntesis `( )`, se abre y se apaga: una capa pequeña nueva (`svg.red-toque`, hermana de la de la campana y **debajo** de la cabina del teleférico) con **un solo trazo**. Es el `ondasCampana` de la fiesta en pequeño (`arte-fiesta.js: toqueBloque(x, y, k, pares)`): los arcos van **a los lados**, no arriba, para no pisar la cúpula ni la cruz, y **no llevan el naranja de la fiesta**: toman el relleno del hueco del campanario (`.v-ig-hueco`), que la hora ya mueve sola: **oscuros de día sobre la torre encalada, encendidos de noche sobre la torre en sombra**. Probé la cal (`--nieve`): de día no se ve contra la torre.

**Tempo.** Cada toque dura `calc(var(--t-gesto) * 1.25)` (2 s, lo mismo que el vaivén de las doce), curva `--t-sale` para los arcos (opacidad 0 → 0.95 → 0, escala 0.55 → 1.3) y `--t-suave` para la campana. Un bloque cualquiera: **un toque, 4 s en total** (la campana vuelve a su sitio). Solo `transform` y `opacity`, una animación por capa, y las dos capas se quitan o se quedan quietas al acabar (el temporizador de JS que retira `svg.red-toque` dura lo mismo que la animación: si se alarga una, la otra).

**Nunca ruido** (144 bloques al día):
- **Solo con «todos»** (es ambiente: la capa lleva `efecto-ambiente`). Con «esenciales» y «ninguno», nada: el dato está en la tarjeta.
- **Solo si se ve**: página visible y la escena en pantalla (la misma condición de la pausa al deslizar). Lo que no viste **no se repite**: no hay «ponerse al día».
- **Como mucho un toque cada 10 minutos**: si llegan dos bloques seguidos, el segundo solo mueve la tarjeta.
- **De 22:00 a 5:00, nada** (el pueblo duerme; en la tele, además, de 23:00 a 5:00 la escena está en pausa).
- **Cede** ante: la fiesta de un hito (`data-mueve="fiesta-hito"`), el que camina (`data-camina`: la capa de la campana está en pausa), la campana de las doce (12:00–12:05, ya se está meciendo), Jueves y Viernes Santo (`COSTUMBRES.santos`: el pueblo en silencio, sin campana) y la película del ascenso.
- **No es un actor**: no cambia `data-mueve`, no esconde al de la franja ni a los ambientales. Ver «Reglas que se reabren».

**El eco al abrir** (detalle para quien abre justo cuando llega uno): si al cargar la app el último bloque tiene **menos de 90 s**, la campana da su toque una vez, cuando la escena ya está pintada. No guarda nada y no premia nada: es llegar a la plaza cuando aún suena.

**Con lluvia**: igual (la campana está bajo techo; los arcos no son fuego). **En fiestas del calendario** (Navidad, desfile, misa): toca igual, salvo los Santos. **En el teléfono**: la campana mide 4×6 px a 390 (3.5×5 a 320) y el gesto entero unos 16 px: se ve si se mira, que es lo que se busca; queda sobre el dock, a la izquierda (a 390 la torre está a 13 px del borde: los arcos van **sobre** la torre, no fuera, y caben). **En escritorio y en la pantalla grande** el pueblo va a ×1.2–1.35 y se lee de lejos.

**En el director (51).** Un bloque no sale de la fecha y la hora, así que **no es un foco ni un ambiental**: no entra en `FOCOS`, `AMBIENTALES`, `CHOQUES` ni en el mapa del día, y el volcado del director no cambia. Como la fiesta del hito, es un gesto por evento, y se declara aparte:
- `cielo.js: tocaElBloque(f, h)` (pura, en `window.libroCielo`): `false` de 22 a 5, en los Santos y de 12:00 a 12:05; el resto (fiesta viva, `data-camina`, visibilidad, efectos, los 10 minutos) lo mira `red.js` al momento.
- `cielo.js: PESO_TOQUE = { comun: { capas: 2, anim: 1 }, ajuste: { capas: 2, anim: 1 }, mil: { capas: 3, anim: 1 } }` (junto a `PESO_MUEVE`): lo que el banco espera de más durante un toque.
- En la escalera de rareza, el bloque cualquiera está **por debajo del primer peldaño** (más común que `dia`): por eso no tiene frase, ni línea de hoy, ni sitio en la descripción de la montaña.

---

## 3. Los momentos raros

Una función pura decide qué es cada bloque, con la precedencia escrita: `lib.js: tipoBloque(altura)` → `'millon'` (1,000,000) › `'halving'` (múltiplo de 210,000) › `'ajuste'` (múltiplo de 2,016) › `'mil'` (múltiplo de 1,000) › `''`. Coincidencias conocidas: 1,000,000 y 1,050,000 son múltiplos de 1,000 (manda lo más raro); **1,008,000 es a la vez ajuste y múltiplo de 1,000** (y así cada 126,000): manda el ajuste. Si entre dos consultas llegaron varios bloques, se hace **un solo gesto, el del más raro**.

| Qué pasa | Cada cuánto | Qué se ve | Cuánto dura | Quién lo ve | Cómo no se repite |
|---|---|---|---|---|---|
| **Un bloque cualquiera** | ~10 min | un toque (la campana y un par de arcos) | 4 s | quien tiene la escena a la vista, o abre en los 90 s siguientes | no guarda nada; uno cada 10 min como mucho |
| **Múltiplo de 1,000** | ~7 días | **dos toques** (dos pares de arcos) y **un farolito** que sube de la plaza (`farolitos(1)`, el de la fiesta); en la tarjeta, «Hoy la red pasó el bloque 979,000.» hasta la medianoche | 10 s (4 + el farolito, que sube 9 s) | igual que el común; la línea de la tarjeta, todos ese día | el gesto, como el común; la línea sale de la fecha del bloque |
| **Ajuste de dificultad** | ~14 días | **tres toques pausados** (tres pares de arcos), sin farolito: es un hecho técnico, no redondo; en la tarjeta, «Hoy la red ajustó su dificultad (bloque 979,776).» | 7 s | igual | igual |
| **Halving** (1,050,000; aprox. abril de 2028) | cada ~4 años | **la fiesta del pueblo que ya existe** (`guionFiesta('halving')`, 12 s: dos toques, salen, rueda de 8 y el bombo, 4 farolitos, 1 cohete; **sin «Tú» ni la cumbre**), su tarjeta «Hoy, en la red de Bitcoin · El halving» y el farol del hito hasta la medianoche | 12 s; **se salta con un toque** | toda la familia, al abrir ese día (y el siguiente si el bloque llegó después de las 18:00) | la marca del aparato en `libro.fiestas`: `red#1050000` (por altura, no por día) |
| **Bloque 1,000,000** («la noche del millón»; aprox. mayo de 2027) | **una sola vez** | una escala nueva del mismo guion, `guionFiesta('millon')`: tres toques, salen, rueda de 8 y el bombo, **diez farolitos, uno por cada cien mil** (los mismos tres trazos), brazos arriba en la plaza, un cohete, chocolate; **sin «Tú» ni la cumbre**; tarjeta «Hoy, en la red de Bitcoin · El bloque 1,000,000»; el farol del hito hasta la medianoche | 18 s; se salta con un toque | toda la familia, al abrir ese día (y el siguiente si llegó después de las 18:00) | `red#1000000` en el aparato; el bloque no vuelve a pasar |

- El múltiplo de 1,000 y el ajuste **no se repiten al abrir**: son semanales y un gesto al abrir cada semana, para cada persona de la casa, ya sería ruido. Quien no estaba lo lee en la tarjeta ese día, y nada más.
- **Versiones** del halving y del millón: las de la fiesta (59), sin tocar: de noche sin vecinos, con lluvia sin farolitos, «esenciales» a saltos, «ninguno» el estado final (la tarjeta y el farol). En la hora de los cohetes del calendario, lo que ya decide el 59. Si coincide con una fiesta de hito del libro ese día, **primero la del libro** y después la de la red (cada una con su marca).
- El mil con lluvia (`data-lluvia`): sin farolito (los dos toques). De noche (22–5): nada, como todo toque.
- **El halving por altura**: `/api/red` dice `hoy: [{ tipo: 'halving', … }]` y `celebracion.js` lo trata como hoy trata `halving: true` de `/api/fiesta`. `HALVING_FECHA` **se queda en el código, vacía** (es del 59 y tiene sus pruebas): sirve solo de respaldo manual si ese día el nodo estuviera caído; las dos fuentes comparten la marca `red#1050000`, así que nunca hay dos fiestas. Para eso la marca del halving del 59 (`día#halving`) pasa a `red#<altura>` cuando hay nodo.
- **«Probar la celebración»** gana un botón, «El bloque un millón» (ocho); y la guía, junto al almanaque, «Probar el toque del bloque» (común, 1,000 y ajuste), para que el dueño los vea sin esperar una semana.

---

## 4. Fechas tranquilas
Las tres filas de «Fechas de la red» de la tarjeta (ajuste, bloque 1,000,000 mientras no pase, halving), con la aproximación de arriba. **En ningún otro sitio**: ni en la cabecera, ni en la entrada, ni en un push, ni en el Diario. La estimación la hace el servidor: el ajuste, con `estimatedRetargetDate` del nodo; el millón y el halving, desde ahí a **10 minutos por bloque** (`ts_ajuste + (faltan − faltan_ajuste) × 600`), siempre «aprox.».

---

## 5. Contrato de datos (lo que Opus construye)

### Entorno
| Variable | Qué es |
|---|---|
| `MEMPOOL_URL` | La base de la API del nodo, **con `/api` y sin barra final** (solo `http://` o `https://`; otra cosa se ignora y se avisa una vez en el registro, sin escribir el valor). En los servicios **`app` y `avisos`** (los dos llaman a `verificar_tx`). Vacía = sin nodo. |
| `MEMPOOL_CABECERAS` | Opcional. Un objeto JSON de cabeceras de más (por si el dueño pone Cloudflare Access: `CF-Access-Client-Id`, `CF-Access-Client-Secret`). Son secretos: en `.env`, **nunca** en el registro, en la auditoría ni en `/api/sistema`. JSON mal escrito = se ignora. |
| `HALVING_FECHA` | Como está (59). Vacía en producción. |

**Sin respaldo público** (decisión del dueño): con `MEMPOOL_URL`, la altura, las comisiones, el ajuste **y el TXID** salen solo del nodo; si no responde, se dice y se usa el último dato bueno. **Sin `MEMPOOL_URL`**: no hay tarjeta ni campana, y el TXID se comprueba como hoy (servidor público): es el comportamiento de una instalación nueva y de las pruebas, y el admin lo ve escrito en «Estado del sistema» para que no pase sin que lo sepa. `scripts/verificar-despliegue.sh` comprueba que en producción `/api/red` dice `configurado: true`.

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
- Carga máxima: 2 procesos × 3 peticiones cada 45 s ≈ **8 por minuto**, muy por debajo del límite del nodo (10 por segundo). El navegador nunca le habla.
- **Validación** de cada parte por separado (lo que no valga queda `null` y no rompe lo demás): altura entera entre 800,000 y 10,000,000 y nunca más de 6 por debajo de la última buena; horas dentro de ±3 h del reloj del servidor para «la última hora» (la hora de un bloque la pone quien lo mina; «hace» nunca es negativo); comisiones enteras de 1 a 100,000.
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
  "ajuste": { "altura": 979776, "faltan": 1367, "ts": 1797065740 },
  "millon": { "altura": 1000000, "faltan": 21591, "ts": 1809200000 },
  "halving": { "altura": 1050000, "faltan": 71591, "ts": 1839200000 },
  "hoy": []
}
```
- `configurado: false` → es todo lo que trae.
- `estado`: `"cargando"` (aún sin ningún dato: el cliente vuelve a preguntar **una vez** a los 3 s), `"al-dia"` o `"sin-conexion"` (`edad` > 180 s, o `null` si nunca hubo dato; trae el último `bloque` bueno si lo hay).
- `ahora`: el reloj del servidor, en segundos (el cliente calcula «hace» con él). `hora`: las horas de los bloques de los últimos 60 minutos, del más nuevo al más viejo.
- `hoy`: los bloques raros cuyo día de El Salvador es hoy: `{ "tipo": "mil" | "ajuste" | "halving" | "millon", "altura", "ts" }`; el halving y el millón, también al día siguiente si llegaron después de las 18:00. Sale de la altura (los candidatos a menos de 300 bloques de la punta) y de la hora de cada uno; **no hace falta tabla ni migración** (el nodo recuerda cuándo fue cada bloque).
- Cualquier parte puede venir `null`.

### `GET /api/tx/<txid>` (lo que cambia)
- Usa la base del nodo si hay `MEMPOOL_URL`; la respuesta suma `fuente: "propio" | "publico"`. `_altura_punta` reutiliza la altura de `/api/red` si es fresca.
- Si el nodo no responde: lo guardado en `tx_cache`, marcado `desactualizado` (como hoy), o 503 con **«No se pudo comprobar ahora.»** (hoy nombra al servidor público: se quita; nadie tiene la culpa). **Nunca** se pregunta a un tercero por un TXID cuando hay nodo.
- `avisos.py` no cambia: reintenta en su siguiente pasada.

### `GET /api/sistema` (admin)
Suma `nodo: { configurado, responde, ms, altura, edad, tx: "propio" | "publico" }`. Sin dirección ni cabeceras.

### El cliente
- Módulo nuevo `red.js` (su `modulepreload`; hoy hay 70 módulos): `cargarRed()` después del primer pintado y luego **cada 60 s con la página visible** (con `actualizarSuave`); `api()` (lectura: reintenta sola). Pinta la tarjeta y el renglón de la tele, detecta el bloque nuevo (la altura sube entre dos respuestas, o el eco de 90 s al abrir) y pide el toque. Sin `localStorage` salvo las marcas de `libro.fiestas` (`red#<altura>`, opacas, con `try/catch`).
- **Cero llamadas a terceros** desde el navegador; la CSP no cambia.
- `lib.js` (puras, con JSDoc y pruebas): `tipoBloque(altura)`, `haceCuanto(s)`, `fechaAprox(ts, ahora)`, `puntosUltimaHora(hora, ahora)`.

### Seguridad y operación (para `docs/operacion.md`)
- El nodo ya limita a 10 peticiones por segundo por IP: **no hace falta pedirle nada al dueño**; basta con respetarlo (caché de 45 s, un reintento con espera, último valor bueno).
- El contenedor `app` necesita salida HTTPS al host del nodo (hoy ya sale a Coinbase, Kraken y al servidor público de TXID: no cambia `docker-compose.yml` salvo las dos variables en `app` y `avisos`).
- El nodo ve solo la IP del servidor; nunca la de la familia ni qué cuenta pregunta.

---

## 6. Presupuesto (cuentas de maqueta; Opus las mide)

| Pieza | Nodos | Animaciones a la vista | Contra qué tope |
|---|---|---|---|
| Tarjeta «Pulso de la red» | **0 en la escena** (unos 40 elementos de interfaz, con «la última hora»: ≤ 15 círculos, 7 marcas, una regla) | 0 (el punto que llega: 0.5 s, una vez) | — |
| Renglón de la tele | 0 en la escena (+1 elemento) | 0 | — |
| **Bloque cualquiera** | **+2 durante 4 s** (el `<svg>` del toque y su trazo); la campana ya está | **+2 durante 4 s**, una por capa (campana, arcos) | teléfono: ~830 → 832 de 1100; día normal 17–20 animaciones → 19–22 de 110; **tele: 13–20 medidas → 22 como mucho de 24** |
| **Ajuste** (tres toques) | +2 durante 7 s | +2 durante 7 s | igual |
| **Múltiplo de 1,000** | **+6 durante 10 s** (el toque, 2; la capa del farolito, 4) | +3 durante 10 s, una por capa | igual (tele: hasta 23 de 24) |
| **Halving** | lo del 59 (medido: 839 en el clímax) | 15 | ya declarado |
| **La noche del millón** | como el halving: los diez farolitos son los mismos tres trazos (+0); con brazos arriba y chocolate, lo del «campamento» sin «Tú» ni cumbre | ≤ 20 (el campamento midió 20) | tope 1100; frente sin cambios |
| Valle (300) y osos (46) | **0** | 0 | no se tocan |

Fuera de esos segundos, **la escena pesa lo mismo que hoy**: no hay nada nuevo dibujado en reposo. De noche (22–5) y con «esenciales» o «ninguno», 0.

**En el banco** (`tests/banco_rendimiento.mjs`; cada caso suma minutos al CI: solo cuatro):
- `{ caso: 'bloque, día', dia: '2026-11-25', hora: 10, declara: +2 sobre el día normal, red: 'comun', en: 1000 }`: medido a mitad del toque; el banco espera las capas de `PESO_TOQUE.comun`, cada una con 1 animación, y **los mismos ambientales** que declara el mapa.
- `{ caso: 'bloque 1,000, tarde', hora: 16, declara: +6, red: 'mil', en: 3000 }`.
- En `TELE`: `{ caso: 'tele anochecer, bloque 1,000', hora: 19, red: 'mil' }` contra `TOPE_TV` (es la hora en que la tele midió 20: el caso que puede pasarse; si se pasa, en la tele el mil va sin farolito).
- `{ caso: 'la noche del millón', dia: '2026-11-25', hora: 19, fiesta: 'millon', en: 9000 }`.
El toque se lanza en el banco con la misma función de la guía («Probar el toque del bloque»), sin red.

---

## 7. El menú de ideas (pedido del dueño: creatividad, todo en el 60)

### Las que entran en el campamento 60
| # | Idea | Dónde está diseñada | Costo |
|---|---|---|---|
| N1 | **La campana del bloque**: un toque por bloque, arcos del color del campanario | §2 | +2 nodos y +2 animaciones, 4 s |
| N2 | **«La última hora»**: el ritmo de la red dibujado en la tarjeta, un punto por bloque | §1 | 0 en la escena |
| N3 | **El eco al abrir**: si el bloque llegó hace menos de 90 s, suena al entrar | §2 | 0 |
| N4 | **Los toques tienen idioma**: uno (bloque), dos y un farolito (el mil), tres pausados (el ajuste) | §3 | +2 a +6, segundos |
| N5 | **La noche del millón**: diez farolitos, uno por cada cien mil; una vez en la vida de la app | §3 | como una fiesta de hito |
| N6 | **El halving por altura**, con la fiesta que ya existe | §3 | 0 de más |
| N7 | **Fechas de la red**, un rincón de tres filas, siempre «aprox.» | §1 y §4 | 0 |
| N8 | **La línea del día raro** en la tarjeta («Hoy la red pasó el bloque 979,000.») | §1 | 0 |
| N9 | **La tele da la altura** bajo el reloj y toca la campana | §1 | +1 elemento; ≤ 24 animaciones |
| N10 | **«Comprobado con tu nodo»** en el TXID, y la fila «Nodo» del estado del sistema | §1 y §5 | 0 |

### Ideas para después (numeradas; ninguna entra ahora)
| # | Idea | Costo estimado | Por qué no entró |
|---|---|---|---|
| D1 | **La mempool como paisaje**: las transacciones en espera como niebla del lago, nubes o piscuchas | 0–6 nodos, 1 ambiental | Se lee como señal («hay cola, espera») y roza «clima real», descartado; el cielo y la niebla tienen sus reglas (53A, 53B). **No recomendada.** |
| D2 | **El reloj de la torre** marca los minutos desde el último bloque | +3 nodos y un repintado por minuto | Es el contador con otro nombre, rompe «nada se redibuja al cambiar de hora» y un reloj «atrasado» inquieta. **No recomendada.** |
| D3 | **Una ventana del pueblo se enciende por bloque** de noche | 0 nodos, repintados | Choca con el horario de las luces (`data-luces`, 40 y 52) y con la noche quieta; las ventanas «no llevan nada de nadie». **No recomendada.** |
| D4 | **El farol de la torre late de noche** con cada bloque | +1 animación de noche | De noche la escena ya va en 40 animaciones y el pueblo duerme. **No recomendada.** |
| D5 | **La altura del bloque bajo el precio**, siempre a la vista | 0 nodos | La cabecera ya va justa (en la pantalla grande el D le quitó dos datos); para eso está la tarjeta. Barata si el dueño la pide. |
| D6 | **La piedra del millón**: una obra más del pueblo (`obrasDelPueblo`), una losa con «1,000,000» en el atrio desde ese día | +1 nodo fijo (tope de obras: 12) | Hay que esperar a que pase y guardar su fecha; se decide viendo la noche del millón. La mejor candidata a quedarse. |
| D7 | **El millón en «tal día como hoy»** (23): cada aniversario, «Hace un año la red llegó al bloque 1,000,000.» | 0 nodos; una constante con la fecha | Solo se puede escribir después de que pase. Una línea de código entonces. |
| D8 | **Un sello único del millón en «Tu historia»** | ≤ 12 nodos en un dibujo | Roza los distintivos coleccionables (descartados); uno solo sería defendible, pero D6 y D7 lo cuentan mejor. |
| D9 | **«En tiempos del bloque…»**: cada compra guarda la altura del momento en que se anotó, y el comprobante la dice | 0 nodos; **migración 20** | Hace depender el anotar de un dato del nodo (nunca debe frenar una compra) y pide migración; bonito para el comprobante, sin prisa. |
| D10 | **El Diario del domingo cuenta la semana de la red** («Esta semana la red sumó 1,012 bloques.») | 0 nodos; paridad `ritmo.py` ↔ `lib.js` | El Diario es del libro y sin cifras de más; y `avisos` dependería del nodo para un texto. |
| D11 | **Aviso push el día del halving o del millón** | 0 nodos; categoría nueva | Es un aviso de la red, no del libro; la fiesta al abrir ya lo cuenta. |
| D12 | **La víspera del halving como historia de varios días** (53C): el pueblo arma la ramada los tres días antes | 0 nodos (reusa la ramada) | El motor de historias sale solo de la fecha y la del halving no se sabe hasta días antes; habría que alimentarlo con un dato del servidor. La más bonita de las que esperan. |
| D13 | **Los bloques en el sismógrafo de la tele** | +1 trazo en `#tv-sismo` | La tele acaba de perder dos datos; primero ver el renglón del reloj en la sala. |
| D14 | **Comparar el saldo anotado con una wallet de solo lectura** | servidor; guarda un xpub | Delicado (privacidad y seguridad); el plan ya lo deja «más adelante». |
| D15 | **Lo que pagó de comisión cada compra, en contexto** | 0 nodos | Es «comisiones exactas por compra», descartado por el dueño. **No.** |
| D16 | **La escalera en la torre el día del ajuste** (alguien subió a ponerla en hora) | +2 nodos ese día | **Probada y descartada con captura** ([`descartado-escalera.png`](../pulido-visual/nodo/descartado-escalera.png)): a 390 px es un rayón marrón y a 1440 se ve montada, apoyada contra la fachada. Los tres toques lo dicen mejor sin dibujar nada. |

---

## Decidido (por Fable; no se vuelve a preguntar)
- **El nodo es la campana.** Sin osito mensajero, sin osito contador, sin distintivos, sin sonido (las campanas siguen mudas).
- **La tarjeta va al final de «Gráficos»**, se llama «Pulso de la red», no tiene botones y **no existe si no hay nodo**. Sin conexión es **un renglón** en voz baja, con el último dato y su antigüedad.
- **«La última hora»** (un punto por bloque) entra; va en tinta, no en naranja.
- **Las comisiones son tres números con su plazo**, sin adjetivo ni color, y hay una prueba que lo vigila. El porcentaje del ajuste no se enseña.
- **Las fechas de la red, siempre «aprox.»** y solo en la tarjeta.
- **El toque del bloque**: una vez, 4 s, solo con «todos», solo si se ve, uno cada 10 minutos como mucho, nunca de 22 a 5, y cede ante la fiesta, el que camina, la campana de las doce y los Santos. Lo que no se vio no se repite, salvo el eco de 90 s al abrir.
- **Los arcos van a los lados del campanario y toman el color de su hueco** (oscuros de día, encendidos de noche); el naranja queda para la fiesta.
- **El mil son dos toques y un farolito; el ajuste, tres toques.** Ninguno de los dos se repite al abrir.
- **El halving sale de la altura** (bloque 1,050,000) y usa la fiesta del 59; `HALVING_FECHA` se queda vacía, de respaldo manual. **El millón** es una escala nueva del mismo guion (18 s, diez farolitos, sin «Tú» ni la cumbre), una sola vez. Las dos se ven al abrir ese día (y el siguiente si el bloque llegó después de las 18:00) y se saltan con un toque; la marca es `red#<altura>`.
- **Sin tabla ni migración**: lo raro de hoy sale de la altura y de la hora de cada bloque, que el nodo recuerda.
- **Fuente única**: con `MEMPOOL_URL`, nada se le pregunta a un tercero, tampoco un TXID. Sin la variable, el TXID sigue como hoy y el admin lo ve escrito.
- **El servidor consulta en segundo plano**, con caché de 45 s, espera de 5 s y un solo reintento; `/api/red` siempre responde 200.
- **Ni push, ni Diario, ni entrada, ni línea de hoy** hablan del nodo.
- La escalera del ajuste, la mempool como paisaje y el reloj de la torre: **no**.

## Reglas que se reabren (dicho claro)
- **«Un principal y hasta tres ambientales»** (51) gana una tercera cosa: **el toque**, un gesto breve que no es actor. Límites: como mucho 10 s, hasta 3 capas pequeñas con 1 animación cada una, uno cada 10 minutos, solo con «todos», nunca de noche, y convive con el principal y los ambientales sin esconderlos. Hoy solo existe el del bloque; un toque nuevo se declara en `PESO_TOQUE`.
- **«La escena sigue lo real»** se amplía: además de la hora, la luna y la época, sigue la red (solo si hay nodo).
- **La tele** gana un dato (el renglón del bloque), después de que el D le quitara dos.
- **«Probar la celebración»** pasa de siete a ocho botones.
- El texto del 503 de `/api/tx` deja de nombrar al servidor público.

## Lo que puede no verse bien (avisado)
- En el teléfono el gesto mide unos 16 px: es discreto a propósito. Si al dueño le parece que no se ve, la salida es subir el grosor del trazo (1.2 → 1.6), no agrandar los arcos (a 390 la torre está pegada al borde).
- A 320 px el sendero naranja arranca justo detrás de la torre y, de noche, los arcos encendidos se parecen a él: allí el toque casi no se distingue (de día, sí). Se deja así: es el tamaño más pequeño y el dato está en la tarjeta.
- Con la cabina del teleférico parada junto a la torre (pantallas anchas), el arco derecho pasa por detrás de ella: por eso la capa del toque va debajo de la de la cabina.
- La tarjeta en el teléfono es larga (unos 600 px): va la última de su pestaña para no empujar los gráficos.
- A las 19:00 la tele midió 20 animaciones: con el mil llegaría a 23 de 24. Si el banco se pasa, en la tele el mil va sin farolito.

## Sin probar aquí
- Nada de esto corre: son maquetas. Las capturas son del pueblo real de la app (recortado) con el gesto dibujado encima.
- El nodo de verdad desde el servidor (`/v1/blocks` en su versión de desarrollo: comprobado el formato en la API pública, **no en su instancia**), el túnel caído y el 502 tras un reinicio.
- iPhone, Safari y la tele real: el toque son dos capas pequeñas con una animación de `transform`/`opacity` cada una, lo mismo que la campana de las doce, que ya está en producción.

---

## Plan para Opus (en orden; una rama, un PR)

1. **Servidor, la base** (`app/server.py`): `MEMPOOL_URL` y `MEMPOOL_CABECERAS` (validadas, nunca al registro); `_base_mempool()`; `_get_json` con cabeceras opcionales; `verificar_tx` y `_altura_punta` sobre la base; `fuente` en la respuesta; el texto nuevo del 503. Pruebas (`test_api`, simulando `_get_json`): con la variable, todas las direcciones pedidas empiezan por la base y **ninguna** por el servidor público (también cuando el nodo falla); sin ella, como hoy; variable mal escrita se ignora; las cabeceras llegan a `_get_json` y no aparecen en ninguna respuesta ni en el registro; `avisos._txid` usa la misma base.
2. **`/api/red`**: el estado en memoria, el hilo de refresco (bandera, candado suelto), TTL 45 s, espera 5 s, un reintento a los 2 s tras 502/503, caché negativa de 20 s, validación por partes, las estimaciones, `hoy`. Pruebas: sin configurar `{configurado: false}`; primera vez `cargando` y después `al-dia` (en las pruebas el refresco se llama de forma síncrona: `server._refrescar_red()`); cada parte `null` si su petición falla o trae basura (texto, negativos, booleanos, alturas absurdas, una altura 50 bloques por debajo); `sin-conexion` con el último dato y su `edad` (moviendo el reloj); **nunca 5xx**; un solo refresco aunque lleguen 20 peticiones a la vez; no más de una tanda por TTL; el reintento único; 401 sin sesión; la lectora lo lee; `POST` 405; `no-store` y `Vary: Cookie`; no escribe en la base ni en la auditoría (contar filas antes y después); la respuesta no contiene la dirección ni las cabeceras; `hoy` con un bloque 979,000 de hoy, de ayer (no), el halving de ayer a las 19:00 (sí) y a las 10:00 (no); 1,008,000 sale como `ajuste`. `/api/sistema` con su fila `nodo` (solo el admin).
3. **`lib.js`**: `tipoBloque`, `haceCuanto`, `fechaAprox`, `puntosUltimaHora`, y `guionFiesta('millon')` con `MS_FIESTA.millon = 18000` (y `farolitos` hasta 10). `test_lib`: la precedencia y las coincidencias (1,000,000; 1,050,000; 1,008,000; 2,016; 0), los textos de «hace» y de las fechas en cada tramo (nunca un día exacto a más de 60 días), los puntos de la última hora (ninguno fuera de 0–100 %, horas futuras a 100 %), el guion del millón en sus cuatro versiones (noche, lluvia, «esenciales», «ninguno») y sin «Tú» ni cumbre. `tsc` en verde.
4. **La tarjeta** (`red.js`, `index.html`, `styles.css` desde `nodo.css`, `guia.html`): `#red` con `data-p="graficos"`, sus estados, la voz del lector (`data-libro`), «la última hora», la línea del día raro; el renglón de la tele; «comprobado con tu nodo» en la lista; la fila «Nodo» del sistema. Añadir `#red` a «una sola tarjeta» y a la lista del material; `modulepreload`; el servidor de pruebas (`tests/servidor_prueba.py`) gana un nodo simulado con una variable (`RED=al-dia|caido|sin|mil|ajuste|millon|halving`) que fija lo que devuelve `_get_json` para la base de prueba. `test_ui` (bloque nuevo «campamento 60», eligiendo la pestaña «Gráficos»): sin nodo no hay sección, ni renglón en la tele, ni capas; al día, los textos exactos con `innerText`; la lectora ve «desde el nodo del libro»; sin conexión, el renglón y ningún botón; la prueba de las palabras prohibidas; a 320, 390, 768, 1440 y 2560 sin desbordar; el foco y el orden de lectura; axe en los dos estados, claro y oscuro.
5. **El valle** (`arte-fiesta.js: toqueBloque`, `red.js`, `cielo.js: tocaElBloque` y `PESO_TOQUE`, `COSTUMBRES.bloque = true`, `styles.css`): el toque sobre la capa de la campana y su capa de arcos (debajo de la cabina), las condiciones de «nunca ruido», el eco de 90 s, el mil con `farolitos(1)` (sin él con `data-lluvia`), el ajuste; comprobar que **la tele tiene la capa de la campana** (al medir aquí, `#tv` no la tenía: si no la crea, crearla también allí). `test_ui`: con el nodo simulado subiendo la altura, aparecen las dos capas, cada una con una animación de solo `transform`/`opacity`, sin `style` de más ni `NaN`, y se quitan al acabar (`vigilarPiezas`); no cambia `data-mueve` ni `data-ambiente`; un segundo bloque antes de 10 minutos no toca; de noche, con «esenciales», con «ninguno», en Viernes Santo, a las 12:02, con `data-camina` y con la página oculta, nada; el eco con un bloque de hace 30 s (sí) y de hace 5 min (no); el mil con y sin lluvia; la lista de la pausa al deslizar.
6. **Lo raro grande** (`celebracion.js`, `fiesta.js`): `hoy` de `/api/red` alimenta la fiesta del halving (junto a `HALVING_FECHA`) y la del millón; la marca `red#<altura>`; primero la fiesta del libro si coinciden; el botón «El bloque un millón» y «Probar el toque del bloque» en la guía. `test_ui`: la lectora ve la del millón al abrir, sin «Tú», con su tarjeta; al recargar no se repite; se salta con una tecla; el halving por altura y por `HALVING_FECHA` a la vez da **una** fiesta.
7. **El banco**: los cuatro casos de §6 y `PESO_TOQUE`; correrlo entero antes y después (los casos de hoy no deben cambiar ni un nodo).
8. **Documentos y cierre**: `CAMBIOS` (una entrada arriba, 3 a 6 frases sin tecnicismos; cabe en 360×640), el documento del campamento (`60-el-nodo.md`: lo hecho, lo medido, lo que cambió de este diseño y por qué), su línea en el índice de `CLAUDE.md` (API: `/api/red`; módulos: 71; «Probar la celebración»: ocho), `docs/operacion.md` («Stack»: la ruta, las variables, el hilo; «Producción»: `MEMPOOL_URL` en `app` y `avisos`), `.env.example`, el README (la sección del nodo y **el diagrama Mermaid**: el servidor habla con el nodo del dueño por el túnel; el servidor público de TXID queda solo «sin `MEMPOOL_URL`»), `scripts/verificar-despliegue.sh` (`/api/red` configurado) y la fila del 60 en el 66.
9. **Verificación**: la «Definición de terminado» entera (`verificar_todo.mjs`, capturas a 320, 390, 768, 1440 y 2560, claro y oscuro, día y noche, letra grande, alto contraste, acostado, tres niveles de efectos) y lo que solo puede hacer el dueño (abajo).

### Lo que Opus necesita del dueño
- **`MEMPOOL_URL`** en el `.env` del servidor (la dirección que ya pasó, con `/api`), en `app` y en `avisos`. Nada más para arrancar.
- Desde el servidor, un `curl` a `{base}/v1/blocks` y a `{base}/v1/blocks/978000` (confirmar que su versión los tiene; si no, la tarjeta sale sin «la última hora» y se le dice).
- Si algún día pone Cloudflare Access: las dos cabeceras, en `MEMPOOL_CABECERAS`.
- Dejar `HALVING_FECHA` vacía.
- Mirar en su iPhone y en el monitor de la sala si el toque se ve lo justo (ni invisible ni inquieto) y «Medir este aparato» de día.
