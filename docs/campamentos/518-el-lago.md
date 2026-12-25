# 518 · El lago y sus lugares

La primera de las seis regiones del paseo, completa: seis lugares y dos etapas con su hito.

| Lugar | Clase | Qué pasa ahí |
|---|---|---|
| Mirador del faro | descanso | Desde el [550](550-la-isla-del-faro.md): el osezno mira la isla por el catalejo y el farolero recibe |
| Molino del río | oficio | La rueda gira y el sendero cruza por el puente |
| El embarcadero | viaje | El pescador lleva a la osezna en la barca con toldo; la maestra les dice adiós desde la orilla |
| La isla de las garzas | animales | Tres pescan, dos anidan en el amate y una planea; el osezno y la abuela miran desde la cerca |
| El vado | cruce | Se cruza por las piedras, bajo la cascada |
| Las ninfas | naturaleza | El osezno en las hojas, con las ranas; la panadera se las señala. De noche brillan las flores |
| El arco de las campanas | etapa de 4M | El músico toca en la plazoleta |
| La gran escalinata | etapa de 4.5M | Los braseros se encienden al atardecer |

Alcanzan hasta finales de marzo al ritmo de hoy (dos semanas por parada). Las regiones que faltan enseñan su prado con el letrero hasta que lleguen sus lotes.

## Cómo está hecho
- `valle3d/fuente/lago.js`: cada lugar es un objeto con su suelo, su agua, su sendero, lo que estorba y `haz(c)`, que lo arma. El molino reutiliza las
  piezas de `lugares.js`; el mirador del faro está en `mirador-faro.js`. Los hitos miden 36 metros; los demás, 18.
- **Un solo abrigo en Navidad** (`orilla.js: ABRIGO`): gorro para quien va con la cabeza libre; con sombrero, gorra, flor o moño, bufanda.
- **Las fotos salen del mismo valle** (`valle3d/orilla.json`, con `postales.mjs`), con la montaña detrás. `lugar` cuenta la cámara desde el centro de un lugar y
  `cada` saca las cuatro horas, con y sin Navidad:

```bash
cd valle3d && node postales.mjs orilla.json <carpeta>          # las 80, unos 12 minutos
SOLO='lugar-vado' node postales.mjs orilla.json <carpeta>      # solo unas
python3 fotos.py <carpeta>
```

  Son `foto-lugar-<id>-<hora>[-navidad].webp` (las tarjetas y la orilla sin 3D), `foto-lugar-prado-…` para los que aún no se hacen y `foto-visita-<id>.webp` (la postal de
  la llegada, con los tres saludando). El tren, el jardín, el nido y el teleférico conservan las suyas, porque hay llegadas de antes del paseo.
- **Nadie sale dos veces a la vista.** Desde un lugar se ven los de al lado, así que cada vecino está en un solo sitio y, junto a un hito, los oseznos se quedan en el hito (`orilla.js: hito`).
- Se retiró lo que se movía encima de las fotos (`vivo-*.webp`): ahora el lugar vivo es la propia orilla.

## Revisión
Los ocho, por seis lados, de día, de noche y en Navidad: nadie se tapa la cara, nada flota y nadie lleva dos sombreros.
