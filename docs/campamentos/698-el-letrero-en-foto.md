# 698 · El letrero en foto

El letrero del prado [697](697-el-letrero-del-prado.md) donde no hay valle en 3D, y en todos los aparatos mientras el valle llega.

- **Son fotos del letrero de verdad**: el pie, el poste, las tablas y el farolito, sueltos y con el fondo transparente, en una lámina de 6 KB por mapa y por luz (`letrero-prado-dia`, `-tarde` y `-noche.webp`). `letrero.js: arma` las junta con las mismas medidas del 3D.
- **Al llegar el valle no se nota el cambio**: la madera de verdad queda en el mismo punto (se midió, a un píxel) y la foto se desvanece encima.
- Cada tabla se parte en tres para estirarse: las puntas no se deforman y el centro cede.
- **En el paisaje dibujado va en el prado, a la izquierda de la laguna**; en la foto del reino y del mundo remendado, donde va en el 3D. Cada mapa tiene su lámina; la del mundo remendado, de pizarra y madera, llegó al encenderse [692](692-el-remendado-encendido.md).
- De noche el farolito brilla.

Para rehacer la lámina: `[MUNDO=reino o remiendo] node letrero-prado.mjs <carpeta>` y `python3 letrero-prado.py <carpeta>` (con `FOTOS_A=../app/static/<mapa>` si no es el valle), dentro de `valle3d/`; `todas.mjs` y `todas.py` ya lo incluyen. Si cambia un recorte en el `.py`, cambia igual `LAMINA` en `letrero.js`.
