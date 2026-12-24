// El mapa solo consulta el libro. Un ensayo vive en el diálogo y se
// descarta al cerrarlo. Escribir una carta usa el flujo habitual de sellado.
import { compararAportes, plazoCercano } from './rumbo.js';
import { album } from './orilla.js';
import { $, R, S, esAdmin, rutaCercana } from './estado.js';
import { avanceEnTexto, distanciaMeta, entero, etapasFuturas, fechaHablada, fechaLarga, haceCuanto, primerasLlegadas, rangoEtapa, textoMeta, usd } from './lib.js';
import { fotoParada, lugarDeParada } from './arte-paradas.js';
import { alumbrarSendero, panoramaRuta } from './arte-ruta.js';
import { avisar } from './avisar.js';
import { escribirCarta } from './capsulas.js';
import { irALaOrilla } from './tresd.js';
import { dibujarPostal } from './postal-llegada.js';
import { abrirPelicula, hayPelicula } from './pelicula.js';
import { abrirCumbres, cerrarCumbres, repintarCumbres } from './cumbres.js';

const ventana = $('d-ruta'), destino = $('ru-destino'), escena = $('ru-paisaje');
const extra = $('ru-extra'), aporte = $('ru-aporte'), unidad = $('ru-unidad'), cada = $('ru-cada');
const maximo = 21_000_000 * 1e8;
let simulando = false, objetivos = [], clave = '';
let personalizada = null;
let hitos = [], visitas = [], enLugares=false;
let jornadas = [], indice = 0, registro = '', movimientos = null;
const enVista = new IntersectionObserver((avisos) => {
  escena.toggleAttribute('data-visible', avisos.at(-1).isIntersecting && ventana.open);
}, { root: $('ru-contenido') });
// Lo que se mueve en los lugares (el velero, el tren, la cabina…) solo corre con ellos a la vista.
new IntersectionObserver((avisos) => {
  $('ru-comparar').toggleAttribute('data-visible', avisos.at(-1).isIntersecting && ventana.open);
}, { root: $('ru-contenido') }).observe($('ru-comparar'));

function metas() {
  // Mantener al alcance la cumbre y su primera etapa siguiente. Al cruzar
  // 1 BTC, R.meta salta a la próxima potencia sin reiniciar la escala.
  const cima = Math.max(1e8, R.meta);
  const lista = [...new Set([...rutaCercana().paradas.map(p=>p.m), ...etapasFuturas(R.sats, 9), R.meta, cima, cima * 1.25, Number(desdeHito), personalizada?.sats])]
    .filter((m) => m > R.sats && m <= maximo).sort((a, b) => a - b);
  if (lista.join() === objetivos.join()) return;
  const previo = Number(destino.value);
  objetivos = lista;
  destino.replaceChildren(...lista.map((meta) => new Option(meta === personalizada?.sats ? `${entero(meta)} sats` : textoMeta(meta), String(meta))));
  if (lista.includes(previo)) destino.value = String(previo);
}

function dibujar(meta, avance, parada) {
  const nivel = meta >= 1e8 ? 'cima' : meta >= 1e6 ? 'sierra' : 'bosque';
  const emblema = meta === personalizada?.sats ? personalizada.bandera : '';
  const lugar=parada ? lugarDeParada(parada).id : '';
  const id = `${meta}-${avance}-${emblema}-${lugar}`;
  if (clave === id) return;
  if (escena.dataset.lugar !== lugar || escena.dataset.nivel !== nivel || escena.dataset.bandera !== emblema || !escena.firstChild) {
    escena.dataset.lugar=lugar;
    escena.dataset.nivel = nivel;
    escena.dataset.bandera = emblema;
    escena.innerHTML = panoramaRuta(nivel, emblema, parada);
  }
  clave = id;
  $('ru-plan').style.setProperty('--recorrido',`${avance*100}%`);
  alumbrarSendero(escena, avance);
}

