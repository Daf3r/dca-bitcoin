# El valle en 3D

La portada del Libro DCA en 3D de verdad: la misma montaña, el pueblo de los ositos, la laguna, el viaducto y el tren. Sale de aquí a dos sitios:

- **Demostración**, una página suelta con saldo de ejemplo. No lee datos.
- **La app**: `app/static/valle-3d.js` (generado, no se edita a mano) y `app/static/paisaje-3d.js`, que lo monta sobre la portada. Está **apagado** hasta que se elige en «Tu cuenta» → Apariencia (`libro.tresd`); `/?valle=3d` lo prueba en una visita. Donde no puede correr (sin tarjeta gráfica, ahorro de datos, «Esenciales», «Ninguno», la tele) se queda el dibujo de siempre.

```bash
cd valle3d
npm ci
node compilar.mjs          # la demostración, en salida/ (o en la carpeta que se le pase)
node compilar.mjs --app    # app/static/valle-3d.js
node compilar.mjs --grafica <carpeta>    # la página que mide una gráfica con este valle (490)
```

La demostración se abre con doble clic en `index.html`: son cinco archivos con rutas relativas y no llama a nadie. Three.js va a versión exacta en este `package.json` y se empaqueta con esbuild; `node_modules/` y `salida/` no se suben.

| Control | Qué hace |
|---|---|
| Día, Atardecer, Noche (o 1, 2, 3) | Cambia la hora: sol o luna, sombras, niebla, faroles y ventanas |
| Portada, Cumbre, Tú, Plaza, Laguna, Tren | Lleva la cámara a cada sitio; Esc vuelve a la portada |
| Navidad, Las doce | La época entera, y la medianoche del 24: cohetes, volcancitos, regalos en la cumbre y los brazos arriba |
| Mirar alrededor | Arrastrar gira, la rueda acerca y el botón derecho mueve, con topes |
| Tocar un osito | Saluda y dice quién es |
| F, H, I | Pantalla completa, esconder los controles, y las cifras (fps, llamadas y triángulos) |

Para las capturas: `?foto` pinta un solo cuadro; se combina con `hora=dia|tarde|noche`, `vista=cumbre|tu|plaza|laguna|tren`, `t=<segundos>`, `limpio`, `alt=<0 a 1>`, `campos=<1 a 3>`, `navidad`, `regalos`, `cohetes` y `ver=x,y,z,tx,ty,tz,fov`. `?fijo` apaga la calidad automática.

## Cómo está hecho

- `encuadre.js` y `terreno.js`: el lienzo de la app (1920 × 880) puesto en el espacio. Los puntos de la silueta, del sendero y del río son los del dibujo de hoy, lanzados sobre la ladera; por eso desde la portada la montaña tiene su forma de siempre.
- `osos.js`: cada osito es una sola malla con ocho huesos (respira, parpadea, saluda, camina), más su contorno. `vida.js` los coloca y les pone horario.
- `pueblo.js`, `tren.js`, `laguna.js`, `camino.js`, `vegetacion.js`: todo se modela con código, sin archivos de modelos ni imágenes. Lo repetido va en instancias.
- `agua.js`, `suelo.js`, `cielo.js`, `materiales.js`, `horas.js`: sombreadores y las paletas de cada hora. Cambiar de hora mezcla números; no se vuelve a construir nada.
- `navidad.js`: la época. `ponDia({ navidad, regalos, cohetes })` la pone y la quita; en la app lo decide el calendario de `cielo.js` (`data-navidad`, `data-festivo`, `data-cohetes`). Cada fiesta nueva entra por ahí.
- `montar.js`: `montar(lienzo, opciones)` arma la escena por partes y lleva la cámara y la calidad. `principal.js` pone los controles de la demostración.
- `pelicula.js`: la cámara de la película del ascenso, las chispas de cada etapa y por qué lado se mira cada tramo ([484](../docs/campamentos/484-la-pelicula-en-3d.md)). La mueve `montar.js: rueda`.
- `letreros.js`: un letrero de madera por cada etapa pasada, junto al sendero ([489](../docs/campamentos/489-los-letreros-del-camino.md)).
- `detalle.js` y `sombras.js`: qué pieza va entera y cuál con lo justo según lo lejos que esté, y las sombras de lo quieto, guardadas ([490](../docs/campamentos/490-el-valle-mas-ligero.md)). El cálculo está en `app/static/detalle-3d.js`, porque va en un hilo aparte.
- `grafica.html` y `grafica.js`: la página que mide una gráfica: el valle como estaba, como está y con cada vez más carga.

**Rendimiento.** Todo lo que se mueve es función del reloj. El espejo del agua y las sombras se turnan, nunca en el mismo cuadro. La calidad se ajusta sola en cuatro niveles (`ajuste.js`, [506](../docs/campamentos/506-abrir-mas-rapido.md)): baja si el equipo no da y vuelve a subir. Se detiene con la pestaña oculta, y con «reducir movimiento» solo pinta cuando algo cambia.

## Las fotos de la app

`postales.mjs` (el valle con su cámara), `retratos.mjs` (un oso, un animal o un pino con fondo transparente) y `lugares.mjs` (los seis lugares de «Próxima parada») sacan PNG; `fotos.py` los pasa a `app/static/foto-*.webp`. Cada toma está en su lista: `tomas.json`, `fondos.json`, `fauna.json`, `bosques.json`, `pinos.json`, `meses.json` (las doce hojas del calendario), `caja.json`, `companeros.json` y `cartero.json` (la caja, los compañeros, el cartero y su buzón). El portón de la entrada (`porton.json`) lleva su propio paso, `porton.py`. La tabla completa, en [docs/campamentos/441](../docs/campamentos/441-la-app-con-el-valle-en-3d.md). Tienen su propio estudio: las cumbres (`cumbres.mjs`) y «El pueblo» por capas (`pueblo.mjs` y `capas.py`), los dos en [494](../docs/campamentos/494-metas-y-pueblo-en-3d.md); las medallas (`medallas.mjs` y `medallas.py`, [487](../docs/campamentos/487-la-vitrina.md)) y los cerros de cada año (`cerros.mjs` y `cerros.py`, [488](../docs/campamentos/488-la-sierra-de-los-anos.md)).

`utileria.js`, `retrato.js`, `lugares.js`, `bosque.js`, `cerros.js`, `cumbres.js`, `calles.js`, `galeria.js`, `mostrador.js` y `porton.js` son solo para fotos: no entran en `valle-3d.js`.

## Lo que falta

- Mirarlo en teléfonos reales: fluidez, calor y batería.
