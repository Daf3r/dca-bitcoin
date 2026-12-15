// El calendario cambia de un año a otro. En 2027 empiezan las visitas
// del fotógrafo, la boda y otros invitados que faltan en 2026.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {reparto,cajaVecino,COSAS} from '../app/static/arte-vecinos.js';
import {sitiosPueblo,lugaresPueblo} from '../app/static/arte-pueblo.js';
import {programaCalle,coreografia,instante} from '../app/static/calle-viva.js';
import {desenvolver} from '../app/static/costumbres-calle.js';

const ctx={document:{documentElement:{dataset:{},toggleAttribute(){},style:{setProperty(){}}},addEventListener(){}},
  localStorage:{getItem(){return null;},setItem(){},removeItem(){}},setInterval(){},Intl,Date,Math,Number,Object};
ctx.window=ctx;
runInNewContext(readFileSync(new URL('../app/static/cielo.js',import.meta.url),'utf8'),ctx);
const C=ctx.libroCielo,turnos=new Map();
for(let i=0;i<730;i++){
  const dia=new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10);
  for(let minuto=0;minuto<24*60;minuto+=5){
    const h=minuto/60,t=C.turno(dia,h);
    if(!turnos.has(t))turnos.set(t,[dia,h]);
  }
}
assert.ok(turnos.size>=84&&turnos.has('vi-cine')&&turnos.has('vi-globos'));
const casos=[...turnos].map(([turno,[dia,hora]])=>({
  turno,dia,hora,memoria:C.memoriaDelDia(dia,hora),escuela:C.escuela(dia),
  temporada:C.temporadaDelPueblo(dia,hora),animal:C.animalDelPueblo(dia,hora),
  historia:C.historiaAhora(dia,hora),obra:C.obrasDelPueblo(dia).obra,
  conOsezno:C.conElOsezno(dia,hora),visita:C.visitaAhora(dia,hora),disfraz:!!C.disfrazDelDia(dia),
}));
let combinaciones=0,festivas=0;
const encuadres=[
  ['tel',320,606,514,50],['tel',360,670,570,59],['tel',390,764,600,55],['tel',430,776,611,58],
  ['tab',768,826,670,88],['acostado',844,378,283,350],['esc',1360,768,697,412],
  ['esc',1920,940,810,560],['esc',2560,1290,1000,610],
];
// Repetimos las fiestas con la disposición navideña, también junto al lago.
const barrios=encuadres.flatMap(e=>[
  [...e,{}],[...e,{navidad:true}],
  ...(e[0]==='tel'?[[...e,{navidad:true,lago:{cx:.82*e[1],rx:.16*e[1]}}]]:[]),
]);
for(const [forma,W,H,by,bx,barrio] of barrios)for(const sol of [-1,1]){
  const pts=forma==='tel'?[[55,by],[232,by-81],[120,by-191],[242,by-304]]:[];
  const s=sitiosPueblo({W,H,forma,by,bx,pts,techo:156,sol,alza:true,patio:true,...barrio});
  const l=lugaresPueblo(s);
  if(!l.kiosko||!l.pino)continue;
  const u=l.kiosko[2];
  const calle={W,H,yg:s.yg,u,fondo:s.fondoCalle,centro:(l.pino.x0+l.pino.x1)/2,iglesia:l.atrio[3]?.[0],kiosko:l.kiosko,
    puertas:l.umbrales.map(c=>c.puerta[0]),umbrales:l.umbrales,fuente:l.fuente,escuela:l.escuela?.lado,
    portal:l.nacimiento,limites:l.borde};
  for(const caso of casos){
    const {dia,hora,turno}=caso;
    if(barrio.navidad&&!C.navidad(dia))continue;
    const todos=reparto(l,turno,caso);
    const os=todos.filter(v=>!COSAS.has(v.t));
    const donde=`${W} · ${dia} a las ${hora}, ${turno}${barrio.navidad?' con nacimiento':''}`;
    const cajas=os.map(cajaVecino);
    for(const [j,v] of os.entries()){
      const a=cajas[j];
      for(let i=0;i<j;i++){
        const b=cajas[i];
        const cruceX=(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))/u;
        const cruceY=(Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0))/u;
        // Hasta cuatro décimas de roce en las mangas. En el estreno
        // las ruedas y los zapatos deben tener sus espacios completos.
        const margen=turno==='n25-estrena'&&v.t.startsWith('osezno')&&os[i].t.startsWith('osezno')?0:.4;
        if(cruceX>margen&&cruceY>1.5)assert.fail(`${donde} · ${v.t} y ${os[i].t}`);
      }
    }
    // Esos turnos conservan su estampa o dejan la plaza vacía.
    if(['ss-silencio','d-velitas','d-vacio'].includes(turno))continue;
    const p=programaCalle(dia,hora,C.tiempo(dia,hora).estado,turno);
    const obra=coreografia({...calle,presentes:()=>todos},p);
    // La mañana de Navidad hay dos juguetes de arrastre en la fila
    // de cinco y una caja en el suelo. Se abre al lado del encuentro.
    if(turno==='n25-estrena'){
      assert.equal(os.filter(v=>v.t==='oseznoJuguete').length,2,donde);
      assert.equal(os.filter(v=>v.t==='osezno').length,3,donde);
      for(let t=12.9;t<25;t+=.25){
        const gato=instante(obra,t,t).find(v=>v.tipo==='gato');
        assert.ok(gato.x+3.1*gato.k*u<obra.estacion-14.6*.47*u,donde+' · el gato evita el último vagón');
      }
      for(let t=7;t<11;t+=.25){
        const izq=instante(obra,t,t).find(v=>v.rol===0);
        assert.ok(izq.x-obra.estacion>=7.5*u,donde+' · reservar la vía');
      }
    }
    if(barrio.navidad)festivas++;else combinaciones++;
    for(let f=0;f<248;f++){
      const t=f/4;
      const grupo=instante(obra,t,t).filter(v=>v.luz>.18&&v.tipo!=='gato');
      for(const a of grupo){
        const punta=a.y-(a.tipo==='alba'?11.61:a.tipo==='docente'?10.02:a.tipo==='lino'?10.65:9.48)*a.k*u;
        for(const v of os){
          const k=v.k*(v.s??1),dx=Math.abs(v.x-a.x);
          if(dx>2.14*k+3.1*a.k*u)continue;
          const barbilla=v.y-2.75*k;
          if(punta<barbilla)assert.fail(`${donde} a los ${t} s · ${a.tipo} cubre a ${v.t}`);
        }
        for(const b of grupo){
          if(a.rol>=b.rol)continue;
          const dx=(b.x-a.x)/u,dy=(b.y-a.y)/u-6.46*(b.k-a.k);
          const margen=Math.hypot(dx,dy*1.16)/((a.k+b.k)/2);
          if(margen<(a.abrazo>0&&b.abrazo>0?5.3:5.54))assert.fail(`${donde} · ${a.tipo} con ${b.tipo} a los ${t} s`);
        }
      }
    }
  }
}
assert.equal(combinaciones,(turnos.size-3)*2*encuadres.length);
assert.ok(festivas>120);
assert.deepEqual(desenvolver(0),{abre:0,asoma:0,sale:0,luz:0});
assert.deepEqual(desenvolver(9),{abre:1,asoma:1,sale:0,luz:1});
assert.deepEqual(desenvolver(12.9),{abre:1,asoma:1,sale:1,luz:0});
console.log('342 ·',turnos.size,'turnos y',combinaciones,'recorridos con ambas direcciones de luz y',festivas,'navideños');