// La distancia de cada columna se mide siempre desde el saldo presente.
// La extra aparece en los tres escenarios alternativos, una vez en cada uno.
const comparar=$('ru-comparar');
let rutaDibujada='';
function pintarParadas(escenario=null) {
  const {paradas,ritmo}=rutaCercana();
  const clave=paradas.map(p=>p.m+'/'+p.orden).join();
  $('ru-proximas').hidden=!paradas.length;
  comparar.toggleAttribute('data-largo', paradas.some(p=>textoMeta(p.m,false).length>9));
  if (clave!==rutaDibujada) {
    const foco=document.activeElement;
    const anterior=comparar.contains(foco)?foco.value:null;
    rutaDibujada=clave;
    comparar.replaceChildren(...paradas.map(p=>{
      const b=document.createElement('button');
      b.type='button';
      b.value=String(p.m);
      b.innerHTML=fotoParada(p)+'<b></b> <span class="ru-plazo"></span>';
      b.querySelector('b').textContent=textoMeta(p.m,false);
      return b;
    }));
    if(anterior) ([...comparar.children].find(b=>b.value===anterior)??comparar.firstChild??destino).focus({preventScroll:true});
  }
  if (!paradas.length) return;
  const conExtra=escenario?.adicional>0;
  const titulo=escenario ? (conExtra ? 'Aportes · sin extra → con extra' : 'Aportes desde hoy') :
    ritmo ? 'Plazo desde hoy' : 'Sats que faltan';
  $('ru-tiempos').textContent=titulo;
  for(const [i,p] of paradas.entries()) {
    const b=comparar.children[i];
    const {nombre}=lugarDeParada(p);
    const falta=p.m-R.sats;
    const proyeccion=escenario && compararAportes(falta,escenario,S.precio);
    const cantidad=n=>n===1?'1 aporte':`${entero(n)} aportes`;
    let texto, hablado='';
    if(proyeccion) {
      const {habitual,conExtra:con}=proyeccion;
      texto=conExtra ? `${entero(habitual.n)} → ${entero(con.n)}` : cantidad(habitual.n);
      hablado=conExtra ? `Sin extra, ${cantidad(habitual.n)}. Con la extra de hoy, ${con.n?cantidad(con.n):'se alcanzaría hoy'}` : texto;
    } else if (ritmo && !simulando) {
      texto=plazoCercano(falta,ritmo);
    } else {
      texto=entero(falta);
    }
    if (simulando&&!proyeccion) $('ru-tiempos').textContent='Sats que faltan';
    b.setAttribute('aria-pressed',String(destino.value===b.value));
    const adicional=proyeccion && conExtra ? ` ${hablado}.` : '';
    b.setAttribute('aria-label',`${textoMeta(p.m,false)} ${texto}. ${nombre}. ${entero(p.m)} sats.${adicional}`);
    b.title=nombre;
    const plazo=b.querySelector('.ru-plazo');
    if (plazo.textContent!==texto) plazo.textContent=texto;
  }
}
comparar.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b || !objetivos.includes(Number(b.value))) return;
  destino.value=b.value;
  actualizarRuta();
});

function explicarRitmo(falta,salida) {
  const {ritmo,motivo}=rutaCercana();
  const base='Hasta 26 semanas (182 días). Se agrupan las compras habituales por semana, se limita el peso de las grandes y se restan ventas y gastos. Las extras solo suman al saldo.'
    +(ritmo?.reciente?' Se acortó el paso porque bajaron los aportes en al menos tres de las últimas cinco semanas con compras.':'');
  pintarParadas();
  if (!ritmo) {
    const [titulo,detalle]={
      historial:['Aprendiendo el ritmo','Se necesitan compras habituales en tres semanas distintas.'],
      pausa:['Ritmo en pausa','Hace tiempo que no hay compras habituales. Se puede ensayar un aporte.'],
      salidas:['Sin avance neto','Las salidas igualan o superan el ritmo habitual.'],
    }[motivo];
    salida(titulo,detalle,base);
    return;
  }
  const neto=ritmo.porSemana<1?'<1':entero(ritmo.porSemana);
  const plazo=plazoCercano(falta,ritmo);
  salida(plazo.replace(/^≈ 1 semana$/, 'Alrededor de una semana').replace(/^≈ (.+) semanas$/, 'Unas $1 semanas').replace(/^≈ (.+) meses$/, 'Unos $1 meses'),
    `${neto} sats netos por semana · ${ritmo.activas} de ${ritmo.semanas} semanas con compras habituales.`,base);
}

