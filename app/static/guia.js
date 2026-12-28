import { explicacionRed, laminaRed } from './arte-almanaque.js';
import { encender, locomotora, observatorio, sierra, viaducto } from './arte-red.js';
import { latidoUltimaHora } from './lib.js';
import { foto } from './foto.js';
import { ElMasChico } from './hermanos-3d.js';
import { ICONOS, avatar, ico, ilustracion, medalla } from './iconos.js';
import { huella } from './arte-osos-poses.js';
import { NOMBRES_OSITOS, osito } from './ositos.js';

// Guía de estilo viva (idea 90; ver guia.html). Arma los ejemplos con los mismos módulos y estilos de la app.
const $ = (id) => document.getElementById(id);
$('guia-millon').innerHTML = foto('medalla-millon', [220, 253], 'fi-medalla');

// --- Controles de estado: tema, efectos, letra y contraste (lo que cambia cómo se ve todo)
const CTL = [
  ['Tema', () => window.libroTema.preferencia(), (v) => window.libroTema.fijar(v), ['auto', 'claro', 'oscuro']],
  ['Efectos', () => window.libroEfectos.preferencia(), (v) => window.libroEfectos.fijar(v), ['auto', 'todos', 'esenciales', 'ninguno']],
  ['Letra', () => window.libroAcc.letra(), (v) => window.libroAcc.fijarLetra(v), ['normal', 'grande', 'muy-grande']],
  ['Contraste', () => window.libroAcc.contraste(), (v) => window.libroAcc.fijarContraste(v), ['auto', 'alto', 'normal']],
];
function pintarControles() {
  const caja = $('guia-ctl');
  caja.textContent = '';
  for (const [nombre, leer, fijar, valores] of CTL) {
    const g = document.createElement('div');
    g.className = 'rangos';
    g.setAttribute('role', 'group');
    g.setAttribute('aria-label', nombre);
    const actual = leer() || 'normal'; // la letra normal se guarda como vacío
    for (const v of valores) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = `${nombre}: ${v}`;
      b.setAttribute('aria-pressed', String(v === actual));
      b.addEventListener('click', () => { fijar(nombre === 'Letra' && v === 'normal' ? '' : v); pintarControles(); setTimeout(pintarColores, 80); });
      g.append(b);
    }
    caja.append(g);
  }
}

// --- Colores: cada token con su valor y el contraste del texto sobre la tarjeta (--s1)
const FONDOS = ['--fondo', '--s1', '--s2', '--s3', '--c0', '--c1', '--c2', '--c3', '--c4', '--monte', '--nieve'];
const TEXTOS = ['--txt', '--txt2', '--txt3', '--naranja-txt', '--sube', '--baja', '--bronce-txt'];
const OTROS = ['--naranja', '--naranja-osc', '--linea', '--w1', '--w2', '--w3', '--w4', '--w5', '--bronce', '--bronce-luz', '--bronce-sombra', '--p-marte', '--p-jupiter', '--p-saturno']; // --w1…5: las wallets extra; (60) el bronce del nodo; (69) los tintes de los planetas, solo de noche
// Filos (campamento 63): el contorno de los campos donde se escribe, con 3:1 o más contra el panel (--s1) y contra su relleno (--s2).
const FILOS = ['--campo-filo'];
function lum(c) {
  const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function pintarColores() {
  const raiz = getComputedStyle(document.documentElement);
  const sonda = document.createElement('i');
  document.body.append(sonda);
  const rgb = (v) => { sonda.style.color = raiz.getPropertyValue(v); return getComputedStyle(sonda).color; };
  const fondo = rgb('--s1');
  const lista = $('guia-col');
  lista.textContent = '';
  const nuevo = (token, extra) => {
    const li = document.createElement('li');
    li.dataset.token = token;
    const m = document.createElement('i');
    m.className = 'guia-muestra';
    m.dataset.token = token;
    m.style.background = `var(${token})`;
    const t = document.createElement('div');
    const n = document.createElement('b');
    n.textContent = token;
    const v = document.createElement('small');
    v.textContent = rgb(token);
    t.append(n, v);
    if (extra) t.append(extra);
    li.append(m, t);
    lista.append(li);
  };
  for (const tk of FONDOS) nuevo(tk);
  for (const tk of OTROS) nuevo(tk);
  for (const tk of FILOS) {
    const a = lum(rgb(tk)), r = Math.min(...['--s1', '--s2'].map((f) => { const b = lum(rgb(f)); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05); }));
    const e = document.createElement('small');
    e.className = r >= 3 ? 'guia-ok-filo' : 'guia-mal';
    e.dataset.contraste = r.toFixed(2);
    e.textContent = `${r.toFixed(1)}:1 sobre el panel y el campo ${r >= 3 ? '✓' : '✗ bajo 3'}`;
    nuevo(tk, e);
  }
  for (const tk of TEXTOS) {
    const a = lum(rgb(tk)), f = lum(fondo), r = (Math.max(a, f) + 0.05) / (Math.min(a, f) + 0.05);
    const e = document.createElement('small');
    e.className = r >= 4.5 ? 'guia-ok' : 'guia-mal';
    e.dataset.contraste = r.toFixed(2);
    e.textContent = `${r.toFixed(1)}:1 ${r >= 4.5 ? '✓' : '✗ bajo 4.5'}`;
    nuevo(tk, e);
  }
  sonda.remove();
}

