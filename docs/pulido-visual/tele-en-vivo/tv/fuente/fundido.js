// En los únicos dos momentos en los que cambia el calendario, la cámara se
// detiene. Conservar un solo cuadro a tamaño real permite disolver la fiesta
// y la ropa sin volver a dibujar los dos mundos en el mismo instante.
function fundidoEntreDias(st) {
 const memoria=new T.FramebufferTexture(st.cv.width,st.cv.height);
 memoria.minFilter=memoria.magFilter=T.LinearFilter;
 const avance={value:1}, centro={value:new T.Vector2(.42,.38)};
 const mat=new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,toneMapped:false,
  uniforms:{avance,centro,anterior:{value:memoria}},
  vertexShader:`
    varying vec2 lugar;
    void main() {
      lugar=uv;
      gl_Position=vec4(position.xy,0.,1.);
    }`,
  fragmentShader:`
    varying vec2 lugar;
    uniform sampler2D anterior;
    uniform float avance;
    uniform vec2 centro;
    void main(){
      vec3 viejo=texture2D(anterior,lugar).rgb;
      float borde=clamp(length((lugar-centro)*vec2(1.777778,1.)),0.,1.);
      float a=1.-smoothstep(0.,1.,avance*1.33-borde*.33);
      gl_FragColor=vec4(viejo+vec3(.063,.037,.012)*4.*a*(1.-a),a);
    }`
 });
 const m=new T.Mesh(new T.PlaneGeometry(2,2),mat);
 m.renderOrder=1e6;m.frustumCulled=false;m.layers.set(1);m.visible=false;
 st.e.add(m);
 let guardado=0;
 return {
  antes(t,anterior){
   const cambio=t<20?4.6:35.75;
   if(anterior>t||t-anterior>.25)guardado=0;
   m.visible=cambio===guardado&&t>=cambio&&t<cambio+.5;
   if(!m.visible)return;
   centro.value.set(cambio<20?.43:.56,cambio<20?.46:.39);
   avance.value=(t-cambio)*2;
  },
  despues(t) {
    const cambio=t<20?4.6:35.75;
    if(t>=cambio-.2&&t<cambio&&guardado!==cambio&&st.cv.width===memoria.image.width){
      st.r.copyFramebufferToTexture(memoria); guardado=cambio;
    }
  },
  get visible(){return m.visible}
 };
}
