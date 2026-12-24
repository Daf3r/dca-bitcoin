// 372 · Por cada dólar. El mismo presupuesto en dos meses con compras.
import {tituloMes, usd0} from './lib.js';
import {fracciones} from './cuentas.js';

const montos=[1,10,25,50,100,200,500,1000];
const inicial=montos.indexOf(50);
// Cada escalón deja sitio en el platillo para la pila mayor de la pareja.
const pilas=[3,5,7,9,10,11,12,13];

// Año por año ya separó las compras de ventas y gastos. Conservar las
// dos sumas evita redondear el precio medio antes de aplicar el presupuesto.
export function mesesDeMercado(anios) {
  const meses=[];
  for(const a of anios) {
    a.meses.forEach((usd,i)=>{
      const sats=a.satsMes[i],pagado=fracciones(usd);
      if(pagado && Number.isInteger(sats) && sats>0) {
        meses.push({mes:a.anio+'-'+String(i+1).padStart(2,'0'),sats:BigInt(sats),pagado});
      }
    });
  }
  return meses.sort((a,b)=>a.mes.localeCompare(b.mes));
}

export function compararMercado(a,b,monto) {
  // Las compras pueden tener ocho decimales. Solo se redondea al mostrar
  // los sats y las décimas de porcentaje. La balanza usa la razón completa.
  const presupuesto=fracciones(monto);
  const estimar=m=>(m.sats*presupuesto+m.pagado/2n)/m.pagado;
  // Sats por dólar de ambos meses con un denominador común.
  const izq=a.sats*(b?.pagado??1n),der=b?b.sats*a.pagado:0n;
  const mayor=Number(izq>der?izq:der);
  const cambio=b?der-izq:0n;
  const distancia=cambio<0n?-cambio:cambio;
  const diferencia=Number(cambio)*100/Number(izq);
  return {
    sats:[estimar(a),b?estimar(b):null],
    barras:[Number(izq)/mayor,Number(der)/mayor],
    angulo:Math.sign(diferencia)*Math.min(6,10*Math.sqrt(Number(distancia)/mayor)),
    diferencia,
    decimas:(distancia*1000n+izq/2n)/izq,
  };
}

const cantidad=x=>x===0n?'Menos de 1 sat':x.toLocaleString('en-US')+(x===1n?' sat':' sats');
function contraste(d,decimas) {
  if(!d)return 'Los mismos sats';
  const porcentaje=!decimas?'<0.1':d<0 && decimas>=1000n?'>99.9':(Number(decimas)/10).toLocaleString('en-US');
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
  const texto=b?contraste(d,v.decimas):'';
  pie.hidden=!b;
  pie.textContent=texto;
  pie.dataset.signo=d>0?'sube':d<0?'baja':'igual';
  id('leyenda').textContent=b
    ? 'Estimación según las compras de cada mes.'
    : 'Con un segundo mes registrado podrás comparar.';
  // (503) Plegado, el renglón ya dice lo que compraba el mismo dinero en los dos meses.
  id('resumen').textContent=`Con ${monto}: ${[a,b].map((m,i)=>m&&`${[primero,segundo][i]} en ${tituloMes(m.mes).toLowerCase()}`).filter(Boolean).reverse().join(', ')}`;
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
  if(!activo){
    // Al bajar con la rueda tras pulsar Gráficos, el foco puede seguir en
    // la barra. El teclado y los controles de otra tarjeta tienen prioridad.
    if(foco?.closest('#principal') && (!foco.closest('#pestanas') || foco.matches(':focus-visible')))return;
    // En dos columnas, que el puesto cruce el centro no basta para saber
    // cuál se está leyendo. Sin puntero se conserva la referencia central.
    if(puesto.parentElement.classList.contains('col-lateral') &&
       matchMedia('(hover: hover)').matches && !puesto.matches(':hover'))return;
  }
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
    lista.every((m,i)=>m.mes===meses[i].mes&&m.sats===meses[i].sats&&m.pagado===meses[i].pagado))return;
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
    for(const clave of ['usd','resumen','sats-a','sats-b','diferencia','leyenda'])id(clave).textContent='';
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
