# 763 · Las caras de los cinco

Lote 28. Lo que faltaba tras revisar la primera entrega en imagen: a la mesa se veía bien a los cinco, pero no a quien los atiende.

| Qué pasaba | Cómo quedó |
|---|---|
| El más chico, sentado, le tapaba la nariz y la boca a la panadera, y la canasta le rozaba la colita | Ella está 1.2 m a la derecha y 1.3 m más atrás. **Le echa el pan al guía por encima del más chico**, y él lo ataja |
| El gorro de Puppy le tapaba la boca al cartero | El cartero está 0.9 m a la izquierda |
| En la cena, el más chico se llevaba a la boca las manos vacías | Los mira comer |
| En el remendado, una esquina del tablado se metía 33 cm en el medallón | Quedan 45 cm de aire |

Al mover a la panadera se movió también quien pasaba por ahí: los tres llegan de la librería por detrás de ella, igual que Puppy y el más chico; el guía sale a la siesta por el mismo lado, y el cartero le trae el paquete 80 cm más allá. En la fiesta de una meta a esa hora se corrieron la abuela, la maestra, el globero y un osezno; en el remendado, el del martillo se pone a la izquierda del músico cuando este ya está en su sitio. En diciembre, el portal tampoco le tapa la cara a la panadera.

## Cómo se comprueba
- `node valle3d/caras-tres.mjs --hora 12:21 --hasta 13:22 --cada 61`: cuánto de cada cara queda tapado, con las mallas de verdad, desde la portada y la plaza (`--en cumbre`, desde la cumbre), en el monitor y en el teléfono. Dice quién tapa a quién, y con `--donde`, dónde está cada uno.
- `tests/los_cinco_se_ven.mjs` lo repite en los tres mapas con la panadera y el cartero incluidos. Falla si a alguien se le tapa más del 8 % de la cara durante más de una vigésima parte del rato: quien pasa por delante un momento no cuenta.
