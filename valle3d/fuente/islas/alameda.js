// Frutales en grupos, separados por ventanas al agua. Las líneas del
// muelle, el cauce del puerto y la caída de los cuatro caños quedan libres.
import { lejosDelCamino, lejosDelRio, pendiente } from './terreno.js';
import { semilla, TAU } from './forma.js';

// [x, z, tamaño, floración]. No dependen de la semilla del bosque común.
const COPAS = ['#66a76d', '#43896a', '#8cbf59', '#6abf94', '#faaf96', '#ec95b3', '#edc762'];
export const rodales = [
  // El recodo del camino y las dos orillas del arroyo de los bancales.
  [-7.1,40.5,1.42,0],[-10.8,39.6,1.1,3],[-6.9,44.2,.94,5],
  [8.6,38.5,1.08,0],[11.5,40.6,1.34,6],[13.6,38.4,.85,1],
  [9.76,50.4,1.17,3],[10.7,53.7,.94,0],[14.4,52,1.45,2],
  [20,43.4,1.68,0],[22.2,40.1,.98,3],[22.4,46.3,1.07,1],
  [34.2,41.8,1.26,0],[36.8,44.7,1.6,5],[39.2,41.5,1.07,1],
  // Ladera del ancla. Dejamos un hueco hacia el embarcadero de pesca.
  [48.3,36.2,1.15,2],[52.5,35.4,1.64,3],[54.6,32.2,.86,1],
  [58.5,23.5,1.36,0],[61.6,21.4,.92,6],
  [63.6,16.6,1.54,1],[63.1,12.7,1.01,2],
  [60,5.1,1.48,0],[61.75,2.48,1.03,4],[59.8,-.4,1.13,1],
  [52,-6.9,1.35,2],[48.3,-6.8,1.25,3],[50.1,-10.9,1.62,0],
  // Bajo la popa, alternan las matas de sombra con los árboles en flor.
  [39,-13.8,1.37,5],[35.5,-15.2,1.06,1],[36.3,-19.7,1.48,3],
  [24.6,-19.7,1.65,0],[21.1,-22,1.03,2],[20.4,-18.7,.89,1],
  [9,-18.5,1.45,0],[5.7,-20.1,1.16,3],[4.7,-16.4,1.03,6],
  [-5.4,-10.7,.97,1],[-7.7,-13.7,1.51,2],[-11.2,-11.6,1.16,0],
  [-17.7,-3.6,1.39,3],[-21,-1.6,.91,0],
  [-20.3,8,1.23,0],[-16.6,6.6,.84,4],
  [-18.65,24.38,1.37,3],[-19.8,28.6,1.16,2],[-16.1,28.85,.86,0],
];

export function frutales(altura) {
  return rodales.map(([x,z,s,t])=>[x,altura(x,z)-.085,z,s,COPAS[t],t>3?.92:1]);
}

// Ramilletes cortos en la base, con raíz a la altura real de cada ladera.
// Entran en los mismos lotes de hierba y flor que ya se mueven con el viento.
export function brotes({ matas, hierbas, flores }, altura) {
  const az=semilla(459), verdes=['#689f56','#529866','#94ba58'];
  const petalos=['#ffe28c','#fff2ce','#f7a18a','#cbb6ed'];
  for(const [i,[x,z,s]] of rodales.entries()) {
    const a=TAU*az(), r=.74*s;
    for(let j=0;j<9;j++) {
      const t=a+j*2.4, d=r*(.74+az()*.63);
      const u=x+d*Math.cos(t), v=z+d*Math.sin(t), y=altura(u,v);
      if(j===0 && i%3) matas.push([u,y-.09,v,.45+.44*az(),verdes[i%3]]);
      else if(j%3) hierbas.push([u,y-.04,v,.8+.66*az(),verdes[j%3]]);
      else flores.push([u,y-.02,v,1.21+.7*az(),petalos[(i+j)%4]]);
    }
  }

  // Los tallos siguen los mismos surcos que el color de tierra.js, incluso a
  // los lados de la montaña. Los grupos se alternan con huecos de hierba.
  // (905) Más de la mitad, en la ladera que mira al pueblo, que es la que se ve de cerca.
  let faltan=62;
  for(let i=0;i<1500 && faltan;i++) {
    const a=i%4 ? 1.7+1.1*az() : TAU*az(), r=1.12+.8*az();
    const x=20+36*r*Math.cos(a), z=12+26*r*Math.sin(a), y=altura(x,z);
    if(y<1.2 || pendiente(x,z)>.5 || lejosDelCamino(x,z)<3.4 || lejosDelRio(x,z)<2.7 ||
      rodales.some(([u,v])=>Math.hypot(u-x,v-z)<1.43)) continue;
    const surco=1.38*y-19.8*r+.083*x+1.14*Math.sin(.176*z+.096*x)+.47*Math.sin(.36*x-.26*z);
    if(Math.sin(surco)<.76) continue;
    const oro=.31*Math.sin(.23*x+.13*z)+.19*Math.cos(.35*z-.1*x)>0;
    for(let j=0;j<3;j++) {
      const d=.79*az(), u=x+d*Math.sin(2.4*j), v=z+d*Math.cos(2.4*j);
      flores.push([u,altura(u,v)-.049,v,1.03+.61*az(),
        oro?(j?'#ff9b47':'#ffdc7e'):(j?'#bf89ec':'#ead1fe')]);
    }
    faltan--;
  }
}
