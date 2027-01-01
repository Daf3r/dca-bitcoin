// Inyección en el paquete aislado. La rama que se compara solo se lee.
import {readFileSync} from 'node:fs';
import {dirname} from 'node:path';
import assert from 'node:assert/strict';
import {cadencia} from './ritmo.mjs';

function selectiva(q,r,e,cam,lago,tiempo,lista,normal){
  const frente=tiempo.userData.lejos[2];
  const c=lago.getReflectionCamera(cam),prepara=[];
  for(const o of lista){
    if(o.parent===tiempo && o.cuelga){o.cuelga();q.goteras++;}
    if(o.parent===frente && o.material && o.layers.test(c.layers))prepara.push(o);
  }
  if(!prepara.length)return normal(lista);
  q.frente+=prepara.length;
  let espejo;
  try{
    r.setRenderTarget(lago.getRenderTarget());
    espejo=r.compileAsync({traverse:f=>prepara.forEach(f),traverseVisible(){}},c,e)
      .then(()=>q.resueltos+=prepara.length,()=>q.errores++);
  }finally{r.setRenderTarget(null);}
  return Promise.all([espejo,normal(lista)]);
}

// Intervención de la 937 sobre el grupo común. No se anticipa la aparición de adornos locales.
function pideAdornos(grupo,r,e,cam,lago,T){
  if(grupo.parent||r.getRenderTarget())throw Error('La reserva de adornos ya se veía');
  r.compile(grupo,cam,e);
  const c=lago.getReflectionCamera(cam),lista=[],escena=new T.Scene(),unicas=new Set();
  grupo.traverse(o=>{
    if(o.material&&o.layers.test(c.layers))lista.push(o);
    if(o.geometry&&!unicas.has(o.geometry)){
      unicas.add(o.geometry);
      const m=new T.Mesh(o.geometry,[]);
      m.frustumCulled=false;
      escena.add(m);
    }
  });
  if(lista.length)try{
    r.setRenderTarget(lago.getRenderTarget());
    r.compile({traverse:f=>lista.forEach(f),traverseVisible(){}},c,e);
  }finally{r.setRenderTarget(null);}
  const borra=r.autoClear,sombras=r.shadowMap.needsUpdate;
  try{
    r.autoClear=false;r.shadowMap.needsUpdate=false;
    r.render(escena,cam);
  }finally{r.autoClear=borra;r.shadowMap.needsUpdate=sombras;}
  if(grupo.parent||r.getRenderTarget())throw Error('Falta retirar la reserva');
  return unicas.size;
}

export function conTramos(){
 let veces=0;
 const marca={name:'tramos-895',setup(b){
  b.onLoad({filter:/[/\\]fuente[/\\]montar\.js$/},({path})=>{
   let s=readFileSync(path,'utf8');
   const pon=(firma,cambio)=>{
     assert.equal(s.split(firma).length,2,'Hay que revisar '+firma);
     s=s.replace(firma,()=>cambio);
   };
   const compila='  const compila = (l) => r.compileAsync(/** @type {any} */ ({ traverse: (f) => l.forEach(f), traverseVisible() {} }), cam, e).catch(() => {});';
   const entrada='const FOTO = Boolean(op.foto),';
   pon(entrada,`const crono895=window.dia895, paso895=(${cadencia.toString()})();\n  `+entrada);
   pon(compila,`
     const selectiva895=${selectiva.toString()};
     const pide895=${pideAdornos.toString()};
     const normal895 = l => r.compileAsync({traverse:f=>l.forEach(f), traverseVisible(){}},cam,e).catch(()=>{});
     const compila = l => seEnsena && crono895.preparaAgua && lago && !r.getRenderTarget()
       ? selectiva895(crono895,r,e,cam,lago,tiempo,l,normal895) : normal895(l);
     crono895.prepara=()=>{
       if(nav||crono895.temprano)throw Error('Ya había fiesta');
       crono895.temprano=navidad(veg.userData.pinos);
       return pide895(crono895.temprano,r,e,cam,lago,T);
     };
     crono895.estado=()=>({viaje:tP,sitio:cual,reloj,cada:paso895.cada,ligero:LIGERO,
       fiesta:!!nav?.visible,usa:!!nav && nav===crono895.temprano,cohetes:nav?.fuerza.value||0,
       visita:vis.cual,nieve:nev.visible,agua:tiempo.hoy.lluvia,frenteHoy:tiempo.hoy.frente,tele:!!U.uTele.value});
   `);
   pon('nav = navidad(veg.userData.pinos);','nav = window.dia895.temprano ?? navidad(veg.userData.pinos);');
   const uno='function unCuadro(t) {';
   pon(uno,uno+`
      if (window.__paso895()) alumbra();
      if (crono895.vivo && t>=crono895.siguiente) {
        if(crono895.entra(t,tiempo)) alumbra();
      }
   `);
   const pinta='function pinta(ahora) {';
   pon(pinta,pinta+`
      if (crono895.pulso && !paso895.pinta(ahora,antes,crono895.activado && !LIGERO && !ventanita && !reposo.matches && !otroNivel && !FOTO && seEnsena)){
        crono895.omitidos++;pide();return;
      }
   `);
   const primera='pinta(performance.now());';
   pon(primera,'window.__paso895();'+primera);
   const cuerpo=s.includes('reflejaAntes(); r.render(e, cam);')?'reflejaAntes(); r.render(e, cam);':'r.render(e, cam);';
   const zona=s.slice(s.indexOf(pinta),s.indexOf('fino?.mira(al * r.getPixelRatio());'));
   assert.equal(zona.split(cuerpo).length,2,'Ha cambiado el alcance de la medida');
   pon(zona,zona.replace(cuerpo,'window.__abre895(lago);try{'+cuerpo+'}finally{window.__cierra895();}'));
   veces++;
   return {contents:s,loader:'js',resolveDir:dirname(path)};
  });
 }};
 return {marca,verifica:n=>assert.equal(veces,n)};
}