// --- Iconos, avatares, medallas e ilustraciones (los mismos de la app)
function pintarIconos() {
  const ul = $('guia-iconos');
  for (const n of ICONOS) {
    const li = document.createElement('li');
    li.innerHTML = ico(n);
    const t = document.createElement('small');
    t.textContent = n;
    li.append(t);
    ul.append(li);
  }
  $('guia-av').innerHTML = ['Daf3r', 'Ana', 'Mamá', 'Papá', 'Luis', 'Sofía'].map((n) => avatar(n)).join('') + avatar('Servidor', { neutro: true }) + avatar('Daf3r', { grande: true });
  $('guia-med').innerHTML = [
    { tipo: 'compras', valor: 10, ganada: true, titulo: '10 compras' }, { tipo: 'compras', valor: 100, ganada: false, titulo: '100 compras' },
    { tipo: 'tiempo', valor: 6, ganada: true, titulo: '6 meses' }, { tipo: 'tiempo', valor: 12, ganada: false, titulo: '1 año' },
  ].map((m) => `<li class="medalla ${m.ganada ? 'ganada' : 'bloq'}">${medalla(m)}<b>${m.titulo}</b><small>${m.ganada ? 'ganada' : 'próxima'}</small></li>`).join('');
  $('guia-ilu').innerHTML = ['montana', 'grafico', 'traslado'].map((n) => ilustracion(n)).join('');
  $('guia-vacio').innerHTML = `${osito('lee')}Un estado vacío, con su dibujo y una frase amable.`;
}

// --- Los ositos de la interfaz (campamentos 26, 69 y 452): cada uno en su tarjeta, con su nombre, y la huella
const NOMBRE_OSITO = { lee: 'Lee', mochila: 'Con su mochila', saludan: 'Los tres saludan', sobre: 'El cartero, con un sobre', confundido: 'Confundido', duerme: 'Duerme', duermen: 'Los tres duermen',
  celebra: 'Celebra', sella: 'Anota una compra', cobija: 'Sin señal, con su cobija', farolero: 'El farolero', invita: 'El farolero, con el farol en alto', puppy: 'Puppy, el chef', peque: `${ElMasChico}, saludando` };
function pintarOsos() {
  const ul = $('guia-osos');
  for (const [svg, nombre] of [...NOMBRES_OSITOS.map((n) => [osito(n, { tam: 88 }), NOMBRE_OSITO[n] ?? n]), [huella({ tam: 40 }), 'La huella']]) {
    const li = document.createElement('li');
    li.innerHTML = svg;
    const t = document.createElement('small');
    t.textContent = nombre;
    li.append(t);
    ul.append(li);
  }
}

