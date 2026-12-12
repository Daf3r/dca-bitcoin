// 81 · Reloj ilustrado del pueblo. La hora pertenece solo a esta viñeta.
import { $ } from './estado.js';
import { pose } from './arte-osos-poses.js';
import { arcoiris } from './arte.js';

const C = window.libroCielo;
const d = $('d-tiempo'), hoja = $('mt-hoja'), dibujo = $('mt-dibujo'), reloj = $('mt-hora');
const nombres = {
  '': 'Estación', despejado: 'Despejado', nubes: 'Nublado', llovizna: 'Llovizna', lluvia: 'Lluvia', aguacero: 'Aguacero',
  frente: 'Llegan nubes', escampa: 'Arcoíris',
};
const titulo = (t, h) => C.franja(h) === 'noche' ? 'Noche clara' : t.arcos === 2 ? 'Arcoíris doble' :
  t.suelo === 'rocio' ? 'Rocío' : nombres[t.estado];
export function resumenTiempo() {
  const f = C.dia(), h = C.hora();
  const modo = C.climaElegido(f);
  $('pu-estado').textContent = modo ? `Tarde · ${nombres[modo]}` : titulo(C.tiempo(f, h), h);
}
const dos = (n) => String(n).padStart(2, '0');
const repetir = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const rasgos = {
  '': 'M1 15 8 6l4 5 3-4 6 8Z',
  despejado: 'M7 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M11 1v1M3 9H2M19 9h1M11 16v1M5 3l1 1M16 14l1 1M5 15l1-1M16 4l1-1',
  nubes: '', llovizna: 'M6 14v.5m6-.5v.5m5-1v.5', lluvia: 'M7 13l-1 3m7-3-1 3m6-3-1 3',
  aguacero: 'M6 14l-1 2m13-2-1 2M11 9l-2 4h4l-3 4',
};
const nube = 'M6 11a3.5 3.5 0 1 1 1-7 5 5 0 0 1 9 1 3 3 0 1 1 0 6Z';
const escena = (h, t, f) => {
  const v = C.colores(h), noche = C.franja(h) === 'noche', llueve = t.suelo === 'saltos';
  const nublado = t.estado === 'nubes' || llueve || t.estado === 'frente';
  const x = noche ? 247 : Math.min(286, 64 + (h - 5) * 17);
  const y = noche ? 32 : 70 - 48 * Math.sin(Math.PI * (h - 4.5) / 15);
  const fase = C.faseLunar(new Date(Date.parse(`${f}T06:00:00Z`) + h * 36e5)), s = Math.cos(fase * 2 * Math.PI);
  const cerro = v['--medio'], luz = v['--astro'];
  const cielo = (n) => {
    const tono = v[`--c${n}`];
    if (C.franja(h) !== 'atardecer' || t.ocaso === 'coral') return tono;
    if (n === 4) return `color-mix(in oklab, ${tono} 60%, ${t.ocaso==='lila'?'#ffb4bb':'#ff7341'})`;
    return tono;
  };
  const nPinos = (x0, k) => repetir(14, (i) => `M${x0+i*9} ${123 - (i*7%9)*k}l-7 21h4l-6 9h18l-7-9h5z`);
  const gotas = repetir(({ aguacero: 90, lluvia: 54, llovizna: 24 })[t.estado] || 0,
    (i) => `M${(i*73)%360} ${(i*43)%130}l-2 5`);
  return `<svg viewBox="0 0 360 169" width="360" height="169" focusable="false">
    <defs>
      <linearGradient id="mt-aire" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${cielo(0)}"/><stop offset=".35" stop-color="${cielo(2)}"/><stop offset=".68" stop-color="${cielo(4)}"/></linearGradient>
      <radialGradient id="mt-oro"><stop stop-color="${luz}" stop-opacity=".65"/><stop offset="1" stop-color="${luz}" stop-opacity="0"/></radialGradient>
    </defs>
    <path fill="url(#mt-aire)" d="M0 0H360V169H0Z"/>
    ${noche ? `<path stroke="white" stroke-width="1.8" stroke-linecap="round" d="${repetir(38,i=>`M${(i*53+i*i*7)%359} ${(i*17+i*i*2)%83}h.1`)}"/>
      <g transform="translate(${x} ${y}) scale(${fase>.5?-1:1} 1)"><circle r="18" fill="#445071"/>
      <path fill="#fff5cf" d="M0-18a18 18 0 0 1 0 36A${Math.abs(s*18)} 18 0 0 ${s<0?1:0} 0-18Z"/></g>` :
      `<circle cx="${x}" cy="${y}" r="72" fill="url(#mt-oro)"/><circle cx="${x}" cy="${y}" r="19" fill="${luz}"/>`}
    ${nublado ? `<g fill="${llueve ? '#557f91' : luz}" opacity=".86" class="mt-nube">
      <path d="M-40 39q21-18 43-16q9-27 54-14q24-15 48 12q23-3 34 17zM171 28q15-12 37-10q10-21 38-4q26-3 32 13ZM308 56q15-21 29-15q34-34 60 13Z"/>
      <path fill="${cielo(1)}" opacity=".44" d="M-30 23Q6-9 27 10Q77-3 85 24ZM181 18q41-30 71 0Z"/></g>` : ''}
    ${t.arcos ? arcoiris(218,121,91,t.arcos === 2) : ''}
    <path fill="${v['--lejos']}" d="M0 73 30 64 48 68 57 62 125 99 159 76 176 74 225 41 245 64 270 78 316 55 360 81V169H0Z"/>
    <path fill="${v['--nieve']}" d="M190 65 225 41 245 64 231 58 224 63 219 55Z"/>
    <path fill="${cerro}" d="M0 81 53 72 142 105 200 90 236 104 279 87 315 90 360 67V169H0Z"/>
    <path fill="${v['--monte-sombra']}" opacity=".34" d="M225 41 245 64 270 78 253 93 240 82 229 87 235 73 221 76 232 61ZM316 55 360 81 344 88 312 73 325 74Z"/>
    <path fill="${v['--monte']}" d="M0 68Q69 77 141 124Q272 118 360 82V169H0Z"/>
    <path fill="${cielo(2)}" d="M45 122Q171 126 359 117L340 169H40Z"/>
    <path fill="none" stroke="${luz}" stroke-width="2" opacity=".68" d="M177 127h32m-16 4h39m-26 7h10m11 1h32m-99 5h42"/>
    <path fill="${v['--pino0']}" d="M0 124 114 139 122 153H0ZM270 148 360 118V159H263Z${nPinos(2,2)}${nPinos(275,3)}"/>
    <path fill="${v['--pino1']}" d="M0 123Q95 136 189 162Q313 134 360 129V169H0Z"/>
    ${llueve ? `<path class="mt-gotas" stroke="#e9fcff" stroke-width="1.4" opacity=".8" d="${gotas}"/>` : ''}
    <path fill="#d68144" d="M0 138 132 140 207 167H0Z"/>
    <path fill="#8b4335" d="M0 141 147 145 149 147 0 144ZM0 155 179 156 184 159 0 158ZM45 141 66 169H58L39 142Z"/>
    <path fill="#563f3d" d="M20 60h12v82H20zM120 55h9v85h-9Z"/>
    <path fill="#853b32" d="M-8 52 55 20 166 64 163 72H0Z"/><path fill="#f79e51" d="M-9 48 55 13 166 60 164 65 57 32 0 57Z"/>
    <path stroke="#bf503c" stroke-width="4" d="M44 23 22 48M67 22l-2 13m22-4 12 14m9-5 19 14"/>
    <path stroke="#fff2ab" stroke-width="2" d="M80 69v12"/>
    <circle cx="80" cy="80" r="28" fill="url(#mt-oro)"/><circle cx="80" cy="80" r="5" fill="#fff191"/>
    <g transform="translate(46 84)">${pose('lee', { tam: 68, plantar: false })}</g>
  </svg>`;
};

