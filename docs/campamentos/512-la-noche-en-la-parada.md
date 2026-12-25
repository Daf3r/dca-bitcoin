# 512 · La noche en la parada

> **Desde el lote 8 se acampa en la orilla**, junto al lugar al que se llegó ([521](521-al-guardar-una-compra.md)). Las horas y la regla son las mismas; cambian el sitio, cómo llegan los tres y el código (`acampada.js` ya no existe).

Lote 7, idea 8. El día que se llega a una meta (una parada o una etapa), esa noche se acampa ahí.

| Hora | Qué pasa |
|---|---|
| 18:30 | Se arma una carpa naranja junto a «Tú» y se enciende un fueguito. Los tres de la cumbre bajan sentados, como en un tobogán. |
| 22:00 | Los tres vuelven a su sitio a brincos y «Tú» entra a dormir. La carpa queda encendida. |
| 5:15 | Amanece y se recoge. |

## Cómo está hecho
- `fechas-3d.js: acampada(llegadas, fecha, hora)` lo decide con el reloj y con las fechas de llegada que ya se calculan. No se guarda nada.
- `valle3d/fuente/acampada.js` planta el campamento donde cabe: prueba sitios a los dos lados del sendero y se queda con los que no tapan a nadie, vistos desde la portada y en cualquier pantalla.
- Muy cerca de la cumbre los tres no bajan: ya están al lado. La carpa y el fuego, sí.
- No depende de cuánto se compró, solo de haber llegado.
- Su ficha está en [los guiones](../valle-3d-guiones.md).
