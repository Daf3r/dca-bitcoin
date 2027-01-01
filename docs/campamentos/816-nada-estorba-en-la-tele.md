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
- **El gato** queda fuera de la regla de la cara, porque se le sigue desde atrás, pero se ve en todos los cuadros. Si al final alguien se le va a poner delante, la toma acaba ahí.
- **El cartero espera con su carta** si la cámara va con él. Antes se iba de espaldas por el prado.

### A los que juegan se les busca el camino entero
`los-juegos.js: estara(q, s)` dice dónde va a estar cada uno de los cinco y hacia dónde va a mirar, también cuando corren: a cada juego se le pregunta por dónde van. Antes, de los tres hermanos solo se sabía dónde se paraban, y la cámara se quedaba detrás de ellos en cada media vuelta.

Con eso, `por-donde.js` mira los doce segundos que vienen desde treinta y dos lados y escoge el camino en que menos rato se les pierde la cara: la cámara empieza a girar antes que ellos.
- Si da igual, no se mueve. Y por un segundo de cara no le da media vuelta a la plaza.
- **Desde el segundo segundo seguido sin cara, cada uno cuenta más del doble**: es la racha lo que cansa, no el total.
- **También con el juego por empezar.** Aunque estén parados, si en menos de dieciocho segundos van a salir corriendo, ya se busca el camino (`actos.js: yaSale`). Antes se les daba por quietos y la cámara se quedaba sin camino todo el rato: en el reino, a las diez, pasaba por detrás de un palo seco y de un farol y daba casi una vuelta entera.
- Cuenta también lo que se le ponga delante a él o a los que juegan con él, y lo que llene el primer plano. Y el final se escoge desde más lejos, que es donde acaba.
- Se prueba con la cámara puesta, que es blanda: de un quite de dos segundos solo haría la mitad.
- Si a otro de los que juegan se le va a ver mucho mejor, se va con ese.
- **Si el otro está lejos, se pasa por encima de la gente**, y no por en medio.
- **Caben los cinco.** La mirada va al medio del grupo y se abre lo necesario; antes seguía a uno, y al de la orilla lo partía el borde.

| Cuánto se le ve la cara, a ocho horas distintas (entre paréntesis, la peor) | Antes | Ahora |
|---|---|---|
| Valle | 84 % (58 %) | 94 % (79 %) |
| Reino | 87 % (59 %) | 98 % (93 %) |
| Remendado | 84 % (74 %) | 95 % (80 %) |

### La canción de la plaza
- **En la fuente no se para nadie.** Quien venía a oír escogía su sitio mirando solo a la gente y a las casas: la fuente es baja, y el globero acabó de pie dentro. Ahora el sitio se revisa con lo mismo que al caminar (`camina.js: metido`).
- **Ni detrás de otro**, visto desde donde se le ve la cara al que toca. Si no hay un sitio así, no viene.
- **La fuente también tapa** (`tapado.js`): la pila y, encima, los chorros. A quien estaba detrás solo se le veía la cabeza.
- **De una mirada a la siguiente se pide ver a los que salen en las dos** (`tomas.js`). Se pedía a todos desde antes de abrirse, la cámara se iba de lado para lograrlo y la canción acababa mirando nucas.
- Si el primero que llega queda lejos, con la fuente en medio, se mira de cerca al que el músico tiene al lado, y a los dos juntos.
- **El farolero hace su ronda entera o no empieza.** Pasaba por delante del músico y le tapaba la cara más de un segundo, según cuánto tardara en abrir la tele. Con él de ronda la canción espera a la siguiente (`tomas-guion.js`), y con la canción empezada espera él (`luces.js: mueve`, `aguarda`).
- **La gente también tapa.** Al escoger desde dónde se mira se cuenta a quién le quedaría alguien delante de la cara (`actos.js: tapan`), en cada mirada y de una a la siguiente. Si la siguiente se ve mal, la cámara pasa a la otra (`salta`).

