# Campamento 60 · El nodo (hecho, 2 dic 2026)

Los [campamentos 227 a 229](226-estacion-y-calendario.md) actualizan la emisión, las fechas, la cola de transacciones y las fiestas de la red. La pantalla de Gráficos y la TV distinguen los hitos de ayer que todavía suministra el nodo.

*(2 dic 2026, campamento 68: la tarjeta se rediseñó entera —el reloj del bloque, las varas de las comisiones, la emisión en arco, los aros— y en la tele la altura lleva su reloj y vuelve a encontrar sitio. Ver [68 · diseño pro](68-diseno-pro.md).)*

*(23 dic 2026, campamento 464: el último bloque, la última hora y los que esperan van en el tren, en el puente en 3D. Ver [464](464-graficos-dentro-del-valle.md).)*

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). El diseño, entero y vigente salvo lo que dice «Decidido» abajo: [60 · el diseño de Fable](60-el-nodo-diseno-de-fable.md) (maquetas en [`docs/pulido-visual/nodo/`](../pulido-visual/nodo/)). Antes: [59 · la fiesta del hito](59-la-fiesta-del-hito.md), [51 · el director](51-el-director-del-valle.md), [49 · la campana en su capa](49-el-pueblo-se-mueve-2.md), [D · la pantalla grande](D-pantalla-grande-1080.md).

**El nodo es la campana del pueblo, y su color es el bronce.** Todo sale del nodo de la casa (`MEMPOOL_URL`) y de ninguna otra parte; lo ve toda la familia igual («tu nodo» / «el nodo del libro»); informa y no opina.

*(2 dic 2026, pulido de Fable: la tarjeta ganó el pulso —la línea de latidos y su punto vivo—, el minutero, la emisión y el porcentaje de cada fecha. Ver [50 · «Además del paisaje»](50-cambios-grandes-al-paisaje.md).)*

## Lo hecho
- **Servidor** (`app/server.py`, sección «el nodo de la casa»):
  - `MEMPOOL_URL` (solo `http(s)`, sin barra final; mal escrita se ignora y se avisa sin el valor) y `MEMPOOL_CABECERAS` (JSON de cabeceras de texto, para Cloudflare Access; mal escrito se ignora entero; nunca al registro ni a ninguna respuesta). `_get_json` gana `cabeceras`, que solo se pasa si las hay. **La dirección del servidor público salió del código** (la constante `MEMPOOL`): una prueba la busca en `app/*.py`.
  - **`GET /api/red`**, siempre 200, de lectura para cualquier cuenta con sesión, `no-store`, sin escribir ni auditar: lo que hay en memoria y, si tiene más de 45 s, **un** hilo daemon lo refresca (bandera bajo el candado; el candado no se retiene mientras se habla con el nodo). Una tanda: `/v1/blocks` (la altura, la hora del último y la última hora en una petición; un 5xx se reintenta una vez a los 2 s; si no existe, la reserva `/blocks/tip/height`), `/v1/fees/recommended`, `/v1/difficulty-adjustment` y, solo para un raro de hoy que ya no está entre los 15, `/v1/blocks/<altura>` (se guarda: no cambia). Espera de 5 s; tras un fallo, 20 s sin intentar. Cada parte se valida aparte (la altura entre 800,000 y 10,000,000 y nunca más de 6 por debajo de la última buena; comisiones de 1 a 100,000, también con decimales); `al-dia` / `cargando` / `sin-conexion` como dice el contrato; `hoy` sin tabla ni migración (`tipo_bloque`, la misma precedencia que `lib.tipoBloque`).
  - Desde el [campamento 220](219-decimotercera-expedicion.md), `alturas_hora` acompaña a `hora`. Se recortan las dos en la misma operación para conservar los pares aunque la hora se repita o falten alturas intermedias. Ambas son `null` si solo se conoce la altura de la punta.
  - **El TXID solo con el nodo**: sin `MEMPOOL_URL`, `verificar_tx` no le pregunta a nadie (lo guardado, marcado, o 503 con `sin_nodo: true`); el 503 dice «No se pudo comprobar ahora.» (sin nombrar a nadie). `_altura_punta` usa la altura fresca de `/api/red`.
  - `/api/sistema` suma `nodo: {configurado, responde, ms, altura, edad}`; `/api/fiesta`, con `HALVING_FECHA` hoy, trae `halving_altura` (la misma marca que el nodo).
  - `docker-compose.yml` pasa las dos variables a `app` y a `avisos`; `.env.example`; `scripts/verificar-despliegue.sh` comprueba que los dos servicios tienen la variable y que el nodo responde desde el servidor.
