# Campamentos 72 y 73 · Motor gráfico y sierra

[Roadmap](../expedicion.md) · [Escena](../escena.md)

La capa intermedia de la entrada y de la portada admite PixiJS 8 con WebGL 2. El papel, el saldo, la montaña principal, los hitos y el pueblo siguen funcionando con SVG y HTML en todos los equipos. La película, la tele, «Esenciales», «Ninguno», el ahorro de datos y la ausencia de aceleración mantienen el paisaje SVG. Sin conexión a un CDN y sin abrir la CSP. La librería se entrega empaquetada en la propia app.

## Cómo se dibuja

- `montana.js` comunica el ancho, el alto, el horizonte y el perfil de la ladera. El motor no recibe personas, credenciales, movimientos ni saldo. Cada redibujo usa la última geometría disponible.
- `motor.js` crea un contexto de bajo consumo. Con WebGL por software conocido se mantiene la opción ligera. No se envía ni se persiste información de la GPU. El parámetro local `?motor=pixi` permite comparar en equipos con renderizado por software. Respeta los efectos y el ahorro de datos. `?motor=svg` impide descargar Pixi. Comparar en la misma ruta después de entrar, o en `/login`.
- Solo una vez que se pinta el fotograma se ocultan el pinar y la loma anteriores. El lienzo es decorativo, no recibe pulsaciones y tiene el mismo centro de transformación que el SVG. Solo se pinta desde el horizonte. Resolución de hasta 1.5× y 1.5 millones de píxeles, con límite de 30 fotogramas por segundo. Son topes de trabajo, no medidas de rendimiento.
- `sierra.js` dibuja los planos en lienzos auxiliares cuando cambia el encuadre, la luz o la estación. Pixi los conserva como texturas. El tren, sus siete bocanadas y el brillo del agua se desplazan con el tiempo transcurrido. La vía termina en el perfil de la montaña. El tren circula por un reloj ambiental independiente de las cotizaciones y los bloques.
- Al ocultar la pestaña, desplazar la escena o salir de la vista se detiene el reloj. Al bajar los efectos se libera el contexto deliberadamente. Ante una pérdida inesperada, la página vuelve al SVG hasta recargar.

## Actualizar la librería

Desde la raíz, con Node 22 o posterior, ejecutar `npm ci --prefix motor` y `npm run build --prefix motor`. Confirmar juntos los archivos de `motor/` y el resultado `app/static/pixi-valle.js`. No hay instalación en producción. El adaptador de Pixi llamado `unsafe-eval` implementa el camino que evita la compilación dinámica. El archivo generado lleva los avisos de licencia y se excluye de Biome. El test de recorte comprueba que el servidor lo entregue íntegro.

## Verificar

Con las dependencias habituales de pruebas instaladas, ejecutar `BLOQUE='campamento 72:' node tests/test_ui.mjs`, `BLOQUE='entrada viva' node tests/test_ui.mjs`, `node tests/comprobar_recorte.mjs` y `python tests/test_api.py`. El primer bloque necesita Chromium con WebGL 2, que puede ser por software. No sustituye a la medición de tiempo, batería y memoria en teléfonos reales.
