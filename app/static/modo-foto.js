// (476) El modo foto del Modo ambiental, con el valle en 3D: todos se quedan quietos, se mueven la cámara y la luz, se elige el formato y se guarda.
// La foto es solo el paisaje: ni cifras, ni letreros, ni nada de la página. Se hace en este aparato y no se manda a ningún lado.
// (602) Y el clip: diez segundos en vertical, para una historia, con todos moviéndose. Lo comprime y lo arma clip.js, que se pide al elegirlo.
import { REINO } from './mapa.js';
import { sinMovimiento } from './movimiento.js';
import { relojDe } from './viaje.js';

const cielo = window.libroCielo, TOPE = 3840, CLIP = [1080, 1920], SEGUNDOS = 10, POR = 30;
const LUGARES = [['portada', 'El valle'], ['plaza', 'La plaza'], ['escuela', 'La escuela'], ['tu', 'El camino'], ['cumbre', 'La cumbre'], ['tres', 'Los hermanos'], ['milpa', REINO ? 'El trigal' : 'La milpa'], ['laguna', 'La laguna'], ['tren', 'El tren']];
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
  /** El clip: si se eligió, cómo sabe grabarlo este aparato, el que ya está hecho y si se está grabando. @type {{ si: boolean, como: any, hecho: File | null, graba: boolean, corta: boolean }} */
  const clip = { si: false, como: null, hecho: null, graba: false, corta: false };
  const cierra = nuevo('button', { type: 'button', title: 'Cerrar', id: 'ac-cerrar' }, trazo('M6 6l12 12M6 18 18 6'));
  cierra.setAttribute('aria-label', 'Cerrar el modo foto');
  const formatos = nuevo('div', { className: 'ac-fila', id: 'ac-formatos' }, ...FORMATOS.map(([n, [a, b]], i) => { const x = nuevo('button', { type: 'button' }, nuevo('span', { textContent: n }), nuevo('small', { textContent: `${a} × ${b}` })); x.dataset.i = String(i); return x; }));
  const lugares = nuevo('div', { className: 'ac-fila', id: 'ac-lugares' }, ...LUGARES.map(([k, n]) => { const x = nuevo('button', { type: 'button', textContent: n }); x.dataset.k = k; return x; }));
  const luz = nuevo('input', { type: 'range', id: 'ac-luz', min: '0', max: '23.75', step: '0.25' });
  luz.setAttribute('aria-label', 'La luz de la foto');
  const guarda = nuevo('button', { type: 'button', id: 'ac-guarda' }, trazo('M12 4v11M7 11l5 5 5-5M5 20h14'), nuevo('span', { textContent: 'Guardar foto' })), manda = nuevo('button', { type: 'button', id: 'ac-manda', textContent: 'Compartir' }), otro = nuevo('button', { type: 'button', id: 'ac-otro', textContent: 'Grabar otro', hidden: true });
  const modos = nuevo('div', { id: 'ac-modos' }, ...['Foto', 'Clip'].map((t, i) => { const x = nuevo('button', { type: 'button', textContent: t }); x.dataset.clip = String(i); return x; }));
  const avance = nuevo('div', { id: 'ac-avance', hidden: true }, nuevo('i')), dice = nuevo('p', { id: 'ac-dice', hidden: true });
  dice.setAttribute('role', 'status');
  modos.hidden = typeof VideoEncoder !== 'function';
  for (const [f, t] of [[modos, 'Qué guardar'], [formatos, 'Formato de la foto'], [lugares, 'Desde dónde mirar']]) { f.setAttribute('role', 'group'); f.setAttribute('aria-label', t); }
  const caja = nuevo('section', { id: 'am-camara', hidden: true },
    nuevo('div', { className: 'av-cab' }, nuevo('h2', { id: 'ac-t', textContent: 'Modo foto' }), modos, nuevo('p', { id: 'ac-pista', textContent: matchMedia('(pointer: coarse)').matches ? 'Un dedo gira, dos acercan' : 'Arrastra para girar, rueda para acercar' }), cierra),
    lugares, formatos, dice, avance, nuevo('div', { className: 'av-pie' }, guarda, otro, luz, manda));
  caja.setAttribute('aria-labelledby', 'ac-t');
  const vista = nuevo('div', { id: 'am-marco', tabIndex: 0, hidden: true }), rayo = nuevo('i', { id: 'am-rayo' });
  vista.setAttribute('role', 'group');
  vista.setAttribute('aria-label', 'Encuadre. Flechas para girar, más y menos para acercar');
  document.querySelector('main').append(vista, rayo, caja);
  const seManda = (nombre, type) => Boolean(navigator.canShare?.({ files: [new File([''], nombre, { type })] })), mandaFoto = seManda('a.jpg', 'image/jpeg'), mandaClip = seManda('a.mp4', 'video/mp4');
  manda.hidden = !mandaFoto;

  function encuadra() {
    if (!abierto) return;
    const [an, al] = foto.caja(), aire = Math.min(28, an * 0.04), izq = caja.getBoundingClientRect().left, deLado = izq > an / 3; // acostado, el mando va a la derecha
    marco = marcoEn(clip.si ? CLIP : FORMATOS[cual][1], deLado ? [aire, aire / 2, izq - aire / 2, al - aire / 2] : [aire, aire, an - aire, al - caja.offsetHeight - 14 - aire]);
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
      const f = clip.si ? clip.hecho : await hace();
      if (como === 'manda') await navigator.share({ files: [f] });
      else {
        const url = URL.createObjectURL(f), a = nuevo('a', { href: url, download: f.name });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
        avisar(clip.si ? 'Clip guardado' : 'Foto guardada');
      }
    } catch (e) {
      if (e?.name !== 'AbortError') avisar(clip.si ? 'No se pudo guardar el clip' : 'No se pudo guardar la foto');
    } finally { guardando = false; }
  }
  // ── (602) El clip ──
  /** Los botones dicen lo que toca: grabar, cortar, o qué hacer con el que ya está. */
  function pintaClip() {
    const { si, hecho, graba } = clip;
    for (const b of modos.children) { b.setAttribute('aria-pressed', String((/** @type {HTMLElement} */ (b).dataset.clip === '1') === si)); /** @type {HTMLButtonElement} */ (b).disabled = graba; }
    raiz.toggleAttribute('data-am-graba', graba);
    formatos.hidden = si;
    dice.hidden = !si;
    avance.hidden = !graba;
    luz.disabled = graba;
    for (const b of lugares.children) /** @type {HTMLButtonElement} */ (b).disabled = graba;
    guarda.lastElementChild.textContent = !si ? 'Guardar foto' : graba ? 'Cortar' : hecho ? 'Guardar clip' : 'Grabar 10 segundos';
    guarda.firstElementChild.replaceWith(trazo(!si || (hecho && !graba) ? 'M12 4v11M7 11l5 5 5-5M5 20h14' : graba ? 'M7 7h10v10H7Z' : 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z'));
    otro.hidden = !(si && hecho) || graba;
    manda.hidden = si ? !hecho || graba || !mandaClip : !mandaFoto;
    if (si && !graba) dice.textContent = hecho ? 'Tu clip está listo.' : 'Diez segundos en vertical, para tus historias. Solo el paisaje, sin sonido.';
  }
  /** Lo que se movió ya no es lo que se grabó: se vuelve a ofrecer grabar. */
  const olvida = () => { if (clip.hecho && !clip.graba) { clip.hecho = null; pintaClip(); } };
  async function elige(si) {
    if (clip.graba || clip.si === si) return;
    Object.assign(clip, { si, hecho: null });
    foto?.vive(si);
    pintaClip();
    encuadra();
  }
  async function rueda() {
    if (clip.graba) return;
    Object.assign(clip, { graba: true, corta: false, hecho: null });
    pintaClip();
    dice.textContent = 'Preparando…';
    const s = foto.lienzo.style, f = foto, barra = /** @type {HTMLElement} */ (avance.firstElementChild), N = SEGUNDOS * POR;
    let g = null, dicho = -1;
    barra.style.transform = 'scaleX(0)';
    try {
      const url = new URL('./clip.js', import.meta.url);
      url.search = new URL(import.meta.url).search;
      const { comoGrabar, grabadora } = await import(url.href);
      clip.como ??= await comoGrabar(CLIP[0], CLIP[1], POR);
      if (!clip.como) throw new Error('sin video');
      encuadra();
      g = grabadora(clip.como);
      // El lienzo se queda dentro del marco: se ve lo que se está grabando.
      Object.assign(s, { left: vista.style.left, top: vista.style.top, width: vista.style.width, height: vista.style.height });
      const entero = await f.rodaje({ ancho: CLIP[0], alto: CLIP[1], marco, cuadros: N, por: POR, acerca: sinMovimiento() ? 0 : 0.06 }, async (lienzo, i) => {
        if (clip.corta) return false;
        await g.cuadro(lienzo);
        barra.style.transform = `scaleX(${((i + 1) / N).toFixed(3)})`;
        const va = Math.floor(i / POR);
        if (va !== dicho) { dicho = va; dice.textContent = `Grabando: ${va} de ${SEGUNDOS} segundos`; }
      });
      if (entero && !clip.corta) clip.hecho = new File([await g.acaba()], `valle-${cielo.dia()}.mp4`, { type: 'video/mp4' });
      else g.deja();
    } catch (e) {
      g?.deja();
      console.warn('No se pudo grabar el clip.', e);
      avisar(clip.como ? 'No se pudo grabar el clip' : 'Este navegador no sabe grabar video');
    } finally {
      Object.assign(s, { left: '', top: '', width: '', height: '' });
      clip.graba = false;
      if (abierto) { pintaClip(); if (clip.hecho) guarda.focus({ preventScroll: true }); }
    }
  }
  // La cámara se coge al arrastrar o con la rueda sobre el valle; tocar sin mover no hace nada.
  const coge = () => { if (abierto && !clip.graba) { olvida(); foto.suelta(); marcaLugar(''); } };
  const tecla = (e) => {
    const g = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.04], ArrowDown: [0, 0.04], '+': [0, 0, 0.93], '=': [0, 0, 0.93], '-': [0, 0, 1.07] }[e.key];
    if (!g || clip.graba) return;
    e.preventDefault();
    olvida();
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
      /** @type {HTMLElement} */ (lugares.querySelector('[data-k="tres"]')).hidden = !foto.andan; // (681)
      luz.value = String(cielo.hora());
      diceLuz();
      marcaLugar('');
      for (const t of ['pointerdown', 'wheel']) foto.lienzo.addEventListener(t, coge, { capture: true, passive: true });
      addEventListener('resize', encuadra);
      Object.assign(clip, { si: false, hecho: null });
      pintaClip();
      encuadra();
      if (foco) vista.focus({ preventScroll: true });
    } else {
      clip.corta = true;
      clip.hecho = null;
      raiz.removeAttribute('data-am-graba');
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
  lugares.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest('button'); if (b) { olvida(); foto.ve(b.dataset.k); marcaLugar(b.dataset.k); } });
  luz.addEventListener('input', () => { const h = Number(luz.value); olvida(); cielo.fijarHora(h); foto.luz(h); diceLuz(); });
  modos.addEventListener('click', (e) => { const b = /** @type {HTMLElement} */ (e.target).closest('button'); if (b) elige(b.dataset.clip === '1'); });
  otro.addEventListener('click', () => { olvida(); guarda.focus({ preventScroll: true }); });
  guarda.addEventListener('click', () => { if (!clip.si || clip.hecho) entrega('guarda'); else if (clip.graba) clip.corta = true; else rueda(); });
  manda.addEventListener('click', () => entrega('manda'));
  cierra.addEventListener('click', () => muestra(false, true));
  for (const x of [caja, vista]) x.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') muestra(false, true); else if (x === vista) tecla(e); });
  return { muestra, get abierto() { return abierto; } };
}
