# 781 · El apoyo de los pies

La punta de la bota de la osezna bajaba 7,6 cm de la losa en un paso ordinario de la prueba. El movimiento todavía giraba el pie alrededor de una suela más corta. También bajaban los tobillos junto con el cuerpo al tomar impulso.

`osos.js` cuenta al esqueleto si lleva bota, si va descalzo o si tiene sus propias patas. `peso.js` calcula el apoyo de la suela a partir de su talón y su punta. Para una pata desnuda calcula la altura de la palma y de los dedos al girar. Quita el giro lateral de la pierna al colocar el pie. Al doblar las rodillas baja el cuerpo y al despegar se levantan las dos patas.

Cuando se incorpora a un paseo, el vecino que corre conserva el paso que traía y va cambiando de zancada mientras dobla. Quien estaba quieto termina de girarse antes de salir. Quien se apoya en el bastón lo despega de forma progresiva.

## Comprobación

`node tests/apoyo_pies.mjs` mira los vértices de los dos pies en 3.630 posturas de la osezna, el osezno, el cartero, el guía y el de la camisita. Prueba el paso, la carrera, el giro, el impulso, el salto y el compás sobre un plano. Exige tanto despegar al saltar como mantener el apoyo al prepararse. Las laderas y los movimientos especiales tienen que comprobarse también en su escena.

`node tests/como_se_mueven.mjs` mide además cuánto resbala el pie apoyado, la anticipación de la mirada, la inercia de las orejas y los cambios de escena. `node tests/caminan_igual.mjs` compara los caminos con los ya conocidos.
