// Ayudas pequeñas para dibujar en SVG: series, destellos y degradados.
export const serie = (n,dibuja)=>Array.from({length:n},(_,i)=>dibuja(i)).join('');
const f = n=>+n.toFixed(1);
export const brillo = (x,y,r)=>`M${f(x)} ${f(y-r)}q1 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}Z`;
export function degradado(id,tonos,direccion='x2="0" y2="1"'){
  return `<linearGradient id="${id}" ${direccion}>${tonos.map((c,i)=>`<stop offset="${f(i/(tonos.length-1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
