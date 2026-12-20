// 210 · Una vista corta al otro lado de la cumbre. La luz comparte el
// reloj del valle. Un único dibujo por tarjeta, sin lecturas de geometría.
export function mirador(postal) {
  const prefijo=postal?'pm':'cs';
  const cielo=postal?.cielo ?? 'var(--cs-cielo)';
  const bruma=postal?.bruma ?? 'var(--cs-bruma)';
  const pinos = (x,y,t) => `<path transform="translate(${x} ${y}) scale(${t})" d="M0 0l-7 15 4-1-7 10 5-1-8 12 11-2v6h4v-6l11 2-7-12 5 1-8-10 4 1Z"/>`;
  return `<svg viewBox="${postal?.vista ?? '0 0 256 146'}" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
    <defs>
      <linearGradient id="${prefijo}-luz" x2="0" y2="1">
        <stop stop-color="${cielo}"/><stop offset=".63" stop-color="${bruma}"/>
      </linearGradient>
      <linearGradient id="${prefijo}-pelo" x2=".4" y2="1">
        <stop stop-color="#fff8df"/><stop offset="1" stop-color="#ffdbab"/>
      </linearGradient>
    </defs>
    ${postal?'<path fill="#163f49" d="M0 0h256v146H0Z"/>':''}
    <path fill="${cielo}" d="M0 1v-260h256V1Z"/>
    <path fill="url(#${prefijo}-luz)" d="M0 0h256v122L100 136 0 117Z"/>
    ${postal?.estrellas ?? `<g class="cs-carta" fill="#fff0b9">
      <path opacity=".7" fill="none" stroke="#dcd8ff" stroke-dasharray="2 3" d="m65 23 26 9 11-17 23 6m34 7 25 3 26-19 18 13 14-6"/>
      <path d="M91 28l1 3 3 1-3 1-1 3-1-3-3-1 3-1ZM124 15l2 5 4 1-4 1-2 5-1-5-5-1 5-1ZM227 20l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
      <path stroke="#fff5c9" stroke-width="2.4" stroke-linecap="round" d="M65 23h.2M102 15h.2M176 11h.2M242 19h.2M210 12h.2M197 37h.2M155 33h.2M232 8h.2M86 5h.2"/>
    </g>`}
    <g transform="${postal?'translate(131 22) scale(.82)':'translate(131 49)'}" fill="#ffe297">
      <circle r="42" opacity=".1"/><circle r="32" opacity=".21"/>
      <circle r="22" fill="#ffe39d"/><circle r="19" fill="#fff0bb"/>
      ${postal && !postal.noche?'':`<circle ${postal?'':'class="cs-sombra"'} cx="7" cy="-6" r="18" fill="${cielo}"/>`}
    </g>
    <path ${postal?'':'class="cs-nubes"'} opacity="${postal?.noche?'.24':'.72'}" fill="#fff6d3" d="M47 48h63q0-5-13-5-9-15-24-3-8-3-12 3-13 1-14 5M171 31h71q-3-4-17-5-3-6-11-4-11-12-22 0-9-2-11 5-9 0-10 4"/>
    <path ${postal?(postal.noche?'display="none"':'transform="translate(105 -12) scale(.92)"'):'class="cs-aves"'} stroke="#265160" stroke-width="1.8" stroke-linecap="round" fill="none" d="M92 20q5 0 7 4 2-5 8-6m-2 11q4 0 6 3 1-3 5-4"/>
    <path fill="#fff7cf" d="m164 13 1 4 4 1-4 1-1 4-1-4-4-1 4-1ZM218 32l1 4 4 1-4 1-1 5-1-5-4-1 4-1ZM72 16l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z"/>
    <path fill="#729c9a" d="m0 91 58-36 36 29 20-10 23-16 16 11 32-21 18 15 38-28 15 6v77H0Z"/>
    <path fill="#527582" d="m18 117 61-47 12-4 14-19 24 26 12 1 23 22 61-34 17-13 14 8v63Z"/>
    <path fill="#ffd8a4" d="m43 99 36-29 12-4 14-19-9 27-19 9-7 8-5-1Z"/>
    <path fill="#fff4dc" d="m79 70 12-4 14-19 23 26-11-4-5-7-2 6-6-10-8 16-2-6-11 6Z"/>
    <path fill="#387575" d="M0 100q60-20 103-3L143 82l48 8 65-34v73H0Z"/>
    <g fill="#1d5058">${Array.from({length:21},(_,i)=>pinos(52+i*11,82+(i*17)%21-(i>14?(i-14)*6:0),.6+(i%3)*.14)).join('')}</g>
    <path fill="#74ad98" d="M8 94q72-6 94 11t93-6l61-17v46H35Z"/>
    <path fill="#438676" d="M0 135q53-6 102-16t84-11l70-14v35q-39-7-101 4T0 135"/>
    <path fill="#f5cf92" d="M68 138q4-14 66-17t42-17q37 12-28 21t-34 14Z"/>
    <g fill="#163f49">${pinos(242,43,1.62)}${pinos(255,65,1.35)}${pinos(129,81,.85)}${pinos(117,92,.59)}</g>
    <path fill="#215b51" d="M256 105q-20-3-71 10t-20 18l30-2q37-6 61 3Z"/>
    ${postal?.refugio ?? ''}
    <ellipse cx="182" cy="114" rx="35" ry="5" fill="#173c43" opacity=".62"/>
    <g transform="translate(180 76)">
      <path d="M-19-26l-4 64" stroke="#633f2c" stroke-width="3.5"/>
      <path d="M-18-27l-5 65" stroke="#ffdb89" stroke-width="1.5"/>
      <g class="cs-bandera">
        <path fill="#fa7037" d="M-18-26c-14-1-19-12-40-6l7 9-9 7c21-5 24 7 41 6Z"/>
        <path fill="#ffd083" d="M-18-26c-14-1-19-12-40-6l2 3c16-7 22 5 38 5Z"/>
        <path fill="#fff0c4" d="m-35-25 2 4 4 2-5 1-2 4-1-5-4-1 4-2Z"/>
      </g>
      <circle cx="-18" cy="-28" r="3" fill="#ffc152"/>
      <rect fill="#8a4826" x="7" y="-2" width="23" height="33" rx="8"/>
      <path fill="#d68c42" d="M18 11h12v14h-12Z"/>
      <circle fill="#ffce76" cx="25" cy="17" r="2"/>
      <path fill="url(#${prefijo}-pelo)" d="M-12 4q-14 25-2 29 4 4 15 2 26 0 12-32Z"/>
      <ellipse fill="#f3af74" cx="-10" cy="34" rx="9" ry="6"/><ellipse fill="#f3af74" cx="11" cy="34" rx="9" ry="6"/>
      <path fill="#fff3cd" d="M-19 34a9 6 0 0 1 18 0q-9 4-18 0m21 0a9 6 0 0 1 18 0q-9 4-18 0"/>
      <path d="M-11 8q-1 6-8 7m32-6q5 10-2 12" fill="none" stroke="#f9ce95" stroke-width="11" stroke-linecap="round"/>
      <circle fill="#ffedc7" cx="-20" cy="15" r="5"/><circle fill="#ffedc7" cx="11" cy="21" r="5"/>
      <path d="M-12 4q10 9 27-1l14 8-7 3-5-4 3 7-5 2-5-7q-11 6-24-2Z" fill="#ec562b"/>
      <path d="M-12 9q12 6 24-1" stroke="#ffab40" stroke-width="3" fill="none"/>
      <g class="cs-cara">
        <g fill="#ffce92" stroke="#884829" stroke-width="1.4"><circle cx="-20" cy="-25" r="9"/><circle cx="19" cy="-25" r="9"/></g>
        <g fill="#a96443"><circle cx="-20" cy="-25" r="5"/><circle cx="19" cy="-25" r="5"/></g>
        <path fill="url(#${prefijo}-pelo)" stroke="#e7a970" stroke-width="1.4" d="M-27-10c-1-31 51-33 52-1 2 26-53 26-52 1Z"/>
        <path d="M-23-21q20-29 44-4l1 7q-27-7-46 1Z" fill="#337368"/>
        <path d="M-31-18q22-9 49-1-32 3-46 5Z" fill="#215458"/>
        ${postal?.insignia || '<path d="M-16-23l6-6 6 5-4-1-2 2-3-2Z" fill="#ffdf83"/>'}
        <g fill="#412720"><circle cx="-13" cy="-10" r="2.9"/><circle cx="8" cy="-10" r="2.9"/></g>
        <g fill="#fff"><circle cx="-13.8" cy="-11" r=".9"/><circle cx="7.2" cy="-11" r=".9"/></g>
        <ellipse cx="-2.5" cy="-3" rx="10" ry="7" fill="#fff9e1"/>
        <path fill="#46251d" d="M-7-6q4-4 9 0Q-2.5 1-7-6Z"/>
        <path d="M-7-2q2 3 4.5 0 2 3 4.5 0" fill="none" stroke="#4b281e" stroke-width="1.45" stroke-linecap="round"/>
        <path d="M-20-5h4m26 0h4" fill="none" stroke="#f5946b" stroke-width="3" stroke-linecap="round"/>
      </g>
    </g>
    <path fill="#ffe082" d="m131 111 2-5 2 5 5 1-5 2-2 4-2-4-5-2ZM214 117l2-6 2 6 5 2-5 1-2 5-2-5-6-1Zm18-10 1-3 1 3 3 1-3 1-1 3-1-3-3-1Z"/>
    <path fill="#ffc7a4" d="m147 117 3-4 2 4-2 2ZM226 121l3-5 2 4-2 3ZM94 115l3-5 2 4-2 2Z"/>
    ${postal?.prado ?? ''}
  </svg>`;
}