// --- (Campamento 39, idea 135) El almanaque del valle: cada fecha con sus turnos (cielo.js: `turno` y `mueve`), cada uno con su «Ver», que
// pone ese día y esa hora (`libro.dia`, `libro.hora`) y abre la montaña. `libro.almanaque` hace que la app avise y ofrezca volver a hoy.
export const FECHAS_ALMANAQUE = [
  ['Un miércoles cualquiera', '2026-11-25'], ['Un sábado (de plaza)', '2026-11-28'], ['Un domingo (de misa)', '2026-11-29'],
  ['Un día de lluvia (julio)', '2026-07-10'], ['Zompopos de mayo', '2027-05-18'], ['Día de la Cruz', '2027-05-03'], ['Agostinas', '2027-08-05'],
  ['15 de septiembre', '2027-09-15'], ['Azacuanes y piscuchas (octubre)', '2026-10-20'], ['Navidad en el pueblo (1 dic)', '2026-12-01'],
  ['Nochebuena', '2026-12-24'], ['Navidad', '2026-12-25'], ['31 de diciembre', '2026-12-31'], ['1 de enero', '2027-01-01'], ['6 de enero', '2027-01-06'],
  // (Campamento 42) Las fiestas del resto del año (Semana Santa de 2027: Ramos el 21 de marzo, Pascua el 28).
  ['Domingo de Ramos', '2027-03-21'], ['Viernes Santo', '2027-03-26'], ['Sábado de Gloria', '2027-03-27'], ['10 de mayo', '2027-05-10'], ['Día del Padre', '2027-06-17'],
  ['6 de agosto', '2027-08-06'], ['14 de septiembre', '2027-09-14'], ['Día del Niño', '2026-10-01'], ['2 de noviembre', '2026-11-02'], ['12 de diciembre', '2026-12-12'],
  // (Campamento 43) Las temporadas del pueblo: un domingo de mangos (con la mejenga), la siembra, la atolada, la posada y una luna llena.
  ['Mangos y mejenga (domingo de marzo)', '2027-03-14'], ['La siembra (mayo)', '2027-05-05'], ['Sábado de atolada (julio)', '2027-07-17'],
  ['Las posadas (diciembre)', '2026-12-18'], ['Luna llena: los cuentos', '2027-02-20'],
  // (Campamento 45) Los animales de aquí: un sábado de la seca con los cuatro (el gallo, el garrobo, los zanates y, de noche, el tecolote).
  ['Los animales de aquí (noche de tecolote)', '2026-11-28'],
  // (Campamento 44) Lluvia y verano: una tarde de lluvia con sus charcos al escampar, la canícula y una noche con el cerco de la luna.
  ['Tarde de lluvia y charcos (septiembre)', '2026-09-09'], ['La canícula (julio)', '2026-07-22'], ['El cerco de la luna (septiembre)', '2026-09-22'],
];
const hhmm = (h) => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
/**
 * Los tramos de un día: cada vez que cambia el turno del pueblo o lo que se mueve, de cinco en cinco minutos (el 41 cambia a las 23:40).
 * (Campamento 51, idea 225) Con el director, el mapa del día (`mapaDelDia`): también el foco, los ambientales y lo que pesa cada tramo.
 */
export function tramosDelDia(C, dia) {
  if (C.mapaDelDia) return C.mapaDelDia(dia, window.innerWidth >= 1100);
  const t = [];
  for (let q = 0; q < 288; q++) {
    const h = q / 12, clave = `${C.turno(dia, h)}|${C.mueve(dia, h)}`;
    if (!t.length || t.at(-1).clave !== clave) t.push({ clave, desde: h, turno: C.turno(dia, h), mueve: C.mueve(dia, h) });
  }
  return t.map((x, i) => ({ ...x, hasta: t[i + 1]?.desde ?? 24 }));
}
function pintarAlmanaque() {
  const caja = $('guia-almanaque'), C = window.libroCielo;
  if (!caja || !C?.turno) return;
  for (const [nombre, dia] of FECHAS_ALMANAQUE) {
    const det = document.createElement('details');
    const sum = document.createElement('summary');
    sum.textContent = `${nombre} · ${dia}`;
    const ul = document.createElement('ul');
    for (const tr of tramosDelDia(C, dia)) {
      const li = document.createElement('li');
      const txt = document.createElement('span');
      const foco = tr.foco ? ` · foco: ${tr.foco === 'rutina' ? `rutina (${tr.rutina})` : tr.foco}` : '';
      const amb = tr.ambiente?.length ? ` · ambiente: ${tr.ambiente.join(', ')}` : '';
      const peso = tr.capas != null ? ` · capas pequeñas: ${tr.capas} (hasta ${tr.anim} animaciones por capa)` : '';
      txt.textContent = `${hhmm(tr.desde)}–${hhmm(tr.hasta)} · ${tr.turno}${tr.mueve ? ` · se mueve: ${tr.mueve}` : ''}${tr.mueve2 ? ` + ${tr.mueve2} (ancho)` : ''}${foco}${amb}${tr.cumbre ? ` · la cumbre: ${tr.cumbre}` : ''}${tr.tu ? ` · «Tú»: ${tr.tu}` : ''}${tr.animal ? ` · en la plaza: ${tr.animal}` : ''}${tr.valle ? ` · el valle: ${tr.valle}` : ''}${peso}`;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'enlace';
      b.textContent = 'Ver';
      b.setAttribute('aria-label', `Ver ${nombre} a las ${hhmm(tr.desde + Math.min(0.5, (tr.hasta - tr.desde) / 2))}`);
      b.addEventListener('click', () => {
        try { localStorage.setItem('libro.dia', dia); localStorage.setItem('libro.hora', String(tr.desde + Math.min(0.5, (tr.hasta - tr.desde) / 2))); localStorage.setItem('libro.almanaque', '1'); } catch { /* sin almacenamiento */ }
        location.href = '/';
      });
      li.append(txt, b);
      ul.append(li);
    }
    det.append(sum, ul);
    caja.append(det);
  }
}

