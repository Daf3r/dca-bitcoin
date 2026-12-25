// El álbum y el anuario comparten el cronista y los datos del libro.
// Solo la elección de oso y pañuelo se recuerda en el dispositivo.
import { $, R, S } from './estado.js';
import { abrirComprobante } from './comprobante.js';
import { entero, fechaCorta, fechaHablada, hoyISO, libroAnual, medallas, semillero, ZONA } from './lib.js';
import { arbolFamiliar, brote, postal, postalFamiliar, relieveAnual, retratoCronista } from './arte-postal.js';
import { conBorde } from './postal-llegada.js';
import { abrirCarta } from './capsulas.js';
import { cartaAbierta, insigniaPiedra, insigniaCumbre } from './arte-sellos.js';
import { primeraVisita } from './cuaderno.js';
import { miniLinea } from './cifras.js';
import { pintarTitulo } from './pintar.js';
import { alIrse } from './ventanas.js';

const nodo = (tag, texto) => {
  const el = document.createElement(tag);
  if (texto != null) el.textContent = texto;
  return el;
};
const CLAVE = 'libro.album.cronista';
const OSOS = [['grande', 'Mayor'], ['chico', 'Pequeño'], ['mameluco', 'Camisita']];
const TELAS = [['rojo', 'Rojo'], ['azul', 'Añil'], ['verde', 'Jade'], ['oro', 'Miel']];
function leerPreferencia() {
  let datos;
  try { datos = JSON.parse(localStorage.getItem(CLAVE)); } catch { /* primera visita o almacenamiento bloqueado */ }
  const elegir = (lista, valor) => lista.find(([id]) => id === valor)?.[0] ?? lista[0][0];
  return { quien: elegir(OSOS, datos?.quien), color: elegir(TELAS, datos?.color) };
}
let preferencia = leerPreferencia();
export const preferenciaCronista = () => preferencia;

const dialogo = $('d-cronista'), formulario = dialogo.querySelector('form');
function opciones(caja, lista, campo, retrato) {
  const bloque = nodo('div');
  for (const [id, nombre] of lista) {
    const opcion = nodo('label'), input = nodo('input');
    input.type = 'radio';
    input.name = campo;
    input.value = id;
    opcion.append(input);
    if (retrato) opcion.insertAdjacentHTML('beforeend', retratoCronista(id));
    else {
      const muestra = nodo('i');
      muestra.dataset.panuelo = id;
      opcion.append(muestra);
    }
    opcion.append(nodo('span', nombre));
    bloque.append(opcion);
  }
  $(caja).append(bloque);
}
// La portada, tal como va a quedar. El oso nuevo se asoma detrás de la mesa.
let mesDeMuestra = 1;
function muestra() {
  const { quien, color } = formulario.elements, vista = $('cr-vista');
  dialogo.dataset.panuelo = color.value;
  if (vista.firstElementChild?.getAttribute('data-quien') === quien.value && vista.dataset.mes === String(mesDeMuestra)) return;
  vista.dataset.mes = String(mesDeMuestra);
  vista.innerHTML = postal(0, mesDeMuestra, quien.value).replaceAll('po-farol', 'cr-farol');
}
formulario.addEventListener('change', muestra);
$('cr-cancelar').addEventListener('click', () => dialogo.close('cancelar'));
/** @param {() => void} alGuardar @param {number} mes el de la portada que se está viendo */
export function elegirCronista(alGuardar, mes) {
  if (!formulario.elements.quien) {
    opciones('cr-osos', OSOS, 'quien', true);
    opciones('cr-colores', TELAS, 'color', false);
  }
  formulario.elements.quien.value = preferencia.quien;
  formulario.elements.color.value = preferencia.color;
  mesDeMuestra = mes;
  muestra();
  dialogo.returnValue = '';
  dialogo.addEventListener('close', () => {
    alIrse(dialogo, () => $('cr-vista').replaceChildren());
    if (dialogo.returnValue !== 'guardar') return;
    preferencia = { quien: formulario.elements.quien.value, color: formulario.elements.color.value };
    try { localStorage.setItem(CLAVE, JSON.stringify(preferencia)); } catch { /* dura esta visita */ }
    alGuardar();
  }, { once: true });
  dialogo.showModal();
}

