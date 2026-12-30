import { M, ROBLE, NOGAL, PINO, CORAL, TURQ, CREMA, SOL, LATON, BRONCE, HIERRO, MAR, AZUL } from './paleta.js';
import { TAU } from './forma.js';
import { ambos } from './astillero.js';
import { PUESTOS } from './puestos.js';

function ojoTallado(m,x,y,z,s) {
  m.bola([x,y,s*z],[.163,.174,.08],PINO,M.madera);
  m.bola([x+.025,y,s*(z+.055)],[.101,.119,.056],HIERRO,M.pintura);
  m.bola([x+.059,y+.046,s*(z+.112)],.031,CREMA,M.pintura,6);
}
function torogoz(m) {
  // Antifaz, dos raquetas en la cola y plumas de tres colores sobre el ala plegada.
  m.bola([-.26,-.07,0],[1.05,.665,.58],'#84b858',M.pintura,15,[0,0,.16]);
  m.bola([.18,-.24,0],[.72,.55,.52],'#efad62',M.pintura,14);
  m.bola([.54,.22,0],[.71,.702,.65],TURQ,M.pintura,17);
  m.bola([.56,.625,0],[.58,.335,.57],'#6598cb',M.pintura,13);
  m.bola([.6,.734,0],[.51,.217,.56],AZUL,M.pintura,13);
  m.talla([1.11,.12,0],[[-.08,.17],[.48,.04],[.58,-.1],[.12,-.08],[-.14,-.11]],.49,AZUL);
  m.talla([1.12,.005,0],[[0,.03],[.45,-.02],[.19,-.128],[0,-.12]],.39,ROBLE);
  for (const s of ambos) {
    m.bola([.55,.272,s*.526],[.603,.244,.119],AZUL,M.pintura,11,[0,0,-.1]);
    m.bola([.54,.45,s*.534],[.49,.066,.086],CREMA,M.pintura,10,[0,0,-.08]);
    ojoTallado(m,.71,.267,.642,s);
    for (let i = 0; i < 4; i++) {
      const h = -.42+i*.17;
      m.bola([-.645-i*.056,h,s*(.46+.051*i)],[.71,.174,.156],
        [AZUL,'#487bb2',TURQ,'#a1bf4e'][i],M.pintura,10,[0,0,.24+i*.095]);
      m.curva([[-1.14,h-.16,s*.52],[-.8,h-.063,s*(.6+i*.046)],[-.26,h+.15,s*(.58+i*.06)]],
        .021,i%2 ? MAR : PINO,M.pintura,4,5);
    }
    m.palo([-.91,-.23,s*.21],[-1.4,-.62,s*.29],.056,AZUL,M.pintura);
    m.bola([-1.45,-.68,s*.28],[.219,.12,.116],TURQ,M.pintura,8,[0,0,.58]);
  }
}
function volador(m) {
  // El blanco del vientre sigue la misma superficie que el lomo.
  m.bola([.02,.06,0],[1.31,.83,.66],(i,p,uv) => uv.getY(i)<.349 ? CREMA : TURQ,M.pintura,20);
  m.talla([-1.05,0,0],[[-.68,.77],[.24,.13],[.27,-.15],[-.65,-.8],[-.44,-.02]],.24,CORAL);
  m.bola([1.25,-.059,0],[.146,.095,.259],CORAL,M.pintura);
  for (const s of ambos) {
    ojoTallado(m,.84,.21,.484,s);
    m.talla([-.25,.09,s*.61],[[.45,.13],[-.47,.78],[-1.25,.96],[-.61,.01],[-.12,-.33],[.15,-.19]],.13,'#65bce3');
    for (let j = 0; j < 4; j++) {
      const h = .94-.25*j;
      m.palo([-.09,.12,s*.71],[-1.35+.186*j,h,s*.71],.028,PINO);
    }
    for (let i = 0; i < 3; i++) m.aro([.39+i*.1,.05,s*.59],.138,.02,MAR,M.pintura,null,10,4);
  }
}
function sol(m) {
  // Un taco en el canto reparte el peso del asiento entre el disco y el rayo superior.
  m.cilindro([.412,.53,-.113],[.231,.164],.67,ROBLE,M.madera,8);
  m.en([.19,-.54,0],null,() => {
    for (let i = 0; i < 12; i++) {
      m.en([0,0,0],[0,0,TAU*i/12],() => {
        m.talla([0,0,0],[[-.23,.78],[-.14,1.16],[.08,1.55],[.105,1.17],[.24,.8]],.36,i%2 ? CORAL : SOL);
      });
    }
    m.bola([0,0,0],[1,1,.57],SOL,M.pintura,18);
    for (const s of ambos) {
      m.aro([0,0,s*.25],.93,.07,BRONCE,M.laton,null,26);
      for (const a of ambos) {
        m.bola([.36*a,.1,.518*s],[.074,.12,.055],ROBLE,M.pintura);
        m.bola([.544*a,-.104,.469*s],[.13,.068,.043],CORAL,M.pintura);
      }
      m.curva([[-.29,-.18,.55*s],[0,-.29,.56*s],[.29,-.18,.55*s]],.032,ROBLE,M.pintura);
    }
  });
}
function ancla(m) {
  for (let i = 0; i < 11; i++) {
    m.en([0,-i*.237,0],[0,i%2 ? 1.28 : .1,0],() => {
      m.aro([0,0,0],.123,.042,HIERRO,M.hierro,null,9,4);
    },[1,1.39,1]);
  }
  m.aro([0,-2.67,0],.228,.082,BRONCE,M.laton);
  m.palo([0,-2.88,0],[0,-5.27,0],[.15,.19],HIERRO,M.hierro,9);
  m.palo([-.87,-3.36,0],[.87,-3.36,0],.105,NOGAL);
  for (const s of ambos) {
    m.bola([.871*s,-3.36,0],.148,BRONCE,M.laton);
    m.curva([[0,-5.25,0],[s*.53,-5.095,0],[s*.94,-4.8,0],[s*1.15,-4.31,0]],.14,HIERRO,M.hierro,7,9);
    m.talla([s*1.13,-4.31,0],[[-.28,-.072],[.06*s,.44],[.29,-.087],[.01,-.18]],.25,HIERRO,M.hierro);
  }
}
// El mirador se apoya en dos cartabones de la cubierta. Su piso y las
// plantas de los pies comparten cota, sea cual sea la talla del mascarón.
function mirador(m) {
  const { x, y, z } = PUESTOS.find(p => p.rincon === 'proa');
  const suelo = 40.031 + .523 / 2, alto = (y - suelo) / 5;
  for (const s of ambos) {
    const u = z - .18 + s * .47;
    m.caja([x-.91,(y+suelo-.22)/2,u],[.23,y-suelo-.22,.22],ROBLE,M.madera,.026);
    m.palo([x-.94,suelo+.17,u],[x+.82,y-.31,u],.135,NOGAL,M.madera,8);
    m.caja([x,y-.273,u],[2.25,.19,.18],ROBLE,M.madera,.025);
    m.palo([x-2.68,suelo+.06,u],[x-.98,y-.34,u],.112,ROBLE,M.madera,8);
  }
  for (let i=1;i<=4;i++) {
    m.caja([x-1.17-.414*(4.5-i),suelo+alto*i-.085,z-.18],
      [.432,.17,1.32],i%2 ? PINO : '#da9b5e',M.madera,.034);
  }
  for (let i=-2;i<=2;i++) {
    const u=z+i*.424;
    m.caja([x,y-.096,u],[2.36,.192,.414],i%2 ? '#c5834d' : '#da9b5e',M.madera,.028);
    for (const s of ambos) m.cilindro([x+s*.968,y-.01,u],.038,.028,BRONCE,M.laton,7);
  }
  // Una borda turquesa con cantoneras de latón deja ver las botas al saludar.
  for (const s of ambos) {
    m.caja([x,y-.247,z+s*.946],[2.36,.22,.16],MAR,M.pintura,.025);
    for (const lado of ambos) m.caja([x+lado*1.043,y-.208,z+s*.975],[.124,.288,.14],LATON,M.laton,.02);
  }
}

