// Las cumbres pertenecen al mapa. No sustituyen las etapas del libro.
import { $, R, api, esAdmin, rutaCercana } from './estado.js';
import { paseoFamiliar } from './arte-osos-poses.js';
import { campamentoMeta, entero, fechaHablada, refugiosPorAnio } from './lib.js';
import { BANDERAS, LUGARES, bandera, cumbreIlustrada, postalLugar } from './arte-cumbres.js';

const panel = $('cm-cumbres'), pareja = $('cm-pareja'), lista = $('cm-lista'), editor = $('cm-editor');
const aviso = $('cm-aviso'), error = $('cm-error'), muestra = $('cm-muestra');
const lugares = $('cm-lugares');
const nombre = $('cm-nombre'), sats = $('cm-sats'), banderas = $('cm-banderas');
const tipos = { personal: 'Personal', familia: 'Familiar' };
const maximo = 21_000_000 * 100_000_000;
const observar = new IntersectionObserver((entradas) => {
  for (const e of entradas) e.target.toggleAttribute('data-visible', e.isIntersecting && !panel.hidden);
}, { root: $('ru-contenido') });
let sesion = 0, datos, ir, editando, pendientes = false, firma, terminar, obra = '';

function ilustrar(el, tipo, emblema, fase, lugar) {
  el.className = `cm-vista cm-${tipo}`;
  el.innerHTML = cumbreIlustrada(tipo, emblema, fase, lugar);
  observar.observe(el);
}

function accion(texto, ejecutar, secundaria = false) {
  const btn = document.createElement('button');
  btn.type = 'button';
  if (secundaria) btn.className = 'secundario';
  btn.textContent = texto;
  btn.addEventListener('click', ejecutar);
  return btn;
}

function celebrar(btn, tarjeta) {
  if (btn.dataset.saltar != null) { terminar?.(); return; }
  terminar?.();
  const escena = tarjeta.querySelector('.cm-vista');
  aviso.textContent = `¡Cumbre alcanzada! ${tarjeta.querySelector('h3').textContent}`;
  escena.toggleAttribute('data-fiesta', true);
  const llegada=document.createElementNS('http://www.w3.org/2000/svg','g');
  llegada.setAttribute('transform','translate(401 155) scale(2.8)');
  llegada.innerHTML=paseoFamiliar();
  escena.querySelector('.cm-lamina').append(llegada);
  btn.dataset.saltar = '';
  btn.textContent = 'Saltar celebración';
  const fin = setTimeout(() => terminar?.(), 4400);
  terminar = () => {
    clearTimeout(fin);
    llegada.remove();
    escena.removeAttribute('data-fiesta');
    delete btn.dataset.saltar;
    btn.textContent = 'Celebrar';
    aviso.textContent = '';
    terminar = null;
  };
}

$('d-ruta').addEventListener('cancel', (e) => {
  if (terminar) { e.preventDefault(); terminar(); }
  else if (editando && !pendientes) { e.preventDefault(); volver(); }
});

