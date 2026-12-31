// El valle conserva su plaza, su playa y su laguna baja. La alta ocupa el hueco de la montaña.
import * as T from 'three';
import { monteEn as base } from '../monte.js';
import { cintaPlanta } from './cintas.js';
import { MASTIL, POPA, MUELLE, RUTA, SALTO, radio, suelo, mezcla, paso, tope, RAD } from './forma.js';
import { ruido, suave, tabla } from './util.js';

export { conDetalle, PICO } from '../monte.js';
export const OCULTOS = [];
export const AGUA_ALTA = 8.2;
export const radioLago = a => 1 + .05*Math.sin(3*a+1) + .04*Math.sin(5*a+2) + .03*Math.sin(9*a);

// Cada islote tiene su propio perfil, repetible al acercar la cámara desde cualquier lado.
function isla(x,z,w,d,y,h,raiz,s) {
  const filo = a => 1 + .08*Math.sin(2*a+s) + .06*Math.sin(3*a+s*2.1) + .045*Math.sin(5*a+s*3.3);
  const punto = (a,r) => [x+w*r*filo(a)*Math.cos(a),z+d*r*filo(a)*Math.sin(a)];
  const radio = (u,v) => Math.hypot((u-x)/w,(v-z)/d)/filo(Math.atan2((v-z)/d,(u-x)/w));
  const piso = (u,v,r = radio(u,v)) => {
    const k = s===12 ? Math.min(r,.6+Math.max(0,Math.hypot(u-70.8,v+14.6)-4.6)*.42) : r;
    return y+h*tope((1-k)/(s===12?.4:.45))**.9;
  };
  return {x,z,w,d,y,h,raiz,s,punto,radio,piso};
}
export const ISLOTES = [
  isla(-11.6,14,10.4,8.6,20.6,2.4,9.6,3),
  isla(9.4,15.6,6.4,5.4,25.4,1.5,8.4,8),
  isla(71,-16,7.8,6,28.4,1.4,9.6,12),
];
// Lo alto del agua queda oculto al faro por los islotes que le dan sombra.
export function encima(x,z) {
  if (radio(x,z) < 1) return suelo(x,z);
  for (const i of ISLOTES) if (i.radio(x,z)<1) return i.piso(x,z);
  return -99;
}
export function monteEn(x,z) {
  // Bancales que bajan al pueblo, salvo el llano de la escuela.
  let h = -suave(-base(x,z),-9.6,2.2);
  const f = h/2.2, entero = Math.floor(f);
  h = mezcla(h,(entero+paso(.66,.96,f-entero))*2.2,.9*paso(1.2,3.4,h)*paso(24,40,z));
  // (902) Por delante baja más tendida: los vecinos la suben a pie cuando se miden y cuando pintan el muro.
  const e = Math.hypot((x-18.6)/1.25,z-75), frente = paso(.25,.85,(z-75)/(e||1));
  h = mezcla(6.66,h,paso(9-.7*frente,15+4.6*frente,e));
  // La casa de la bodega queda asentada. El desagüe siempre baja, también en los bancales.
  // Delante de sus gradas la loma baja despacio: por ahí salen los hermanos con Puppy y el más pequeño. (902)
  const bx = x+11.42, bz = z-51.77, b0 = Math.hypot(bx,bz), sale = paso(.35,.85,(.913*bz-.408*bx)/(b0||1));
  h = mezcla(5.35,h,paso(4.1,6.3+4*sale,b0));
  if (z>46 && z<79 && x>15 && x<42) {
    const cauce = Math.abs(x-26.2-5.8*paso(56,72,z));
    const fondo = 6.47-.058*Math.max(0,z-60);
    h = mezcla(h,Math.min(h,fondo),paso(46,53,z)*paso(79,71,z)*paso(10.2,4.6,cauce));
  }
  const u = (x-20)/36, v = (z-12)/26, q = Math.hypot(u,v);
  if (q>1.76) return h;
  const a = Math.atan2(v,u), k = q/radioLago(a);
  if (k>1.5) return h;
  // Hacia el puerto el borde se abre. La muesca delante del río le da salida al agua.
  const g = (a/RAD+360)%360;
  const atras = paso(150,215,g)*paso(395,330,g<90?g+360:g);
  const lado = Math.max(paso(118,165,g)*paso(260,200,g),g<90?paso(52,18,g):paso(300,345,g));
  const b = 9.1+lado*2.4+atras*2+(ruido(g*.09,3)-.5)*4*Math.max(atras,lado*.7)-1.6*paso(9,3,Math.abs(g-78));
  return k<1 ? mezcla(AGUA_ALTA-3,b,paso(.86,.985,k)) : mezcla(b,h,paso(1.02,1.5,k));
}
export const finura = h => h>6.8 && h<12.8 ? 1.08 : 0;
export const sinMatas = (x,z) => Math.hypot((x-20)/1.2,z-14)<40 || Math.hypot(x-32,z-56)<6;

