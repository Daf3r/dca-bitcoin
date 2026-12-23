// (Campamento 474) Medir entre dos días: dos marcas sobre el gráfico de precio y lo que pasó en medio. Se pide al tocar «Medir un tramo».
// La cuenta y sus palabras están en lib.js (`medirTramo`, `textoMedida`); aquí van las marcas, el dedo, el ratón y el teclado.
import { fechaCorta, fechaLarga, hoyISO, medirTramo, textoMedida, usd0 } from './lib.js';
import { $, R, vozLibro } from './estado.js';
import { cuadroDe, soltarLectura } from './grafico.js';

const lienzo = $('lienzo'), boton = $('g-medir');
const AGARRE = 24; // a menos de esto la marca se agarra donde está; más lejos, salta al puntero
let activo = false, inicio = '', fin = '', dedo = null, aviso = 0, ancho = 0, eje = [];

// Las marcas van encima del dibujo y no dentro: el gráfico es `role="img"` y ahí no puede haber controles. El control de verdad es un
// `<input type="range">` (flechas, Inicio, Fin y el gesto de VoiceOver); lo que se ve y se arrastra es la fecha.
const capa = document.createElement('div');
capa.className = 'g-medidor';
capa.id = 'g-medidor';
capa.setAttribute('role', 'group');
capa.setAttribute('aria-label', 'Medir entre dos días');
capa.hidden = true;
const marca = (id, nombre) => `<div class="gm-marca" id="${id}"><i class="gm-linea"></i><i class="gm-punto"></i><div class="gm-asa"><input type="range" step="1" aria-label="${nombre}"><b aria-hidden="true"></b></div></div>`;
capa.innerHTML = `<i class="gm-velo"></i><i class="gm-velo"></i>${marca('gm-inicio', 'Inicio del tramo')}${marca('gm-fin', 'Fin del tramo')}`;
lienzo.after(capa);
const [veloA, veloB] = capa.querySelectorAll('.gm-velo');
const [A, B] = [...capa.querySelectorAll('.gm-marca')].map((el) => ({
  el, punto: el.querySelector('.gm-punto'), asa: el.querySelector('.gm-asa'), campo: el.querySelector('input'), fecha: el.querySelector('b'),
}));

// La lectura ocupa el sitio de las tres cifras de siempre, encima del dibujo: ahí no la tapa la mano.
const medida = document.createElement('div');
medida.className = 'lectura g-medida';
medida.id = 'g-medida';
medida.hidden = true;
medida.innerHTML = `<p class="sr"></p><div class="g-resumen" aria-hidden="true"><span class="gm-dias"><span></span><b></b></span><span><span></span><b></b></span><span>Compras<b></b></span><span>Sats juntados<b></b></span></div>`;
$('g-lectura').after(medida);
const frase = medida.querySelector('.sr');
const [cFechas, cPrecio, cCompras, cSats] = medida.querySelector('.g-resumen').children;

/** El último día con precio que no pasa de `fecha`. */
function indice(dias, fecha) {
  let lo = 0, hi = dias.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (dias[m].fecha <= fecha) lo = m; else hi = m - 1; }
  return lo;
}

