// Una geometría instanciada para los cinco impactos. La espuma se hincha
// y se hunde en la superficie. Las gotas tienen volumen y vuelven por
// gravedad. Ni las posiciones ni el tamaño de las partículas se suben por cuadro.
import * as T from 'three';
import { semilla, TAU } from './forma.js';

export function salpicaduras(t,uniforms,casco,pie,salidas,rio=[]) {
  const az=semilla(465), centros=[], ritmos=[];
  const agrega=(p,r,clase,a,f,d)=>{
    centros.push(...p,r);
    ritmos.push(clase,a,f,d);
  };
  // 0 y 1, espuma y gotas de la cascada. 2 y 3, sus equivalentes
  // pequeños al pie del caño. 4, el tramo que ya se ha roto al caer.
  function golpe(p,grande) {
    const n=grande ? 77 : 17, gotas=grande ? 79 : 14;
    for(let i=0;i<n;i++) {
      const r=(grande?.213:.064)+(grande?.483:.133)*az()**2;
      agrega(p,r,grande?0:2,(i+.41*az())*TAU/n,az(),.73+az()*.77);
    }
    for(let i=0;i<gotas;i++) {
      const r=(.043+.084*az()**2)*(grande?1:.61);
      agrega(p,r,grande?1:3,TAU*az(),az(),grande?.48+.97*az():.31+.37*az());
    }
  }
  golpe(pie,true);
  // El rocío fino que se desprende de los lados también sigue la parábola.
  for(let i=0;i<62;i++) agrega(pie,.031+.058*az(),5,TAU*az(),az(),.43+.98*az());
  // Catorce regueros se desprenden de la espuma. Cada grupo viaja con el
  // frente de onda. Su semilla propia deja intactas las gotas de los caños.
  const rizo=semilla(36);
  for(let i=0;i<14;i++) {
    const a=TAU*(i+.61*rizo())/14, fase=(i+.5*rizo())/14;
    for(let k=-1;k<=1;k++)
      agrega(pie,(k ? .052 : .093)+.065*rizo(),6,a+k*.079,fase+.034*rizo(),1.89);
  }
  // (905) Los saltos del río no esperan a la lluvia: 7, espuma; 8, gotas. Los decimales dicen hasta dónde se abren.
  for(const {X,Y,Z,grande} of rio) {
    const n=grande ? 46 : 26, k=grande ? .8 : .42;
    for(let i=0;i<n;i++) agrega([X,Y,Z],(grande ? .17 : .1)+(grande ? .3 : .17)*az()**2,7+k,(i+.41*az())*TAU/n,az(),.8+az()*.8);
    for(let i=0;i<n;i++) agrega([X,Y,Z],.03+.06*az()**2,8+k,TAU*az(),az(),grande ? .4+.5*az() : .3+.25*az());
  }
  const continuas=centros.length/4;
  for(const {X,Y,Z,alto,alcance,eje} of salidas) {
    golpe([X,Y,Z],false);
    const n=t.detalle?34:23;
    for(let i=0;i<n;i++) {
      agrega(eje(0),.029+.059*az(),4,alcance,(i+.72*az())/n,Math.sqrt(alto/4.905));
    }
  }

  const base=new T.SphereGeometry(1,t.detalle?7:6,t.detalle?5:4);
  const g=new T.InstancedBufferGeometry();
  g.setIndex(base.index);
  for(const k of ['position','normal']) g.setAttribute(k,base.attributes[k]);
  g.setAttribute('origen',new T.InstancedBufferAttribute(new Float32Array(centros),4));
  g.setAttribute('ritmo',new T.InstancedBufferAttribute(new Float32Array(ritmos),4));
  g.instanceCount=centros.length/4;
  g.boundingSphere=new T.Sphere(new T.Vector3(31,20,30),64);
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,
    // El volumen asoma cuando la burbuja nace y vuelve a sumergirse.
    vertexShader: /* glsl */ `
      attribute vec4 origen, ritmo;
      uniform float islaReloj,islaLluvia;
      varying vec3 nGota, vistaGota;
      varying float alfaGota, espumaGota, alturaGota;
      void main(){
        float tipo=ritmo.x, a=ritmo.y, fase=ritmo.z, duracion=ritmo.w;
        float t=islaReloj, r=origen.w, v=fract(t/duracion+fase);
        vec2 dir=vec2(cos(a),sin(a));
        vec3 q=origen.xyz, s=vec3(r);
        bool grande=tipo<1.5 || tipo==6.;
        alfaGota=grande || tipo>4.5 ? 1. : smoothstep(.115,.29,islaLluvia);
        espumaGota=0.;
        float abre=tipo>6.9 ? fract(tipo) : 0.;
        alturaGota=1.;
        if(tipo==0. || tipo==2. || tipo==6. || floor(tipo)==7.) {
          float vida=4.*v*(1.-v), k=grande ? .71+.46*islaLluvia : .87+.18*islaLluvia;
          float d=tipo==6. ? 1.51*(1.07+.24*islaLluvia+1.29*v) : (abre>0. ? abre*(.35+1.5*v) : grande ? .68+2.13*v : .095+.46*v)*k;
          q.xz+=dir*d;
          q.y+=r*(-.67+1.54*vida+.23*sin(6.*a+5.*t));
          s*=vec3(1.13,.73,1.09)*(.84+.31*vida)*k;
          alfaGota*=.93*smoothstep(0.,.27,vida);
          alturaGota=(q.y-origen.y+position.y*s.y)/r;
          espumaGota=1.;
        } else if(tipo==1. || tipo==3. || abre>0.) {
          float impulso=grande ? .82+.39*islaLluvia : .91;
          q.xz+=dir*(abre>0. ? abre*(.4+1.6*v) : grande ? 1.17+2.17*v+.57*islaLluvia : .11+.68*v);
          q.y+=4.905*duracion*duracion*v*(1.-v)*impulso-.082;
          s.y*=1.+.88*abs(1.-2.*v);
          alfaGota*=smoothstep(0.,.16,4.*v*(1.-v));
        } else if(tipo==4.) {
          float caida=.34+.66*fract(t/(duracion*.66)+fase);
          q.y-=4.905*duracion*duracion*caida*caida;
          q.xz+=vec2(.11,1.)*a*caida+caida*caida*vec2(.174*sin(38.*fase),.145*cos(113.*fase));
          s.y*=1.+4.15*caida;
          alfaGota*=smoothstep(.34,.59,caida)*(1.-smoothstep(.994,1.,caida));
        } else {
          float u=.24+.76*fract(t/(2.445*.76)+fase);
          q.xy+=vec2(-.701,29.314)*(1.-u*u);
          q.z-=3.902*(1.-u);
          q.xz+=dir*u*duracion*(1.11+1.54*islaLluvia);
          s.y*=1.+2.91*u;
          alfaGota*=smoothstep(.24,.37,u)*(1.-smoothstep(.964,1.,u));
        }
        vec4 mv=modelViewMatrix*vec4(q+position*s,1.);
        nGota=normalMatrix*(normal/s);
        vistaGota=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float islaNoche;
      varying vec3 nGota, vistaGota;
      varying float alfaGota, espumaGota, alturaGota;
      void main(){
        vec3 n=normalize(nGota), v=normalize(vistaGota);
        float borde=smoothstep(.012,.71,max(0.,dot(n,v)));
        float luz=clamp(.46+.41*n.y-.24*n.x,0.,1.);
        float reflejo=pow(max(0.,dot(n,normalize(v+vec3(-.52,.81,.12)))),19.);
        vec3 dia=mix(vec3(.30,.73,.84),vec3(.94,1.,1.),luz+.23*espumaGota);
        vec3 noche=mix(vec3(.04,.16,.27),vec3(.47,.67,.96),luz);
        gl_FragColor=vec4(mix(dia,noche,islaNoche)+.31*reflejo,borde*alfaGota*smoothstep(0.,.34,alturaGota));
        #include <colorspace_fragment>
      }
    `,
  });
  const m=new T.Mesh(g,material);
  m.name='Gotas de los caños y espuma del salto';
  m.userData.entera=true;
  m.renderOrder=-1;
  // En seco las instancias de los cuatro desagües tienen opacidad cero.
  // Tampoco hace falta procesar sus vértices.
  const todas=g.instanceCount;
  m.onBeforeRender=()=>{ g.instanceCount=uniforms.islaLluvia.value<=.115?continuas:todas; };
  t.grupo.add(m);
  casco.addEventListener('dispose',()=>{ g.dispose(); material.dispose(); });
}
