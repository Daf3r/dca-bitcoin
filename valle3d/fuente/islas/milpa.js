// La milpa usa el calendario del pueblo. Los mandarinos de detrás enmarcan los surcos y dejan libre la faena.
import { tierra as labrada } from '../milpa.js';
import { altura } from './terreno.js';
import { Modelo, semilla } from './util.js';
export * from '../milpa.js';

const RAMAS=['#75402f','#ad6845'], BROTE=['#3e8244','#99c646'], HOJA=['#25664b','#6da440'];
const fruta={siembra:0,jilote:.085,doblada:.133,tapisca:.17,rastrojo:.157};
function mandarino(m,etapa,x,z,s,k) {
  const az=semilla(k), y=altura(x,z), seca=etapa==='rastrojo';
  m.en({x,y,z,s,ry:k*1.3},()=>{
    m.tubo([[0,-.19,0],[-.1,1.18,.16],[.13,2.25,-.08],[0,3.31,0]],.21,RAMAS,{n:8,tramos:9});
    for (let i=0;i<5;i++) {
      const a=i*2.4,d=i<4?1.13:.23,h=i<4?2.57+.53*az():3.9;
      const x=Math.cos(a)*d,z=Math.sin(a)*d;
      m.tubo([[0,1.01+.18*i,0],[x*.63,h-.85,z*.64],[x,h,z]],.103,RAMAS,{n:7,tramos:6});
      m.esfera(1,i%3?HOJA:BROTE,{x,y:h,z,sx:1.15,sy:.94,sz:1.17,n:10});
      for (let j=0;j<7;j++) {
        const b=a+.49*(j-3),f=az()*.84-.48;
        const r=Math.sqrt(1-f*f)*1.12;
        const p={x:x+r*Math.cos(b),y:h+f,z:z+r*Math.sin(b)};
        if(!fruta[etapa]){
          // Azahar al empezar las lluvias, un punto de polen en medio.
          for(let n=0;n<5;n++)m.esfera(.052,'#fff6df',{x:p.x+.069*Math.cos(n*1.257),y:p.y+.069*Math.sin(n*1.257),z:p.z,n:5});
          m.esfera(.046,'#fada60',{...p,n:5});
        } else if(!seca||j%3===0) {
          const c=etapa==='jilote'?['#438735','#add43e']:etapa==='doblada'?['#949427','#f2c646']:['#d45616','#ffae24'];
          m.esfera(fruta[etapa],c,{...p,n:7,sy:.93});
          m.esfera(.049,'#34763e',{...p,y:p.y+fruta[etapa],sx:1.79,sy:.59,rz:.67,n:5});
        }
      }
    }
    for(let i=0;i<6;i++) {
      const a=i*1.047;
      m.tubo([[0,.61,0],[.32*Math.cos(a),.2,.32*Math.sin(a)],[.72*Math.cos(a),-.18,.72*Math.sin(a)]],
        .094,RAMAS,{n:6,tramos:5});
    }
  });
}
export function tierra(etapa,tonos) {
  const m=new Modelo();
  m.partes.push(labrada(etapa,tonos));
  // (905) El primero estaba en el camino de la escuela.
  for(const [x,z,s,k] of [[3.7,93.5,.87,3],[12.7,93.3,.97,11],[17.4,93.93,1.04,8]])
    mandarino(m,etapa,x,z,s,k);
  return m.geometria();
}