- **Cliente**:
  - `red.js` (módulo 71, con su `modulepreload`): pregunta cuando la escena ya está quieta (2.8 s y un momento libre; ver «Lighthouse»), cada minuto con la página a la vista, al volver a la pestaña y a los 3 s tras un «cargando» (dos veces); nunca con la tele dormida. Pinta la tarjeta **«Pulso de la red»** (`#red`, la última de «Gráficos», `data-p="graficos"`): el campanario de emblema (su campana se mece cuando llega un bloque con la tarjeta a la vista), el relieve tallado, la altura, «la última hora» en bloques de piedra (`#red-cubo`, el último de bronce, que cae en su sitio), las tres fichas de comisiones y las fechas de la red con su tramo de bronce; la línea del día raro; sin conexión, el renglón `#red-vacia`.
  - **El toque** (`red.js: tocar`, `arte-fiesta.js: toqueBloque`, `luzDelArco`): la campana de la torre se mece en su capa del 49 (`.suena`), la luz del arco y un par de arcos a los lados, cada uno en su capa pequeña (`svg.red-capa`, con `efecto-ambiente`), una animación de transform u opacidad cada una, con el ciclo de un gesto (`--t-gesto` × 1.5) y su pausa dentro; tres toques en el ajuste; en el mil, dos toques y la capa de tres farolitos (`fiesta-sube`). Sin la luz en la tele, y con los ambientales en pausa mientras suena (`html[data-toque]`). Cuándo, en `lib.toqueDeBloque` (pura): dos respuestas «al día» seguidas con menos de 3 min, uno cada 10 min, y solo si se puede (`puedeTocar`: «todos», a la vista, la escena en pantalla, `cielo.js: tocaElBloque` —ni de 22 a 5, ni de 12:00 a 12:05, ni Jueves y Viernes Santo, ni con `COSTUMBRES.bloque` apagada—, sin fiesta, sin nadie caminando, sin la película ni la medida). **El eco** al abrir (`lib.ecoAlAbrir`, menos de 90 s, sin recortar). `PESO_TOQUE` en `cielo.js`.
  - **Lo raro**: el mil al abrir ese día (`lib.redPorVer`, de 5 a 22, solo con «todos», una vez por aparato con la marca `red#<altura>`; con lluvia, sin farolitos); el halving por altura (`guionFiesta('halving')`: ocho farolitos en dos capas intercaladas, **cuatro se apagan** a media altura, `fiesta-sube-apaga`) y **la noche del millón** (`guionFiesta('millon')`, 18 s: tres toques, la rueda, diez farolitos en hilera hacia la cumbre, el décimo de oro, `fi-oro`, un cohete, chocolate; sin «Tú» ni la cumbre). Su tarjeta, la del hito con el filo de bronce (`.hito-cel.red`, con `#hc-sub`). Primero la fiesta del libro y después la de la red. El farol del hito también por la red (`lib.farolDeLaRed`). Las marcas de la red sobreviven a otro día (`lib.marcasFiesta`, las ocho últimas).
  - **La tele** (`#tv`): sin caja, la altura escrita en el cielo sobre el pueblo (`#tv-red`, la voz del saldo: tinta y halo del cielo, `.tvb-*`; la fecha de la red cambia cada 20 s) y **el camino de los bloques** por el suelo, de la salida del pueblo hacia el lago (`svg.tv-camino`, `arte-fiesta.js: caminoDeBloques`, quieto; solo se rehace si cambia). Las coloca `tv.js: colocarRed` midiendo lo dibujado (nunca sobre la montaña —se mira la silueta con `isPointInFill`—, el saldo, el pueblo, el lago, el sendero ni las otras tarjetas; si no cabe, no sale).
  - «Comprobado con tu nodo» (lectora: «con el nodo del libro») en el estado del TXID de la lista y del comprobante; «No encontrada en la red»; sin nodo, sin estado. La fila «Nodo» de «Estado del sistema».
  - «Probar la celebración» gana «El bloque un millón» (ocho botones). La guía (`/guia`): la tarjeta en sus dos estados, la de la fiesta de bronce, el bronce en los colores (y `--bronce-txt` con su contraste) y **«Probar el toque del bloque»** (común, mil y ajuste: deja `libro.toque` y abre la montaña).
  - `CAMBIOS` `2026-12-zk` (cinco frases).
