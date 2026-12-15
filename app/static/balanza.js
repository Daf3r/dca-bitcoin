// 372 · Por cada dólar. El mismo presupuesto en dos meses con compras.
import {entero, tituloMes, usd0} from './lib.js';

const montos=[1,10,25,50,100,200,500,1000];
const inicial=montos.indexOf(50);
// Cada escalón deja sitio en el platillo para la pila mayor de la pareja.
const pilas=[3,5,7,9,10,11,12,13];

// Año por año ya separó las compras de ventas y gastos. Dividir las dos
// sumas pondera cada compra por lo pagado, incluidas las compras extra.
export function mesesDeMercado(anios) {
  const meses=[];
  for(const a of anios) {
    a.meses.forEach((usd,i)=>{
      if(!(usd>0))return;
      const tasa=a.satsMes[i]/usd;
      if(tasa>0 && Number.isFinite(tasa)) {
        meses.push({mes:a.anio+'-'+String(i+1).padStart(2,'0'),tasa});
      }
    });
  }
  return meses.sort((a,b)=>a.mes.localeCompare(b.mes));
}

export function compararMercado(a,b,monto) {
  // El redondeo a sats enteros solo afecta al texto. Ni la inclinación
  // ni el porcentaje deberían cambiar al aumentar el presupuesto.
  const mayor=Math.max(a.tasa,b?.tasa??0);
  const cambio=b?(b.tasa/a.tasa-1)*100:0;
  const diferencia=Math.abs(cambio)<1e-9?0:cambio;
  return {
    sats:[a.tasa*monto,b?b.tasa*monto:null],
    barras:[a.tasa/mayor,b?b.tasa/mayor:0],
    angulo:diferencia?Math.sign(diferencia)*Math.min(6,10*Math.sqrt(Math.abs(b.tasa-a.tasa)/mayor)):0,
    diferencia,
  };
}

const cantidad=x=>x<.5?'Menos de 1 sat':entero(x)+(Math.round(x)===1?' sat':' sats');
function contraste(d) {
  if(!d)return 'Los mismos sats';
  const porcentaje=Math.abs(d)<.05?'<0.1':d<=-99.95?'>99.9':Number(Math.abs(d).toFixed(1)).toLocaleString('en-US');
  return porcentaje+'% '+(d>0?'más':'menos')+' sats';
}

const id=nombre=>document.getElementById('mv-'+nombre);
let instalado=false,cuenta,rol,meses=[],anterior=[],elegidos=false,paso=inicial;
let arte,carga;
function pesar({barras,angulo}) {
  if(!arte)return;
  const caja=id('arte');
  caja.style.setProperty('--mv-giro',angulo+'deg');
  const [izq,der]=caja.querySelectorAll('.mv-monedas');
  const altura=pilas[paso]/pilas.at(-1);
  if(meses.length===1) {
    izq.innerHTML=arte.billete();
    der.innerHTML=arte.monedas(altura);
  } else {
    izq.innerHTML=arte.monedas(barras[0]*altura);
    der.innerHTML=arte.monedas(barras[1]*altura);
  }
}

function comparar(anunciar=false) {
  if(!meses.length)return;
  const a=meses[id('a').selectedIndex];
  const b=meses.length>1?meses[id('b').selectedIndex]:null;
  const monto=usd0(montos[paso]),v=compararMercado(a,b,montos[paso]);
  id('usd').textContent=monto;
  id('menos').setAttribute('aria-disabled',String(paso===0));
  id('mas').setAttribute('aria-disabled',String(paso===montos.length-1));
  const [primero,segundo]=v.sats.map(x=>x==null?'':cantidad(x));
  id('sats-a').textContent=primero;
  id('sats-b').textContent=segundo;
  id('barra-a').style.width=v.barras[0]*100+'%';
  id('barra-b').style.width=v.barras[1]*100+'%';
  const pie=id('diferencia'), d=v.diferencia;
  const texto=b?contraste(d):'';
  pie.hidden=!b;
  pie.textContent=texto;
  pie.dataset.signo=d>0?'sube':d<0?'baja':'igual';
  id('leyenda').textContent=b
    ? 'Estimación según las compras de cada mes.'
    : 'Con un segundo mes registrado podrás comparar.';
  pesar(v);
  if(anunciar)id('anuncio').textContent=`Por cada ${monto}, ${tituloMes(a.mes)}, ${primero}.`+
    (b?` ${tituloMes(b.mes)}, ${segundo}. ${texto}.`:'');
}