// El árbol representa a las cuentas activas ahora. Las iniciales se
// añaden como texto local al final. La lámina de papel omite ese grupo.
const fechaSV = new Intl.DateTimeFormat('en-CA', { timeZone: ZONA, year: 'numeric', month: '2-digit', day: '2-digit' });
// Huellas del libro, sin incluirlas en la cuenta de medallas. Las visitas
// proceden del cuaderno local. Nunca se reconstruyen accesos de personas.
function primerasHuellas(anio,carta) {
  const lista = [];
  const primera = (tipo, marcas, leyenda, dibujo) => {
    const fecha = marcas.filter(Boolean).sort()[0];
    if (fecha?.startsWith(`${anio}-`)) lista.push({tipo,fecha,leyenda,dibujo});
  };
  const fechas = (filas, campo) => filas.filter(f => f[campo]).map(f => fechaSV.format(new Date(f[campo] * 1000)));
  primera('cumbre',fechas(S.firmas,'creado'),'Primera firma en la cumbre',insigniaCumbre());
  primera('piedra',fechas(S.piedritas,'creado'),'Primera piedrita',insigniaPiedra());
  if (carta) primera('correo',fechas([carta],'abierta_ts'),'Leer la primera carta',cartaAbierta());
  const visita = primeraVisita();
  if (visita) primera('visita',[visita.fecha],`Primera visita anotada aquí · ${visita.nombre}`,visita.svg);

  const caja = $('an-huellas');
  caja.replaceChildren();
  caja.hidden = !lista.length;
  if (!lista.length) return;
  const titulo = nodo('h4','Primeras huellas');
  const rastro = nodo('ol');
  for (const {tipo,fecha,leyenda,dibujo} of lista.sort((a,b) => a.fecha.localeCompare(b.fecha))) {
    const marca = nodo('li'), icono = nodo('span');
    icono.dataset.huella = tipo;
    icono.setAttribute('aria-hidden','true');
    icono.innerHTML = dibujo;
    const cuando = nodo('time',fechaHablada(fecha));
    cuando.dateTime = fecha;
    const texto = nodo('span');
    texto.append(nodo('strong',leyenda),cuando);
    if (tipo === 'correo') {
      const leer = nodo('button');
      leer.type = 'button';
      leer.append(icono,texto);
      leer.addEventListener('click', () => abrirCarta(carta.id));
      marca.append(leer);
    } else marca.append(icono,texto);
    rastro.append(marca);
  }
  caja.append(titulo,rastro);
}

