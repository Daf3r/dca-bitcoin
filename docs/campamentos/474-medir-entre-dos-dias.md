# 474 · Medir entre dos días

Idea 76 de [la próxima versión](../proxima-version.md). En el gráfico de precio de «Gráficos», dos marcas dicen qué pasó entre un día y otro: cuánto cambió
BTC, en dólares y en porcentaje, cuántas compras hubo y cuántos sats se juntaron. Está en `app/static/tramo.js`, que se pide al tocar el botón, y en
`lib.js` (`medirTramo` y `textoMedida`).

## Cómo se usa

- **Se entra y se sale por el mismo sitio**: «Medir un tramo», junto a «Ampliar», pasa a «Dejar de medir». En el teléfono dicen «Medir» y «Listo», que es lo que
  cabe. Son un `.enlace`, como «Ampliar». Esc también sale.
- **Ratón y dedo**: vale agarrar cualquier parte del dibujo y se mueve la marca más cercana. Si una pasa por encima de la otra, el tramo va siempre de la más
  antigua a la más reciente.
- **Con el dedo, de arriba abajo se desliza la página** y las marcas no se mueven (`touch-action: pan-y`). Un toque suelto trae la marca más cercana.
- **Teclado**: las dos marcas se alcanzan con Tab, después del gráfico, y se mueven día a día con las flechas (Inicio, Fin y las de página también valen). Ninguna
  pasa de la otra. Al soltar el ratón, las flechas afinan esa misma marca.
- Al empezar, las marcas salen a un cuarto y a tres cuartos del dibujo. Al cambiar de rango cada una se queda en su día; si no cabe, en el borde.

## Lo que cuenta

- **Los dos días entran enteros**: una compra del primero o del último cuenta. Las ventas, los gastos, los traslados y lo anulado, no.
- **El precio es el de cada extremo.** Las marcas solo caen en días con cierre. La cuenta no toma nunca el del día de al lado: sin cierre, dice «Sin cierre».
- Con las dos marcas en el mismo día se lee el precio de ese día. En el último punto se lee «hoy» y se usa la cotización viva.
- Con más de 150 compras el dibujo pone un punto por mes, pero la medida cuenta las compras de verdad, día por día.

## Cómo está hecho

- **La lectura ocupa el sitio de las tres cifras de siempre**, encima del dibujo: ahí no la tapa la mano. En pantalla ancha no se mueve nada al empezar; donde las
  fechas van en su propio renglón, el dibujo baja unos 22 px. Al arrastrar no se mueve nada: las columnas no dependen de los números.
- **Lo de fuera del tramo se apaga con un velo** y lo de dentro conserva sus colores. Un tinte encima se habría confundido con las bandas de caída fuerte.
- **Las marcas van fuera de `#lienzo`**, que es `role="img"`. Cada una es un `<input type="range">` invisible con su fecha encima; el foco se ve en la fecha.
- Las fechas van en el renglón del eje. La del eje que queda debajo de una marca se quita mientras tanto, y si las dos marcas se juntan sus fechas se apartan.
- Solo se mueven con `transform`. El gráfico no se vuelve a dibujar al medir.
- `grafico.js: cuadroDe` da la escala del dibujo a quien quiera poner algo encima, y `soltarLectura` quita la tarjeta del punto.
- Mientras se mide no sale la tarjeta de cada día ni se fija una compra al tocarla. Al salir, todo sigue como antes.

## Botones de la fila en el teléfono

El rango se apretó un poco (cada botón sigue con sus 48 px) para que «Ampliar» y «Medir» quepan a su lado desde 360 px. A 320 px «Medir» sube al
renglón de «En línea», porque entre el rango y el dibujo no va nada ([71](71-pulido-de-las-pestanas.md)); ahí el tabulador pasa por él después de «Ampliar»,
aunque se vea más arriba. Con letra grande por debajo de 390 px, y con letra muy grande por debajo de 440 px, los dos comparten el renglón que ya tenía «Ampliar».

## Lo que se queda fuera

- En pantalla completa («Ampliar») no se mide: ahí los dos dedos acercan el gráfico.
- En el teléfono, con «Todo» y varios años, cada píxel son varios días. Para un día exacto, un rango más corto.

## Pruebas

- `test_lib`, «474»: el tramo vacío, sin compras, de un solo día, con las marcas cruzadas, con anuladas y ventas, con huecos, de noche y entre dos años.
- `medir_tramo.mjs`: ratón y teclado a 1920 px, dedo a 390 px y quien solo mira a 320 px con letra muy grande y alto contraste. Las cifras se cuentan aparte, desde las
  compras y los precios. Comprueba también que deslizar la página no mueve las marcas y que al salir vuelve la lectura de siempre.
  En once tamaños, que el rango, «Ampliar» y «Medir» no se pisan y que no se meten entre el rango y el dibujo.
- `test_ui`, «64·313»: el tabulador va del rango a «Ampliar», a «Medir» y al gráfico.
- **Sin probar aquí**: el iPhone de verdad (el deslizamiento vertical sobre el dibujo y el gesto de VoiceOver para subir y bajar una marca).
