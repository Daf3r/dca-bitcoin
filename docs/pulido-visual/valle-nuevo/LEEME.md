# El valle nuevo y la montaña con vida (boceto, 22 dic 2026)

Boceto para que el dueño lo mire en su monitor. **Nada de esto está en la app.** Pidió el pueblo con el estilo de los osos y que la montaña y sus osos no se vean quietos.

- `valle.mjs`: el pueblo (iglesia, kiosko, ceiba, tiendas, casas, fuente, suelo), con el mismo encuadre que la calle de hoy a 1920 × 1080. `valle('dia' | 'tarde' | 'noche')` devuelve tres capas: `medio`, `cerca` (la fuente) y `frente` (las plantas).
- `montana-viva.mjs`: lo que se mueve encima de la montaña de hoy. No toca su forma, el sendero ni la cumbre: agua, nubes por detrás, banderas, faroles, pinos, un velero, venados y pájaros. También mueve a los osos de la cumbre y a «Tú».
- `osos-cumbre.mjs`: esos cuatro osos con el dibujo de los del valle (lo pidió el dueño al ver el boceto). **Quién es cada uno, dicho por él:** todos son blancos; el de la izquierda (`mameluco` en el código) lleva solo su camisita celeste y no tiene pelo aparte, solo pelaje; el chiquitín de la derecha es blanco y sin ropa. El guía conserva la bandolera y la montaña, y «Tú», la gorra, el pañuelo, la mochila naranja y el bastón. Propuesta de este boceto: el guía con pantalón y botas, y «Tú» de pie; sus pies siguen en el punto exacto del sendero. `MOMENTOS`, en `montana-viva.mjs`, repasa lo que ya hacen: saludar, dormir, mirar el atardecer, Navidad, cumpleaños y sombrero de palma.
- `pagina.mjs`: arma la página. Las capturas de hoy (`i/`) y el dibujo de los osos copiado de la app (`osos.json`) no se guardan aquí: salen de la app abierta a 1920 × 1080, el 11 de noviembre, a las 15:00, las 17:24 y las 19:36.

La página usa `style` en línea y anima `stroke-dashoffset` y `d` con SMIL: sirve para juzgar el resultado, no para copiarlo. En la app iría con el motor (o quieto, sin tarjeta gráfica o con menos efectos) y el director repartiría los turnos.

## El paisaje entero con el dibujo del pueblo (23 dic 2026, en pausa)

El dueño dijo que solo el pueblo tenía el estilo nuevo y que el resto se veía raro al lado. Se probó a dibujar todo igual; después pidió que no quedara plano y, antes de terminar, **pidió reflexionar antes de continuar**. Es un ensayo sin acabar y no está en la app.

- `geometria.mjs`: la silueta de la montaña, el camino, el río y la laguna, sacados de la app. No se tocan.
- `paisaje.mjs` (cielo, volcanes, lago, roca, lomos y árboles), `piezas.mjs` (camino, río, refugios, viaducto, tren, laguna y orilla) y `escena.mjs` (`base('dia' | 'tarde' | 'noche')` lo une todo).
- El volumen son filtros de SVG (`BULTOS`): luz a la derecha, sombra propia a la izquierda y sombra en el suelo.
- Pesa unos 14,400 elementos y 865 filtros. La escena de la app admite 1,100: así no puede ir. Pintarlo antes en imágenes choca con lo decidido en el campamento 67c y con que los colores cambian solos con la hora.
- Sin arreglar: los dos lomos junto al túnel acaban en un corte recto, queda una raya suelta en el lago (a la derecha) y faltan los osos, las banderas, los rótulos y el movimiento.
- Sí quedó corregido en `valle.mjs`, visto de cerca de día: el techo de la nave de la iglesia, los letreros de la panadería y la librería, el toldo y el canto de los tejados.

La escena a pantalla completa con la montaña de hoy sale de `montana-viva.mjs` y `pagina.mjs` (botón «Pantalla completa» o tecla F).