// En la vitrina sólo hay fechas, piezas y autores del libro. Las cartas
// abiertas se leen a petición en su propio diálogo. El papel omite la sala.
function museo(anio,abiertas) {
  const sala=$('an-museo');
  sala.replaceChildren();
  const piezas=semillero(R.items).map(b=>({...b,tipo:'planta'}));
  const exponer=(filas,tipo,campo)=>{
    for (const f of filas) {
      if (!f[campo]) continue;
      const fecha=fechaSV.format(new Date(f[campo]*1000));
      piezas.push({tipo,fecha,id:f.id,hito:f.hito});
    }
  };
  exponer(abiertas,'carta','abierta_ts');
  exponer(S.firmas,'firma','creado');
  exponer(S.piedritas,'piedrita','creado');
  const visita=primeraVisita();
  if (visita) piezas.push({...visita,tipo:'fauna'});
  sala.hidden=!piezas.length;
  if (sala.hidden) return;
  piezas.sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.id??0)-(b.id??0));
  const anios=[...new Set(piezas.map(p=>p.fecha.slice(0,4)))].reverse();
  const cab=nodo('div'), sel=nodo('select'), vitrina=nodo('div');
  cab.append(nodo('h4','Museo familiar'),sel);
  sel.setAttribute('aria-label','Año del museo');
  for (const a of anios) sel.add(new Option(a,a));
  if(anios.includes(String(anio))) sel.value=String(anio);
  sala.append(cab,vitrina);
  function cambiar() {
    vitrina.replaceChildren();
    const deAqui=piezas.filter(p=>p.fecha.startsWith(sel.value+'-'));
    const jardin=deAqui.find(p=>p.tipo==='planta');
    if(jardin) {
      const figura=nodo('figure'), texto=nodo('figcaption');
      figura.innerHTML=brote(jardin.edad);
      texto.append(nodo('small',`Aniversario ${jardin.edad}`),nodo('strong',jardin.especie),nodo('time',fechaHablada(jardin.fecha)));
      if (sel.value === String(anio)) {
        const b = nodo('button', 'Ver el mes');
        b.type = 'button';
        b.onclick = () => irAlMes(Number(jardin.fecha.slice(5,7))-1);
        texto.append(b);
      }
      figura.append(texto);
      vitrina.append(figura);
    }
    const recuerdos=deAqui.filter(p=>p!==jardin);
    if(!recuerdos.length) return;
    const cajon=nodo('details'), lista=nodo('ol');
    cajon.append(nodo('summary',cuenta(recuerdos.length,'recuerdo')),lista);
    vitrina.append(cajon);
    // Limitar el trabajo para años con muchas firmas.
    let n=0;
    function pagina() {
      const lote=recuerdos.slice(n,n+12);
      for (const pieza of lote) {
        const li=nodo('li'), icono=nodo('span'), t=nodo('span');
        const carta=pieza.tipo==='carta', firma=pieza.tipo==='firma';
        icono.setAttribute('aria-hidden','true');
        icono.innerHTML=carta?cartaAbierta():firma?insigniaCumbre():pieza.svg??insigniaPiedra();
        const nombre=carta?'Leer carta':firma?`Firma · ${entero(pieza.hito)} sats`:pieza.nombre??'Piedrita';
        t.append(nodo('strong',nombre),nodo('time',fechaHablada(pieza.fecha)));
        const delAnio = sel.value === String(anio);
        if(carta || delAnio){
          const abrir=nodo('button');
          abrir.type='button';
          abrir.append(icono,t);
          if (carta) abrir.addEventListener('click',()=>abrirCarta(pieza.id));
          else {
            abrir.setAttribute('aria-label', t.textContent + ' · Ver el mes');
            abrir.onclick = () => irAlMes(Number(pieza.fecha.slice(5,7))-1);
          }
          li.append(abrir);
        }else li.append(icono,t);
        lista.append(li);
      }
      n+=lote.length;
      mas.hidden=n>=recuerdos.length;
    }
    const mas=nodo('button','Ver más recuerdos');
    mas.type='button';
    mas.addEventListener('click',()=>{
      const inicio=n;
      pagina();
      const nuevo=lista.children[inicio];
      if(nuevo){nuevo.tabIndex=-1;nuevo.focus();}
    });
    cajon.append(mas);
    cajon.addEventListener('toggle',()=>{if(cajon.open&&!n)pagina();});
  }
  sel.addEventListener('change',cambiar);
  cambiar();
}