// Las curvas se enlazan en las mismas tablas que tienen los extremos del muelle,
// la amarra, las gradas de cristal y la cubierta. Un solo spline recortaba las esquinas.
const campos = [[-17.8,102.9],[-10.8,97.6],[-7.2,90.6],[-8.6,82.8],[-11.4,75.2],
  [-10.2,67.6],[-4.4,61.8],[2.4,57],[5.2,50.8],[2.8,45.2],[-1,41]];
const islaUno = [[-2.2,21.3,18],[-6.4,21.9,19.2],[-10.4,22.3,18.4],[-12,22.7,15.2],
  [-9.6,23,12.2],[-5.2,23.3,11.2],[-2.2,23.5,11.4]];
const islaDos = [[6.4,26.1,16.4],[9.8,26.5,18],[13,26.9,17.4],SALTO[0]];
export const BANDERAS = [[-18.5,31,9.8],[POPA[0],48,POPA[2]],[MASTIL[0],64.95,MASTIL[2]]];
export const AMARRA = [MUELLE.at(-1),[5.4,15.6,20.6],islaUno[0]];
const tramos = [
  ['muelle',MUELLE],['amarra',AMARRA],
  ['rama',islaUno],['puente',[islaUno.at(-1),[4.4,25.8,14.4],islaDos[0]]],
  ['rama',islaDos],['salto',SALTO],['rama',RUTA],
];
export function trazaCamino(h) {
  const enPlanta = ([x,y,z]) => [x,z,y];
  const ruta = cintaPlanta([...campos,enPlanta(MUELLE[0])],.65,h,{ alisa:7 });
  // Se abre la curva de los campos (menos de 40 cm), compensando el rodeo de la
  // amarra. Ni la salida ni el embarque cambian y se conservan los 260 m de camino.
  const n=ruta.length-1, antes=ruta.map(c=>c.p.clone());
  for (let j=8;j<=n-8;j++) {
    const p=ruta[j].p, h=p.y;
    p.lerp(antes[j-8].clone().lerp(antes[j+8],.5),.210187*paso(8,16,Math.min(j,n-j))).setY(h);
  }
  for (const [que,puntos] of tramos) {
    const tramo = cintaPlanta(puntos.map(enPlanta),.53,h);
    for (const p of tramo) p.que=que;
    ruta.pop();
    ruta.push(...tramo);
  }
  // Se pasa por la derecha de la cornamenta de madera, sobre la plataforma redonda.
  for (const {p,que} of ruta) {
    const {x,y,z}=p;
    if (!que && z<42.6) p.x-=.329*paso(42.6,38.93,z)*paso(37.4,38.25,z);
    if (que==='muelle' && z<26.7) p.x+=1.07*paso(26.7,24.08,z)*paso(22.8,24.31,z);
    if (que!=='rama') continue;
    // Al tomar cada pasamanos se deja libre el giro de la peana entre los dos cabos.
    if (y<22) p.z-=.212*paso(-2.2,-2.81,x)*paso(-4.56,-3.1,x);
    if (y>37 && y<39.1) p.z+=.225*paso(29.35,27.63,x)*paso(24.49,25.99,x);
    if (y>41 && y<42.2) p.z+=.186*paso(9.26,10.85,x)*paso(12.82,11.07,x);
  }
  for (let j=1;j<ruta.length-1;j++) {
    const {p,t,w,que} = ruta[j];
    if (!que || que==='muelle' && p.z<27 || que==='rama') {
      t.subVectors(ruta[j+1].p,ruta[j-1].p).setY(0).normalize();
      w.set(-t.z,0,t.x);
    }
  }
  ruta.largo=ruta.reduce((s,c,i) => i ? s+c.p.distanceTo(ruta[i-1].p) : 0,0);
  return ruta;
}
export function alPieDelCamino({y,d},n,h,ancho) {
  if (n.que) return h;
  const a = ancho*n.a;
  return mezcla(y-.14,h,paso(a+.52,a+1.66,d));
}
const rellanos = {
  cabana:[-10.4,22.3,18,3.4,.8,1.3], torre:[8.6,40.7,-4.6,2.6,.8,1.3],
  cumbre:[32.4,47.2,-9.6,3.2,.8,1.3], osos:[70.8,29.8,-14.6,4.6,.8,1],
  poza:[26.2,null,55.8,3.2,1.6,1.2],
};
export const trazaRellanos = h => Object.entries(rellanos).map(([nombre,[x,y,z,r,orla,largo]]) =>
  ({nombre,p:new T.Vector3(x,y??h(x,z),z),r,orla,largo,suelto:y!==null,para:nombre==='cumbre'?RUTA.at(-1):null}));
