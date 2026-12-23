// 193 · El portal para una pantalla alta. La parte superior queda tranquila para el reloj.

const serie=(n,dibujo)=>Array.from({length:n},(_,i)=>dibujo(i)).join('');
const estrellas=(cantidad,alto)=>serie(cantidad,i=>{
  const x=(47+i*137)%360,y=(i*i*23+i*41+13)%alto;
  return i%9===0?`M${x} ${y}l1-4 1 4 3 1-3 1-1 4-1-4-3-1Z`:`M${x} ${y}h1v1h-1Z`;
});
const pino=(x,y,k,tinta,brillo)=>`<g transform="translate(${x} ${y}) scale(${k})">
  <path fill="${tinta}" d="M-3 13V-13L-39-4-19-37-29-30-14-59-23-53-9-82-15-78 0-124 16-78 10-83 25-55 16-60 32-31 20-37 43-3 4-13V13Z"/>
  <path fill="${brillo}" opacity=".55" d="M0-124 16-78 5-91ZM9-81 25-55 11-65ZM14-57 32-31 16-42ZM20-34 43-3 24-16Z"/>
</g>`;
const destellos=serie(28,i=>`M${i*167%360} ${520+i*i*7%121}l1.4-2 1.4 2-1.4 2Z`);
const estrellaFugaz=`<path fill="#ffe5a4" d="M221 226 313 174 224 228 223 232 220 229 216 230 218 226 216 222Z"/>`;

export function portalAlto(svg) {
  const fondo='#090d2b', orilla='#0f182e', y=267, alto=216, ancho=384;
  const lamina=svg.replace('<svg ',`<svg x="${(360-ancho)/2}" y="${y}" width="${ancho}" height="${alto}" `);
  return `<svg viewBox="0 0 360 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="cl-boreal" x2="0" y2="1">
      <stop stop-color="#060e2a"/><stop offset=".29" stop-color="${fondo}"/>
      <stop offset=".55" stop-color="${fondo}"/><stop offset=".65" stop-color="${orilla}"/>
      <stop offset="1" stop-color="#040e21"/>
    </linearGradient>
    <linearGradient id="cl-velo" x2="0" y2="1">
      <stop stop-color="${fondo}"/><stop offset="1" stop-color="${fondo}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect fill="url(#cl-boreal)" width="360" height="720"/>
  <path fill="#38ecc1" opacity=".12" d="M0 165Q102 239 360 134V187Q93 246 0 175ZM0 195Q174 260 360 175Q247 254 0 195Z"/>
  ${lamina}
  <rect y="${y-1}" width="360" height="17" fill="url(#cl-velo)"/>
  <path fill="#fff5cd" opacity=".84" d="${estrellas(120,y+14)}"/>
  ${estrellaFugaz}
  <path fill="#133347" d="M0 469Q112 530 225 516Q287 507 360 470V620H0Z"/>
  ${pino(9,550,1.24,'#0d293f','#26626f')}${pino(326,566,.8,'#0d293f','#34707c')}
  <path fill="#0b2036" d="M0 505Q185 578 360 486V648H0Z"/>
  <ellipse cx="180" cy="564" rx="93" ry="19" fill="#315165"/>
  <ellipse cx="180" cy="562" rx="74" ry="13" fill="#bf8c62"/>
  <circle cx="180" cy="530" r="96" fill="url(#paseo-luz)" opacity=".7"/>
  <g transform="translate(180 561) scale(1.9) translate(-394 -437)">
    <path fill="#271e33" d="M384 437V412H382L394 402 406 412H404V437Z"/><path fill="#ffe79c" d="M387 415H392V432H387ZM395 415H401V432H395Z"/>
  </g>
  <path fill="#061729" d="M0 540Q103 560 150 591Q251 575 360 527V720H0Z"/>
  ${pino(359,610,1.62,'#061729','#164356')}${pino(46,605,.83,'#061729','#1d4955')}
  <path fill="#ffda8a" d="${destellos}"/>`;
}