// El archivo se construye con la ilustración original y nunca desde el DOM
// del anuario, que puede contener fotografías de la montaña e iniciales.
const postales=$('d-postales'),enlacePostal=$('po-guardar'),artePostal=$('po-arte');
const diaPostal=$('po-fecha'),panelFecha=$('po-calendario'),pausaPostal=$('po-pausa');
let urlPostal,autorPostal,postalActiva,movimientoPostal;
let intentoPostal=0,detenida=false;
function soltarPostal(){
  movimientoPostal?.soltar();
  movimientoPostal=null;
  postalActiva=null;
  if(urlPostal)URL.revokeObjectURL(urlPostal);
  urlPostal=null;
  enlacePostal.removeAttribute('href');
  enlacePostal.removeAttribute('download');
  enlacePostal.hidden=true;
  artePostal.replaceChildren();
  artePostal.removeAttribute('aria-label');
  artePostal.removeAttribute('aria-busy');
  pausaPostal.hidden=true;
}
function prepararArchivo(datos,nombre){
  urlPostal=URL.createObjectURL(datos);
  enlacePostal.href=urlPostal;
  enlacePostal.download=`valle-${nombre}`;
  enlacePostal.hidden=false;
}
// (462) La foto se guarda con su borde de papel. Si no llega o se eligió otra, no hay archivo que ofrecer.
async function prepararFoto(cual,nombre,turno){
  const lienzo=document.createElement('canvas');
  try{await conBorde(lienzo,cual);}catch{return;}
  const datos=await new Promise(listo=>lienzo.toBlob(listo,'image/jpeg',.92));
  if(datos&&turno===intentoPostal&&postales.open)prepararArchivo(datos,`${nombre}.jpg`);
}
function reproducirPostal(){
  movimientoPostal?.soltar();
  movimientoPostal=null;
  pausaPostal.hidden=true;
  if(!postalActiva||!postales.open||document.documentElement.dataset.efectos!=='todos')return;
  movimientoPostal=autorPostal.animarPostal(artePostal);
  movimientoPostal.pausar(detenida||document.hidden);
  pausaPostal.hidden=false;
  pausaPostal.textContent=detenida?'Continuar':'Pausar';
}
function revelarFecha(){
  if(!autorPostal||panelFecha.hidden||!postales.open)return;
  const turno=++intentoPostal;
  soltarPostal();
  const estampa=autorPostal.postalDelDia(diaPostal.value);
  diaPostal.setAttribute('aria-invalid',String(!estampa));
  if(!estampa){
    $('po-escena').textContent='Elige una fecha válida para ver la postal.';
    artePostal.hidden=true;
    return;
  }
  $('po-escena').textContent=estampa.titulo;
  postalActiva=estampa;
  artePostal.hidden=false;
  artePostal.innerHTML=estampa.svg;
  artePostal.setAttribute('aria-label',estampa.titulo);
  prepararFoto(estampa.foto,estampa.dia,turno);
  reproducirPostal();
}
async function buscarPostal(turno){
  if(!diaPostal.value)diaPostal.value=window.libroCielo?.dia()??hoyISO();
  if(!autorPostal){
    $('po-escena').textContent='Preparando el paisaje…';
    artePostal.setAttribute('aria-busy','true');
    const traer=nombre=>{
      const url=new URL('./'+nombre+'.js',import.meta.url);
      url.search=new URL(import.meta.url).search;
      return import(url.href);
    };
    try{
      const [escenas,ritmo]=await Promise.all([traer('estaciones-tv'),traer('ritmo-postal')]);
      autorPostal={...escenas,...ritmo};
    }catch{
      if(turno!==intentoPostal||!postales.open)return;
      artePostal.removeAttribute('aria-busy');
      $('po-escena').textContent='Sin conexión. Vuelve a elegir «Por fecha» para reintentar.';
      return;
    }
  }
  if(turno===intentoPostal)revelarFecha();
}
function elegirPostal(boton){
  const turno=++intentoPostal;
  soltarPostal();
  for(const b of $('po-motivos').children)b.setAttribute('aria-pressed',String(b===boton));
  const motivo=boton.dataset.paisaje;
  panelFecha.hidden=motivo!=='fecha';
  postales.toggleAttribute('data-fecha',!panelFecha.hidden);
  artePostal.hidden=false;
  detenida=false;
  if(!panelFecha.hidden){
    buscarPostal(turno);
    return;
  }
  artePostal.innerHTML=postalFamiliar(motivo);
  artePostal.setAttribute('aria-label',`${boton.textContent}. Los tres ositos saludan junto a la laguna, bajo la montaña.`);
  prepararFoto(`familia-${motivo}`,motivo,turno);
}
for(const b of $('po-motivos').children)b.onclick=()=>elegirPostal(b);
diaPostal.addEventListener('input',revelarFecha);
pausaPostal.onclick=()=>{
  detenida=!detenida;
  movimientoPostal?.pausar(detenida);
  pausaPostal.textContent=detenida?'Continuar':'Pausar';
};
const nivelPostal=new MutationObserver(reproducirPostal);
document.addEventListener('visibilitychange',()=>movimientoPostal?.pausar(detenida||document.hidden));
$('an-postales').onclick=()=>{
  diaPostal.value='';
  elegirPostal($('po-motivos').firstElementChild);
  $('an-postales').focus({preventScroll:true});
  postales.showModal();
  postales.scrollTop=0;
  nivelPostal.observe(document.documentElement,{attributeFilter:['data-efectos']});
  pintarTitulo();
};
$('po-cerrar').onclick=()=>postales.close();
postales.addEventListener('close',()=>{
  if(postales.open)return;
  intentoPostal++;
  nivelPostal.disconnect();
  alIrse(postales,()=>{
    soltarPostal();
    diaPostal.value='';
    diaPostal.removeAttribute('aria-invalid');
    $('po-escena').textContent='';
  });
  pintarTitulo();
});

