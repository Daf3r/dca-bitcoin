# 816 · Nada estorba en la tele

Tres reglas del dueño, para todos los mapas y todos los tamaños.

## 1. Mientras la cámara pasea no va nada encima
**Decidido por el dueño; no se vuelve a preguntar.** Ni saldo, ni hora, ni precio, ni placa. El saldo se desvanece al arrancar y vuelve en el último segundo, ya sobre cielo limpio. Al llegar, el letrero está puesto y al día.

- Una compra nueva y una meta siguen enseñando su cifra.
- En «El saldo vuelve atrás» el saldo se queda: es lo que se cuenta.
- Para quien usa un lector de pantalla, el saldo sigue ahí todo el tiempo.

## 2. Ningún texto sobre un castillo, una isla, un monte o un oso
- Acostada y desde 740 px de ancho, la hora, el precio y el renglón van en el letrero del prado. En una ventana de menos de 1000 px el letrero crece hasta 1.35 veces, hacia la cámara, para que se lea.
- Donde el letrero no cabe, van en el cielo el saldo, la hora y el precio. El tercer renglón, solo si detrás hay cielo limpio.
- `montar.js: tele.cielo(caja)` lo comprueba con rayos: ¿detrás de esa caja solo hay cielo? Se pregunta una vez por ventana.

**El letrero no les tapa las patas a los hermanos.** Tiene dos claros en el prado: el de siempre y el de la laguna. Si van a jugar justo detrás, se va al otro.

- Solo se muda cuando la cámara anda fuera o antes de brotar. A la vista, nunca.
- Una vez mudado se queda veinte minutos, salvo que tape bastante a alguien.
- Mientras la cámara pasea, se hunde: pasaría pegada a él.
- Cuando la montaña crece, el valle nuevo lo pone en el mismo claro que el viejo. En el fundido se ven los dos a la vez, y serían dos letreros.

![Los tres mapas en una ventana de 1697 × 781 y otra de 1697 × 905](../pulido-visual/tele-en-vivo/entrega-5/letrero-1697.webp)

## 3. La cámara no se mete en nada y mira a la cara
- **Un metro de aire**, como poco, con todo: osos, casas, árboles, postes y también las matas y los cristales del suelo. Lo bajo lo pasa por encima y empieza a subir antes (`tapado.js: encimaDe`).
- **El vuelo de ida y el de vuelta** también cuentan: pasan por encima de la gente donde va a estar, no donde está (`actos.js: elArco`, `alVolar`). Y si alguien cambia de rumbo mientras tanto, la cámara cuenta con su propia velocidad y sube antes de llegar (`aparta.js: frena`).
- **La cara se ve al menos dos de cada tres segundos**, y nunca pasan más de cuatro seguidos de espaldas, tapado o fuera del cuadro. Si de ningún lado se le va a ver, la cámara se va con otro antes de que pase.
- **Quien no hace nada en nueve segundos** se cambia por otro que sí.
- **El gato** queda fuera de la regla de la cara, porque se le sigue desde atrás, pero se ve en todos los cuadros.
- **El cartero espera con su carta** si la cámara va con él. Antes se iba de espaldas por el prado.

`los-juegos.js: estara(q, s)` dice dónde va a estar cada hermano dentro de unos segundos y hacia dónde va a mirar. De ahí sale todo lo anterior.

## 4. El cartero con su carta y el letrero
Es el único paseo en que el letrero se queda plantado: la carta se cuelga ahí. Por eso cuenta como una pared más (`letrero-tele.js: dePie`, `tapado.js: tabla`).
- La cámara baja con él por el lado por donde camina. Nunca pasa detrás de la tabla, porque tendría que cruzarla para verla de frente.
- Nueve segundos antes de que llegue empieza a abrirse. Cuando cuelga la carta se ven los dos enteros y se lee la compra.
- Si pasa detrás de alguien parado, la cámara sube antes y se le ve por encima.
- Si al cartero le falta poco para llegar, el rato es de otro vecino.

## 5. El atardecer de las seis
A las 18:01 el sol baja y se encienden los faroles en un cuarto de minuto; después la tarde vuelve despacio. Con el valle en 3D se mueve **solo la luz** (`montar.js: ocaso`, `tele-3d.js: atardece`). Antes corría la hora entera, y la plaza cambiaba de escena a la mitad de lo que se estaba viendo. Empieza solo en la portada, y una compra lo corta.

## Lo que muerde
- Lo que se hace de a poquitos (`tapado.js: aRatos`) va en el cuadro del valle, con `v.alCuadro`. Con su propio `requestAnimationFrame` se pintaba dos veces.
- `roces.mjs` no cuenta al medir las piezas que se movieron durante la toma: dónde quedaron no dice por dónde pasaron.

Pruebas: `node tests/cielo_tele.mjs` (once ventanas), `node tests/tomas_tele.mjs` (también el cartero con su carta) y `node tests/tele_en_vivo.mjs` (el atardecer), las tres con `MUNDO=reino` y `MUNDO=remiendo`.
