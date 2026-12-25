# 502 · El Resumen, de nueve tarjetas a cuatro

Primer paso del lote 5: las cuatro pestañas, repensadas. La propuesta que aprobó el dueño el 24 dic 2026: [El orden nuevo de las pestañas](https://claude.ai/artifact/CX4k35mTyBws6HwFLosstq). Los cálculos y los datos no cambian: solo dónde y cómo se cuentan.

## La pregunta: «¿Cómo voy hoy?»
1. **La próxima parada** (`#tramo`), en grande: la montaña en foto con el camino encendido hasta donde vas, cuánto falta, la barra, cuándo llegas a tu ritmo y las dos paradas que siguen. «Tus metas» abre las cumbres y las etapas, y las paradas que siguen llevan a [la orilla](522-el-menu-repartido.md).
2. **Esta semana** (`#esta-semana`), al lado: si vas al día, la racha con sus huellas, las monedas del año, la última compra y el mes. Antes eran cuatro tarjetas; ahora es una, con filetes.
3. **La carta**, solo si hay una sin leer. Las demás esperan tras el botón «Cartas» del Diario.
4. **El Diario**, en portada en todos los tamaños: foto, titular y noticias cortas. «Leer el Diario de hoy» lo abre entero.

En el teléfono es el mismo orden, en una columna.

## A dónde se fue cada cosa
| Antes, en el Resumen | Ahora |
|---|---|
| Aviso «BTC está 15 % por debajo» | Noticia «Mercado» del Diario |
| Tus medallas | Historia; la semana que ganas una, el Diario lo cuenta en «Vitrina» |
| Dónde están tus sats, y «¿Ya sacaste sats del exchange?» | Movimientos |
| Ganancia | Gráficos |
| Equipo | Tocando a «Tú» en la orilla (hasta el 522, dentro del mapa de metas) |
| Anuario | Historia, en cada año |
| El anillo del tramo y la franja de tres lugares | La barra y la foto del sendero. Los lugares con vida (velero, tren, cabina) pasan a las paradas |

## Cómo está hecho
- **La foto del sendero** es la del mapa de metas (`arte-ruta.js`: `panoramaRuta` y `alumbrarSendero`), con el cielo de la hora. Crece para que las dos tarjetas acaben a la misma altura; con el mes desplegado o en «Ver etapa» conserva su medida.
- **El camino encendido** se recorta por tramos que se solapan (`tramoRecorrido`). Con un solo contorno, las curvas se cruzaban y salía a parches, también en el mapa.
- **El guía** junto a «Próxima parada» lleva el traje elegido en Equipo (`#t-tramo[data-traje]`).
- **Las cartas** cambian de sitio según haya o no una nueva (`capsulas.js: colocarCartas`), nunca con el foco dentro.
- **Lo escondido sigue escondido**: `libro.tarjetas` guarda los mismos nombres; el de las medallas ya no existe y se ignora.
- `.tramo:where(:not([hidden]))` va sin `id` a propósito: con el `id` ganaba a la regla que esconde los bloques de las otras pestañas y la parada salía en todas.

## Para probar aquí
Usa el «headless shell», como el CI. Con el Chromium completo la app ofrece activar los avisos y esa ventana tapa los botones.
