# 711 · Cinco arreglos sueltos, y los Reyes en la tele

Cinco fallos que otras sesiones habían encontrado y dejado apuntados, y uno que salió al revisar la tele. Ninguno tiene que ver con los demás.

![Las Gemínidas y el velero, antes y después](../pulido-visual/711/velero-y-geminidas.webp)

## La pesca con el movimiento reducido
Con esa preferencia puesta, el valle solo pinta los cuadros que se le piden, y la pesca [606](606-pesca-en-la-laguna.md) no pedía ninguno: el hilo se quedaba en el aire y el botón, en «Ahí va…». **Mientras hay partida se siguen pidiendo cuadros** (`montar.js`), y al dejarla se deja de pedir. El reloj del valle sigue parado: se mueven el pescador, su hilo y lo que pica, y nada más.

## El velero de la maqueta
Daba la misma vuelta en los tres mapas, y la montaña no llega igual de lejos en cada uno: **en el reino pasaba el 39 % del tiempo dentro del cerro y en el remendado, el 10 %**. Ahora cada mapa tiene la suya (`mundo.js: VUELTA_VELERO`). La del valle no cambia; las otras dos van más atrás, donde el agua es ancha. En todas navega igual de rápido.

La cuenta de por dónde va está en `maqueta-corte.js: velero`, y la comprueba `tests/velero_en_el_agua.mjs`: el casco entero, de proa a popa, con más de un metro de agua debajo y dentro de la mesa.

## Las Gemínidas al girar el teléfono
De pie y acostado, los tres osos se echan en sitios distintos del prado (`visitas.js: CIELO`). Al girar, la cámara preguntaba dónde estaba la manta antes de que la manta se cambiara de sitio, y se quedaba mirando el de antes, a 42 metros. Ahora pregunta dónde va a estar con esa forma de pantalla. Lo mira `tests/geminidas_al_girar.mjs`, en los tres mapas y girando en los dos sentidos.

## La foto del día
Confirmado antes de tocarlo: al pasar la hoja, la fecha cambia enseguida y la foto se toma en el cuadro siguiente. Si se guardaba en ese instante, **el archivo llevaba la fecha nueva y la foto del día anterior**. Pasa sobre todo al parar «Pasar las hojas» con el botón de guardar. Ahora, si hay una foto por tomar, se toma ahí mismo y es la que se guarda.

## Una prueba que fallaba sola
En `test_ui`, el bloque de las cartas daba 800 ms para que se borrara el texto de una carta sellada. Se borra cuando la ventana termina de irse, y con la máquina ocupada eso tarda más. Ahora espera a que ocurra, hasta ocho segundos; si no ocurre, falla igual que antes.

## Los Reyes en el paseo de la tele
Los vio la revisión de la [710](710-la-tele-de-mas-lejos.md). Del 25 de diciembre al 6 de enero los tres Reyes se acercan al portal por el frente de la plaza, un trecho cada día, y pasan justo por donde aquel campamento puso el cartel: a la derecha del maguey asomaba media corona. No era cosa de un día, sino de una semana entera, y de los tres mapas.

![Los Reyes, antes y después](../pulido-visual/711/reyes.webp)

- **El cartel va arriba a la derecha** esos trece días, a la altura de la placa del saldo (`.rv-cartel[data-reyes]`). El resto del año sigue abajo a la izquierda.
- **Los magueyes del frente no se plantan** en la tele mientras vengan los Reyes. Se encogen y vuelven a crecer en menos de un segundo, como el que ya se quitaba detrás del cartero (`vegetacion.js: sinMagueyes`).
- **Cada uno sale entero o no sale** (`tele.js: cabida`): la mirada se corre un poco a un lado o se abre, y se queda con lo que menos se nota. Pasa el 25, el 26, el 27 o el 28, según la forma de la pantalla; los demás días no se mueve.

`tests/reyes_en_la_tele.mjs` recorre los trece días con cinco formas de pantalla en los tres mapas, y en la app mira que ni la placa ni el cartel los tapen. El Modo ambiental no cambia.