// 229 · Los mismos dibujos que en Gráficos. La hora de muestra se
// queda en la guía. No se consulta el nodo ni se cambia la luz del libro.
function pintarEstacion() {
  const red=$('red'), luz=$('guia-luz'), postal=$('guia-postal');
  $('red-sierra').innerHTML=sierra;
  $('red-motor').innerHTML=locomotora;
  $('red-convoy').insertAdjacentHTML('beforeend',[5,6,7,8,9].map(n=>`<i class="red-carro${n===9?' ultimo':''}"><b>978,40${n}</b></i>`).join(''));
  $('red-fondo').innerHTML=observatorio;
  const puntos=[4,18,27,39,53].map(min=>({x:1-min/60,ultimo:min===4}));
  $('red-hora').innerHTML=viaducto(puntos,latidoUltimaHora(puntos,324,12));
  encender(red);

  const escenas={
    dia:['ajuste','Ajuste de dificultad'],
    ocre:['millon','Bloque 1,000,000'],
    noche:['halving','Halving'],
  };
  function mostrar(momento) {
    const [id,titulo]=escenas[momento];
    red.dataset.luz=momento;
    for(const b of luz.children) b.setAttribute('aria-pressed', String(b.dataset.luz===momento));
    postal.querySelector('.re-lamina')?.remove();
    postal.insertAdjacentHTML('afterbegin',laminaRed(id));
    $('guia-fecha').textContent=titulo;
    $('guia-razon').textContent=explicacionRed[id];
  }
  mostrar(red.dataset.luz);
  luz.addEventListener('click', e=>{
    const b=e.target.closest('button');
    if (b && b.dataset.luz!==red.dataset.luz) mostrar(b.dataset.luz);
  });

  if (!('IntersectionObserver' in window)) return;
  // Pausar cada dibujo cuando se lee otra parte de la guía.
  const ve=new IntersectionObserver(entradas=>{
    for(const {target,isIntersecting} of entradas) target.toggleAttribute('data-vista',isIntersecting);
    actualizar();
  });
  const actualizar=()=>red.toggleAttribute('data-anden',red.hasAttribute('data-vista')&&!document.hidden);
  for(const el of [red,$('red-emi'),postal]) ve.observe(el);
  document.addEventListener('visibilitychange',actualizar);
}

// --- (Campamento 60) «Probar el toque del bloque»: deja `libro.toque` y abre la montaña; la app lo toca una vez con la escena pintada.
$('guia-toque')?.addEventListener('click', (e) => {
  const b = e.target.closest('[data-toque]');
  if (!b) return;
  try { localStorage.setItem('libro.toque', b.dataset.toque); } catch { /* sin almacenamiento */ }
  location.href = '/';
});

pintarControles();
pintarEstacion();
pintarAlmanaque();
pintarColores();
pintarIconos();
pintarOsos();