function pintar(g) {
  const dias = g.visible, i = indice(dias, inicio), j = indice(dias, fin);
  const x0 = g.x(inicio), x1 = g.x(fin);
  A.el.style.transform = `translateX(${x0.toFixed(1)}px)`;
  B.el.style.transform = `translateX(${x1.toFixed(1)}px)`;
  A.punto.style.transform = `translateY(${g.y(dias[i].p).toFixed(1)}px)`;
  B.punto.style.transform = `translateY(${g.y(dias[j].p).toFixed(1)}px)`;
  veloA.style.transform = `scaleX(${(x0 / g.W).toFixed(4)})`;
  veloB.style.transform = `scaleX(${(1 - x1 / g.W).toFixed(4)})`;
  // Con las dos marcas juntas, las fechas se apartan lo justo para no pisarse, sin salirse del dibujo.
  const aire = ancho + 4, borde = ancho / 2 + 5, falta = Math.max(0, aire - (x1 - x0)) / 2;
  let c1 = Math.min(g.W - borde, Math.max(borde + aire, x1 + falta));
  const c0 = Math.min(c1 - aire, Math.max(borde, x0 - falta));
  c1 = Math.max(c1, c0 + aire);
  A.asa.style.transform = `translateX(${(c0 - x0 - ancho / 2).toFixed(1)}px)`;
  B.asa.style.transform = `translateX(${(c1 - x1 - ancho / 2).toFixed(1)}px)`;
  // Una fecha del eje a medio tapar se lee peor que ninguna: la que queda debajo de una marca se quita mientras tanto.
  for (const { el, de, a } of eje) el.setAttribute('visibility', [c0, c1].some((c) => a > c - ancho / 2 - 6 && de < c + ancho / 2 + 6) ? 'hidden' : 'visible');

  A.campo.max = String(j); A.campo.value = String(i);
  B.campo.min = String(i); B.campo.max = String(dias.length - 1); B.campo.value = String(j);
  for (const [m, k] of [[A, i], [B, j]]) {
    const d = dias[k];
    m.fecha.textContent = d.vivo ? 'Hoy' : fechaCorta(d.fecha);
    m.campo.setAttribute('aria-valuetext', `${d.vivo ? 'Hoy' : fechaLarga(d.fecha)}, BTC ${usd0(d.p)}`);
  }
  const t = textoMedida(medirTramo(inicio, fin, dias, R.items, hoyISO()), vozLibro());
  cFechas.firstChild.textContent = t.fechas;
  cFechas.lastChild.textContent = t.dias;
  cPrecio.firstChild.textContent = t.precio.rotulo;
  cPrecio.lastChild.textContent = t.precio.cifra;
  cPrecio.lastChild.dataset.tono = t.precio.tono;
  cCompras.lastChild.textContent = t.compras;
  cSats.lastChild.textContent = t.sats;
  frase.textContent = t.frase;
}

/** Vuelve a poner las marcas sobre el dibujo de ahora: tras cambiar el rango, el tamaño, los datos o el precio. */
export function actualizar(hayDibujo = true) {
  const g = activo && hayDibujo ? cuadroDe(lienzo) : null;
  if (capa.hidden === Boolean(g)) {
    capa.hidden = medida.hidden = !g;
    $('g-lectura').hidden = Boolean(g);
    boton.innerHTML = g ? '<span><span class="gm-corto">Listo</span><span class="gm-largo"> Dejar de medir</span></span>' : '<span>Medir<span class="gm-largo"> un tramo</span></span>';
  }
  if (!g) {
    for (const { el } of eje) el.removeAttribute('visibility');
    eje = [];
    dedo = null;
    return;
  }
  if (!lienzo.clientWidth) return; // en otra vista: se colocan al volver, con el dibujo a su medida
  const dias = g.visible, ult = dias.length - 1;
  // Cada marca se queda en su día; si el rango nuevo no llega hasta ahí, en su borde. Sin nada del tramo a la vista, al centro del dibujo.
  if (!inicio || fin < dias[0].fecha || inicio > dias[ult].fecha) {
    inicio = dias[Math.round(ult * 0.25)].fecha;
    fin = dias[Math.round(ult * 0.75)].fecha;
  } else { inicio = dias[indice(dias, inicio)].fecha; fin = dias[indice(dias, fin)].fecha; }
  capa.style.setProperty('--arriba', `${g.m.t}px`);
  capa.style.setProperty('--abajo', `${g.m.b}px`);
  ancho = A.asa.offsetWidth;
  eje = [...lienzo.querySelectorAll('.g-fecha')].map((el) => { const c = el.getBBox(); return { el, de: c.x, a: c.x + c.width }; });
  pintar(g);
}

/** Entra o sale de medir. Quien entra con el teclado cae en la primera marca. */
export function alternar(conTeclado = false) {
  activo = !activo;
  const dentro = capa.contains(document.activeElement);
  if (activo) soltarLectura(lienzo);
  actualizar();
  clearTimeout(aviso);
  $('g-sr').textContent = activo ? '' : 'Ya no se está midiendo.';
  if (activo) anunciar(700);
  if (activo && conTeclado) A.campo.focus(); // aquí sí se desliza: la marca puede haber quedado bajo el dock
  else if (!activo && dentro) boton.focus({ preventScroll: true });
}

// Con el teclado se anuncia al parar, no a cada paso: el valor de la marca ya lo dice el propio control.
function anunciar(espera = 0) {
  clearTimeout(aviso);
  aviso = setTimeout(() => { if (activo) $('g-sr').textContent = frase.textContent; }, espera);
}