## 4. El cartero con su carta y el letrero
Es el único paseo en que el letrero se queda plantado: la carta se cuelga ahí. Por eso cuenta como una pared más (`letrero-tele.js: dePie`, `tapado.js: tabla`).
- La cámara baja con él por el lado por donde camina. Nunca pasa detrás de la tabla, porque tendría que cruzarla para verla de frente.
- Nueve segundos antes de que llegue empieza a abrirse. Cuando cuelga la carta se ven los dos enteros y se lee la compra.
- Si pasa detrás de alguien parado, la cámara sube antes y se le ve por encima.
- **Y si alguien va a cruzar corriendo entre los dos, también** (`acompana.js: porEncima`). De los cinco se sabe por dónde van a correr. La cámara empieza a subir tres segundos antes, lo mira por encima y vuelve a bajar. Al escoger de qué lado va, un cruce que se puede mirar por encima casi no cuenta, y uno pegado a él cuenta más que antes. En los quince peores momentos del juego, el mayor le tapaba la cara a su hermano hasta 1.15 s seguidos. Ahora, 0.3 s.
- **La prueba lo mide siempre en el peor momento.** El juego cuenta los segundos desde que se abrió la app. Una máquina rápida y una lenta empezaban la toma en momentos distintos: por eso pasaba en el PR y fallaba en `main`. `tomas_tele` espera ahora al segundo 75 del juego.
- Si al cartero le falta poco para llegar, el rato es de otro vecino.

## 5. El atardecer de las seis
A las 18:01 el sol baja y se encienden los faroles en un cuarto de minuto; después la tarde vuelve despacio. Con el valle en 3D se mueve **solo la luz** (`montar.js: ocaso`, `tele-3d.js: atardece`). Antes corría la hora entera, y la plaza cambiaba de escena a la mitad de lo que se estaba viendo. Empieza solo en la portada, y una compra lo corta.

## 6. Cuando llega el recuerdo, y cuando sube el saldo
En el reino, abajo, una torre tapaba a «Tú» y al más chico mientras llegaban. Y en los tres mapas, al irse la cámara con la luz, alguno quedaba detrás de algo o se salía por una orilla justo cuando el número iba subiendo.

- **Los que vienen caminando también cuentan.** Al escoger dónde se para cada uno se mira también por dónde pasa hasta llegar (`recuerdo-sitios.js: acomoda`). Si aun así saldría de detrás de una torre, viene de más cerca: 9 metros, o 7, 5.4 o 4 (`MENOS`).
- **La vuelta que da la cámara** a su alrededor se escoge entre once (`daVuelta`), y si alguien queda pegado a una orilla se voltea o se abre un poco (`conAire`).
- **Al salir la luz, la cámara busca por dónde irse** sin perder a los seis (`seAleja`): por un lado, por arriba, más de lejos o volteando algo más hacia ellos. Cuenta lo que se ve de cada uno, que quepan en el cuadro y que la luz también se vea. Prueba 168 caminos y afina el mejor.
- **Nada de esto para la pantalla.** Se busca de a poco, en la quinta parte de cada cuadro: lo primero, mientras se miran las estrellas; lo segundo, mientras baja la cámara.

## Lo que muerde
- Lo que se hace de a poquitos (`tapado.js: aRatos`) va en el cuadro del valle, con `v.alCuadro`. Con su propio `requestAnimationFrame` se pintaba dos veces.
- `roces.mjs` no cuenta al medir las piezas que se movieron durante la toma: dónde quedaron no dice por dónde pasaron.

Pruebas: `node tests/por_donde.mjs` (el camino de la cámara, sin navegador), `node tests/cielo_tele.mjs` (once ventanas), `node tests/tomas_tele.mjs` (también el cartero con su carta, y que lo que se dice que harán los hermanos en dos segundos es lo que hacen) y `node tests/tele_en_vivo.mjs` (el atardecer), las tres últimas con `MUNDO=reino` y `MUNDO=remiendo`.
