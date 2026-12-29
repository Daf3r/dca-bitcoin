# 780 · De dos en dos

A las 6:40 de una mañana de paseo, dos vecinos ocupan el centro de la plaza. El día elige uno de cuatro encuentros. En el viaje se puede adelantar al día siguiente para ver a otra pareja.

- **Dame esos cinco.** La osezna y el osezno se dan dos palmadas y saltan.
- **Una flor para la maestra.** El osezno acerca una margarita. Ambos sujetan el tallo durante la entrega.
- **¡Va de vuelta!** El cartero y el osezno se pasan una pelota que da un bote por trayecto.
- **Un abrazo al volver.** La abuela abre los brazos y la osezna se acerca, se queda un rato y regresa a su sitio.

## Cómo se unen las patas

`de-dos.js` pone a los dos vecinos y a quienes miran. Una vez calculados los pasos, la respiración y los giros, convierte las coordenadas del encuentro al espacio del brazo de cada oso. Así puede acompañar la flor a dos manos a la vez aunque el pequeño haya crecido. Hay una sola flor y una sola pelota, ambas de `flor-y-pelota.js`. En el cambio de escena se sueltan los objetos antes de echar a andar.

`node tests/plaza_viva.mjs` mide la distancia entre las manos en cada palmada, las dos entregas de la flor, el contacto de la pelota con las losas y la separación de la abuela y la osezna al llegar y al despedirse. Lo repite con dos edades y en los tres mapas. Para seguir cada cuadro, `node valle3d/movimiento.mjs --fino dosCinco dosFlor dosBalon dosAbrazo`.
