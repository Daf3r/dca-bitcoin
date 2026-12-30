// Las tres banderas y la sobrevela viajan en el paño común. El resto de las
// marcas negativas de fibra son las losas, la flor del refugio y el vidrio del fanal.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paso, mezcla, EJE } from './forma.js';
import { U } from './materiales.js';
import { PARADAS } from './terreno.js';

const uniformes=`
  varying float vMarcaIsla;
  uniform vec4 metaIsla;
  uniform vec3 izaIsla;
  uniform vec2 caidaIsla;
  uniform float metrosIsla;
`;
const vertice=`
  vMarcaIsla=fibra.z;
  // Las aspas giran con su eje, que también orienta las normales y proyecta su sombra.
  if (fibra.z==1.) transformed=position;
  else if (fibra.z<-.5 && fibra.z> -3.5) {
    bool una=fibra.z> -1.5;
    float izada=una ? izaIsla.x : fibra.z> -2.5 ? izaIsla.y : izaIsla.z;
    vec2 pie=una ? vec2(-18.5,9.8) : fibra.z> -2.5 ? vec2(-2.1,-9.2) : vec2(29.6,-14.6);
    transformed.xz=mix(pie,transformed.xz,smoothstep(.03,.82,izada));
    transformed.y-=(1.-izada)*(una ? 2.9 : 3.72);
  } else if(fibra.z== -4.) {
    // Cinchas de la verga. Al recogerla, cada pliegue sigue unido a la hilera de arriba.
    float abre=metaIsla.z;
    vec3 plegada=vec3(position.x,60.729-uv.y*.263+.087*sin(32.*uv.y),
      -14.682-.192*uv.x-.23*sin(12.56637*uv.y));
    transformed=mix(plegada,transformed,abre);
  } else if(fibra.z< -6. && fibra.z> -7.) {
    transformed-=normal*(-fibra.z-6.)*(1.-metaIsla.x);
  } else if(fibra.z< -11. && fibra.z> -13.) {
    transformed-=vec3(uv.xy,-12.-fibra.z)*(1.-metaIsla.x);
  } else if(fibra.z< -16.5 && fibra.z> -18.) {
    float fase=-10.*fibra.z;
    transformed.y+=.057*sin(3.43*islaReloj+fase);
    transformed.z+=.114*cos(3.06*islaReloj+fase);
  } else if(fibra.z== -19.) {
    float nudo=1.-smoothstep(8.72,12.74,position.y);
    transformed.y+=nudo*(.061*sin(2.92*islaReloj)+.028*cos(4.03*islaReloj));
  } else if(fibra.z== -8. || fibra.z== -9.) {
    bool rosa=fibra.z== -8.;
    float reloj=rosa ? caidaIsla.x : caidaIsla.y;
    float cae=(reloj-.33*uv.x)*1.54;
    float giro=uv.x*51.+cae*10.;
    transformed.x+=cae*islaViento*1.83+.34*sin(giro)*cae;
    transformed.y-=(rosa?3.51:6.1)*cae*(.83+.17*cae);
    transformed.z+=cae*.38*cos(giro)+.20*(uv.y-.5)*sin(giro);
    if (reloj<=0. || cae<0. || cae>1.) transformed=vec3(0.,-98.,0.);
  }`;
const color=`
  if(vMarcaIsla> -5.5 && vMarcaIsla< -4.5) {
    float vivo=metaIsla.y*islaFaroles;
    outgoingLight=mix(vec3(.09,.182,.212)*(.8-.57*islaNoche),vec3(1.34,.869,.247),vivo);
  }
  if(vMarcaIsla < -99.) {
    float subido=metrosIsla+vMarcaIsla+100.;
    float cerca=smoothstep(-4.6,.2,subido);
    float pulso=pow(.5+.5*cos(.61*subido+islaReloj*1.288),4.);
    vec3 sol=vec3(.869,.435,.071);
    // La huella dorada conserva el color y la veta de cada tabla.
    float tabla=1.-step(1.5,islaUV.z);
    float intensidad=mix(.79,.58,tabla);
    outgoingLight=mix(outgoingLight,outgoingLight*.49+sol*(.76+.21*pulso),cerca*intensidad);
    outgoingLight+=.139*vec3(.29,.67,.815)*islaNoche*(1.-cerca);
  }
  if(vMarcaIsla< -16.5 && vMarcaIsla> -18.) {
    outgoingLight+=metaIsla.w*(vec3(.036,.082,.144)+diffuseColor.rgb*.71);
  }
  if(islaNoche>.02) {
    float foco=faro(vec3(.11,42.84,-10.2),.092)*islaFaroles*metaIsla.y;
    float brote=faro(vec3(-15.28,25.1,17.38),.143)*metaIsla.x;
    outgoingLight+=islaNoche*(diffuseColor.rgb*(vec3(1.,.54,.13)*foco+vec3(.65,.31,.46)*brote));
  }
`;

