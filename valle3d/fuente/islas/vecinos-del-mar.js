// Los visitantes conservan la cara, la pisada y los brazos del Libro.
// Los útiles van sujetos al delantal para dejar las dos manos libres al saludar.
export function vistenVisitas(c) {
  const { base, prenda, panuelo, gorra, lentes, bigote, enCofia, enRopa, enTorso, sabana, boton, flor, CABEZA } = c;
  const mar = '#19566b', crema = '#fff2da', miel = '#ffcb52', lacre = '#ce4838', cuero = '#813f29', agua = '#44c5b6', indigo = '#423b83';
  const lados = [-1, 1], brazos = (manga, puno, largo = .77) => lados.map(() => ({ manga, puno, largo }));
  const tira = (m, pts, r, color) => m.tubo(pts, r, color, { n: 6, tramos: Math.max(6, pts.length * 2) });
  function mandil(m, color, cuadros) {
    const sobre = (u, v, grosor) => enRopa((2 * u - 1) * (.49 + .42 * v), 44 - 27 * v, grosor);
    for (const l of lados) tira(m, [[.39, 42], [.47, 47], [1.4, 50], [2.67, 44], [2.83, 26]].map(([a,y]) => enRopa(l * a, y, 1)), 1.34, color);
    m.pon(sabana(24, 10, (u, v) => sobre(u, v, 1.04)), color);
    m.sin(() => {
      if (cuadros) for (let i = 0; i < 6; i++) {
        m.pon(sabana(2, 8, (u, v) => sobre((i + .29 * u + .35) / 6, v, 1.42)), cuadros);
        m.pon(sabana(20, 2, (u, v) => sobre(u, (i + .22 * v + .39) / 6, 1.6)), cuadros);
      }
      for (const l of lados) boton(m, l * 7.3, 42.2, 1.55, miel, 1.7);
      tira(m, Array.from({ length: 13 }, (_, i) => sobre(i / 12, .97, 1.7)), .67, crema);
    });
  }
  function boya(m, s) {
    const [x,y,z] = enRopa(s * .49, 23.5, 4.9);
    const k = s < 0 ? .79 : 1;
    m.en({ x,y,z, rz: s * .22, ry: s * .46 }, () => {
      tira(m, [[-1,4,0],[0,8,-1],[1,5,-2]], .72, cuero);
      m.torno([[0,-5],[2.3,-4.8],[3.9*k,-2.6],[4*k,2],[2.1,5],[0,5]], crema, { n: 14 });
      m.torno([[3.85*k,-2.7],[4.15*k,-2.35],[4.25*k,.5],[3.92*k,.9]], s < 0 ? mar : lacre, { n: 14 });
      m.cil(1.65,1.8,1.7,cuero,{ y: 5.2, n: 10 });
    });
  }
  function campana(m, x, y, z, k, color) {
    m.en({ x, y, z, s: k }, () => {
      m.torno([[0,-3.6],[5.8,-3.6],[5.9,-2.6],[4,-.9],[3.7,2.6],[2.8,4],[0,4.8]], color, { n: 16, sz: .49 });
      m.esfera(1.6,cuero,{ y:-4.6, n:9 }).esfera(1.3,color,{ y:4.9, n:8 });
    });
  }
  // Los tirantes ya alcanzan la espalda. Se atan a la misma altura que el mandil.
  function dobladillo(m, tono, vivo) {
    const espalda=(a,y,h=2)=>enRopa(Math.PI+a,y,h);
    tira(m,Array.from({length:15},(_,i)=>espalda((i-7)*.19,24.5)),1.46,tono);
    for(const l of lados){
      tira(m,[espalda(.38*l,32),espalda(.32*l,27),espalda(.28*l,24.5)],1.21,tono);
      m.esfera(1.19,vivo,{x:l*7.1,y:24.58,z:-22.35,n:9});
    }
  }
  const recetas = {
    coral(m) {
      const sol = '#ffae29';
      base(m, { capucha: sol, orejas: 'capucha', pestanas: true, cejas: false, boca: 'abierta', pantalon: mar, bota: lacre, brazos: brazos(sol, crema, .93) }, () => {
        prenda(m, sol, 14, { borde: crema });
        panuelo(m, lacre, crema);
        tira(m,Array.from({length:17},(_,i)=>enRopa(Math.PI+(i-8)*.15,25.3+Math.sin(i*Math.PI/8)*.84,1.02)),1.4,crema);
        for (const s of lados)tira(m,[[5*s,45],[11*s,38],[14*s,33],[16*s,27]].map(([x,y])=>[x,y,-enTorso(1.17)(x,y)]),.53,'#dd7e27');
        for (const y of [22, 28, 34]) boton(m, 0, y, 1.6, mar, .7);
        for (const s of lados) {
          tira(m, [[s*.61,32],[s*.56,30],[s*.46,29.8]].map(([a,y]) => enRopa(a,y,1.4)), .8, cuero);
          boya(m, s);
        }
      });
      m.hueso = CABEZA;
      // El borde del impermeable se adelanta sobre las cejas y se recoge junto al hocico.
      const borde = u => 13.8 + 7.6 * Math.exp(-(((u - .5) / .15) ** 2)) + 3 * (2*u-1) ** 2;
      const gorro = (u,v) => {
        const z = -31.5 + (borde(u) + 31.5) * v ** 1.55;
        return enCofia((2*u-1) * (3.15-.74*Math.min(1,Math.max(0,(z+14)/28))), z, 1.02);
      };
      m.pon(sabana(38, 15, gorro), ['#ed811d','#ffca42']);
      for (const s of lados) tira(m,Array.from({length:14},(_,i)=>gorro(.5+s*(.13+.048*Math.sin(i*.28)),.15+i*.065)),.46,'#e07c1b');
      tira(m, Array.from({ length: 29 }, (_, i) => gorro(i/28,1)), 1.8, crema);
      m.en({ x: 26, y: 87, z: 15.8, ry: .56 }, () => flor(m, 3.1, lacre, crema));
    },
    simon(m) {
      const hilo = '#bf483b';
      base(m, { orejas: 'lado', cejas: cuero, pantalon: mar, bota: cuero, brazos: brazos(crema, mar, .55) }, () => {
        prenda(m, crema, 16);
        mandil(m, hilo, '#ffb56a');
        dobladillo(m,hilo,miel);
        for(const l of lados) tira(m,[[0,25,-23],[l*5.2,28,-23.64],[l*5.8,24.7,-23.12],[0,25,-23],[l*4.1,19.9,-22.73]],.91,hilo);
        m.en({ x: -8, y: 27, z: enTorso(5.3)(-8,27), rz: -.4, ry: -.26 }, () => {
          m.cil(3.7,3.7,8.5,agua,{ n: 14 });
          for (const s of lados) m.cil(4.5,4.5,1.1,cuero,{ y: 4.2*s, n: 14 });
          m.sin(() => { for (const y of [-2,0,2]) m.cil(3.82,3.82,.57,crema,{ y, n:14 }); });
        });
        for (const y of [24, 27, 30, 33]) boton(m, 8, y, .92, crema, 2.4);
      });
      bigote(m, '#81482d', .85);
      m.hueso = CABEZA;
      m.en({ y: 86.2, rz: .12, z:-1 }, () => {
        m.torno([[24,-1],[27,0],[28,5],[25,9],[17,13],[0,14.5]], mar, { sz:.92,n:28 });
        m.torno([[25,-1],[28.5,0],[28.7,4],[26,5]], agua,{ sz:.92,n:28 });
        m.esfera(3, hilo, {y:14.4,n:10});
        m.sin(() => { for (let i=-3;i<=3;i++) tira(m, [0,1,2].map(j=>[28.8*Math.sin(i*.19+.021*j),1.05+j,26.5*Math.cos(i*.19+.021*j)]),.5,crema); });
      });
    },
    dalia(m) {
      const lino = '#f9c1af';
      base(m, { copete:'rizo', pestanas:true, cejas:false, pantalon: indigo, bota: '#69324c', brazos:brazos(lino,crema,.53) }, () => {
        prenda(m,lino,15,{borde:crema});
        mandil(m,indigo);
        dobladillo(m,indigo,miel);
        // El mapa doblado se guarda en un tubo junto a la cola.
        m.en({x:5.56,y:32.3,z:-22.06,rz:.47},()=>{
          m.cil(3.61,3.4,24.5,cuero,{n:15});
          for(const y of [-10.2,6.9,9.83])m.cil(3.85,3.91,1.72,miel,{y,n:14});
          m.cil(2.8,2.93,3.89,crema,{y:13.39,n:14});
          m.cil(1.55,1.55,.45,cuero,{y:15.2,n:11});
        });
        // Presillas del estuche a los tirantes. Las bandas de cuero abrazan el tubo.
        m.en({x:5.56,y:32.3,z:-22.06,rz:.47},()=>{
          for (const l of lados) {
            m.cil(3.86,3.91,1.58,indigo,{y:5.62*l,n:14});
            m.bloque(3.65,1.58,5.36,indigo,{y:5.62*l,z:3.34,r:.45});
          }
        });
        // El hueco del visor deja ver el bordado de olas en el pechero.
        m.sin(() => { for (const y of [23,27,31]) tira(m, Array.from({length:11}, (_,i)=>enRopa((i-5)*.071,y+Math.sin(i*1.19),1.73)), .58, agua); });
        for (const s of lados) {
          tira(m, [[s*.36,45],[s*.34,39],[s*.25,35]].map(([a,y])=> enRopa(a,y,2.1)),.7,cuero);
          m.bloque(1.7,13.4,1.9,miel,{x:s*8.4,y:29,z:24.8, r:.45});
          m.bloque(18,1.7,2,miel,{y:29+s*6,z:24.8,r:.46});
        }
      });
      lentes(m,indigo,8.1);
      m.en({ x:-19,y:88.8,z:14, ry:-.57,rx:-.25 },()=>flor(m,5,'#eb6892',miel));
    },
    nilo(m) {
      base(m, { orejas:'lado', cejas:'#8c6851', boca:'diente', pantalon:'#3e4976', bota:cuero, brazos:brazos(mar,agua,.83) }, () => {
        prenda(m,mar,14,{borde:agua});
        panuelo(m,crema,lacre);
        for(const l of lados)for (const h of [0,2.38]){
          tira(m,[[0,24+h],[6*l,28+h],[12*l,34+h],[14*l,40+h]].map(([x,y])=>[x,y,-enTorso(1.42)(x,y)]),h?.44:1.01,h?agua:crema);
        }
        m.en({y:35,z:-20.32,ry:Math.PI,rx:.28},()=>campana(m,0,0,0,.72,miel));
        m.sin(() => campana(m,0,25.6,enTorso(1.6)(0,25.6),1.04,miel));
      });
      gorra(m,{copa:agua,banda:mar,vis:mar,y:83,alto:22,filo:crema});
      campana(m,0,97,22.3,.83,miel);
      m.esfera(4.6,crema,{y:107.5,z:-1.6,n:12});
    },
  };
  Object.assign(c.VESTIR, recetas);
  return recetas;
}
