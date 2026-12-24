# 535 · Los menús cambian con la estación

Idea 100 de las cien. Un detalle pequeño cuelga del borde de arriba de las tarjetas, según la época.

| Qué | Cuándo |
|---|---|
| Luces de Navidad | del 1 de diciembre al 6 de enero |
| Hojas en una rama | noviembre |
| Gotas de agua | de mayo a octubre, menos en la canícula (15 de julio al 15 de agosto) |
| Papel picado | las fiestas de agosto, del 1 al 6 |
| Nada | de enero a abril y en la canícula: así se nota cuando vuelve |

- **La fecha** la decide `cielo.js: adorno(f)` y queda en `html[data-adorno]`. El resto es CSS (`styles.css`, «535»).
- **Dónde**: la próxima parada, la semana, las cartas, los gráficos, la portada de la historia y la ubicación de los sats. El Diario tiene su propio marco y se queda como estaba. En el teléfono, el gráfico
  no va en tarjeta y tampoco lleva.
- **No tapa ni mueve nada**: la tira cabe en el relleno de la tarjeta (24 px; en el teléfono, 17) y no recibe toques.
- **Las luces se encienden** de noche y en el tema oscuro.
- **No sale** con alto contraste, con los efectos en «Ninguno», en papel ni con los colores forzados del sistema.
- **Peso**: una foto de 7 a 17 KB, y solo la de la época. Nada se anima.

## Hacer una tira nueva
Se modela en `valle3d/fuente/guirnaldas.js` (un paso es un píxel de la tarjeta), se añade a `valle3d/bordes.json` y:

```bash
cd valle3d && node retratos.mjs bordes.json <carpeta>
python3 bordes.py <carpeta>
```

La cámara va muy lejos para que el tramo empate consigo mismo al repetirse.

Pruebas: `bordes_de_estacion.mjs` (cuatro épocas, teléfono y monitor: que quepa y que no pise un texto) y `cielo_y_estaciones.mjs` (las fechas).