function pintarFamilia(anio) {
  const personas = S.familia?.personas ?? 0;
  const iniciales = [...(S.familia?.iniciales ?? '')].slice(0, personas);
  const arbol = $('an-arbol');
  arbol.innerHTML = arbolFamiliar(iniciales.length);
  const frutas = arbol.querySelectorAll('.an-iniciales text');
  frutas.forEach((f, i) => { f.textContent = iniciales[i]; });
  $('an-tab-familia').hidden = !personas;
  const n = personas > 1 ? `${personas} personas comparten hoy el libro.` : 'Hoy hay una persona en el libro.';
  const leyenda = iniciales.length > frutas.length ? ` Se muestran ${frutas.length} iniciales.` : '';
  $('an-personas').textContent = n + leyenda;
  const deEsteAnio = (ts) => ts && fechaSV.format(new Date(ts * 1000)).startsWith(`${anio}-`);
  const firmas = S.firmas.filter((f) => deEsteAnio(f.creado)).length;
  const abiertas = S.capsulas.filter((c) => c.abierta && c.texto && c.abierta_ts)
    .sort((a, b) => a.abierta_ts - b.abierta_ts || a.id - b.id);
  const cartas = abiertas.filter(c=>deEsteAnio(c.abierta_ts));
  primerasHuellas(anio,abiertas[0]);
  museo(anio,abiertas);
  const piedras = S.piedritas.filter((p) => deEsteAnio(p.creado)).length;
  const huellas = $('an-participacion');
  huellas.replaceChildren();
  for (const [total,tipo] of [[firmas,'firma'],[piedras,'piedrita'],[cartas.length,'carta']]) {
    if (total) huellas.append(nodo('span',cuenta(total,tipo)));
  }
  if (!firmas && !piedras && !cartas.length && $('an-huellas').hidden && $('an-museo').hidden) {
    huellas.append(nodo('p', `En ${anio} aún no hay recuerdos. Aquí aparecerán las cartas abiertas, las firmas de cumbre y las piedritas de la familia.`));
  }
  const lista = $('an-otras');
  lista.replaceChildren();
  const otras = cartas.filter(c => c !== abiertas[0]);
  if (!otras.length) return;
  lista.append(nodo('h4', `${otras.length === cartas.length ? 'Cartas' : 'Más cartas'} de ${anio}`));
  for (const c of otras.reverse()) {
    const leer = nodo('button'), texto = nodo('span');
    leer.type = 'button';
    leer.innerHTML = cartaAbierta();
    texto.append(nodo('strong', 'Leer carta'), nodo('small', `Abierta el ${fechaHablada(fechaSV.format(new Date(c.abierta_ts * 1000)))}`));
    leer.append(texto);
    leer.addEventListener('click', () => abrirCarta(c.id));
    lista.append(leer);
  }
}

