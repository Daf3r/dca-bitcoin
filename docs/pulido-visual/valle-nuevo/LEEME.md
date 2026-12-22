# El valle nuevo y la montaña con vida (boceto, 22 dic 2026)

Boceto para que el dueño lo mire en su monitor. **Nada de esto está en la app.** Pidió el pueblo con el estilo de los osos y que la montaña y sus osos no se vean quietos.

- `valle.mjs`: el pueblo (iglesia, kiosko, ceiba, tiendas, casas, fuente, suelo), con el mismo encuadre que la calle de hoy a 1920 × 1080. `valle('dia' | 'tarde' | 'noche')` devuelve tres capas: `medio`, `cerca` (la fuente) y `frente` (las plantas).
- `montana-viva.mjs`: lo que se mueve encima de la montaña de hoy. No toca su forma, el sendero ni la cumbre: agua, nubes por detrás, banderas, faroles, pinos, un velero, venados y pájaros. También mueve a los osos de la cumbre y a «Tú».
- `osos-cumbre.mjs`: esos cuatro osos con el dibujo de los del valle (lo pidió el dueño al ver el boceto). Conservan lo que los distingue: la bandolera y la montaña del guía, el mameluco celeste y el pelo naranja, el tamaño y el mechón del chico, y la gorra, el pañuelo, la mochila naranja y el bastón de «Tú». `MOMENTOS`, en `montana-viva.mjs`, repasa lo que ya hacen: saludar, dormir, mirar el atardecer, Navidad, cumpleaños y sombrero de palma. «Tú» pasa de sentado a de pie, y sus pies siguen en el punto exacto del sendero. **Todos los osos son blancos y ninguno va a medio vestir** (dicho por el dueño): el guía lleva pantalón y botas, el chico, camiseta, pantaloncito con tirantes y tenis, y el de mameluco, un copete naranja que se lee como pelo.
- `pagina.mjs`: arma la página. Las capturas de hoy (`i/`) y el dibujo de los osos copiado de la app (`osos.json`) no se guardan aquí: salen de la app abierta a 1920 × 1080, el 11 de noviembre, a las 15:00, las 17:24 y las 19:36.

La página usa `style` en línea y anima `stroke-dashoffset` y `d` con SMIL: sirve para juzgar el resultado, no para copiarlo. En la app iría con el motor (o quieto, sin tarjeta gráfica o con menos efectos) y el director repartiría los turnos.
