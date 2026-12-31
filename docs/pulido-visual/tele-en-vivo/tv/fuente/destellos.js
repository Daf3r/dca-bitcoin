/**
 * Una sola tanda de chispas. La brasa avanza por los mismos metros de camino
 * que usa el mapa. Se queda detrás de la peana de Tú y se apaga al llegar.
 * La profundidad decide qué bordes, puentes y árboles están por delante.
 */
function destellos(meta){
 const g=new T.BufferGeometry(),N=112,r=semilla(20260114);
 const pos=new T.BufferAttribute(new Float32Array(3*N),3).setUsage(T.DynamicDrawUsage);
 const tam=new T.BufferAttribute(new Float32Array(N),1).setUsage(T.DynamicDrawUsage);
 const k=new T.BufferAttribute(new Float32Array(N),1).setUsage(T.DynamicDrawUsage);
 const props=Array.from({length:N},(_,i)=>({fase:r(),l:1.1+r()*1.7,an:.28+r()*.56,h:.33+r()*1.85,d:r()*Math.PI*2,dist:i<54?1.8+Math.pow(r(),1.3)*14:0}));
 g.setAttribute('position',pos);g.setAttribute('brillo',k);g.setAttribute('tam',tam);
 const pix={value:1080};
 const m=new T.ShaderMaterial({uniforms:{px:pix},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
   uniform float px;
   attribute float tam, brillo;
   varying float luz;
   void main(){
    luz=brillo;
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp((tam*px*.5*projectionMatrix[1][1])/max(.01,-p.z),1.,180.);
    gl_Position=projectionMatrix*p;
   }`,
 fragmentShader:`
   varying float luz;
   void main(){
     vec2 q=abs(gl_PointCoord*2.-1.);
     float d=length(q);
     float cruz=exp(-(q.x+q.y+q.x*q.y*12.)*3.2);
     float halo=pow(max(0.,1.-d),3.);
     gl_FragColor=vec4(mix(vec3(1.,.48,.11),vec3(1.,.98,.62),1.-smoothstep(.05,.75,d)),luz*min(1.,(1.8*cruz+.72*halo)));
   }`
 });
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.layers.set(1);obj.renderOrder=21;
 return {obj, mueve(t,s,v,ancho){
   obj.visible=v>.0001;if(!obj.visible)return;
   pix.value=ancho*9/16;
   const frente=enLargo(Math.max(0,s-.8)).p;
   pos.setXYZ(0,frente.x,frente.y+.68,frente.z);
   const va=1-paso(meta-4,meta,s);
   tam.setX(0,6.6);k.setX(0,va*v);
   for(let i=1;i<N;i++){
    const {fase,l,h,d,dist,an}=props[i],u=(t/l+fase)%1;
    const r=dist*(.5+.5*u)+(i<54?.6:1.08+6*u);
    const P=enLargo(Math.max(0,s-r)).p;
    pos.setXYZ(i,P.x+Math.cos(d+t*.39)*(.3+.91*u),P.y+.53+h*(u-.18*u*u),P.z+Math.sin(d+t*.33)*.9);
    tam.setX(i,(i%8?.86:1.21)*an);k.setX(i,v*Math.sin(Math.PI*u)**1.3*(.49+.46*Math.sin(t*3.4+d*2.8)**2)*paso(0,1.5,s-r));
   }
   pos.needsUpdate=tam.needsUpdate=k.needsUpdate=true;
 }};
}