const anuario = $('d-anuario');
const enPapel = new IntersectionObserver((entradas) => {
  for (const e of entradas) e.target.toggleAttribute('data-visible', e.isIntersecting && anuario.open);
}, { root: $('an-papel') });
const mayus = (texto) => texto[0].toUpperCase() + texto.slice(1);
const cuenta = (n, nombre) => `${entero(n)} ${nombre}${n === 1 ? '' : 's'}`;
const cumbres = $('an-cumbres');
const antes = $('an-antes'), despues = $('an-despues');
// Tanto la tabla como el museo vuelven a usar el selector del relieve.
function irAlMes(i) {
  const pico = cumbres.children[i];
  if (!pico) return;
  irA($('an-tab-balance'));
  pico.click();
  $('an-diario').open = true;
  const titulo = $('an-diario').querySelector('summary');
  titulo.focus({preventScroll:true});
  titulo.scrollIntoView({block:'center',behavior:'instant'});
}

function diario(anio, mes, nombre) {
  const panel = $('an-diario');
  const clave = anio + '-' + String(mes + 1).padStart(2, '0');
  const filas = R.items.filter(c => !c.anulada_ts && c.fecha.startsWith(clave + '-'));
  const titulo = nodo('summary', filas.length ? cuenta(filas.length,'movimiento') + ' en ' + nombre : 'Sin movimientos en ' + nombre);
  const lista = nodo('ol'), mas = nodo('button','Ver más movimientos');
  mas.type = 'button';
  mas.className = 'enlace';
  let n = 0;
  function pagina() {
    const inicio = n;
    for (const c of filas.slice(n, n + 8)) {
      const salida = c.tipo === 'venta';
      const li = nodo('li'), b = nodo('button');
      b.type = 'button';
      b.setAttribute('aria-haspopup','dialog');
      const fecha = nodo('time',fechaCorta(c.fecha));
      fecha.dateTime = c.fecha;
      const monto = nodo('strong',(salida ? '−' : '+') + entero(c.sats) + ' sats');
      b.append(fecha,nodo('span',salida ? 'Salida' : 'Compra'),monto);
      if (salida) b.className = 'an-salida';
      b.onclick = () => {
        // Al cerrar un diálogo anidado el navegador restaura el foco al invocador.
        b.focus({preventScroll:true});
        abrirComprobante('c' + c.id);
      };
      li.append(b);
      lista.append(li);
      n++;
    }
    mas.hidden = n >= filas.length;
    if (inicio) lista.children[inicio]?.firstChild.focus();
  }
  mas.hidden = true;
  mas.onclick = pagina;
  panel.ontoggle = () => { if (panel.open && n === 0) pagina(); };
  panel.replaceChildren(titulo,lista,mas);
  if (!filas.length) lista.append(nodo('li','El saldo se mantuvo durante este mes.'));
  if (panel.open) pagina();
}

function pintarPerfil(a, tope) {
  const meses = a.meses;
  const alturas = meses.map((m) => m.sats / tope);
  $('an-relieve').innerHTML = relieveAnual(alturas, a.anteriores);
  $('an-relieve').querySelectorAll('.an-montes > i').forEach((monte, i) => {
    monte.style.height = `${alturas[i] * 55 / .75}%`;
    monte.style.zIndex = String(20 - Math.round(alturas[i] * 18)); // los bajos, delante
  });
  const leer = (i) => {
    const m = meses[i];
    const ind = $('an-lectura');
    const titulo = nodo('strong', mayus(m.nombre));
    if (m.sats === tope) titulo.append(nodo('small', 'Más sats comprados'));
    const total = nodo('b', `${entero(m.sats)} sats`);
    const texto = nodo('span', `${cuenta(m.compras, 'compra')} · Salidas ${entero(m.salida)} · Saldo ${entero(m.saldo)}`);
    ind.replaceChildren(titulo, total, texto);
    diario(a.anio, i, m.nombre);
    [...cumbres.children].forEach((b, j) => {
      b.setAttribute('aria-pressed', String(i === j));
      b.tabIndex = i === j ? 0 : -1;
    });
    antes.disabled = i === 0;
    despues.disabled = i === meses.length - 1;
    antes.onclick = () => leer(i - 1);
    despues.onclick = () => leer(i + 1);
  };
  cumbres.replaceChildren(...meses.map((m, i) => {
    const b = nodo('button');
    b.type = 'button';
    b.style.setProperty('--nivel', `${75 - alturas[i] * 55}%`);
    const mes = nodo('span', mayus(m.nombre).slice(0, 3));
    b.title = mayus(m.nombre);
    b.setAttribute('aria-label', `${mes.textContent}, ${entero(m.sats)} sats comprados`);
    b.append(nodo('i'), mes);
    b.onclick = () => leer(i);
    b.onkeydown = (e) => {
      const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: meses.length - 1 }[e.key];
      if (k == null) return;
      e.preventDefault();
      if (!meses[k]) return;
      leer(k);
      cumbres.children[k].focus({ preventScroll: true });
    };
    return b;
  }));
  const pico = alturas.indexOf(1);
  leer(pico === -1 ? meses.length - 1 : pico);
}