// El detalle se crea al abrir el pliego. Nunca se copia una meta en
// almacenamiento local, la portada ni las vistas compartidas del libro.
function archivo(tipo,meta,obras) {
  const hoja=document.createElement('details');
  hoja.className='cm-archivo';
  hoja.innerHTML=`<summary>Refugios por año</summary><div></div>`;
  const panel=hoja.lastElementChild;
  hoja.addEventListener('toggle',()=>{
    panel.replaceChildren();
    if (!hoja.open || !hoja.isConnected) return;
    const anios=refugiosPorAnio(R.items,meta.sats);
    panel.innerHTML=`<label>Año del libro<select></select></label><div class="cm-mini"></div>
      <div role="status"><dl><dt>Saldo al corte</dt><dd></dd><dt>Máximo hasta entonces</dt><dd></dd></dl><ol></ol></div>`;
    panel.querySelector('.cm-mini').classList.add('cm-'+tipo);
    const elegir=panel.querySelector('select'), etapas=panel.querySelector('ol');
    const [saldo,maximo]=panel.querySelectorAll('dd');
    const pintar=()=>{
      const info=anios[elegir.selectedIndex];
      if (!info) return;
      panel.querySelector('.cm-mini').innerHTML=cumbreIlustrada(tipo,meta.bandera,info.fase,meta.lugar);
      saldo.textContent=entero(info.saldo)+' sats';
      maximo.textContent=entero(info.maximo)+' sats';
      etapas.replaceChildren();
      for (const paso of info.pasos) {
        const li=document.createElement('li'), nombre=document.createElement('b');
        nombre.textContent=obras[paso.fase];
        li.append(nombre,' · '+fechaHablada(paso.fecha));
        etapas.append(li);
      }
      if (!info.pasos.length) {
        const li=document.createElement('li');
        li.textContent=obras[info.fase]+' · Sin cambios de etapa';
        etapas.append(li);
      }
    };
    for(const a of anios) elegir.add(new Option(a.anio,a.anio));
    elegir.selectedIndex=anios.length-1;
    elegir.addEventListener('change',pintar);
    pintar();
  });
  return hoja;
}

function tarjeta(tipo) {
  const { meta } = datos[tipo];
  const edita = document.body.dataset.mant !== '1' && (tipo === 'personal' || esAdmin());
  const caja = document.createElement('article');
  caja.dataset.cumbre = tipo;
  caja.setAttribute('aria-label', `Cumbre ${tipos[tipo].toLowerCase()}`);
  caja.innerHTML = `<div></div><div class="cm-ficha">
    <span class="cm-clase"></span><h3></h3><p class="cm-saldo"></p>
    <div class="cm-progreso" aria-hidden="true"><i></i><span></span></div>
    <p class="cm-obra"></p><div class="cm-botones"></div></div>`;
  const ficha = caja.querySelector('.cm-ficha'), botones = ficha.querySelector('.cm-botones');
  const { fase, llegada, pico } = meta ? campamentoMeta(R.items, meta.sats) : { fase: null };
  ilustrar(caja.firstElementChild, tipo, meta?.bandera ?? (tipo === 'personal' ? 'luna' : 'sol'), fase, meta?.lugar);
  ficha.querySelector('.cm-clase').textContent = tipos[tipo] + (meta?.lugar ? ' · ' + LUGARES[meta.lugar] : '');
  ficha.querySelector('h3').textContent = meta?.nombre ?? (tipo === 'personal' ? 'El observatorio' : 'La cabaña');
  const saldo = ficha.querySelector('.cm-saldo'), progreso = ficha.querySelector('.cm-progreso');
  const nota = ficha.querySelector('.cm-obra');
  if (meta) {
    const avance = Math.min(1, Math.max(0, R.sats / meta.sats));
    saldo.textContent = `${entero(R.sats)} de ${entero(meta.sats)} sats`;
    progreso.dataset.estado = avance === 1 ? 'alcanzada' : llegada ? 'regreso' : 'subida';
    progreso.style.setProperty('--cm-pico',`${Math.min(1,pico / meta.sats) * 100}%`);
    progreso.firstElementChild.style.width = `${avance * 100}%`;
    progreso.lastElementChild.innerHTML = bandera(meta.bandera);
    const obras = ['Tienda base', 'Cerca de madera', tipo === 'personal' ? 'Observatorio' : 'Cabaña', 'Faroles', 'Monumento'];
    if (R.items.length) ficha.insertBefore(archivo(tipo,meta,obras),botones);
    const falta = meta.sats - R.sats;
    nota.textContent = llegada ? `Primera llegada el ${fechaHablada(llegada)}.${falta > 0 ? ` Faltan ${entero(falta)} sats para volver.` : ''}`
      : `${obras[fase]} · Faltan ${entero(falta)} sats`;
    if (llegada) {
      const btn = accion('Celebrar', () => celebrar(btn, caja));
      botones.append(btn);
    }
    if (falta > 0) botones.append(accion('Ver ruta', () => ir(meta), Boolean(llegada)));
  } else {
    progreso.hidden = true;
    saldo.textContent = tipo === 'personal' ? 'Solo aparece en esta cuenta.' :
      edita ? 'Se comparte con toda la familia.' : 'Administración puede fijar esta meta para toda la familia.';
    nota.remove();
  }
  if (edita) {
    const btn = accion(meta ? 'Editar' : 'Crear meta', () => editar(tipo), Boolean(meta));
    btn.dataset.editar = tipo;
    btn.setAttribute('aria-label', `${meta ? 'Editar' : 'Crear'} meta ${tipos[tipo].toLowerCase()}`);
    botones.append(btn);
  }
  return caja;
}

