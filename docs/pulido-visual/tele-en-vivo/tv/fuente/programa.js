import {montar} from './montar.js';
import {otroDia} from '../../app/static/dia-3d.js';
const q=new URLSearchParams(location.hash.slice(1)), prueba=q.has('estudio');
const partes=document.querySelector('main'), cv=document.querySelector('#vista');
const campo={
 valle:{poste:[11.42,2.62,5.2,-.44,.772],ojo:[-4.4,8.8,30.7],mira:[5.82,4.2,2.3],fov:32.4},
 reino:{poste:[12.53,3.69,4.45,-.145,.794],ojo:[8.5,8.65,33.5],mira:[6.26,4.25,1.7],fov:32.5},
 remiendo:{poste:[12.71,2.09,-.47,-.05,.888],ojo:[4.1,12.2,29.5],mira:[6.1,3.58,.54],fov:32.5,proporcion:.812}
};
function reloj(h){ return h*3600; }
async function cargar(){
 const ancho=prueba?+(q.get('ancho')||960):q.has('ligero')?1280:1920,alto=ancho*9/16;
 const densidad=Math.min(2,devicePixelRatio||1);
 const gl=cv.getContext('webgl2',{antialias:!prueba||q.has('aa'),preserveDrawingBuffer:prueba,alpha:true});
 if(!gl)throw Error('Esta prueba necesita WebGL 2. Puedes ver el encuadre en la captura del mapa.');
 await document.fonts.load('740 55px Bricolage');
 await document.fonts.ready;
 const a=enCamino(datos.antes,datos.campos), hoy=enCamino(datos.actual,datos.campos), base=a.p.clone();
 const st={gl,cv,a,hoy,base,seg:reloj(14.76),vals:campo[datos.mapa],otroDia,reflejo:true};
 const cambiar=(f,h)=>({...otroDia(f,h),traje:':',familia:[],deUna:true});
 const inicial=cambiar(datos.hoy,st.seg/3600);
 const v=st.v=await montar(cv,{caja:()=>[ancho/densidad,alto/densidad],doce:()=>st.seg,conEspejo:()=>st.reflejo,ligero:q.has("ligero"),gl,campos:datos.campos,altitud:datos.actual,semanas:datos.semanas,fijo:true,dia:inicial,alArmar:x=>Object.assign(st,x)});
 v.pausa(true);
 // El búfer de origen y la copia para los dos fundidos comparten RGBA8.
 st.r.setClearAlpha(1);
 st.os=st.osos.todos.find(o=>o.quien==='tu');
 const escalaNatural=st.os.obj.scale.clone();
 let signo;
 const colocar=(vals)=>{
   if(signo) st.e.remove(signo.raiz);
   const [x,y,z,g,esc]=vals.poste;
   signo=st.signo=letrero({x:x+base.x,y:y+base.y,z:z+base.z,g,esc}); st.e.add(signo.raiz);
 };
 colocar(st.vals);
 const mover=trayectoria(st,st.vals), chispas=destellos(a.s);st.e.add(chispas.obj);
 const fundido=fundidoEntreDias(st);
 const evento={h:st.vals.h??17.28,f:datos.fecha,alt:datos.antes,semanas:datos.vinieron,s:a.s};
 const ahora={h:14.76,f:datos.hoy,alt:datos.actual,semanas:datos.semanas,s:hoy.s};
 let dia=ahora, cuantas=0, previo=-1, pico=0;
 const preparado=(cuando)=>{
  if(cuando===dia)return;
  dia=cuando;st.seg=dia.h*3600;
  v.ponDia(cambiar(dia.f,dia.h));
  v.sube(dia.alt,0);
  // Al recordar en el Remendado se ve el gorro por debajo del puente.
  // Se conserva la peana en sus coordenadas, y el tamaño se restaura al salir.
  st.os.obj.scale.copy(escalaNatural).multiplyScalar(dia===evento?(st.vals.proporcion??1):1);
  st.linternas.reparte(dia.semanas,dia.s);
 };
 function cuadro(t, cfg={}){
   const pasado=t>=4.6&&t<35.75;
   const anterior=previo;
   const cambio=(pasado?evento:ahora)!==dia;
   preparado(pasado?evento:ahora);
   fundido.antes(t,anterior);
   const h=mezcla(ahora.h,evento.h,paso(3.35,8,t)*(1-paso(33.4,38.45,t)));
   const avance=Math.min(1,Math.max(0,(t-5.2)/12.8)), brillo=paso(0,1,avance)*.5+avance*.5;
   const s=pasado?Math.min(evento.s,brillo*evento.s):t<4.6?(1-paso(1.55,4.38,t))*ahora.s:ahora.s;
   const dt=previo<0||previo>t ? .016 : Math.min(.2,t-previo);
   const salto=previo<0||previo>t||t-previo>.34;
   previo=t;
   const origen=1.66+40*(cfg.vuelta||0), reloj=t+origen;
   st.seg=dia.h*3600+t;
   // El terreno, el hilo de la capa, el rastrillo y los faroles se guían por esta misma distancia.
   U.uTu.value=s;
   st.linternas.hasta(s,pasado?reloj:undefined,dia.s);
   chispas.mueve(t,s,paso(5.1,5.55,t)*(1-paso(20,24,t)),cv.width);
   signo.raiz.visible=pasado;
   const tabla=paso(17,18.55,t);
   signo.abajo.rotation.x=(1-tabla)*Math.PI;
   // Deja que el personaje haga sus propios gestos entre los dos saludos de televisión.
   const saluda=t<24?[18.6,22.9]:[24.34,29.45];
   st.os.hola=pasado&&t>saluda[0]&&t<saluda[1]+.7?saluda.map(u=>u+origen):null;
   if(!st.os.hola)st.os.abre(0);
   const sombra=salto||cambio||cuantas%3===0;
   st.reflejo=!sombra && ((t<5.5||t>33.2)&&cuantas%3===1);
   const escena={...mover(t),t:reloj,aguja:h,pasa:h,ligera:true,sombras:sombra,dt,
     banderas:PARADAS.slice(1,3).map(c=>paso(c-3,c+3,s))};
   if(salto)for(let j=0;j<6;j++)v.cuadro({...escena,dt:.6,ver:false});
   v.cuadro(escena);
   fundido.despues(t);
   cuantas++;
   if(prueba){
     const info=v.info;pico=Math.max(pico,info.calls);
     const proyecta=u=>u.clone().project(st.cam).toArray().slice(0,2).map(n=>Math.round(n*1000)/1000);
     const esquina=(x,y)=>proyecta(new T.Vector3(x,y,.23).applyMatrix4(signo.raiz.matrixWorld));
     const esquinas=[esquina(-9.2,4.7),esquina(-9.2,0),esquina(8.43,0),esquina(8.43,4.7)];
     const margen=pasado&&t>=18.55&&t<=32 ? +(50*(1-Math.max(...esquinas.flat().map(n=>Math.abs(n))))).toFixed(2) : null;
     return {...info,t,s,margen,meta:dia.s,dia:dia.f,h,pico,reflejo:st.reflejo,sombra,tu:proyecta(dia===evento?a.p:hoy.p),luz:proyecta(enLargo(s).p),ojo:st.cam.position.toArray(),tabla:signo.raiz.visible,fundido:fundido.visible};
   }
 }
 st.cuadro=cuadro;
 if(prueba){
 st.pinta=cfg=>{
  const V={...st.vals,...cfg}, abs=v=>v.map((q,i)=>q+base.toArray()[i]);
  if(cfg.poste)colocar(V);
  preparado(evento);signo.raiz.visible=true;signo.abajo.rotation.x=0;
  st.os.hola=[26,38];st.os.ve=.26;
  const e={t:27.66,p:abs(V.ojo),o:abs(V.mira),fov:V.fov,aguja:evento.h,pasa:evento.h,banderas:[1,0],ligera:true,sombras:true};
  st.reflejo=false;chispas.obj.visible=false;U.uTu.value=a.s;st.linternas.hasta(a.s);
  for(let j=0;j<5;j++)v.cuadro({...e,dt:.6,ver:false});
  v.cuadro(e);
  return {...v.info,o:V.ojo,p:V.poste};
 };
 window.ensayo=st;partes.hidden=true;cv.classList.add('listo');return}
 let seg=matchMedia('(prefers-reduced-motion: reduce)').matches?26:0;
 let pausa=seg>0,ultimo=null,turno=0,vuelta=0;
 const presentar=()=>{cuadro(seg,{vuelta});cv.classList.add('listo');partes.hidden=true};
 const pedir=()=>{if(!document.hidden&&!pausa&&!turno)turno=requestAnimationFrame(avanza)};
 function avanza(ahora){
   turno=0;
   if(document.hidden||pausa)return;
   if(ultimo!==null&&ahora-ultimo<1000/30-1){pedir();return}
   seg+=Math.min(.16,(ahora-(ultimo??ahora))/1000);
   if(seg>=40){seg-=40;vuelta++}
   ultimo=ahora;presentar();pedir();
 }
 const alterna=()=>{pausa=!pausa;ultimo=null;pedir()};
 document.addEventListener('visibilitychange',()=>{ultimo=null;pedir()});
 document.addEventListener('keydown',e=>{
    if(e.code==='Space'||e.code==='KeyK'){e.preventDefault();alterna()}
    if(e.code==='Home'||e.code==='KeyR'){seg=0;vuelta=0;ultimo=null;pausa=false;presentar();pedir()}
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();seg=(seg+(e.code==='ArrowRight'?5:35))%40;presentar()}
    if(e.code==='KeyF'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{})}
 });
 cv.addEventListener('click',alterna);
 presentar();pedir();
}
cargar().catch(e=>{console.error(e);document.querySelector('main span').textContent=e.message});
