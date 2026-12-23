# El valle en 3D

La portada del Libro DCA en 3D de verdad: la misma montaña, el pueblo de los ositos, la laguna, el viaducto y el tren. Sale de aquí a dos sitios:

- **Demostración**, una página suelta con saldo de ejemplo. No lee datos.
- **La app**: `app/static/valle-3d.js` (generado, no se edita a mano) y `app/static/paisaje-3d.js`, que lo monta sobre la portada. Está **apagado**: se enciende con `/?valle=3d` o con `libro.tresd = 3d` en `localStorage`. Donde no puede correr (sin tarjeta gráfica, ahorro de datos, «Esenciales», «Ninguno», la tele) se queda el dibujo de siempre.

```bash
cd valle3d
npm ci
node compilar.mjs          # la demostración, en salida/ (o en la carpeta que se le pase)
node compilar.mjs --app    # app/static/valle-3d.js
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
- `agua.js`, `suelo.js`, `cielo.js`, `materiales.js`, `horas.js`: sombreadores y las tres paletas. Cambiar de hora mezcla números; no se vuelve a construir nada.
- `navidad.js`: la época. `ponDia({ navidad, regalos, cohetes })` la pone y la quita; en la app lo decide el calendario de `cielo.js` (`data-navidad`, `data-festivo`, `data-cohetes`). Cada fiesta nueva entra por ahí.
- `montar.js`: `montar(lienzo, opciones)` arma la escena por partes y lleva la cámara y la calidad. `principal.js` pone los controles de la demostración.

**Rendimiento.** Todo lo que se mueve es función del reloj. El espejo del agua y las sombras se turnan, nunca en el mismo cuadro. Si el equipo no llega a 42 fps durante unos segundos seguidos, baja la resolución en dos pasos. Se detiene con la pestaña oculta, y con «reducir movimiento» solo pinta cuando algo cambia.

## Lo que falta

- **Las fiestas, de una en una** y con el visto bueno del dueño: ahora, la Navidad. Después, lo que pasa cuando BTC sube o baja, la lluvia y las demás.
- Lo que la escena de siempre tiene y esta no: el tablón, el gato y los animales, el teleférico, la luna con su fase, el amanecer y la celebración del hito.
- Probar la app con el 3D en todos los tamaños, con letra grande, alto contraste, otros saldos y como lector.
- El ajuste para elegirlo en «Tu cuenta», su prueba, y las reglas del repositorio que hoy hablan de una sola librería.