export function proa(t,mascaron) {
  t.pieza('mascarón · '+mascaron,m => {
    m.caja([56.83,40.031,-7.52],[3.432,.523,3.059],NOGAL,M.tablas,.085);
    m.palo([57.55,40.745,-5.39],[56.31,39.059,-6.383],.129,NOGAL);
    for (const s of ambos) {
      m.curva([[56.5,39.29,-7.42+s*.56],[59.59,39.59,-7.42+s*.49],[61.4,40.48,-7.42+s*.126]],
        .244,NOGAL,M.madera,8,7);
      m.palo([57.14,40.4,-7.42+s*.55],[61.37,40.53,-7.42+s*.132],.167,ROBLE);
      m.aro([59.64,40.13,-7.42+s*.485],.295,.063,LATON,M.laton);
    }
    m.palo([59.35,40.63,-7.5],[60.53,42.27,-9.4],.175,ROBLE);
    m.en([61.82,41.04,-7.42],null,() => {
      (mascaron === 'pez' ? volador : mascaron === 'sol' ? sol : torogoz)(m);
    });
    mirador(m);
    m.palo([56.29,40.29,-6.02],[58,40.75,-5.05],.155,ROBLE);
    m.bola([58,40.75,-5.05],.22,LATON,M.laton);
  });
  t.pieza('ancla',ancla,[58,40.72,-5.05],(obj,reloj,e) => {
    obj.rotation.z = .046*Math.sin(reloj*1.34)*e.viento;
    obj.rotation.y = .22+.04*Math.sin(reloj*.91)*e.viento;
  });
}
