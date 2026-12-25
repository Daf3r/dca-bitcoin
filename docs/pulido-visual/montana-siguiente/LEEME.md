# La montaña siguiente: análisis y bocetos

Idea 56 de [las cien](../../proxima-version.md). El 24 dic 2026 el dueño pidió analizarla a fondo, con bocetos, antes de decidir. **Aquí no se construyó nada de la app**: son imágenes y una propuesta. Parte del diseño del [555](../../campamentos/555-la-montana-que-sigue.md) y cambia dos de sus tres propuestas.

**La página**: https://claude.ai/artifact/AnRwikTcssat6dkbyJmVev (privada, solo la abre el dueño). Su copia está en `pagina/`; se abre sirviendo esa carpeta.

Los números son de ejemplo. Ninguno sale del libro de la familia.

## Lo que se propone
1. **Primero crece el valle de hoy.** Una montaña dura años; el pueblo es lo que puede cambiar cada pocas semanas.
2. **Después, otro valle con el mismo mapa y otra cara.** Otra montaña, otra roca, otros tejados, otro bosque y vecinos nuevos. La anterior queda encendida enfrente y se visita.
3. **Una montaña cada 10 millones.** Diez montañas son un bitcoin, y todas cuestan lo mismo de subir.

| | El 555 proponía | Ahora se propone | Por qué |
|---|---|---|---|
| Mapa | El mismo, con otro vestido | Igual | Otro mapa obliga a rehacer las ochenta escenas |
| Quién se muda | Todo el pueblo | «Tú», los tres de la cumbre, el compañero y el cartero | En el valle nuevo hay gente por conocer, y volver al anterior es ir a ver a los de siempre |
| Banderas | 25M y 50M, en una montaña de 10M a 100M | Diez montañas de 10M, con bandera cada 2.5M | Con potencias de 10 cada montaña es diez veces más larga que la anterior |

## El ritmo
Ejemplo: saldo de 2M y 50,000 sats por semana.

| Hasta | Tarda |
|---|---|
| 10M | 3 años y 1 mes |
| 25M | 8 años y 10 meses |
| 50M | 18 años |
| 100M | 38 años |

Con una sola montaña de 10M a 100M, la espera más larga entre dos banderas es de 19 años; con diez montañas, de 11 meses. Por eso hay cuatro relojes: cada semana un farol y cada dos semanas una parada (ya existen); **cada seis paradas una obra en el pueblo y con cada etapa un vecino con su casa (nuevos)**. Las paradas se ajustan al ritmo de cada quien, así que las obras llegan cada tres meses, se compre mucho o poco.

## Quién llega y cuándo
| Etapa | Quién | Dónde |
|---|---|---|
| 2.5M | La costurera | La casa morada |
| 3M | La heladera | La heladería del cono gigante |
| 3.5M | La florista | Floristería |
| 4M | La mamá y su bebé | La casa turquesa del tendedero |
| 4.5M | El relojero | Relojería de dos pisos |
| 5M | La doctora | Clínica |
| 6M | El carpintero | Taller abierto |
| 7M | El locutor | La radio, con su antena |
| 8M | Los gemelos | La casa turquesa |
| 9M | La bombera | El cuartel, con su torre |
| 10M | El barrio de arriba, completo | Fiesta y, a la mañana siguiente, el tren |

En los valles nuevos: el guardabosques (pinares), la cafetalera (piedra negra) y la salinera (costa).

- **Si el saldo baja**, lo que llegó se queda: cuenta la primera vez que se cruzó la etapa. Solo «Tú» queda más abajo.
- **Si se anula una compra**, es como si no hubiera pasado, y lo que llegó con ella se va.
- **Las etapas ya cruzadas** el día que salga: llega un vecino por semana, no todos de golpe.
- **No se guarda nada nuevo**: todo sale de las compras y del calendario.

## Los tres caminos
| | 1. Otra cara (propuesto) | 2. La otra orilla | 3. Otro mapa |
|---|---|---|---|
| El tren | Lleva al llegar a la cumbre; se vuelve cuando se quiera | Cruza todos los días | Igual que en el 1 |
| Cuesta | Tres lotes la primera vez; después, medio por valle | Dos lotes | Dos lotes o más por valle |
| Se rompe | La película, la tele, el Anuario y el dibujo de respaldo, que suponen una sola montaña | «Tú» se ve diminuto y una tercera montaña no cabe | Las ochenta escenas del pueblo |

Caras con el mismo mapa: pinares, piedra negra, costa y nevada (esta, para la última).

## Los lotes
1. **El pueblo crece**: el calendario de llegadas, las obras, once vecinos y sus casas.
2. **La cumbre espera**: la montaña no se rehace el día que se llega, y entra la regla de los 10M. Son los doce archivos que llaman a `escalaMontana`, `lib.js` y `ritmo.py`. Antes de cruzar los 10M.
3. **El segundo valle**: su cara en un archivo de datos, el pueblo casi vacío del primer día y la visita al anterior.
4. **El viaje**, y poner al día la película, la tele, el Anuario y el respaldo.

## Lo que pesa
Llamadas de dibujo, medidas con `MIDE=1` y **sin tarjeta gráfica** (tope: 320). Hay que repetirlas en un aparato real en el lote 1.

| Foto | Llamadas |
|---|---|
| La portada de hoy | 272 |
| La portada del valle nuevo, con la montaña anterior enfrente | 279 |
| La otra orilla | 281 |
| El pueblo lleno, cada casa suelta | **382** |
| El pueblo lleno, las casas en una sola malla y los once ositos | 275 |

**Las casas nuevas van en una sola malla** (`piezas/negocios.js: barrio`): sueltas se pasan del tope. Cada osito son unas 4 llamadas.

## Lo que decide el dueño
Por dónde empezar, qué camino, cuántas montañas (reabre «campamento = potencia de 10»), quién se muda, qué cara lleva el segundo valle y qué ositos se quedan.

## Cómo se hacen las imágenes
```bash
npm ci --prefix valle3d
cd docs/pulido-visual/montana-siguiente
node bocetos.mjs postales pinar tomas/valle-pinar.json /tmp/pinar
MIDE=1 node bocetos.mjs postales hoy tomas/crece.json /tmp/crece   # dice también las llamadas de dibujo
```
- `vestidos.mjs`: qué cambia en cada valle. Reemplaza texto de `valle3d/fuente` al vuelo, **sin tocar esos archivos**; si la fuente cambia y no encuentra su texto, falla y lo dice.
- `piezas/`: la montaña de enfrente, las palmas, los vecinos y los negocios. Sirven de punto de partida, no son el modelo final.
- `tomas/`: la cámara, la hora y el reparto de cada foto.

Cada imagen se miró antes de ponerla. Son fotos quietas: **el movimiento no se revisó** y le toca al lote que lo construya, con la lista de [LEEME](../../../valle3d/LEEME.md).
