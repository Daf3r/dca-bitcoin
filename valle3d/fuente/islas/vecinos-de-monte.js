// Los cuatro oficios de la montaña se visten al llegar la guardia.
// Hora y escalador provienen del mismo libro que usa el puerto.
import * as T from 'three';
import { oso } from './osos.js';
import { paso } from './util.js';
import { PUESTOS_ALTOS } from './apoyos-del-monte.js';

const { sin, cos, max, PI } = Math;
const entre = (a,b,c,d,t) => paso(a,b,t)*paso(d,c,t);
const sitio = new T.Vector3(), eje = new T.Vector3(), giro = new T.Quaternion(), alTorso = new T.Quaternion();
const x = new T.Vector3(1,0,0), ojo = new T.Vector3(), ajuste = new T.Vector3();
const cabezaMazo = new T.Vector3(36+20*sin(.254),41+20*cos(.254),18);
const catalejo = new T.Vector3(0,1,0).applyEuler(new T.Euler(.12,0,-.5));

// La muñeca gira con la herramienta. La punta del mazo describe el arco largo
// y el codo absorbe la diferencia al apoyar la cabeza en la cuña.
function martillo(s,t,c,saludo) {
  const turno=entre(2,3.35,8.54,9.76,c)*(1-saludo);
  const u=(c+.12)%.98/.98, baja=entre(.13,.413,.49,.93,u);
  s.anima(t,{baja:.39*turno,gira:.33*turno,mece:.09*turno*(1-baja),saluda:saludo,brazo:-1});
  if (turno<=0) return;
  const mano=s.anima.brazos[1];
  mano.meta.lerp(sitio.set(33,46-13.84*baja,19+6*baja),turno);
  mano.pone.slerp(giro.setFromAxisAngle(x,.65+1.08*baja),turno);
  // En el instante del golpe, la mano compensa incluso el balanceo del cuerpo.
  const apoyo=sitio.set(1.08,.854,1.25).multiplyScalar(100/s.alto);
  s.huesos[1].worldToLocal(s.obj.localToWorld(apoyo));
  apoyo.y+=12;
  apoyo.sub(ajuste.copy(cabezaMazo).sub(mano.f).applyQuaternion(mano.pone));
  mano.meta.lerp(apoyo,turno*baja);
  s.anima.llega(mano);
}

// El ojo está en el espacio local de la cabeza. La mano lo alcanza por el
// exterior de la mejilla aun cuando la mirada siga al que va cruzando.
function miraLejos(s,t,c,saludo) {
  const mira=entre(1.45,3.25,10.88,12.65,c)*(1-saludo);
  s.anima(t,{gira:(.24+.14*sin(t*.89))*mira,baja:.38*mira,saluda:saludo,brazo:-1});
  if (mira<=0) return;
  const cabeza=s.huesos[2], torso=s.huesos[1], mano=s.anima.brazos[1];
  torso.worldToLocal(cabeza.localToWorld(ojo.set(11.4,23.9,27.2)));
  ojo.y+=12;
  torso.getWorldQuaternion(alTorso).invert().multiply(cabeza.getWorldQuaternion(giro));
  eje.set(.28,-.39,.88).normalize().applyQuaternion(alTorso);
  // Se sigue el muelle desde arriba. Si el codo alcanza su tope se orienta
  // la lente hacia abajo, sin desenganchar el ocular ni alargar el brazo.
  for(let i=0;i<4;i++) {
    giro.setFromUnitVectors(catalejo,eje);
    ajuste.set(31,43,20).sub(mano.f).applyQuaternion(giro);
    sitio.copy(ojo).addScaledVector(eje,11).sub(ajuste);
    const falta=sitio.distanceTo(mano.h)-(mano.L1+mano.L2)*1.289;
    if(falta<=0 || i===3) break;
    eje.y-=.18*falta;
    eje.normalize();
  }
  mano.meta.lerp(sitio,mira);
  mano.meta.z+=8*sin(mira*PI);
  mano.pone.slerp(giro,mira);
  s.anima.llega(mano);
}

function costura(s,t,c,saludo) {
  // La lona va doblada en las dos manos. La velera contesta asintiendo.
  const comprueba=entre(12,13.36,17.65,18.86,c)*(1-saludo);
  s.anima(t,{baja:.48*comprueba+.36*saludo*(1+sin(5.27*t)),gira:-.31*comprueba,
    ladea:.091*saludo,mece:.093*comprueba*sin(t*1.78)});
}

function pasamanos(s,t,c,saludo) {
  const llama=max(saludo,entre(7.4,8.1,10.6,11.4,c));
  s.anima(t,{gira:-.39*llama+.11*sin(.66*t),ladea:.055*llama,
    saluda:llama,brazo:-1,aparta:.34*llama,mece:.084*llama*cos(t*4.3)});
  const mano=s.anima.brazos[1];
  mano.meta.y+=4.7+.57*sin(t*1.74);
  s.anima.llega(mano);
}

const oficios = [
  ['calafate',5.86,20.53,12.2,martillo],
  ['vigia',5.5,21.91,2.4,miraLejos],
  ['velera',6.07,20.83,7.8,costura],
  ['contramaestra',5.71,21.68,16.2,pasamanos],
];

export function vecinosDeMonte() {
  const grupo=new T.Group();
  grupo.name='Oficios de las alturas';
  const ellos=oficios.map(([quien,entra,sale,demora,hace],i)=>{
    const [x,y,z,ry,alto]=PUESTOS_ALTOS[quien];
    const s=oso(quien,{alto,fase:.86+1.92*i});
    s.obj.position.set(x,y,z);
    s.obj.rotation.y=ry;
    s.obj.name=quien;
    s.obj.visible=false;
    grupo.add(s.obj);
    const nombre = quien === 'vigia' ? 'Vigía' : quien[0].toUpperCase() + quien.slice(1);
    return Object.assign(s,{nombre,entra,sale,demora,hace,cara:new T.Vector3()});
  });
  return {
    grupo, ellos,
    mueve(t,{h,dia,tu,entra},aviso=0) {
      const lluvia=dia.tiempo?.lluvia || 0;
      const seco=paso(.88,.64,lluvia);
      let cambia=false;
      for (const [i,s] of ellos.entries()) {
        const k=entra(i)*seco*paso(0,2.7,(h-s.entra)*3600)*paso(0,2.7,(s.sale-h)*3600);
        if(s.obj.visible !== (k>0)) cambia=true;
        s.obj.visible=k>0;
        if(!s.obj.visible) continue;
        s.obj.scale.setScalar(k*s.alto*.01);
        const c=(t+39-s.demora)%39;
        const cerca=tu ? paso(9.3,3.7,s.obj.position.distanceTo(tu)):0;
        const saludo=max(aviso,entre(0,.36,1.5,2.31,t-(s.toque??-99)),entre(0,.69,2.57,3.42,c),cerca*entre(0,.62,3.4,4.2,c%11),
          dia.meta?entre(.21,.79,2.32,2.95,c%7):0);
        s.hace(s,t,c,saludo);
      }
      return cambia;
    },
    caras() {
      return ellos.filter(s=>s.obj.visible).map(s=>s.huesos[2].localToWorld(s.cara.set(0,21,20)));
    },
  };
}