// 405 · El mapa de bolsillo solo se despliega con una o dos compras.
// El itinerario ilustrado es decorativo, sin escala ni cifras personales.
export function mapaDeBolsillo() {
  return `<svg viewBox="0 0 134 106" aria-hidden="true" focusable="false">
    <ellipse cx="65" cy="93" rx="54" ry="7" fill="#021b26" opacity=".28"/>
    <path fill="#bb7544" d="M7 29 44 16 79 27 118 14 125 82 82 95 45 84 5 97Z"/>
    <path fill="#ffe4a6" d="M7 26 44 13 79 24 118 11 125 79 82 92 45 81 5 94Z"/>
    <path fill="#fff3cd" d="M7 26 44 13 45 81 5 94ZM79 24 118 11 125 79 82 92Z"/>
    <path fill="#82b795" d="M11 30 44 18 79 29 114 17 120 75 82 87 45 76 10 87Z"/>
    <path fill="#71a372" d="M44 18 79 29 82 87 45 76Z"/>
    <path fill="#568774" d="M11 64Q45 34 59 53T118 51L120 75 82 87 45 76 10 87Z"/>
    <path fill="#9ce3ea" d="M11 38Q36 40 40 49T63 63Q88 64 85 86L78 86Q84 68 59 67T34 53Q31 46 11 47Z"/>
    <path stroke="#fffae1" stroke-width="1.6" fill="none" d="M12 41Q33 41 38 51T58 64Q87 66 82 86"/>
    <path fill="#297365" d="M52 40 69 6 79 22 87 13 103 43 79 50Z"/>
    <path fill="#194c50" d="M69 6 75 39 80 46 90 43Z"/>
    <path fill="#fff7da" d="M60 24 69 6 80 24 73 21 71 25 67 20ZM80 24 87 13 95 28 87 23 85 27Z"/>
    <path stroke="#fff6ce" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round" fill="none" d="M27 74C54 69 39 42 60 45S75 73 101 52"/>
    <g fill="#165443">
      <path d="m18 59 9-22 9 22-5-2 6 10-20-1 6-10Zm9-21 6-14 6 14-4-1 6 9-16-1 5-9Z"/>
      <path d="m61 65 7-17 7 17-4-2 6 11-18-2 6-10ZM13 35l5-11 5 11-3-1 4 7-12 1 4-8Z"/>
    </g>
    <g stroke="#774225" stroke-width="2.8" stroke-linecap="round"><path d="M102 52 99 19"/><path fill="#ff7d36" d="M99 20Q106 14 113 16T129 13L124 22 131 26Q123 31 115 29T100 33Z"/></g>
    <path fill="#fff5be" d="M105 24Q110 19 121 22L118 25 112 23Z"/>
    <g fill="#ff8e39" stroke="#fff6ce" stroke-width="2.2"><circle cx="27" cy="74" r="4"/><circle cx="102" cy="52" r="4"/></g>
    <g transform="translate(108 83)">
      <circle cy="3" r="20" fill="#ae5429"/><circle r="20" fill="#ffbb53"/>
      <circle r="16.5" fill="#153c46" stroke="#ffecb2" stroke-width="2"/>
      <path stroke="#ffe8a5" fill="none" d="M-14 0H14M0-14V14"/>
      <g class="com-aguja"><path fill="#ff8445" d="m-5-2 13-12-3 16-6 1Z"/><path fill="#fff2c9" d="M-5-2 5 2-8 14Z"/><circle r="2.8" fill="#ffcd6b"/></g>
    </g>
    <path fill="#ffcc6b" d="m11 5 2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM92 0l1.5 4.5L98 6l-4.5 1.5L92 12l-1.5-4.5L86 6l4.5-1.5Z"/>
  </svg>`;
}
