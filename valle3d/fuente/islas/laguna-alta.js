// La laguna alta toma los colores del mar. Los destellos se calculan en el agua sin una segunda cámara.
import * as T from 'three';
import { AGUA_ALTA, radioLago } from './monte.js';
import { TAU, paso, semilla } from './forma.js';
import { altura } from './terreno.js';
import { mate, RUIDO } from './materiales.js';
import { UA } from './agua.js';
import { Modelo } from './util.js';
import { M, TURQ, LILA, SOL, CREMA } from './paleta.js';
import { desagues } from './desagues.js';
import { pez } from './enseres-barco.js';

const borde=(a,r) => [20+36*r*radioLago(a)*Math.cos(a),12+26*r*radioLago(a)*Math.sin(a)];

// El disco se prolonga bajo la costa. Sitúa el borde de espuma donde emerge
// la ladera, antes del final del disco. Los cantos usan la misma intersección.
export function costaAlta(a) {
  let interior=.84, exterior=1;
  for(let i=0;i<8;i++) {
    const r=(interior+exterior)*.5, [x,z]=borde(a,r);
    if(altura(x,z)<AGUA_ALTA) interior=r;
    else exterior=r;
  }
  return exterior;
}

// Cada gota cae en su propia posición y en su propio segundo. Los dos frentes
// caben dentro de la celda y se apagan al ser más finos que un píxel.
const lluvia = /* glsl */ `
  uniform float uLluvia, uPlata;
  uniform vec3 uAgua, uAguaBaja, uBrillo, uEspuma;
  varying vec2 radioAlta;

  // Cruce del rayo ojo–luz reflejada con la lámina del agua. Sólo se ve
  // donde hay laguna y sigue a la cámara al girar, sin otro render del mapa.
  float estelaAlta(vec3 foco, vec2 p, vec2 rumbo, vec2 ola, float ancho) {
    vec3 ojo=cameraPosition;
    float y=max(.01,ojo.y-vMundo.y);
    vec2 centro=mix(ojo.xz,foco.xz,y/(y+max(.01,foco.y-vMundo.y)));
    vec2 d=p-centro;
    vec2 local=vec2(dot(d,vec2(-rumbo.y,rumbo.x)),dot(d,rumbo));
    vec2 q=local/vec2(ancho,ancho*3.25)+ola;
    float mancha=max(0.,1.-dot(q,q));
    return mancha*mancha;
  }
  float ondasGota(vec2 p, float t) {
    vec2 sem=azar2(floor(p));
    float edad=fract(t*(.71+.41*sem.x)+sem.y*8.);
    vec2 q=fract(p)-.5-.35*(sem-.5);
    float r=length(q), avance=.29*sqrt(edad);
    float ancho=max(.011,.48*length(fwidth(p)));
    float a=1.-smoothstep(.0,ancho*1.42,abs(r-avance));
    float b=1.-smoothstep(.0,ancho,abs(r-avance+.072));
    float brillo=(.61+.39*sem.y)*smoothstep(.0,.075,edad)*(1.-smoothstep(.23,.96,edad));
    float reflejo=.39+.61*smoothstep(-.14,.13,q.y+.66*q.x+.17*(sem.x-.5));
    return (a+.34*b)*brillo*reflejo*min(1.,.021/ancho);
  }
`;

