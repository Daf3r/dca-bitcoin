// Pone uno de los tres bocetos encima de la tele de verdad. Se ejecuta dentro de la página (bocetos.mjs): `pon(version)` y luego `muestra(turno)`.
// Los datos son los que ya tiene la app: aquí no se inventa ninguno. Los textos van en la voz del libro, como el resto de la tele.
export async function pon(version, css) {
  const m = (n) => performance.getEntriesByType('resource').map((r) => r.name).find((x) => x.includes(n));
  const [{ S, R }, L, tv] = await Promise.all(['/estado.js', '/lib.js', '/tv.js'].map((n) => import(m(n))));
  const hoja = new CSSStyleSheet();
  hoja.replaceSync(css);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, hoja];
  const raiz = document.documentElement, escena = document.querySelector('.escena'), caja = Object.assign(document.createElement('div'), { id: 'boceto' });
  document.querySelector('#boceto')?.remove();
  raiz.dataset.boceto = version;
  escena.append(caja);
  const el = (tag, clase, ...que) => { const e = document.createElement(tag); if (clase) e.className = clase; e.append(...que); return e; };
  const b = (t) => el('b', 'mo', t), sats = (n) => L.entero(n), { h, m: min } = tv.horaReloj(), hora = L.textoReloj(h, min);
  const precio = L.usd0(S.precio), vale = L.usd((R.sats * S.precio) / 1e8), u = R.items?.at(-1), signo = u?.tipo === 'venta' ? '−' : '+';
  const cima = L.escalaMontana(R.sats, 3).campos.at(-1), DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const cuando = (f) => { const [a, me, d] = f.split('-').map(Number), hace = Math.round((Date.parse(window.libroCielo.dia()) - Date.parse(f)) / 864e5); return hace > 0 && hace < 7 ? `el ${DIAS[new Date(Date.UTC(a, me - 1, d)).getUTCDay()]}` : hace === 0 ? 'hoy' : `el ${L.fechaCorta(f)}`; };
  const datos = { sats: sats(R.sats), hora: hora.hora, ap: hora.sufijo, precio, vale, ultimo: u ? `${signo}${sats(u.sats)}` : '', cuando: u ? cuando(u.fecha) : '', falta: sats(cima - R.sats), cima: L.nombreHito(cima), costo: L.usd(R.inv ?? 0), bloque: document.querySelector('#tvred-v')?.textContent, hace: document.querySelector('#tvred-t')?.textContent };
  /** El tamaño más grande con el que cabe en `ancho` (partes de la pantalla), con un tope. */
  const ajusta = (p, ancho, tope) => { p.style.fontSize = `calc(${tope} * var(--u))`; const w = p.getBoundingClientRect().width, cabe = innerWidth * ancho; if (w > cabe) p.style.fontSize = `calc(${(tope * cabe) / w} * var(--u))`; };
  const saldo = () => el('p', 'b-saldo', el('b', 'mo', datos.sats), el('em', '', 'sats'));
  const suave = (e, a, z, ms) => (raiz.dataset.efectos === 'ninguno' ? (Object.assign(e.style, z), Promise.resolve()) : e.animate([a, z], { duration: ms, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' }).finished);

  if (version === 'a') {
    const p = saldo(), linea = el('p', 'a-turno');
    for (const n of p.querySelectorAll('b')) n.style.fontWeight = 'inherit';
    caja.append(el('div', 'b-a', el('p', 'a-hora', b(hora.hora), el('small', '', hora.sufijo), el('i'), el('small', '', 'BTC'), b(precio)), p, linea));
    ajusta(p, 0.36, 158);
    const TURNOS = {
      vale: () => ['Hoy valen ', b(vale)],
      ultimo: () => ['Última compra: ', b(`${datos.ultimo} sats`), `, ${datos.cuando}`],
      falta: () => ['Faltan ', b(datos.falta), ` para ${datos.cima}`],
      bloque: () => ['Último bloque: ', b(datos.bloque), `, ${datos.hace?.replace('llegó ', '')}`],
    };
    window.muestra = (k, ms = 700) => {
      const antes = linea.firstElementChild;
      raiz.toggleAttribute('data-rotula', k === 'falta');
      if (antes) suave(antes, { opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-0.35em)' }, ms * 0.7).then(() => antes.remove());
      if (!TURNOS[k]) return;
      const s = el('span', '', ...TURNOS[k]());
      s.style.opacity = '0';
      linea.append(s);
      setTimeout(() => suave(s, { opacity: 0, transform: 'translateY(0.35em)' }, { opacity: 1, transform: 'none' }, ms), antes ? ms * 0.55 : 0);
    };
  }
  if (version === 'b') {
    const p = saldo();
    for (const n of p.querySelectorAll('b')) n.style.fontWeight = 'inherit';
    caja.append(el('div', 'b-b', p));
    ajusta(p, 0.36, 170);
    window.__letrero.pon({ hora: `${hora.hora}`, ap: hora.sufijo, precio, vale, compra: `${datos.ultimo} sats`, cuando: datos.cuando });
  }
  if (version === 'c') {
    const capa = el('div', 'b-c'), txt = el('div', 'c-txt');
    capa.append(txt);
    caja.append(capa);
    const U = innerWidth / 1920;
    // Cada dato, su lugar en la pantalla y el velo que lo sostiene. `n`: el tope de la cifra; `w`, lo más ancho que puede ser.
    const T = {
      saldo: { k: '', v: [datos.sats, el('em', '', 'sats')], p: '', n: 300, w: 0.86, en: { left: '7vw', top: '11vh' } },
      hora: { k: '', v: [hora.hora, el('small', '', hora.sufijo)], p: L.fechaEscrita(window.libroCielo.dia(), window.libroCielo.dia()), n: 260, w: 0.5, en: { right: '7vw', top: '13vh' }, der: 1 },
      precio: { k: 'Un bitcoin', v: [precio], p: '', n: 270, w: 0.55, en: { left: '7vw', top: '10vh' } },
      ultimo: { k: 'La última compra', v: [datos.ultimo, el('em', '', 'sats')], p: `${datos.cuando[0].toUpperCase()}${datos.cuando.slice(1)}`, n: 190, w: 0.5, en: { left: '7vw', top: '12vh' } },
    };
    window.muestra = (k, ms = 1800, op = {}) => {
      if (!k) return suave(capa, { opacity: 1 }, { opacity: 0 }, ms * 0.6);
      const q = { ...T[k], ...op }, v = el('p', 'c-v mo', ...q.v);
      txt.removeAttribute('style');
      Object.assign(txt.style, q.en, { textAlign: q.der ? 'right' : 'left' });
      txt.replaceChildren(...(q.k ? [el('p', 'c-k', q.k)] : []), v, ...(q.p ? [el('p', 'c-p', q.p)] : []));
      ajusta(v, q.w, q.n);
      capa.dataset.tinta = q.tinta ?? (raiz.dataset.cielo === 'noche' ? 'clara' : '');
      capa.style.setProperty('--velo', q.velo ?? 'none');
      return suave(capa, { opacity: 0, transform: `scale(1.015) translateY(${8 * U}px)` }, { opacity: 1, transform: 'none' }, ms);
    };
  }
  await document.fonts.ready;
  return datos;
}
