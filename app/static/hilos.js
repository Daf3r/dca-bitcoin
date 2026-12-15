// 370–371 · El calendario del cielo y los hilos de la manta. Solo se
// preparan para la obra abierta en la galería, nunca para la portada o TV.
import {entero, fechaCorta, fechaLarga, mesesDelCielo, tituloMes, tramosDeManta} from './lib.js';
import {figuraDelMes, hiloDeSemanas, marcaCielo, marcaDeSemana} from './arte-historia.js';

const id = nombre=>document.getElementById('dh-'+nombre);
const cantidad = (n,unidad)=>entero(n)+' '+unidad+(n===1?'':'s');
const sats = n=>'+'+entero(n)+' sats';
const contiene = (g,i)=>g.mes ? g.indices.includes(i) : g.a<=i && i<=g.b;

function titulo(g,lista) {
  if(g.mes)return tituloMes(g.mes);
  if(g.tipo==='curso')return 'En curso';
  const nombre=g.tipo==='pausa'?'Pausa':g.a===g.b?'Semana':'Racha';
  return nombre+' · '+fechaLarga(lista[g.a].desde);
}

function rotulo(d,g) {
  const {grupos,lista}=d;
  if(d.tipo==='constelacion') {
    if(g)return [cantidad(g.n,'compra'),sats(g.sats)];
    return [grupos.length===1?'1 mes':entero(grupos.length)+' meses',cantidad(grupos.reduce((n,m)=>n+m.n,0),'compra')];
  }
  if(!g) {
    const mejor=Math.max(0,...grupos.map(t=>t.n?t.b-t.a+1:0));
    const pausas=grupos.filter(t=>t.tipo==='pausa').length;
    return [pausas?cantidad(pausas,'pausa'):'Sin pausas',mejor===1?'1 semana':entero(mejor)+' seguidas'];
  }
  const semanas=cantidad(g.b-g.a+1,'semana');
  if(g.tipo==='curso')return ['Semana abierta','Hasta el '+fechaCorta(lista[g.b].hasta)];
  if(g.tipo==='pausa')return [semanas,'Sin compras'];
  return [semanas,sats(g.sats)];
}

function capa(svg) {
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('pointer-events','none');
  svg.append(g);
  return g;
}

export function prepararHilos(d,items=[],hoy=undefined,dia=null) {
  const cielo=d?.tipo==='constelacion', manta=d?.tipo==='manta';
  const campo=id('grupo');
  campo.replaceChildren();
  id('enfoque').hidden=!cielo&&!manta;
  id('suma').firstElementChild.textContent=id('suma').lastElementChild.textContent='';
  if(!cielo&&!manta)return;
  const svg=id('lienzo').querySelector('svg');
  d.grupos=cielo ? mesesDelCielo(items,d.lista) : tramosDeManta(d.lista,hoy);
  if(cielo) {
    d.grupo=d.grupos.find(g=>g.mes===dia?.slice(0,7));
  } else {
    // Conservar las medidas del dibujo real, con 52 o 53 columnas, o las
    // hileras más anchas del primer año. No hace falta medir el diseño.
    d.celdas=Array.from(svg.querySelectorAll('rect.celda'),c=>({
      x:c.x.baseVal.value,y:c.y.baseVal.value,w:c.width.baseVal.value,h:c.height.baseVal.value,
    }));
  }
  d.trazo=capa(svg);
  d.marca=capa(svg);
  campo.setAttribute('aria-label',cielo?'Mes de la constelación':'Racha o pausa de la manta');
  const opciones=[new Option(cielo?'Todos los meses':'Manta completa','')];
  for(let j=d.grupos.length-1;j>=0;j--)opciones.push(new Option(titulo(d.grupos[j],d.lista),String(j)));
  campo.replaceChildren(...opciones);
}

export function indiceDelGrupo(d,valor) {
  d.grupo=valor===''?null:d.grupos[Number(valor)];
  return d.grupo?.indices?.at(-1)??d.grupo?.b??null;
}

export function enfocarHilo(d,i) {
  if(!d.grupos)return;
  const cielo=d.tipo==='constelacion';
  const g=i<0?null:d.grupo&&contiene(d.grupo,i)?d.grupo:d.grupos.find(t=>contiene(t,i));
  d.grupo=g;
  const svg=d.trazo.ownerSVGElement;
  // Al moverse dentro del mismo mes o racha solo cambia la selección.
  // El dibujo de la tela y las estrellas conserva su animación.
  if(d.pintado!==g) {
    d.pintado=g;
    svg.classList.toggle('hv-foco',!!g);
    d.trazo.innerHTML=cielo ? (g?figuraDelMes(d.puntos,g.indices):'') : hiloDeSemanas(d.celdas,d.grupos,g);
    id('grupo').value=g?String(d.grupos.indexOf(g)):'';
    const [arriba,abajo]=rotulo(d,g);
    id('suma').firstElementChild.textContent=arriba;
    id('suma').lastElementChild.textContent=abajo;
  }
  svg.querySelector('.pieza.sel')?.classList.remove('sel');
  if(i>=0)svg.querySelector(`.pieza[data-i="${i}"]`)?.classList.add('sel');
  d.marca.innerHTML=cielo ? marcaCielo(d.puntos,i) : marcaDeSemana(d.celdas[i]);
}
