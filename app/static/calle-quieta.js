// Posturas del día. Una referencia al mismo atlas de las fachadas.
// No hay temporizador, lienzo ni precarga de los dibujos en movimiento.
import {tiendas} from './arte-pueblo.js';
import {actividades,agendaOsa} from './familia-lente.js';
import {escenaDiciembre} from './diciembre.js';

const horas={
  horno:'Alba entrega la canasta de pan de yema para la escuela.',
  mercado:'Los vecinos llegan con sus canastas al mercado.',
  comal:'Una tanda de pupusas sale del comal.',
  escuela:'Los oseznos salen de clase con la maestra.',
  cometas:'Los pequeños corren con sus piscuchas.',
  fresca:'Los vecinos se encuentran junto al kiosco.',
  faroles:'Los faroles se encienden de casa en casa.',
  serenata:'Una guitarra acompaña la velada.',
  ronda:'El farolero cruza la plaza con el gato.',
  lluvia:'Los vecinos se refugian bajo los toldos.',
  posada:'La posada llega al nacimiento con los faroles.',
  regalos:'Los oseznos comparten los regalos en la plaza.',
  doce:'La familia se reúne para el abrazo de medianoche.',
  tamales:'Los vecinos comparten la cena de Nochebuena.',
  iglesia:'La comunidad se reúne en el atrio de la iglesia.',
  patrias:'El desfile de septiembre pasa junto a la escuela.',
  partido:'Los vecinos se pasan el balón.',cuento:'Los pequeños se reúnen para leer.',
  cosecha:'Hay mangos en las canastas.',globos:'Los globos vuelan en la plaza.',
  charcos:'Los oseznos saltan entre los charcos.',
};
const taller={
  campana:'Al repicar la campana, los pájaros alzan el vuelo.',
  anden:'El jefe de estación da la señal al tren de la sierra.',
  cafe:'Alba voltea una pupusa mientras se sirve el café.',
  escuela:'La maestra une las siete estrellas de la Osa Mayor en la pizarra.',
};
const cartas={orion:'Orión',alacran:'Escorpio',osa:'la Osa Mayor',eclipse:'el eclipse'};
const quietos={
  siesta:'Los oseznos duermen sobre un cojín.',chocolate:'El pequeño sostiene una taza de chocolate.',
  pesca:'El guía y el inventor, con la caña de pesca y un pez en el balde.',
  mapa:'El guía y el pequeño despliegan un mapa.',
  nieve:'Al muñeco de nieve ya solo le falta la bufanda.',paseo:'Dos osos con mochila salen de excursión.',
  futbol:'Dos oseznos se preparan para jugar al fútbol.',pan:'Alba trae la canasta de pan de yema.',
  comal:'Una pupusa se dora sobre el comal.',farol:'Los osos llevan faroles por las calles.',
  regalo:'Un oso de gorro rojo entrega un regalo al pequeño.',
};

export function describirCalle(programa,plan,escena){
  if(escena==='pan')return 'Se vuela la gorra de Lino. '+(plan.remate?'El gato se la prueba.':'Alba sale tras los panes.');
  if(escena==='globo')return 'El globo de pan levanta la canasta. '+(plan.remate?'El gato toma el mando.':'Lino sujeta la cuerda.');
  if(escena==='familia')return actividades.find(a=>a.id===plan.actividad)?.texto;
  if(escena==='cuento')return plan.episodio.texto;
  if(escena==='taller'&&plan.taller){
    const {id,cielo,meteoros}=plan.taller;
    if(id==='observatorio')return 'Los osos observan '+cartas[cielo]+' con el telescopio.'+
      (meteoros?' Es noche de '+meteoros+'.':'');
    return taller[id];
  }
  return horas[programa.motivo]??'Los vecinos se encuentran en la plaza.';
}

function postura(dia,hora,estado,turno){
  const navidad=escenaDiciembre(dia,hora);
  const lluvia=['llovizna','lluvia','aguacero'].includes(estado);
  if(['d-velitas','ss-silencio','nb-doce','f31-doce'].includes(turno))return 'farol';
  if(navidad?.id==='posada'&&hora>=17.5&&hora<21)return 'farol';
  if(hora>=7&&hora<19&&['regalos','juegos','reyes'].includes(navidad?.id))return 'regalo';
  if(navidad?.id==='tamales'&&hora>=11)return 'comal';
  if(hora>=10&&hora<11&&!lluvia&&new Date(dia+'T12:00Z').getUTCDay()!==0)return 'pan';
  return agendaOsa({dia,hora,mes:Number(dia.slice(5,7)),navidad:!!navidad,lluvia,tormenta:estado==='aguacero'}).id;
}

export function montarCalle(host,calle){
  const pueblo=host.querySelector('.v-pueblo');
  if(!pueblo)return ()=>{};
  const boton=host.parentElement?.querySelector('#m-pueblo');
  const {u,centro,limites,fuente,yg,H}=calle;
  const izq=fuente?fuente[0]+10.1*fuente[2]:limites[0];
  // El cuadro más alto es el muñeco de nieve con chistera (12,6).
  // También en reposo se distinguen los vecinos del corredor.
  const k=Math.min(u,(limites[1]-izq)/21);
  if(!(k>0))return ()=>{};
  const x=Math.max(izq+10*k,Math.min(limites[1]-10*k,centro+3.2*u));
  const y=Math.min(H-4,yg+(calle.fondo??15.6*u)-1.54*u);
  const foto=document.createElementNS('http://www.w3.org/2000/svg','use');
  foto.classList.add('v-lamina');
  foto.setAttribute('aria-hidden','true');
  foto.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`);
  const raiz=document.documentElement;
  function actualizar(){
    if(document.hidden||!pueblo.isConnected)return;
    const c=window.libroCielo,dia=c.dia(),hora=c.hora();
    const id=postura(dia,hora,c.tiempo(dia,hora)?.estado,raiz.dataset.turno);
    const href=tiendas+'#pausa-'+id;
    if(foto.getAttribute('href')!==href){
      foto.setAttribute('href',href);
      boton?.setAttribute('aria-description',quietos[id]);
    }
    if(!foto.isConnected)pueblo.append(foto);
  }
  const baja=new AbortController();
  const oir=(el,t)=>el.addEventListener(t,actualizar,{signal:baja.signal});
  for(const tipo of ['libro:dia','libro:turno','libro:clima','pageshow'])oir(window,tipo);
  oir(document,'visibilitychange');
  const cambios=new MutationObserver(actualizar);
  cambios.observe(raiz,{attributeFilter:['data-media-hora','data-turno','data-dia','data-cielo','data-lluvia']});
  actualizar();
  return ()=>{
    baja.abort();
    cambios.disconnect();
    boton?.removeAttribute('aria-description');
    foto.remove();
  };
}
