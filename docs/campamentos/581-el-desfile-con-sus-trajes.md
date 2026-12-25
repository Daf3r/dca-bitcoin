# 581 · El desfile con sus trajes

Idea 27 de [la próxima versión](../proxima-version.md). El 14 de septiembre la antorcha pasa de mano en mano; el 15, el desfile sale con sus trajes. Antes desfilaban con la ropa de siempre y la antorcha la
llevaba el cartero, con los demás detrás.

## Los trajes (`valle3d/fuente/ropa-patria.js`)
Se buscó cómo son. Ninguno es un disfraz ni lleva nada que se burle de quien lo usa.

| Quién | Traje | De dónde sale |
|---|---|---|
| La maestra | De volcaneña, el más conocido: blusa blanca de vuelos, falda ancha de colores vivos y flores en la cabeza | [1] |
| La abuela | De Panchimalco: refajo azul de hilos finos, blusa bordada, collar y el paño en la cabeza, que cae por los hombros | [1] [2] |
| La panadera | De Nahuizalco: refajo rojo y negro, blusa de vuelo, cinta en la cabeza y el paño doblado al hombro. Lleva un canasto de mimbre, que es el oficio del lugar | [1] |
| El globero | De campesino: camisa y pantalón de manta, faja y pañuelo rojos, sombrero de palma, caites y la matata al costado | Conocimiento general: las fuentes solo describen el traje de la mujer |
| La osezna y una compañera | De cachiporrista: saco azul con galones, falda de paletones, botas y bastón | [3] [4] |
| El osezno y el cartero | De banda de paz: guerrera azul, correas blancas cruzadas y quepis; uno con el redoblante y el otro con el bombo | Conocimiento general; las fuentes nombran la banda, no su uniforme |

- La bandera es la azul, blanca y azul, **sin escudo ni letras**: es una de las versiones oficiales y se lee bien de lejos.
- El redoblante y el bombo tienen baquetas y mazos en las patitas. El músico no desfila: toca su guitarra desde la orilla, junto a la abuela.
- Un solo adorno en la cabeza por oso.

Fuentes: [1] [Trajes típicos](https://www.elsalvador.com/entretenimiento/arte-y-cultura/trajes-tradicionales-tipicos-el-salvador/1293357/2026/),
[2] [Panchimalco](https://www.elsalvador.com/turismo/cultura-viva/panchimalco-cofradia-flores-palmas/1273637/2026/),
[3] [Cachiporristas, de los sesenta a hoy](https://www.elsalvador.com/entretenimiento/espectaculos/ronoldy-quinteros-desfiles-patrios-cachiporras/995153/2022/),
[4] [Cachiporras de San Miguel](https://www.elsalvador.com/entretenimiento/escena/ceoh-cachiporras-san-miguel/1293631/2026/).

## Cómo se mueven (`valle3d/fuente/patria.js`)
- **La vuelta** es nueva: dos rectas y dos medias lunas, a la derecha de la fuente, con sitio para ir de dos en dos. En el teléfono el desfile entra y sale del cuadro, como pasa en la calle. Quien va por fuera en la curva da pasos más largos.
- **La antorcha**: cuatro puestos y cinco que corren, de modo que a cada vuelta le toca a otro cada tramo. Quien espera está a un lado, fuera del camino. Los dos la sostienen un momento, uno más arriba que
  el otro, y siempre en lo recto de la vuelta, con los brazos estirados. La altura de la entrega depende de quiénes son (`ALTURAS`): el chiquito la alza y el grande la baja. El mango es largo, así que la llama
  va por encima de las orejas de quien corre y lejos de las dos caras. Después, quien la dio camina al puesto y se voltea a esperar la siguiente.
- **El asta** va a plomo, en una patita y por fuera del hombro. Cruzada por delante, desde algún lado siempre le tapaba los lentes a la maestra.
- **Lo que llevan no está pegado a nadie**: la antorcha, la bandera, los bastones y el canasto van cada cuadro a donde están las patitas (`remata`). Por eso pueden cambiar de mano o volar.
- **Las cachiporristas** hacen el molinete por fuera, lejos de su cara y de su compañera; lanzan el bastón, lo siguen con la mirada y lo atrapan.
- **Se cambian en casa**: los que se van y los que llegan vestidos no caben a la vez por las dos salidas de la plaza (se probó, y se encimaban). Por eso desde las 6:40 se van yendo a vestir (`visten`,
  `vistiendose`) y desde las 11:51 vuelven con la ropa de siempre: primero se van los de adelante y, tres minutos después, la banda y los dos de atrás (`guardan`; todos a la vez, se encimaban en la salida). Al llegar se forman, y arrancan todos juntos. El desfile da las vueltas enteras que caben y acaba formado en el mismo sitio.
- **Los chicos crecen** [570]: la osezna, su compañera y el redoblante van de la talla de ese día (`escuela-3d.js: LLEVA`), y su paso también. Desde 2032 ya ocupan como los grandes, y la fila se forma
  en otra punta de la vuelta (`patria.js: sale`), donde siguen sin encimarse. La cadena entera del 15, medida con las tallas de 2026 a 2040: `--talla 2035-09-15 --seguidos 15 patria visten vistiendose desfile guardan vistiendose visten patria`.

Cada traje es un invitado, como María y José en la posada: el vecino queda en casa mientras tanto. No se tocó el motor común.

En la app: `libro.dia` = `2027-09-15` y `libro.hora` = `9`; la antorcha, `2027-09-14` a las `16.5`. Pruebas: `valle_3d.mjs` y `movimiento.mjs --fino antorcha desfile`.
