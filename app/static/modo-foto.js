// (476) El modo foto del Modo ambiental, con el valle en 3D: todos se quedan quietos, se mueven la cámara y la luz, se elige el formato y se guarda.
// La foto es solo el paisaje: ni cifras, ni letreros, ni nada de la página. Se hace en este aparato y no se manda a ningún lado.
import { sinMovimiento } from './movimiento.js';
import { relojDe } from './viaje.js';

const cielo = window.libroCielo, TOPE = 3840;
const LUGARES = [['portada', 'El valle'], ['plaza', 'La plaza'], ['escuela', 'La escuela'], ['tu', 'El camino'], ['cumbre', 'La cumbre'], ['milpa', 'La milpa'], ['laguna', 'La laguna'], ['tren', 'El tren']];
/** El tamaño de esta pantalla en puntos de verdad, si va en ese sentido; si no, el de costumbre. */
function dePantalla(acostada, [an, al]) {
  const k = devicePixelRatio || 1, w = Math.round(screen.width * k), h = Math.round(screen.height * k);
  if (w > h !== acostada || Math.min(w, h) < 700) return [an, al];
  const baja = Math.min(1, TOPE / Math.max(w, h));
  return [Math.round(w * baja), Math.round(h * baja)];
}
/** El marco más grande de esa forma que cabe en el hueco: [izquierda, arriba, ancho, alto]. */
export function marcoEn([an, al], [x0, y0, x1, y1]) {
  const w = Math.min(x1 - x0, ((y1 - y0) * an) / al), h = (w * al) / an;
  return [(x0 + x1 - w) / 2, (y0 + y1 - h) / 2, w, h];
}

const nuevo = (t, d = {}, ...h) => { const e = Object.assign(document.createElement(t), d); e.append(...h); return e; };
const trazo = (d) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${d}"/>`; return s; };

