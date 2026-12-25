// 81 · Reloj ilustrado del pueblo. La hora pertenece solo a esta viñeta.
import { $ } from './estado.js';
import { osito } from './ositos.js';
import { pintarLago } from './vista-lago.js';
import { alIrse } from './ventanas.js';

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
const rasgos = {
  '': 'M1 15 8 6l4 5 3-4 6 8Z',
  despejado: 'M7 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M11 1v1M3 9H2M19 9h1M11 16v1M5 3l1 1M16 14l1 1M5 15l1-1M16 4l1-1',
  nubes: '', llovizna: 'M6 14v.5m6-.5v.5m5-1v.5', lluvia: 'M7 13l-1 3m7-3-1 3m6-3-1 3',
  aguacero: 'M6 14l-1 2m13-2-1 2M11 9l-2 4h4l-3 4',
};
const nube = 'M6 11a3.5 3.5 0 1 1 1-7 5 5 0 0 1 9 1 3 3 0 1 1 0 6Z';
function pintar() {
  const f = C.dia(), h = reloj.valueAsNumber / 4, t = C.tiempo(f, h, hoja.elements.clima.value);
  // El osito que lee se queda; lo que cambia es el cielo de atrás.
  if (!dibujo.firstChild) dibujo.innerHTML = osito('lee', { tam: 150 });
  dibujo.dataset.agua = t.suelo === 'saltos' ? t.estado : '';
  pintarLago(dibujo, h, t.estado);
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
d.addEventListener('close', () => alIrse(d, () => dibujo.replaceChildren()));
