# 681 · Ir con los tres

Ya andaban por el valle, pero no había cómo encontrarlos. Ahora se va a donde estén desde «Recorrer el valle», el Modo ambiental, las fotos y los clips.

![El cartel](../pulido-visual/tres-hermanos/681-el-cartel.webp)

## En «Recorrer el valle»
- **«Cumbre» sigue llevando a la cumbre.** Si no están, el cartel lo dice («Los tres andan en la escuela y dejaron la manta tendida») y trae dos botones: «Ir con ellos» y «Sentarse aquí».
- **Un segundo toque en «Cumbre»** también lleva con ellos. En la barra sigue marcada la cumbre.
- **Con ellos**, el cartel cuenta qué hacen y tiene «Volver a la cumbre». Si se van, la cámara va con ellos al siguiente rato; si ya volvieron, el lugar pasa a ser la cumbre.
- «Sentarse con ellos» [553] no cambia cuando están. Si no están, el sitio queda libre.
- Se oye lo de donde andan.

## En el Modo ambiental, las fotos y los clips
- Es una parada más, después del caminante. Solo sale si no están en su nieve.
- La cámara sola los busca más seguido que a otros lugares, y va menos a la cumbre vacía.
- En el modo foto hay «Los tres hermanos». **Al cambiar la luz de la foto siguen en lo que estaban**; el clip sale entero, sin que se vayan a la mitad.

![El modo foto](../pulido-visual/tres-hermanos/681-modo-foto.webp)

## De qué archivo es cada cosa
| Archivo | Qué |
|---|---|
| `app/static/arriba-3d.js: ANDAN` | Lo que dice cada rato: en la cumbre, con ellos, y de dónde se oye. **Un rato nuevo lleva aquí su renglón** |
| `tres-lugares.js: MIRAS` (uno por mapa) | Desde dónde se les mira en cada rato |
| `recorrido.js`, `ambiente-3d.js`, `modo-foto.js`, `director-camara.js` | Los cuatro sitios desde donde se va |
| `valle.hermanos` | En qué andan: `{ sitios, viajes, rato, van, fuera, mira }`, o `null` |
| `valle.retiene(true)` | Los deja en lo que estaban mientras se hace una foto o un clip |

**Pendiente con el lote 23**: que la cámara de la tele también vaya con ellos. Le basta pasar `tres` a `director-camara.js`.
