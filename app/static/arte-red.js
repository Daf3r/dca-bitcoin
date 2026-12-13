// 216 · El tren que cruza el viaducto, visto desde el andén. La rueda motriz
// es el reloj de red. Los colores del cielo vienen del reloj del valle.

// 227 · En el reloj de la emisión la aguja es el sol. El paisaje se
// carga con la locomotora. La cifra y el arco funcionan sin esta lámina.
export const observatorio = `
<defs>
  <linearGradient id="re-bruma" x2="0" y2="1">
    <stop stop-color="var(--obs-alto,#193866)"/><stop offset=".54" stop-color="var(--obs-bajo,#47788f)"/>
    <stop offset=".9" stop-color="#f6ab76"/><stop offset="1" stop-color="#ffe7ac"/>
  </linearGradient>
  <linearGradient id="re-latones" x2="0" y2="1">
    <stop stop-color="#fff2b4"/><stop offset=".3" stop-color="#ffce76"/>
    <stop offset=".76" stop-color="#cc7745"/><stop offset="1" stop-color="#8b4828"/>
  </linearGradient>
  <clipPath id="re-ventana"><path d="M26 100a74 74 0 0 1 148 0v5H26Z"/></clipPath>
  <path id="re-abetos" d="M0 22 6 4l6 18 5-12 5 12 8-22 8 22 5-10 5 10v5H0Z"/>
  <path id="re-astro" d="M0-6 1-1 5 0 1 1 0 6-1 1-5 0-1-1Z"/>
  <symbol id="re-cal-ajuste" viewBox="0 0 60 62">
    <path fill="#456876" d="M10 51 28 20h6l17 31h-7L31 29 18 51Z"/>
    <path fill="#6ea29d" d="m15 53 27-15 3 4-23 12zm0-12 3-4 26 14-5 2z"/>
    <path fill="#754730" d="M5 51h50v6H5z"/><path fill="#bd8350" d="M9 48h42v5H9z"/>
    <g transform="translate(30 23)">
      <path fill="#965134" d="M-5-20H5l1 5 6 3 5-2 5 9-5 3v6l4 4-6 8-5-2-5 3-1 5h-9l-2-6-5-2-5 2-5-8 4-4v-6l-4-4 5-8 5 2 6-3Z"/>
      <circle r="17" fill="#ffc261"/><circle r="13" fill="#274451"/>
      <path fill="none" stroke="#ffcf6a" stroke-width="3.3" d="M-13 0h26M0-13v26m-9-22L9 9M9-9-9 9"/>
      <circle r="6" fill="#b96033"/><circle r="3.8" fill="#fff2ba"/>
    </g>
  </symbol>
  <symbol id="re-cal-millon" viewBox="0 0 60 62">
    <path fill="#245968" d="m1 54 21-33 9 9 8-7 19 31Z"/>
    <path fill="#5f9396" d="m4 54 24-39 13 39Z"/><path fill="#31505c" d="m28 15 6 22-5-5-2 22h28Z"/>
    <path fill="#ffedcd" d="m17 33 11-18 11 15-7-3-2 7-5-6Z"/>
    <path stroke="#9b5939" stroke-width="3" d="M28 19V2"/>
    <path fill="#ff833d" d="M27 3Q41-1 53 7l-7 3 3 6-22-3Z"/>
    <path fill="#ffe7a7" d="M35 6h4v6h-2V8h-2Z"/>
    <path fill="#df9748" d="M1 51h57v4H1z"/><path fill="#8c5030" d="M7 55h46v3H7z"/>
  </symbol>
  <symbol id="re-cal-halving" viewBox="0 0 60 62">
    <g transform="rotate(18 30 31)">
      <path fill="#ae6432" d="M27 7a25 25 0 0 0 0 50ZM33 7a25 25 0 0 1 0 50Z"/>
      <path fill="#ffbd59" d="M27 4a25 25 0 0 0 0 50Z"/>
      <path fill="#5da3a3" d="M33 4a25 25 0 0 1 0 50Z"/>
      <path d="M23 10a19 19 0 0 0 0 38ZM37 10a19 19 0 0 1 0 38Z" fill="none" stroke="#ffe6a0" stroke-width="2"/>
      <path fill="#fff2b6" d="M11 29 16 19 21 29 16 39ZM39 27l4-7 4 7-4 7Z"/>
    </g>
    <use href="#re-astro" fill="#fff0a6" transform="translate(51 9) scale(1.5)"/>
  </symbol>
</defs>
<g class="re-observatorio" clip-path="url(#re-ventana)">
  <path fill="url(#re-bruma)" d="M22 22h156v90H22Z"/>
  <path fill="#ffedbf" opacity=".5" d="M30 66q8-6 22-3l5-1q9-2 13 2h8l7 3H30Zm96 5q6-4 15-3 5-4 18-1l8 4Z"/>
  <g fill="#ffefbd" class="re-astros">
    <use href="#re-astro" transform="translate(73 44) scale(.75)"/>
    <use href="#re-astro" transform="translate(138 52) scale(.9)"/>
    <path d="M50 55h2v2h-2zm11-7h2v2h-2zm22-15h2v2h-2zm29-2h2v2h-2zm13 8h2v2h-2zm-6 10h2v2h-2zm36 13h2v2h-2z"/>
  </g>
  <path fill="#4d6682" d="m24 90 23-30 11 14 11-12 18 19 21-10 16 13 20-16 12 10 10-6 15 22v15H24Z"/>
  <path fill="#ffdec3" d="M39 71 47 60l11 14-8-4-3 3-2-5Zm94 6 11-9 12 10-11-4-4 3-3-2Z"/>
  <path fill="#225566" d="m20 80 34 8 12-7 27 12 22-8 14 5 22-10 39 14v14H20Z"/>
  <g fill="#103643"><use href="#re-abetos" x="20" y="79"/><use href="#re-abetos" x="136" y="82"/></g>
  <g transform="translate(88 73)">
    <path fill="#0c6c77" d="M-22 32q0-22 22-22t24 22Z"/>
    <g fill="#ffdcaf" stroke="#af683b" stroke-width="1.5">
      <circle cx="-17" cy="-11" r="7.5"/><circle cx="17" cy="-11" r="7.5"/>
      <path d="M-21-1Q-20-18 1-18T22 0Q23 16 1 17T-21-1"/>
    </g>
    <path fill="#ff8048" d="M-18 10q19 9 37 0l1 7q-14 7-39 0zM-13 16l-3 13 10 2-1-14z"/>
    <path fill="#347a84" d="M-19-13Q-12-35 6-28q11 3 12 16Z"/>
    <circle cx="-5" cy="-29" r="4.6" fill="#ffc655"/>
    <rect x="-21" y="-16" width="41" height="6.6" rx="3" fill="#ffc15d"/>
    <ellipse cx="4" cy="6" rx="10" ry="7.5" fill="#fff5d8"/>
    <g fill="#41282a"><circle cx="-6" cy="-2" r="2.3"/><path d="M-1 3q4-2 9 0-3 7-9 0"/></g>
    <path d="M-1 8q4 3 7 0" fill="none" stroke="#522833" stroke-linecap="round" stroke-width="1.4"/>
    <path d="M-16 3h5" stroke="#fa8d67" stroke-width="3.5" stroke-linecap="round"/>
    <g transform="translate(10 -3) rotate(-17)"><g class="re-lente">
      <path fill="#213752" d="M0-4h10v8H0z"/><path fill="url(#re-latones)" d="M6-6h17v12H6Z"/>
      <rect x="20" y="-9" width="27" height="18" rx="2" fill="url(#re-latones)"/>
      <path stroke="#87432b" stroke-width="2" d="M12-6V6m11-14V8M42-9V9"/>
      <ellipse cx="47" rx="4.4" ry="10" fill="#ffe6a5"/>
      <ellipse cx="48" rx="3.2" ry="8.8" fill="#235168"/>
      <ellipse cx="49" cy="-3" rx="1.5" ry="3" fill="#b6edf0"/>
    </g></g>
    <path stroke="#b47846" stroke-width="4" fill="none" d="m27 36 9-38 8 38"/>
    <path stroke="#1c6074" stroke-width="10" stroke-linecap="round" d="m13 26 9-16"/>
    <ellipse cx="22" cy="4" rx="6.5" ry="6" fill="#ffe3ba" stroke="#b2663c"/>
  </g>
  <path fill="#a55435" d="M21 96h160v12H21Z"/>
  <path fill="#ffc077" d="M21 96h160v3H21Z"/>
  <path stroke="#693837" stroke-width="4" stroke-dasharray="4 13" d="M25 104h150"/>
</g>`;


