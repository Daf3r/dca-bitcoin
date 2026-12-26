# 682 · Al llegar a una meta

Si con la compra se llega a una meta, el [vuelo](681-el-vuelo-de-la-compra.md) no vuelve enseguida. La cámara deja a «Tú», se aleja hasta ver la montaña entera, alza la mirada y en el cielo sale lo grande: «Se llegó a», **500k**, «Ya son 532,702 sats». Seis segundos después baja, y el letrero ya dice la compra.

![Del saludo de «Tú» a la meta en el cielo, y de vuelta](../pulido-visual/680/meta.webp)

- **Primero la compra y después la meta.** La fiesta del hito (la campana, la rueda, los cohetes; [59](59-la-fiesta-del-hito.md)) espera a que la cámara deje a «Tú» y empieza con la mirada alzada. No cambia ni se acorta: dura sus 12 segundos (24 en un campamento).
- Vale para cualquier etapa que se cruce, también las intermedias, que no llevan fiesta para toda la familia. Si se cruzan varias, la destacada.
- Una compra que llega a una meta vuela siempre, aunque la anterior haya sido hace menos de diez minutos.
- **Si la tele se abre más tarde ese día**, no hay vuelo a «Tú»: la fiesta empieza y la cámara alza la mirada. Con lo de la red (el halving, el bloque un millón) hace lo mismo.
- Sin 3D, con «Esenciales» o con «Ninguno», la meta tiene su turno: «Se llegó a 500k» 20 segundos, y después la compra 40.
- Si la meta es un campamento (1M, 10M, 1 BTC), después de la fiesta [la montaña crece](687-la-montana-crece.md).
- La tele ya no lleva tarjetas: la de la meta y la de la compra eran la misma y se fueron con las demás.

## Dónde está
`app/static/tele-3d.js: alCielo` (los tiempos), `montar.js`, la vista `meta` (la portada, mirando 21 m más arriba), `tv-letrero.js: cuentaMeta` y `celebracion.js: revisarFiesta`, que espera al vuelo. `tests/vuelo_tele.mjs` comprueba en los tres mapas que detrás de la cifra solo hay cielo y que se ven la cumbre y «Tú»; `tests/tele_despejada.mjs`, los turnos sin 3D.
