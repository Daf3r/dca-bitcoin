# 722 · El paso fino

Los diez son más anchos que los de siempre: capa, cubetas, un caracol. Con el director de antes (`momentos.js`) se rozaban al cruzarse.

- **Lo de más va detrás de `fino`**, que solo trae el archivo del reino (`pasos-reino.js`): el aire entre dos anchos se suma, los muebles se rodean por lo que mide cada quien, y una tabla (`TURNOS`) dice en qué cambios
  alguien espera un momento antes de salir.
- **El valle y el mundo remendado no lo piden.** `tests/caminan_igual.mjs` repite 40 cambios de escena en los dos y los compara, cada dos cuadros, con lo que hacían antes del lote. Falla si alguien se mueve más de dos
  centímetros. Solo cambió `fresca` → `noche`, a propósito: el cartero. [726](726-el-portal-y-el-cartero.md)
- Si se cambia un guion o un sitio de esos mapas, se apunta otra vez con `node tests/caminan_igual.mjs --guarda`.
