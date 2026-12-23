// Los que están en su sitio, dentro del escenario de los osos (campamento 435): qué se mueve en cada uno y cuándo. Quién se mueve lo
// sigue diciendo el director del valle (`data-mueve`, `data-ambiente`); aquí solo se le da cuerpo. Los demás respiran y parpadean.
import { postura } from './postura-oso.js';

const { sin, cos, abs, max, min, floor, PI } = Math;
const suave = (e) => { const x = max(0, min(1, e)); return x * x * (3 - 2 * x); };
/** Cada cuánto saluda alguno de los que están de pie, y cuánto dura. */
const RUEDA = 180 / PI / (15.5 * 0.088 * 0.82), SALUDO = { cada: 11, dura: 2.6 };
/** A quién le toca saludar ahora (o -1) y con cuánta fuerza. */
export function turnoDeSaludo(n, t) {
  if (!n) return [-1, 0];
  const i = floor(t / SALUDO.cada), x = t - i * SALUDO.cada;
  return x > SALUDO.dura ? [-1, 0] : [(i * 7 + 3) % n, suave(x / 0.4) * suave((SALUDO.dura - x) / 0.5)];
}

/**
 * La postura de una figura quieta y, en `caja`, lo que se mueve entera: { x, y (en unidades de vecino), giro (grados), pivote (altura
 * del giro, en unidades de vecino), alfa }. `peso`: cuánto del gesto se ve (0 a 1). `mueve`: el actor principal del valle ahora.
 */
export function vidaQuieta(v, parte, muneco, n, t, { mueve = '', ambiente = '', saludo = 0, charla = null } = {}) {
  const q = postura({ rol: n, fase: t * 5, tipo: v.t }, t, muneco), caja = { x: 0, y: 0, giro: 0, pivote: 0, alfa: 1 };
  q.cab *= 0.4; q.ramo *= 0.45; q.gira = 0; q.boca = q.ojos = undefined; q.peso = 0;
  const toca = Boolean(v.actor) && mueve === v.actor;
  if (parte.rueda || parte.gesto === 'pedalea') {
    const ida = v.anda?.ida ?? 0;
    if (toca && ida) { // de una punta a la otra y de vuelta; después descansa
      const p = (t % 40) / 40, va = p < 0.11 ? suave(p / 0.11) : p < 0.115 ? 1 : p < 0.225 ? 1 - suave((p - 0.115) / 0.11) : 0;
      caja.x = va * ida;
      caja.vuelta = p >= 0.1125 && p < 0.225;
      q.gira = abs(va * ida) * RUEDA / v.k; // lo que rueda es lo que avanza
      const pie = 15 * sin(q.gira * PI / 180);
      q.pi = { i: -34 + pie, d: -34 - pie };
    } else q.pi = { i: -30, d: -44 };
    return { q, caja };
  }
  if (parte.cuelga && toca && (v.actor === 'hamaca' || v.actor === 'mece')) {
    caja.giro = 5.5 * sin(t * (v.actor === 'hamaca' ? 1.7 : 1.3)); caja.pivote = v.giro ?? 0;
  } else if (toca && v.actor === 'pelota') { // tres botes, rueda a un lado y vuelve
    const p = (t % 9) / 9, bote = (a, b, h) => (p >= a && p < b ? h * sin(PI * (p - a) / (b - a)) : 0);
    caja.y = -2.4 * (bote(0, 0.08, 1) + bote(0.08, 0.15, 0.6) + bote(0.15, 0.21, 0.3) + bote(0.62, 0.7, 0.8));
    caja.x = 2.4 * suave((p - 0.21) / 0.1) * (1 - suave((p - 0.6) / 0.08));
    caja.giro = caja.x * 60;
  } else if (toca && v.actor === 'chispea') caja.alfa = 0.78 + 0.22 * sin(t * 9) * sin(t * 5.3);
  if (parte.quieta) return { q, caja };
  // (437) De pie, el peso pasa de un pie al otro muy despacio.
  if (!parte.sentado && !parte.gesto && !parte.cuelga && !v.actor && !v.ronda) caja.giro = 0.9 * sin(t * 0.55 + n * 1.9);

  if (v.ronda && (mueve === 'barre' || mueve === 'pelota')) { caja.giro = 2.6 * sin(t * 1.5); q.cab += 2 * sin(t * 1.5 - 0.6); }
  if (toca && parte.gesto === 'barre') {
    const s = sin(t * 2.5);
    q.bz = { d: [-44 + 9 * s, -26 + 5 * s], i: [-12 + 7 * s, -62] }; q.cosa = 13 * s; q.peso = 1; q.cab += 2 * s;
  } else if (toca && parte.gesto === 'brinda') {
    const e = suave((sin(t * 1.9) + 0.2) * 1.2);
    q.bz = { d: [-112 - 22 * e, -30 + 12 * e] }; q.peso = 1; q.boca = 'risa';
  } else if (toca && parte.gesto === 'palmea') {
    const c = 0.5 + 0.5 * cos(t * 6.3);
    q.bz = { d: [-10, 58 + 22 * c], i: [12, -58 - 22 * c] }; q.peso = 1;
  } else if (ambiente.includes('estrellitas') && /^oseznoLuz/.test(v.t)) q.gira = t * 26;
  else if (saludo > 0) {
    q.bz = { d: [-(134 + 7 * sin(t * 7)), -(18 + 19 * sin(t * 7))] }; q.peso = saludo; q.detras = saludo > 0.45 ? { d: true } : undefined; q.boca = 'risa';
  }
  // `charla`: { lado: dónde está el otro en el dibujo, habla, fuerza }. Se miran; uno habla y el otro asiente.
  if (charla && !(saludo > 0)) {
    const { lado, habla, fuerza } = charla, faz = q.faz ?? [0, 0];
    q.faz = [faz[0] + (0.95 * lado - faz[0]) * fuerza, faz[1] + (0.05 - faz[1]) * fuerza];
    q.cab += fuerza * (3 * lado + (habla ? 1.6 * sin(t * 5) : 2.4 * max(0, sin(t * 3.4))));
    if (habla && fuerza > 0.6) q.boca = sin(t * 11) + sin(t * 7.3) > 0 ? 'risa' : 'son';
  }
  return { q, caja };
}
/** (437) Los que están juntos platican por turnos, una pareja a la vez: [pareja, cuál de los dos habla, con cuánta fuerza]. */
const CHARLA = { cada: 9, dura: 6 };
export function turnoDeCharla(n, t) {
  if (!n) return [-1, 0, 0];
  const i = floor(t / CHARLA.cada), x = t - i * CHARLA.cada;
  return x > CHARLA.dura ? [-1, 0, 0] : [(i * 5 + 2) % n, floor(x / 2) % 2, suave(x / 0.45) * suave((CHARLA.dura - x) / 0.45)];
}
/** ¿Puede saludar? Un oso de pie, de frente y con la mano derecha libre. */
export const saludaSolo = (v, parte, muneco) => !parte.quieta && !parte.rueda && !parte.gesto && !parte.sentado && parte.vista === 'tres' && !muneco.manos.d && !muneco.lleno && !v.hilo && !v.actor;