function laguna() {
  const n=118;
  const g=new T.CircleGeometry(1,n).rotateX(-Math.PI/2), {position,uv}=g.attributes;
  position.setXYZ(0,20,AGUA_ALTA,12);
  uv.setXY(0,0,0);
  for(let i=0;i<=n;i++) {
    const a=-TAU*i/n, [x,z]=borde(a,1);
    position.setXYZ(i+1,x,AGUA_ALTA,z);
    const k=costaAlta(a);
    uv.setXY(i+1,Math.cos(a)/k,Math.sin(a)/k);
  }
  const salpica=desagues().filter(d=>d.Y===AGUA_ALTA).map(({X,Z})=>
    `cerca=min(cerca,length(p-vec2(${X.toFixed(4)},${Z.toFixed(4)})));`).join('\n');
  const material=mate({vertexColors:false,uniforms:UA},{
    liso:true, // La capa común de agua va aquí en movimiento, sin duplicarla en PONE_F.
    cabezaV:'varying vec2 radioAlta;',
    vertice:'radioAlta = uv;',
    cabeza:RUIDO+lluvia,
    color:/* glsl */ `
      vec2 p=vMundo.xz;
      float gris=smoothstep(.01,.85,uLluvia), tiempo=uTiempo*.35;
      vec3 relieve;
      vec2 trama=grano(vec3(p.x-.61*tiempo,0.,p.y+.31*tiempo),nm,CAPA_AGUA,0.,relieve);
      float viento=ruido(p*vec2(.24,.49)-vec2(tiempo,.4*tiempo));
      float luz=ruido(p*vec2(1.08,3.14)+tiempo*vec2(-1.5,.81));
      float onda=sin(p.y*2.7+p.x*.53+tiempo*3.2+viento*4.2);
      float d=(1.-length(radioAlta))*max(16.,length(p-vec2(20.,12.)));
      float orla=1.-smoothstep(.17,4.1,d+.56*(viento-.5));
      // El aguacero recoge el gris del cielo, con color todavía en los bajos.
      vec3 fondo=mix(vec3(.031,.344,.503),vec3(.105,.236,.278),gris);
      vec3 bajo=mix(vec3(.122,.64,.626),vec3(.216,.383,.394),gris);
      vec3 c=mix(fondo,bajo,.78*orla+.16*viento);
      c*=1.+.081*onda+.29*trama.x+.21*(viento-.5);
      c+=.15*smoothstep(.64,.85,luz)*smoothstep(.41,.78,viento);
      // La espuma no forma un cerco regular. Quedan huecos entre ola y ola.
      float rizos=ruido(p*2.91+vec2(.59,-.31)*tiempo);
      float filo=d+.39*(viento-.5)+.23*onda+.37*(rizos-.5);
      float costa=1.-smoothstep(.07,.69+.27*gris,filo);
      costa+=.56*(1.-smoothstep(.03,.21,abs(filo-.87)))*smoothstep(.26,.74,luz);
      float espuma=costa*(.21+.78*smoothstep(.21,.75,rizos+.33*trama.y));
      // La estela pertenece a la superficie. Al elevar la cámara el borde
      // se filtra con la huella del píxel y nunca atraviesa las burbujas.
      vec2 pie=p-vec2(41.201,11.601);
      float salto=length(pie), px=min(.29,fwidth(salto));
      if(salto<5.2) {
        float r=salto+.38*(viento-.5)+.19*(rizos-.5)+.12*onda;
        float ola=abs(sin(3.23*r-3.33*uTiempo+viento));
        float filoOla=1.-smoothstep(.03,.35+px,ola);
        float remanso=1.-smoothstep(1.3,5.2,salto);
        float burbujas=ruido(pie*7.8-vec2(1.73,-.69)*uTiempo);
        float encaje=.32*rizos+.37*smoothstep(.44,.82,burbujas+.27*trama.y);
        espuma+=remanso*(encaje+filoOla*(.12+.55*luz));
      }
      if(uLluvia>.001) {
        float cerca=10.;
        ${salpica}
        float golpe=1.-smoothstep(.25,1.63,cerca);
        float ola=sin(cerca*12.-tiempo*18.+viento*.87);
        espuma+=smoothstep(.12,.63,uLluvia)*golpe*(.26+.48*smoothstep(.58,.95,ola)+.25*rizos);
        vec2 cruz=mat2(.8,.6,-.6,.8)*p;
        espuma+=gris*(.6*ondasGota(cruz*.51,uTiempo)+.47*ondasGota(p*.87,uTiempo*1.37));
      }
      diffuseColor.rgb=mix(c,vec3(.816,.946,.98),clamp(espuma,0.,.95));
    `,
    normal:'nm=normalize(nm-.31*relieve+vec3(.04*onda,0.,.063*(luz-.5)));',
    brillo:`
      // El mar ya interpola su paleta por hora, fase lunar y nubes. Evita
      // volver a iluminar ese azul nocturno con el color turquesa del día.
      outgoingLight+=.13*diffuseColor.rgb;
      if(uNoche>.001) {
        vec2 vista=p-cameraPosition.xz;
        vec2 rumbo=vista/max(.01,length(vista));
        vec2 oleaje=vec2(.42*onda+.89*(luz-.5),.68*(viento-.5)+.14*onda);
        float escama=.6*luz+.5*viento+.061*onda;
        float chispa=smoothstep(.48,.83,escama);
        vec3 aguaN=mix(uAgua,uAguaBaja,.72*orla)*(.93+.072*onda+.24*trama.x+.18*(viento-.5));
        float az=dot(rumbo,normalize(uSolVista.xz));
        float luna=(.57*smoothstep(.995,1.,az)+.087*smoothstep(.953,1.,az))*chispa;
        luna+=uPlata*(.34*smoothstep(.90,1.,az)+.085)*smoothstep(.53,.87,escama);
        aguaN+=uBrillo*luna*(1.-.85*gris);
        float gema=estelaAlta(vec3(9.4,14.8,15.6),p,rumbo,oleaje,1.26)
          +estelaAlta(vec3(27.6,12.6,-9.6),p,rumbo,oleaje,2.26)
          +estelaAlta(vec3(47.,20.23,-7.4),p,rumbo,oleaje,1.61)
          +estelaAlta(vec3(18.4,20.34,-10.6),p,rumbo,oleaje,1.52);
        float oro=estelaAlta(vec3(-17.4,24.7,13.8),p,rumbo,oleaje,1.51)
          +estelaAlta(vec3(9.476,43.4,-9.4),p,rumbo,oleaje,1.46)
          +estelaAlta(vec3(37.8,48.53,-9.2),p,rumbo,oleaje,1.33)
          +estelaAlta(vec3(19.73,10.91,26.5),p,rumbo,oleaje,.9);
        aguaN+=(vec3(.067,.51,.88)*gema+vec3(1.,.461,.113)*oro*uFaroles)
          *(.19+.81*chispa)*(1.-.59*gris);
        aguaN=mix(aguaN,uEspuma*.43,clamp(espuma,0.,.91));
        outgoingLight=mix(outgoingLight,aguaN,smoothstep(.015,.97,uNoche));
      }
    `,
  });
  const agua=new T.Mesh(g,material);
  agua.name='laguna del casco';
  agua.receiveShadow=true;
  agua.layers.set(1);
  return agua;
}

