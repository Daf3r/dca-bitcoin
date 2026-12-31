# Integración del modo TV y los recuerdos

Las decisiones de producto están en [los cuatro mensajes de Claude](https://github.com/Daf3r/dca-bitcoin/pull/294#issuecomment-8169185161), con [el automático de TV](https://github.com/Daf3r/dca-bitcoin/pull/294#issuecomment-8169243122), [los lugares](https://github.com/Daf3r/dca-bitcoin/pull/294#issuecomment-8169297567) y [el orden acordado](https://github.com/Daf3r/dca-bitcoin/pull/294#issuecomment-8169328570). Este paquete se puede consultar fuera del repositorio. No contiene datos personales ni necesita servicios externos para reproducir las muestras.

## Dónde trabajar

| Archivo dentro del repositorio | Papel actual y cambio a estudiar |
|---|---|
| `app/static/lib.js` | `historia`, `dibujosListos`, `marcoTele`, `modoTele` y `derivaTele`. Aprovechar `vuelta` y `faltaMs` de la ventana real. Evitar un segundo reloj de intervalos. |
| `app/static/tv.js` | `latir`, `listosTele`, `mostrarMarco`, `dejarSala`, `abrirSala`. Elegir el viaje únicamente al estar montado el mundo y disponible la memoria. Mantener la rama 2D y probar el cierre automático de las 18:01. Revalidar si se editó una compra sin variar el número de registros. |
| `app/static/tele-3d.js` y `director-camara.js` | `enTele`, `paso`, `tanda`, `tapada`, `compra` y `meta`. Delegar el turno a una secuencia cancelable que libere cámara y cartel en todas las salidas. No dejar `volando` ocupado si llega una compra. El marco visible puede detener el renderizado. |
| `app/static/tv-letrero.js`, `valle3d/fuente/letrero-tele.js` | Reutilizar la tabla con fecha y frase, materiales y soportes propios del lugar. Comprobar la frase más larga y los bordes de la pantalla. |
| `app/static/dia-3d.js`, `pelicula-3d.js`, `foto-del-dia.js` | Usar `otroDia(f,h)` en una vista temporal y restaurar la fecha presente. Evitar escribir las preferencias del dueño o modificar el libro. |
| `app/static/privacidad.js` y rutas de Visitas | Hacer que el flujo público sea independiente. Probar entradas tardías de módulos y reanudación de pestaña durante los fundidos. |
| `app/static/historia.js`, `cine-del-valle.js`, `recorrido.js` | Conservar el contenido, álbum y lista accesible. Reutilizar lugares, cine y eventos del mapa. |
| `valle3d/fuente/montar.js`, `faroles.js`, `galeria.js` | Reutilizar cámara, escena y sendero. El boceto separa la peana de «Tú» de la cabeza de luz en movimiento. El telar, el atril y las piedras se generan para fotos. Medir el coste de incorporarlos solo cuando hagan falta. |

## Material transportable

Los tres HTML de `tv/prototipo` son la referencia visual autónoma. Los PNG corresponden a un momento de lectura. `tv/fuente` contiene el programa, encuadres, letreros, brillo del camino y transición entre días. El compilador prepara una página fuera de la app mediante adaptaciones en memoria. La copia incluida lee sus encuadres de `tv/encuadres`. Así se puede recompilar con los tres mapas del repositorio sin el entorno original. En `demo.json` se conserva exclusivamente el escenario ficticio «anio» de las pruebas. El 17/12/2025 es la primera compra, el 14/01/2026 se alcanza el primer campamento y el 12/12/2026 representa el presente. No fijar en producción ni estas fechas ni la forma del sendero de ensayo.

Desde una copia del repositorio, con Node 22 de CI o Node 24 del estudio y Python 3.12 en un entorno virtual, coloca esta carpeta al lado de la del repositorio. El siguiente comando usa el nombre de carpeta predeterminado del ZIP. El HTML ya preparado se puede abrir directamente sin instalar nada.

```bash
export P="$(cd ../TV-Historia && pwd)"
python -m pip install -r app/requirements.txt -r tests/requirements-dev.txt
npm ci --prefix tests
npm ci --prefix valle3d --ignore-scripts --no-audit
bash scripts/instalar-pruebas.sh chromium
mkdir -p "$P/tv/taller"
node "$P/tv/fuente/interfaz.mjs"
GOMAXPROCS=1 CARPETA=taller/build node "$P/tv/fuente/compilar.mjs"
CARPETA=taller/build node "$P/tv/fuente/interfaz.mjs"
```

La última prueba usa WebGL simulado, sin red, para validar controles, redimensionamiento, fuentes y falta de WebGL. Compara las vistas en WebGL real antes de dar por buena la integración. Si cambia una firma interna, revisa los adaptadores en el compilador. No cambies la aplicación para que encajen los adaptadores.

## Pruebas de integración recomendadas

- Reloj controlado en 12:04:59, 12:05:00, 12:05:19, 12:05:20, 12:05:39, 12:05:40 y 12:15:00. Verifica un solo viaje por turno, el final puntual, la deriva y la siguiente selección. Entra a mitad del turno y vuelve de suspensión tras el cierre. Simula compras a los segundos 2, 12, 25 y 38. Durante un viaje cambia a Visitas tanto al entrar como al salir del fundido.
- Comprueba un libro vacío, otro previo al hito, dos movimientos el mismo día y una edición retroactiva. Prueba ausencia de WebGL, WebGL perdido en vuelo, cambio de mundo y selección tardía del módulo. Mira el cielo, luz, fauna, saldo, cámara, carteles y foco al volver. No debe quedar una instantánea con información personal en un fundido o una textura.
- Las 05:30 y las 22:00 corresponden a la actividad de los personajes del mirador. El reposo configurable de la televisión ya tiene otra regla. Ensaya también 04:59, 05:00, 18:01, 22:59, 23:00 y medianoche. No cambies una regla para implementar la otra.
- Mira en la aplicación la escena en movimiento bajo las dos calidades. Cuenta llamadas máximas, VBO y texturas liberadas tras repetir los turnos. Mide también cambios de día y de mapa. Registra las pruebas nuevas en `tests/expediciones.mjs`. El estudio de `medidas/` estima que una versión de viaje del conjunto torrecita y losa baja de 290 720 a 14 496 triángulos. Son medidas de geometría, no de FPS ni de calidad final en pantalla.

```bash
node tests/tele_3d.mjs
node tests/tele_despejada.mjs
node tests/tele_leida.mjs
node tests/vuelo_tele.mjs
node tests/crece_tele.mjs
node tests/calendario_tele.mjs
node tests/hermanos_tele.mjs
node tests/cartero_tele.mjs
node tests/reyes_en_la_tele.mjs
node tests/familia_en_la_tele.mjs
node tests/paisaje_historia.mjs
node tests/visitas_valle.mjs
python tests/test_visitas_valle.py
node tests/un_dibujo.mjs
node tests/la_malla.mjs
```

Tras modificar el 3D, recompila con `npm run app --prefix valle3d` antes de validar la interfaz. Consulta `.github/workflows/pruebas.yml` para el resto de la matriz. Mantén los topes de peso, tiempos y protecciones actuales. Los resultados visuales del prototipo no sustituyen las pruebas de la aplicación.
