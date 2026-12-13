// 216 · El tren que cruza el viaducto, visto desde el andén. La rueda motriz
// es el reloj de red. Los colores del cielo vienen del reloj del valle.
export const sierra=`<svg viewBox="0 0 360 170" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="re-cielo" x2="0" y2="1">
      <stop stop-color="var(--re-alto)"/><stop offset=".69" stop-color="var(--re-bajo)"/>
    </linearGradient>
    <linearGradient id="re-lado"><stop stop-color="#092334"/><stop offset=".37" stop-color="#103247" stop-opacity=".97"/><stop offset=".7" stop-color="#103247" stop-opacity="0"/></linearGradient>
  </defs>
  <path fill="url(#re-cielo)" d="M0 0H360V170H0Z"/>
  <path class="re-estrellas" fill="#fff2c2" d="M164 16h2v2h-2Zm28 13h2v2h-2Zm59-17h2v2h-2Zm-19 10 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm97-4 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm12 30h2v2h-2Z"/>
  <g fill="#fff4c5" transform="translate(274 39)"><circle r="58" opacity=".12"/><circle r="42" opacity=".22"/><circle r="26"/></g>
  <path fill="#fff2d9" opacity=".62" d="M137 49q3-9 19-8 12-23 31-8 12-6 18 6 17-1 21 10ZM258 70q3-10 24-9 8-17 24-9 18-24 39-3 10-1 15 4v17Z"/>
  <path fill="#73859c" d="M95 109 168 55 199 84 250 42 307 90 348 52 360 61V170H95Z"/>
  <path fill="#405773" d="M250 42 278 65 302 84 326 99 217 100Z"/>
  <path fill="#f6d7b3" d="M211 74 250 42l29 24-18-6 6 10-18-13-9 9 3-10ZM323 76 348 52 360 61v7l-12-7-5 9 1-7Z"/>
  <path fill="#365668" d="M0 114q107-54 204-9l56-21 53 8 47-12v90H0Z"/>
  <path fill="#1a4050" d="M0 98 116 134 175 122 199 100 211 111 235 93 268 120 360 95v75H0Z"/>
  <path fill="#123442" d="${Array.from({length:23},(_,i)=>`M${34+i*14} ${98+(i*31)%33}l-8 18h4l-9 13h6l-10 21h34l-10-21h5l-9-13h5Z`).join('')}"/>
  <path fill="url(#re-lado)" d="M0 0H360V170H0Z"/>
  <path fill="#092331" d="M0 161h360v9H0Z"/>
</svg>`;

const rueda=x=>`<g transform="translate(${x} 134)">
  <circle r="16" fill="#102536" stroke="#617b83" stroke-width="2"/>
  <circle r="12" fill="#ac4628" stroke="#ec9343" stroke-width="1.8"/>
  <path stroke="#6a3029" stroke-width="2.4" d="M0-11v22M-11 0h22M-8-8 8 8M-8 8 8-8"/>
  <circle r="4.4" fill="#ffc774"/><circle r="2.3" fill="#77432e"/>
</g>`;

const maquinista=`<g transform="translate(139 70)">
  <g class="re-conductor">
    <path fill="#11788b" d="M-23 38q2-26 9-31h27q10 5 9 31Z"/>
    <path fill="#ff7043" d="M10 13q30 3 36-6l-3 8 8 3q-16 10-32 2l9 8-10 1Z"/>
    <path fill="#c44431" d="M-18 11Q0 23 21 9v10Q0 33-18 17Z"/>
    <path fill="#ff8a4c" d="M-18 10Q0 19 20 9Q9 22-19 14Z"/>
    <g class="re-cabeza">
      <g fill="#ffe4ba" stroke="#a05a39" stroke-width="1.3"><circle cx="-22" cy="-18" r="9.5"/><circle cx="23" cy="-18" r="9.5"/></g>
      <g fill="#dd8c65"><circle cx="-22" cy="-18" r="5"/><circle cx="23" cy="-18" r="5"/></g>
      <path fill="url(#re-pelo)" stroke="#c27a4c" stroke-width="1.3" d="M-27-2C-27-34 24-35 26-5 28 23-29 21-27-2Z"/>
      <path d="M-24-16Q-36-20-28-28-9-41 20-30Q28-25 21-15Z" fill="#174f70" stroke="#102a40" stroke-width="1.6"/>
      <path d="M-29-26q20-16 48-5l6 5q-26-10-54 0" fill="#3c94a9"/>
      <path d="M-24-18q20-6 46-1v5q-20-5-46 0Z" fill="#ffc266"/>
      <path d="M-24-14q20-5 43 0-47 9-50 3Z" fill="#162c41"/>
      <path fill="#ffcf76" d="M-11-24h17l-2 4h-13Z"/><circle cx="-2" cy="-23" r="4.8" fill="#ffe29e"/>
      <path fill="#986236" d="M-2-26l2 3-2 3-2-3Z"/>
      <ellipse cx="-4" cy="6" rx="11" ry="8.3" fill="#fff9df"/>
      <g class="re-ojos">
        <g fill="#38252a"><circle cx="-15" cy="-2" r="3.3"/><circle cx="7" cy="-2" r="3.3"/></g>
        <g fill="#fff"><circle cx="-15.9" cy="-3" r="1.1"/><circle cx="6.1" cy="-3" r="1.1"/></g>
      </g>
      <path fill="#412929" d="M-9 2q5-3 10 0-1 4-5 4t-5-4"/>
      <path fill="none" stroke="#582e25" stroke-width="1.55" stroke-linecap="round" d="M-4 5v2m-5 0q2 3 5 0 3 3 5 0"/>
      <path d="M-22 3h5m28 0h5" stroke="#f5946f" stroke-width="3.4" stroke-linecap="round"/>
    </g>
  </g>
</g>`;