function pintar() {
  const f = C.dia(), h = reloj.valueAsNumber / 4, t = C.tiempo(f, h, hoja.elements.clima.value);
  dibujo.innerHTML = escena(h, t, f);
  const hora = `${dos(Math.floor(h))}:${dos((h%1)*60)}`;
  $('mt-caption').textContent = titulo(t, h);
  $('mt-reloj').value = hora;
  reloj.setAttribute('aria-valuetext', `${hora}, ${titulo(t, h)}`);
}

$('pu-clima').addEventListener('click', () => {
  if (d.open) return;
  const elegido = C.climaElegido(C.dia());
  $('mt-tipos').innerHTML = '<legend>Clima de la tarde</legend>' + Object.entries(rasgos).map(([id, trazo]) =>
    `<label><input type="radio" name="clima" value="${id}"${id===elegido?' checked':''}><span>
      <svg aria-hidden="true" viewBox="0 0 22 19"><path d="${id && id !== 'despejado' ? nube : ''}${trazo}"/></svg>${nombres[id]}</span></label>`).join('');
  reloj.value = String(Math.floor(4 * C.hora()));
  pintar();
  d.showModal();
  hoja.scrollTop = 0;
});
$('mt-marcas').addEventListener('click', (e) => {
  const b = e.target.closest('[data-hora]');
  if (!b) return;
  reloj.value = String(Number(b.dataset.hora)*4);
  pintar();
});
reloj.addEventListener('input', pintar);
$('mt-tipos').addEventListener('change', () => {
  reloj.value = '60';
  pintar();
});
hoja.addEventListener('submit', (e) => {
  e.preventDefault();
  C.elegirClima(hoja.elements.clima.value);
  d.close();
});
$('mt-cerrar').addEventListener('click', () => d.close());
d.addEventListener('close', () => dibujo.replaceChildren());