const alto = [[27.4,36.4,8.48],[27.6,39.6,8.33],[27.8,43.2,8.21],[27.2,47,8.03],[26.4,50.4,7.88]];
const bajo = [[26.5,58.4],[27.4,60.6],[29.2,62.6],[29.9,67],[30.7,71.1],[31.8,75.4],
  [32.6,79.4,3.45],[32.4,81.6,1.4],[32.25,83.6,1],[32.15,85.8,.72],[31.9,88.6,.3],[31.9,91.1,-.1],[32.4,93.7,-.3]];
export const trazaRioAlto = h => cintaPlanta(alto,.9,h,{alisa:5});
export const trazaRioBajo = h => cintaPlanta(bajo,.9,h,{alisa:5});

// La tarima del salto salva el canto de las piedras y entrega el paso a la cubierta.
export const PISA = tabla([
  [0,0],[95.53,0],[96.2,.058],[98.2,.551],[98.75,.642],[99.5,.572],[100.47,.415],[101,.314],[102,.115],[102.80,0],
  [159.45,0],[163.04,1.33],[164.05,1.33],[166,1.424],[179.92,2.154],[182.26,2.334],[182.98,2.271],
  [183.34,2.103],[184.06,1.729],[184.84,1.32],[185.5,1.231],[186.62,1.08],[189.66,0],
  [250.79,0],[254.7,1.245],[255.65,1.12],[256.67,.88],[258.32,.36],[260,.0],[261,.0],
]);
// El escalador mantiene el zócalo horizontal sobre cada pendiente. Los acompañantes
// sin peana siguen únicamente PISA. Las dos alturas se reúnen en cada rellano.
export const ALZA = s => .037
  + .286*paso(39.45,51.42,s)*paso(60.34,54.12,s)
  + .045*paso(78.69,79.51,s)*paso(80.48,79.79,s)
  + .153*paso(95.25,96.31,s)*paso(99.21,98.13,s)
  + .403*paso(102.01,103.11,s)*paso(121.13,119.26,s)
  + .091*paso(143.81,145.65,s)*paso(151.83,149.1,s)
  + .359*paso(159,160.17,s)*paso(163.48,162.1,s)
  + .387*paso(163.62,165.11,s)*paso(183.21,181.42,s)
  + .05*paso(182.39,183.09,s)*paso(187.22,186.38,s)
  + .09*paso(186.32,188.23,s)*paso(190.15,188.81,s)
  + .049*paso(187.6,188.49,s)*paso(189.87,188.85,s)
  + .238*paso(211.98,212.8,s)*paso(214.42,213.49,s)
  + .318*paso(246.89,248.51,s)*paso(251.24,249.21,s)
  + .331*paso(249.83,251.69,s)*paso(254.82,252.7,s)
  // La base descansa en los empalmes de la rampa, el rellano y el último peldaño.
  - .048*paso(161.84,162.3,s)*paso(163.15,162.62,s)
  - .014*paso(181.49,182.06,s)*paso(182.72,182.21,s)
  - .016*paso(186.29,186.73,s)*paso(187.78,187.31,s)
  - .034*paso(256.83,257.43,s)*paso(258.39,257.78,s);

/** (905) «Tú», desde donde se mira en todos los mapas. Junto a la hamaca la cámara se hace a un lado, y al otro cuando ya la pasó: de frente quedaba delante de quien descansa en ella. */
export function vistaTu({ p: { x, y, z }, s }) {
  const g = .42*paso(204,214,s)*paso(221.4,219.8,s)-.4*paso(220,221.6,s)*paso(240,229,s), a = Math.sin(g), b = Math.cos(g);
  return { p: [x-8*b+32*a, y+9, z+32*b+8*a], o: [x-1, y+3.7, z], fov: 27 };
}
