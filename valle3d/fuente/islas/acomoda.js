// El extremo de latón queda doce metros por encima de la referencia del
// terreno. El encuadre cambia sin trasladar el desembarco, la luz ni la nieve.
import { BANDERAS } from './monte.js';
import { paso } from './util.js';

let medida;
export function alMedir({ an, al, abajo, en }) {
  medida = { an, al, abajo };
  if (!abajo || an >= al) return;
  const [x, y, z] = BANDERAS[2];
  medida.punta = en(x, y + .197, z)[1];
  medida.suelo = en(-31, 0, 113)[1]; // ALTO.pie, en montar.js
}

// La maqueta recibe del Libro el espacio libre de esta cámara. El tamaño de
// letra puede cambiar sin cambiar el del lienzo. Solo entonces volvemos a
// medir el saldo, sin leer la disposición de la página en cada cuadro.
const margenes = new WeakMap();
export const sigueSaldo = ({ cam, aire }) => margenes.set(cam, aire);
const letra = () => globalThis.document?.documentElement?.dataset?.letra;

function ajuste({ suelo, punta }, abajo) {
  const alto = suelo - punta;
  if (!(alto > 0)) return 0;
  // 24 px libres aun con el vaivén y el ratón en una esquina.
  const aire = 25 + .014 * alto;
  return Math.max(0, Math.min(.5, (abajo + aire - punta) / alto));
}

// La cámara del barrio ya está orientada. El pie de la plaza se queda en su
// píxel. La corrección se extingue durante el viaje y no altera el recorte
// de las demás tomas, ni el que se usará al volver a medir.
export function encuadra() {
  let portada, fuente, aplicado = false, aleja = 0;
  return cam => {
    const v = cam?.view;
    if (!v?.enabled || !medida) return;
    if (medida !== portada && medida.an === v.width && medida.al === v.height) {
      portada = medida;
      fuente = letra();
      aleja = ajuste(portada, portada.abajo);
    } else if (portada?.suelo && fuente !== letra()) {
      fuente = letra();
      const margen = margenes.get(cam)?.();
      if (margen) aleja = ajuste(portada, margen[0] * v.fullHeight - 34);
    }
    if (!aleja && !aplicado) return;
    const { x, y, z } = cam.position;
    const k = aleja * paso(114, 8, Math.hypot(x + 102, y - 45, z - 200));
    if (!k && !aplicado) return;
    const { zoom } = cam, { offsetY } = v;
    if (k) {
      cam.zoom *= 1 - k;
      v.offsetY -= k * (portada.suelo - v.fullHeight / 2);
    }
    cam.updateProjectionMatrix();
    cam.zoom = zoom;
    v.offsetY = offsetY;
    aplicado = k > 0;
  };
}
