// (606) Pesca en la laguna: qué puede salir, las reglas del minuto y lo que ya salió. Aquí no se dibuja nada: el valle en 3D
// (`valle3d/fuente/pesca.js`) hace correr la partida con su reloj y enseña lo que diga. No sabe nada del libro.

/**
 * `pica`: qué tan seguido sale. `tarde`: pica mucho más al caer el sol y de madrugada. `pista`: lo que se lee mientras no ha salido.
 * @type {Record<string, { nombre: string, dice: string, pista: string, pica: number, tarde?: boolean, nada?: false }>}
 */
export const PIEZAS = {
  mojarra: { nombre: 'Una mojarra', dice: 'La que más pica. Rayada y terca.', pista: 'Es la que más pica.', pica: 30 },
  plateada: { nombre: 'Una plateada', dice: 'Chiquita y rápida. Anda siempre en grupo.', pista: 'Es la más pequeña de la laguna.', pica: 18 },
  tilapia: { nombre: 'Una tilapia', dice: 'Gorda y tranquila. Ni se enteró.', pista: 'Es rosada y no tiene prisa.', pica: 15 },
  guapote: { nombre: 'Un guapote', dice: 'El tigre de la laguna. Dobló la caña.', pista: 'Es el más grande y tiene manchas de tigre.', pica: 8 },
  bagre: { nombre: 'Un bagre', dice: 'Tiene bigotes, como el pescador.', pista: 'Tiene bigotes y prefiere la tarde.', pica: 4, tarde: true },
  camaron: { nombre: 'Un camarón de río', dice: 'Salió de espaldas y muy enojado.', pista: 'Tiene antenas y nada hacia atrás.', pica: 8 },
  cangrejo: { nombre: 'Un cangrejo', dice: 'No picó: se agarró del hilo y no lo suelta.', pista: 'Camina de lado.', pica: 8 },
  dorada: { nombre: 'La mojarra dorada', dice: 'Dicen que solo hay una. Hoy fue tu día.', pista: 'Solo hay una, y casi nadie la ha visto.', pica: 2.5 },
  bota: { nombre: 'Una bota', dice: 'Izquierda, número 44. ¿Dónde estará la otra?', pista: 'No es un pez.', pica: 11, nada: false },
  otrabota: { nombre: 'La otra bota', dice: 'La derecha, con su hierba. Ya está el par.', pista: 'Aparece después de la primera.', pica: 11, nada: false },
};
export const IDS = Object.keys(PIEZAS);

// ── La partida ──
export const DURA = 60;
/** Lo que dura cada fase, en segundos; [de, a] cuando cambia de una vez a otra. `muerde` es el rato que hay para jalar. */
export const FASES = { lista: Infinity, lanza: 1, espera: [1.1, 3.1], tantea: [0.9, 1.9], muerde: 1.6, escapa: 1, vacio: 1.25, sale: 4.4, fin: Infinity };
/** Las fases en que tocar hace algo. */
const TOCA = { lista: 'lanza', espera: 'vacio', tantea: 'vacio', muerde: 'sale' };

/** Qué hay en el anzuelo. Lo que aún no ha salido pica un poco más; la segunda bota, solo si ya salió la primera. */
export function quePica(azar, h, tiene) {
  const tarde = h >= 16.5 || h < 7, van = IDS.filter((id) => id !== 'otrabota' || tiene('bota'));
  const peso = (id) => PIEZAS[id].pica * (PIEZAS[id].tarde && tarde ? 5 : 1) * (tiene(id) ? 1 : 1.5) * (id === 'bota' && tiene('otrabota') ? 0.5 : 1);
  let u = azar() * van.reduce((s, id) => s + peso(id), 0);
  for (const id of van) { u -= peso(id); if (u < 0) return id; }
  return 'mojarra';
}
/**
 * Un minuto de pesca. Empieza a contar con el primer lance y, si algo ya picó cuando se acaba, deja sacarlo.
 * @param {{ azar?: () => number, h?: number, vistas?: Record<string, string>, alCambiar?: (fase: string) => void }} [de]
 */
export function partida({ azar = Math.random, h = 12, vistas = {}, alCambiar = () => {} } = {}) {
  const entre = ([a, b]) => a + (b - a) * azar();
  const p = {
    fase: 'lista', /** Segundos en esta fase, y los que dura. */ u: 0, dura: Infinity, queda: DURA, lances: 0,
    /** Dónde cae la boya y por dónde llega el pez, de 0 a 1. */ lado: 0.5, llega: 0.5, pieza: '', /** Lo que salió, en orden. @type {string[]} */ saco: [], /** Lo que no había salido nunca. @type {string[]} */ nuevas: [],
    /** Tocar: lanza, jala o, si es muy pronto, espanta al pez. Devuelve si hizo algo. */
    toca() {
      const va = TOCA[p.fase];
      if (!va) return false;
      if (va === 'lanza') { p.lances++; p.lado = azar(); }
      if (va === 'sale') {
        p.pieza = quePica(azar, h, (id) => Boolean(vistas[id]) || p.saco.includes(id));
        if (!vistas[p.pieza] && !p.saco.includes(p.pieza)) p.nuevas.push(p.pieza);
        p.saco.push(p.pieza);
      }
      entra(va);
      return true;
    },
    pasa(dt) {
      p.u += dt;
      if (p.lances && p.fase !== 'fin') p.queda = Math.max(0, p.queda - dt);
      if (!p.queda && ['lista', 'espera', 'tantea', 'escapa'].includes(p.fase)) return entra('fin');
      if (p.u < p.dura) return;
      entra({ lanza: 'espera', espera: 'tantea', tantea: 'muerde', muerde: 'escapa', escapa: 'espera', vacio: p.queda ? 'lista' : 'fin', sale: p.queda ? 'lista' : 'fin' }[p.fase]);
    },
    /** Se deja a medias. */
    acaba() { if (p.fase !== 'fin') entra('fin'); },
  };
  function entra(f) {
    const d = FASES[f];
    Object.assign(p, { fase: f, u: 0, dura: Array.isArray(d) ? entre(d) : d });
    if (f === 'espera') p.llega = azar();
    alCambiar(f);
  }
  return p;
}

// ── Lo que ya salió: la primera fecha de cada cosa, y solo en este aparato ──
const CLAVE = 'libro.pesca';
/** @type {Record<string, string> | null} */
let salieron = null;
/** @returns {Record<string, string>} */
export function pescados() {
  if (salieron) return salieron;
  salieron = {};
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
    for (const id of IDS) if (typeof d?.[id] === 'string' && /^\d{4}-\d\d-\d\d$/.test(d[id])) salieron[id] = d[id];
  } catch { /* sin almacenamiento vale para esta visita */ }
  return salieron;
}
/** Queda en el cuaderno, si no estaba. @param {string} id @param {string} f AAAA-MM-DD */
export function apunta(id, f) {
  const v = pescados();
  if (!PIEZAS[id] || v[id]) return;
  v[id] = f;
  try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch { /* queda mientras la app esté abierta */ }
}
