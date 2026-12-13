// Una misma duración puede estar anidada en otra o ejecutarse en varios
// hilos. Cada columna cuenta la unión de intervalos dentro de ambas marcas.
export function tiempo(eventos,nombre,inicio,fin) {
  const intervalos=eventos.filter(e=>e.name===nombre).sort((a,b)=>a.ts-b.ts);
  let suma=0,previo=inicio;
  for (const e of intervalos){
    const actual=Math.max(previo,e.ts),hasta=Math.min(e.ts+e.dur,fin);
    if(actual>=hasta)continue;
    suma+=hasta-actual;
    previo=hasta;
  }
  return suma/1000;
}