function ritmo(falta) {
  const salida = (llegada, razon, supuesto) => {
    if ($('ru-llegada').textContent !== llegada) $('ru-llegada').textContent = llegada;
    if ($('ru-razon').textContent !== razon) $('ru-razon').textContent = razon;
    $('ru-supuesto').textContent = supuesto;
  };
  if (!simulando) return explicarRitmo(falta,salida);
  const dolares = unidad.value === 'usd';
  const antigua = S.viejo || S.errorPrecio;
  const base = dolares ? `Precio fijo${antigua ? ' sin actualizar' : ''}, sats redondeados hacia abajo. ` : '';
  const supuesto=`${base}Primer aporte dentro de un periodo. Sin ventas ni comisiones. No se guarda.`;
  const x=valorExtra();
  atajos(x);
  if (dolares && !S.precio) {
    pintarParadas();
    salida('Dólares sin cotización', 'Para simular sin precio, elige sats.', 'La simulación no se guarda.');
    return;
  }
  const datos={importe:aporte.valueAsNumber, unidad:unidad.value, cada:cada.value};
  const escenario={...datos,adicional:x};
  const plan = compararAportes(falta,escenario,S.precio);
  pintarParadas(plan?escenario:null);
  if (!plan) {
    const revisarExtra = x!==0 && compararAportes(falta,datos,S.precio);
    const detalle = dolares ? 'Usa como máximo dos decimales y el equivalente de al menos un sat.' : 'El aporte debe ser un número entero de sats mayor que cero.';
    salida(revisarExtra ? 'Revisa la extra' : 'Elige un aporte', revisarExtra ? (dolares ? 'Usa un importe positivo con hasta dos decimales o deja el campo vacío.' : 'Usa sats enteros o deja el campo vacío.') : detalle, supuesto);
    return;
  }
  const {n,fecha,aporte:porVez}=plan.conExtra;
  const cuando = n===0 ? 'La extra de hoy bastaría' : fecha ? `Hacia el ${fechaHablada(fecha)}` : 'Más de cinco años';
  const veces = n===1 ? '1 aporte' : `${entero(n)} aportes`;
  const frecuencia = { 'dos-semanas': 'cada 14 días', mes: 'al mes', semana: 'por semana' }[cada.value];
  const habitual=`${entero(porVez)} sats ${frecuencia}`;
  const razon = !plan.extra ? `${habitual} · ${veces} en total.`
    : n===0 ? `${entero(plan.extra)} sats en un solo aporte.`
    : `${entero(plan.extra)} sats hoy y ${veces} de ${habitual}.`;
  salida(cuando,razon,supuesto);
}

const valorExtra=()=>extra.value==='' && !extra.validity.badInput ? 0 : extra.valueAsNumber;
function atajos(x) {
  const usdActiva=unidad.value==='usd';
  const monto=aporte.valueAsNumber;
  const paso = usdActiva ? 100 : 1;
  const valido=Number.isFinite(monto) && monto>0 && aporte.validity.valid;
  for (const [i,id] of ['ru-sin-extra','ru-igual','ru-doble'].entries()) {
    const boton=$(id);
    const valor=i===0 ? 0 : Math.round(monto*paso)*i/paso;
    boton.disabled=!!i && (!valido || !Number.isSafeInteger(Math.round(valor*paso)));
    const texto=boton.disabled ? '' : usdActiva ? usd(valor).replace(/\.00$/,'') : `${entero(valor)} sats`;
    boton.setAttribute('aria-pressed',String(!boton.disabled && valor===x));
    if (i) boton.textContent=boton.disabled ? (i===1 ? 'Igual' : 'Doble') : texto;
    boton.value=boton.disabled ? '' : String(valor);
  }
}


