// (574) Mi osito: cada persona escoge quién es en el pueblo, su ropa y su casa. Lo ve la familia. El osito está siempre en la plaza: no dice quién abrió la
// app ni cuándo. En su cumpleaños sopla las velas. La ventana se arma y se pide al abrirla desde «Tu cuenta».
import { $, S, api } from './estado.js';
import { avisar } from './avisar.js';
import { edicion } from './edicion.js';
import { ElMasChico } from './hermanos-3d.js';
import { REINO } from './mapa.js';
import { CASAS, OSITOS, ROPAS, tonoDe } from './ositos-familia.js';
import { osito } from './ositos.js';

const VECINOS = Object.keys(OSITOS), COLORES = Object.keys(ROPAS), mayus = (t) => t[0].toUpperCase() + t.slice(1);
const ventana = document.createElement('dialog');
ventana.id = 'd-osito';
ventana.className = 'd-osito';
ventana.setAttribute('aria-labelledby', 'om-t');
const una = (grupo, k, dentro, texto) => `<label class="om-${grupo}" data-k="${k}"><input type="radio" name="om-${grupo}" value="${k}">${dentro}<span>${texto}</span></label>`;
ventana.innerHTML = `<form id="f-osito" novalidate>
  <div class="om-foto" aria-hidden="true"><i class="om-oso"></i></div>
  <div class="om-cab"><h2 id="om-t" tabindex="-1">Mi osito</h2><p class="om-frase" id="om-frase" role="status"></p>
    <p class="msg-ayuda">Está siempre en la plaza, abras o no la app. La puerta de su casa se pinta del color de su ropa y en tu cumpleaños sopla las velas.</p>
    <p class="om-familia" id="om-familia" hidden></p></div>
  <div class="om-lista">
    <fieldset class="om-g om-g-quien"><legend>Quién eres</legend>${VECINOS.map((k) => una('quien', k, '<i aria-hidden="true"></i>', mayus(OSITOS[k]))).join('')}</fieldset>
    <p class="om-puppy">${osito('peque', { tam: 84 })}<span><b>${ElMasChico}</b> es el hermano menor de los de la cumbre. Hace todo lo que ellos hacen, un poquito después y a su manera.</span></p>
    <p class="om-puppy">${osito('puppy', { tam: 84 })}<span><b>Puppy</b> es el cachorrito de peluche de la familia. Pasa el día con los cuatro hermanos, y de noche les sube la cena.</span></p>
    <fieldset class="om-g om-g-ropa"><legend>Su ropa</legend>${COLORES.map((k) => una('ropa', k, '<i aria-hidden="true"></i>', ROPAS[k][0])).join('')}</fieldset>
    <fieldset class="om-g om-g-casa"><legend>Dónde vive</legend>${Object.keys(CASAS).map((k) => una('casa', k, '<i aria-hidden="true"></i>', mayus(CASAS[k].replace(/^en (la )?/, '')))).join('')}</fieldset>
  </div>
  <p class="hoja-error" id="om-error" role="alert"></p>
  <div class="d-bot"><button type="button" id="om-cancelar">Cancelar</button><button type="submit" class="primario" id="om-guardar">Guardar</button><button type="button" id="om-quitar" hidden>Dejarlo libre</button></div>
</form>`;
document.body.append(ventana);
const de = (/** @type {string} */ q) => /** @type {any} */ (ventana.querySelector(q)), editor = edicion(ventana);
const elegido = (/** @type {string} */ g) => de(`input[name="om-${g}"]:checked`)?.value, mio = () => S.ositos.find((o) => o.nombre === S.usuario);
for (const el of ventana.querySelectorAll('.om-ropa')) /** @type {HTMLElement} */ (el).style.setProperty('--tono', ROPAS[/** @type {HTMLElement} */ (el).dataset.k][1]);

/** El osito, con su ropa y delante de su casa. */
function pinta() {
  const quien = elegido('quien'), ropa = elegido('ropa'), casa = elegido('casa'), oso = de('.om-oso');
  ventana.dataset.casa = casa;
  if (quien) {
    ventana.dataset.quien = quien;
    oso.style.setProperty('--ropa', String(COLORES.indexOf(ropa)));
    de('.om-ropa[data-k="suya"]').style.setProperty('--tono', tonoDe({ quien, ropa: 'suya' }, REINO));
  } else delete ventana.dataset.quien;
  $('om-frase').textContent = quien ? `Eres ${OSITOS[quien]} y vives ${CASAS[casa]}.` : 'Aún no has escogido.';
}
ventana.addEventListener('change', () => { $('om-error').textContent = ''; pinta(); });
$('om-cancelar').addEventListener('click', () => ventana.close());

export function abrirOsito() {
  const yo = mio(), otros = S.ositos.filter((o) => o !== yo);
  for (const k of VECINOS) {
    const de1 = otros.find((o) => o.quien === k), op = de(`.om-quien[data-k="${k}"]`), i = op.querySelector('input'), t = op.querySelector('span');
    i.disabled = !!de1;
    i.checked = yo?.quien === k;
    t.textContent = de1 ? `Es ${de1.nombre}` : mayus(OSITOS[k]);
  }
  de(`input[name="om-ropa"][value="${yo?.ropa ?? 'suya'}"]`).checked = true;
  de(`input[name="om-casa"][value="${yo?.casa ?? 'amarilla'}"]`).checked = true;
  $('om-familia').hidden = !otros.length;
  $('om-familia').textContent = otros.map((o) => `${o.nombre} es ${OSITOS[o.quien]} y vive ${CASAS[o.casa]}.`).join(' ');
  $('om-quitar').hidden = !yo;
  $('om-error').textContent = '';
  pinta();
  editor.abrir();
  $('om-t').focus({ preventScroll: true });
  for (const c of [ventana, de('.om-lista')]) c.scrollTop = 0;
}

function guardar(cuerpo) {
  editor.enviar(async () => {
    const r = await api('/api/yo/osito', { metodo: 'PUT', cuerpo });
    S.ositos = await api('/api/ositos').catch(() => [...S.ositos.filter((o) => o.nombre !== S.usuario), ...(r.quien ? [{ nombre: S.usuario, ...r }] : [])]);
  }, () => {
    window.dispatchEvent(new CustomEvent('libro:ositos'));
    const yo = mio();
    avisar(yo ? `Listo: en el pueblo eres ${OSITOS[yo.quien]}.` : 'Tu osito quedó libre.', null, true);
  }, !cuerpo.quien);
}
$('f-osito').addEventListener('submit', (e) => {
  e.preventDefault();
  const quien = elegido('quien');
  if (!quien) {
    $('om-error').textContent = 'Escoge un osito.';
    de('.om-quien input:not(:disabled)').focus();
    return;
  }
  guardar({ quien, ropa: elegido('ropa'), casa: elegido('casa') });
});
$('om-quitar').addEventListener('click', () => guardar({ quien: null }));
