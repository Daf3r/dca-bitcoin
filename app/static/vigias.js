// 255 · Un relevo al ver llegar al guía. En el frente de la montaña
// cada actor presta su trazo de brazos, sin más capas ni bucles por frame.
import { K_OSO } from './arte-osos.js';

// La ronda ocurre tres minutos antes de los gestos de las y cinco.
// Comparte el pulso de 20 s del valle. Cada turno se interpreta una vez.
export function turnoVigias(h) {
  const minuto=Math.floor(h*60+1e-9);
  return h>=8 && h<17.5 && minuto%10===2 ? Math.floor(minuto/10) : -1;
}

export function relevoCumbre(lista) {
  const puesto=id=>lista.find(o=>o.quien===id);
  if (!lista.length) return [];
  const mayor=puesto('grande')??lista[0];
  return [
    {papel:'catalejo',oso:mayor},
    {papel:'bandera',oso:puesto('mameluco')??mayor},
    {papel:'saludo',oso:puesto('chico')??mayor},
  ];
}

// Grabados de dos tintas para los 18–25 px de la escena original.
const senales={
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
  const guia=g.closest('.montana')?.querySelector('#m-yo .oso-tu[data-traje]');
  if (!guia || guia.closest('.anda,.estira,.festeja')) return false;
  const fases=relevoCumbre(sitio.lista);
  let pendiente=0,actual=null;
  const soltar=()=>{
    if (actual) {
      actual.brazo.setAttribute('d',actual.trazo);
      delete actual.brazo.dataset.vigia;
      actual=null;
    }
    delete guia.dataset.responde;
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
    if (saludo && !document.documentElement.matches('[data-tu~="carpa"],[data-tu~="espaldas"]')) guia.dataset.responde='';
    pendiente=setTimeout(turno,saludo?1200:1350);
  };
  activos.set(g,fin);
  turno();
  return true;
}