export function actualizarRuta() {
  if (!ventana.open) return;
  repintarCumbres();
  actualizarLlegadas();
  metas();
  if (!objetivos.length) { ventana.close(); return; }
  const m = Number(destino.value);
  const d = distanciaMeta(R.sats, m, S.precio);
  destino.toggleAttribute('data-largo',destino.selectedOptions[0].textContent.length>13);
  $('ru-prev').disabled = destino.selectedIndex === 0;
  $('ru-sig').disabled = destino.selectedIndex === objetivos.length - 1;
  const {paradas}=rutaCercana();
  const propia=m===personalizada?.sats;
  const parada=propia ? null : paradas.find(p=>p.m===m);
  const primera=paradas[0];
  const nombre=parada ? lugarDeParada(parada).nombre : '';
  const clase=m===R.etapa?'Próxima etapa':rangoEtapa(m)==='campamento'?'Cumbre':'Etapa futura';
  $('ru-rango').textContent = propia ? personalizada.nombre : parada ? `${nombre} · ${parada===primera?'Próxima parada':`Parada ${paradas.indexOf(parada)+1}`}` : clase;
  $('ru-saldo').textContent = `${entero(R.sats)} de ${entero(m)} sats`;
  // Las paradas comparten la salida del tramo actual. Para cumbres
  // manuales y etapas permanentes se conserva la medición desde cero.
  const desde=parada && !parada.permanente ? primera.desde : 0;
  $('ru-pct').textContent = `${avanceEnTexto(R.sats, m,desde)} ${desde?'del tramo':'de la meta'}`;
  $('ru-inicio').hidden = !desde;
  $('ru-inicio').textContent = desde?`Desde ${entero(desde)} sats`:'';
  $('ru-cantidad').textContent = d.falta === 1 ? 'Falta 1 sat' : `Faltan ${entero(d.falta)} sats`;
  $('ru-btc').textContent = `${d.btc} BTC`;
  $('ru-usd').textContent = d.dolares == null ? 'Sin precio en USD' : d.dolares > 0 && d.dolares < .01 ? '< $0.01' : `≈ ${usd(d.dolares)}`;
  const aviso = S.viejo || S.errorPrecio ? 'Cotización sin actualizar · ' : '';
  const edad = haceCuanto(S.precioTs).replace(/(\d) (\S+)$/, '$1\u00a0$2');
  $('ru-precio').textContent = d.dolares == null ? 'La ruta en sats sigue disponible sin cotización.' : `${aviso}1 BTC ≈ ${usd(S.precio)} · ${S.fuente} · ${edad}`;
  $('ru-carta').hidden = !esAdmin() || m === personalizada?.sats;
  dibujar(m, (R.sats-desde)/(m-desde), parada);
  ritmo(d.falta);
}

function modo(simular) {
  simulando = simular;
  $('ru-plan').toggleAttribute('data-simula',simular);
  $('ru-ajustes').hidden = !simular;
  $('ru-detalle').querySelector('summary').textContent=simular ? 'Cómo se calcula · No se guarda' : 'Cómo se calcula';
  $('ru-probar').setAttribute('aria-pressed', String(simular));
  $('ru-real').setAttribute('aria-pressed', String(!simular));
  actualizarRuta();
}

// 418 · La cifra de una unidad nunca se interpreta como si fuera de la otra.
// Los dos borradores solo existen mientras el mapa permanece abierto.
const borradores = new Map();
function prepararAporte() {
  const pendiente = borradores.get(unidad.value);
  const dolares = unidad.value === 'usd';
  extra.step = aporte.min = aporte.step = dolares ? '0.01' : '1';
  extra.inputMode = aporte.inputMode = dolares ? 'decimal' : 'numeric';
  aporte.value = pendiente?.aporte ?? '';
  extra.value = pendiente?.extra ?? '';
  aporte.placeholder = dolares ? '0.00' : '0';
}