export const locomotora=`<svg viewBox="0 0 190 160" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="re-pelo" x2="0" y2="1"><stop stop-color="#fffbe9"/><stop offset=".74" stop-color="#ffebcb"/><stop offset="1" stop-color="#e9a777"/></linearGradient>
    <linearGradient id="re-chapa" x2="0" y2="1"><stop stop-color="#64cabb"/><stop offset=".26" stop-color="#209188"/><stop offset=".7" stop-color="#145659"/><stop offset="1" stop-color="#102e41"/></linearGradient>
    <linearGradient id="re-oro" x2="0" y2="1"><stop stop-color="#fff09a"/><stop offset=".57" stop-color="#f8ad45"/><stop offset="1" stop-color="#ba5935"/></linearGradient>
  </defs>
  <path fill="#392e35" d="M0 150h190v10H0Z"/>
  <path fill="#c7a07a" d="M0 150h190v2H0Z"/>
  <path fill="#172435" d="M0 155h190v5H0Z"/>
  <g fill="#fff9df" class="re-vapor">
    <path opacity=".63" d="M55 44q-2-13-12-14-17 1-15-10 1-6 12-6 3-10 16-6 9-5 16 3 15-4 20 6 2 10-14 9-8 9-19 5-6 4-4 13Z"/>
    <path opacity=".7" d="M34 14q3-7 11-4 8-9 17-2 8-2 14 3-12-3-17 1-8-5-13 0Z"/>
  </g>
  <path fill="#112835" d="M31 105h146v25H31Z"/>
  <path fill="#cc5331" d="M28 116h13v14l-15 19H6Z"/>
  <path stroke="#ffbf63" stroke-width="3" d="m30 123-17 26m23-24-13 24"/>
  <path fill="#412930" d="M98 38h78v80H98Z"/>
  <path fill="#f39b4a" d="M101 39h72v61h-72Z"/>
  <path fill="#153646" d="M106 100V55q0-12 12-12h40q10 0 10 12v45Z"/>
  <path fill="#ed7442" d="M91 38q40-17 90-3l5 8-96 2Z"/>
  <path fill="#ffc86b" d="M90 40q51-12 95-2l1 4q-44-8-96 2Z"/>
  <path fill="#713432" d="M91 44q56-8 94-2v5H91Z"/>
  ${maquinista}
  <path fill="url(#re-chapa)" d="M98 90h78v27H98Z"/>
  <path fill="#ebac59" d="M100 90h78v4h-78Zm14 8h47v2h-47Zm0 13h47v2h-47Z"/>
  <g fill="url(#re-pelo)"><ellipse cx="121" cy="93" rx="7.6" ry="6"/><ellipse cx="154" cy="93" rx="7.6" ry="6"/></g>
  <path fill="#2c303e" d="M43 39h23l-4 16v27H47V55Z"/>
  <path fill="url(#re-oro)" d="M41 38h27v5H41ZM46 51h17v5H46ZM45 65h19v5H45Z"/>
  <path fill="#162c39" d="M74 76V59Q87 40 98 59v17Z"/>
  <g transform="translate(54 8)">
    <g class="em-mece">
      <path fill="url(#re-oro)" d="M23 62q4-3 4-9 0-7 5-7t5 7q0 6 4 9Z"/>
      <circle cx="32" cy="64" r="2" fill="#ffb749"/>
    </g>
  </g>
  <path fill="url(#re-chapa)" stroke="#163543" stroke-width="2" d="M42 70h64v45H42Q15 92 42 70Z"/>
  <path fill="#ffc571" d="M49 71h5v40h-5Zm38 0h5v40h-5ZM40 76h65v2H40Z"/>
  <ellipse cx="39" cy="92" rx="14" ry="22" fill="#193547" stroke="#ffc972" stroke-width="3"/>
  <ellipse cx="37" cy="92" rx="10" ry="16" fill="#326364"/>
  <ellipse cx="35" cy="92" rx="7.6" ry="11" fill="#ffb448"/>
  <ellipse cx="34" cy="91" rx="5" ry="8" fill="#fff6ac"/>
  <path class="re-haz" fill="#fff19c" opacity=".33" d="M31 86 0 75v34l31-12Z"/>
  <path fill="#c34932" d="M23 113h162v10H23Z"/>
  <path fill="#ffab63" d="M23 113h162v3H23Z"/>
  ${rueda(43)}${rueda(133)}${rueda(166)}
  <circle cx="85" cy="121" r="30" fill="#122c3c" stroke="#dd7a39" stroke-width="2"/>
  <path stroke="#efc181" stroke-width="4.5" stroke-linecap="round" d="M133 134h33"/>
</svg>`;

