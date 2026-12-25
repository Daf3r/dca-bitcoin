# 516 · La orilla: la escala y el orden

Lote 8. Las paradas dejan de ser una carpa con un menú y pasan a ser un paseo junto al lago. Este campamento pone las cuentas; no cambia nada a la vista
salvo el nombre del lugar que toca. La propuesta completa, con sus imágenes, es la página «Paradas en el paisaje», que el dueño aprobó el 24 dic 2026.

## Decidido (no se vuelve a preguntar)
- **El número de la parada dice el lugar.** Sale del libro, es el mismo en todos los aparatos y no se guarda nada.
- **Seis regiones de seis lugares**, en este orden: el lago, el bosque, el cafetal, los talleres, el cañón y el cerro del viento. En cada una hay un lugar de cada
  clase (descanso, oficio, viaje, animales, cruce y naturaleza) y nunca van dos de la misma clase seguidos.
- **Las etapas no gastan turno.** De 4M a 10M cada una tiene su propio hito; las demás se turnan el arco y la escalinata.
- **Una parada mide 18 metros y una etapa, 36.** Se llega al centro de cada una. Con 20,000 sats de un tramo de 95,000 se avanza 3.8 metros.
- Si se llega a un lugar que aún no está hecho, se ve el prado con su letrero (`orilla.js: HECHOS`).

## Dónde empieza el paseo
En la última parada corriente a la que se llegó **antes del 12 dic 2026** (`rumbo.js: PASEO`): esa es el faro. Es una fecha fija y no «hoy», para que el número de
una parada no cambie con las compras que vengan. Las de antes no tienen `turno`: conservan su lugar de siempre, uno de los seis de antes.
Un libro que empieza después arranca en el faro con su primera parada.

**Si una venta baja el saldo**, «Tú» se queda junto al último lugar al que llegó y lo que falta se cuenta desde el saldo nuevo. Si baja de una etapa ya cruzada, esa etapa vuelve a ser la que sigue; su llegada se conserva en Historia.

## Cómo está hecho
- `rumbo.js`: cada parada lleva su `turno`, y `pasadas` trae todas las llegadas con su fecha (antes solo se guardaba la última de cada lugar, `visitas`).
- `orilla.js`, sin DOM: `lugarDeParada`, `paseo` (los lugares con su metro), `metros` (dónde va un saldo), `album` y `visitado`.
- El traje del guía: si el último lugar no tiene uno propio, sigue con el del anterior. Ningún traje ganado se pierde.

## Pruebas
`tests/rumbo_del_libro.mjs`: los 3.8 metros, los tres lugares de una compra de 400,000, las clases sin repetir y que ninguna parada cambia de lugar en 120 semanas.
