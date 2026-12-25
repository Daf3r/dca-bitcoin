// El portón de la entrada se abre (506): al aceptar la contraseña, las dos hojas giran y se entra caminando al valle. Mientras tanto la app
// ya se va bajando, así que no se espera de más. La foto cerrada es la suma de estas tres láminas (valle3d/porton.py): al empezar no salta nada.
const raiz = document.documentElement, $ = (q) => document.querySelector(q);
const MS = 1250, HOJAS = 720, PASEO = 330, FUNDE = 400; // todo, lo que tardan las hojas, cuándo se echa a andar y lo que tarda la foto de la app en llegar
let escenario = null, llega = null;
const lista = (e) => {
  const foto = new Image();
  foto.src = getComputedStyle(e).backgroundImage.slice(5, -2);
  return foto.decode();
};

/** Baja las láminas y las deja listas, sin que se vean. */
export async function prepara() {
  if (escenario || raiz.dataset.efectos === 'ninguno') return;
  const caja = document.createElement('div');
  caja.innerHTML = '<div class="pt" aria-hidden="true"><div class="pt-paso"><i class="pt-fondo"></i><div class="pt-porton"><i class="pt-hoja"></i><i class="pt-hoja"></i><i class="pt-marco"></i></div></div></div><i class="pt-llega" aria-hidden="true"></i>';
  const [pt, alli] = /** @type {HTMLElement[]} */ ([...caja.children]);
  $('.escena').prepend(pt);
  await Promise.all([...pt.querySelectorAll('i')].map(lista));
  escenario = pt;
  if (window.libroEfectos.enTresD()) llega = alli;
}

/** (648) Con el valle en 3D la app abre con su foto de espera: el paseo acaba en ella, y al cambiar de página no se nota el corte. Se pide ya con
 * la sesión abierta, porque antes no se sirve. Si no llega a tiempo, se entra como siempre. */
async function laFoto() {
  if (!llega) return null;
  raiz.dataset.espera3d = '';
  $('.escena').after(llega); // delante del valle y detrás de la hoja, que sigue bajando
  return lista(llega).then(() => llega, () => null);
}

/** Con la sesión abierta, lo que la app pide al empezar se va bajando durante el paseo. */
export async function adelanta() {
  try {
    const pagina = new DOMParser().parseFromString(await (await fetch('/')).text(), 'text/html');
    for (const l of pagina.querySelectorAll('link[rel="modulepreload"], link[rel="stylesheet"]')) {
      const hoja = l.rel === 'stylesheet';
      document.head.append(Object.assign(document.createElement('link'), { rel: hoja ? 'preload' : l.rel, href: l.getAttribute('href'), ...(hoja && { as: 'style' }) }));
    }
  } catch { /* se bajará al llegar */ }
}

/** Pone las láminas justo encima de la foto cerrada, y dice cómo se llega andando hasta llenar la pantalla. */
function coloca(pt) {
  const e = $('.escena').getBoundingClientRect(), foto = getComputedStyle($('.escena'), '::before'), v = getComputedStyle(pt);
  const n = (k) => parseFloat(v.getPropertyValue(k)), [W, H] = [n('--pt-an'), n('--pt-al')], k = Math.max(e.width / W, e.height / H), w = W * k, h = H * k;
  const [px, py] = foto.backgroundPosition.split(' ').map((s) => parseFloat(s) / 100), [ox, oy] = foto.transformOrigin.split(' ').map(parseFloat);
  const x = (e.width - w) * px, y = (e.height - h) * py;
  Object.assign(pt.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, transform: foto.transform, transformOrigin: `${ox - x}px ${oy - y}px` });
  // El centro de la abertura, en la pantalla y en la lámina.
  const cx = w * (n('--pt-x') + n('--pt-w') / 2) / 100, cy = h * (n('--pt-y') + n('--pt-h') * .42) / 100, X = e.x + x, Y = e.y + y, vw = innerWidth, vh = innerHeight;
  for (const c of pt.querySelectorAll('.pt-fondo, .pt-porton')) c.style.transformOrigin = `${cx}px ${cy}px`;
  const s = Math.max(1.3, (vw / w) * 1.04, (vh / h) * 1.04), entre = (a, b, c) => Math.min(b, Math.max(a, c));
  // El valle crece sin dejar ver ninguna orilla; el portón pasa por los lados.
  const tx = entre(vw - (X + cx + (w - cx) * s), -(X + cx - cx * s), (vw / 2 - X - cx) * .7), ty = entre(vh - (Y + cy + (h - cy) * s), -(Y + cy - cy * s), (vh * .6 - Y - cy) * .7);
  const g = Math.min(9, 1.25 * Math.max(vw / (w * n('--pt-w') / 100), vh / (h * n('--pt-h') / 100) / 1.6));
  return { valle: `translate(${tx}px, ${ty}px) scale(${s})`, porton: `translate(${vw / 2 - X - cx}px, ${vh * .58 - Y - cy}px) scale(${g})` };
}

