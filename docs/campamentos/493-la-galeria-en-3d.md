# 493 · La galería del valle, en 3D

La Galería del valle (pestaña «Historia») eran seis láminas planas con otro oso. Ahora cada una es **una foto del valle en 3D con los datos dibujados encima**: las
estrellas en su cielo, las piedras en su losa, la tela en su telar. Los talleres («Levantar la torre», «Comparar dos meses»…) usan las mismas escenas. No cambió
ninguna cuenta ni qué cifra se enseña: solo cómo se ve.

## Qué se ve
| Lámina | La foto | Los datos |
|---|---|---|
| **Cámara** | La misma montaña en la estación de cada fecha (flor, lluvia, viento o diciembre), partida por una raya que se arrastra | El sendero se enciende hasta la altura de cada día, con su fecha en la esquina |
| **Constelación** | La noche sobre el valle, con el osito del telescopio | Una estrella por compra (o por semana, con más de 300). Hasta 18 meses, una figura con nombre por mes; con más, un calendario: un año por hilera y un mes por columna |
| **Piedras** | La orilla del río, con la osita que lleva una | Una piedra por compra (o por grupo, hasta 40), modelada en 3D; las extra llevan una veta de oro |
| **Manta** | El telar, con la abuela al lado | La tela: una celda por semana, de crudo a añil. Un hilo sigue las semanas seguidas |
| **Río** | Doce muelles, de enero a diciembre, vistos desde arriba | El año del mes elegido: su farol encendido si hubo compras, la estela de lo recorrido y la canoa en su muelle |
| **Partitura** | El atril del kiosco y el guitarrista | Las notas en el papel del atril. «Ampliar» deja una pauta entera sobre papel liso |

Cada lámina tiene **su hora fija**, como un cuadro: no cambia con el cielo de la app. El osito de la ficha y los emblemas de los botones también son retratos en 3D.

La cámara de la galería compara **dos fechas que se eligen**; [el mismo lugar (486)](486-el-mismo-lugar.md) compara siempre el primer día y hoy, con el pueblo. Se
quedan las dos porque responden a cosas distintas.

## Los talleres
| Taller | Cómo se cuenta |
|---|---|
| Las estaciones | Un árbol que echa más copa con más meses de compra; un fruto por compra del mes |
| El cielo propio | Se unen las estrellas sobre la misma foto. «Guardar cielo» baja **un JPEG de 1600 × 1200** con la escena, sin fechas ni cifras (antes era un SVG con el dibujo viejo) |
| La torre del río | Las piedras se ponen y se quitan en la misma losa |
| El hilo dorado | La tela de cerca: cinco hileras de nueve semanas |
| Entre dos muelles | Dos frascos de vidrio, uno por mes: agua (lo comprado), miel (extra) y coral (lo que salió) |
| Eco del valle | Dos pautas en el atril, una por voz |

## Dónde está cada cosa
- `arte-historia.js` (constelación, manta, partitura, emblemas y ositos), `arte-piedras.js`, `arte-viajes.js` (cámara y río) y `arte-taller.js` devuelven SVG como texto, en
  **640 × 480**, las medidas de la foto. `foto.js` pone la foto con una clase (`foto-gal-…`); dentro del SVG solo van `<image>` de la propia app.
- `historia.js` pinta la lámina y sus controles; `galeria-viva.js`, los talleres; `viajes.js`, la cámara y el río; `tv.js`, la sala.
- Los estilos están al final de `styles.css`, en el bloque «493».

## Las fotos
El mobiliario (telar, atril, losa, muelles, cantos, canoa, árbol y frascos) está en `valle3d/fuente/galeria.js`, que no entra en la app. Para rehacerlo:

```bash
cd valle3d && node postales.mjs galeria.json <carpeta>
node retratos.mjs galeria-objetos.json <carpeta>
python fotos.py <carpeta>                 # reescribe también foto-meses.webp: ese cambio se descarta
node puertos.mjs galeria-objetos.json     # si se mueve la cámara del río: dónde cae cada farol, letrero y tramo de agua
```

| Archivo | Qué trae |
|---|---|
| `foto-gal-{cielo,piedras,telar,atril,rio,muelles}.webp` | Los escenarios |
| `foto-gal-{flor,lluvia,viento,diciembre}.webp` y sus `-luz` | La montaña de cada estación, con el sendero apagado y encendido |
| `foto-cantos.webp` | Ocho piedras, sin veta y con ella |
| `foto-canoas.webp` | La canoa en cada uno de los doce muelles |
| `foto-gal-arbol.webp` | Copa, tronco, osito y fruto en las cuatro estaciones |
| `foto-minis.webp`, `oso-gal-*.webp` | Los emblemas y los seis ositos |

Solo se baja la foto de la lámina que se abre.

## Lo que muerde
- **Los datos van en las medidas de la foto.** Si se mueve una cámara, se vuelven a medir: `CIELO` y `TELA` (`arte-historia.js`), la losa (`remanso`), y las tablas de
  `arte-viajes.js`, que las escriben `puertos.mjs` y `fotos.py`.
- Al cielo se le apagan las estrellas de fondo (`fotos.py: cielo_limpio`): ahí cada estrella es una compra.
- Un `<use>` de una tira tiene por zona de toque el rectángulo entero. Por eso cada piedra lleva encima un óvalo transparente, que es la pieza que se toca.
- `transform` en CSS pisa el atributo `transform`: lo que se coloca con el atributo va en un `<g>` y lo que se escala con CSS, en otro dentro.
- En el río se ven los meses **del año** del elegido (`muelles(lista, i)`), no cinco muelles vecinos como antes: la foto tiene doce, de enero a diciembre.
- En la constelación, al elegir una estrella el renglón grande pasa a ser su fecha. Tiene el mismo alto con las dos cosas, para que las flechas no se muevan.
- Al llegar desde la estrella de Constancia (`visitarEstrella`), las fotos de encima pueden cargar un momento después y empujar la galería: durante segundo y medio se
  vuelve a colocar, si nadie ha movido la página.
- En el monitor la obra se estira hasta el alto de los controles y se recorta por los lados, donde no hay datos (máximo 640 px). En el teléfono es
  cuadrada y lo escrito en ella crece; en una tableta de pie se ve entera.
- El tope sigue en 400 nodos por dibujo, con 10,000 compras.

Los botones de la cabecera (Fondos y Certificado) llevan también su miniatura en 3D: una foto del valle en su marco y un pergamino con su sello, en la misma tira
(`foto-minis.webp`, diez objetos; si se añade otro, cambian `MINIS` en `fotos.py` y las posiciones de `.foto-mini-*`).

## Lo que se quitó
Los seis paisajes en 2D, los osos de `arte-relieve.js` (quedan tres ayudas de dibujo que usan otras piezas), el horizonte común, el bastidor y la balanza de los
talleres, y sus animaciones. También los iconos planos de «Fondos» y «Certificado», y la banderita que iba junto a la diferencia de la cámara.

## Lo que sigue en SVG
Lo que es dato, no paisaje: estrellas y sus líneas, tela, notas, estela, luces de los faroles, líquidos de los frascos y rótulos; los iconos de los botones, y el papel
liso del atril ampliado y de la partitura en la tele.

Pruebas: `cuarta_galeria`, `septima_galeria`, `quince_piedras`, `dieciseis_hilos`, `dieciseis_viajes`, `quinta_pauta`, `octava_imprenta` y las cuentas de `tests/test_lib.mjs`.