export function reunir(original,aparte) {
  const base=original.geometry;
  const g=mergeGeometries([base,aparte.geometry]), pano=new T.SkinnedMesh(g,original.material);
  const n=g.attributes.position.count, indices=new Uint8Array(4*n), pesos=new Uint8Array(4*n);
  const palo=new T.Bone(), eje=new T.Bone();
  eje.position.set(...EJE);
  for(let i=0;i<n;i++) {
    indices[4*i]=g.attributes.fibra.getZ(i)===1?1:0;
    pesos[4*i]=255;
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(pesos,4,true));
  pano.add(palo,eje);
  pano.bind(new T.Skeleton([palo,eje],[new T.Matrix4(),new T.Matrix4().makeTranslation(...EJE).invert()]),new T.Matrix4());
  pano.name=original.name;
  pano.userData.entera=true;
  pano.receiveShadow=true;
  g.computeBoundingSphere();
  g.boundingSphere.radius+=1.6;
  pano.boundingSphere=g.boundingSphere.clone();
  original.parent.add(pano);
  original.removeFromParent();
  base.dispose();
  aparte.geometry.dispose();
  aparte.removeFromParent();
  // La sombra también debe recoger la vela y acompañar el molino y las banderas.
  // Se reutiliza la transformación del material, sin colorear el mapa de profundidad.
  const sombra=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  sombra.onBeforeCompile=(programa,r)=>{
    const fragmento=programa.fragmentShader;
    pano.material.onBeforeCompile(programa,r);
    programa.fragmentShader=fragmento;
  };
  sombra.customProgramCacheKey=()=>pano.material.customProgramCacheKey()+'-sombra';
  pano.customDepthMaterial=sombra;
  pano.material.addEventListener('dispose',()=>sombra.dispose());
  return pano;
}

export function logros(material) {
  const meta=new T.Vector4(), cae=new T.Vector2(), tiempo=[0,0,0], desde=[0,0,0], hasta=[0,0,0];
  const pinta=material.onBeforeCompile, clave=material.customProgramCacheKey();
  material.onBeforeCompile=(programa,r) => {
    pinta(programa,r);
    Object.assign(programa.uniforms,{metaIsla:{value:meta},izaIsla:U.uIza,caidaIsla:{value:cae},metrosIsla:U.uTu});
    programa.vertexShader=uniformes+programa.vertexShader
      .replace('#include <skinning_vertex>',vertice+'\n#include <skinning_vertex>');
    programa.fragmentShader=uniformes+programa.fragmentShader.replace('#include <opaque_fragment>',color+'\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey=()=>clave+'-logros';
  const duracion=[1.84,1.1,2.52];
  let ultimo=null;
  return (t,e,inmediato) => {
    const nuevo=ultimo===null || inmediato || e.quieto || t<ultimo;
    cae.set(0,0);
    for (let i=0;i<3;i++) {
      // En la portada las tres banderas van en alto. Las señales de saldo,
      // incluido el paño de la cumbre, siguen el tramo que ya caminó el oso.
      const activo=U.uTu.value>=PARADAS[i+1]-1e-9 ? 1 : 0;
      if (nuevo || activo!==hasta[i]) {
        tiempo[i]=nuevo?t-9:t;
        desde[i]=nuevo?activo:meta.getComponent(i);
        hasta[i]=activo;
      }
      const d=t-tiempo[i];
      meta.setComponent(i,mezcla(desde[i],activo,paso(0,duracion[i],d)));
      if (i<2 && activo && d>0 && d<5.7) cae.setComponent(i,d/5.7);
    }
    meta.w=paso(.77,.96,e.luna)*e.noche;
    e.flores=meta.x; e.fanal=meta.y; e.sobrevela=meta.z;
    e.petalo=cae.x; e.papel=cae.y;
    ultimo=t;
  };
}
