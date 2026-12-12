# Campamentos 77, 78 y 83 · Refugios y rutinas

En la rama `rediseno/expedicion`. Continúa [Familia y mapa](77-familia-y-mapa.md). El mapa sigue la misma escala de etapas que los segmentos del libro. Todo el cambio es de presentación.

## La familia

En `arte-osos.js`, cada peluche tiene una silueta común a los retratos, el teleférico y la cumbre. El grande tiene patillas, el pequeño tiene las orejas redondeadas y el hocico corto, y el del mameluco tiene un remolino y una sonrisa de lado. La miniatura de la montaña agrupa las sombras del pelaje para conservar un tono cálido en las manos, las orejas y los pies. Al mirar al pueblo se mueven el hocico, los ojos y las mejillas.

Cuando la nieve alcanza los pies de la familia, un fundido de medio segundo acompaña su aparición. `montana.js` lo reproduce con la API de animaciones web y lo cancela al rebobinar. Así desaparece el atributo persistente `data-fundido` que antes podía depender de si la llegada del precio había provocado un redibujo. Con efectos desactivados o al saltar a un fotograma se ve el estado final enseguida.

En `arte-osos-poses.js`, el viajero del mapa lleva botas, manta y bastón. El libro abierto tiene un separador y un dibujo de la montaña. El sobre tiene un sello con relieve. En el pueblo, la abuela lleva anteojos y un rebozo bordado, los oseznos usan peto y la cesta del panadero deja ver los cortes del pan. Dos semillas independientes dan forma a las flores y a las copas sin alterar la parcela elegida para la milpa.

## Refugios en «Próxima etapa»

El mapa aparece con los segmentos del tramo, a partir de dos pasos. `paradaTramo` usa la última etapa con sello y los pasos ya completados. El refugio es un elemento del paisaje. La mochila y el punto naranja indican la posición exacta. La casa queda al otro lado del mapa. En el centro se reserva espacio para la mochila y para los 5 px de separación entre etapas, incluso en una pantalla de 320 px.

| Inicio del tramo en sats | Edificio |
|---|---|
| Menos de 1 millón | Cabaña con chimenea |
| Desde 1 millón | Mirador de madera |
| Desde 10 millones | Observatorio |

| Momento del valle | Qué buscar |
|---|---|
| Amanecer | El del mameluco bosteza, se estira, sigue un pájaro y toma café |
| Día despejado | El jardín sigue el almanaque de cuatro días |
| Atardecer | Se abrazan y comparten el pan |
| Lluvia de día o al atardecer | Un paraguas, gotas y ondas en los charcos |
| Noche | Dos oseznos bajo una cobija junto a la fogata |
| Navidad | Guirnalda en la fachada, bufandas y juego con el muñeco durante el día despejado |

El cielo de El Salvador sigue siendo la fuente de hora y tiempo. El observador del mapa se conecta a `data-cielo`, `data-lluvia` y `data-fiesta` mientras se ve la sección. Solo se genera la escena activa. Con «Todos» se animan transformaciones y opacidad. Cuando el mapa queda fuera de pantalla la animación se pausa y se desconecta el observador. Con «Esenciales» se conserva el desplazamiento de la mochila al cambiar el avance. Con «Ninguno» se ve la ilustración fija. El mapa es decorativo y el texto de la etapa sigue disponible para lectores de pantalla.

## La carpa sobre el sendero

`planosCarpa` usa tres trazos en todas las variantes, dentro de `CAJA_TU`. En las noches de luna llena el oso se sienta afuera. Si llovió se cierra la puerta y se cuelga el impermeable. Los lunes se ve al lector a la luz de la carpa y los jueves se tienden los calcetines. Se mantiene ese orden de prioridad y la madrugada pertenece a la noche anterior. `libro:carpa` actualiza esos tres trazos al cambiar la variante. La entrada y la película mantienen sus reglas previas para ocultar logros.

