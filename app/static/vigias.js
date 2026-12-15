// 255 · Un relevo al ver llegar al guía. En el frente de la montaña
// cada actor presta su trazo de brazos, sin más capas ni bucles por frame.
import { K_OSO } from './arte-osos.js';

// La ronda ocurre tres minutos antes de los gestos de las y cinco.
// Comparte el pulso de 20 s del valle. Cada turno se interpreta una vez.
export function turnoVigias(h) {
  const minuto=Math.floor(h*60+1e-9);
  const enGuardia=(h>=8 && h<17.5) || (h>=19 && h<22);
  return enGuardia && minuto%10===2 ? Math.floor(minuto/10) : -1;
}

export function relevoCumbre(lista,noche=false) {
  const puesto=id=>lista.find(o=>o.quien===id);
  if (!lista.length) return [];
  const mayor=puesto('grande')??lista[0];
  return [
    {papel:noche?'farol':'catalejo',oso:mayor},
    {papel:noche?'estrella':'bandera',oso:puesto('mameluco')??mayor},
    {papel:'saludo',oso:puesto('chico')??mayor},
  ];
}

// Grabados de dos tintas para los 18–25 px de la escena original.
const senales={
  farol:[
    [[-2.1,-6.6],[0,-8.25],[2.1,-6.6],[2.9,-6.1],[2.1,-5.4],[1.75,-2.6],[2.1,-2.25],[-2.1,-2.25],[-1.75,-2.6],[-2.1,-5.4],[-2.9,-6.1]],
    [[-1.9,-5.8],[1.9,-5.8]],[[-1.6,-3],[1.6,-3]],
  ],
  estrella:[
    [[0,-8.4],[1.2,-6.2],[3.9,-5.2],[1.2,-4.2],[0,-1.6],[-1.2,-4.2],[-3.9,-5.2],[-1.2,-6.2]],
  ],

  catalejo:[
    [[-.3,-13.2],[2.8,-13.9],[2.7,-14.5],[5.88,-15.3],[6.82,-11.3],[3.54,-10.55],[3.42,-11.08],[.28,-10.49]],
    [[1.45,-13.45],[1.93,-11.07]],
    [[4.62,-14.84],[5.42,-11.08]],
  ],
  bandera:[
    [[3.03,-3.44],[2.26,-14.76],[3.12,-15.02],[3.18,-14.46],[6.85,-13.62],[5.79,-11.98],[6.94,-10.44],[3.61,-10.94],[4.1,-3.55]],
  ],
  saludo:[
    [[-3.31,-5.23],[-2.57,-6.24],[-1.36,-6.44],[0,-5.33],[1.42,-6.49],[2.7,-6.21],[3.28,-5.28],[3.04,-4.03],[0,-1.7],[-3.03,-4.02]],
  ],
};
// El caminante enseña la insignia de su última parada. Cabe entre
// las patas al saludar, sin pintar encima del hocico ni añadir nodos.
const distintivos={
  senda:[
    [[0,-8.1],[3,-6.6],[3.6,-4.4],[2.1,-2.1],[0,-1.5],[-2.5,-2.4],[-3.5,-4.8],[-2.8,-6.8]],
    [[1.8,-6.6],[.5,-4.1],[-1.8,-3],[-.6,-5.6]],
  ],
  faro:senales.farol,
  molino:[
    [[0,-5],[-1,-8.1],[2.4,-7.5],[0,-5],[4.2,-6],[3.5,-3.1],[0,-5],[1.1,-1.7],[-2.4,-2.1],[0,-5],[-4.2,-4],[-3.5,-6.7]],
  ],
  tren:[
    [[-3.2,-6.5],[0,-8.2],[3.2,-6.5],[3.2,-3],[-3.2,-3]],
    [[-2,-3],[-3.6,-1.4]],[[2,-3],[3.6,-1.4]],[[-2.1,-5.2],[2.1,-5.2]],[[0,-6.2],[0,-5.2]],
  ],
  cristal:[
    [[-4,-5.9],[-2.4,-7.8],[2.4,-7.8],[4,-5.9],[0,-1.5]],
    [[-4,-5.9],[4,-5.9]],[[-1.9,-5.8],[0,-1.5],[1.9,-5.8]],
  ],
  nido:[
    [[-4.3,-6.9],[-1.4,-6.1],[0,-4.8],[1.5,-7],[4.4,-7.9],[3.3,-4.6],[.6,-3],[-1.6,-2.3],[-.9,-3.5],[-3.1,-4]],
  ],
  cabina:[
    [[-2.5,-6.5],[2.5,-6.5],[3.6,-4.9],[3,-2],[-3,-2],[-3.6,-4.9]],
    [[0,-6.5],[0,-8.2]],[[-2.8,-7.6],[2.8,-8.4]],[[-3,-3.7],[3,-3.7]],
  ],
};
export function distintivoGuia(traje,k) {
  const distintivo=Object.hasOwn(distintivos,traje)?distintivos[traje]:distintivos.senda;
  return distintivo.map(puntos=>'M'+puntos.map(([x,y])=>`${(k*x).toFixed(2)} ${(k*y).toFixed(2)}`).join('L')+(puntos.length>3?'Z':'')).join('');
}

