# 592 · Los farolitos del lago

Idea 78 de las cien. Cada compra es un farolito en su estaca, sobre el agua: más alto si BTC vale hoy más que el día en que se compró y más bajo si vale menos. Una cuerda marca el precio de ese día.
Todos son del mismo color. En Gráficos, a todo lo ancho, después de «Resultado» y antes del reloj y la luna.

## Al lado de «Resultado», no dentro
«Resultado» [515] ya es un lago con una barca: dice cómo va **el libro entero** y solo sale cuando hay ventas. Los farolitos dicen **cuáles compras** están arriba y cuáles abajo, y salen desde la primera.
Son dos preguntas distintas. Juntarlas en un lago obligaba a leer dos escalas a la vez (dólares la barca, porcentajes los farolitos). Por eso tiene tarjeta propia, de noche y vista desde la orilla.

## Con pocas compras y con miles
| Compras | A 1920 | En el teléfono |
|---|---|---|
| 9 | una por farolito | una por farolito |
| 52 | una por farolito | por mes |
| 283 | por mes | por tres meses |
| 5,000 | por mes | por tres meses |

- Cada farolito necesita al menos 5 px. Si no caben, se juntan por **un día, una semana, un mes, tres meses o un año**: el primero que quepa. El texto dice cuál es.
- Los que juntan varias van al **precio promedio** de esas compras (dinero entre sats). El conteo de arriba («201 de 283») es siempre compra por compra.
- La altura es logarítmica: así caben juntos un −36 % y un +381 %, y la misma subida ocupa lo mismo en cualquier parte. La regla de la izquierda dice lo más alto, el cero y lo más bajo.
- El más bajo queda siempre por encima del agua. El orden es el de las compras, a espacios iguales; debajo van el primer mes y el último.
- El cambio es el mismo del comprobante («BTC +30.3%»). Un cambio que en pantalla sale 0.0 % no cuenta ni como más ni como menos: se dice aparte.

## Lo que se lee abajo no salta
Las tarjetas de este lote llegan un poco después que las demás (la luna espera al nodo). `vivas.js: sinSalto` conserva el sitio de lo que se está leyendo más abajo, que en «Todo junto» puede ser la lista.
Lo encontró `tren_de_carga`. Y el reloj reserva desde el principio el sitio de sus dos cifras: al llegar las horas crecía 54 px en el teléfono.

## Al tocar uno
Se rodea con un aro y debajo se lee su fecha, sus sats, su precio y cuánto ha cambiado BTC. Un enlace lleva a su **comprobante**; si junta varias, a **esas compras** en Movimientos, con «← Volver a Gráficos»
(el mismo camino de «Año por año»: `reportes.js: abrirPeriodo`). Vale el ratón, el dedo o el teclado: es un `slider`, con flechas, AvPág, Inicio, Fin e Intro. Se elige el más cercano, así que no hay que atinarle.

Sin precio, un renglón. Sin compras, no sale. Sin verde ni rojo, y sin decir si es buen momento.

## Cómo está hecho
- `cuentas-vivas.js: farolitos`, la cuenta, sin página. `farolitos.js`, la tarjeta. No hay lectura nueva: todo sale de `R.items` y del precio de la app.
- **Los farolitos se reparten en un lienzo** (`canvas`), con la foto de uno solo y un tramo de estaca que se estira hasta el agua: 200 cuestan lo mismo que 10 y no suman nodos. Otros dos lienzos llevan el
  resplandor, que titila por turnos solo con «todos» (solo `opacity`).
- **Son de vidrio y latón, en estaca**: los de papel son los de la plaza (580). Por eso tampoco vuelan, aunque la idea lo decía: en su estaca se ve de un vistazo cuál está más alto que cuál.
- El fondo es el lago de noche con la otra orilla lejos y baja, para que las luces tengan cielo libre. Delante solo hay una orillita con dos osos de espaldas: tapan el pie de unas estacas, nunca un farolito.
- Pesan 37 KB el fondo, 28 la orilla y 4 el farolito. Se piden cuando la tarjeta se acerca a la vista.

```bash
cd valle3d && node retratos.mjs farolitos.json <carpeta> && python3 farolitos.py <carpeta>   # el farolito, la estaca y la orilla
node postales.mjs <lista> <carpeta> && python3 fotos.py <carpeta>                             # el fondo: la toma foto-farolitos-lago de tomas.json
```

Revisado por seis lados, de cerca y en su tarjeta. Al hacerlo se corrigieron los osos, que se tocaban las cabezas; el hierro, que de noche se veía azul (ahora es latón), y la orilla, que acababa en un corte recto.

Pruebas: `graficos_vivos.mjs` (la cuenta; 52, 5,000 y sin precio; teclado, dedo, comprobante, ir a Movimientos y volver). Sola: `SOLO=lago node tests/graficos_vivos.mjs`.
