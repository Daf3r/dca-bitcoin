# Campamento 67c · ¿Una capa de imagen para el fondo? Experimento medido (2 dic 2026)

Reglas vigentes e índice: [CLAUDE.md](../../CLAUDE.md). Antes: [67b](67b-pulido-general-de-fable.md) (la luz de la montaña, «más moderno» sin un nodo) y [docs/rendimiento.md](../rendimiento.md) (la escena en capas y su «Decidido»: «no se hornea nada a imagen»).

**La pregunta del dueño**: «¿alguna otra forma además de SVG de hacer mejor el paisaje?». En concreto: si una imagen (WebP, un archivo estático de `'self'`, sin build ni librerías) para lo que es puro fondo quieto da un paisaje **más rico y, a la vez, más barato** que el SVG de hoy.

**La respuesta: no. No se conectó nada.** La app queda idéntica (0 archivos de `app/` ni de `tests/` tocados). Todo el experimento (guiones, las dos imágenes, las láminas y las cifras en bruto) está en [docs/pulido-visual/67c/](../pulido-visual/67c/).

## Por qué no podía ganar en costo (antes de dibujar nada)
Inventario de la escena de hoy (mil compras, «esenciales»): 814 nodos a 390 px y 884 a 1440. Lo que es **puro fondo quieto**:

| Pieza | Nodos | ¿Vale una imagen fija? |
|---|---|---|
| Sierra lejana (`svg.par-lejos`: volcanes, ceniza, filo, rayo, aire) | 5 | Su silueta sale de `volcanes(W, H, suelo, lado)`: cambia con el ancho (otra composición desde 1100 px), con la altura de la cumbre (el saldo) y con el lado del astro |
| Sierra media (`svg.par-medio`) | 2 | Sale de `rnd()` (no se toca) |
| Relieve de la ladera (`.relieve`) | 25 | Recortado a la silueta de la montaña, que depende del saldo: solo valdría una textura sin geometría |

Son **32 de 814 nodos (4 %)**, y ya se pintan una sola vez: desde la escena en capas, nada de eso se repinta al deslizar. Una imagen podía ahorrar, como mucho, eso.

**El techo, medido** (quitar del todo la sierra lejana, la media y el relieve: más de lo que ahorraría cualquier imagen, que seguiría siendo una capa): WebKit ×1, al deslizar 32.5 → 35.9 fps de día y 33.6 → 35.6 de noche (las seis corridas sin el fondo quedan por encima de las seis con él: son +2 a +3 fps de verdad); Chromium con la CPU 4× más lenta, 54.4 → 53.5 y 53.4 → 54.8 (nada). Esos 2–3 fps de WebKit son **dos capas menos del tamaño de la pantalla que componer** (lo que ya decía «El techo» de [rendimiento.md](../rendimiento.md): en el sandbox se componen en el procesador; en el iPhone, en la GPU), y una imagen no las quita: seguiría siendo una capa. **No hay nada que ganar ahí.** Así que el listón quedó en «más bonito al mismo costo».

## El mecanismo (este sí funciona, por si un día hace falta)
- **Dentro de una capa que ya existe** (no una sexta capa del tamaño de la escena): un `<image>` dentro del SVG.
- **Sigue el color de la hora sin mezcla ni filtros**: la imagen es blanca con transparencia y va en un `<mask>`; lo que se ve es un `<rect>` con el degradado de siempre (`url(#m-lejos)`, variables de `cielo.js`). Comprobado a las 12:00, 17:30 y 21:00: en Chromium, en claro y oscuro a los tres anchos; en WebKit, a 1440 px en claro (`laminas/webkit-…`: se pinta igual).
- **Con versión**: `new URL(import.meta.url).search` da el `?v=` con el que el servidor sirvió `montana.js`; el `href` sale `/fondo-sierra.webp?v=…`. Haría falta añadir `webp` a `RECURSO_PUBLICO` (la entrada también dibuja la escena), a `_REF_CSS` si fuera por CSS, a la comprobación de `test_api` (su expresión no mira `.webp`) y darle caché `immutable` (en la prueba salió `no-cache` y se pidió dos veces: 200 y 304).
- **Sin luz horneada ni geometría**: la imagen no puede llevar el flanco iluminado (el astro cambia de lado) ni seguir la silueta de la montaña.
- Las imágenes se generan solas con un `<canvas>` de Chromium y una semilla fija (`generar.mjs`) y se pasan a WebP con Pillow (`a_webp.py`): nada entra en la imagen de Docker.

## Las dos variantes
- **A · Cordillera lejana con bruma** (`fondo-sierra.webp`, 2048×256, **10.8 KB**): tres filas de montes detrás de los volcanes, cada una más tenue y más difuminada cuanto más lejos, más densa en la cresta que en la base. Es lo único que el SVG no puede dar sin desenfoque (prohibido en el teléfono desde la medida del iPhone). **+3 nodos** (máscara, imagen y rectángulo).
- **B · Roca en la ladera** (`fondo-roca.webp`, baldosa de 384×384 que se repite, **7.8 KB**): motas y vetas negras con transparencia sobre el relieve, recortadas a la silueta. **+3 nodos** (patrón, imagen y trazo).

