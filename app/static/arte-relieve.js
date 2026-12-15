// Vistas de Libro DCA. Los planos lejanos comparten horizonte y paleta.
// Cada grabado lleva su propio prefijo para poder coincidir con una portada o la TV.
export const serie = (n,dibuja)=>Array.from({length:n},(_,i)=>dibuja(i)).join('');
export const f = n=>+n.toFixed(1);
export const punto = (x,y,r)=>`M${f(x-r)} ${f(y)}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 -${2*r} 0`;
export const brillo = (x,y,r)=>`M${f(x)} ${f(y-r)}q1 ${r} ${r} ${r}q-${r} 0-${r} ${r}q0-${r}-${r}-${r}q${r} 0 ${r}-${r}Z`;
export function degradado(id,tonos,direccion='x2="0" y2="1"'){
  return `<linearGradient id="${id}" ${direccion}>${tonos.map((c,i)=>`<stop offset="${f(i/(tonos.length-1))}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}
export function paleta(p,momento) {
  const cielos={
    alba:['#6b90bc','#fba079','#ffde8d','#fff3c7'],
    tarde:['#373f71','#c36b86','#ff986d','#ffe29c'],
    dia:['#337eb3','#6fc3cb','#ffda90','#fff2c9'],
    lluvia:['#2b3b64','#635c88','#b1738e','#ffc080'],
    noche:['#101735','#163568','#176484','#a4ded3'],
  };
  return degradado(p+'cielo',cielos[momento])+
    degradado(p+'piel',['#fffce6','#ffebcb','#f1b87e'],'x1=".3" x2=".65" y2="1"')+
    degradado(p+'gorro',['#ffe068','#ff9836','#cf4422'],'x1=".2" x2=".7" y2="1"')+
    degradado(p+'abrigo',['#417c9b','#245078','#192f4a'])+
    `<radialGradient id="${p}halo"><stop stop-color="#fff4ae"/><stop offset=".32" stop-color="#ffce6d" stop-opacity=".65"/><stop offset="1" stop-color="#ffae6f" stop-opacity="0"/></radialGradient>`;
}

// Las agujas de cada ladera se agrupan en un solo trazo, incluso en el bosque de la tele.
export function pinar(x,y,ancho,alto,cantidad,tono,caida=0,fondo=320) {
  const arboles=serie(cantidad,i=>{
    const h=f(alto*(.5+((23*i+7)%19)/34)),w=f(h*.23);
    const u=f(x+ancho*i/cantidad), v=f(y+caida*i/cantidad);
    const perfil=[[.63,.54],[.36,.59],[.86,.24],[.47,.3],[1,0]];
    const mitad=k=>perfil.map(([a,b])=>`${f(u+k*w*a)} ${f(v-h*b)}`);
    return `M${u} ${f(v-h)}L${mitad(1).join(' ')} ${mitad(-1).reverse().join(' ')}Z`;
  });
  return `<path fill="${tono}" d="${arboles}M${x} ${y-1}l${ancho} ${caida}v${fondo}h-${ancho}Z"/>`;
}
export function pino(x,y,k,oscuro=false) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#483442" d="M-3 0 0-108 4 0Z"/>
    <path fill="${oscuro?'#142e47':'#123741'}" d="M0-128 17-83 10-86Q13-75 24-65L15-67Q20-51 31-46L21-48Q28-30 37-25L24-27 38-9 5-13 2-9-33-12-23-26-36-24Q-24-36-21-47L-30-46Q-20-55-14-70L-23-65-9-87-15-83Z"/>
    <path fill="${oscuro?'#246079':'#287061'}" d="M0-128-1-94-7-83-1-85-13-62-6-65-22-42-10-45-23-29-15-31-33-12-23-26-36-24Q-24-36-21-47L-30-46-14-70-23-65-9-87-15-83Z"/>
    <path fill="${oscuro?'#96bcd2':'#96b758'}" d="M0-126-5-98-14-85ZM-9-86-13-75-22-66ZM-14-68-19-56-29-46ZM-21-47-24-36-35-25Z"/>
    ${oscuro?'<path fill="#d4eaff" d="M0-126-1-99 9-89 4-100 16-83 5-88 2-91-3-89-13-83-5-98ZM-10-83-7-78-17-62-9-66-22-62ZM9-77 15-66 10-68 23-64 17-70ZM-20-53-9-52-24-45-16-49-30-43ZM3-47 16-54 29-46 16-49ZM-25-34-14-38-33-24-21-28-24-25-36-23ZM7-33 16-36 34-25 22-30 13-33ZM-23-18-13-19-29-10 0-18-10-17-5-15Z"/>':''}
  </g>`;
}

export function firmamento(p,momento,x,y,r) {
  const noche=momento==='noche';
  const rayos=serie(14,i=>{
    const a=i*Math.PI/14;
    return `M${x} ${y}l${f(510*Math.cos(a))} ${f(-510*Math.sin(a))}L${f(x+510*Math.cos(a+.064))} ${f(y-510*Math.sin(a+.064))}Z`;
  });
  const nube='M-42 1q3-6 13-4 8-13 19-7 15-16 33 3 8-1 13 5l27 4Z';
  return `<rect width="560" height="245" fill="url(#${p}cielo)"/>
    ${noche?'':`<path fill="#ffdb84" opacity=".18" d="${rayos}"/>`}
    <circle cx="${x}" cy="${y}" r="${r*3.6}" fill="url(#${p}halo)" opacity="${noche?.44:.9}"/>
    <circle cx="${x}" cy="${y}" r="${r}" fill="${noche?'#e9ffed':'#fff5bc'}"/>
    <g fill="${noche?'#6aa0be':'#ffd395'}" opacity=".63">
    ${[[5,51,1.35],[244,67,.77],[465,38,1.3],[545,62,.6],[108,34,.42]].map(([u,v,k])=>`<path transform="translate(${u} ${v}) scale(${k})" d="${nube}"/>`).join('')}</g>
    <path fill="#fff2cf" opacity=".66" d="M0 56h91L41 59ZM198 71h116l-61 2Zm239-27h124v3Z"/>
    <path fill="#ffe8ad" opacity="${noche?.85:.56}" d="${serie(noche?53:15,i=>punto((i*103+27)%560,(i*73+11)%95,i%3===0?1.1:.65))}"/>
    <path class="rv-guinos" fill="#ffedaf" d="${brillo(94,23,5)+brillo(264,32,3)+brillo(331,13,5)+brillo(516,65,4)}"/>`;
}

// Caras de roca y nieve de una misma cordillera.
export function pico(x,y,k,frio=false) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="${frio?'#335782':'#866284'}" d="M-184 154-110 92-82 80-53 48-47 52-19 18 0 0 41 39 48 36 80 81 94 86 149 128 186 155Z"/>
    <path fill="${frio?'#19375e':'#454d74'}" d="M0 0 41 39 48 36 80 81 94 86 149 128 186 155 5 155-11 93 6 75-4 66 4 39Z"/>
    <path fill="${frio?'#699fca':'#ca8284'}" d="M-142 124-82 80-58 55-73 84ZM-106 131-35 51-34 72-67 99-83 127ZM-27 89 0 0-2 41-14 64ZM-24 120 4 75-5 100-6 119Z"/>
    <path fill="${frio?'#4679a0':'#75668a'}" d="M13 30 50 70 65 109 44 89 24 49ZM48 40 80 81 94 86 106 108 77 90 66 76 71 86ZM2 49 22 68 42 123 18 88 14 95Z"/>
    <path fill="${frio?'#c6ecff':'#ffe8c0'}" d="M-71 76-53 48-47 52-19 18 0 0 41 39 48 36 76 76 47 52 45 59 24 34 35 58 8 23 14 64-2 33-8 58-12 36-43 81-33 57-60 84-52 66Z"/>
    <path fill="${frio?'#8db4db':'#e0a09d'}" d="M0 0 41 39 48 36 76 76 48 52 45 59 24 34 35 58 9 24 14 62 3 30ZM-40 46-19 22-27 39Z"/>
    <path fill="#fff6cf" d="M-19 18 0 0-7 22-10 18-30 44Z"/>
  </g>`;
}