export function repintarCumbres() {
  if (!datos || panel.hidden || editando || firma === R.items) return;
  terminar?.();
  observar.disconnect();
  firma = R.items;
  pareja.replaceChildren(tarjeta('personal'), tarjeta('familia'));
}

async function cargar() {
  const actual = ++sesion;
  $('cm-reintentar').hidden = true;
  lista.hidden = true;
  editor.hidden = true;
  editando = null;
  aviso.textContent = 'Cargando cumbres…';
  try {
    const resp = await api('/api/yo/metas');
    if (sesion !== actual) return;
    datos = resp;
    firma = null;
    aviso.textContent = '';
    lista.hidden = false;
    repintarCumbres();
  } catch (err) {
    if (sesion !== actual) return;
    aviso.textContent = err.message;
    $('cm-reintentar').hidden = false;
  }
}

export function abrirCumbres(verRuta) {
  ir = verRuta;
  panel.hidden = false;
  cargar();
}

export function cerrarCumbres() {
  if (panel.hidden) return;
  terminar?.();
  sesion++;
  observar.disconnect();
  ir = datos = firma = editando = null;
  pendientes = false;
  panel.hidden = true;
  lista.hidden = true;
  editor.hidden = true;
  editor.reset();
  pareja.replaceChildren();
  muestra.replaceChildren();
  obra = aviso.textContent = error.textContent = $('cm-cuenta').textContent = '';
}

function cantidad() {
  const v = sats.value.trim();
  if (!/^(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)$/.test(v)) return 0;
  const n = Number(v.replaceAll(',', ''));
  return n > 0 && n <= maximo ? n : 0;
}

function vistaPrevia() {
  const n = cantidad(), b = banderas.querySelector('input:checked').value;
  const etapa = n ? campamentoMeta(R.items, n).fase : 0;
  const lugar=lugares.querySelector('input:checked').value;
  const clave = `${editando}/${b}/${etapa}/${lugar}`;
  if (obra !== clave) {
    ilustrar(muestra, editando, b, etapa, lugar);
    obra = clave;
  }
  if (!n && sats.value) sats.setAttribute('aria-invalid','true');
  else sats.removeAttribute('aria-invalid');
  $('cm-cuenta').textContent = !n ? 'Escribe un entero positivo en sats.' :
    n > R.sats ? `Faltan ${entero(n - R.sats)} sats con el saldo actual.` : 'El saldo ya alcanza esta cumbre.';
}

function confirmar(borrar) {
  $('cm-confirmar').hidden = !borrar;
  $('cm-controles').hidden = borrar;
  if (borrar) $('cm-mantener').focus();
}

function ocupado(si) {
  pendientes = si;
  for (const el of editor.elements) el.disabled = si;
}

