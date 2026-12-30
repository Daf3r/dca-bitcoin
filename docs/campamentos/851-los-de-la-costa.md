# 851 · Los de la costa

Lote 31, entrega 4. En la tortuga, tres animales de playa toman el turno de los de monte. Láminas 32 y 33.

| A las | En los otros mapas | En la tortuga | Qué hace |
|---|---|---|---|
| 7 | Ardilla | Garza blanca | Pesca en la arena mojada, estira el cuello y descansa sobre una pata |
| 16 y 17 | Conejo | Pelícano | Sube a la piedra a secarse las alas, enseña la bolsa y se sacude |
| 18, y con lluvia | Rana | Punche | Corre de lado, saluda con la pinza grande y come con la chica |

A las 4 viene el tecolote en vez de la venada: a las 4:32 anida una tortuga donde ella come.

## Cómo están hechos
- `tortuga/animales.js` son los modelos; `tortuga/rutas.js`, por dónde andan. Van con el mapa, no en un paquete aparte.
- **Llegan y se van volando** la garza y el pelícano. Antes de subir se vuelven hacia donde van y abren las alas; al posarse las recogen en seis décimas. Cerca de la arena el ala baja menos.
- Las alas abiertas tienen tres hileras de plumas (`alasDePlumas`). En la primera vuelta eran una tabla lisa.
- El punche da siempre la cara y camina de lado; las patas pisan hacia donde va. Son cuatro por lado, en abanico y con su codo (`F` y `G`, los dos tramos).
- La cabeza de la garza es una sola línea de la nuca al pico (`EJE` y `GORDO`), con las dos plumas de la nuca acostadas. Paradas, de cerca parecían orejas.
- La app los llama por su nombre (`arte-fauna.js: SUPLEN`). El cuaderno del aparato guarda las notas de los otros mapas aunque aquí no se vean.

## El prado del teléfono
El claro se había corrido en el [844](844-nada-liso-en-la-tortuga.md), pero sus matas y sus caminos no: la venada entraba en un arbusto y las visitas quedaban detrás del letrero. Ahora todo se mueve con él (`mundo.js: CLARO_DE_PIE` y `PRADO_DE_PIE`), y el sitio salió de medir qué tanto se ve. Los otros tres mapas llevan `PRADO_DE_PIE = null` y sus recorridos salen idénticos, comparados paso a paso.

## Las pruebas
- `MUNDO=tortuga node tests/animales_sueltos.mjs`: nadie se cruza, nadie atraviesa nada y nadie se queda más de 15 segundos quieto. En el teléfono de la tortuga se permite un segundo más y dos por ciento más de quietud, porque el prado es más chico.
- `tests/animales_quietos.mjs`: con el movimiento reducido, los tres posan en la pantalla.
- La malla: 108 KB de los 120 que se permiten.

## Falta
- Sus fotos para el cuaderno (`foto-fauna-garza`, `-pelicano` y `-punche`), con las demás fotos del mapa.
