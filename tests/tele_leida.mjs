// (680) Lo que se lee en la tele cuando no hay valle en 3D: el saldo, la hora con el precio y lo que se turna. Lo usan test_ui, tele_despejada y la_foto_fija.

/**
 * Nada de eso toca el sendero (muestras del trazo cada 4 px; en la foto del reino, los puntos de su camino), «Tú», los rótulos, los hitos ni los botones, no se monta en otra
 * cosa ni se sale de la pantalla.
 * @param {import('playwright').Page} p
 * @param {boolean} [todos] con cada turno de media hora, no solo con el que toca
 * @returns {Promise<{ fallos: string[], vistas: string[], etiquetas: number, dichos: string[], turno: string, fija: string, txt: string }>}
 */
export const sinTapar = (p, todos = false) => p.evaluate(async (todos) => {
  const raiz = document.documentElement, q = (/** @type {string} */ s) => /** @type {HTMLElement} */ (document.querySelector(s)), suyo = (/** @type {string} */ m) => import(`/${m}.js?${document.querySelector('link[href^="/estado.js"]')?.getAttribute('href')?.split('?')[1]}`);
  const vis = (/** @type {HTMLElement | null} */ e) => e && !e.hidden && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && Number(getComputedStyle(e).opacity) > 0;
  /** @type {number[][]} */
  const pts = [], camino = /** @type {SVGPathElement | null} */ (document.querySelector('#montana #m-sendero')), m = camino?.getScreenCTM();
  if (raiz.hasAttribute('data-fija')) {
    const { CAMINO } = await suyo('foto-camino'), e = q('#montana'), r = e.getBoundingClientRect(), [x, y] = e.style.backgroundPosition.split(' ').map(Number.parseFloat), [w, h] = e.style.backgroundSize.split(' ').map(Number.parseFloat);
    for (const [a, b] of CAMINO[innerWidth >= innerHeight ? 'ancha' : 'alta'].camino) pts.push([r.x + x + (a / 1000) * w, r.y + y + (b / 1000) * h]);
  } else if (camino && m) for (let l = 0; l <= camino.getTotalLength(); l += 4) { const o = camino.getPointAtLength(l); pts.push([m.a * o.x + m.c * o.y + m.e, m.b * o.x + m.d * o.y + m.f]); }
  const marcas = [...document.querySelectorAll('#montana #m-etiquetas > *, #montana #m-yo .yo-anillo, #montana .campo .campo-ico, #montana .campo .banderin, .ff-yo')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
  // «Salir» y sus dos vecinos solo se ven tras mover el ratón (opacidad 0 en reposo), pero su sitio es fijo: no cuenta `vis`.
  const botones = ['tv-salir', 'tv-visitas', 'tv-album'].map((id) => /** @type {[string, DOMRect]} */ ([id, q(`#${id}`).getBoundingClientRect()]));
  const cruza = (/** @type {DOMRect} */ a, /** @type {DOMRect} */ b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top, fallos = new Set(), /** @type {string[]} */ dichos = [];
  const turno = () => q('#tv-turno > :last-child');
  /** @type {string[]} */
  let vistas = [];
  const mira = () => {
    for (const x of turno()?.getAnimations() ?? []) x.finish(); // donde queda, no mientras entra
    const l = [['saldo', '#s-saldo-v'], ['fija', '#tv-fija'], ['turno', '#tv-turno']].filter(([, s]) => vis(q(s))).map(([id, s]) => ({ id, r: (id === 'turno' ? turno() : q(s)).getBoundingClientRect() }));
    vistas = l.map((o) => o.id);
    // (686) Con el letrero en foto, las letras caben en sus tablas y es él quien no tapa nada: se mide sin el aire que lleva alrededor.
    if (raiz.dataset.tvDatos === 'foto') {
      const e = getComputedStyle(q('.escena > .saldo'), '::before'), [x, y, w, h] = [e.left, e.top, e.width, e.height].map(Number.parseFloat), tabla = { fija: [0.194, 0.931, 0.293, 0.573], turno: [0.2, 0.924, 0.602, 0.882] };
      for (const { id, r } of l) if (id in tabla) { const [a, b, c, d] = tabla[/** @type {'fija' | 'turno'} */ (id)]; if (r.left < x + a * w - 1 || r.right > x + b * w + 1 || r.top < y + c * h - 2 || r.bottom > y + d * h + 2) fallos.add(`${id} se sale de su tabla (${turno().textContent})`); }
      if (y + h > innerHeight * 0.955) fallos.add('el letrero cae donde muchas teles recortan');
      l.splice(1, 2, { id: 'letrero', r: new DOMRect(x + w * 0.1, y + h * 0.17, w * 0.9, h * 0.83) });
    }
    for (const [i, { id, r }] of l.entries()) {
      for (const [b, o] of botones) if (cruza(r, o)) fallos.add(`${id} sobre ${b}`);
      if (pts.some(([x, y]) => x > r.left - 6 && x < r.right + 6 && y > r.top - 6 && y < r.bottom + 6)) fallos.add(`${id} sobre el sendero`);
      if (marcas.some((o) => cruza(r, o))) fallos.add(`${id} sobre «Tú», un rótulo o un hito`);
      if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) fallos.add(`${id} fuera de la pantalla`);
      for (const o of l.slice(i + 1)) if (cruza(r, o.r)) fallos.add(`${id} sobre ${o.id}`);
    }
  };
  mira();
  if (todos) {
    const { pintaLetrero } = await suyo('tv-letrero'), de = Math.ceil(Date.now() / 60_000) * 60_000;
    for (let i = 0; i < 90; i++) {
      const dicho = turno().textContent ?? '';
      pintaLetrero(de + i * 20_000 + 1000);
      if (turno().textContent !== dicho || !i) mira();
      dichos.push(turno().textContent ?? '');
    }
    pintaLetrero();
  }
  return { fallos: [...fallos], vistas, etiquetas: marcas.length, dichos: [...new Set(dichos)], turno: turno()?.textContent ?? '', fija: q('#tv-fija').textContent ?? '', txt: `${vistas.join(', ')}${fallos.size ? `: ${[...fallos].join('; ')}` : ''}` };
}, todos);