- **Pruebas**: `test_api` (bloque «Campamento 60» y las de TXID rehechas sobre una base ficticia), `test_lib` (bloque «nodo 60» y las del 59 al día: `MS_FIESTA.millon`, ocho farolitos en el halving, la marca `red#1050000`), `test_ui` (bloque «campamento 60», 66 comprobaciones; cambiaron tres pruebas viejas: «Probar la celebración» tiene ocho botones), el banco (tres casos y uno de la tele). El servidor de pruebas simula el nodo (`RED=al-dia|sin|caido|502|mil|ajuste|millon|halving|eco`, y `GET /prueba/red` para cambiarlo y refrescar en el momento); por defecto, `al-dia` y tranquilo (nada raro hoy, el último bloque de hace 4 min), así que todas las pruebas de siempre corren con nodo.

## Decidido (por Opus; no se vuelve a preguntar)
- **La punta adelantada se dibuja en «ahora».** Medido en el nodo real: el último bloque venía con la hora **unos 5 minutos por delante** del reloj (la pone quien mina) y dos bloques seguidos con las horas al revés. El diseño dejaba fuera de «la última hora» toda hora adelantada: el bloque de bronce no habría salido. Ahora el servidor manda las horas de hasta 2 h por delante (lo que la red admite) y el cliente las pone en «ahora»; «hace» dice «hace un momento». El eco sí sigue estricto (mejor callar).
- **Nunca hacia atrás.** Con dos procesos de gunicorn hay dos memorias: dos consultas seguidas pueden traer N+1 y N. El cliente ignora una respuesta con menos altura que la que enseña (`lib.redVigente`): ni parpadea ni cuenta para la campana.
- **Un fallo suelto no pinta «sin conexión»** si el dato tiene menos de 3 min (el servidor vuelve a intentar a los 20 s): así no parpadea el renglón.
- **El reintento, con cualquier 5xx** (el túnel puede dar otros códigos que 502/503), y solo en la primera petición de la tanda.
- **`red-cubo` no es un icono**: el bloque de tres caras va en los dos sprites como `red-cubo` (toma el color de la piedra o del bronce por variables), y el icono de línea nuevo es `i-campanario` (en `ICONOS`, en la línea del día raro). Un «icono» de caras rellenas desentonaba con los de trazo.
- **El emblema va dentro de la tarjeta, no en un `<use>`**: la campana que se mece tiene que ser un elemento del documento (el CSS no alcanza dentro de un `<use>`).
- **El toque, con el ciclo de un gesto** (`--t-gesto` × 1.5, 2.4 s con su pausa dentro): un toque dura 2.4 s y no 4 (la campana vuelve a su sitio dentro del ciclo); el ajuste, 7.2 s. `PESO_TOQUE` dice lo medido (2.6, 7.4 y 11.5 s).
- **La altura de la tele, por encima de la arboleda**: se busca desde un 7.5 % de la pantalla sobre el pueblo hacia arriba (pegada al pueblo caía sobre los pinos). El camino, a la altura del suelo, con el rótulo solo si cabe.
- **«No encontrada en la red»** en vez de «en mempool.space», y el enlace «Ver en mempool.space» se queda: es un enlace que abre la persona si quiere, no una consulta de la app.
- **`libro:nodo-ya`** (un evento de `window`): pregunta al servidor sin esperar el minuto; lo usan las pruebas (volver a la pestaña, además, redibuja la escena con las compras y se llevaba el toque).

