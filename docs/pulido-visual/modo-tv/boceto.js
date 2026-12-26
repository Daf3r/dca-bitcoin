// Pone uno de los bocetos encima de la tele de verdad. Se ejecuta dentro de la página (bocetos.mjs): `pon(version)`, y luego `muestra(turno)` para el
// renglón de A y de D, y `grande(cosa)` para lo que sale enorme en C y en D.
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
  // La B baja un poco la mirada, para que el letrero no quede en el borde que muchas teles recortan (un 5 % por lado).
  if (version === 'p' && window.__valle) { window.__baja = 58 / 1080; window.__tele?.ir?.('portada', 0.01); }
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

  if (version === 'a' || version === 'd') {
    const p = saldo(), linea = el('p', 'a-turno'), bloque = el('div', 'b-a', el('p', 'a-hora', b(hora.hora), el('small', '', hora.sufijo), el('i'), el('small', '', 'BTC'), b(precio)), p, linea);
    for (const n of p.querySelectorAll('b')) n.style.fontWeight = 'inherit';
    caja.append(bloque);
    ajusta(p, 0.36, 158);
    const gana = R.gan ?? (R.sats * S.precio) / 1e8 - R.inv;
    const TURNOS = {
      vale: () => ['Hoy valen ', b(vale)],
      ultimo: () => ['Última compra: ', b(`${datos.ultimo} sats`), `, ${datos.cuando}`],
      falta: () => ['Faltan ', b(datos.falta), ` sats para ${datos.cima}`],
      // Neutra: ni color ni flecha. El signo lo dice todo.
      resultado: () => ['Resultado: ', b(`${gana < 0 ? '−' : '+'}${L.usd(Math.abs(gana))}`), ` (${gana < 0 ? '−' : '+'}${Math.abs((gana / R.inv) * 100).toFixed(1)}%)`],
      bloque: () => ['Último bloque: ', b(datos.bloque), `, ${datos.hace?.replace('llegó ', '')}`],
      fecha: () => { const f = L.fechaEscrita(window.libroCielo.dia(), window.libroCielo.dia()); return [f[0].toUpperCase() + f.slice(1)]; },
    };
    window.turnos = Object.keys(TURNOS).filter((k) => u || !['vale', 'ultimo', 'compra', 'resultado'].includes(k)); // un libro sin compras no tiene qué decir de ellas
    /** Uno se va y, cuando ya casi no está, llega el otro. `ms`: lo que tarda en llegar. */
    window.muestra = (k, ms = 900) => {
      if (k && version === 'd') window.grande?.('', 1);
      const antes = linea.firstElementChild;
      raiz.toggleAttribute('data-rotula', k === 'falta');
      window.__cartero?.(k === 'ultimo');
      if (antes) suave(antes, { opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-0.3em)' }, ms * 0.7).then(() => antes.remove());
      if (!TURNOS[k]) return;
      const s = el('span', '', ...TURNOS[k]());
      s.style.opacity = '0';
      linea.append(s);
      ajusta(s, 0.36, 38);
      const espera = antes ? ms * 0.6 : 0;
      if (espera) setTimeout(() => suave(s, { opacity: 0, transform: 'translateY(0.3em)' }, { opacity: 1, transform: 'none' }, ms), espera);
      else suave(s, { opacity: 0, transform: 'translateY(0.3em)' }, { opacity: 1, transform: 'none' }, ms);
    };
    /** Se va para que la cámara vuele, y vuelve cuando ha vuelto. */
    window.reposa = (si, ms = 900) => suave(bloque, { opacity: si ? 0 : 1 }, { opacity: si ? 1 : 0 }, ms);
  }
  if (version === 'b') {
    const p = saldo();
    for (const n of p.querySelectorAll('b')) n.style.fontWeight = 'inherit';
    caja.append(el('div', 'b-b', p));
    ajusta(p, 0.36, 170);
    window.__letrero.pon({ hora: `${hora.hora}`, ap: hora.sufijo, precio, vale, compra: `${datos.ultimo} sats`, cuando: datos.cuando });
  }
  if (version === 'p') {
    const p = saldo(), bloque = el('div', 'b-a', p);
    caja.append(bloque);
    ajusta(p, 0.36, 158);
    const gana = R.gan ?? (R.sats * S.precio) / 1e8 - R.inv, [dia, , mes] = [L.fechaEscrita(window.libroCielo.dia(), window.libroCielo.dia())].flatMap((f) => { const m = f.match(/^(\S+ \d+) (de) (\S{3})/); return m ? m.slice(1) : [f, '', '']; });
    // En el letrero caben unas veinte letras: una palabra y la cifra ('n').
    const TURNOS = {
      vale: [['hoy valen'], [vale, 'n']],
      compra: [['compra'], [datos.ultimo, 'n'], ['sats']],
      falta: [['faltan'], [datos.falta, 'n'], ...(datos.falta.length > 9 ? [] : [[`para ${datos.cima}`]])], // si no cabe, el «para» lo dice el rótulo de la cumbre
      resultado: [['resultado'], [`${gana < 0 ? '−' : '+'}${(Math.abs(gana) < 1e5 ? L.usd : L.usd0)(Math.abs(gana))}`, 'n']],
      bloque: [['bloque'], [datos.bloque, 'n']],
      fecha: [[`${dia} ${mes}`.trim(), 'n']],
    };
    window.turnos = Object.keys(TURNOS).filter((k) => u || !['vale', 'ultimo', 'compra', 'resultado'].includes(k)); // un libro sin compras no tiene qué decir de ellas
    // Sin el valle en 3D («Esenciales», «Ninguno» o un aparato sin tarjeta), el letrero es la foto de la misma pieza con las letras de la página encima.
    const prado = window.__prado ?? (() => {
      const gira = el('p', 'p-gira'), tabla = el('div', 'p-letrero', el('p', 'p-hora', b(hora.hora), el('small', '', hora.sufijo)), el('p', 'p-precio', el('i', '', 'B'), b(precio)), gira);
      caja.append(tabla);
      return { fijo() {}, dice(partes, anima) {
        const pon = () => { gira.replaceChildren(...partes.map(([x, n]) => (n ? b(x) : el('small', '', x)))); gira.style.removeProperty('font-size'); const q = [...gira.children].map((x) => x.getBoundingClientRect()), k = (gira.clientWidth * 0.965) / (q.at(-1).right - q[0].left); if (k < 1) gira.style.fontSize = `${k * parseFloat(getComputedStyle(gira).fontSize)}px`; };
        if (!anima || raiz.dataset.efectos === 'ninguno') return pon();
        gira.animate([{ transform: 'none' }, { transform: 'scaleY(0)' }], { duration: 320, easing: 'cubic-bezier(.5,0,.9,.6)' }).finished.then(() => { pon(); gira.animate([{ transform: 'scaleY(0)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.1,.5,.3,1)' }); });
      } };
    })();
    prado.fijo(hora.hora, hora.sufijo, precio);
    window.muestra = (k, _ms, { gira = true } = {}) => { raiz.toggleAttribute('data-rotula', k === 'falta'); window.grande?.('', 1); return TURNOS[k] && prado.dice(TURNOS[k], gira); };
    window.visita = () => prado.visita?.(() => window.muestra('compra'));
    window.reposa = (si, ms = 900) => suave(bloque, { opacity: si ? 0 : 1 }, { opacity: si ? 1 : 0 }, ms);
  }
  if (version === 'c' || version === 'd' || version === 'p') {
    const capa = el('div', 'b-c'), txt = el('div', 'c-txt');
    capa.append(txt);
    caja.append(capa);
    const U = innerWidth / 1920;
    // Cada cosa, su lugar en la pantalla y el velo que la sostiene. `n`: el tope de la cifra; `w`, lo más ancho que puede ser.
    const DIA = L.fechaEscrita(window.libroCielo.dia(), window.libroCielo.dia()), arriba = { left: '7vw', top: '12vh' };
    const T = {
      saldo: { k: '', v: [datos.sats, el('em', '', 'sats')], p: '', n: 300, w: 0.86, en: { left: '7vw', top: '11vh' } },
      hora: { k: '', v: [hora.hora, el('small', '', hora.sufijo)], p: DIA, n: 260, w: 0.5, en: { right: '7vw', top: '13vh' }, der: 1 },
      precio: { k: 'Un bitcoin', v: [precio], p: '', n: 270, w: 0.55, en: { left: '7vw', top: '10vh' } },
      ultimo: { k: 'La última compra', v: [datos.ultimo, el('em', '', 'sats')], p: datos.cuando.replace(/^./, (x) => x.toUpperCase()), n: 190, w: 0.5, en: arriba },
      // Los de D: lo que acaba de pasar.
      compra: { k: 'Entró una compra', v: [datos.ultimo, el('em', '', 'sats')], p: `Ya son ${datos.sats}`, n: 190, w: 0.5, en: arriba },
      meta: { k: 'Se llegó a', v: ['500k'], p: `Ya son ${datos.sats} sats`, n: 330, w: 0.5, en: { left: '7vw', top: '10vh' } },
    };
    window.grande = (k, ms = 1800, op = {}) => {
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
    if (version === 'c') window.muestra = window.grande;
  }
  await document.fonts.ready;
  return datos;
}