export function montes(p,momento) {
  const frio=momento==='noche'||momento==='lluvia';
  return firmamento(p,momento,169,98,30)+
    pico(29,74,.88,frio)+pico(228,42,.92,frio)+pico(508,50,.96,frio)+
    `<path fill="${frio?'#305179':'#766487'}" d="M0 69 42 90 71 84 140 124 194 140 237 126 287 125 375 100 399 112 446 116 560 72V230H0Z"/>
    <path fill="${frio?'#294361':'#455774'}" d="M0 92 76 113 110 130 172 153 245 141 302 124 365 127 560 97V232H0Z"/>
    <path fill="${frio?'#274758':'#386475'}" d="M0 120 40 114 121 141 175 161 234 148 319 154 560 108V235H0Z"/>
    <path fill="#ffc888" opacity=".32" d="M44 144Q175 174 262 149L184 167Z"/>
    <path fill="#f4ac79" d="M158 155Q207 159 170 164T205 177Q222 181 158 196L103 196Q216 182 184 177T168 162T158 155Z"/>
    <path fill="#ffeb99" d="M178 171Q251 174 124 195L151 187Q222 179 178 171Z"/>`+
    pinar(-4,147,187,24,41,'#224459',48)+pinar(195,190,368,32,78,'#294b59',-81)+
    pinar(-5,177,196,38,25,'#1b3948',48)+pinar(176,216,394,45,49,'#143845',-76)+
    `<path fill="${frio?'#37627c':'#509084'}" d="M125 185Q156 200 228 200T417 147Q364 196 213 206L153 237Z"/>
    <path fill="${frio?'#6cb9cd':'#8ecbb0'}" d="M172 179Q225 181 196 190T204 198Q251 204 183 219T207 238L169 245Q123 223 182 211T187 198T183 189T172 179Z"/>
    <path fill="${frio?'#daf5ec':'#ffe195'}" d="M181 182Q214 181 190 189L197 183ZM173 194Q203 197 209 203L180 197ZM176 211H203L166 217Z"/>
    <path fill="#ffd286" d="${serie(28,i=>punto(143+i*49%122,160+(i*23%44),i%2===0?1.4:.8))}"/>`+
    pinar(205,231,358,49,41,'#143846',-75)+pinar(-10,211,166,37,19,'#102e38',43);
}

