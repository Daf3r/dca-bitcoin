// Lo que hace falta mirar en un JPG descargado: su tamaño y las etiquetas que lleva dentro.
export function leerJpg(archivo) {
  if(archivo.readUInt16BE(0)!==0xffd8)throw Error('No es un JPG');
  const etiquetas=[];
  let medidas=null;
  for(let i=2;i<archivo.length && archivo[i]===0xff;) {
    const marca=archivo[i+1];
    if(marca===0xda)break; // Empieza la imagen.
    etiquetas.push(marca);
    if(marca>=0xc0 && marca<=0xc2)medidas=[archivo.readUInt16BE(i+7),archivo.readUInt16BE(i+5)];
    i+=2+archivo.readUInt16BE(i+2);
  }
  // APP1 lleva la cámara, el lugar o la fecha; COM, un comentario.
  return {medidas,personal:etiquetas.some(m=>m===0xe1||m===0xed||m===0xfe)};
}
