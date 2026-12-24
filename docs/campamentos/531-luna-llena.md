# 531 · Luna llena

Idea 13 de las cien. Con la luna llena el lago se pone de plata, las sombras se marcan y, la noche más llena del mes, el músico se queda tocando hasta las once y media.

- **La luz** es una hora más, `HORAS.luna` (horas.js), que se mezcla con la noche según `dia.plata`: más luna y menos cielo, o sea sombras con borde, y menos estrellas. El astro y la
  dirección de la luz siguen siendo los de la noche, para que nada salte. Con lluvia no hay plata.
- **Cuánta plata**: `cielo.js: plata(f, h)`, de 0 a 1. Crece dos noches antes de la más llena y se va dos después; la noche es la de su fecha (`nocheDe`), así que a medianoche no cambia.
- **El lago**: `agua.js: uPlata` abre el camino de la luna y llena el resto de escamas. No cuesta llamadas de dibujo.
- **El músico**: `cielo.js: plenilunio(f)` elige una sola noche por luna, la más llena, y `fechas-3d.js: serenata` cambia el turno `duerme` por el momento `luna` de 22:00 a 23:30. Si esa noche
  es de fiesta, manda la fiesta. Es la única noche corriente en que la plaza no descansa a las diez.
- Los cuentos a la luz de la luna (`tp-cuentos`, 20:00 a 20:30) ya existían y ahora tienen su luz.

Pruebas: `cielo_y_estaciones.mjs` y `valle_3d.mjs`. En la demostración, `?hora=noche&luna=0.5&plata=1&turno=luna`.
