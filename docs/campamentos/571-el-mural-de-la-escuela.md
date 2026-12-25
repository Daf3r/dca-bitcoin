# 571 · El mural de la escuela

Lote 12, idea 75. Junto a la escuela hay una pared encalada. Cada mes, los oseznos pintan en ella lo que pasó en el pueblo.

## Cuándo
- Pintan **el último día de clases del mes**, de 9:30 a 12:00 (en diciembre, antes del 23). El dibujo avanza con la hora. Es la escena `pinta`.
- Una semana antes ya está el boceto a lápiz.
- Cada quien moja la brocha en su bote y pinta con la mano del lado de la pared, a la altura del cuadro de ese mes: la punta llega a la pared (medido en los doce). La maestra mira y aplaude, sin tapar a nadie.
- El 1 de enero la pared amanece recién encalada, con el año nuevo arriba.

## Qué pintan
- Cada mes tiene dos dibujos fijos (`escuela-3d.js: DEL_MES`): el café al sol o la cadena de bloques en enero, el maquilishuat en febrero, los farolitos en septiembre, el árbol en diciembre…
- Si ese mes vino una visita (la boda, el cine, el globero, el telescopio, el paletero o el fotógrafo) antes del día de pintar, su dibujo entra en el sorteo.
- Lo elige la fecha: todos los aparatos ven la misma pared, y en un año no se repite ninguno.
- Es la vida del pueblo. **No cuenta nada del libro**, así que también se ve en las visitas y en el Modo ambiental.

## Añadir un dibujo
1. En `valle3d/fuente/mural.js: DIBUJOS`, una lista de pasos con el pincel (`pincel`): cada paso es algo que se pinta de una vez, y por ellos avanza la mañana.
2. En `escuela-3d.js`, su nombre en `DEL_MES` o en `VISITAN`.
3. Mirarlo en la pared y volver a compilar. `tests/escuela.mjs` comprueba que no falte ninguno.