## Medido (2 dic 2026, mismo sandbox, corridas intercaladas base · A · B)

| | Base | A | B |
|---|---|---|---|
| Nodos, 390 px (día · atardecer · noche) | 814 · 817 · 809 | 817 · 820 · 812 | 817 · 820 · 812 |
| Nodos, 1440 px · 2560 px (día) | 884 · 903 | 887 · 906 | 887 · 906 |
| Peso que viaja (Lighthouse, total) | 607 KB | 619 KB (+11.6) | 616 KB (+8.7) |
| **Lighthouse móvil**, rendimiento, mediana de 5 (las cinco) | **60** (58 60 54 63 61) | **58** (59 58 59 53 58) | **59** (58 56 59 63 66) |
| ídem, LCP · TBT (mediana) | 5.84 s · 713 ms | 5.86 s · 767 ms | 5.82 s · 689 ms |
| Banco: crear la escena, CPU 4× (día · noche) | 48.3 · 46.6 ms | 52.5 · 55.7 ms | 66.6 · 58.2 ms |
| Banco: fps en reposo, CPU 4× (día · noche) | 60 · 58.5 | 58 · 59 | 59 · 56 |
| WebKit ×1, reposo (día · noche, mediana de 3) | 51.3 · 47.3 Hz | 48.6 · 48.3 | 49.3 · 45.0 |
| WebKit ×1, al deslizar (día · noche) | 33.4 · 34.2 fps | 34.5 · 36.2 | 33.4 · 34.9 |
| Chromium CPU 4× ×3, al deslizar (día · noche) | 52.1 · 55.0 fps | 53.4 · 54.8 | 55.4 · 55.7 |

Cómo leerlo:
- **Nada mejora.** Fotogramas y Lighthouse, iguales dentro del ruido (Lighthouse base contra base ya va de 54 a 63). Lo único con dirección clara es lo que se añade: +3 nodos, +8 a +12 KB y una petición más, y crear la escena sale algo más caro en el banco (+4 a +18 ms a 4× de CPU; con tres corridas, orientativo).
- El banco sigue en «OK» con las dos **en los dos casos que se midieron** (`SOLO=normal`: el día y la noche normales; 824 de 827 declarados en el día): ahí se comen la mitad del aire. Los demás casos del banco no se corrieron con las variantes.
- La A de Lighthouse y del banco corrió con la cordillera más tenue (opacidad 0.6) que la de las láminas y los fotogramas (0.95): el costo es el mismo (los mismos nodos, la misma imagen, la misma máscara); `aplicar.py` lleva 0.95.
- **Ojo con el 60**: en este sandbox, hoy, Lighthouse da 60 también a `main` sin tocar (los documentos dicen 72–81 local y 70 de mínimo en el CI; el 66 ya anotaba que el corredor lo tiene en rojo). No es de este experimento, pero conviene mirarlo aparte.
- Memoria: la imagen de A descomprimida son 2 MB y la de B 0.6 MB, más el búfer de la máscara al pintar la capa. Poco, pero no es menos.

## Cómo se ve (láminas en [docs/pulido-visual/67c/laminas/](../pulido-visual/67c/laminas/))
Capturas a 390, 1440 y 2560 px, en claro y oscuro, a las 12:00, 17:30 y 21:00, con «todos»: 54 en total, base · A · B lado a lado (`escena-<ancho>-<tema>.jpg`), cuatro recortes ampliados (`detalle-…`) y dos de WebKit. **Las que miré yo**: las láminas de 390 y 1440 px en claro, la de 1440 en oscuro y la de 2560 en claro, y los recortes de A (1440 claro, 2560 oscuro, WebKit) y de B (1440 claro, 390 claro, WebKit); las láminas de 390 y 2560 en oscuro quedan para quien revise (el tema casi no cambia la escena: la manda la hora).
- **A en el teléfono: no se ve.** A 390 px la franja donde iría la cordillera queda detrás de la montaña y del valle; las tres columnas son iguales.
- **A en escritorio: se ve poco, y donde estorba.** A 1440 y 2560 px la franja del horizonte lejano es justo la que ocupan «valen…», «Última compra» y las tarjetas del saldo: la bruma nueva queda **debajo del texto**. Al atardecer añade una banda rosada suave que sí da algo de profundidad; de día ensucia un cielo que era limpio detrás de las cifras, y de noche casi no se distingue.
- **B: se lee como suciedad.** Sobre las caras planas y talladas de la montaña (el lenguaje de facetas del 16-pulido-2 y del 67b) las motas parecen polvo en la pantalla, no roca; a 390 px apenas se notan y de noche desaparecen. Es el mismo caso que el grano (`grano.png`), que ya se quitó del teléfono por no distinguirse y costar una capa y una descarga.
- En ninguna de las dos hay nada «montado» ni roto: simplemente no mejoran lo que hay.