let desdeParada=null;
export function abrirRuta(meta = null,origen=null) {
  desdeParada=origen;
  desdeHito = meta == null || origen ? '' : String(meta);
  const {ritmo}=rutaCercana();
  const enDolares=ritmo?.aporteUSD>0 && S.precio && !S.viejo && !S.errorPrecio;
  unidad.value=enDolares ? 'usd' : 'sats';
  cada.value=ritmo?.frecuencia ?? 'semana';
  prepararAporte();
  if (ritmo) aporte.value=String(enDolares ? ritmo.aporteUSD : ritmo.aporteSats);
  if (!ventana.open) ventana.showModal();
  modo(false);
  if (objetivos.includes(meta)) {
    destino.value = String(meta);
    actualizarRuta();
  }
  $('ru-contenido').scrollTop = 0;
  enVista.observe(escena);
}
// (520) El letrero del prado no abre este mapa: cruza el lago.
$('m-parada').addEventListener('click', (e) => { irALaOrilla(e.currentTarget).catch(() => avisar('No se pudo ir a la orilla. Revisa tu conexión.')); });
$('t-ruta').addEventListener('click', () => abrirRuta());
$('ru-cerrar').addEventListener('click', () => ventana.close());
ventana.addEventListener('close', () => {
  personalizada = null;
  vaciarLlegadas();
  enVista.disconnect();
  escena.removeAttribute('data-visible');
  escena.replaceChildren();
  destino.replaceChildren();
  comparar.replaceChildren();
  $('ru-plan').style.removeProperty('--recorrido');
  rutaDibujada='';
  $('ru-detalle').open=false;
  objetivos = [];
  clave = '';
  aporte.value = extra.value = '';
  borradores.clear();
  atajos(0);
  if (desdeParada) {
    // El navegador ya devolvió el foco al cerrar, y este aviso llega un poco después: si entretanto se pasó a otro botón, no se le quita.
    const foco=document.activeElement;
    if (!foco || foco===document.body || ventana.contains(foco))
      (desdeParada.isConnected && !desdeParada.closest('[hidden]') ? desdeParada : $('t-ruta')).focus({preventScroll:true});
    desdeParada=null;
  }
  for (const id of ['ru-inicio','ru-tiempos','ru-rango','ru-supuesto','ru-llegada', 'ru-razon', 'ru-precio', 'ru-saldo', 'ru-pct', 'ru-cantidad', 'ru-btc', 'ru-usd']) $(id).textContent = '';
});
destino.addEventListener('change', actualizarRuta);
for (const [id, paso] of [['ru-prev', -1], ['ru-sig', 1]]) {
  $(id).addEventListener('click', () => {
    destino.selectedIndex += paso;
    actualizarRuta();
    if ($(id).disabled) destino.focus({ preventScroll: true });
  });
}
$('ru-real').addEventListener('click', () => modo(false));
$('ru-probar').addEventListener('click', () => {
  modo(true);
  // Acercar el resultado sin perder el selector de modo ni desplazar la página.
  const vista=contenido.getBoundingClientRect();
  const inicio=$('ru-modos').getBoundingClientRect().top-vista.top-8;
  const fin=$('ru-estimacion').getBoundingClientRect().bottom-vista.bottom+8;
  contenido.scrollTop+=Math.max(0,Math.min(inicio,fin));
});
const recalcular = () => ritmo(Math.max(0, Number(destino.value) - R.sats));
// La propuesta inicial no es una edición. Solo retenemos lo escrito o elegido.
function cambiarImportes() {
  borradores.set(unidad.value,{aporte:aporte.value,extra:extra.value});
  recalcular();
}
unidad.addEventListener('change', () => {
  prepararAporte();
  recalcular();
});
cada.addEventListener('change', recalcular);
aporte.addEventListener('input', cambiarImportes);
extra.addEventListener('input', cambiarImportes);
$('ru-atajos').addEventListener('click',e=>{
  const boton=e.target.closest('button');
  if(!boton || boton.disabled) return;
  extra.value=boton.id==='ru-sin-extra' ? '' : boton.value;
  cambiarImportes();
});
$('ru-carta').addEventListener('click', () => {
  if (esAdmin() && Number(destino.value) > R.sats) escribirCarta(Number(destino.value));
});

// Un registro pequeño por fecha con primeras llegadas. La película y la
// postal parten del mismo día aunque una venta haya reducido el saldo.
const memoria = $('ru-memoria'), huellas = $('ru-huellas'), lamina = $('ru-lamina');
const incluir = $('ru-incluir'), recuerdos = $('ru-recuerdos'), contenido = $('ru-contenido');
const metaDelDia = (dia) => textoMeta(dia.etapas.at(-1));
let desdeHito = '';
function actualizarLlegadas() {
  if (movimientos === R.items) return;
  movimientos = R.items;
  const dias = primerasLlegadas(R.items);
  const sellos = album(rutaCercana());
  const marca = JSON.stringify([dias,sellos]);
  if (marca === registro) return;
  registro = marca;
  hitos = dias;
  visitas = sellos.map(parada=>({fecha:parada.fecha,etapas:[parada.m],parada}));
  memoria.hidden = !dias.length && !visitas.length;
  $('ru-series').hidden = !dias.length || !visitas.length;
  if (memoria.hidden && !recuerdos.hidden) mostrarRecuerdos(false);
  elegirSerie(enLugares);
}

