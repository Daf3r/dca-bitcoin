// Se pide el taller solo cuando toca vestir el puerto. El tiempo, los logros y la hora
// vienen del mismo cuadro del Libro que ilumina la plaza y mueve las canastas.
import * as T from 'three';
import { hay, trae } from './aparte.js';
import { U } from './materiales.js';
import { brumaDe } from './cielo.js';
import { UA } from './agua.js';
import { paso } from './util.js';
import { refugiosDe } from './ladera.js';
import { LONAS } from './puerto.js';

const PIEZAS='fiestas-islas';
const COLOR={patria:1,navidad:.45,meta:.6,difuntos:.35};
export function engalana({compila=async()=>{},calma=()=>false,vive=()=>true,pide=()=>{}}={}) {
  const grupo=new T.Group(), puerto=LONAS.puerto, clima={};
  let taller=hay(PIEZAS), tallerDeAqui, bajando, refugios, bruma, doce, pasoRapido, deUna;
  let solicitado='', puesto='', q={}, anterior=false, revision=0;
  const instala=()=>{
    if (!taller || !grupo.parent || puesto===solicitado || !vive()) return;
    refugios??=refugiosDe(grupo.parent);
    if (!refugios) return;
    tallerDeAqui??=taller.fiestas(grupo);
    doce=tallerDeAqui.pon(q,refugios.banderas.userData.pano,puerto);
    puesto=solicitado;
    const cambio=++revision;
    if (pasoRapido || calma() || !grupo.children.length) grupo.visible=true;
    else {
      grupo.visible=false;
      const ver=()=>{ if(cambio===revision && vive()) {grupo.visible=true;pide();} };
      compila(grupo.children.slice()).then(ver,ver);
    }
  };
  const carga=()=>bajando??=trae(PIEZAS).then(m=>{
    if (!vive()) return;
    taller=m;
    instala();
    pide();
  }).finally(()=>{bajando=null;});
  return {
    grupo,
    pon({de='',meta=false,hoy='',turno=''},inmediato) {
      const calla=de==='calla', fecha=hoy?.slice(5);
      const nuevo=fecha==='01-01'||(fecha==='12-31'&&String(turno).startsWith('f31'))?fecha:'';
      if(calla) de='santa';
      if(nuevo) de='navidad';
      q={de,meta,calla,nuevo,turno};
      pasoRapido=inmediato;
      deUna=true;
      solicitado=(de||meta)?[de,meta,calla,nuevo].join('|'):'';
      U.uGala.value=COLOR[de||(meta?'meta':'')]??0;
      U.uCalla.value=calla?1:0;
      instala();
    },
    mueve(dt,medianoche) {
      const quieto=calma(), t=quieto?0:U.uReloj.value, r=t%44;
      U.uHoraIslas.value=t;
      U.uAirePuerto.value=quieto ? 0 : q.calla ? .1 : 1;
      // Cinco segundos de un extremo al otro. Una foto o una pausa larga usan la posición final.
      const falta=Math.min(1,U.uLluvia.value/.3)-U.uLona.value;
      U.uLona.value+=(!anterior || quieto || dt>1 || dt<=0) ? falta : Math.max(-dt/5,Math.min(dt/5,falta));
      anterior=true;
      U.uBote.value=q.de==='agosto'||q.meta?4*(paso(3,13,r)-paso(25,36,r)):0;
      U.uDoce.value=!q.nuevo?0:q.nuevo==='01-01'&&!(medianoche>=0&&medianoche<60)?13:
        Math.max(0,Math.min(13,medianoche/3+1));
      if(!refugios && grupo.parent) refugios=refugiosDe(grupo.parent);
      if (!bruma && grupo.parent) bruma=brumaDe(grupo.parent);
      if (bruma) bruma.visible=U.uNeblina.value>.01;
      if (refugios) {
        // desdeLasDoce incluye los segundos de este minuto, salvo al fijar la
        // luz en la tele. Entonces la guardia sigue contando como en una foto.
        const cielo=globalThis.libroCielo;
        clima.segundo=cielo && !cielo.horaPrestada?.() ? medianoche : undefined;
        clima.alAbrir=cielo ? medianoche : undefined;
        clima.noche=U.uNoche.value;
        clima.mojado=U.uMojado.value;
        clima.viento=quieto||q.calla?0:1;
        clima.apagon=q.turno==='apagon';
        clima.luna=UA.uPlata.value;
        clima.deUna=deUna&&pasoRapido;
        refugios.mover(t,clima,quieto);
        deUna=false;
        if(puesto!==solicitado) instala();
      }
      doce?.(U.uDoce.value);
      tallerDeAqui?.mueve(t);
    },
    prepara() { if(!taller) return carga(); },
    baja() { if(!taller&&solicitado&&!bajando) carga().catch(()=>{}); },
  };
}