## Medido (banco, 2 dic 2026; antes = la rama del diseño, después = esta rama; 390×664, mil compras)
- **Los 177 casos de antes**: en el teléfono y en las pantallas anchas, **ni un nodo de diferencia** (nada del nodo se dibuja en reposo); las animaciones, iguales salvo una de ruido (35 → 34, «la fresca»). La fiesta del halving: **819 → 823 nodos** (la segunda capa de farolitos, la de los cuatro que se apagan) y 15 → 16 animaciones.
- **La tele** (1920×1080), todos sus casos: **+12 nodos** (el camino de los bloques: su capa, la regla, ocho bloques, la sombra y el rótulo), de 893–978 a **905–990** (tope 1100); las animaciones, **iguales** (el camino es quieto).
- Los casos nuevos (a mitad del toque, con «todos»):

  | Caso | Nodos | Animaciones a la vista |
  |---|---|---|
  | Bloque, día (10:00) | 815 | 18: la campana 1 · la luz 1 · los arcos 1 · 2 ambientales · principal 5 · frente 5 · cielo 3 |
  | Bloque 1,000, tarde (16:00) | 828 | 21: + la capa de los farolitos 1 (y la pelota y la ronda de esa hora) |
  | La noche del millón (19:00, en el clímax) | 821 | 23: principal 8 · farolitos 1 · cohete 1 · frente 6 · cielo 7 |
  | Tele noche, bloque 1,000 (20:30) | 911 | 18 de 24 (los ambientales esperan mientras suena) |

## Verificado
- En local (2 dic 2026, tras mezclar `origin/main` con la 67b): `test_lib` 1420 comprobaciones, `comprobar_recorte`, Biome (0 avisos) y `tsc`, en verde. `test_api` corre en verde hasta «Espacio en disco» (línea 1664: «con 500 MB libres avisa», que falla solo en este sandbox, igual que en la base); **lo que va después, incluido el bloque nuevo del nodo (desde la línea 3101), no corre aquí y lo confirma el CI**. El banco con los casos nuevos se midió antes (ver «Medido»).
- **No se alcanzó a correr aquí** (un reinicio del contenedor cortó la corrida final): `test_ui` entero en seis partes y axe. Los confirma el CI del PR.

## Lighthouse (2 dic 2026)
El CI dio a la app **61–64** con el nodo (mediana 63) y a `main` sin el nodo **70·70·66**. Medido aquí, con el mismo `servidor_prueba` (el nodo simulado) y el mismo Lighthouse móvil (simulado: 4G lenta y la CPU 4× más lenta), **siete corridas de cada una**:

| | Puntos (7 corridas) | Mediana | LCP | TBT |
|---|---|---|---|---|
| `main` (sin el nodo) | 66 · 56 · 62 · 57 · 65 · 60 · 60 | **60** | 5.66–5.87 s | 359–871 ms |
| la rama del nodo, antes | 62 · 62 · 62 · 59 · 63 · 64 · 57 | **62** | **5.77–6.00 s** | 428–786 ms |
| la rama, con `RED=sin` (sin nodo) | 66 · 64 · 63 | 64 | 5.91–5.94 s | 443–523 ms |
| la rama del nodo, después | 62 · 56 · 62 · 61 · 58 · 61 · 59 | **61** | **5.79–5.89 s** | 515–872 ms |