for (const m of [A, B]) {
  m.campo.addEventListener('input', () => {
    const g = cuadroDe(lienzo), d = g?.visible[m.campo.valueAsNumber];
    if (!d) return;
    if (m === A) inicio = d.fecha < fin ? d.fecha : fin; else fin = d.fecha > inicio ? d.fecha : inicio;
    pintar(g);
    anunciar(700);
  });
}

// ---------------------------------------------------------------- el dedo y el ratón
// Vale agarrar cualquier parte del dibujo: se mueve la marca más cercana. Si una pasa por encima de la otra, el tramo sigue siendo el que va
// de la más antigua a la más reciente. En vertical manda la página (`touch-action: pan-y`): el navegador cancela el toque y nada se mueve.
function llevar(clientX) {
  const g = cuadroDe(lienzo);
  if (!g || !dedo) return;
  const caja = capa.getBoundingClientRect(), dias = g.visible;
  const px = ((clientX - caja.left) / caja.width) * g.W - dedo.desvio;
  const t0 = Date.parse(dias[0].fecha), t1 = Date.parse(dias.at(-1).fecha);
  const ms = t0 + ((px - g.m.l) / (g.W - g.m.l - g.m.r)) * (t1 - t0);
  let k = indice(dias, new Date(Math.max(t0, Math.min(t1, ms))).toISOString().slice(0, 10));
  if (k < dias.length - 1 && Date.parse(dias[k + 1].fecha) - ms < ms - Date.parse(dias[k].fecha)) k++;
  const f = dias[k].fecha;
  if (f === dedo.va) return;
  dedo.va = f;
  [inicio, fin] = f < dedo.fija ? [f, dedo.fija] : [dedo.fija, f];
  pintar(g);
}
capa.addEventListener('pointerdown', (e) => {
  const g = cuadroDe(lienzo);
  if (!g || dedo || !e.isPrimary || e.button) return;
  const caja = capa.getBoundingClientRect(), px = ((e.clientX - caja.left) / caja.width) * g.W;
  const x0 = g.x(inicio), x1 = g.x(fin), d0 = Math.abs(px - x0), d1 = Math.abs(px - x1);
  const suya = e.target.closest('.gm-marca');
  const primera = suya ? suya === A.el : d0 === d1 ? px < x0 : d0 < d1;
  const dx = px - (primera ? x0 : x1);
  dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, primera, fija: primera ? fin : inicio, va: primera ? inicio : fin, desvio: suya || Math.abs(dx) <= AGARRE ? dx : 0, mueve: e.pointerType !== 'touch', lejos: !suya && Math.abs(dx) > AGARRE };
  if (!dedo.mueve) return;
  e.preventDefault(); // con el ratón, sin seleccionar texto
  capa.setPointerCapture(e.pointerId);
  llevar(e.clientX);
});
capa.addEventListener('pointermove', (e) => {
  if (e.pointerId !== dedo?.id) return;
  if (!dedo.mueve) {
    const dx = Math.abs(e.clientX - dedo.x), dy = Math.abs(e.clientY - dedo.y);
    if (dx < 6 || dx <= dy) return;
    dedo.mueve = true;
  }
  llevar(e.clientX);
});
capa.addEventListener('pointerup', (e) => {
  if (e.pointerId !== dedo?.id) return;
  if (!dedo.mueve) {
    if (Math.hypot(e.clientX - dedo.x, e.clientY - dedo.y) > 10) { dedo = null; return; } // quiso deslizar la página, aunque no quedara a dónde
    if (dedo.lejos) llevar(e.clientX); // un toque suelto, lejos de las marcas, trae la más cercana
  }
  const m = dedo.va < dedo.fija || (dedo.va === dedo.fija && dedo.primera) ? A : B;
  dedo = null;
  m.campo.focus({ preventScroll: true }); // y las flechas la afinan día a día
  anunciar();
});
for (const n of ['pointercancel', 'lostpointercapture']) capa.addEventListener(n, (e) => { if (e.pointerId === dedo?.id) dedo = null; });

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || e.defaultPrevented || !activo || document.querySelector('dialog[open], .hoja.abierta') || !lienzo.clientWidth) return;
  e.preventDefault();
  alternar();
});