// Los tallos y las flores se agrupan por color para el primer plano.
export function flores(x,y,k=1,noche=false) {
  const flores=serie(8,i=>{
    const a=(i*43)%118,b=-(i*31)%29;
    return punto(a,b,3)+punto(a+3,b-2,2.7)+punto(a+5,b+1.5,2.8)+punto(a+1,b+3,2.1);
  });
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="${noche?'#204453':'#285148'}" d="${serie(28,i=>`M${(i*17)%125} 8q-3-18 ${i%2?17:-17} ${-15-i*23%36}l${i%2?-11:11} 47Z`)}"/>
    <path fill="${noche?'#5998a8':'#b9ae53'}" d="${serie(16,i=>`M${i*47%120} 8q4-17 ${i%2?-9:12} ${-14-i*39%29}l${i%2?13:-8} 36Z`)}"/>
    <path fill="${noche?'#8fb3db':'#fa782c'}" d="${flores}"/>
    <path fill="#ffeb86" d="${serie(8,i=>punto(2+i*43%118,1-i*31%29,1.8))}"/>
  </g>`;
}

// La cabeza gira alrededor del cuello. Las manos se dibujan a ambos lados
// de lo que lleva el oso para que el libro, la bandera o el remo queden sujetos.
export function cara(p,{gorro=false,feliz=false,mirada=0,perfil=false}={}) {
  const ojos=feliz
    ? '<path fill="none" stroke="#402d29" stroke-width="4.8" stroke-linecap="round" d="M-25 0q5-10 11 0M14 0q6-10 11 0"/>'
    : `<g class="rv-ojos"><path fill="#382728" d="${punto(-19,-2,5)+punto(19,-2,5)}"/><path fill="white" d="${punto(-20.2,-3.8,1.6)+punto(17.8,-3.8,1.6)}"/></g>`;
  const gorra=`<g transform="rotate(-9 0 -20)">
    <path fill="#b84829" d="M-43-20Q-47-57-9-61 33-65 40-27Z"/>
    <path fill="url(#${p}gorro)" d="M-44-23Q-44-57-9-60 33-65 40-27Z"/>
    <path fill="none" stroke="#c45029" stroke-linecap="round" stroke-width="2.5" opacity=".6" d="M-28-25Q-28-49-13-59M-12-27-7-59M7-29Q5-47-3-59M25-28Q21-47 1-58"/>
    <path fill="#ffd17e" d="M-39-33Q-34-52-13-56-31-47-30-35Z"/>
    <path fill="#eb6d27" d="M-46-28Q-2-40 40-36 46-36 47-25L45-19Q7-24-42-12Q-48-13-46-28Z"/>
    <path fill="#ff9e37" d="M-46-27Q-10-39 41-35L45-24Q-6-27-46-15Z"/>
    <path stroke="#d96425" opacity=".7" stroke-width="2.5" d="${serie(13,i=>`M${-42+i*6.6} ${f(-27-8*Math.sin(i*.141))}l1.4 9`)}"/>
    <path fill="#ffe1a2" d="M-46-27Q-20-38 41-35 5-36-45-23Z"/>
    <path fill="#e36625" d="M-10-51Q-25-50-25-63L-22-64Q-23-78-11-76-1-82 2-69 7-62-2-53Z"/>
    <path fill="#ffb545" d="M-24-65Q-24-75-15-74L-11-78Q-3-78-2-69L-7-70Q-8-60-18-64L-21-60Z"/>
    <path fill="#ffde89" d="M-23-66Q-21-75-13-74L-11-77Q-6-77-4-72-11-74-13-69L-15-71Z"/>
  </g>`;
  return `<g class="rv-cabeza">
    <g fill="#ecbd91" stroke="#9c5a38" stroke-width="1.8"><circle cx="-36" cy="-27" r="16"/><circle cx="36" cy="-27" r="16"/></g>
    <path fill="#9d5a45" d="${punto(-36,-27,9)+punto(36,-27,9)}"/>
    <path fill="#e6a676" d="M-49 0C-48-51 44-58 49-2Q54 43 0 45T-49 0"/>
    <path fill="url(#${p}piel)" stroke="#ffd7aa" stroke-width="1.4" d="M-49 0C-48-51 43-58 48-3Q51 39 0 41T-49 0"/>
    <path fill="#fff7da" d="M-46-6Q-41-37-8-38L-11-42-1-39Q13-40 30-29-17-47-46-6Z"/>
    <g transform="translate(${mirada} 1) scale(${perfil?.83:1} 1)">
      <path fill="#fff8dc" d="M-33 18C-35 7-22 1-15 3Q-2-6 9 1C25-3 35 11 32 19Q29 36 0 38-29 37-33 18Z"/>
      <path fill="#ee8a63" opacity=".95" d="M-39 10q5-5 13-2t0 6q-11 2-13-4M26 8q11-3 13 3t-12 4q-8-5-1-7"/>
      ${ojos}
      <path fill="#392524" d="M-8 9C-9 2 10 1 9 8Q6 15 0 15T-8 9Z"/>
      <path fill="#ae7d62" d="M-5 8Q-4 4 1 6L-1 8Z"/>
      <path fill="#522927" d="M-8 20Q0 20 0 16 3 20 9 19 7 30 0 30T-8 20Z"/>
      <path fill="#f68670" d="M-5 27Q-1 22 5 27 1 33-5 27"/>
      <path fill="none" stroke="#432927" stroke-width="3" stroke-linecap="round" d="M-11 17Q-6 24 0 16 6 23 11 16M0 16V12"/>
    </g>
    ${gorro?gorra:''}</g>`;
}

export function abrigo(p,verde=false) {
  return `<path fill="#342937" d="M-33 115Q-45 75-24 27H25Q42 71 35 115Z"/>
    <path fill="${verde?'#346657':`url(#${p}abrigo)`}" d="M-38 93Q-32 25-16 22L21 23Q37 42 40 95 14 108-38 96Z"/>
    <path stroke="#162f45" stroke-width="2.2" fill="none" d="M-33 71Q-5 81 38 75M-34 87Q5 97 38 89M2 53 8 97"/>
    <path fill="#ffbd64" d="${punto(5,64,2.5)+punto(7,81,2.5)}"/>
    <path fill="${verde?'#982b37':'#122e4a'}" d="M-37 29Q1 44 37 25L34 48Q6 64-32 52Z"/>
    <path fill="${verde?'#ea5142':'#397798'}" d="M-40 24Q-1 49 37 25L38 38Q6 58-37 45Z"/>`;
}
export function mano(x,y,k=1){
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path fill="#d18f65" d="M-12-4C-15 13 8 18 14 3Q18-8 4-13-7-16-12-4"/>
    <path fill="#ffebc7" d="M-12-4C-14 9 7 15 13 2Q17-8 4-13-7-16-12-4"/>
    <path fill="#fff9e1" d="M-11-4Q-7-16 5-11-5-10-11-4"/>
    <path fill="none" stroke="#dca579" stroke-linecap="round" stroke-width="1.3" d="M7 7 6 4M11 3 9 1"/>
  </g>`;
}
export function bandera(x,y,k=1) {
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <path stroke="#462834" stroke-width="7" d="M0 0V-132"/>
    <path stroke="#cf8844" stroke-width="3.5" d="M-1 0V-132"/>
    <circle cy="-132" r="5" fill="#ffd476"/>
    <g class="rv-bandera"><path fill="#d4401c" d="M1-128Q16-133 34-123T76-108Q53-103 36-91T1-87Z"/>
    <path fill="#ff871b" d="M1-128Q16-133 34-123T76-108Q52-105 30-94T1-91Z"/>
    <path fill="#ffd754" d="M1-128Q16-133 34-123T76-108Q60-107 39-117T1-125Z"/>
    <path fill="#fff0b8" d="M9-99 23-115 27-110 32-118 47-103 33-110 28-105 23-109Z"/></g></g>`;
}
export function refugio(p,x,y,k){
  return `<g transform="translate(${x} ${y}) scale(${k})">
    <g class="rv-humo" opacity=".6" fill="#fff8da"><path d="M-11-72Q-18-79-12-85T-24-96Q2-93-6-82T-11-72"/><ellipse cx="-28" cy="-101" rx="9" ry="3.4"/></g>
    <path fill="#372531" d="M-38-42 5-72 42-43V0H-38Z"/>
    <path fill="#984939" d="M-16-55V-77H-6V-59L3-67 38-38V-2H-32V-41Z"/>
    <path fill="#cf7640" d="M-31-38 2-62 35-37V-3H-31Z"/>
    <path stroke="#7f3830" stroke-width="2.6" d="M-28-33H34M-28-26H34M-28-18H34M-28-10H34M-17-74H-4"/>
    <path fill="#47303a" d="M-41-28-46-37 2-76 51-38 46-31 2-62Z"/>
    <path fill="#ffce98" d="M-47-33Q-49-40-44-42L1-79 50-42 50-36 2-71Z"/>
    <path fill="url(#${p}halo)" d="M-46 0V-76H48V0Z"/>
    <path fill="#472938" d="M-24-2V-34H-4V-2ZM5-34H29V-13H5Z"/>
    <path class="rv-lumbre" fill="#ffea78" d="M-20-4v-26h12v26ZM9-30h7v6H9Zm10 0h7v6h-7ZM9-22h7v6H9Zm10 0h7v6h-7Z"/>
    <path fill="#feeea1" d="${serie(9,i=>punto(-38+i*10,-30-Math.abs(4-Math.abs(4-i))*7,2.1))}"/>
    <path fill="#623c36" d="M-40-7H40V1H-40Z"/>
    <path fill="#7b382b" d="M-4-44V-55L3-60 11-55V-44Z"/>
    <path fill="#ffdc7d" d="M-1-47V-54L3-57 7-54V-47Z"/>
    <path fill="#bd7753" d="M-39-4H-1V-1H-39ZM-23-1H-4V2H-23Z"/>
    <path fill="none" stroke="#523035" stroke-width="2.2" d="M1-5V-15H41V0M5-11H40M13-16V-7M23-16V-7M33-16V-7"/>
  </g>`;
}