// 228 · La estación de carga. Los largueros y las ruedas se comparten.
// En cada vagón, un rectángulo de lingotes se recorta a la ocupación del nodo.
export const mercancias = `
<svg viewBox="0 0 360 100" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="re-aura" x2="0" y2="1"><stop stop-color="var(--cg-alto)"/><stop offset=".78" stop-color="var(--cg-bajo)"/></linearGradient>
    <linearGradient id="re-cobre" x2="0" y2="1">
      <stop stop-color="#fff1bc"/><stop offset=".22" stop-color="#e9ab60"/><stop offset="1" stop-color="#a45735"/>
    </linearGradient>
    <pattern id="re-lingotes" width="22" height="9" patternUnits="userSpaceOnUse" y="2">
      <rect width="22" height="9" fill="#ad5c28"/>
      <path fill="#e69030" d="M1 1H21V8H1Z"/><path fill="#ffd365" d="M1 1H21l-3 4H3Z"/>
      <path fill="#fff2b2" d="M2 1H17l-1 1H3Z"/>
      <path fill="#e49e26" d="M3 3h15v4H3z"/><path fill="#f9b63d" d="M4 3h9l-3 4H4Z"/>
    </pattern>
    <g id="re-rodaje">
      <circle r="9" fill="#092337" stroke="#0e2c3a" stroke-width="1.5"/>
      <circle r="6.6" fill="#694237" stroke="#edaa65" stroke-width="1.6"/>
      <path d="M-6 0H6M0-6V6" stroke="#c88249" stroke-width="1.5"/>
      <circle r="2.6" fill="#ffe5a5"/>
    </g>
    <g id="re-bastidor">
      <path stroke="#0a2a39" stroke-width="5" d="M0 44H100"/>
      <path fill="#09263b" stroke="#0a2436" stroke-width="2" d="M5 6H95L90 43Q89 48 82 48H18Q11 48 10 43Z"/>
      <path fill="#456e79" d="M8 9H92L88 39H12Z"/>
      <path d="M11 17h78m-77 8h76m-75 8h74" fill="none" stroke="#325262" stroke-width="2"/>
      <use href="#re-rodaje" x="24" y="52"/><use href="#re-rodaje" x="76" y="52"/>
    </g>
    <g id="re-flejes">
      <path fill="#235365" d="M6 6h3l5 32h72l5-32h3l-4 36H10Z"/>
      <path stroke="#10354a" stroke-width="3.8" d="M29 7l2 34M50 7v34M71 7l-2 34"/>
      <path stroke="#619ca0" stroke-width="1.2" d="M28 7l2 34M49 7v34M70 7l-2 34"/>
      <rect fill="#133e50" stroke="#092634" stroke-width="1.6" x="2" y="3" width="96" height="7" rx="3"/>
      <rect fill="url(#re-cobre)" x="4" y="4" width="92" height="4" rx="2"/>
      <path stroke="#73b2b4" stroke-width="2.8" d="M11 40H89"/>
      <rect x="7" y="42" width="86" height="5" fill="#164151" rx="2"/>
      <path fill="none" stroke="#eec080" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 17" d="M15 44h70"/>
    </g>
    <g id="re-pinar">
      <path d="M0 26 8 12H5L11 2l7 10h-3l6 12 8-17 6 10h-2l7 10 7-19 7 12h-3l6 8v12H0Z"/>
    </g>
  </defs>
  <path fill="url(#re-aura)" d="M0 0H360V100H0Z"/>
  <g class="re-sol" transform="translate(199 24)" fill="#fff1b2">
    <circle r="23" opacity=".22"/><circle r="14"/>
  </g>
  <g class="re-luna">
    <path class="re-estrellas" fill="#fff3d3" d="M39 11h2v2h-2ZM177 6l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM221 11h2v2h-2ZM292 15l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM330 8h2v2h-2Z"/>
    <use href="#re-fase" transform="translate(199 18) scale(.67)"/>
  </g>
  <path fill="#fff2ce" opacity=".73" d="M109 23q4-6 14-6 7-7 18-1 8-2 11 4l13 3ZM214 32q12-7 19-7 8-8 17-2l8 1 5 6Z"/>
  <path fill="#5a7686" d="m0 27 24 17 23-16 15 9 33-29 43 27 21-14 40 31 20-12 17 4 27-30 50 25 21-5 26-12v75H0Z"/>
  <path fill="#ffd7a7" d="M76 25 95 8l18 11-13-2-5 6-7-6Zm176 1 11-12 20 10-14-2-5 3-4-4Z"/>
  <path fill="#34596a" d="M0 70 58 38 74 44 95 8l19 27 70 16 41-11 18 3 20-29 12 23 43-4 42-12v77H0Z"/>
  <g fill="#123c4e">
    <use href="#re-pinar" x="-11" y="27"/><use href="#re-pinar" x="43" y="34"/>
    <use href="#re-pinar" x="125" y="38"/><use href="#re-pinar" x="211" y="31"/>
    <use href="#re-pinar" x="321" y="21"/>
  </g>
  <path d="M0 66Q72 45 132 62T248 50Q288 39 360 56V100H0Z" fill="#153749"/>
  <path fill="#144257" d="m12 43 19-17 37 16v26H12zM276 48h75v17h-75z"/>
  <path stroke="#803e32" stroke-width="6" fill="none" d="m6 44 25-19h24l18 18H53L31 25"/>
  <path stroke="#ffc66a" stroke-width="2" fill="none" d="m6 41 25-19h25l18 19"/>
  <path fill="#ffe38f" d="M22 43h6v10h-6Zm9 0h6v10h-6ZM44 45h5v9h-5Z"/>
  <g stroke="#143848" fill="none">
    <path stroke-width="2" d="M0 9q64 22 121 0Q70 35 0 12M120 10q98 41 231-1l11 2"/>
    <path stroke-width="4" d="M120 2v55M109 8h22M350 3v57M338 8h24"/>
  </g>
  <g fill="#ffd46b" stroke="#714230" stroke-width="1.4">
    <circle cx="114" cy="7" r="3"/><circle cx="126" cy="7" r="3"/>
    <circle cx="344" cy="7" r="3"/><circle cx="356" cy="7" r="3"/>
  </g>
  <g transform="translate(302 29)">
    <path fill="#16667b" d="M-17 31q0-21 17-21t19 21Z"/>
    <g fill="#a85839" stroke="#603838" stroke-width="1.6">
      <circle cx="-14" cy="-6" r="6"/><circle cx="14" cy="-6" r="6"/>
      <path d="M-17 2q1-14 18-14 16 0 16 14 0 13-17 13T-17 2Z"/>
    </g>
    <path fill="#fa9944" d="M-15-7q0-13 15-13t14 13z"/>
    <path d="M-2-18v8" stroke="#ffc467" stroke-width="5"/>
    <rect fill="#ffca5b" x="-19" y="-9" width="35" height="5" rx="2.5"/>
    <ellipse cx="-2" cy="7" rx="9" ry="6.5" fill="#ffe4b7"/>
    <g fill="#2f2027"><circle cx="-10" cy="1" r="2"/><circle cx="6" cy="1" r="2"/><path d="M-6 4q4-2 8 0-4 7-8 0Z"/></g>
    <path stroke="#68352e" stroke-linecap="round" stroke-width="1.4" fill="none" d="M-4 9q2 2 4 0"/>
    <path fill="#ed602d" d="M-17 9q15 12 34 0v6q-15 11-34 0Z"/>
    <g class="re-farol">
      <path d="M13 18 21 6" stroke="#277584" stroke-width="10" stroke-linecap="round"/>
      <ellipse fill="#c37942" cx="23" cy="3" rx="6" ry="5.5"/>
      <path stroke="#542f2d" stroke-width="1.5" fill="none" d="M22 0q6-12 11 0"/>
      <path fill="#643325" d="M19 1h16v16H19z"/>
      <path fill="#ffbc55" d="M18 3l7-6h5l6 6zm1 12h16v3H19z"/>
      <rect fill="#fff6ab" x="22" y="4" width="10" height="10" rx="2"/>
      <circle fill="#ffd66d" opacity=".36" cx="27" cy="9" r="11"/>
    </g>
  </g>
  <path fill="#345761" d="M0 54h360v5H0Z"/>
  <path d="M0 66H360" stroke="#43616a" stroke-width="11" stroke-dasharray="4 10"/>
</svg>`;