/** @param {{ tres: () => any, abre: HTMLElement, alVolver: () => void, avisar: (t: string) => void, alAbrir: () => void }} op */
export function camaraDeFotos({ tres, abre, alVolver, avisar, alAbrir }) {
  const raiz = document.documentElement, FORMATOS = [['Monitor', dePantalla(true, [1920, 1080])], ['Teléfono', dePantalla(false, [1170, 2532])], ['Cuadrada', [2048, 2048]], ['Postal', [2400, 1600]]];
  let cual = innerWidth >= innerHeight ? 0 : 1, marco = [0, 0, 1, 1], abierto = false, guardando = false;
  /** @type {any} */
  let foto = null;
  const cierra = nuevo('button', { type: 'button', title: 'Cerrar', id: 'ac-cerrar' }, trazo('M6 6l12 12M6 18 18 6'));
  cierra.setAttribute('aria-label', 'Cerrar el modo foto');
  const formatos = nuevo('div', { className: 'ac-fila', id: 'ac-formatos' }, ...FORMATOS.map(([n, [a, b]], i) => { const x = nuevo('button', { type: 'button' }, nuevo('span', { textContent: n }), nuevo('small', { textContent: `${a} × ${b}` })); x.dataset.i = String(i); return x; }));
  const lugares = nuevo('div', { className: 'ac-fila', id: 'ac-lugares' }, ...LUGARES.map(([k, n]) => { const x = nuevo('button', { type: 'button', textContent: n }); x.dataset.k = k; return x; }));
  const luz = nuevo('input', { type: 'range', id: 'ac-luz', min: '0', max: '23.75', step: '0.25' });
  luz.setAttribute('aria-label', 'La luz de la foto');
  const guarda = nuevo('button', { type: 'button', id: 'ac-guarda' }, trazo('M12 4v11M7 11l5 5 5-5M5 20h14'), nuevo('span', { textContent: 'Guardar foto' })), manda = nuevo('button', { type: 'button', id: 'ac-manda', textContent: 'Compartir' });
  for (const [f, t] of [[formatos, 'Formato de la foto'], [lugares, 'Desde dónde mirar']]) { f.setAttribute('role', 'group'); f.setAttribute('aria-label', t); }
  const caja = nuevo('section', { id: 'am-camara', hidden: true },
    nuevo('div', { className: 'av-cab' }, nuevo('h2', { id: 'ac-t', textContent: 'Modo foto' }), nuevo('p', { id: 'ac-pista', textContent: matchMedia('(pointer: coarse)').matches ? 'Un dedo gira, dos acercan' : 'Arrastra para girar, rueda para acercar' }), cierra),
    lugares, formatos, nuevo('div', { className: 'av-pie' }, guarda, luz, manda));
  caja.setAttribute('aria-labelledby', 'ac-t');
  const vista = nuevo('div', { id: 'am-marco', tabIndex: 0, hidden: true }), rayo = nuevo('i', { id: 'am-rayo' });
  vista.setAttribute('role', 'group');
  vista.setAttribute('aria-label', 'Encuadre. Flechas para girar, más y menos para acercar');
  document.querySelector('main').append(vista, rayo, caja);
  manda.hidden = !navigator.canShare?.({ files: [new File([''], 'a.jpg', { type: 'image/jpeg' })] });

  function encuadra() {
    if (!abierto) return;
    const [an, al] = foto.caja(), aire = Math.min(28, an * 0.04), izq = caja.getBoundingClientRect().left, deLado = izq > an / 3; // acostado, el mando va a la derecha
    marco = marcoEn(FORMATOS[cual][1], deLado ? [aire, aire / 2, izq - aire / 2, al - aire / 2] : [aire, aire, an - aire, al - caja.offsetHeight - 14 - aire]);
    const s = vista.style;
    [s.left, s.top, s.width, s.height] = marco.map((v) => `${v.toFixed(1)}px`);
    for (const b of formatos.children) b.setAttribute('aria-pressed', String(Number(/** @type {HTMLElement} */ (b).dataset.i) === cual));
  }
  const marcaLugar = (k) => { for (const b of lugares.children) b.setAttribute('aria-pressed', String(/** @type {HTMLElement} */ (b).dataset.k === k)); };
  const diceLuz = () => luz.setAttribute('aria-valuetext', relojDe(Number(luz.value)));
  /** La foto, en un archivo. */
  async function hace() {
    const [a, b] = FORMATOS[cual][1], datos = await foto.retrata(a, b, marco);
    if (!datos) throw new Error('sin foto');
    if (!sinMovimiento()) { rayo.removeAttribute('data-ver'); void rayo.offsetWidth; rayo.setAttribute('data-ver', ''); }
    return new File([datos], `valle-${cielo.dia()}-${a}x${b}.jpg`, { type: 'image/jpeg' });
  }
  async function entrega(como) {
    if (guardando) return;
    guardando = true;
    try {
      const f = await hace();
      if (como === 'manda') await navigator.share({ files: [f] });
      else {
        const url = URL.createObjectURL(f), a = nuevo('a', { href: url, download: f.name });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
        avisar('Foto guardada');
      }
    } catch (e) {
      if (e?.name !== 'AbortError') avisar('No se pudo guardar la foto');
    } finally { guardando = false; }
  }
  // La cámara se coge al arrastrar o con la rueda sobre el valle; tocar sin mover no hace nada.
  const coge = () => { if (abierto) { foto.suelta(); marcaLugar(''); } };
  const tecla = (e) => {
    const g = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04], '+': [0, 0, 0.93], '=': [0, 0, 0.93], '-': [0, 0, 1.07] }[e.key];
    if (!g) return;
    e.preventDefault();
    foto.gira(...g);
    marcaLugar('');
  };
  function muestra(si, foco = false) {
    if (si === abierto || (si && !tres())) return;
    abierto = si;
    caja.hidden = vista.hidden = !si;
    abre.setAttribute('aria-expanded', String(si));
    raiz.toggleAttribute('data-am-foto', si);
    if (si) {
      alAbrir();
      foto = tres().foto;
      foto.empieza();
      luz.value = String(cielo.hora());
      diceLuz();
      marcaLugar('');
      for (const t of ['pointerdown', 'wheel']) foto.lienzo.addEventListener(t, coge, { capture: true, passive: true });
      addEventListener('resize', encuadra);
      encuadra();
      if (foco) vista.focus({ preventScroll: true });
    } else {
      for (const t of ['pointerdown', 'wheel']) foto.lienzo.removeEventListener(t, coge, { capture: true });
      removeEventListener('resize', encuadra);
      alVolver();
      if (tres()) foto.acaba();
      foto = null;
      if (foco) abre.focus({ preventScroll: true });
    }
    tres()?.encuadra();
  }
  formatos.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest('button'); if (b) { cual = Number(b.dataset.i); encuadra(); } });
  lugares.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest('button'); if (b) { foto.ve(b.dataset.k); marcaLugar(b.dataset.k); } });
  luz.addEventListener('input', () => { const h = Number(luz.value); cielo.fijarHora(h); foto.luz(h); diceLuz(); });
  guarda.addEventListener('click', () => entrega('guarda'));
  manda.addEventListener('click', () => entrega('manda'));
  cierra.addEventListener('click', () => muestra(false, true));
  for (const x of [caja, vista]) x.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') muestra(false, true); else if (x === vista) tecla(e); });
  return { muestra, get abierto() { return abierto; } };
}