export function insigniaVigia(papel,oso,k) {
  const e=k*(oso.s??1)*K_OSO;
  return senales[papel].map(puntos=>'M'+puntos.map(([x,y])=>
    `${(oso.x+x*e).toFixed(1)} ${(oso.y+y*e).toFixed(1)}`).join('L')+'Z').join('');
}

// El mapa se descarta con su SVG. Si se redibuja, se termina el relevo
// anterior sin conservar referencias a los brazos retirados.
const lugares = new WeakMap();
const activos = new WeakMap();
export function situarVigias(g,lista,k) {
  terminarSaludo(g);
  lugares.set(g,{lista,k});
}
export function terminarSaludo(g) {
  activos.get(g)?.();
}

function libres(g) {
  const h=document.documentElement;
  return g?.isConnected && document.visibilityState==='visible' && h.dataset.efectos==='todos'
    && !h.matches('[data-discreto],[data-ligero],[data-reposo],[data-escena-fuera],[data-mueve="fiesta-hito"]')
    && !['duermen','espaldas','estrellas'].includes(h.dataset.cumbre)
    && !['nb-doce','f31-doce','n25-polvora','e1-polvora','ss-silencio','d-velitas'].includes(h.dataset.turno)
    && !g.matches('.salta,.mira,.acomoda,.estira-1,.estira-2,.estira-3')
    && !matchMedia('(prefers-reduced-motion: reduce)').matches
    && !document.querySelector('dialog[open]');
}

export function saludarGuia(g) {
  const sitio=lugares.get(g);
  if (!sitio || !libres(g) || activos.has(g)) return false;
  const host=g.closest('.montana');
  const guia=host?.querySelector('#m-yo .oso-tu[data-traje]');
  if (!guia || guia.closest('.anda,.estira,.festeja')) return false;
  llegarAlCamino(host);
  const noche=document.documentElement.dataset.cielo==='noche';
  const fases=relevoCumbre(sitio.lista,noche);
  // La luz sube solo por las casas visitadas. Una meta futura
  // nunca da la señal de haber llegado.
  const luces=noche?[...host.querySelectorAll('#m-campos .campo.alcanzado')].slice(-3):[];
  let pendiente=0,actual=null, encendida=null;
  const soltar=()=>{
    if (actual) {
      actual.brazo.setAttribute('d',actual.trazo);
      delete actual.brazo.dataset.vigia;
      actual=null;
    }
    if (encendida) {
      delete encendida.dataset.senal;
      encendida=null;
    }
    if (guia.hasAttribute('data-responde')) {
      llegarAlCamino(host);
      delete guia.dataset.responde;
    }
  };
  const fin=()=>{
    clearTimeout(pendiente);
    soltar();
    delete g.dataset.relevo;
    activos.delete(g);
  };
  const turno=()=>{
    soltar();
    if (!fases.length || !guia.isConnected || !libres(g) || guia.closest('.anda,.estira,.festeja')) { fin(); return; }
    const {oso,papel}=fases.shift();
    const brazo=g.querySelector('.oso-'+oso.quien+' .oso-brazos');
    if (!brazo) { fin(); return; }
    const saludo=papel==='saludo', alzar=saludo && !g.hasAttribute('data-sin-estirar');
    actual={brazo,trazo:brazo.getAttribute('d')};
    if (!alzar) brazo.setAttribute('d',insigniaVigia(papel,oso,sitio.k));
    brazo.dataset.vigia=alzar?'manos':papel;
    g.dataset.relevo=papel;
    if (luces.length) {
      const paso=papel==='farol'?0:papel==='estrella'?1:2;
      encendida=luces[Math.floor(paso*luces.length/3)];
      encendida.dataset.senal=papel;
    }
    if (saludo && !document.documentElement.matches('[data-tu~="carpa"],[data-tu~="espaldas"]')) {
      const emblema=noche?'faro':guia.dataset.traje;
      guia.dataset.responde=emblema;
      prestarBaston(host,guia,k=>distintivoGuia(emblema,k));
    }
    pendiente=setTimeout(turno,saludo?1200:1350);
  };
  activos.set(g,fin);
  turno();
  return true;
}

