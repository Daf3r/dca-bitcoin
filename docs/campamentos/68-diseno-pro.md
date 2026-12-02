# Campamento 68 · Diseño pro (Fable, 2 dic 2026)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Antes: [60 · el nodo](60-el-nodo.md) y [su diseño](60-el-nodo-diseno-de-fable.md), [62 · los menús](62-menus.md), [64 · un solo material](64-un-solo-material.md), [16-pulido-2 · un solo lenguaje para los controles](16-pulido-2-rediseno-fable.md), [20 · cada cosa en su sitio](20-cada-cosa-en-su-sitio.md), [57–58 · «Tu historia» a miles](57-58-tu-historia-a-miles.md), [50 · «Además del paisaje»](50-cambios-grandes-al-paisaje.md) (la pasada anterior, que se quedó corta) y [el tablero de ideas](../pulido-visual/tablero-de-ideas-dic-2026.md).

**El encargo.** La pasada anterior dejó bien el paisaje y corto lo demás (el nodo, solo la tarjeta; los menús y la app, casi solo respuesta al tocar: en una captura no se notaba). El dueño: «veo mucha simpleza, no buscamos simpleza: buscamos que la app sea intuitiva y bien pro, moderna», «que se deje llevar». Con **autorización para rediseñar componentes enteros y reabrir reglas «Decidido»** de la interfaz cuando el resultado sea claramente mejor, escribiendo aquí el motivo. Lo que no se negocia no se tocó: informa y no recomienda, privacidad, voz del lector, ganancia neutra, WCAG AA, CSP sin `style`, sin librerías, solo `transform`/`opacity` en lo animado, la montaña.

Criterio de «hecho» de esta pasada: **cada área se distingue de su «antes» en una captura quieta a tamaño de miniatura** (composición y estructura primero; la respuesta al tocar, de propina).

## Lo hecho, por área (un commit cada una)

### (b) El dock y la navegación — `Diseño 68 (b)`
- **Una isla con muesca.** La barra se abre en el centro para acunar «Anotar» (la muesca es parte del fondo: dos degradados radiales; ni máscara ni nodo nuevo). «Anotar» pierde su anillo de asiento (ya no hace falta: tiene su cuna) y gana luz propia; al pulsarlo se hunde y su «+» gira un cuarto.
- **El farol.** La pestaña activa ya no es una caja con rayita: es una píldora encendida detrás del dibujo que **se desliza** de una pestaña a otra con resorte (`.pestanas::before`, solo `transform`). `pestanas.js: colocarIndicador` mide el centro del dibujo activo y lo deja en `--ind-x` (CSSOM): vale con columnas desiguales (el hueco de «Anotar», 0.84/1.16 del 62), en compacto (menos de 360 px, letra grande: solo la activa lleva nombre), para quien solo mira (cuatro parejas) y al girar; un `ResizeObserver` mira la barra **y cada pestaña** (el hueco llega con la cuenta, después del primer pintado). La primera vez se coloca sin transición. Al llegar, el dibujo da un salto (`pe-salta`, 0.42 s).
- **Lo que llega entra de su lado.** Al cambiar de pestaña, las secciones entran con un paso corto y un fundido desde la derecha o la izquierda según a dónde vas (`.cuerpo[data-entra]`, `pe-entra` 0.3 s, sin relleno: al acabar no queda ninguna transformación; con «esenciales», solo el fundido; con «ninguno», nada). No se usa una transición de vista de toda la página (fotografiaría la escena viva).
- Acostado (844×390) el dock sigue como era: fila baja, la activa con su píldora entera y su rayita.
- Los tamaños de toque, las columnas del 62, `--dock-h` y la zona segura no cambian (las pruebas de geometría del 17, 20 y 62 pasan sin tocarlas).

### (a) El nodo — `Diseño 68 (a)`
- **La tarjeta «Pulso de la red», rehecha** (todo SVG quieto con `stroke-dasharray` como atributo; ni un `style`):
  - **El reloj del bloque**: un aro de diez tramos, uno por minuto desde el último bloque, con **el bloque de bronce en el centro**, al lado de la altura en Fraunces. Sustituye al minutero de diez cuentas. Cuando llega un bloque con la tarjeta a la vista, el aro suelta una onda, la altura cae en su sitio y la campana del emblema se mece (una vez).
  - **El estado**, tal cual lo dice el servidor: «al día», «poniéndose al día» o «último dato» (una ficha de bronce; sin adjetivos).
  - **La última hora**, en su pantalla hundida (los bloques de piedra, el de bronce y la línea de latidos del 50 siguen).
  - **Las comisiones**, en una sola pieza de tres columnas: bajo cada cifra, **su vara de bronce a escala con las otras dos** (`--f`, `transform: scaleY`).
  - **La emisión**, en **un arco** de los 21 millones con una muesca por cada halving y la cifra dentro.
  - **Las fechas de la red**, cada una con **su aro** y el porcentaje dentro; en escritorio, las tres en fila.
