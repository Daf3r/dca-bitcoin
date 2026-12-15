// Los habitantes sacan la clase, la merienda o el telescopio a la
// plaza. Un turno deja paso al siguiente sin abrir ninguna ventana.
import {paraje} from './ruta-lente.js';

const fiestas=new Set(['posada','iglesia','tamales','regalos','doce','patrias']);
const recogimiento=new Set(['ss-silencio','d-velitas','f31-doce','nb-doce']);
export function partitura(p,eclipse=false){
  if(fiestas.has(p.motivo)||recogimiento.has(p.turno))return null;
  const {hora:h,fecha:dia}=p;
  const cielo=paraje({dia,hora:h,eclipse});
  if((h<5.5||h>=21)&&!(eclipse||cielo.meteoros&&h>=21&&h<23))return null;
  if(p.mojado)return {id:'cafe'};
  if(cielo.noche||eclipse)return {id:'observatorio',cielo:eclipse?'eclipse':cielo.figura||'osa',meteoros:cielo.meteoros};
  const id=h<6.75||h>=11.95&&h<12.45||h>=17.5?'campana':
    h<7.75||h>=15.75&&h<17.5?'anden':
    h<9||h>=11.5&&h<14?'cafe':'escuela';
  return {id};
}

const grupos={
  escuela:['docente','mameluco'],campana:['lino','chico'],
  cafe:['alba','chico'],anden:['lino','grande'],observatorio:['guia','mameluco'],
};
export const mesa=id=>({escuela:6.6,observatorio:5.8,anden:3.7,cafe:5.6,campana:2.8})[id];
const limitar=t=>Math.min(1,Math.max(0,t));
const curva=t=>{const p=limitar(t);return p*p*(3-2*p);};

export function sociedad({id},{x,y,k,u},t){
  const salida=1-curva((t-.3)/2)+curva((t-15.4)/2.5);
  return grupos[id].map((tipo,i)=>{
    const signo=i===0?-1:1,acerca=id==='observatorio'&&!i;
    const paso=salida>0&&salida<1,tamano=tipo==='chico'?.87:i?.94:1.04;
    const dx=Math.min(10.87,mesa(id)+(acerca?3.45:3.93)+salida*2.7);
    const saluda=(id==='campana'||id==='anden')&&t>2+i&&t<9.4+i;
    const v={x:x+signo*dx*k,y:y-(i?.06:.42)*k,k:k*tamano/u,unidad:k*tamano,rol:i,
      tipo,lado:t>16?signo:-signo,luz:1,gesto:saluda?'saludo':'',marcha:paso,
      fase:Math.PI*2*(t*(paso?1.63:.47)+i*.33)};
    if(acerca)v.inclina=.12*(1-salida);
    return v;
  });
}

// La pizarra llega más arriba que los jugadores. El patio disponible
// cambia con cada turno. Buscar un hueco para el tablero y dos caras
// sin desplazar ni tapar a los vecinos sentados delante de la tienda.
export function lugarTaller(oficio,base,fijos){
  if(!oficio||base.k<=0)return base;
  const {x,y,k,iz,der}=base;
  const ancho=mesa(oficio.id);
  const alto=({escuela:12,anden:12.5,campana:2,cafe:6,observatorio:12})[oficio.id];
  const desde=iz+11*k,hasta=der-11*k;
  let costo=Infinity,centro=x;
  for(let u=desde;u<=hasta;u+=k*.24){
    let carga=Math.abs(x-u)/k*.21;
    for(const v of fijos){
      if(v.actor==='cruza')continue;
      const distancia=Math.abs(v.x-u)/k;
      const profundidad=(y-v.y)/k;
      const margen=2.42*(v.k??k)*(v.s??1)/k;
      const pieza=ancho+margen-distancia;
      const actor=3.42+margen-Math.abs(distancia-ancho-3.88);
      if(pieza>0)carga+=Math.min(3.7,pieza)*Math.max(0,alto-profundidad);
      if(actor>0)carga+=Math.min(3.2,actor)*Math.max(.25,10.3-profundidad)*.88;
    }
    if(carga<costo){centro=u;costo=carga;}
  }
  const primerPlano=Math.min(y+2.21*base.u,(base.H??Infinity)-2.02*base.u,
    Number.isFinite(base.borde)?base.borde-1.56*base.u:Infinity);
  return {...base,x:centro,y:Math.max(y,primerPlano)};
}