function editar(tipo) {
  terminar?.();
  observar.disconnect();
  editando = tipo;
  const { meta } = datos[tipo];
  lista.hidden = true;
  editor.hidden = false;
  aviso.textContent = '';
  error.hidden = true;
  ocupado(false);
  $('cm-titulo').textContent = `Cumbre ${tipos[tipo].toLowerCase()}`;
  $('cm-alcance').textContent = tipo === 'personal' ? 'Solo esta cuenta verá la meta en el mapa.' : 'Toda la familia verá el nombre, los sats, el lugar y la bandera.';
  nombre.value = meta?.nombre ?? '';
  sats.value = entero(meta?.sats ?? rutaCercana().paradas[0]?.m ?? R.etapa);
  for(const input of lugares.querySelectorAll('input'))input.checked=input.value===(meta?.lugar??'mirador');
  const elegida = meta?.bandera ?? (tipo === 'personal' ? 'luna' : 'sol');
  for (const input of banderas.querySelectorAll('input')) input.checked = input.value === elegida;
  $('cm-quitar').hidden = !meta;
  confirmar(false);
  vistaPrevia();
  $('ru-contenido').scrollTop = 0;
  nombre.focus({ preventScroll: true });
}

function volver(mensaje = '') {
  const tipo = editando;
  editando = null;
  firma = null;
  obra = '';
  editor.reset();
  editor.hidden = true;
  lista.hidden = false;
  muestra.replaceChildren();
  repintarCumbres();
  aviso.textContent = mensaje;
  pareja.querySelector(`[data-editar="${tipo}"]`)?.focus({ preventScroll: true });
  $('cm-reintentar').hidden = true;
  $('ru-contenido').scrollTop = 0;
}

async function guardar(borrar) {
  if (pendientes || !editando || borrar !== !$('cm-confirmar').hidden) return;
  const n = cantidad(), actual = sesion, tipo = editando;
  if (!borrar && (!n || !nombre.value.trim())) {
    error.hidden = false;
    error.textContent = !nombre.value.trim() ? 'Escribe el nombre de la cumbre.' : 'Usa un entero positivo de hasta 2,100,000,000,000,000 sats.';
    (!nombre.value.trim() ? nombre : sats).focus();
    return;
  }
  const meta = borrar ? null : { nombre: nombre.value.trim(), sats: n, lugar: lugares.querySelector('input:checked').value, bandera: banderas.querySelector('input:checked').value };
  ocupado(true);
  error.hidden = true;
  try {
    const resultado = await api(tipo === 'personal' ? '/api/yo/meta' : '/api/meta-familiar', {
      metodo: 'PUT', cuerpo: { revision: datos[tipo].revision, meta },
    });
    if (sesion !== actual) return;
    datos[tipo] = resultado;
    volver(borrar ? 'Meta eliminada.' : 'Meta guardada.');
  } catch (err) {
    if (sesion !== actual) return;
    error.textContent = err.message;
    error.hidden = false;
    if (err.status === 409) $('cm-reintentar').hidden = false;
    error.scrollIntoView({ block: 'nearest' });
  } finally {
    if (sesion === actual) ocupado(false);
  }
}

for (const [valor, titulo] of Object.entries(LUGARES)) {
  const label=document.createElement('label');
  label.innerHTML=`<input type="radio" name="lugar" value="${valor}"><span>${postalLugar(valor)}${titulo}</span>`;
  lugares.append(label);
}
lugares.addEventListener('change',vistaPrevia);
for (const [valor, titulo] of Object.entries(BANDERAS)) {
  const label = document.createElement('label');
  label.innerHTML = `<input type="radio" name="bandera" value="${valor}"><span>${bandera(valor)}${titulo}</span>`;
  banderas.append(label);
}
$('cm-reintentar').addEventListener('click', cargar);
editor.addEventListener('submit', (e) => { e.preventDefault(); guardar(false); });
$('cm-borrar').addEventListener('click', () => guardar(true));
$('cm-cancelar').addEventListener('click', () => volver());
$('cm-quitar').addEventListener('click', () => confirmar(true));
$('cm-mantener').addEventListener('click', () => { confirmar(false); $('cm-quitar').focus(); });
banderas.addEventListener('change', vistaPrevia);
sats.addEventListener('input', vistaPrevia);
