# 623 · La maqueta, ligera

**Cabe en el tope de 320 llamadas de dibujo sin recortar nada**, también en Nochebuena. Lo mide `node valle3d/peso-maqueta.mjs [--ligero] [--dia '{…}'] [--hora noche]`, con el detalle según la
distancia y las sombras guardadas andando, como en la app; `--valle` da lo mismo de la portada, para comparar.

| | Al abrirla, con todo | A los 15 segundos |
|---|---|---|
| Computadora, un día cualquiera | 235 llamadas, 2.9 M de triángulos | 158 a 181 y 1.2 a 1.5 M |
| Computadora, Nochebuena con cohetes | 272 y 3.2 M | 206 a 218 y 1.9 M |
| **Teléfono**, un día cualquiera | 252 y 2.6 M | 157 a 192 y 1.2 a 1.4 M |
| **Teléfono**, Nochebuena con cohetes | 228 y 1.8 M | 187 a 228 y 1.4 a 1.7 M |
| Teléfono, la portada (para comparar) | 206 y 2.3 M | 125 a 172 y 1.0 a 1.5 M |
| Computadora y teléfono, la portada en Nochebuena | 259 y 209 | 201 y 158 a 209 |

Las 327 del [620](620-el-valle-por-los-doce-lados.md) en Nochebuena no eran de la portada, sino del valle mirado desde lejos, con su espejo y todo a la vez. **La isla del faro en su propia pieza
cuesta dos llamadas**, porque reúne su bandeja y su canto con los de la maqueta.

Otros días, con todo a la vez: lluvia 240, playa 232, piscuchas 244, desfile 249, apagón 240, Gemínidas 240.

## De dónde sale
- **Sin espejo en el lago**: el agua de la maqueta es resina. Son 65 llamadas y medio millón de triángulos menos, lo mismo que pesa todo lo nuevo.
- **Menos detalle de lejos**: `detalle.js` (490) ya daba a cada pieza los triángulos que se ven. En la maqueta casi todo está lejos, así que trabaja más que en la portada; al acercarse vuelve
  la forma entera.
- **Lo repetido, en instancias**: el bosque de atrás entra en las mismas mallas que el de delante, y los patios son una sola pieza por material.
- **Se arma al abrirla, por pasos**: el corte del suelo, la peña, la mesa, el bosque y los patios van uno por cuadro mientras el lienzo se apaga (`maqueta.js: arma` y `alista`), y los
  sombreadores, de cuatro en cuatro. Antes era un tirón de unos 230 ms seguidos con la CPU de un servidor; ahora ningún paso llega a 100. Quien no la abre no paga nada, y la portada no carga ni
  un triángulo más. `valle-3d.js` crece 37 KB, un 2 %.
- **La calidad se ajusta sola**, como en el resto del valle (506): si el aparato no da, baja la nitidez antes que los cuadros.

**Lo que no se puede medir aquí** es un iPhone de verdad. Por peso queda como la portada, que en el 15 Pro Max va a 59 cuadros por segundo.