// 276–277 · La ronda de 20 s que ya observa las señales de la cima
// desgasta las pisadas y da tiempo al guía para hacer un alto.
export function paradaDelGuia(h,ms,mojado=false) {
  const edad=Math.max(0,ms)/(mojado?30000:60000);
  const huellas=edad>=1?0:edad>=.65?.23:edad>=.33?.48:.7;
  const vuelta=ms%140000;
  const accion=vuelta<11000||vuelta>=35000||h<5||h>=22?'':
    h>=17||h<7?'chocolate':h>=11.5&&h<14.5?'siesta':'mapa';
  return {huellas,accion};
}
export function trazoGuia(accion,k) {
  const lineas={
    mapa:[
      [[-4.7,-7],[-1.5,-7.8],[1.2,-6.8],[4.5,-7.6],[4.4,-3.6],[1.4,-2.6],[-1.5,-3.4],[-4.7,-2.7],[-4.7,-7]],
      [[-1.5,-7.6],[-1.5,-3.5]],[[1.2,-6.8],[1.4,-2.8]],
    ],
    chocolate:[
      [[-2.3,-8.2],[2.3,-8.2],[2.1,-4.8],[1.1,-4],[-1.3,-4],[-2.2,-4.8],[-2.3,-8.2]],
      [[2.2,-7.5],[3.6,-7.5],[3.8,-6.4],[3.1,-5.7],[2.2,-5.7]],
      [[-.8,-8.8],[-1.2,-9.6],[-.7,-10.5]],
    ],
    siesta:[[[5.5,-13.6],[7.7,-13.6],[5.6,-11.6],[7.8,-11.6]],[[6.8,-16.7],[8.9,-16.7],[6.9,-14.8],[9,-14.8]]],
  };
  return lineas[accion].map(pts=>'M'+pts.map(([x,y])=>`${(k*x).toFixed(2)} ${(k*y).toFixed(2)}`).join('L')).join('');
}
const paradas=new WeakMap();
function prestarBaston(host,guia,dibujar) {
  const k=Number(guia.parentElement.querySelector('.tu-carpa')?.dataset.escala);
  const palo=guia.querySelector('.oso-palo');
  if (!(k>0) || !palo) return false;
  paradas.set(host,{guia,palo,d:palo.getAttribute('d')});
  palo.setAttribute('d',dibujar(k));
  return true;
}
export function llegarAlCamino(host) {
  const p=paradas.get(host);
  if (!p)return;
  p.palo.setAttribute('d',p.d);
  delete p.guia.dataset.pausa;
  paradas.delete(host);
}
export function pasoDelGuia(host,h,ahora=performance.now()) {
  if(!host)return;
  const raiz=document.documentElement;
  if(document.hidden||raiz.dataset.efectos!=='todos'||raiz.matches('[data-lente],[data-tv],[data-discreto],[data-reposo],[data-escena-fuera]')){
    llegarAlCamino(host);
    return;
  }
  const g=host.querySelector('#m-huellas');
  if(!g?.dataset.desde)return;
  const {huellas,accion}=paradaDelGuia(h,ahora-Number(g.dataset.desde),raiz.hasAttribute('data-lluvia'));
  if(g.firstElementChild && g.firstElementChild.style.opacity!==String(huellas))g.firstElementChild.style.opacity=String(huellas);
  const yo=host.querySelector('#m-yo');
  const guia=yo?.querySelector('.oso-tu[data-traje]');
  // El cambio de minuto no sustituye una respuesta en curso por el mapa.
  if(host.querySelector('#m-osos[data-relevo]'))return;
  if(!accion||!guia||!libres(guia)||
      yo.matches('.anda,.estira,.festeja')||raiz.matches('[data-tu~="carpa"],[data-tu~="espaldas"]')) {
    llegarAlCamino(host);
    return;
  }
  if(accion===guia.dataset.pausa)return;
  llegarAlCamino(host);
  if(prestarBaston(host,guia,k=>trazoGuia(accion,k)))guia.dataset.pausa=accion;
}
