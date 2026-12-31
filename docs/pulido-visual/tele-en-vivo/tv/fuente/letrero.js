import {Modelo, paso, mezcla, semilla} from './util.js';
import * as T from 'three';
import {mate,U,LAMPARAS} from './materiales.js';
import {poste,remate,fija,gira,TONO,HONDO} from './piel-letrero.js';
import {farolito} from './letrero-tele.js';
import {enCamino, enLargo, altura, PARADAS} from './terreno.js';

function letras(an,al,titulo,tam,tono,adorno=false){
 const c=document.createElement('canvas'), px=140;
 c.width=Math.round(an*px); c.height=Math.round(al*px);
 const k=c.getContext('2d');
 k.font='740 '+Math.round(tam*px)+'px Bricolage';
 const f=Math.min(1,c.width*.98/k.measureText(titulo).width);
 k.font=(adorno?'620 ':'740 ')+Math.round(tam*f*px)+'px Bricolage';
 k.textBaseline='alphabetic'; k.textAlign='center';k.fillStyle=tono;
 const m=k.measureText(titulo);
 const y=c.height*.5+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2;
 k.shadowColor='#281608'; k.shadowBlur=3; k.shadowOffsetY=4;
 k.fillText(titulo,c.width/2,y);
 if(adorno){
   k.scale(px,px);
   const x=(an-m.width/px)/2-.45;
   if(x>.45)for(const s of [-1,1]){
     k.save();k.translate(s<0?0:an,al/2);k.scale(-s,1);k.fillStyle=TONO.oro;
     k.beginPath();k.moveTo(.1,0);k.lineTo(x-.23,-.024);k.lineTo(x-.23,.024);k.closePath();k.fill();
     k.translate(x,0);k.rotate(Math.PI/4);k.fillRect(-.105,-.105,.21,.21);k.restore()
   }
 }
 const mapa=new T.CanvasTexture(c);mapa.colorSpace=T.SRGBColorSpace;mapa.anisotropy=8;
 const pieza=new T.Mesh(new T.PlaneGeometry(an,al),mate({map:mapa,vertexColors:false,transparent:true,depthWrite:false},{brillo:'outgoingLight=mix(outgoingLight, diffuseColor.rgb*vec3(1.,.98,.91), .75 + .20*uNoche);'}));
 pieza.renderOrder=3;
 return pieza;
}

function letrero(pos){
 const {x,y,z,g,esc}=pos;
 const raiz=new T.Group(), m=new Modelo(), q=new Modelo(), abajo=new T.Group();
 const p=7.9, w=15.1;
 for(const s of [-1,1]){
    poste(m,s*p);
    m.cil(.07,.07,.4,TONO.fierro,{x:s*(p-.35),y:1.27,rz:Math.PI/2,n:8});
    if(datos.mapa==='remiendo')colgar(m,pos,s);else apoyar(m,pos,s*p);
 }
 remate(m,p);fija(m,[-.001,w,3.2,1.8]);gira(q,w,1.8);
 // El dorso de la tabla que gira lleva dos cumbres y un sol grabados.
 q.en({rx:Math.PI,z:-HONDO.gira-.018},()=>{
   const a=datos.mapa==='reino'?'#ddac5a':'#ce9558';
   for (const signo of [-1,1]){
    q.caja(3.92,.052,.035,a,{x:signo*3.78});
    q.caja(.17,.17,.05,a,{x:signo*1.56,rz:Math.PI/4});
   }
   for(const [x,y,u,v] of [[-1.1,-.38,-.49,.33],[-.49,.33,-.14,-.08],[-.39,-.38,.33,.48],[.33,.48,1.06,-.38],[-1.1,-.38,1.06,-.38]]){
     q.caja(Math.hypot(u-x,v-y)+.03,.078,.044,a,{x:(x+u)/2,y:(y+v)/2,rz:Math.atan2(v-y,u-x)});
   }
   q.cil(.139,.139,.045,'#edbe72',{x:.96,y:.32,rx:Math.PI/2,n:14});
 });
 const piel=mate({},{brillo:'outgoingLight+=diffuseColor.rgb*vec3(1.,.66,.36)*uFaroles*.38;'});
 const madera=new T.Mesh(m.geometria(),piel),tabla=new T.Mesh(q.geometria(),piel);
 madera.castShadow=madera.receiveShadow=tabla.castShadow=tabla.receiveShadow=true;
 const fecha=letras(13.9,1.57,datos.fechaLarga,1.02,'#ffd787',true);
 fecha.position.set(0,3.2,HONDO.fija+.012);
 const frase=letras(13.55,1.59,datos.frase,1.28,'#fff5db');
 frase.position.set(0,0,HONDO.gira+.014);
 abajo.add(tabla,frase);abajo.position.y=1.27;
 raiz.add(madera,fecha,abajo,farolito());
 raiz.scale.setScalar(esc);raiz.position.set(x,y,z);raiz.rotation.y=g;
 raiz.traverse(o=>o.layers.set(1));
 return {raiz,abajo};
}
