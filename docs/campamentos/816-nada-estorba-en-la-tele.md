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
- **El vuelo de ida y el de vuelta** también cuentan: pasan por encima de la gente donde va a estar, no donde está (`actos.js: elArco`, `alVolar`).
- **La cara se ve al menos dos de cada tres segundos**, y nunca pasan más de cuatro seguidos de espaldas, tapado o fuera del cuadro. Si de ningún lado se le va a ver, la cámara se va con otro antes de que pase.
- **Quien no hace nada en nueve segundos** se cambia por otro que sí.
- **El gato** queda fuera de la regla de la cara, porque se le sigue desde atrás, pero se ve en todos los cuadros.
- **El cartero espera con su carta** si la cámara va con él. Antes se iba de espaldas por el prado.

`los-juegos.js: estara(q, s)` dice dónde va a estar cada hermano dentro de unos segundos y hacia dónde va a mirar. De ahí sale todo lo anterior.

## Lo que muerde
- Lo que se hace de a poquitos (`tapado.js: aRatos`) va en el cuadro del valle, con `v.alCuadro`. Con su propio `requestAnimationFrame` se pintaba dos veces.
- `roces.mjs` no cuenta al medir las piezas que se movieron durante la toma: dónde quedaron no dice por dónde pasaron.

Pruebas: `node tests/cielo_tele.mjs` (once ventanas) y `node tests/tomas_tele.mjs`, las dos con `MUNDO=reino` y `MUNDO=remiendo`.
