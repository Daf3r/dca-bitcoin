# Campamentos 72 y 73 · Motor gráfico y sierra

[Roadmap](../expedicion.md) · [Escena](../escena.md)

La entrada y la portada admiten PixiJS 8 con WebGL 2. El papel, el saldo, el sendero, la nieve variable, los hitos y el pueblo siguen funcionando con SVG y HTML en todos los equipos. La película, la tele, «Esenciales», «Ninguno», el ahorro de datos y la ausencia de aceleración mantienen el paisaje SVG. La librería se entrega empaquetada en la propia app y respeta la CSP.

## Cómo se dibuja

- `montana.js` comunica el ancho, el alto, el horizonte y el perfil de la ladera. El motor no recibe personas, credenciales, movimientos ni saldo. Cada redibujo usa la última geometría disponible.
- `motor.js` crea un contexto de bajo consumo. Con WebGL por software conocido se mantiene la opción ligera. No se envía ni se persiste información de la GPU. El parámetro local `?motor=pixi` permite comparar en equipos con renderizado por software. Respeta los efectos y el ahorro de datos. `?motor=svg` impide descargar Pixi. Comparar en la misma ruta después de entrar, o en `/login`.
- Solo al pintar el primer fotograma se ocultan los fondos SVG sustituidos. El lienzo es decorativo y deja pasar las pulsaciones. Desde el campamento 74 cubre desde el rellano de la cima hasta el valle. El plano del tren tiene paralaje, la montaña permanece anclada a la ruta. Resolución de hasta 1.5× y 1.5 millones de píxeles, con límite de 30 fotogramas por segundo. Son topes de trabajo. Los tiempos reales dependen del equipo.
- `sierra.js` dibuja los planos en lienzos auxiliares cuando cambia el encuadre, la luz o la estación. Pixi los conserva como texturas. El tren, sus siete bocanadas y el brillo del agua se desplazan con el tiempo transcurrido. La vía termina en el perfil de la montaña. El tren circula por un reloj ambiental independiente de las cotizaciones y los bloques.
- Al ocultar la pestaña, desplazar la escena o salir de la vista se detiene el reloj. Al bajar los efectos se libera el contexto deliberadamente. Ante una pérdida inesperada, la página vuelve al SVG hasta recargar.

## Macizo, árboles y agua · 74 a 76

- `macizo.js` recorta la roca contra la silueta del SVG, divide las dos caras a lo largo de la arista y pinta dos estribaciones, grietas, neveros y seis franjas de bosque. El atlas de árboles usa su propia semilla. La estación cambia el follaje y las flores, sin mover los árboles. Los pinos de compra siguen en `montana.js`, con distintas ramas según su posición en el historial.
- `sitiosLadera` reserva el sitio del agua antes del grabado. Donde caben, los dos saltos comparten trazo con el río. El fondo de roca de cada poza usa las mismas coordenadas en ambos motores. El SVG lleva el caudal, la espuma y el puente que se añade si el llano es alto. El nivel del lago pertenece al calendario. Las lluvias son estacionales.
- El embalse y el reflejo comparten la textura del fondo. La malla usa un programa WebGL 2 con precisión alta en ambos sombreadores. Solo las coordenadas dentro de la banda de agua leen la ribera por segunda vez. Las ondas desplazan esa muestra y el propio programa mezcla el reflejo con el embalse. Al salir se libera el programa de la malla antes de la textura y se destruyen los búferes de geometría.
- La lluvia y los turnos de silencio cambian la visibilidad del tren o los visitantes del bosque según corresponda. Se mantienen los materiales del paisaje. Los siete sprites del vapor usan una textura compartida y las mariposas o luciérnagas comparten otra. Las lomas reservan el espacio hasta la punta de sus abetos. La lámina de agua termina bajo la primera loma.
- La prueba de navegador compara la misma cuenta en ambos motores, incluidos los datos del sendero, la silueta, el cauce, el lago y todos los pinos. Para comparar a ojo, usar `libroCielo.fijarHora(6)`, `12`, `17.6` y `21`, y restaurar con `libroCielo.fijarHora(null)` en el servidor de pruebas.

## Actualizar la librería

Desde la raíz, con Node 22 o posterior, ejecutar `npm ci --prefix motor` y `npm run build --prefix motor`. Confirmar juntos los archivos de `motor/` y el resultado `app/static/pixi-valle.js`. No hay instalación en producción. El adaptador de Pixi llamado `unsafe-eval` implementa el camino que evita la compilación dinámica. El archivo generado lleva los avisos de licencia y se excluye de Biome. El test de recorte comprueba que el servidor lo entregue íntegro.

## Verificar

Con las dependencias habituales de pruebas instaladas, ejecutar `BLOQUE='campamento 72:' node tests/test_ui.mjs`, `BLOQUE='entrada viva' node tests/test_ui.mjs`, `node tests/comprobar_recorte.mjs` y `python tests/test_api.py`. El primer bloque necesita Chromium con WebGL 2, que puede ser por software. No sustituye a la medición de tiempo, batería y memoria en teléfonos reales.