const menu = $('an-menu'), orden = $('an-orden'), modo = $('an-completo');
const capitulos = () => [...menu.children].filter((t) => !t.hidden);
const actual = () => menu.querySelector('[aria-selected="true"]');
const seguido = () => modo.getAttribute('aria-pressed') === 'true';

function enlace(boton, tab) {
  boton.hidden = !tab;
  boton.querySelector('span').textContent = tab?.textContent.trim() ?? '';
  boton.onclick = tab ? () => irA(tab) : null;
}

function irA(seccion, enfocar = true) {
  const papel = $('an-papel'), tabs = capitulos(), i = tabs.indexOf(seccion);
  const continuo = seguido();
  const inicio = enfocar && !continuo ? orden.offsetTop + orden.offsetHeight + parseFloat(getComputedStyle(menu).marginTop) : 0;
  const anclar = enfocar && !continuo && (papel.scrollTop >= inicio - 12 || papel.clientHeight < 480);
  menu.hidden = $('an-nav').hidden = continuo;
  $('an-capitulo').textContent = continuo ? `${tabs.length} capítulos` : `Capítulo ${i+1} de ${tabs.length}`;
  for (const tab of menu.children) {
    const activo = tab === seccion;
    const panel = $(tab.getAttribute('aria-controls'));
    tab.setAttribute('aria-selected', String(activo));
    tab.tabIndex = activo ? 0 : -1;
    panel.hidden = tab.hidden || (!continuo && !activo);
    panel.setAttribute('role', continuo ? 'region' : 'tabpanel');
    panel.setAttribute('aria-labelledby', continuo ? panel.querySelector('.an-guarda').id : tab.id);
  }
  enlace($('an-previo'), tabs[i - 1]);
  enlace($('an-siguiente'), tabs[i + 1]);
  if (anclar) papel.scrollTop = inicio;
  if (enfocar && !continuo) seccion.focus({ preventScroll: true });
}

