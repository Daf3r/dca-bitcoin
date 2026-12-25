# 521 · Al guardar una compra, a la orilla

La caminata del lote 7 (la montaña, [510](510-la-camara-te-acompana.md)) pasa a la orilla. Ahí una compra pequeña sí se nota. También se muda la noche en la parada ([512](512-la-noche-en-la-parada.md)).

## Qué se ve
1. Se cierra la hoja, sale [el recibo](513-el-recibo-sale-de-la-caja.md) y la cámara cruza el lago hasta «Tú».
2. «Tú» camina lo que valió la compra. El saldo ya es el nuevo y la brasa del sendero lo sigue.
3. **Si no se pasó ninguna parada**, la cámara no se mueve: se ve cuánto avanzó hacia el letrero. Al llegar sale el aviso con «Deshacer».
4. **Si se pasó una o más**, la cámara va con él. Brota un banderín en cada lugar, los tres osos salen a saludar **una sola vez**, al final, y una tarjeta dice a dónde llegó y qué sigue.
   El letrero de al lado es el del lugar alcanzado: «Llegaste hoy».
5. Se queda ahí hasta que uno toca «Volver al valle». Entonces salen la tarjeta de la etapa y la fiesta del hito y, un momento después, el «Deshacer».

Si mientras sale el recibo se abre otra ventana o se empieza a anotar otra compra, no se va a la orilla.

**Se salta** con el botón «Saltar» o con Escape, desde el primer momento: se vuelve al valle con todo donde iba a quedar. La compra ya está guardada antes de empezar.

| La compra | Cuánto dura la caminata |
|---|---|
| Menos de una parada | de 1 a 5 segundos |
| Varias paradas | hasta 6.4 segundos |

## La noche en la parada
Las mismas horas que en el 512, ahora en la orilla, junto al lugar al que se llegó: de 18:30 a 22:00, la carpa naranja, el fuego y los tres; de 22:00 a 5:15, «Tú» dormido en su carpa.
Si se llega a esa hora, primero saludan y siete segundos después se arma el campamento. En la portada no hay carpa.

## Cómo está hecho
- **`valle3d/fuente/gente-orilla.js`** lleva a quien está con «Tú»: el saludo, la acampada y el compañero. Los sitios son fijos respecto a él (`SALUDAN`, `SE_SIENTAN`) y cada lugar puede
  correr el suyo con `campo` (el molino y el vado lo corren, porque su agua llega al camino).
- **`montar.js: camina(d, de)`** mueve a «Tú» de un metro a otro y devuelve una promesa que se cumple al llegar, al saltarla o al salir de la orilla: nadie se queda esperando. Da `null` si no hay
  nada que andar.
- **`paisaje-3d.js: paseo.pide()`** lo reserva al guardar y da `{ llega, avisa, acaba }`. `hoja.js` y `celebracion.js` esperan ahí su turno.
- **`montar.js: alza(px)`** levanta la escena cuando la tarjeta o el aviso taparían el letrero.
- **Desde otra pestaña** la vuelta termina en el Resumen, que es donde está el valle.
- **Sin 3D no hay caminata** (dibujo, «esenciales» o «ninguno»): «Tú» sube por la montaña dibujada como siempre, cambia el letrero del prado y sale la tarjeta de la parada.
- `valle3d/fuente/acampada.js`, que buscaba dónde caber en la ladera, se quitó con la caminata de la montaña.

## Cómo se mueven
Con la regla que llegó con el [546](546-moverse-parejo.md): nadie encima de nadie y todo parejo.
- **Los tres llegan y se van en fila**, por el borde del cuadro, en un orden que no los hace cruzarse (`SALUDAN`, `FILA`). Al sentarse, quien va a la derecha pasa entre «Tú» y el fuego (`SE_SIENTAN`, `CARRIL`).
- **El sendero lo hacen a brinquitos**, uno por zancada (`b.sube` y la pose `brinca` del 546), con la sombra en el suelo. Al pasar junto a «Tú» casi no se alzan, para no darle con la cabeza.
- **Por afinar**: al arrancar o al llegar, una patita da un tironcito de un cuadro (0.37 m en la escala de `movimiento.mjs`, que avisa desde 0.3; antes de los brinquitos no avisaba). A la distancia
  de la orilla no se nota. No viene de `rodea` ni de la altura del brinco: es el empalme del brazo (`gestos.js: enlaza`) cuando el brinco empieza.
- **A las diez, «Tú» rodea el fuego y entra a la carpa** caminando; al amanecer sale por el mismo camino (`A_LA_CARPA`). El letrero se queda a un lado mientras tanto.
- **Todos arrancan y paran poco a poco** (`util.js: arranca`), y el escalón de un puente se sube como una rampa corta (`rampa`).
- **El brazo que se iba subiendo** era un fallo del motor (`gestos.js`): al caminar rápido con pocos cuadros por segundo, tomaba el vaivén del brazo por un gesto brusco, y la mano acababa en la
  cabeza. Ahora el vaivén se aparta antes de mirar si algo salta. Vale para todo el valle.
- Se mide con `node valle3d/movimiento.mjs orilla` (los ocho lugares, con y sin Navidad: llegar, saludar, acampar, dormir y despertar) u `orilla=vado`. Con `QUIEN='chiquitin|patita der.' … --mira 55`
  se ve dónde va una mano en ese momento.

## Lo que muerde
- **El valle pregunta cada minuto si se acampa, no cada vez que cambian los datos.** Las fechas de llegada se vuelven a leer al guardar (`paisaje-3d.js: miraLlegadas`); si no, la noche de una
  compra recién anotada no se armaba.
- **Cada pieza y cada sombra es una llamada.** Con la acampada, el vado en Navidad pasaba de 320 en una pantalla ancha. Los tres, el compañero y el fogón ya no echan sombra (tienen la redonda
  del suelo). Lo demás que se ahorra está en el [517](517-la-franja-en-el-valle.md). Un lugar nuevo se mide también de noche y con todos: `subida_3d` y `valle_3d` lo comprueban.
- **El letrero alcanzado va a la derecha de «Tú»**, no en su lugar del camino: ahí tapaba la carpa.

## Pruebas
- `PARTE=valle node tests/subida_3d.mjs`: la caminata corta, la larga y la que se salta; el saludo; la acampada desde que se arma hasta que amanece; y los ocho lugares en cinco pantallas,
  de día y de noche, sin que nadie se tape ni se salga.
- `PARTE=compra node tests/orilla_viva.mjs`: dos compras de verdad en la app, una saltada y otra que pasa la parada.
