# 640 · Qué se mueve y cómo

**Pedido del dueño (24 dic 2026):** «tenemos que tener mejores animaciones en todo y mejor flujo para todo como tal». Antes de cambiar nada se midió todo lo que ya hay: cómo se mueven los osos y qué pasa en la pantalla al tocar, cuadro por cuadro. Este documento es esa medida y la lista de lo peor; los que siguen (641 en adelante) lo arreglan.

## Con qué se mide
| Herramienta | Qué dice |
|---|---|
| `node valle3d/movimiento.mjs --fino` | Si algo salta, se encima o se estira. Ya existía [546] |
| `node valle3d/peso.mjs` | Si se siente con peso: cuánto resbala el pie que apoya (`patina`), si la cabeza voltea antes que el cuerpo (`cabeza`), cuánto se mueve quien acaba de pararse (`asienta`), cuánto se quedan atrás las orejas y si alguien se queda tieso |
| `node valle3d/tiras.mjs hoja.png posada --quien jose --desde 26` | Una tira de cuadros de un oso en una plaza lisa con rayas a cada metro. Con `--dura 6` y un nombre `.mp4`, un clip; con `--contra <carpeta>`, el código de antes al lado |
| `node tests/flujo.mjs --inventario` | La interfaz a 1920 × 1080 y a 390 × 844: qué llega o se va de golpe, qué brinca, qué empuja y el peor cuadro de cada paso |

La interfaz se mide con la escena tapada: aquí no hay tarjeta gráfica, y con ella pintándose todo iba a ocho cuadros por segundo.

## Cómo estaba
**Los osos** (91 momentos de la plaza, un minuto de cada uno):
- El pie que apoya resbala **la mitad de lo que avanza el oso** (53 % en la plaza de siempre y en la posada, 47 % en el desfile). La pata va y viene como un péndulo, y un péndulo no pisa.
- Al voltear, la cabeza sale **a la vez que el cuerpo o después** (0.00 s; −0.07 en la posada).
- Al andar, arrancar y parar el cuerpo no se inclina ni se asienta. Las orejas se mueven entre 0 y 3 grados, y la ropa y lo que llevan van clavados al hueso.
- Nadie se queda tieso: eso ya estaba bien.
- 56 de los 91 momentos tienen algún salto fino (242 en total), casi todos de 11 a 18 cm en la patita de un osezno. En la orilla, los tres del paseo dan saltos de 33 a 37 cm en todos los lugares.

**La interfaz:**

| Paso | Cuánto dura | Curva | Qué pasa |
|---|---|---|---|
| Abrir una ventana (unas 57) | 240 ms | `cubic-bezier(.2,.9,.2,1)` | Todas igual: suben 14 px desde el centro, se toque donde se toque |
| Cerrar una ventana | 0 | ninguna | Desaparece de un cuadro al otro, con su sombra |
| Abrir «Anotar» | 340 ms en el teléfono, 500 en el PC | resorte | Bien, aunque pierde cuadros (el peor, 259 ms, aquí sin tarjeta) |
| Cerrar «Anotar» | 340 y 500, cortados a **260** | la misma | Se borra a medio camino |
| Cambiar de pestaña | 300 ms | varias | Lo de antes se corta; lo nuevo entra, pero empuja (0.039) y en «Resumen» brinca 14 px |
| Cambiar el rango del gráfico | 0 | ninguna | Se cambia de golpe y empuja lo de abajo (0.032) |
| Guardar una compra | 4.5 s hasta el aviso | varias | La hoja, el recibo, la montaña y el aviso, uno detrás de otro |
| Tapar o enseñar los importes | 0 al enseñar | ninguna | La cubierta se quita de golpe (al tapar debe ser inmediato) |
| Desplegar un mes, la leyenda o un detalle (22) | 0 | ninguna | Aparece ya abierto y lo de abajo salta |
| Avisos de abajo | 230 ms al llegar, 0 al irse | varias | Se borran de golpe |

En los estilos hay 114 transiciones y 432 animaciones con **unas 50 curvas distintas**, casi todas parecidas y ninguna con nombre.

Las tiras son del libro de prueba: sus cifras son inventadas.

![Teléfono: abrir y cerrar «Tu cuenta», cerrar «Anotar», ir a Gráficos y guardar una compra](../pulido-visual/640/ventanas-antes-telefono.webp)

![Monitor: abrir y cerrar «Tu cuenta», ir a Gráficos y cambiar el rango](../pulido-visual/640/ventanas-antes-1920.webp)

![El cartero y la osezna, a pie](../pulido-visual/640/pasos-antes.webp)

## Los veinte peores
Por cuánto se ven en el uso diario del dueño: la app abierta en un monitor de 1920 × 1080, el valle siempre a la vista, y después el teléfono.

| | Qué | Medida | Dónde se arregla |
|---|---|---|---|
| 1 | Los que caminan por la plaza patinan | 53 % | 641 |
| 2 | Todas las ventanas se cierran de golpe | 0 ms, unas 57 | 642 |
| 3 | Las ventanas no salen de donde se toca ni vuelven ahí | todas | 642 |
| 4 | El cuerpo voltea sin que antes mire la cabeza | 0.00 s | 641 |
| 5 | Al arrancar y al pararse, nadie carga ni asienta el peso | 1 a 6 centésimas de su alto | 641 |
| 6 | «Anotar» se borra a medio cerrar | 260 de 500 ms | 642 |
| 7 | Entre pestañas, lo de antes se corta, lo nuevo empuja y «Resumen» brinca | 0.039 y 14 px | cuando entre el lote 11 |
| 8 | Guardar una compra es una fila de esperas | 4.5 s | 643 |
| 9 | El gráfico cambia de rango de golpe y empuja | 0.032 | 644 |
| 10 | Orejas, ropa y lo que llevan, clavados al cuerpo | 0 a 3° | 641 |
| 11 | Al pasar de una escena a otra, unos rozan a otros | hasta 1.26 m de cuerpo, José y María de la posada a las doce | 645 |
| 12 | Los tres de la orilla brincan por el sendero | 33 a 37 cm | 645 |
| 13 | Saltitos de la patita en los oseznos | 11 a 18 cm, 56 momentos | 641 y 645 |
| 14 | Si se cierra a medio abrir, la ventana no sigue desde donde iba | todas | 642 |
| 15 | La foto de «Tu cuenta» llega tarde la primera vez: un degradado y de pronto el oso | 150 ms | 642 |
| 16 | Al abrir en el teléfono, el saludo llega y empuja la semana | 0.061 y 25 px | 643 |
| 17 | Lo que se despliega aparece ya abierto | 22 sitios | 644 |
| 18 | Los avisos y la cubierta de los importes se van de golpe | 0 ms | 644 |
| 19 | Al soltar la hoja para cerrarla, sube un instante antes de bajar; el buscador brinca al abrirse | 110 px y 13 px | 642 |
| 20 | Quien baja desde muy alto da un tirón, y una patita se estira al arrancar en la orilla | [553], [521] | 645 |

## Decidido
- **El paso se arregla en el motor, no escena por escena.** El tempo de la escena [39b], el director [51] y lo que cuenta cada fiesta se quedan igual.
- **La cubierta de los importes sigue tapando al instante.** Es privacidad: solo se suaviza al quitarla.
- **Nadie espera a una animación.** Una ventana cerrada deja pasar los toques desde el primer cuadro, aunque todavía se esté yendo.