modo.addEventListener('click', () => {
  const continuo = !seguido(), papel = $('an-papel');
  // Al soltar la cabecera fija se vuelve al capítulo que se estaba leyendo.
  const desdeAbajo = !continuo && papel.scrollTop > 0;
  const capitulo = desdeAbajo ? capitulos().find((tab) => {
    const panel = $(tab.getAttribute('aria-controls'));
    return panel.offsetTop + panel.offsetHeight > papel.scrollTop + orden.offsetHeight;
  }) ?? capitulos().at(-1) : actual();
  modo.setAttribute('aria-pressed', String(continuo));
  irA(capitulo, false);
  if (desdeAbajo) papel.scrollTop = Math.min(papel.scrollTop, orden.offsetTop);
});
for (const tab of menu.children) {
  tab.addEventListener('click', () => irA(tab));
  tab.addEventListener('keydown', (e) => {
    const tabs = capitulos();
    const n = tabs.length, i = tabs.indexOf(tab);
    const j = { ArrowRight: (i + 1) % n, ArrowLeft: (i + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (j == null) return;
    e.preventDefault();
    irA(tabs[j]);
  });
}
export function abrirAnuario(anio) {
  const a = libroAnual(R.items, anio);
  const ganadas = medallas(R).filter((m) => m.ganada && m.fecha.startsWith(`${anio}-`)).length;
  $('an-anio').textContent = String(anio);
  $('an-hasta').textContent = `Hasta el ${fechaHablada(a.hasta)}`;
  pintarFamilia(anio);
  const variacion = a.saldo - a.inicial;
  const neto = `${variacion > 0 ? '+' : ''}${entero(variacion)} sats`;
  const cifras = [['Saldo en sats', a.saldo], ['Entradas', a.entradas], ['Salidas', a.salidas]];
  $('an-cifras').replaceChildren(...cifras.map(([titulo, valor], i) => {
    const par = nodo('div');
    const dd = nodo('dd', entero(valor));
    par.append(nodo('dt', titulo), dd);
    if (i === 0) {
      dd.append(nodo('small', `${neto} en el año`));
      const linea = miniLinea([a.inicial, ...a.meses.map((m) => m.saldo)], 'Evolución del saldo al cierre de cada mes');
      if (linea) dd.append(linea);
    }
    return par;
  }));
  const med = ganadas ? ` · ${cuenta(ganadas, 'medalla')}` : '';
  $('an-bajada').textContent = `${cuenta(a.compras, 'compra')}${med}`;
  $('an-inicio').textContent = `Saldo inicial · ${entero(a.inicial)} sats`;
  const cambio = nodo('strong', `Cambio neto · ${neto}`);
  $('an-inicio').append(cambio);
  const tope = Math.max(1, ...a.meses.map((m) => m.sats));
  pintarPerfil(a, tope);
  modo.setAttribute('aria-pressed', 'false');
  irA($('an-tab-balance'), false);
  const campos = [...anuario.querySelectorAll('thead th')].slice(1);
  $('an-meses').replaceChildren(...a.meses.map((m,i) => {
    const tr = nodo('tr');
    const th = nodo('th'), enlace = nodo('button', mayus(m.nombre));
    enlace.type = 'button';
    enlace.setAttribute('aria-label', mayus(m.nombre)+' · Ver movimientos');
    enlace.onclick = () => irAlMes(i);
    th.append(enlace);
    th.scope = 'row';
    if (m.sats === tope) tr.className = 'an-max';
    const entrada = nodo('td', entero(m.sats));
    tr.style.setProperty('--mes', `${m.sats / tope * 100}%`);
    const barra = nodo('i');
    barra.setAttribute('aria-hidden', 'true');
    th.append(barra);
    tr.append(th, nodo('td', entero(m.compras)), entrada, nodo('td', entero(m.salida)), nodo('td', entero(m.saldo)));
    campos.forEach((campo, i) => {
      const etiqueta = nodo('span', campo.textContent);
      etiqueta.setAttribute('aria-hidden', 'true');
      tr.cells[i + 1].prepend(etiqueta);
    });
    return tr;
  }));
  anuario.showModal();
  pintarTitulo(); // También se usa para los metadatos del PDF.
  $('an-papel').scrollTop = 0;
  enPapel.observe($('an-arbol'));
  enPapel.observe($('an-relieve'));
}
$('an-cerrar').addEventListener('click', () => anuario.close());
$('an-imprimir').addEventListener('click', async () => {
  await document.fonts.ready;
  if (anuario.open) window.print();
});
anuario.addEventListener('close', () => {
  pintarTitulo();
  enPapel.disconnect();
  for (const el of [$('an-arbol'), $('an-relieve')]) el.removeAttribute('data-visible');
  antes.onclick = despues.onclick = null;
  $('an-diario').ontoggle = null;
  alIrse(anuario, () => {
    $('an-diario').open = false;
    $('an-diario').replaceChildren();
    for (const id of ['an-museo', 'an-arbol', 'an-meses', 'an-otras', 'an-anio', 'an-cifras', 'an-personas', 'an-participacion', 'an-huellas', 'an-hasta', 'an-bajada', 'an-lectura', 'an-inicio', 'an-relieve', 'an-cumbres']) $(id).replaceChildren();
  });
});