/** Abre y entra. Acaba solo o al tocar; sin las láminas, o sin animaciones, no hace esperar. @param {boolean} [portada] se va a la portada */
export async function abre(portada = false) {
  const pt = escenario;
  if (!pt || raiz.dataset.efectos === 'ninguno') return;
  document.activeElement?.blur();
  scrollTo({ top: 0, behavior: 'instant' });
  const { valle, porton } = coloca(pt);
  raiz.dataset.abre = '';
  const anima = (e, cuadros, o) => e.animate(cuadros, { fill: 'both', ...o }), anda = { delay: PASEO, duration: MS - PASEO, easing: 'cubic-bezier(.45, 0, .75, .75)' };
  pt.querySelectorAll('.pt-hoja').forEach((e, i) => {
    anima(e, [{ transform: 'perspective(900px) rotateY(0deg)' }, { transform: `perspective(900px) rotateY(${i ? -104 : 104}deg)` }], { duration: HOJAS, easing: 'cubic-bezier(.5, 0, .3, 1)' });
  });
  anima(pt.querySelector('.pt-fondo'), [{ transform: 'none' }, { transform: valle }], anda);
  anima(pt.querySelector('.pt-porton'), [{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .56 }, { opacity: 0, offset: .92 }, { transform: porton, opacity: 0 }], anda);
  anima(pt.querySelector('.pt-paso'), [0, -5, 0, -5, 0].map((d) => ({ transform: `translateY(${d}px)` })), anda); // dos pasos
  const lado = matchMedia('(min-width: 920px) and (min-height: 600px), (max-height: 520px) and (min-aspect-ratio: 3/2)').matches;
  // En el teléfono la hoja baja al mismo paso con que el valle llena la pantalla.
  if (lado) anima($('.login'), [{ opacity: 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out' });
  else {
    anima($('.login'), [{ transform: 'none' }, { transform: `translateY(${innerHeight - $('.login').getBoundingClientRect().top}px)` }], anda);
    anima($('#l-oso'), [{ opacity: 1 }, { opacity: 0, offset: .7 }, { opacity: 0 }], anda);
  }
  anima($('.escena .cima'), [{ opacity: 1 }, { opacity: 0 }], { duration: 380 });
  const foto = portada ? laFoto() : null;
  /** @param {number} ms */
  const hasta = (ms) => new Promise((listo) => {
    setTimeout(listo, ms);
    for (const t of ['pointerdown', 'keydown']) addEventListener(t, listo, { once: true });
  });
  // La foto sigue llegando aunque ya se esté cambiando de página: la vieja se ve hasta que la nueva pinta.
  Promise.all([foto, hasta(MS - FUNDE)]).then(([f]) => { if (f) anima(f, [{ opacity: 0 }, { opacity: 1 }], { duration: FUNDE, easing: 'ease-out' }); });
  await hasta(MS);
}
