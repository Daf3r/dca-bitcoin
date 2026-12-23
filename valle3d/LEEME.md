# El valle en 3D (primera versión)

Demostración de la portada del Libro DCA en 3D de verdad: la misma montaña, el pueblo de los ositos, la laguna, el viaducto y el tren. **No está conectada a la app**: no toca `app/`, no lee datos y el saldo que enseña es de ejemplo.

## Verla

```bash
cd docs/pulido-visual/valle-3d
npm ci
node compilar.mjs          # deja todo en salida/ (o en la carpeta que se le pase)
```

Se abre `salida/index.html` con doble clic. No hace falta servidor y no llama a nadie: son cinco archivos con rutas relativas. Three.js va a versión exacta en este `package.json` y se empaqueta con esbuild; `node_modules/` y `salida/` no se suben.

| Control | Qué hace |
|---|---|
| Día, Atardecer, Noche (o 1, 2, 3) | Cambia la hora: sol o luna, sombras, niebla, faroles y ventanas |
| Portada, Cumbre, Tú, Plaza, Laguna, Tren | Lleva la cámara a cada sitio; Esc vuelve a la portada |
| Mirar alrededor | Arrastrar gira, la rueda acerca y el botón derecho mueve, con topes |
| Tocar un osito | Saluda y dice quién es |
| F, H, I | Pantalla completa, esconder los controles, y las cifras (fps, llamadas y triángulos) |

Para las capturas: `?foto` pinta un solo cuadro; se combina con `hora=dia|tarde|noche`, `vista=cumbre|tu|plaza|laguna|tren`, `t=<segundos>`, `limpio` y `ver=x,y,z,tx,ty,tz,fov`. `?fijo` apaga la calidad automática.

## Cómo está hecho

- `encuadre.js` y `terreno.js`: el lienzo de la app (1920 × 880) puesto en el espacio. Los puntos de la silueta, del sendero y del río son los del dibujo de hoy, lanzados sobre la ladera; por eso desde la portada la montaña tiene su forma de siempre.
- `osos.js`: cada osito es una sola malla con ocho huesos (respira, parpadea, saluda, camina), más su contorno. `vida.js` los coloca y les pone horario.
- `pueblo.js`, `tren.js`, `laguna.js`, `camino.js`, `vegetacion.js`: todo se modela con código, sin archivos de modelos ni imágenes. Lo repetido va en instancias.
- `agua.js`, `suelo.js`, `cielo.js`, `materiales.js`, `horas.js`: sombreadores y las tres paletas. Cambiar de hora mezcla números; no se vuelve a construir nada.
- `principal.js`: arranque por partes, cámara, calidad y controles.

**Rendimiento.** Todo lo que se mueve es función del reloj. El espejo del agua y las sombras se turnan, nunca en el mismo cuadro. Si el equipo no llega a 42 fps durante unos segundos seguidos, baja la resolución en dos pasos. Se detiene con la pestaña oculta, y con «reducir movimiento» solo pinta cuando algo cambia.

## Lo que falta

- **Medir en una tarjeta gráfica real.** Aquí solo hay pintado por software: los fps los dice la tecla I en el monitor.
- De cerca, los ositos tienen los pliegues de la ropa simples y las manos no agarran con dedos.
- En la vista vertical del teléfono la portada enseña la montaña; el pueblo se ve con «Plaza».
- Una sola estación y un solo saldo: sin lluvia, fiestas, visitas ni celebración.
- Los archivos arrancan todos juntos; en un equipo lento el telón tarda unos segundos.

## Qué costaría llevarlo a la app

Lo que hoy depende del SVG y habría que rehacer o conectar: la altura según el saldo y el medidor del sendero (`montana.js`), las capas y el director del valle, las temporadas, las fiestas y las historias (los `arte-*.js`), los ositos con sus gestos, las variables de color por hora de `cielo.js`, y las pruebas que cuentan nodos y animaciones. La tele, la película, «Esenciales», «Ninguno» y los aparatos sin WebGL seguirían necesitando el SVG: serían dos escenas que mantener. Además habría que aceptar una segunda librería, cargarla después de la portada y ajustarla a la política de seguridad.
