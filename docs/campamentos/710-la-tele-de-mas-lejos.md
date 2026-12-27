# 710 · La tele, de más lejos

El 26 dic 2026, al ver en su monitor lo del [680](680-la-tele-despejada.md), el dueño dijo que el modo TV se sentía con un acercamiento y que había que arreglar el encuadre. Tenía razón en las dos cosas, y además había un fallo.

![Antes y después, en los tres mapas](../pulido-visual/710/portadas.webp)

## El letrero que flotaba
**De la tarde a la madrugada, durante el paseo, detrás del saldo salía un letrero de madera entero, en el cielo.** La foto del letrero que se usa sin 3D [686](686-el-letrero-sin-3d.md) y la placa del saldo son el mismo elemento (`.saldo::before`). La regla de noche de la foto pesaba más que la placa y no miraba si el valle en 3D estaba puesto. De día no pasaba. Ahora esa regla vale solo sin 3D.

## La portada
- La cámara de la tele mira más abajo que la de la app para enseñar su letrero, y eso le quitó cielo a la cumbre. En 1920 × 1080 a la bandera del mundo remendado no le quedaba nada; en una ventana más baja (1909 × 937), a ninguno de los tres mapas le quedaba un 6 %.
- **Cada mapa dice cuánto abarca su portada en la tele** (`mundo.js: TELE.alto`), en las medidas del dibujo: 1048 el valle y el reino, 1116 el remendado, que es más alto. Es un mínimo, así que vale para cualquier pantalla ancha: encima de lo más alto queda un 11 % de cielo o más.
- Entran también las casas de la izquierda y los árboles de la derecha, que antes se cortaban.
- El letrero se ve un 8 % más pequeño (un 14 % en el remendado). En una tele de 1080 su letra mide unos 40 puntos; la de la foto mide 30 y se lee bien, así que no se agrandó. Sigue dentro de lo que ninguna tele recorta.
- La portada de la app, el Modo ambiental, la película y las fotos no cambian.

## El paseo
![La plaza en el paseo, antes y después](../pulido-visual/710/plaza.webp)

- **Los lugares se miran un 18 % más abiertos, solo en la tele** (`tele.js: PASEO`): allí el saldo ocupa la esquina de arriba y el cartel la de abajo, y en el Modo ambiental no. Los que lo pedían llevan lo suyo: la escuela, la cumbre de cada mapa, el día que se miden los oseznos, el cine y la noche de las Gemínidas.
- **El cartel va abajo a la izquierda**, a filo con el saldo y del mismo ancho. Estaba debajo del saldo, a media pantalla: a la gente de la izquierda de la plaza le tapaba la cara. En la orilla se queda arriba, porque abajo a la izquierda va «Tú»; y del 25 de diciembre al 6 de enero, en la plaza va arriba a la derecha, porque por ahí vienen los Reyes [711](711-cinco-arreglos.md).
- Muchas teles dicen medir 960 × 540. Ahí la letra del cartel es más pequeña; con la de siempre, el cartel subía hasta las caras.
- De pie todo sigue igual: el cartel va debajo del saldo, y sobra cielo.
- La escuela también tiene su cartel. La cámara ya iba, pero no decía a dónde.

## Entrar y salir
La cámara saltaba de un encuadre al otro en un cuadro. Ahora va en segundo y medio, al entrar y al salir. Al abrir directamente en la tele, sale de la foto de la espera, que es la de la portada. Si la montaña crece [687](687-la-montana-crece.md) no se mueve: ahí hay una foto encima y las dos tienen que coincidir.

## Las pruebas
- `tests/vuelo_tele.mjs`: en los tres mapas y en cinco formas de pantalla, una fila de rayos al 6 % del borde de arriba tiene que irse al cielo, «Tú» en la cumbre no llega ahí, y la iglesia cabe. Con el encuadre de antes falla en los tres.
- La misma prueba decía medir la columna del saldo en cinco formas de pantalla y las medía todas a 1920 × 1080, porque cambiaba el tamaño sin avisarle al valle. Ya lo cambia de verdad, y pasa.
- `tests/tele_3d.mjs`: con 3D, la placa no lleva dibujo de día, al atardecer ni de noche; sin 3D, el letrero de noche sigue saliendo; el cartel va abajo; y al salir la cumbre no brinca.
