import { M, ROBLE, BRONCE, LATON, CORAL, CREMA, TURQ, LILA, SOL, AZUL } from './paleta.js';
import { TAU, cubierta, frente, suelo, radio } from './forma.js';
import { ambos } from './astillero.js';
import { pez, soga } from './enseres-barco.js';

function caracola(m,x,y,z,s) {
  m.en([x,y,z],null,() => {
    m.cilindro([0,1.08,0],[.129,.092],2.196,ROBLE);
    m.cilindro([0,2.14,0],.172,.174,BRONCE,M.laton);
    m.bola([0,2.514,0],[.43,.446,.29],CREMA,M.caracola,10);
    for (const a of ambos) {
      const espiral = Array.from({length:19},(_,i) => {
        const k = i/18, b = k*TAU*1.313, r = .051+.406*k;
        return [r*Math.cos(b),2.514+r*Math.sin(b),a*(.3-.127*k*k)];
      });
      m.curva(espiral,.036,BRONCE,M.laton,4,21);
    }
    m.bola([.289,2.326,0],[.26,.218,.268],LATON,M.caracola,7);
  },[s,s,s]);
}
function borda(m) {
  for (const [x,z,s] of [[2.216,-8.03,.78],[10.77,-9.46,.83],[22.44,-5.14,1],
    [33.314,-17.719,.91],[42.358,-6.376,.91],[54.789,-6.176,.867],[22.309,-18.738,.939]]) {
    if (radio(x,z)<.99) caracola(m,x,suelo(x,z)-.293,z,s);
  }
  let antes;
  for (let x = 3.4; x < 58; x += 1.9) {
    const y = cubierta(x)-.86, z = frente(x,y);
    if (Math.abs(x-40.8)<1.7 || Math.abs(x-29.6)<3.6) { antes = null; continue; }
    const p = [x,y,z+.346];
    m.palo([x,y,z-.173],p,.057,BRONCE,M.laton);
    m.bola([x,y-.165,z+.346],.184,CREMA,M.luz,7);
    if (antes) soga(m,antes,p,.211,.047);
    antes = p;
  }
}
// Las gaviotas pequeñas del campo comparten el molde y las dos alas
// articuladas con la del reparto, que es la única que lleva correo.
export function gaviota(t,vuelo) {
  const nombre=vuelo?.nombre ?? 'gaviota del reparto';
  const ave = t.pieza(nombre,m => {
    m.bola([0,0,0],[.639,.288,.294],CREMA,M.hoja,10);
    m.bola([.437,.203,0],[.288,.277,.254],CREMA,M.hoja,10);
    m.palo([.625,.137,0],[1.021,.083,0],[.109,.02],SOL,M.pintura);
    for (const s of ambos) {
      m.bola([.544,.227,.208*s],.048,AZUL,M.pintura,6);
      m.bola([-.54,.027,.123*s],[.433,.067,.151],CREMA,M.hoja,7,[0,.331*s,.182]);
    }
    if(vuelo) return;
    m.palo([.904,.018,-.467],[.904,.018,.467],.087,CREMA,M.papel,10);
    m.cilindro([.904,.018,0],.099,.117,CORAL,M.lona,9,[Math.PI/2,0,0]);
  },vuelo?.inicio ?? [-3,49,-15],vuelo?.mover ?? ((g,reloj) => {
    const a = reloj*.204;
    g.position.set(-3.7+5.677*Math.sin(a),49.126+1.106*Math.sin(a*2),-15.051+6.872*Math.cos(a));
    g.rotation.set(.174*Math.sin(a),Math.atan2(6.872*Math.sin(a),5.677*Math.cos(a)),.09*Math.cos(2*a),'YXZ');
  }));
  if(vuelo) {
    const patas=t.pieza(nombre+' · patas',m=>{
      for(const lado of ambos) {
        m.palo([0,0,.089*lado],[0,-.171,.107*lado],.031,SOL,M.pintura,5);
        m.bola([.041,-.171,.107*lado],[.117,.031,.061],SOL,M.pintura,6);
      }
    },[0,-.192,0],vuelo.patas);
    ave.add(patas);
  }
  for (const s of ambos) {
    const ala = t.pieza(vuelo ? nombre+' · ala '+s : 'ala '+s,m => {
      m.talla([0,0,0],[[-.287,0],[-.62,.714],[-.642,1.31],[-.045,.817],[.228,.24],[.15,0]],
        .066,'#f5f3e9',M.hoja,[s*Math.PI/2,0,0],.026);
      m.bola([-.519,0,s*1.087],[.114,.051,.231],AZUL,M.hoja,7,[0,-s*.56,0]);
    },[0,.165,s*.101],(g,reloj) => {
      if(vuelo) vuelo.aleteo(g,reloj,s);
      else g.rotation.x = -.22*s-.346*s*Math.sin(reloj*5.187);
    });
    ave.add(ala);
  }
}
export function vidaMarina(t) {
  t.pieza('caracolas y guirnalda',borda);
  t.pieza('cardumen',m => {
    for (let i = 0; i < 12; i++) {
      pez(m,[(i%4)*1.741,1.158*Math.floor(i/4)+.349*Math.sin(i*3.47),1.62*Math.cos(i*4.79)],
        .652+.16*Math.sin(i*3.226),[TURQ,LILA,SOL,CORAL][i%4],[0,0,.136*Math.sin(i)]);
    }
  },[-7,31,-17],(p,reloj) => {
    const a = reloj*.239;
    p.position.set(-7.8+3.276*Math.sin(a),30.633+1.272*Math.sin(2*a),-18.847+3.17*Math.cos(a));
    p.rotation.y = a;
  });
  gaviota(t);
}