- **La tele.** La altura en el cielo lleva ahora **su reloj** (el mismo aro con el bloque de bronce). Y un hallazgo: **a 1920×1080 la altura no salía nunca con piscuchas en el cielo** (la caja de `.v-pueblo` llega hasta la piscucha más alta, media pantalla, y la búsqueda «sobre el pueblo» empezaba por encima del saldo). Ahora el techo del pueblo es la cruz de la torre (tres campanas sobre `.v-ig-campana`), las piscuchas se esquivan una a una (y, si no hay otro sitio, se pasa junto a una) y hay más sitios que probar a lo ancho. La fecha de la red puede partirse en dos renglones (antes, `nowrap`: con «Ajuste de dificultad · en unos 9 días» la caja medía 479 px y no cabía).
- **El camino de los bloques**: su rótulo dice cuántos («la última hora · 8 bloques») y **no se monta en lo que se pinta por delante** (los árboles de la orilla): se prueba sobre el extremo del lago y, si no, sobre el del pueblo; si tampoco, no sale.
- La guía (`/guia`) enseña la tarjeta nueva. La campana, el eco, el mil y el toque en el valle no cambiaron (ya eran lo mejor del 60); el toque en la tarjeta ganó la onda del aro.

### (c) «Historia» — `Diseño 68 (c)`
- **El libro en cifras** (`#dh-cifras`, `historia.js: pintarCifras`): la pestaña abre con una cinta de cuatro datos en Fraunces: en camino desde (mes y año, «hace 5 años y 9 meses»), compras (y «unas 14 al mes»), semanas con compra (y la racha de ahora) y medallas (y sellos). Sin «tú»: vale igual para quien mira.
- **El selector de vistas, una fila que se desliza** en el teléfono (siete fichas iguales con `scroll-snap`; la quinta asoma): ocupa la mitad de alto que «Línea arriba y rejilla de seis» y las siete valen lo mismo. La elegida queda centrada (`centrarVista`: solo se mueve la fila). Desde 700 px, las siete en fila, como antes. La elegida sigue siendo la píldora de tinta.
- **La película es un cartel**: su montaña al fondo (un recorte quieto) y la cabina encima.
- Las secciones plegadas encienden un filo naranja al abrirse.
- `TOPE_NODOS` (400) y los dibujos no se tocaron.

### (d) El resto de la app — `Diseño 68 (d)`
- **«Tu cuenta»**: quién eres, en **una portada** (avatar con aro, nombre en Fraunces, la luz de la hora dorada y la montaña al fondo), y **cada grupo como una lista unida** (una pieza con sus filas separadas por un hilo y los extremos redondeados; `cuenta.js: bordesCuenta` marca `data-borde` en las filas a la vista) en vez de veinte píldoras sueltas. Se lee como tres bloques. Las vistas de dentro no cambian.
- **«Tu mejor y tu peor precio»**: dos fichas con cuerpo; la del más bajo lleva **un valle** y la del más alto **una cumbre**, en la misma tinta (no es verde ni rojo: dice cuál es cuál).
- **«Año por año»**, en su tarjeta.
- **«Movimientos» en pantallas anchas**: la bitácora va en su hoja (una tarjeta), no suelta sobre el fondo.
- **Lo que ya estaba y no hubo que hacer**: la hoja de anotar ya se cierra arrastrando su asa y sube con resorte (se comprobó; no se tocó).

