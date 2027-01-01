// Costuras que se ven al dar la vuelta al barco. Se curvan sobre el tejido
// en los mismos ejes que la prenda para que no queden rectas en el aire.
import { aro, enTorso, hebra, lados, mechon, pi, redondo } from './costura-de-mar.js';

export function dorso(m, puntos, ancho, tono, alto = 1.08) {
  const p = enTorso(alto);
  hebra(m, puntos.map(([x,y]) => [x,y,-p(x,y)]), ancho, tono, { n: 6 });
}

export function costadillo(m, tono, h = 22) {
  m.sin(() => {
    for (const l of lados) dorso(m, [[8*l,44],[11*l,39],[14*l,32],[14.2*l,26],[13*l,h]], .42, tono);
  });
}

export function trabilla(m, y, metal, x = 0, z = -22.1) {
  m.bloque(4.94, 5.68, 1.53, metal, {x,y,z,r:.52});
  redondo(m, '#89503b', x, y, z-.75, 1.21, 1.14, .59, {n:8});
}

// Patillas, nuca y coronilla son distintas. Se conservan las orejas redondas.
export function nuca(m, color, borde, {n = 9, r = 5.4, flecha = 1, curva = .1, largo = 0} = {}) {
  for (let i = 0; i < n; i++) {
    const a = (i/(n-1)-.5)*2.69;
    const p = (d,y,b=0) => [Math.sin(a+b)*d, y, -Math.cos(a+b)*d*.91];
    const y = borde + Math.sin(i*5.46)*2.25 + Math.abs(a)*2.5;
    const pts = [p(10,96,-curva),p(23,90,-curva),p(30,77),p(30.3,68,curva*.53),p(28.8,y,curva)];
    if (largo) pts.push(p(30, y - largo*.47,curva+.06),p(26.7,y-largo*.76,curva-.05),p(30.2,y-largo,curva*i*.066));
    else pts.splice(3,1);
    mechon(m,pts,r,color,{ancho:.72,raiz:.35,punta:.055*flecha,detalle:8});
  }
}

export function lazada(m, y, z, tono, claro) {
  for(const l of lados) {
    aro(m,3.23,.97,tono,{x:l*3.41,y,z,sx:1.19,sy:.69,rz:l*.35},12);
    hebra(m,[[l*1.1,y-.1,z],[l*2.94,y-2.54,z-.55],[l*4.7,y-4.34,z-1.42]],.89,tono,{n:6,tramos:5});
  }
  redondo(m,claro,0,y,z,2.5,2.61,2.03,{n:10});
}

export function patente(m, x, y, z, color, r=.74) {
  // Dos piezas de lona cosidas, con hilo visible en la orilla.
  m.en({x,y,z,ry:pi,s:r},()=>{
    m.bloque(12,9,.99,color,{r:.46});
    m.sin(()=>{
      for (const l of lados) for(let i=-2;i<=2;i++){
        m.bloque(1.24,.45,.42,'#ffe3ae',{x:i*2.12, y:l*3.61, z:.53});
      }
    });
  });
}
