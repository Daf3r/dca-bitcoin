# Campamento 434 · Pulido del monitor (22 dic 2026)

La primera tanda del «Plan de pulido» (88 puntos, repaso del 21 y 22 de diciembre). El dueño usa la app sobre todo en un monitor de 1920 × 1080 y el iPhone para revisar. Son los puntos 1 a 6 y el 15. Los demás no se han tocado.

## Qué cambió

1. **La franja de arriba no se queda pegada** (`minicab.js`). Un `IntersectionObserver` puede entregar varios avisos juntos, del más viejo al más nuevo. Se leía el primero: al subir deprisa, la franja quedaba puesta arriba del todo y tapaba «Tu cuenta». En las mediciones previas pasó en 12 de 39 vueltas con el procesador frenado y en ninguna sin frenar. Ahora manda el último (`avisos.at(-1)`). Era también lo que tenía en rojo el CI de `main` (`dieciocho_ruta.mjs`).
2. **El mismo patrón, en los demás módulos**: `avisar.js`, `balance-mes.js`, `calle-viva.js`, `cuenta.js`, `lente.js`, `lista.js`, `pintar.js`, `puertas.js`, `reportes.js` (dos) y `ruta.js`. Los `ResizeObserver` de `login.js` y `parallax.js` se quedan igual: entregan un solo aviso por elemento.
3. **El 24 y el 31 de diciembre no se atenúan** (`cielo.js: madrugadaActiva`). El velo de 22:00 a 5:00 apagaba los abrazos de las doce. La noche se cuenta con `nocheDe`, así que vale hasta las 5:00 del 25 y del 1 de enero. El resto del año, igual. El rótulo de «Tu cuenta» y `libro.madrugada` no cambian.
4. **El balance del mes, en tinta** (`#bm-valor` y `.bm-cuentas`, también dentro del Observatorio). Cumple la regla de la ganancia neutra: verde y rojo solo con `html[data-ganancia="color"]`. El signo y el lado de la barra ya dicen si sube o baja.
5. **Una sola meta cercana.** Novedades y el comprobante decían la etapa de la montaña (1.25M) mientras el Resumen decía la parada (1,217,500). Ahora los tres dicen la parada.
   - `reportes.js: avanceCercano` es la frase común de Novedades y del aviso al guardar.
   - `rumbo.js: tramoDeCompra(items, id)` recorre el libro solo hasta esa compra. Un comprobante antiguo enseña la parada **de aquel día** y no cambia con lo que se anote después.
   - Si la compra cruzó una etapa de la montaña, el comprobante sigue diciendo la etapa. Si cruzó una parada, dice la parada. Sin ritmo conocido, la etapa, como antes.
6. **El saludo del día cuelga del borde del paisaje** (`avisar.js: situarAviso`, desde 1100 px). Estaba fijo abajo a la derecha: a 1920 × 1080 caía sobre «Anotar un traslado» y a 2560 quedaba lejos de la montaña. Ahora va en `position: absolute` y se desplaza con la página, sin escuchar el desplazamiento. Los avisos del libro (guardado, deshacer, sin señal) siguen fijos abajo.

## Pruebas

- `tests/diecinueve_pulido.mjs` (nueva, en el CI): ningún módulo lee el primer aviso; la franja con avisos juntos y con el procesador a la sexta parte; el saludo a 1100, 1440, 1920 y 2560 px; el balance en los dos temas; la misma cifra en los tres sitios.
- `test_lib`: el velo en las noches del 23 al 25 y del 30 al 1. `rumbo_del_libro`: `tramoDeCompra` con cada compra de un libro. `test_ui`, bloque 69: el saludo se va con el paisaje y un aviso del libro queda abajo.

- **Pruebas que caducaban** (22 dic): los libros de las expediciones terminan el 12 de diciembre, pero la app cuenta la racha desde hoy. El lunes 21 la última compra quedó a dos semanas y `catorce_agilidad` y `undecima_constancia` empezaron a fallar, también en `main`. `segunda_base.mjs` pone ahora el día del navegador en el de los datos; la hora y `Date.now()` siguen siendo las reales, porque se comparan con el servidor. `diecisiete_movimientos` valida fechas contra el servidor y pide `diaReal`.

## Sin tocar

- `#mv-diferencia` (comparar dos meses) y `#dh-diferencia` (dos fechas, en Historia) también usan verde o rojo. Hablan de sats y no de ganancia, así que quedaron como estaban.