// Guarda las muescas en su segundo. En el espacio de un vagón se puede
// apilar más de un bloque. Los vecinos se comparan con el primero del grupo
// para no arrastrar una ráfaga de punta a punta de la escala.
function vagones(pts) {
  const grupos = [];
  for (const punto of pts.map((p,i)=>({...p,i})).sort((a,b) => a.x-b.x)) {
    const x = 18 + 324*punto.x;
    if (!grupos.length || x-grupos.at(-1).x >= 30) grupos.push({x,carga:[]});
    grupos.at(-1).carga.push(punto);
  }
  return grupos.map(({x,carga}) => {
    const luz = carga.some(p => p.ultimo);
    const varios = carga.length>1;
    const cubos = carga.map((p,i) => {
      const alto = varios ? 3*i/(carga.length-1) : 0;
      return `<use href="#red-cubo" data-i="${p.i}"${p.ultimo?' class="rh-ultimo"':''} x="-8" y="${20-alto}" width="16" height="18"/>`;
    }).join('');
    return `<g class="re-grupo" transform="translate(${x} 0)">
      ${luz?'<circle class="rh-vivo" cx="0" cy="29" r="13"/><path fill="#fff3aa" d="M-14 15l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>':''}
      <path fill="#09202b" stroke="#ffd387" stroke-width="1.2" d="M-10 41a3 3 0 1 0 6 0 3 3 0 1 0-6 0m14 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/>
      <path fill="${luz?'#e7622a':'#328b91'}" stroke="#122634" d="M-12 33h24l-2 7h-20Z"/>
      ${cubos}
      <path class="re-borde" d="M-13 34l2 7h22l2-7"/>
      <path fill="${luz?'#ffcf61':'#8de0d1'}" d="M-12 34H12V37H-12Z"/>
      ${varios?`<rect x="-10" y="2.5" width="20" height="15" rx="6" fill="#fff1c9"/><text x="0" y="14" text-anchor="middle">${carga.length}</text>`:''}
    </g>`;
  }).join('');
}

export function viaducto(pts, latido) {
  const arcos = Array.from({length:9},(_,i)=>`<path transform="translate(${i*42-9} 0)" d="M0 46H42V71H38V69Q37 52 21 52T4 69V71H0Z"/>`).join('');
  const marcas = pts.map(p=>`M${18+324*p.x} 46v6`).join('');
  return `<defs>
    <linearGradient id="re-rio" x2="0" y2="1"><stop stop-color="#348195"/><stop offset="1" stop-color="#0b3448"/></linearGradient>
  </defs>
  <g class="re-puente">
    <path fill="#163349" d="M0 0H360V84H0Z"/>
    <path fill="#375b73" d="M0 33 51 11 69 27 78 24 123 42 166 6 198 32 216 19 269 39 310 9 360 37V68H0Z"/>
    <path fill="#8cb2c0" d="m40 16 11-5 8 7-8-3-4 2Zm114 0 12-10 14 11-10-3-5 3-1-5Zm144 2 12-9 14 8-11-2-6 3 1-4Z"/>
    <path fill="#214c5e" d="M0 19 19 27 23 25 71 43 100 23 142 45 181 27 209 47 228 38 246 26 298 44 329 20 360 26V72H0Z"/>
    <path fill="#fff2c1" d="M8 8h2v2H8Zm69 7h2v2h-2Zm23-9h1v1h-1Zm41 1h2v2h-2Zm65 4h1v1h-1Zm50-3h2v2h-2Zm14 9h1v1h-1Zm57-7h2v2h-2Z"/>
    <path fill="#113a43" d="M0 37 7 16 14 40 19 30 25 55 66 43 75 50 84 23 91 46 98 36 101 53 166 41 200 52 252 36 276 50 285 29 293 52 302 34 308 45 342 41 349 31 353 40 358 20 361 37V70H0Z"/>
    <path fill="url(#re-rio)" d="M0 58H360V84H0Z"/>
    <path fill="#89cebf" opacity=".58" d="M6 74h30l-21 1Zm53-15h11v1H59Zm44 5h9v1h-9Zm24 11h46l-19 1Zm65-10h12v1h-12Zm69 7h22v1h-22Zm52-12h11v1h-11Z"/>
    <g fill="#2d3345" stroke="#be8563" stroke-width="1.2">${arcos}</g>
    <path stroke="#e0995c" stroke-width="4" d="M0 46H360"/>
    <path stroke="#ffde96" d="M0 44H360"/>
    <path stroke="#fffabd" stroke-width="2.7" d="${marcas}"/>
    <path class="rh-latido" transform="translate(18 70)" d="${latido}" stroke="#ffc274" stroke-width="1.6" opacity=".91" fill="none"/>
  </g>
  ${vagones(pts)}`;
}
