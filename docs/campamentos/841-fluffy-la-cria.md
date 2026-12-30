# 841 · Fluffy, la cría de la montaña

Lote 31, grupo «que esté viva». Láminas 7, 8, 9, 13 y 14 en `docs/pulido-visual/mapa-tortuga/mas-pro/`. **La aprobó el dueño el 29 de diciembre de 2026.**

## Quién es
Una tortuga recién nacida, de doce metros, con la familia de su mamá en los ojos, las escamas y el carey. Sus archivos: `cria-forma.js` (el cuerpo), `cria-piel.js` (cómo se pinta y cómo se dobla), `cria-agua.js` (el ruedo que hace en el mar), `cria-dia.js` (dónde está a cada segundo), `cria.js` (lo junta) y `cria-llega.js` (cuándo baja y qué pasa al tocarla). Llega en un archivo aparte de 16 KB, con el valle ya pintado.

## Los nombres
Los escogió el dueño y están **en un solo lugar**, `nombres.js: TORTUGAS`, por papel: la mamá, la cría, la del horizonte y las cuatro que anidan. No se agregan más.

## Su día (`cria-dia.js: haceLaCria`)
Es una función del segundo del día: a la misma hora, todos los aparatos la ven igual.

| Hora | Dónde está |
|---|---|
| 5:05 a 6:05 | Despierta y nada a la derecha de su mamá |
| Desde las 6:05, cada dos horas | Una hora a la derecha y una a la izquierda, junto a la isla del faro. Se cruza por detrás de su mamá, en cinco minutos |
| 17:25 a 18:35 | Va a la playa del frente a esperar a las tortuguitas y saluda a los cinco |
| 20:25 a 5:00 | Duerme al lado de su mamá |

Cada cinco minutos se para frente al pueblo. Una vez **saluda** con las dos aletas; a la siguiente **se hunde de cabeza**, nada por debajo como una sombra, suelta burbujas y sale a unos cuarenta metros, con su anillo de espuma.

## Los retoques del 30 de diciembre (843)
- **Párpados** (`parpados.js`, con `liso: true`, que solo lleva ella): sin escamas, con un pliegue suave y la pestaña más gruesa. Al cerrarse, el globo se mete y el párpado queda llano. Los ojos de su mamá no cambiaron.
- **Bajo el agua**: las aletas pasan poco a poco de su color al del mar, sin el turquesa encendido de antes.
- **El pecho** lleva las placas del peto hasta el cuello, y una franja mojada abajo cuando se alza.
- **El velero del horizonte** va sesenta metros más lejos (`tortuga/laguna.js`): pasaba por donde ella nada. Se ve del mismo tamaño.
- **Los delfines** dejan de saltar cuando ella se para a la derecha. (Los de hoy y su plan del día, en el [844](844-nada-liso-en-la-tortuga.md).)

## Para quien siga
- **Un lugar nuevo** se arma con `sitio(…)`: dónde se para, su vuelta y por dónde bucea. Mira primero que desde la portada no la tapen el humo del tren ni un techo.
- **La cabeza se hunde a la mitad del globo del ojo** (`parpados.js: hunde`): si no, al cerrarse asoma piel azul dentro del iris.
- **`tests/la_cria.mjs`** recorre las 24 horas cada cuarto de segundo: que no brinque ni gire de golpe, y que no roce la isla, las aletas de su mamá, los delfines ni el velero.

## Qué se midió
Va a 2.8 m/s cuando más y gira 0.40 radianes por segundo. A la izquierda pasa a 42 m de la isla del faro; el velero, a 16 m. En la portada a 1920 × 1080 mide unos 88 píxeles a la derecha y 72 a la izquierda, donde se ve entera cuando se alza. Portada: 219 dibujos y 2.94 M de triángulos.
