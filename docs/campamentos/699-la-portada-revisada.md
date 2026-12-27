# 699 · La portada, revisada

Qué se miró del lote de la portada, del [695](695-la-portada-despejada.md) al [698](698-el-letrero-en-foto.md), y con qué se vuelve a comprobar.

## Pantallas y ajustes
- Los tres mapas, de día y de noche, a 320 × 568, 320 × 640, 360 × 640, 375 × 667, 390 × 844, 768 × 1024, 844 × 390, 1024 × 768, 1100 × 700, 1280 × 720, 1366 × 768, 1440 × 800, 1920 × 925 y 2560.
- Tema oscuro, letra grande, alto contraste, los tres niveles de efectos, sin 3D y «Todo junto».
- Un libro vacío, uno sin precio, uno de más de 400 BTC y la voz de quien solo mira.

## Sobre la cumbre queda cielo
El fallo de la tele [710](710-la-tele-de-mas-lejos.md), la bandera cortada arriba, no pasa en la portada. Se miró con el letrero puesto y en Navidad, que añade la estrella, a 1920 × 925, 1440 × 800 y 390 × 844. El valle y el reino tienen de sobra. **El remendado es el más justo: unos 25 px sobre la bandera en el monitor.** El planeta sí llega al borde de arriba, como antes.

## El precio sobre el planeta
En el remendado, a lo ancho, el precio de arriba a la derecha cae sobre el otro mundo, que es oscuro a toda hora. Ahí va con letra clara también de día. En el monitor no pasa: el precio está en el letrero.

## En movimiento
- Las letras y la madera se mecen juntas: en un minuto de vaivén, que llega a 10 px a 1920, la esquina que más se despega se separa 1 px; en el teléfono, 0.3.
- Al ir a la orilla y al volver, la tabla no se queda vacía en ningún cuadro.

## Las pruebas
- `tests/portada_despejada.mjs`: qué se lee arriba y qué no, el cambio desde ayer, el total de compras, el saludo, los números de las banderas y los dos fallos corregidos.
- `tests/letrero.mjs`: con el nombre más largo y en diez pantallas, las letras y la cifra caben en su tabla, el letrero no se cruza con la barra, «Anotar», la plaza ni el botón del animal, y su zona de toque llega a 48 px.
- `tests/animales_sueltos.mjs`: los animales del teléfono, en su sitio nuevo.

## Lo que no se pudo probar aquí
Un iPhone y un monitor con tarjeta gráfica. Hay que mirar en el teléfono que se lea la tabla con sol y que el dedo no toque «Movimientos» al ir por el letrero.