export const sierra=`<svg viewBox="0 0 360 170" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <g id="re-fase">
      <path fill="#fff5ca" d="M6 -18A19 19 0 1 0 17 9A18 18 0 0 1 6 -18Z"/>
    </g>
    <linearGradient id="re-cielo" x2="0" y2="1">
      <stop stop-color="var(--re-alto)"/><stop offset=".69" stop-color="var(--re-bajo)"/>
    </linearGradient>
    <linearGradient id="re-lado"><stop stop-color="#092334"/><stop offset=".37" stop-color="#103247" stop-opacity=".97"/><stop offset=".7" stop-color="#103247" stop-opacity="0"/></linearGradient>
  </defs>
  <path fill="url(#re-cielo)" d="M0 0H360V170H0Z"/>
  <path class="re-estrellas" fill="#fff2c2" d="M164 16h2v2h-2Zm28 13h2v2h-2Zm108-17h2v2h-2Zm-68 10 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm97-4 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm12 30h2v2h-2Z"/>
  <g class="re-sol" fill="#fff4c5" transform="translate(274 39)"><circle r="58" opacity=".12"/><circle r="42" opacity=".22"/><circle r="26"/></g>
  <g class="re-luna" transform="translate(263 24)">
    <circle r="32" fill="#ffe8aa" opacity=".08"/><use href="#re-fase"/>
  </g>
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