- **Lo que sumaba el nodo**, medido con las trazas (la carga en un teléfono simulado con la CPU 4×, siete veces; y el desglose de Lighthouse): la consulta a `/api/red` y el pintado de la tarjeta caían **dentro de la carga**, justo después de las compras (`requestAnimationFrame`), con su reintento a los 3 s; el LCP (el texto de «Última compra…» bajo el saldo, que se pinta con las compras) salía **unos 100–150 ms más tarde** en todas las corridas, y la tarea larga del arranque, unos 100 ms más. Probado y descartado: quitar el CSS del nodo, el HTML de la tarjeta o sacar `red.js` del grafo estático (`import()` con su `modulepreload`): ninguno movía el LCP ni el TBT.
- **El arreglo** (nada del nodo se apaga): `app.js` pide el nodo **cuando la escena ya está quieta** (pasados 2.8 s desde que se abre —la subida de «Tú»— y en un momento libre del hilo principal, `requestIdleCallback`), y **la tarjeta solo se arma cuando «Gráficos» está a la vista** (`pestanas.js: graficosVisible`; al abrir la pestaña, `libro:pestana`, se arma con lo último que llegó). La campana, el eco, el mil y la tele siguen igual (la primera consulta llega unos segundos después de abrir: el eco de 90 s sigue cabiendo). El LCP volvió al de `main`.
- **Lo que queda no es del nodo**: aquí `main` y la rama dan lo mismo (60 y 61 de mediana); el TBT varía de 360 a 870 ms entre corridas iguales (±12 puntos) y el LCP lo fija la cadena crítica de siempre (el HTML, el CSS de 70 KB y los 71 módulos sin build, por HTTP/1.1 en el servidor de pruebas, antes de pedir las compras). El 70 de `main` en el CI fue una corrida buena de un corredor más rápido (el 66 ya decía que el CI da 62–67 también en `main`). Subir a 72 de forma estable pide trabajo de toda la app (menos trabajo en el arranque de la escena, menos peticiones en la cadena crítica), no del nodo: queda para su propio campamento.

## Sin probar aquí
- **El nodo real desde el servidor de producción** (el túnel, un 502 tras un reinicio, la latencia desde Vultr). Desde este sandbox sí se probó el nodo real con `curl` y con el servidor: `/v1/blocks`, `/v1/blocks/978000` (y `/blocks/<altura>`), las comisiones y el ajuste existen en su versión, y `_refrescar_red` dio «al día» con la altura 978,421 en 2.1 s la primera vez (con la hora de un bloque raro) .
- **iPhone real y Safari/WebKit**: las capas del toque (tres a la vez, una animación cada una), el `animationIterationCount` por CSSOM en la campana, el `<use>` de `red-cubo` con sus caras por variables heredadas.
- **La tele de verdad**: que el toque se vea lo justo de lejos y que la altura y el camino no estorben en la sala.
- **Lighthouse** y la regresión visual: los corre el CI.

## Lo que hace el dueño al desplegar
1. `docker compose exec backup python backup.py` (respaldo antes).
2. En `.env`: `MEMPOOL_URL=` la base de su mempool **con `/api`** (y `MEMPOOL_CABECERAS` solo si pone Cloudflare Access). `HALVING_FECHA` vacía.
3. `export VERSION_GIT=$(git rev-parse --short HEAD); docker compose up -d --build` y `DOMINIO=dca.polarzero.dev bash scripts/verificar-despliegue.sh` (dice si `app` y `avisos` tienen la variable y si el nodo responde).
4. Mirar en el iPhone y en la tele de la sala que el toque se ve lo justo; en la guía, «Probar el toque del bloque».
