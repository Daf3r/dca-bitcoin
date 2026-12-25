# 550 · La isla del faro

Idea 64 de las cien. Una islita en el lago, detrás del puente, con el faro, la casa del farero, su muellecito y el bote. De noche la luz da una vuelta cada
dieciséis segundos y pasa por el agua, el puente y la falda de la montaña. Arriba del todo casi no llega: a los tres de la cumbre los dejaba en blanco.

## Un solo faro en el valle
El paseo de la orilla (518) ya tenía un «Faro del lago», y dos faros a la vista no tenían sentido. **El faro es el de la isla**; el lugar del paseo es ahora el
**«Mirador del faro»**. No podía ser al revés: en el paseo la cámara está fija y lo que se desliza es la orilla (`orilla.js`), así que un faro puesto ahí no está en
ningún punto fijo del valle ni se ve desde la portada. La isla sí: se ve desde la portada, desde el paseo, desde la tele y en el Modo ambiental, siempre en el mismo sitio.

- El lugar conserva su `id` (`faro`), su número y sus fotos: ningún libro cambia de parada. Solo cambian el nombre y lo que hay.
- El mirador (`valle3d/fuente/mirador-faro.js`): una terraza de piedra sobre el agua, con la rosa de los vientos en el piso, la baranda de postes blancos y rojos, una
  banca, el muelle del farero y un catalejo de dos ojos. El catalejo apunta de verdad a la isla. El osezno mira, subido en una caja, y el farolero recibe a quien llega.
- El refugio de 1 BTC se llama «El faro de ámbar» desde el 253. Es una bandera de la montaña y no se toca.

## Cómo está hecho
- `valle3d/fuente/faro.js`. La torre y la casa son las que ya estaban en `lugares.js`; aquí van la isla, el muelle y el haz.
- **La luz pasa por encima de todo lo que toca** sin sombras ni lámparas nuevas: `materiales.js: conNiebla` le suma a cada material el trozo de haz que le cae (`uFaro`, dónde
  está el foco y su fuerza; `uHaz`, hacia dónde apunta). El cono que se ve en el aire es una sola malla (`rayo`), y de canto se desvanece.
- **A la misma hora, todos los aparatos ven la luz en el mismo sitio**: el ángulo sale de los segundos de la hora (`segundo()`).
- El velero de siempre (`laguna.js`) ahora navega por detrás de la isla: por delante tapaba la torre.
- En Navidad, la torre y la casa llevan sus luces.
- La noche que se va la luz (533) el faro sigue encendido: tiene su propia lámpara.

## Las fotos de la app
Al haber isla y playa, las fotos del valle que las enseñan se hicieron otra vez, ya con la escuela del lote 12: las de espera, la entrada con su portón, los fondos, los miradores, el dólar, los bosques, el andén y el mirador del faro.
- Para saber cuáles, se pintó cada toma con la isla y la playa y sin ellas, y se contó lo que cambiaba. Con menos del 0.5 % (un puntito detrás de las casas) no se rehicieron.
- **`foto-via-*`** («Pulso de la red») mira el puente 26 metros más a la izquierda: donde estaba, el andén y el trencito de la playa chocaban con el tren de los bloques. El faro queda entre el número y el sol, sin taparlos.
- **`foto-lago-*`** («Resultado») mira un poco más a la derecha y deja fuera la isla: con el agua del dibujo subida, el faro parecía hundido.
- `foto-red-lago` se queda con el lago de antes: el faro saldría cortado por abajo.
- En los bosques se quitó la piedra que tapaba los pies del chiquitín.
- De noche se busca un segundo en que el haz va de lado: de frente es una mancha blanca. La vuelta dura 16 segundos.

## Lo que pesa
Tres llamadas de dibujo: la obra con sus plantas, las luces y el haz. La portada pasa de 258 a 261 de noche. El caso que más pesa es la escalinata de la orilla en Navidad, con 319; el límite es 320.
Por eso las plantas de la isla van en la misma pieza que la tierra y, desde la orilla, la isla no se refleja en el lago (`refleja`): allá el pueblo tapa ese reflejo.

## Revisión
La isla y el mirador, por seis lados, de día, de noche y en Navidad; la vuelta de la luz, en 17 cuadros. El osezno tiene las dos patitas en las asas y los ojos en los oculares; nada se cruza.
