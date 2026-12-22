# Osos del valle: boceto y prueba del motor

Boceto del 22 dic 2026. **La app no lo usa todavía.** Sirve para decidir cómo dibujar a los vecinos del pueblo y con qué moverlos.

| Archivo | Qué tiene |
|---|---|
| `oso.mjs` | El oso (tres vistas, brazos y piernas con articulación, gestos de la cara), los ocho vecinos y la luz de día, tarde, noche y lluvia |
| `ropa.mjs` | El ropero: lluvia, Nochebuena, disfraces de diciembre y 15 de septiembre |
| `estilo.mjs` | Los movimientos, en CSS: solo `transform` y `opacity` |
| `pagina.mjs` | La página con los cinco eventos (globos, Nochebuena, aguacero, cine y boda), el reparto y los gestos |
| `motor.mjs`, `pagina-motor.mjs` | La misma plaza con SVG o con PixiJS, para medir los cuadros por segundo en una PC real |
| `fondos/` | La plaza de cada día, sin osos (`f-`) y como es hoy (`h-`), con datos ficticios |

Se arman en un solo HTML, sin instalar nada:

```bash
node docs/pulido-visual/osos-del-valle/pagina.mjs /tmp/osos.html
node docs/pulido-visual/osos-del-valle/pagina-motor.mjs /tmp/motor.html
```

## Antes de pasarlos a la app
- **Falta decidir el motor.** Se mide `motor.html` en la PC del dueño, a 1920 × 1080. Si gana PixiJS, se usa solo para el valle; si salen parejos o pierde, los osos van sin motor. Sin tarjeta gráfica, PixiJS salió peor que SVG.
- Estas páginas llevan `style` en línea y la app no lo permite (CSP): al pasarlos, los retrasos y colores van por clase.
- Cada escena del boceto tiene entre 1300 y 2800 nodos, porque el contorno repite el dibujo. El valle tiene un tope de 300: en la app hay que pintarlos en el lienzo o reutilizar el dibujo, no copiar este SVG tal cual.
- Siguen las reglas de siempre: vecinos blancos (35), un actor principal y hasta tres ambientales (51), quietos con «Esenciales» y «Ninguno», y nada depende de si se compró.
- No cambian los osos de la cumbre ni «Tú».
