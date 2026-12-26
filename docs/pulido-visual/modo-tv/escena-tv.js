// Lo que se suma al valle para los bocetos de la tele. Se compila con valle-tv.mjs, dentro de valle3d/fuente (de ahí las rutas).
import * as T from 'three';
import { TOMA } from './gestos.js';
import { montar as monta } from './montar.js';
import { letrero, sobre } from './letrero-tv.js';
import { letreroDelPrado } from './letrero-prado.js';
import { mate } from './materiales.js';

export async function montar(lienzo, op) {
  const antes = op.alArmar;
  let armado;
  op.alArmar = (a) => { armado = a; antes?.(a); };
  const v = await monta(lienzo, op);
  // El letrero de la versión B se planta al pedirlo; `pinta` va con el reloj de la escena.
  let puesto;
  const planta = () => { if (!puesto) { puesto = letrero(armado); const b = armado.e.onBeforeRender; armado.e.onBeforeRender = (...q) => { b?.(...q); puesto.pinta(performance.now() / 1000); }; } return puesto; };
  // El cartero de la plaza, a su tamaño y donde esté: cuando el renglón dice la última compra, se vuelve hacia quien mira, levanta su carta y saluda.
  // Ocho segundos después sigue con lo suyo.
  let quiere = 0, va = 0, antesT = 0, desde = -99, base = 0, dejo = NaN, carta, suyo = 1;
  const el = armado.osos.todos.find((s) => s.quien === 'cartero'), hace = (t, s) => {
    const h = s.hace(t, s), dt = Math.min(0.1, Math.max(0, t - antesT));
    antesT = t;
    if (desde < 0) desde = t;
    if (t - desde > 8) quiere = 0;
    if (s.obj.rotation.y !== dejo) base = s.obj.rotation.y; // su guion lo puso donde va
    va += Math.sign(quiere - va) * Math.min(Math.abs(quiere - va), dt / 0.9);
    const k = va * va * (3 - 2 * va), ojo = armado.cam.position, p = s.obj.position;
    let a = (Math.atan2(ojo.x - p.x, ojo.z - p.z) - base) % 6.2832;
    if (a > Math.PI) a -= 6.2832; else if (a < -Math.PI) a += 6.2832;
    dejo = s.obj.rotation.y = base + a * k;
    carta.scale.setScalar(Math.max(1e-4, k * 9.5));
    s.suelto.scale.setScalar(Math.max(1e-4, suyo * (1 - k))); // la carta de siempre la cambia por esta, que se ve de lejos
    if (va < 0.001 && !quiere) { s.suple = undefined; dejo = NaN; return h; }
    return { ...h, manos: [k > 0.02 ? undefined : h.manos?.[0], [TOMA.vaso, TOMA.pregon, k]], saluda: k, brazo: -1, mece: (h.mece ?? 0) * (1 - k) + 0.5 * k * Math.sin(t * 2.2), gira: (h.gira ?? 0) * (1 - k), cielo: 0.25 * k };
  };
  window.__cartero = (si) => { quiere = si ? 1 : 0; desde = -99; if (!si || !el?.obj.visible || el.suple) return;
    if (!carta) { carta = new T.Mesh(sobre(3.3, 2.2), mate({}, {})); el.da(1, carta, TOMA.pregon); carta.position.set(0, 9, 3); }
    suyo = el.suelto.scale.x;
    el.suple = hace;
  };
  let pr;
  Object.defineProperty(window, '__prado', { configurable: true, get: () => (pr ??= letreroDelPrado(armado)) }); // la B pulida: se planta al pedirla
  Object.assign(window, { __valle: v, __armado: armado, __T: T });
  Object.defineProperty(window, '__letrero', { configurable: true, get: planta });
  return v;
}