function elegirSerie(preferirLugares) {
  const previa=jornadas[indice];
  if (enLugares!==preferirLugares) incluir.checked=false;
  enLugares=!!visitas.length && (preferirLugares || !hitos.length);
  jornadas=enLugares ? visitas : hitos;
  const j=jornadas.findIndex(d=>d.fecha===previa?.fecha && d.parada?.m===previa?.parada?.m);
  indice=j<0 ? Math.max(0,jornadas.length-1) : j;
  huellas.replaceChildren();
  if (!recuerdos.hidden) cargarRecuerdos();
}

$('ru-cotas').addEventListener('click',()=>elegirSerie(false));
$('ru-lugares').addEventListener('click',()=>elegirSerie(true));

function cargarRecuerdos() {
  $('ru-cotas').setAttribute('aria-pressed',String(!enLugares));
  $('ru-lugares').setAttribute('aria-pressed',String(enLugares));
  $('ru-lugares').textContent=`Lugares · ${visitas.length}`;
  $('ru-coleccion').textContent=enLugares ? 'Última llegada a cada lugar' : 'Primeras llegadas';
  huellas.toggleAttribute('data-sellos',enLugares);
  huellas.replaceChildren(...jornadas.map((dia, i) => {
    const li = document.createElement('li');
    const boton = document.createElement('button');
    boton.type = 'button';
    const nombre = document.createElement('b'), fecha = document.createElement('span');
    if (dia.parada) boton.innerHTML=fotoParada(dia.parada);
    nombre.textContent = dia.parada ? lugarDeParada(dia.parada).nombre : metaDelDia(dia);
    fecha.textContent = fechaLarga(dia.fecha);
    boton.append(nombre, fecha);
    boton.addEventListener('click', () => {
      verPostal(i);
      $('ru-jornada').focus({ preventScroll: true });
      contenido.scrollTop = 0;
    });
    li.append(boton);
    return li;
  }));
  $('ru-ver').hidden = !hayPelicula();
  verPostal(indice);
}

function mostrarRecuerdos(si) {
  cerrarCumbres();
  recuerdos.hidden = !si;
  $('ru-plan').hidden = si;
  memoria.setAttribute('aria-pressed', String(si));
  $('ru-ruta').setAttribute('aria-pressed', String(!si));
  $('ru-cumbres').setAttribute('aria-pressed', 'false');
  if (si) cargarRecuerdos();
  else {
    lamina.replaceChildren();
    huellas.replaceChildren();
    incluir.checked = false;
  }
  contenido.scrollTop = 0;
}

function verPostal(i) {
  const dia = jornadas[i];
  if (!dia) return;
  indice = i;
  $('ru-dia').textContent = metaDelDia(dia);
  $('ru-fecha').textContent = fechaHablada(dia.fecha);
  $('ru-ant-dia').disabled = !i;
  $('ru-sig-dia').disabled = i === jornadas.length - 1;
  $('ru-cruces').hidden=!!dia.parada;
  if (!dia.parada) {
    const metas = dia.etapas.map(m=>textoMeta(m));
    const detalle = metas.length === 1 ? 'Una etapa nueva.' : `${metas.length} etapas nuevas · ${metas.join(' · ')}.`;
    $('ru-cruces').textContent = `${detalle} Saldo al cierre de ese día · ${entero(dia.cierre)} sats.`;
  }
  $('ru-volver').textContent = `Ver cuánto falta para ${textoMeta(rutaCercana().paradas[0]?.m ?? R.etapa)}`;
  for (const [k, li] of [...huellas.children].entries()) {
    if (k === i) li.firstChild.setAttribute('aria-current', 'step');
    else li.firstChild.removeAttribute('aria-current');
  }
  pintarEstampa();
}

