// AlPintar se ejecuta antes de que el navegador descarte el lienzo. No se guardan
// píxeles fuera de esta página y solo la primera serie se conserva como referencia.
export function instalaVistas(){
 const fotos=new Map();
 window.foto937=(nombre,gl,r,original)=>{
   const ancho=gl.drawingBufferWidth,alto=gl.drawingBufferHeight;
   if(r.getRenderTarget()||!ancho||!alto)throw Error('No hay un lienzo completo');
   const a=new Uint8Array(ancho*alto*4),colores=new Set();
   gl.readPixels(0,0,ancho,alto,gl.RGBA,gl.UNSIGNED_BYTE,a);
   if(original){
     if(fotos.has(nombre))throw Error('Foto repetida');
     fotos.set(nombre,a);
   }
   const b=fotos.get(nombre);
   if(!b||b.length!==a.length)throw Error('Cambió el tamaño de la imagen');
   let distintos=0,maximo=0,primero;
   for(let i=0;i<a.length;i+=4){
     if(colores.size<128)colores.add(a[i]*65536+a[i+1]*256+a[i+2]);
     if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3])continue;
     distintos++;
     for(let j=i;j<i+4;j++)maximo=Math.max(maximo,Math.abs(b[j]-a[j]));
     primero??=[(i/4)%ancho,alto-1-Math.floor(i/4/ancho)];
   }
   const {calls:llamadas,triangles:triangulos}=r.info.render;
   return {nombre,ancho,alto,llamadas,triangulos,colores:colores.size,distintos,maximo,primero};
 };
}
