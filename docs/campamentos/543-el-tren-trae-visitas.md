# 543 · El tren trae visitas

Idea 34 de [la próxima versión](../proxima-version.md). El tren pasaba siempre de largo. Ahora hay estación, y cuatro veces al año se para y bajan dos: una maestra de otro pueblo y un abuelo que
vende sombreros.

| Día | Qué pasa |
|---|---|
| Jueves, 10:00 | El tren se para. Bajan, esperan con sus maletas, lo despiden y se van por la grada |
| Jueves, 10:15 a 11:30 | La bienvenida: las dos maestras se dan la mano y el osezno se prueba un sombrero enorme |
| Viernes por la mañana | La maestra de visita entra a la clase de la plaza |
| Sábado, 14:00 a 16:00 | El puesto: tres sombreros vuelan a la cabeza del osezno, y el tercero le queda |
| Las noches | Los dos se arriman a las pupusas y a la fresca |
| Domingo, 15:30 a 16:15 | Se despiden y se van en el mismo tren |

- **Cuándo**: el tercer jueves de enero, mayo y noviembre y el segundo de julio (`en-el-pueblo.js: visitaDelDia`). En 2027: 21 de enero, 20 de mayo, 8 de julio y 18 de noviembre. Una fiesta o la
  lluvia mandan sobre su turno; el tren se para igual.
- **La estación** (`anden.js`) está siempre: un andén de piedra sobre el viaducto, con su techito, su banca y dos faroles, una grada y la casita de los boletos entre el cafetal. Va en la misma pieza
  del viaducto, así que no suma llamadas de dibujo.
- **El tren** (`tren.js: ALTO, viene`) frena, espera trece minutos y arranca. Cada vagón tiene ahora su puerta, y la del andén se abre de verdad: se ve el interior y se sale por el hueco. Mientras espera no suena y su humo es un hilito.
- **La gente del andén** (`forasteros.js: estacion`) son dos osos pequeños que se arman la primera vez que hacen falta. En la plaza salen de su tamaño, como los demás invitados.
- **Los sombreros** van de la patita a la cabeza en arco, con media vuelta, y se posan sin salto. El enorme se le va hasta la nariz y él lo sube con las dos patas.
- **El movimiento**: `node valle3d/movimiento.mjs --fino anden=llega anden=sale bienvenida sombreros despedida`. `anden` mide también el vagón.
- **Un arreglo de paso**: en la clase y en la bienvenida, el globero se corre a la derecha para que la visita no le tape la cara.