function pintarEstampa() {
  const dia = jornadas[indice];
  if (!dia || recuerdos.hidden) return;
  const lienzo = lamina.querySelector('canvas') ?? document.createElement('canvas');
  const etiqueta = incluir.checked ? metaDelDia(dia) : '';
  const fecha = incluir.checked ? fechaHablada(dia.fecha) : '';
  lienzo.setAttribute('role', 'img');
  const lugar = dia.parada ? lugarDeParada(dia.parada) : null;
  lienzo.setAttribute('aria-label', `${lugar ? 'Postal con los tres osos saludando al llegar.' : 'Postal del valle con su montaña.'} ${lugar?.nombre ?? ''} ${etiqueta} ${fecha}`.trim());
  // Mientras llega la foto no hay nada que guardar.
  lienzo.setAttribute('aria-busy', 'true');
  $('ru-guardar').disabled = true;
  $('ru-error').hidden = true;
  dibujarPostal(lienzo, dia.parada?.orden ?? indice, etiqueta, fecha, lugar).then((lista) => {
    if (!lista || !lienzo.isConnected) return;
    lienzo.removeAttribute('aria-busy');
    $('ru-guardar').disabled = false;
  }, () => {
    if (!lienzo.isConnected) return;
    $('ru-error').textContent = 'No se pudo traer la foto. Elige otra llegada o vuelve a intentarlo.';
    $('ru-error').hidden = false;
  });
  if (!lienzo.isConnected) lamina.append(lienzo);
}

function vaciarLlegadas() {
  mostrarRecuerdos(false);
  movimientos = null;
  hitos = [];
  visitas = [];
  enLugares = false;
  $('ru-lugares').textContent = 'Lugares';
  jornadas = [];
  indice = 0;
  registro = '';
  for (const id of ['ru-fecha', 'ru-dia', 'ru-cruces', 'ru-volver']) $(id).textContent = '';
  // El refresco del precio puede haber sustituido el botón en los reportes.
  if (desdeHito) {
    const origen = [...$('hitos').querySelectorAll('button')].find((b) => b.dataset.explorar === desdeHito);
    (origen ?? $('t-ruta')).focus({ preventScroll: true });
    desdeHito = '';
  }
}

memoria.addEventListener('click', () => mostrarRecuerdos(true));
$('ru-ruta').addEventListener('click', () => mostrarRecuerdos(false));
$('ru-cumbres').addEventListener('click', () => {
  if (!$('cm-cumbres').hidden) return;
  if (personalizada) {
    personalizada = null;
    objetivos = [];
    actualizarRuta();
  }
  mostrarRecuerdos(false);
  $('ru-plan').hidden = true;
  $('ru-ruta').setAttribute('aria-pressed', 'false');
  $('ru-cumbres').setAttribute('aria-pressed', 'true');
  abrirCumbres((meta) => {
    personalizada = meta;
    objetivos = [];
    mostrarRecuerdos(false);
    modo(false);
    destino.value = String(meta.sats);
    actualizarRuta();
    destino.focus({ preventScroll: true });
  });
});
incluir.addEventListener('change', pintarEstampa);
$('ru-ant-dia').addEventListener('click', () => verPostal(indice - 1));
$('ru-sig-dia').addEventListener('click', () => verPostal(indice + 1));
$('ru-ver').addEventListener('click', () => abrirPelicula({ fecha: jornadas[indice].fecha, desde: $('ru-ver') }));
$('ru-volver').addEventListener('click', () => {
  mostrarRecuerdos(false);
  destino.selectedIndex = 0;
  actualizarRuta();
  destino.focus({ preventScroll: true });
});
$('ru-guardar').addEventListener('click', async () => {
  const lienzo = lamina.querySelector('canvas');
  if (!lienzo || recuerdos.hidden) return;
  const dia = jornadas[indice], detalle = incluir.checked;
  try {
    const png = await new Promise((resolver) => lienzo.toBlob(resolver, 'image/png'));
    if (!lienzo.isConnected || !ventana.open || jornadas[indice] !== dia || detalle !== incluir.checked) return;
    if (!png) throw new Error();
    const a = document.createElement('a');
    a.download = 'postal-del-valle.png';
    a.href = URL.createObjectURL(png);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  } catch {
    $('ru-error').textContent = 'No se pudo guardar la postal. Intenta de nuevo.';
    $('ru-error').hidden = false;
  }
});
