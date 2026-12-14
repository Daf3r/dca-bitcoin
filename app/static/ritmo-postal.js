// La pantalla usa Web Animations para poder detenerla. El fichero incluye
// solo los fotogramas que le corresponden en CSS, sin scripts ni recursos
// remotos. Ambos leen los mismos gestos y los mismos tiempos.
const girar=g=>`rotate(${g}deg)`;
const subir=y=>`translateY(${y}px)`;
const mover=x=>`translateX(${x}px)`;
const rotacion=[girar(0),girar(360)];
const vaho=['translate(0,0)','translate(5px,-11px)','translate(-3px,-19px)'];
const gestos=[
  ['cara',5.9,[girar(-2),girar(1.7),girar(-2)]],
  ['ojos',5.3,['scaleY(1)','scaleY(1)','scaleY(.1)','scaleY(1)','scaleY(1)'],[0,44,46,48,100]],
  ['saludo',6.7,[0,9,-7,9,-5,0,0].map(girar),[0,6,12,18,24,30,100]],
  ['beber',8,[subir(0),subir(-17),subir(-17),subir(0),subir(0)],[0,15,24,37,100]],
  ['aspas',11,rotacion,null,null,'linear'],
  ['celaje',39,[mover(-26),mover(28)],null,null,'ease-in-out',true],
  ['agua',5,[mover(-5),mover(8)],null,null,'ease-in-out',true],
  ['piscucha',6.5,['translate(-9px,2px) rotate(-4deg)','translate(12px,-8px) rotate(6deg)'],null,null,'ease-in-out',true],
  ['petalos',9,['translate(0,-42px)','translate(13px,2px)','translate(31px,45px)','translate(42px,89px)'],null,[0,1,1,0]],
  ['destellos',4,null,null,[.31,1,.31]],
  ['fugaz',7,['translate(0,0)','translate(-48px,32px)','translate(-150px,100px)','translate(-150px,100px)'],[0,5,16,100],[0,1,0,0],'linear'],
  ['panoramica',45,[mover(75),mover(-75)]],
  ['bandera',4,['skewY(-4deg)','skewY(3deg)'],null,null,'ease-in-out',true],
  ['chorro',2.9,[subir(0),subir(-2),subir(0)]],
  ['lluvia',1.9,['translate(0,0)','translate(-4px,14px)','translate(-9px,29px)','translate(-13px,43px)'],null,[0,.87,.87,0],'linear'],
  ['tren',31,[-525,-8,0,755].map(mover),[0,32,69,100]],
  ['pelota',5.3,['translate(0,0) rotate(0deg)','translate(57px,-17px) rotate(105deg)',
    'translate(125px,1px) rotate(218deg)','translate(145px,-7px) rotate(254deg)','translate(189px,0) rotate(354deg)'],
    [0,30,63,73,100],null,'ease-in-out',true],
  ['pez',8.5,['translate(0,0)','translate(17px,-7px) rotate(-11deg)','translate(60px,16px) rotate(11deg)','translate(0,0)']],
  ['dic-viaje',10,[mover(-23),mover(21)],null,null,'ease-in-out',true],
  ['dic-toque',4.2,[girar(-9),girar(7),girar(-9)]],
  ['dic-brillo',3,null,null,[.32,.86,.32]],
  ['dic-ascua',2.7,[girar(-4),girar(3),girar(-4)],null,[.76,1,.76]],
  ['dic-polvo',23,rotacion,null,null,'linear'],
  ['dic-viaje .lv-dic-rueda',10,[girar(-30),girar(95)],null,null,'ease-in-out',true],
  ['dic-reloj',60,rotacion,null,null,'linear'],
  ...['dic-fiesta','dic-destellos'].map(c=>[c,4.2,['scale(.2)','scale(.8)','scale(1.13)','scale(1.3)'],
    [0,21,64,100],[0,1,.84,0]]),
  ...['humo','vapor','dic-vapor'].map(c=>[c,3.6,vaho,null,[.12,.96,.05]]),
];

function cuadros(transformaciones,porcentajes,opacidades){
  const n=Math.max(transformaciones?.length??0,opacidades?.length??0);
  return Array.from({length:n},(_,i)=>{
    const offset=(porcentajes?.[i]??100*i/(n-1))/100;
    const q={offset};
    if(transformaciones)q.transform=transformaciones[i];
    if(opacidades)q.opacity=opacidades[i];
    return q;
  });
}

function secuencias({svg}){
  return gestos.filter(([clase])=>svg.includes('lv-'+clase.split(' ')[0])).map(
    ([clase,duracion,formas,porcentajes,opacidades,curva='ease-in-out',vaiven=false])=>({
      selector:'.lv-'+clase,nombre:'postal-'+clase.replace(' .lv-','-'),duracion,curva,vaiven,
      inicio:clase==='tren'?-12:clase==='dic-fiesta'?-2.1:clase==='panoramica'?0:-duracion*.09,
      pasos:cuadros(formas,porcentajes,opacidades),
    }));
}

export function animarPostal(lienzo,estampa) {
  const activas=[];
  if(lienzo.animate)for(const g of secuencias(estampa)){
    let j=0;
    for(const el of lienzo.querySelectorAll(g.selector)){
      const retraso=g.inicio-(j++%6)*(g.selector==='.lv-fugaz'?1.7:1.23);
      activas.push(el.animate(g.pasos,{duration:1000*g.duracion,iterations:Infinity,
        easing:g.curva,delay:retraso*1000,direction:g.vaiven?'alternate':'normal'}));
    }
  }
  return {
    pausar:si=>{for(const a of activas)if(si)a.pause();else a.play();},
    soltar:()=>{for(const a of activas)a.cancel();activas.length=0;},
  };
}

export function archivoAnimado(estampa) {
  const reglas=secuencias(estampa).map(g=>{
    const claves=g.pasos.map(c=>`${Math.round(100*c.offset)}%{${c.transform?'transform:'+c.transform+';':''}${c.opacity!=null?'opacity:'+c.opacity:''}}`).join('');
    return `@keyframes ${g.nombre}{${claves}}${g.selector}{animation:${g.nombre} ${g.duracion}s ${g.curva} ${g.inicio}s infinite${g.vaiven?' alternate':''}}`;
  }).join('');
  const estilos=`<style>@media (prefers-reduced-motion:no-preference){${reglas}
    [data-oso="mameluco"] :is(.lv-cara,.lv-ojos){animation-delay:-3.4s}
    [data-oso="chico"] :is(.lv-cara,.lv-ojos){animation-delay:-2s}
    [data-oso="grande"] :is(.lv-cara,.lv-ojos){animation-delay:-1.2s}
    .lv-fugaz-1{animation-delay:-1.7s}.lv-fugaz-2{animation-delay:-3.4s}.lv-fugaz-3{animation-delay:-5.1s}
    }</style>`;
  return estampa.svg.replace('>','>'+estilos);
}