## Decidido (Fable, 2 dic 2026; no se vuelve a preguntar)
- **No se conecta ninguna capa de imagen en la escena.** Ni A ni B ganan con claridad en lo visual, y ninguna baja el costo: suben nodos, peso y una petición para una diferencia que en el teléfono no se ve.
- **El motivo de fondo no es el formato, es dónde está el costo.** El fondo quieto son 32 nodos que se pintan una vez; lo que pesa en la escena es lo que vive (el pueblo, el frente, el ambiente), y eso depende de la hora, del día, del saldo y del turno: no se puede hornear. Quitar el fondo entero no mueve los fotogramas (medido).
- **Una imagen fija choca con cómo está hecha esta escena**: la silueta depende del saldo y del ancho, la luz cambia de lado con el astro y los colores se mueven con la hora. Solo vale una máscara sin geometría ni luz, y eso es justo lo que menos se nota.
- **Se confirma el «Decidido» de la escena en capas** («no se hornea nada a imagen», [rendimiento.md](../rendimiento.md)), ahora con cifras propias; «hornearla» sigue descartado.
- **Si un día se quiere más riqueza en el paisaje, el camino sigue siendo el del 67b**: luz, contraste y composición con la misma geometría y las mismas variables (0 nodos), y dibujo vectorial donde haga falta. Lo que la 65b y el 67b señalan como flojo (el pueblo como una esquina en pantallas anchas, la banda de terrazas vacía del teléfono, el lago vacío) es **composición**, no textura: una imagen no lo arregla.
- **El mecanismo queda documentado** (máscara + degradado de variables, versión por `import.meta.url`), por si aparece un caso que sí lo pida: algo quieto, sin geometría del saldo, que el SVG no pueda dar sin desenfoque y que se vea en el teléfono. Hoy no lo hay.
- **Nada apagado y nada a medias**: no hay interruptor, ni línea de `COSTUMBRES`, ni archivo nuevo en `app/static`. Sin entrada en «Qué hay de nuevo» (no cambia nada que se vea).

## Verificado (y lo que no)
- **Corrido para el experimento** (sobre copias de `app/` y `tests/` fuera del repo): el inventario de nodos; las 54 capturas; Lighthouse móvil de la app, 5 rondas intercaladas por variante (15 corridas); el banco (`SOLO=normal`, con lo blando) en base, A y B; fotogramas en WebKit ×1 y Chromium CPU 4× ×3 (3 rondas por variante, día y noche) y el techo (2 motores, 3 rondas).
- **En el repo solo hay documentación nueva**: `git diff --stat origin/main` no toca `app/` ni `tests/`. Por eso **no se corrieron** `test_lib`, `test_api`, `test_ui`, axe, los barridos, `tsc` ni `comprobar_recorte`: nada de lo que miran cambió. Lo único nuevo que es código son los guiones del experimento (`docs/pulido-visual/67c/`: seis `.mjs`, tres `.py` y un `.sh`), fuera de lo que recorre el CI (ruff y mypy miran `app`; Biome, `app/static` y `tests`): pasan `node --check`, `bash -n`, `py_compile` y ruff con las reglas del CI, y corrieron desde el scratchpad con rutas absolutas; ya en el repo, con la ruta relativa, se probaron `copias.sh` y `cap.mjs` (una captura por variante: 814 · 817 · 817 nodos); `lh.mjs`, `fps.mjs` y `generar.mjs` **no se volvieron a correr desde ahí** (solo cambió la ruta).
- **Sin probar aquí**: iPhone real y Safari de iOS (WebKitGTK sin GPU sirve para comparar, no para cifras absolutas). Tampoco la variante por CSS (`mask-image` en una capa HTML): habría sido una capa más del tamaño de la escena, que el «Decidido» de las cinco capas descarta.

## Cómo repetirlo
Desde `docs/pulido-visual/67c/` (necesita `npm ci --prefix tests`, Playwright con Chromium y WebKit, y Pillow solo para regenerar las imágenes):
```
bash copias.sh                                   # copias en /tmp/c67c: base, var (interruptor), va, vb
TAM=390x664 node cap.mjs /tmp/c67c/var /tmp/c67c/cap   # capturas base · a · b
python3 lamina.py /tmp/c67c/cap 390 claro lamina.jpg 300
node lh.mjs 5 /tmp/c67c/base /tmp/c67c/va /tmp/c67c/vb  # Lighthouse intercalado
node fps.mjs /tmp/c67c/var webkit 3              # reposo y deslizar; `VARS=,x` mide el techo
node fps.mjs /tmp/c67c/var chromium 3 4
```
`aplicar.py` es el parche entero (lo que habría que tocar en `montana.js`, `styles.css` y `server.py`); el interruptor de la copia es `localStorage` `libro.raster` = `a`, `b` o `ab`.