El cordel admite hasta dos filas de seis banderines. Se usa el contador del [campamento 56](56-la-cumbre-y-tu.md), un banderín por cada 25 compras válidas. Las ventas no quitan banderines. El indicador sigue las anulaciones y no depende del tiempo transcurrido desde la última compra.

## Verificación y rendimiento

- `tests/test_lib.mjs` prueba las siluetas, las diez escenas en cada refugio, los límites de la carpa y la cantidad de banderines.
- En `tests/test_ui.mjs` los bloques 21 y 56 cambian la hora con la página abierta. El 21 prueba la separación del viajero, la pausa fuera de pantalla y el avance después de guardar. El 56 comprueba que vuelva el libro del lunes al regresar a la noche. Los bloques 25, 26, 31, 35, 47, 48 y 69 cubren los osos y sus interacciones.
- En el cálculo de sitio se guardan los límites y el contorno local de cada modelo. Solo el grande con gorro necesita una forma adicional. La búsqueda, las colisiones y la proyección se calculan con la geometría actual.
- Ensayo local con Node 24 en Linux sobre las cuatro geometrías de `tests/osos_geo.json`, cada una con y sin gorro y aurora. Se comparó la implementación de esta entrega antes y después de reutilizar los contornos. Tras calentar ambas funciones, se alternó el orden en siete tandas de 35 vueltas. La mediana de CPU por llamada a `sitioOsos` pasó de 3,37 a 2,92 ms. Las ocho salidas coincidieron campo por campo. Esta medida solo cubre la colocación.
- Para el seguimiento de consumo en dispositivos reales queda abierto el [campamento 88](88-rendimiento-del-valle.md).

## El jardín y la prueba de salida

Para ver un ciclo, usar un libro de prueba con 825 000 sats en «Próxima etapa». En el almanaque elegir mediodía de los días 16 a 19 de febrero de 2026. El 16 el osezno sale por la puerta, cruza delante de la cerca, saluda, siembra y vuelve por la misma puerta. El 17 aparece la regadera junto a un brote. El 18 llega la mariposa a las flores. El 19 el grande pesca y el pez vuelve al agua. La siguiente floración cambia la carrera por la lectura. El orden se invierte si cambia la paridad de los pasos hechos. Los recuerdos se reconstruyen con la fecha de El Salvador y no generan apuntes ni solicitudes.

Cada refugio tiene su propio umbral. Una sola escena ocupa la orilla opuesta a la mochila. La animación usa transformaciones y opacidad en el SVG existente. La carrera dura 12 segundos. La sombra se mantiene sobre el sendero y se animan por separado patas, brazo, pupilas, alas y huellas. Los saltos por compra en la cumbre tienen tres aterrizajes. Usan la misma duración y evento que antes. En el modo sin movimiento se conserva la ilustración.

- `BLOQUE='campamento 78:' node tests/test_ui.mjs` recorre las diez escenas con la misma cuenta. Las 21 comprobaciones incluyen las trayectorias de la carrera y la siembra a intervalos de 100 ms, la pausa al salir de pantalla y los efectos esenciales.
- La prueba del 21 comprueba el indicador, el cambio de etapa al guardar y el mapa al invertir la posición del refugio. El bloque puro de arte valida las diez ilustraciones de cada edificio, las prioridades del cielo y el límite de trazos.
- Resultado en Chromium con la cabaña del escenario `orilla`. Las diez escenas en seis tamaños de 320×568 a 2560×1440, incluida la orientación horizontal, se comprobaron con 1 GB de memoria indicado al navegador, con efectos completos y de nuevo con movimiento reducido sin animación. En las 120 combinaciones el dibujo quedó dentro del mapa y separado del viajero. Cuatro revisiones automáticas con axe en 320 y 1440 px sin infracciones detectadas. La memoria simulada solo afecta a la elección de efectos. La medición de batería y la validación en un teléfono físico siguen en el 88.
