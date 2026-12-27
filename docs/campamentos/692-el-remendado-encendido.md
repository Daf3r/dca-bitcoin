# 692 · El mundo remendado, encendido

Lote 21, PR D2. El tercer mapa ya se escoge en «Tu cuenta» → Apariencia, con todas sus fotos. **Nadie cambia de mapa sin escogerlo**: el valle sigue siendo el de entrada y cada aparato recuerda el suyo. El dueño dio el visto bueno el 27 dic 2026.

![Los tres mapas a 320, 390, 844 × 390 y 1920, en claro, en oscuro y con letra grande](../pulido-visual/692/el-selector.webp)

- **Encenderlo fue una línea** (`mapa.js: MAPAS`, sin `obra`). `desde` es el día en que empiezan sus paradas junto al lago: **si entra a `main` otro día, se cambia por ese**. Las de antes conservan el lugar que tenían.
- **Tres tarjetas por renglón** desde 360 px; a 320 o con letra muy grande, dos. Antes la tercera quedaba sola abajo en casi todos los teléfonos. (`styles.css: .dc-op-mapa`)
- Se probó el viaje completo (valle, remendado, reino y valle otra vez, recargando en medio) con una cuenta lectora y sin 3D: `elegir_mapa.mjs`.

## Las fotos
**719, en `app/static/remiendo/`: 50 MB en el repositorio.** Cada quien baja solo las de su mapa y solo las que mira. Se hicieron con `todas.mjs` y `todas.py`, como dice el [656](656-el-dia-del-cambio.md), y se miraron una por una.

| Grupo | La lámina |
|---|---|
| La plaza | [contactos](../pulido-visual/692/contactos-plaza.webp) |
| La orilla | [contactos](../pulido-visual/692/contactos-orilla.webp) |
| Los lugares | [contactos](../pulido-visual/692/contactos-lugares.webp) |
| Las fiestas | [contactos](../pulido-visual/692/contactos-fiestas.webp) |

- **Los encuadres propios** están en `valle3d/tomas-remiendo.json`; los once lugares y las paradas de este mapa, en `orilla-remiendo.json`.
- **Sus lugares tienen foto suya** en el álbum y en la hoja de anotar. Antes se veía la del prado (`orilla.js: conFoto`).
- **Falta**: las tres portadas con la interfaz encima. Se repiten cuando la portada nueva (lote 24) esté en `main`.

![Las láminas de «Tu libro»](../pulido-visual/692/el-libro.webp)

## Lo que cambió para que salieran bien
| Dónde | Qué pasaba | Ahora |
|---|---|---|
| El puesto de pupusas, en los tres mapas | El toldo le tapaba la cara a quien cocina | Un metro más alto. Se repitió su foto en el valle y en el reino |
| La orilla | Algunos letreros quedaban delante de una cara | Los letreros se corrieron. En el mirador, los dos están de frente y separados |
| La plaza, con la visita del rey | Los globos salían cortados | El globero y la maestra cambian de sitio |
| Los animales del prado, en los tres mapas | No salían en las fotos ni con el movimiento reducido; y, si cambiaba la hora, se quedaba el de antes | Salen, y cada uno a su hora (`visitas.js`). Las fotos del valle y el reino no se repitieron |
| El gato escondido, el día de «la primera puerta» | Estaba a la orilla de la calle, donde nada decía qué lugar era | Encima del taller de costura, que es el campamento de 100k. Se ve desde la portada, su pista habla de los carretes (`gato.js: DE_MAPA`) y se va caminando por arriba del cinturón, hasta perderse detrás del camino. El largo de un paseo con `llano` se mide ahora a esa altura y no por el suelo de abajo (`andanzas.js`): sin eso iba nueve veces más despacio |
| Víspera y día de Reyes | El perro salía pegado al tercer rey | En este mapa no sale en esas dos fotos. En los otros dos sigue |
| El hilo, después de una fiesta | Al cambiar de fecha en la misma página, guardaba el color de la fiesta | Vuelve al suyo (`engalana.js`) |
| El portón de la entrada | Las hojas eran las del valle | Verdes, azules y moradas, con su costura (`porton.js`) |
| El tejado de la escuela en el dibujo del pueblo | Era de otro color que el de la plaza | Morado, como el de verdad (`remiendo/aldea.js`) |

## Donde no hay 3D
Se ve su foto a la hora que es, con «Tú», el camino encendido y las cifras encima, como en el reino.

![La portada, la tele, los teléfonos y la película, sin 3D](../pulido-visual/692/sin-3d.webp)

- **La foto de los teléfonos** se tomó desde más lejos: con la de antes, «10M» se montaba sobre «Faltan… sats». La cumbre queda ahora a la misma altura que en el 3D.
- **El mapa de «Tus metas»** enciende el camino de cada mapa (`arte-ruta.js: SENDEROS`).
- **Los textos de «Tu libro»** nombran lo que se ve aquí: el taller de costura, la mano de plata, la capucha verde (`libro-abierto.js: OTROS`).

## Cuánto pesa
Nochebuena a las 20:00, a 1920 × 1080, con los guardianes y los tres hermanos: la portada, 284 llamadas y 3.41 millones de triángulos; la orilla, desde la escalinata, 274 y 3.55. El tope es 320 y 3.6. En la portada baja 114 KB más que el valle de siempre (tope, 120).

## Cómo se comprueba
```bash
node tests/elegir_mapa.mjs                   # los tres mapas, ir y volver, la cookie y las tarjetas
MAPA=remiendo node tests/la_foto_fija.mjs    # sin 3D: su foto, «Tú», y que nada se monte
node tests/un_mapa_en_todas_partes.mjs       # la tele y el Modo ambiental, del mapa escogido
node tests/animales_quietos.mjs              # con el movimiento reducido, la visita del prado, en los tres mapas
node tests/cada_opcion_se_ve.mjs             # «Mi casa» y «Mi osito», con los colores de cada mapa
```

**Aquí no se puede probar**: los cuadros por segundo (no hay tarjeta gráfica), un iPhone ni la tele de la sala.