// Las paredes se apoyan en la cota real del agua. Tres cortes por canto,
// aristas planas y una corona irregular. Se reutilizan unos pocos perfiles.
function piedra(az,n) {
  const pies=[],hombros=[],caras=[],p=[];
  for(let i=0;i<n;i++) {
    const a=TAU*(i+.22*az())/n, r=.89+.21*az(), s=.61+.28*az();
    const x=r*Math.cos(a), z=r*Math.sin(a);
    pies.push([x*1.09,-.34,z*1.09]);
    hombros.push([x,.35+.28*az(),z]);
    caras.push([s*x+.093,.67+.25*az()+.093*z,s*z+.15]);
  }
  for(let i=0;i<n;i++) {
    const j=(i+1)%n;
    for(const [a,b] of [[pies,hombros],[hombros,caras]]) p.push(...a[i],...b[i],...a[j],...a[j],...b[i],...b[j]);
    p.push(...caras[i],0,1,0,...caras[j]);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.computeVertexNormals();
  return g;
}

function juncos(m,x,z,az) {
  for(let j=0;j<6;j++) {
    const u=x+(az()-.5)*.62, v=z+(az()-.5)*.62, h=.58+az()*.84;
    const y=Math.max(AGUA_ALTA-.16,altura(u,v)-.15), rz=(az()-.5)*.47;
    m.cil(.048,.014,h,j%2?'#447147':'#629356',{x:u,y:y+h*.44,z:v,rz,n:4,de:'hoja'});
    if(j<2) m.esfera(.065,'#bd8355',{x:u-Math.sin(rz)*h*.5,y:y+h*.935,z:v,sy:2.56,n:5,rz,de:'mimbre'});
  }
}

function ribera() {
  const m=new Modelo(),az=semilla(918), cortada=semilla(517), cantos=[6,7,8,6].map(n=>piedra(az,n));
  const tonos=['#b37e64','#cea887','#ba816a','#ab886e','#dfae80'];
  const fondo=['#734f45','#93634f','#735148'];
  const guijarro=new T.DodecahedronGeometry(1);
  for(let i=0;i<81;i++) {
    const a=TAU*(i+az()*.66)/81, k=costaAlta(a);
    const [x,z]=borde(a,k), [u,v]=borde(a,k+.052);
    // Salida del río, muelle, boca de la estafeta y golpe del caño de proa.
    if((z>30 && (Math.abs(x-27.4)<3.7 || Math.abs(x+2)<4.4)) ||
        Math.hypot(x-46.55,z-25.71)<3.55 || Math.hypot(x-53.81,z-1.4)<2.2) continue;
    const alto=Math.max(0,altura(u,v)-AGUA_ALTA);
    const ry=Math.atan2(26*Math.cos(a),36*Math.sin(a)), dx=Math.sin(ry), dz=Math.cos(ry);
    // Las repisas grandes se hunden hacia tierra. Romper la fila deja pequeñas calas.
    if(az()<.52+.098*alto) {
      const s=1.38+az()*1.14, h=Math.min(1.91*s,(.42+alto)*(.51+.45*az()));
      m.pon(cantos[i%4],[fondo[i%3],tonos[i%5]],{x:x+.72*dx,y:AGUA_ALTA-.09,z:z+.72*dz,
        sx:s,sy:h,sz:1.07+az()*.82,ry:ry+.36*(az()-.5),rz:(cortada()-.5)*.32,de:'capas'});
      // Una segunda fractura baja en el costado de la roca alta, desplazada
      // a un lado. Evita una fila regular de pilares alrededor de la laguna.
      if(h>1.53 && cortada()>.18) {
        const paso=(cortada()-.5)*s*1.52;
        m.pon(cantos[(i+1)%4],[fondo[(i+2)%3],tonos[(i+1)%5]],{
          x:x-.24*dx+paso*dz,y:AGUA_ALTA-.17,z:z-.24*dz-paso*dx,
          sx:s*(.58+.29*cortada()),sy:h*(.43+.19*cortada()),sz:1.12,ry:ry-.39,rz:.19,de:'capas'});
      }
    }
    if(az()>.66) juncos(m,x-.69*dx,z-.69*dz,az);
    if(az()<.18) continue;
    const h=.36+.72*az(), n=1+Math.floor(az()*4);
    for(let j=0;j<n;j++) {
      const r=h*(1-.175*j), d=.38+.76*az(), w=(az()-.5)*2.03;
      m.pon(guijarro,[fondo[(i+j)%3],tonos[(i+2*j)%5]],{
        x:x-d*dx+w*dz,y:AGUA_ALTA-.08,z:z-d*dz-w*dx,
        sx:r*1.27,sy:r*(.47+.48*az()),sz:r*.85,ry:ry+az()*.67,rz:(az()-.5)*.51,de:'roca'});
    }
  }
  const grupo=new T.Mesh(m.geometria(),mate());
  grupo.name='juncos de ribera';
  grupo.layers.set(1);
  grupo.receiveShadow=true;
  return grupo;
}

export function aguasAltas() {
  return new T.Group().add(laguna(),ribera());
}

export function pecesDeLuna(t) {
  t.pieza('peces de luna',m => {
    // Una bancada irregular. Cada lomo lleva su propio desfase en el mismo lote.
    const banco=[[2,.13],[.56,-.53],[.31,.72],[-.57,-1.19],[-.83,.18],[-1.43,1.32],[-2.16,-.59]];
    for(const [i,[x,z]] of banco.entries()) {
      const tam=.708+.114*Math.cos(i);
      m.efecto=-17-i*.131;
      m.en([x,-.121+.044*Math.sin(3.92*i),z],[0,.18*Math.sin(i+1),0],()=>{
        pez(m,[0,0,0],tam,[SOL,TURQ,LILA][i%3]);
        m.bola([.09,.264*tam,0],.081,CREMA,M.caracola,5);
      });
    }
  },[32,AGUA_ALTA,22],(m,t,e) => {
    const f=paso(.77,.965,e.luna)*paso(.57,.92,e.noche);
    m.visible=f>0;
    if(!m.visible) return;
    // En círculo, el hocico apunta según la tangente del agua.
    const a=t*.247;
    m.position.set(32+4.36*Math.sin(a),AGUA_ALTA+.069+.061*Math.sin(a*7)-1.18*(1-f),22+2.55*Math.cos(a));
    m.rotation.y=Math.atan2(2.55*Math.sin(a),4.36*Math.cos(a));
  });
}
