// La postura de un oso en un instante: grados de cada articulación (ver `muneco.js: gesto`). Es una función pura de lo que dice la
// coreografía (`calle-viva.js`): paso, gesto y fase. Un ángulo negativo lleva el brazo hacia donde mira el oso.
const { sin, cos, abs, max, floor } = Math;
/** Con qué vista se dibuja cada gesto: de perfil al andar y al darse algo; de tres cuartos cuando mira a la plaza. */
const PERFIL = new Set(['anda', 'ofrece', 'abrazo', 'silbato', 'patea']);
export const vista = (accion) => (PERFIL.has(accion) ? 'perfil' : 'tres');
export const accionDe = (a) => a.trato ?? (a.abrazo > 0.21 ? 'abrazo' : a.marcha ? 'anda' : a.gesto === 'saludo' ? 'saluda' : 'mira');

const suave = (e) => { const x = max(0, Math.min(1, e)); return x * x * (3 - 2 * x); };
const dado = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
/**
 * (437) Hacia dónde mira quien no tiene nada que hacer: casi siempre al frente y, cada tres a seis segundos, a un lado. La cabeza se
 * gira rápido, se queda un rato y parpadea en el giro, como cualquiera. Devuelve { faz: [x, y] de −1 a 1, gira: true si va girando }.
 */
export function mirada(t, n) {
  const dura = 3.2 + 2.6 * dado(n, 1), turno = t / dura + n * 0.37, j = floor(turno), p = (turno - j) * dura;
  const sitio = (i) => { const a = dado(i, n); return a < 0.4 ? [0, 0] : [(a - 0.7) * 3, (dado(i + 0.5, n) - 0.4) * 1.1]; };
  const de = sitio(j - 1), a = sitio(j), e = suave(p / 0.42);
  return { faz: de.map((v, i) => v + (a[i] - v) * e), gira: p > 0.06 && p < 0.2 && abs(a[0] - de[0]) > 0.45 };
}

/**
 * `actor`: el de `instante` · `t`: segundos · `carga`: tiene los dos brazos ocupados · `manos`: las que llevan algo ({ i, d }).
 * Devuelve la postura y, en `y`, `sx`, `sy`, cómo se mueve el cuerpo entero.
 */
export function postura(actor, t, { carga = false, manos = {} } = {}) {
  const accion = accionDe(actor), f = actor.fase, n = (actor.rol + 1) * 1.7;
  const respira = sin(t * 1.75 + n);
  const q = { y: 0, sx: 1 - 0.006 * respira, sy: 1 + 0.009 * respira, cab: 2.4 * sin(t * 0.9 + n), ramo: 4.5 * sin(t * 0.83 + n), gira: t * 128, cola: 0, oreja: (t + n * 2) % 7 < 0.24 ? -12 : 0, parpado: (t + n * 3) % 4.7 < 0.12 ? 0.1 : 1, vaiven: { i: 1.8 * respira, d: -1.8 * respira }, bz: {} };
  if (accion === 'mira' || accion === 'descanso') {
    const { faz, gira } = mirada(t, n);
    q.faz = faz; q.cab += 2.2 * faz[0];
    if (gira) q.parpado = 0.1;
  }
  const brazo = (l, a, b) => { if (!carga && !manos[l]) q.bz[l] = [a, b]; };
  // Con una mano ocupada saluda la otra.
  const libre = manos.d ? 'i' : 'd', lado = libre === 'd' ? 1 : -1;
  switch (accion) {
    case 'anda': {
      const p = sin(f);
      q.pi = { i: 27 * p, d: -27 * p };
      q.pie = { i: 14 * sin(f - 0.5), d: -14 * sin(f - 0.5) };
      q.y = -2.6 * abs(cos(f));
      q.sx = 1; q.sy = 1 - 0.018 * abs(p);
      q.cab = 2.6 * sin(2 * f - 0.6);
      q.cola = 9 * sin(f - 0.8);
      q.oreja = 5 * sin(2 * f - 1.5); // las orejas llegan un poco después que el paso
      q.lean = 2.2 + 0.9 * sin(2 * f);
      q.ramo = 5 * sin(f * 0.5 + n) - 4;
      const v = { i: -21 * p, d: 21 * p };
      for (const l of ['i', 'd']) q.vaiven[l] = carga ? 0 : manos[l] ? v[l] * 0.16 : v[l];
      break;
    }
    case 'saluda':
      brazo(libre, lado * -(132 + 6 * sin(f)), lado * -(18 + 20 * sin(f)));
      q.detras = { [libre]: true };
      q.cab = -5 * lado + 2 * sin(f); q.boca = 'risa'; q.ojos = 'feliz';
      break;
    case 'gracias':
      brazo('d', 8, 118); brazo('i', -8, -112);
      q.cab = 7; q.ojos = 'feliz';
      break;
    case 'ofrece':
      brazo('d', -62, -22); brazo('i', -54, -26);
      q.cab = 3 + 2 * sin(t * 2); q.boca = 'risa';
      break;
    case 'abrazo':
      brazo('d', -78, -14); brazo('i', -66, -24);
      q.cab = 8; q.ojos = 'feliz';
      break;
    case 'conversa':
      brazo('d', -26, -62 + 24 * sin(f)); brazo('i', 24, -58 - 22 * sin(f + 1));
      q.cab = 3 * sin(f * 0.5); q.boca = sin(f * 1.5) > 0 ? 'risa' : 'son';
      break;
    case 'canta':
      q.vaiven.i = 9 * sin(f * 2); q.cab = 6 * sin(f * 0.5); q.boca = sin(f) > -0.2 ? 'oh' : 'risa'; q.ojos = 'dormido';
      break;
    case 'palmas': {
      const c = 0.5 + 0.5 * cos(f);
      brazo('d', 6, 60 + 34 * c); brazo('i', -6, -60 - 34 * c);
      q.cab = 4 * sin(f * 0.5); q.boca = 'risa';
      break;
    }
    case 'prueba':
      brazo('d', -20, 142 + 10 * sin(f));
      q.cab = 4 + 2 * sin(f); q.ojos = 'feliz'; q.boca = sin(f) > 0 ? 'oh' : 'son';
      break;
    case 'silbato':
      brazo('d', -118 + 6 * sin(f), -14);
      q.cab = -9; q.boca = 'oh';
      break;
    case 'patea':
      q.pi = { i: 8, d: -46 }; brazo('i', -34, -20); brazo('d', 38, -10);
      q.cab = 4; q.boca = 'risa';
      break;
    case 'descanso':
      brazo('d', -10, 24); brazo('i', 10, -24);
      q.cab = 3 * sin(t * 0.7 + n);
      break;
    case 'lee': q.faz = [0.5 * sin(t * 1.6), 1]; q.cab = 8 + 1.6 * sin(f * 0.5); q.boca = sin(f) > 0.3 ? 'oh' : 'son'; break;
    default:
  }
  if (accion === 'saluda' || accion === 'gracias' || accion === 'ofrece') q.faz = [0.5, 0.1];
  if (actor.sueno) { q.faz = [0, 0.6]; q.ojos = 'dormido'; q.cab = 11 + 1.5 * respira; }
  if (actor.sorpresa) {
    q.boca = 'oh'; q.ojos = 'normal';
    brazo('d', -128 + 5 * sin(f), -20); brazo('i', 128 - 5 * sin(f), 20);
    q.detras = { i: true, d: true };
  }
  if (actor.salto) q.sx = 1 - 0.03 * max(0, Math.min(1, actor.salto));
  return q;
}