## Decidido (Fable, 2 dic 2026; con la autorización del dueño para reabrir)
- **Se reabre «la navegación es una píldora tintada con rayita»** (16-pulido-2), solo en el dock: la activa es **el farol** (una píldora encendida detrás del dibujo, que se desliza), con el dibujo lleno en naranja, la palabra gruesa en tinta y su salto al llegar. Siguen siendo varias señales (forma, color, peso y movimiento), no solo el color. Motivo: la caja con borde alrededor de dibujo y palabra era lo que hacía que el dock se viera «de formulario»; y con el hueco de «Anotar» la píldora no podía deslizarse (por eso el 20 la dejó quieta). La barra de escritorio y el dock acostado conservan la píldora con rayita.
- **Se reabre «sin la píldora que se desliza en el dock»** (20, 9/9): se desliza, midiendo con JS en vez de con `:has()` y columnas iguales.
- **Se reabre «las tres fichas de comisiones, iguales: ninguna destaca»** (60): siguen siendo tres columnas iguales, sin color ni adjetivo, pero cada una lleva su vara a escala. Motivo: la vara es la misma cifra dibujada (2, 1, 1 → entera, media, media); no dice barato ni caro, y de un vistazo se ve si las tres son parecidas o no. La prueba de adjetivos del 60 corre igual.
- **Se reabre «el minutero de diez cuentas»** (50): lo sustituye el reloj del bloque (la misma información, como una pieza). La nota «la red apunta a un bloque cada 10 min» se queda (es lo que explica los diez tramos); sigue siendo lo único que roza el «no opinar sobre el ritmo»: si no convence, se quita el párrafo `#red-min`.
- **Se reabre «“Línea” arriba y seis en rejilla de tres en el teléfono»** (16-pulido-2): una fila que se desliza.
- **Se reabre «tarjetas para los gráficos: descartado»** solo en dos piezas que no son gráficos con medidas vigiladas: «Año por año» y las fichas de mejor y peor precio. El gráfico del precio sigue a sangre en el teléfono.
- **No se reabre el «sin vidrio esmerilado»**: `backdrop-filter` sobre contenido que se desplaza se midió y se quitó (16-pulido-2). La profundidad del dock sale de sombras y de la muesca.
- **No hay deslizar con el dedo entre pestañas**: chocaría con el gráfico (se recorre con el dedo), con el selector de «Historia» y con la fila de la última hora. El cambio de pestaña sí tiene dirección (lo que llega entra de su lado).
- **Las cifras no «cuentan» hacia arriba** (salvo el odómetro del saldo, que ya existía): reescribir el texto durante medio segundo es ruido para los lectores de pantalla.
- **Los tempos de la escena (`--t-*`) no se usan en nada de esto**: es interfaz (39b). La tabla del tempo no cambia.
- **Ningún módulo nuevo ni icono nuevo**: nada más en la cadena crítica del arranque; lo del nodo sigue armándose solo con «Gráficos» a la vista.
- **`data-borde` se pone al abrir «Tu cuenta»** (después de `showModal`, que es cuando se sabe qué filas se ven: los atajos se esconden por CSS en un aparato táctil).

## Medido
- **Peso** (gzip, archivo fuente con comentarios; al servir van sin ellos): `styles.css` 124,197 → 127,751 B (+2.9 %); `index.html` 21,846 → 22,494; JS tocado (`red`, `pestanas`, `historia`, `cuenta`, `tv`, `arte-fiesta`): +2.7 KB en total. Ningún archivo nuevo.
- **Nodos de la interfaz** (no son de la escena): la tarjeta del nodo, de unas 10 cuentas y 6 barras HTML a 3 SVG pequeños (reloj 5, arco 3, tres aros de 2); la tele, +3 (el reloj). **La escena del teléfono no cambia** (0 nodos, 0 animaciones); en la tele el camino lleva, como mucho, el mismo `<text>` de antes.
- **Animaciones**: ninguna infinita nueva. Todas las nuevas son de un gesto y acaban solas: el farol (transición), `pe-salta`, `pe-entra`, `red-suelta`.
- Banco de la escena, Lighthouse base contra rama y la corrida completa: ver «Verificado».

## Pruebas
- `test_ui`, bloque nuevo **«campamento 68: diseño pro»** (23 comprobaciones, 31 s): el farol detrás del dibujo activo y cómo llega al cambiar (390 con «Anotar», 320 como lectora), la muesca, la entrada por su lado y que no deja nada; acostado sin farol; el reloj del bloque (un tramo por minuto), el estado, las varas a escala, el arco igual a su cifra, los aros, sin `style`; el libro en cifras (también sin tutear a la lectora), la fila que se desliza y deja a la vista la elegida, las siete en fila en escritorio; «Tu cuenta» como listas unidas; las fichas de precio en la misma tinta; la bitácora en su hoja; y **la tele a 1920×1080 con piscuchas: la altura encuentra sitio**.
- Cambió una prueba vieja: «60: la tarjeta al día» espera «al día» entre «desde tu nodo» y «Último bloque».

## Verificado
(Se completa al final de la sesión: ver el informe de entrega y, abajo, «Lo corrido».)

## Sin probar aquí
- **iPhone real y Safari**: el farol (una transición de `transform` en un pseudo-elemento con `--ind-x`), la muesca (degradado radial con `calc()` en las paradas), `scroll-snap` en la fila de «Historia», `stroke-dasharray` con `pathLength` en los aros y el arco. Pedirle al dueño: tocar las cuatro pestañas (el farol debe llegar a cada dibujo), girar el teléfono, abrir «Gráficos» hasta «Pulso de la red», deslizar las vistas de «Historia» y abrir «Tu cuenta».
- **La tele de verdad**: que la altura con su reloj se lea desde el sofá y no estorbe.
