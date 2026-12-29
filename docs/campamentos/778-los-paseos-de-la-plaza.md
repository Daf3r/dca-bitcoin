# 778 · Los paseos de la plaza

A las 6:20 pasa algo propio de cada lugar. En el valle se saluda junto a la fruta, en el reino hay dos recados del castillo y en el remendado se sale de clase. A las 6:30 la calle cambia con el día de la semana. Los lunes se encuentra a la panadera, los miércoles se ve afinar al músico y los domingos se acaba de leer un libro.

Para verlo en el viaje, ir al 18 de enero de 2027, a la plaza. Los tres ratos de diez minutos y el teatro de cinco caben antes de las siete. Se puede volver de una fecha a otra, elegir la hora o regresar al día de hoy con los mandos que ya había.

## Cuándo se puede ocupar la plaza

`app/static/programa-plaza.js` contiene las fechas del primer bienio. Cada carácter de una fila corresponde a un día. Un guion lo deja libre y los bits 1, 2 y 4 permiten repetir por la tarde a las 16:30, las 17:30 y las 20:30. El cero conserva solo la mañana. La tabla reserva 237 mañanas en 2027 y 236 en 2028. Fuera del bienio se consultan las fiestas del día y se guardan además el comienzo de enero y el fin de diciembre.

En todos los casos manda el turno efectivo de cada mundo. Al ir a la cocina de Puppy en el remendado se sigue viendo la cena. El reloj, los carteles, la agenda del viaje y el día que se fotografía leen el mismo programa. El calendario nuevo no ocupa la portada con botones.

## Cómo se encuentran

El primer paseo disponible pide `plaza-viva`. El resto de la villa sigue funcionando mientras llega. Se conserva el foco de la agenda cuando se añade el reparto y se puede volver a pedir la parte que falló.

`caminatas.js` guarda las marcas de suelo. `paseos-de-plaza.js` encadena los tramos, las esperas y los saludos. Para empezar se espera al último intérprete. La mano se elige una vez antes de cruzarse, incluso si durante la vuelta el otro cambia de lado. Al globero se le da más margen al cruzarse con un pequeño.

## Comprobación

- `node tests/plaza_viva.mjs` compara días, horarios, carteles y cesiones de turno de ambos años en los tres mundos. Recorre cada paseo en décimas de segundo con el portal puesto y quitado, incluidos el último paso y el primero de la vuelta siguiente.
- `node tests/viaje_plaza.mjs` abre el viaje, cambia la hora y la fecha y vuelve a hoy. Prueba también la descarga tardía, el reintento y la vista con movimiento reducido.
- `node valle3d/movimiento.mjs --fino --llega calleLunes calleMartes calleMiercoles calleJueves calleViernes calleSabado calleDomingo` comprueba los cuerpos al pasar de un rato a otro.