// El dibujo llega al acercarse el puesto a la pantalla. No bloquea las
// cifras. Al llegar vuelve a consultar la selección vigente.
function ilustrar(caja) {
  if(arte||carga)return;
  const url=new URL('./arte-mercado.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  carga=import(url.href).then(modulo=>{
    arte=modulo;
    caja.innerHTML=arte.puesto();
    comparar();
  },()=>{ caja.hidden=true; });
}

function instalar() {
  instalado=true;
  const cambiar=i=>{
    if(i>=0 && i<montos.length) {
      paso=i;
      comparar(true);
    }
  };
  id('menos').addEventListener('click',()=>cambiar(paso-1));
  id('mas').addEventListener('click',()=>cambiar(paso+1));
  const campos=[id('a'),id('b')];
  for(const [i,campo] of campos.entries()) {
    campo.addEventListener('change',()=>{
      const otro=campos[1-i];
      if(otro.value===campo.value)otro.value=anterior[i];
      elegidos=true;
      anterior=campos.map(c=>c.value);
      comparar(true);
    });
  }
  const caja=id('arte');
  new IntersectionObserver(entradas=>{
    const visible=entradas.at(-1).isIntersecting;
    caja.toggleAttribute('data-visible',visible);
    if(visible)ilustrar(caja);
  }).observe(caja);
}

// El histórico puede aparecer encima del puesto y el nodo puede cambiar
// de columna los años. Conservar la lectura sin desplazar a quien está
// usando la otra columna, la barra de navegación o un diálogo.
export function anclarPuesto() {
  const puesto=document.getElementById('mercado-valle');
  if(!puesto || puesto.hidden || document.hidden || window.scrollY<=0 || document.querySelector('dialog[open]'))return;
  const foco=document.activeElement;
  const activo=puesto.contains(foco);
  if(!activo && foco?.closest('#principal'))return;
  const antes=puesto.getBoundingClientRect();
  if(!antes.height || antes.bottom<=0 || antes.top>=innerHeight ||
     (!activo && (antes.top>=innerHeight/2 || antes.bottom<=innerHeight/2)))return;
  return ()=>{
    if(puesto.hidden || document.activeElement!==foco)return;
    const despues=puesto.getBoundingClientRect();
    if(!despues.height)return;
    const salto=Math.round(despues.top)-Math.round(antes.top);
    if(salto)window.scrollBy({top:salto,behavior:'instant'});
  };
}

export function actualizarBalanza(anios,usuario,papel) {
  const seccion=document.getElementById('mercado-valle');
  const nueva=cuenta!==usuario||rol!==papel;
  const lista=mesesDeMercado(anios);
  // Las cotizaciones en vivo no alteran el coste histórico. Evitar cerrar
  // un selector abierto, reiniciar las pilas o interrumpir la lectura.
  if(!nueva && lista.length===meses.length &&
    lista.every((m,i)=>m.mes===meses[i].mes&&m.tasa===meses[i].tasa))return;
  cuenta=usuario;
  rol=papel;
  meses=lista;
  if(nueva||!meses.length) {
    paso=inicial;
    elegidos=false;
  }
  seccion.hidden=!meses.length;
  id('anuncio').textContent='';
  const campos=[id('a'),id('b')],previos=campos.map(c=>c.value);
  if(!meses.length) {
    anterior=[];
    for(const campo of campos)campo.replaceChildren();
    for(const clave of ['usd','sats-a','sats-b','diferencia','leyenda'])id(clave).textContent='';
    for(const barra of ['barra-a','barra-b'])id(barra).style.removeProperty('width');
    id('arte').style.removeProperty('--mv-giro');
    delete id('diferencia').dataset.signo;
    for(const plato of seccion.querySelectorAll('.mv-monedas'))plato.replaceChildren();
    return;
  }
  if(!instalado)instalar();
  const doble=meses.length>1;
  id('segundo').hidden=!doble;
  id('a').disabled=!doble;
  elegidos=elegidos&&doble&&previos.every(k=>meses.some(m=>m.mes===k));
  for(const [i,campo] of campos.entries()) {
    const opciones=meses.map(m=>new Option(tituloMes(m.mes),m.mes));
    campo.replaceChildren(...opciones);
    campo.value=elegidos?previos[i]:meses.at(doble?i-2:-1).mes;
  }
  anterior=campos.map(c=>c.value);
  comparar();
}
