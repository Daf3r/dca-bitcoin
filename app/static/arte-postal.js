// El álbum de Historia. La ilustración recibe únicamente año y mes. No se
// inyectan en ella importes, comentarios, identificadores ni nombres.
import { cronista, paseoFamiliar } from './arte-osos-poses.js';

// La paleta cambia con la época de la postal. Cada edición tiene su propia
// tinta de fondo, reflejo, roca iluminada y ladera en sombra.
const tintas = {
  oro: ['#59b8c1', '#ffebad', '#ffb974', '#80b6ab', '#276681', '#507c87', '#ebb67b'],
  lluvia: ['#576aa0', '#b8e1dc', '#f6e8bc', '#7fbebd', '#315575', '#3b597c', '#91bcb6'],
  tarde: ['#8070a5', '#ffae92', '#ffe396', '#d98672', '#48588c', '#644b73', '#ed8871'],
  noche: ['#152453', '#33518c', '#da9992', '#587f9a', '#193865', '#293765', '#9284ae'],
};

// Pinares por plano. Un único trazo por arboleda, con huecos para el lago.
function arboleda(inicio, fin, suelo, altura, paso, semilla) {
  let d = '';
  for (let x = inicio; x <= fin; x += paso) {
    const h = Math.round(altura * (0.54 + 0.45 * Math.sin(x * 5 + semilla) ** 2));
    const y = Math.round(suelo(x)), a = Math.max(2, Math.round(h * 0.17));
    d += `M${x} ${y - h}l${a} ${Math.round(h * 0.52)}h-${Math.ceil(a / 2)}L${x + a + 1} ${y}H${x - a - 1}L${x - 1} ${y - Math.round(h * 0.48)}h-${a}Z`;
  }
  return d;
}

// En la época seca cruzan dos golondrinas. En la lluvia caen gotas en
// el lago. En diciembre aparecen una luna, estrellas y farolitos.
function cielo(epoca, x) {
  const noche = epoca === 'noche';
  const astro = noche
    ? '<path fill="#fff8cb" d="M7 -16A17 17 0 1 0 17 6A15 15 0 0 1 7 -16"/>'
    : '<circle r="19" fill="#fffad3"/>';
  const estrellas = Array.from({ length: 18 }, (_, i) => `M${36 + (i * 47) % 350} ${7 + (i * 29) % 59}l1 -3 1 3 2 1 -2 1 -1 3 -1 -3 -2 -1Z`).join('');
  return `<g transform="translate(${x} 44)">
    <circle r="39" fill="#fffacb" opacity=".14"/><circle r="27" fill="#fffadf" opacity=".22"/>${astro}
  </g>
  ${noche ? `<path class="po-astros" fill="#fff1b5" d="${estrellas}"/>` : ''}
  <path class="po-nube" fill="#fff8de" opacity="${noche ? 0.15 : 0.73}" d="M-28 43h97l-16-3q-7-10-17-8Q24 16 6 31Q-9 29-13 39Z M202 34h74l-12-2q-3-5-12-4q-9-10-20-1q-11-2-16 5Z M294 60h153V31q-19-4-27 9q-13-5-25 7q-25-5-42 8Z"/>
  ${noche ? '' : '<path class="po-aves" fill="#233e55" d="M217 50q7-3 12 3q3-9 13-9q-8 3-12 14q-6-7-13-8M238 58q5-3 8 1q2-6 9-5q-6 2-8 9q-4-5-9-5Z"/>'}`;
}

function montes(anio) {
  // La cumbre cambia de sitio según el año. Nieve, veta y sombra
  // comparten la misma traslación, sin intervenir en la gráfica de sats.
  const c = (anio % 7 - 3) * 8;
  return `<path fill="#637496" opacity=".42" d="M0 66L69 86 102 56 142 93 176 73 211 89 229 81 267 92 330 79 343 85 399 49 420 59V136H0Z"/>
  <g transform="translate(${c} 0)">
    <path fill="url(#po-roca)" d="M121 133L203 101 215 97 237 81 247 80 269 61 275 63 289 49 305 69 314 71 336 89 348 86 386 117 420 141H131Z"/>
    <path fill="#183756" opacity=".55" d="M289 49L305 69 314 71 336 89 348 86 386 117 353 106 324 90 337 115 307 92 295 73 296 90 276 113 287 80 276 82Z M270 61L262 88 244 100 251 88Z M237 81L222 105 231 97 242 84Z"/>
    <path fill="#ffedd7" d="M249 78L269 61 275 63 289 49 305 69 314 71 324 80 303 73 295 66 298 77 288 65 277 78 278 69 271 72 268 68 262 74 263 70Z"/>
    <path fill="#bbc8dd" d="M289 49L305 69 314 71 324 80 303 73 295 66 298 77 288 65 277 78Z"/>
    <path fill="#fbe5bd" opacity=".48" d="M283 78L256 106 267 91 273 88Z M258 80L232 107 244 88Z M227 98L217 113 185 120Z"/>
  </g>
  <path fill="#365d73" d="M0 89L34 81 75 94 123 91 220 122 268 115 311 100 349 108 401 77 420 81V138H0Z"/>
  <path fill="#1c4c55" d="${arboleda(209, 421, x => 144 - (x - 207) * 0.19, 18, 5, anio)} M208 142L420 101V148H206Z"/>
  <path fill="url(#po-agua)" d="M0 131H420V209H0Z"/>
  <path fill="#ffe19a" opacity=".66" class="po-reflejo" d="M256 134h65l-24 2h-56Z M258 139h32l-18 2h-23Z M266 143h42l19 2h-60Z M298 148h24l-22 1h-53Z M276 151h45l-27 2Z M285 156h20l-4 2Z"/>
  <path fill="#18465a" opacity=".6" d="M201 139h44l-23 2Z M324 141h45l-10 2h-29Z M301 166h46l-14 1Z M242 159h30l-15 2Z M221 153h21l-6 1Z"/>
  <path fill="#17404a" d="M0 89L64 107 107 126 153 141H0Z M420 100L379 114 334 127 311 131 370 133 420 131Z"/>`;
}

function orilla(epoca) {
  const lluvia = epoca === 'lluvia';
  const gotas = lluvia ? `<g class="po-gotas" stroke="#d7f5f6" stroke-linecap="round" opacity=".68">
    <path d="M251 69l-4 12m25-41-3 8m34 4-2 7m54 10-4 13m-77 2-2 10m53-2-3 8m-108-4-4 12m35 0-3 6m53 6-2 6m15-17-4 9m15-49-3 9m36 17-3 11"/>
    <path fill="none" d="M264 149a9 1 0 1 0 18 0a9 1 0 1 0-18 0M314 139a5 1 0 1 0 10 0a5 1 0 1 0-10 0"/>
  </g>` : '';
  return `${gotas}
  <path fill="#2d5d52" d="M0 124L68 132 126 155 0 181Z M420 109L365 144 293 164 251 194H420Z"/>
  <path fill="#153e45" d="${arboleda(328, 430, x => 157 - (x - 328) * 0.31, 44, 11, 12)} M327 156L420 120V176L292 186Z"/>
  <path fill="#f2bd67" d="M303 160L355 147 320 160 369 154 285 174Z"/>
  <path fill="#0d3339" d="M0 160L136 181 225 180 326 170 420 139V224H0Z"/>
  <path fill="#11373a" d="M-8 151L31 146 55 153 106 193H0Z M333 184L420 144V224H309Z"/>
  <path fill="#1e5048" d="M-8-2L21 52 11 49 32 78 17 73 44 108 27 102 61 143 41 135 72 173H0Z M396 28L412 70 403 66 420 93 408 88 429 122 413 114 441 145H359L384 109 370 115 388 86 379 90 392 66 383 70Z"/>
  <path fill="#0d2e39" d="M28 28L44 67 36 65 57 96 47 92 70 128 53 122 81 162 58 154 84 181H-6L10 132-5 139 14 98 0 108 21 69 13 74Z M420 25L403 87 413 81 387 121 404 113 361 167 390 153 351 203H420Z"/>
  <path fill="#34715e" d="M327 181q-22-11-25-22q13 0 22 16q-6-21 7-34q6 14-1 32q8-17 23-17q-2 17-26 25M376 183q-3-29-20-31q2 18 20 31q5-34 26-40q-5 29-26 40"/>
  <path fill="#eca345" d="M324 164l-2-7 7 3 7-4-2 8-6 3Z M357 174l-6-7 9 2 4-7 2 10-6 4Z M62 144l-4-10 8 5 6-6-2 11Z"/>
  <path fill="#ffe398" d="M326 161l3-6 2 7Z M357 171l2-6 2 6Z M64 141l1-7 2 7Z"/>`;
}

// Una estampa de latón para las cuatro estaciones, compartida con la Sala.
// La luz, el vapor y los gestos siguen perteneciendo a la lámina animada.
const revision = new URL(import.meta.url).searchParams.get('v');
const orla = '/orla.svg' + (/^[a-f0-9]{12}$/.test(revision) ? '?v=' + revision : '');

function luces() {
  const bombillas = [[24,26],[63,37],[105,38],[148,29],[189,15]];
  const puntos = bombillas.map(([x,y])=>`M${x-4} ${y}a4 5 0 1 0 8 0a4 5 0 1 0-8 0`).join('');
  return `<path fill="none" stroke="#4e3842" stroke-width="2" d="M-8 12Q90 67 220-4"/>
    <path class="po-astros" fill="#fff6bb" stroke="#ffb32b" stroke-width="5" stroke-opacity=".55" d="${puntos}"/>`;
}

function escritorio() {
  return `<path fill="#684038" d="M-40 184H380V224H-40Z"/>
  <path fill="#c9743d" d="M-40 180H380V216H-40Z"/>
  <image class="po-orla" href="${orla}" width="420" height="224" x="-40"/>
  <ellipse cx="154" cy="198" rx="112" ry="15" fill="#60322f" opacity=".75"/>
  <path fill="#78332c" d="M52 207L79 179H222L251 208 155 216H141L52 211Z"/>
  <path fill="#e6b178" d="M58 204L79 176 148 180 216 175 243 207 153 213 141 213 58 208Z"/>
  <path fill="#fff4d4" d="M58 204L76 175Q105 168 148 180Q185 166 218 175L243 204Q186 199 148 210Q119 199 58 204Z"/>
  <path fill="#e6c193" d="M148 180L139 178 144 208 148 210 152 185 168 175Z"/>
  <path fill="#d34a38" d="M119 199L118 219 124 216 130 220 129 199Z"/>
  <path d="M110 184l20 2m-30 3 32 2m-41 3 42 2m27-9 29-5m-29 10 24-4" fill="none" stroke="#ad8565" stroke-width="2.2" stroke-linecap="round"/>
  <path fill="#fff8dd" class="po-hoja" d="M148 180Q185 166 218 175L243 204Q186 199 148 210Z"/>
  <path fill="#16495a" stroke="#164355" stroke-width="2.5" d="M109 146Q85 141 76 157L73 175L100 185Q108 165 117 163Z"/>
  <path fill="#fff0cd" stroke="#dda073" stroke-width="2" d="M76 181C70 161 101 155 108 173Q113 191 94 192Q79 193 76 181ZM87 184l1 7m8-6 1 6"/>
  <g class="po-escribe">
    <path fill="#16495a" stroke="#164355" stroke-width="2.5" d="M190 147Q209 139 223 157Q238 181 212 185L201 169L183 158Z"/>
    <path fill="#482832" d="M183 196L188 183 197 191Z"/>
    <path fill="#ffe0a1" d="M186 191L193 174 206 184 189 194Z"/>
    <path fill="#db5632" d="M193 174L228 123 240 131 206 184Z"/>
    <path fill="#ffc055" d="M195 175L229 124 234 127 200 179Z"/>
    <path fill="#cf3144" d="M228 123L232 118Q242 117 244 126L240 132Z"/>
    <path fill="#fff1d7" d="M226 125L230 120 243 129 239 135Z"/>
    <path fill="#fff0cd" stroke="#dda073" stroke-width="2" d="M200 155Q211 146 224 157Q237 169 223 181Q208 191 198 179Q189 169 200 155ZM202 175l-4 4m11 1-3 4"/>
  </g>
  <ellipse fill="#783933" cx="292" cy="202" rx="32" ry="5"/>
  <path fill="none" stroke="#ffe2ad" stroke-width="6" d="M305 178q25-1 15 12q-3 4-17 4"/>
  <path fill="#166a68" d="M270 171Q268 204 290 203T310 171Z"/>
  <path fill="#28968b" d="M287 181L306 178Q304 198 290 200Z"/>
  <path fill="#ffe29e" d="M280 194L288 181 292 188 295 185 301 193Z"/>
  <ellipse cx="290" cy="172" rx="20" ry="5.5" stroke="#ffe1ac" stroke-width="3" fill="#603529"/>
  <path class="po-vapor" fill="none" stroke="#fff5d8" stroke-width="3" opacity=".85" stroke-linecap="round" d="M285 163c5-8-10-12-3-21m14 22c-6-9 9-11 2-20"/>`;
}

// El pie del tronco coincide con la base del mes. La copa crece hasta
// el valor que asigna el álbum. Un mes vacío se queda sin árbol.
export function abeto(mes) {
  const cintas = mes === 12 ? `<path d="M18 19Q27 26 37 21M13 33Q27 41 43 35M9 47Q26 57 47 49" fill="none" stroke="#ffa549" stroke-width="2.8"/>
    <path fill="#fff0a6" d="M22 20h4v5h-4ZM28 34h4v5h-4ZM13 47h4v5h-4ZM39 49h4v5h-4Z"/>` : '';
  return `<svg viewBox="0 0 56 70" focusable="false" aria-hidden="true" preserveAspectRatio="none">
    <path fill="#975331" d="M24 49H32L33 69H23Z"/>
    <path fill="#eda863" d="M28 56H32L33 68H28Z"/>
    <path fill="var(--abeto)" stroke="var(--abeto)" stroke-linejoin="round" d="M28 1L13 23L19 21L7 39L15 36L1 56L13 53L8 61Q28 54 46 62L43 54L55 58L40 37L49 41L37 21L44 24Z"/>
    <path fill="var(--fresca)" d="M28 1L44 24L34 18L49 41L37 35L54 58L37 48L46 62L28 53Z"/>
    <path fill="#053341" opacity=".4" d="M28 2L24 17L30 14L37 20L28 18L20 27L24 21L14 23ZM15 35L28 27L39 35L28 32L15 42L17 36L7 39ZM3 55L28 40L43 51L29 46L21 56L22 50Z"/>
    <path fill="var(--brote)" d="M28 1L39 17L28 10L18 17ZM28 22L44 36L28 27L18 32ZM31 36L39 44L28 40L16 44Z"/>
    ${cintas}
  </svg>`;
}

// Un claro en la sierra para los retratos de las medallas.
export function claroDelBosque() {
  const pinar = arboleda(0, 400, (x) => 122 - 0.001 * (x - 197) ** 2, 31, 8, 7);
  return `<svg class="med-sierra" viewBox="0 0 400 174" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <circle cx="179" cy="37" r="32" fill="#fffed6" opacity=".3"/><circle cx="179" cy="37" r="20" fill="#fff1ac"/>
    <path fill="#fff5dc" d="M-8 37H97l-14-3Q71 22 58 28Q39 5 20 28L-8 29Z M260 31h160V12l-26 4q-28-14-42 6-24-6-40 4Z"/>
    <path fill="#6494a4" d="M0 38L40 62 69 40 151 89 202 51 215 56 253 28 294 67 315 48 400 80V137H0Z"/>
    <path fill="#356177" d="M0 78L30 55 72 96 92 79 148 100 184 78 203 84 230 61 238 66 268 41 276 47 300 28 329 54 340 52 374 82 400 60V137H0Z"/>
    <path fill="#9cbcc6" d="M300 28L285 77 305 58 327 86 319 60 336 65 329 54Z M230 61L209 90 229 83 237 69Z"/>
    <path fill="#fff6d8" d="M232 43L253 28 274 48 253 38 242 44 243 40Z M275 48L300 28 329 54 303 41 296 51 294 44 280 54Z M303 60L315 48 332 59 317 57 310 63Z"/>
    <path fill="#264851" d="M0 92Q81 86 184 117T400 78V157H0Z"/>
    <path fill="#153c42" d="${pinar} M0 82Q200 157 400 80V146H0Z"/>
    <path fill="#5e9c6a" d="M0 109Q183 143 261 114T400 103V174H0Z"/>
    <path fill="#277165" d="M0 135Q99 157 240 130T400 138V174H0Z"/>
    <path fill="#173f44" d="M0 25L17 68 6 64 29 104 14 98 44 144 0 159Z M396 16L376 63 386 59 359 101 374 96 338 144 400 157 405 11Z M0 131Q173 191 400 127V174H0Z"/>
    <path fill="#ffd16e" d="M32 125l4 4 5-3-4 12-6-4ZM46 133l5 4 3-3-1 8h-7ZM353 136l4 1 6-5-4 11h-7ZM365 118l6 6 4-4-2 11h-7ZM201 132l5 6 4-4-2 10h-6Z"/>
  </svg>`;
}

export function postal(anio, mes, quien = 'grande') {
  const epoca = mes === 12 ? 'noche' : mes >= 9 ? 'tarde' : mes >= 5 ? 'lluvia' : 'oro';
  const [alto, medio, bajo, agua, fondo, sombra, luz] = tintas[epoca];
  const gradiente = (id, colores) => `<linearGradient id="po-${id}" x2="0%" y2="100%">${colores.map((color, i) => `<stop offset="${i / (colores.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  return `<svg aria-hidden="true" focusable="false" class="oso-ilu po-lamina" data-epoca="${epoca}" viewBox="0 0 420 224" preserveAspectRatio="xMidYMid slice">
    <defs>${gradiente('cielo', [alto, medio, bajo])}${gradiente('roca', [luz, sombra])}${gradiente('agua', [agua, fondo])}</defs>
    <path fill="url(#po-cielo)" d="M0 0H420V136H0Z"/>
    ${cielo(epoca, 337 + (anio % 4) * 6)}
    ${montes(anio)}
    ${orilla(epoca)}
    ${epoca === 'noche' ? luces() : ''}
    <g transform="translate(40)">
      ${cronista(epoca === 'noche', quien)}
      ${escritorio()}
    </g>
    <path class="po-llama" fill="#fffde2" d="M54 182Q43 178 49 168Q51 164 51 157Q56 161 57 169L60 166Q66 178 54 182"/>
  </svg>`;
}

// 191 · El dibujo y su descarga nacen de la misma función. Las tres
// ediciones son fijas, independientes del año, las iniciales y los saldos.
export function postalFamiliar(motivo) {
  const noche = motivo === 'luz', lluvia = motivo === 'lluvia';
  const epoca = noche ? 'noche' : lluvia ? 'lluvia' : 'tarde';
  const [alto, medio, bajo, agua, fondo, sombra, luz] = tintas[epoca];
  const color = (luz, medio, sombra, cinta) => ({
    luz, medio, sombra, cinta, parche:'#ffb454', marino:'#164968', celeste:'#6cc3dc',
    hocico:'#fff5de', rasgos:'#392429', ojos:'#2c2025',
  });
  const osos = paseoFamiliar({
    grande:color('#ffe8c5','#efbb93','#c58061','#0e9685'),
    mameluco:color('#e59e6c','#c57653','#984f3e','#f6ad34'),
    chico:color('#fff9ea','#cbdee0','#95b2c1','#e6645d'),
  });
  const reflejos = Array.from({length:27}, (_,i) => {
    const x = 12 + (i*89)%395, y = 92 + (i*31)%114;
    return noche ? `<g transform="translate(${x} ${y})"><circle r="5" fill="#eeff86" opacity=".16"/><circle r="1.3" fill="#fff397"/></g>`
      : `<path fill="${i%2 ? '#ffc065' : '#ff9581'}" d="M${x} ${y}q4-5 6-2-3 4-6 2Z"/>`;
  }).join('');
  const arco = ['#fa837b','#ffc161','#fff1a5','#8cdbb2','#80c8e1'].map((c,i) =>
    `<path fill="none" stroke="${c}" stroke-width="5" d="M-15 135A${150-i*5} ${115-i*5} 0 0 1 ${285-10*i} 135"/>`).join('');
  const copa = `<path fill="#713c36" d="M0 159 37 67 17 37 44 54 72 22 59 53 94 43 52 68 16 172Z"/>
    <path fill="#bb515c" d="M-1-8H144Q181 37 106 37Q103 59 76 49Q52 69 26 56Q11 80-8 85Z"/>
    <path fill="#fa847e" d="M-3-3H143Q154 28 119 23Q100 37 86 31Q74 55 55 40Q15 55 15 45L0 53Z"/>
    <path fill="#ffb199" d="M-10-5H118Q102 22 66 12Q44 34 23 22Q13 35-2 31Z"/>`;
  const loma = noche ? '#174253' : lluvia ? '#2c7c66' : '#48845c';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 224" width="1680" height="896">
    <defs>
      <linearGradient id="pf-cielo" x2="0" y2="1"><stop stop-color="${alto}"/><stop offset=".64" stop-color="${medio}"/><stop offset="1" stop-color="${bajo}"/></linearGradient>
      <linearGradient id="pf-roca" x2="0" y2="1"><stop stop-color="${luz}"/><stop offset="1" stop-color="${sombra}"/></linearGradient>
      <linearGradient id="pf-agua" x2="0" y2="1"><stop stop-color="${agua}"/><stop offset="1" stop-color="${fondo}"/></linearGradient>
    </defs>
    <path fill="url(#pf-cielo)" d="M0 0H420V154H0Z"/>
    ${lluvia ? `<g opacity=".75">${arco}</g>` : ''}
    ${cielo(epoca,350)}${montes(noche ? 4 : 6).replaceAll('#po-','#pf-')}${orilla(epoca)}
    <path fill="${loma}" d="M0 172Q46 149 146 167T313 174L420 149V224H0Z"/>
    <path fill="#f5b467" opacity=".82" d="M38 224Q104 195 164 189T309 191L255 197 331 224Z"/>
    <path fill="#103743" opacity=".46" d="M0 195Q130 186 153 206T420 184V224H0Z"/>
    ${motivo === 'flor' ? copa : ''}
    <g transform="translate(${noche ? 197 : 173} 193) scale(4.8)">${osos}</g>
    <path fill="#0c343e" d="M0 168Q27 218 98 222H0ZM362 224Q397 206 420 166V224Z"/>
    <g class="pf-brisa">${lluvia ? '' : reflejos}</g>
    <rect x="6" y="6" width="408" height="212" rx="7" fill="none" stroke="#ffe6a9" stroke-width=".8"/>
    <path fill="#ffdb85" d="M210 2l2 3 6 1-6 1-2 4-2-4-6-1 6-1ZM210 213l2 4 6 1-6 1-2 3-2-3-6-1 6-1Z"/>
  </svg>`;
}

// Un maquilishuat en flor. Cuelgan hasta ocho iniciales
// sobre el follaje. Las letras se escriben con textContent en anuario.js.
export function arbolFamiliar(quien, n) {
  const ramas = [[157, 61], [247, 68], [76, 103], [315, 105], [204, 97], [105, 55], [284, 39], [194, 29]];
  const frutos = ramas.slice(0, n).map(([x, y]) => `<g transform="translate(${x} ${y})">
    <path stroke="#f7c77c" stroke-width="2" d="M0-24V0"/>
    <circle cy="4" r="17" fill="#a84a42"/><circle r="17" fill="#ffeaa6" stroke="#cc7435" stroke-width="2"/>
    <text y="5.5" text-anchor="middle"></text>
  </g>`).join('');
  const flores = Array.from({ length: 54 }, (_, i) => {
    const x = Math.round(199 + (138 - i % 5 * 5) * Math.cos(i * 2.4));
    const y = Math.round(93 + (64 - i % 7 * 7) * Math.sin(i * 2.4) - 25 * Math.cos((x - 200) / 70));
    return `M${x} ${y}q-10-8-5 0q-3 8 5 2q10 4 5-3q1-7-5 1Z`;
  }).join('');
  return `<svg class="oso-ilu an-maquilishuat" viewBox="0 0 414 232" aria-hidden="true" focusable="false">
    <circle cx="347" cy="57" r="40" fill="#edac61" opacity=".21"/><circle cx="347" cy="57" r="27" fill="#ffde95"/>
    <path fill="#528484" d="M0 148L47 92 77 114 132 81 246 114 306 92 332 106 361 88 414 126V232H0Z"/>
    <path fill="#ffeca5" d="M29 114L47 92 67 107 47 102 47 111 41 106Z M335 103L361 88 389 108 361 98 351 103 353 97Z"/>
    <path fill="#226260" d="M0 106Q96 191 221 134Q316 165 414 116V232H0Z"/>
    <path fill="#123e41" d="${arboleda(0, 414, (x) => 188 - 0.001 * (x - 194) ** 2, 33, 10, 5)}M0 144Q212 221 414 139V232H0Z"/>
    <path fill="#8eaf55" d="M0 202Q169 146 414 187V232H0Z"/>
    <path fill="#4d894d" d="M0 178Q117 213 414 173V232H0Z"/>
    <path fill="#285d48" d="M0 205Q147 180 324 208L414 195V232H0Z"/>
    <path fill="#235048" d="M74 135Q28 143 24 111Q17 82 53 72Q46 39 90 40Q111 12 156 27Q192-3 234 16Q299 0 304 40Q356 31 352 67Q402 90 361 115Q354 149 311 132Q266 159 240 137Q199 166 153 133Q115 164 74 135Z"/>
    <path fill="#5f392e" d="M161 187Q213 163 157 128L99 109 68 83 122 100 165 112 145 76 159 52 162 86 193 117 204 72 237 47 220 96 220 118 260 101 287 71 277 98 325 79 301 110 243 131Q209 169 260 190L225 187 212 181 204 202 188 187 160 193Z"/>
    <path fill="#ad6639" d="M163 187Q207 176 181 136L114 108 170 122 160 104 199 135 206 115 207 156 203 182 195 175Z M212 179L218 132 272 108 304 99 264 116 230 133 221 163 238 183Z"/>
    <path fill="#834640" d="M52 117Q5 92 46 75Q42 48 82 37Q107 10 143 35Q168-2 205 16Q219-4 260 12Q307 1 315 39Q358 29 353 65Q386 67 381 99Q346 127 308 104Q275 121 258 99Q235 129 191 97Q165 113 127 95Q99 123 52 117Z"/>
    <path fill="#d76266" d="M30 93Q21 69 67 65Q62 43 102 36Q117 19 141 31Q169 0 199 15Q227-4 263 12Q310 2 313 40Q358 28 351 61Q386 58 376 93Q342 116 313 87Q287 118 257 90Q223 111 190 88Q146 109 125 86Q91 115 66 94Q61 111 30 93Z"/>
    <path fill="#fa938a" d="M54 66Q67 30 106 39Q121 14 149 36Q152 19 183 15Q215 9 232 21Q248-4 296 22Q318 14 324 44Q356 43 348 70Q326 79 300 59Q288 87 259 72Q221 93 217 68Q199 90 157 69Q118 89 103 60Q86 85 54 66Z"/>
    <path fill="#ffe2aa" d="${flores}"/>
    <g class="an-iniciales">${frutos}</g>
    <path class="an-petalo" fill="#ffa99c" d="M72 117q-10-5-5 0q-1 6 5 3q7 2 4-4q1-4-4 1Z"/>
    <path class="an-petalo an-petalo-d" fill="#ffc4ad" d="M254 108q-6-7-5 1q-4 5 4 2q9 3 5-4q1-6-4 1Z"/>
    <path fill="#ffd675" d="M31 199l5-8 3 5 4-3-2 8ZM66 207l3-6 4 6 6-5-5 9ZM222 219l4-8 6 6 6-2-6 7ZM372 184l5-8 3 5 6-3-5 10Z"/>
    <path fill="#ff9381" d="M18 177q-18-12-9 0q-2 9 8 4q12 5 6-5q7-10-5 1M129 184q-14-13-8-2q-4 13 7 5q13 6 6-5q4-13-5 2M270 182q-9-11-8 1q-3 8 7 3q14 6 6-3q6-8-5-1Z"/>
    <g transform="translate(236 107) scale(.49)">
      <ellipse cx="149" cy="219" rx="77" ry="12" fill="#194739"/>
      ${cronista(false, quien)}
      <path fill="#b84635" d="M86 163L147 180 211 163V211L148 221 86 211Z"/>
      <path fill="#fff1be" d="M92 158L148 173 205 158V204L147 215 92 204Z"/>
      <path fill="#936250" d="M146 172H151V216H146ZM100 171L133 179V183L100 175ZM100 183L127 190V194L100 187Z"/>
      <path fill="#da8845" d="M158 204L175 182 181 189 190 179 204 196Z"/>
      <circle cx="92" cy="184" r="13" fill="#eeb486"/><circle cx="205" cy="184" r="13" fill="#eeb486"/>
    </g>
  </svg>`;
}

// La misma escala vertical en todos los meses del año. La línea de las
// cumbres va del 75 % (cero) al 20 % (máximo). La orilla no altera la escala.
export function relieveAnual(alturas, anteriores) {
  const n = alturas.length;
  const y = (i) => (i < 0 || i >= n) ? 150 : Math.round(150 - 110 * alturas[i]);
  const lado = 360 / n;
  let caras = '', luz = '', nieve = '', silueta = '', estrias = '';
  const collado = (i) => Math.round(150 - (150 - Math.max(y(i), y(i + 1))) * (.56 + .16 * Math.cos(i * 2.04)));
  for (let i = 0; i < n; i++) {
    const x = Math.round(lado * (i * 2 + 1)), cima = y(i);
    const pie = Math.round(cima + (150 - cima) * (.44 + .13 * Math.sin(i * 4)));
    const a = Math.round(x - lado), b = Math.round(x + lado);
    const izq = collado(i - 1), der = collado(i);
    silueta += `L${a} ${izq} ${x} ${cima} ${b} ${der}`;
    const pliegue = Math.round(x - lado * (.29 + .2 * Math.sin(i * 2)));
    const cola = Math.round(x + lado * (.51 + .35 * Math.cos(i * 3)));
    caras += `M${x} ${cima}L${b} ${der} ${cola} 150H${x - 9}L${pliegue} ${pie}Z`;
    luz += `M${a} ${izq}L${x} ${cima} ${pliegue} ${pie} ${pliegue - 4} ${Math.round((150 + pie) / 2)} ${a + 3} 150Z`;
    estrias += `M${x} ${cima}L${x + 4} ${pie} ${cola - 4} 150 ${x + 2} 150 ${pliegue + 3} ${pie}Z`;
    if (cima < 92) {
      const d = Math.min(14, lado * .37), l = Math.round(cima + (izq - cima) * d / lado);
      const r = Math.round(cima + (der - cima) * d / lado);
      nieve += `M${x - d} ${l}L${x} ${cima} ${x + d} ${r} ${x + 4} ${r - 5} ${x - 3} ${l + 2} ${x - 5} ${l - 5}Z`;
    }
  }
  // Las compras de años anteriores dejan rastro en el mismo sitio al volver
  // al libro. Se acota el detalle en primer plano en historiales muy largos.
  const casas = [[592, 164, 1], [124, 171, .84], [633, 168, .69]].slice(0, anteriores)
    .map(([x, h, k]) => `<g transform="translate(${x} ${h}) scale(${k})">
      <path fill="#703e35" d="M-22 0V-15L-7-27 9-16H23V0Z"/>
      <path fill="#ffd699" d="M-21-15L-7-27 7-15V0H-21Z"/>
      <path fill="#bd5740" d="M-27-14-7-32H13L30-14H5L-7-26-21-14Z"/>
      <path fill="#f79558" d="M-7-32H13L30-14H11Z"/>
      <path fill="#633630" d="M-11 0V-12H-3V0ZM-7-36H-2V-30H-7Z"/>
      <path fill="#ffe392" d="M11-11H18V-5H11Z"/>
    </g>`).join('');
  const bosque = arboleda(0, 57 + Math.min(5, anteriores) * 29, (x) => 161 + x / 10, 29, 11, 17)
    + arboleda(682 - Math.min(5, anteriores) * 32, 723, (x) => 162 + (720 - x) / 12, 31, 10, 11);
  const puente = anteriores >= 2 ? `<path fill="#823f31" d="M288 185Q349 150 410 185V190H393Q349 165 305 190H288Z"/>
    <path fill="none" stroke="#ffc386" stroke-width="3" d="M288 184Q349 148 410 184M293 181V170M319 171V160M349 168V157M379 171V160M405 181V170M286 173Q349 139 412 173"/>` : '';
  return `<svg viewBox="0 0 720 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <path class="an-nube" fill="#fff1ce" opacity=".69" d="M60 39Q80 32 97 34Q111 16 131 31Q151 28 171 39ZM460 61Q486 54 505 55Q528 32 548 50Q576 47 598 61Z"/>
    <path fill="#d38b77" opacity=".69" d="M0 97L73 66 105 85 138 64 154 72 222 49 261 84 307 67 363 91 414 54 477 84 503 78 590 51 609 61 626 55 720 99V155H0Z"/>
    <path fill="#a97879" d="M0 67L80 105 130 77 163 88 203 76 272 106 309 76 350 94 445 66 499 97 558 73 607 81 676 58 720 79V152H0Z"/>
    <path fill="#7c7282" d="M0 96L136 123 200 103 295 137 436 95 519 117 665 81 720 109V158H0Z"/>
    <path fill="#3b8386" d="M0 150${silueta}V154H0Z"/>
    <path fill="#f6b272" d="${luz}"/>
    <path fill="#245666" d="${caras}"/>
    <path fill="#1c445a" d="${estrias}"/>
    <path fill="#fff3c7" d="${nieve}"/>
    <path fill="none" stroke="#fff2c9" stroke-width="2" d="M0 150${silueta}"/>
    <path fill="#518977" d="M0 153Q124 135 212 155T400 153T589 155T720 152V200H0Z"/>
    <path fill="#88bcac" d="M256 156Q283 153 403 157L318 162L442 176L354 198H166L340 173L294 162L366 157Z"/>
    <path fill="#ffdd97" d="M294 159H360L314 161ZM337 173H394L364 176ZM295 180H363L346 183ZM261 191H356L300 195Z"/>
    <path fill="#195356" d="M0 152Q158 150 326 189L276 200H0ZM720 151Q519 153 354 193L322 200H720Z${bosque}"/>
    ${casas}${puente}
    <path fill="#103e44" d="M0 167Q135 155 280 200H0ZM720 166Q569 149 388 200H720Z"/>
  </svg>`;
}

// Pequeñas láminas botánicas. Todas las formas caben en la misma vitrina.
export function brote(edad) {
  const i=(edad-1)%4;
  const follaje=['#d65776','#43845e','#276c58','#337959'][i];
  const luz=['#ffacac','#b5d272','#86bc65','#74bb63'][i];
  const copas=[[26,32,15],[47,30,17],[61,38,13],[37,19,13],[51,16,10]];
  const rama=i===3?'M35 68L41 49L42 27H46L48 48L58 68L45 62Z':'M39 68L43 22L47 22L49 68Z';
  const mata=i===1?`<path fill="#24634a" d="M42 66L12 43L37 52L20 26L43 49L45 29L49 49L69 24L56 52L76 44L51 66Z"/>
    <path fill="#f7fff0" d="${Array.from({length:5},(_,j)=>`M45 ${6+j*6}q${j+6} 1 9 9l-8-3-7 3Z`).join('')}"/>`:
    `<path fill="#653f32" d="${rama}M45 50L26 31L42 42L62 26L45 52Z"/>
    ${copas.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${follaje}"/>
      <circle cx="${x-2}" cy="${y-3}" r="${r*.78}" fill="${luz}"/>`).join('')}
    <path fill="#fff6c1" d="M22 26l3-4 3 5-3 2ZM36 13l3-2 2 3-3 2ZM55 33l4-3 1 5-4 1Z"/>`;
  return `<svg viewBox="0 0 90 78" aria-hidden="true" focusable="false">
    <circle fill="#ffdf92" cx="64" cy="19" r="13"/>
    <path fill="#408877" d="M3 63Q33 49 84 63L66 71H18Z"/>
    <g class="an-brota">${mata}</g><path fill="#98bf54" d="M17 66l13 2-6-9 12 9 8-2 10 2 13-9-3 8 8-2-11 7H27Z"/>
  </svg>`;
}

// 426 · La misma orilla al alba y al caer el sol. La geometría también se
// imprime en la postal local (path, circle, ellipse y un degradado de cielo).
function casaDelBosque(fase) {
  const tienda = `<path fill="#63404a" d="M-47 0-10-35 38-11 46 0Z"/>
    <path fill="#d65f38" d="M-13-41 11-39 40-2 14 0Z"/>
    <path fill="#f69b42" d="M-9-38 7-35 28-4H14Z"/>
    <path fill="#ffdf84" d="M-43-1-13-41 17-1Z"/>
    <path fill="#813e3b" d="M-33 0-13-29 6 0Z"/><path fill="#402d45" d="M-30 0-13-27-6 0Z"/>
    <path d="M-50 0-13-41 42 0M-13-38 12-36" stroke="#ffe3a6" stroke-width="2" fill="none"/>
    <path fill="#ffcb60" d="M-20-11h6v8h-6z"/>`;
  const cabana = `<path fill="#834044" d="M-37-37h73V0h-73Z"/>
    <path fill="#da7d44" d="M-38-32-14-58 10-32V0h-48Z"/>
    <path d="M-37-23H9M-37-15H9M-37-7H9" stroke="#a85739" stroke-width="2"/>
    <path fill="#573749" d="M17-60h11v25H17ZM14-63h16v5H14ZM-47-30l32-34 40 1 23 34H9l-23-23-24 24Z"/>
    <path fill="#af5041" d="M-13-62h36l21 29H12Z"/>
    <path d="M-46-31l32-34h39l4 5H-12l-30 32Z" fill="#fff1ca"/>
    <path d="M-24 0v-25h20V0ZM-43-3h83v6h-83Z" fill="#513444"/>
    <path d="M-31 0H3l4 5h-42Z" fill="#ffca81"/>
    <path fill="#ffe88f" d="M-19-43h10v9h-10ZM15-23h15v14H15ZM-19-21h10v10h-10Z"/>
    <path d="M22-23V-9m-7-7h15" stroke="#994b33" stroke-width="2"/>`;
  const cerca = '<path d="M-68-14V2m21-16V2m-26-8h33m94-8V2m19-16V2M48-6h31" stroke-width="5" stroke="#764939"/>';
  const luces = `<path d="M-65-36v30m136-30v30" stroke="#50304a" stroke-width="4"/>
    <path fill="#ffb746" d="M-72-36h14v16h-14Zm136 0h14v16H64Z"/>
    <g class="db-luces"><circle cx="-65" cy="-28" r="16" opacity=".28" fill="#ffcb53"/>
      <circle cx="71" cy="-28" r="16" opacity=".28" fill="#ffcb53"/>
      <path fill="#fffbc3" d="M-69-33h8v10h-8ZM67-33h8v10h-8Z"/></g>`;
  const bandera = `<path d="M-89 1v-63" stroke="#573441" stroke-width="4"/>
    <path fill="#ffa73f" d="M-87-61q13-6 29 1l-5 8 5 8q-14-7-29-1Z"/>
    <path fill="#fff4ba" d="M-84-49l6-8 4 4 3-3 6 7-8-4-2 3-3-3Z"/>`;
  return `<g transform="translate(527 144)">
    <ellipse cx="0" cy="0" rx="97" ry="7" fill="#142f49" opacity=".54"/>
    ${fase < 2 ? tienda : cabana}
    ${fase >= 1 ? cerca : ''}${fase >= 3 ? luces : ''}${fase >= 4 ? bandera : ''}
  </g>`;
}

function pinoDelMes(mes, i, tope) {
  const x = 30 + i * 60;
  if (!mes.ultima) return `<ellipse cx="${x}" cy="278" rx="7" ry="3" fill="#fae3ac"/>`;
  const h = Math.round(37 + 86 * mes.sats / tope);
  const [luz,ramas,brote] = [
    ['#51b69d','#176562','#ace58e'], ['#89be63','#227653','#d2e780'], ['#50adc1','#166074','#a0e2c1'],
  ][i%3];
  const fiesta = i === 11 ? `<path d="M-14-58Q-4-49 15-48M-22-34Q-4-24 23-27" fill="none" stroke="#ffe890" stroke-width="2"/>
    <path fill="#fd704a" d="M-8-57h7v7h-7Zm18 24h7v7h-7Z"/>
    <path fill="#fff4a0" d="M8-52h6v7H8Zm-24 18h7v7h-7Z"/>` : '';
  return `<ellipse cx="${x+2}" cy="278" rx="25" ry="5" fill="#102c44" opacity=".44"/>
    <g class="db-pino" transform="translate(${x} 278) scale(${(.74 + h / 530).toFixed(2)} ${(h / 100).toFixed(2)})">
      <path fill="#542e37" d="M-7 0l4-42h7L7 0Z"/><path fill="#dd843c" d="M-3-23H1V0H-4Z"/>
      <path fill="#112f44" d="M0-100Q6-79 18-66L11-67 23-44 17-46 30-17 16-20 21-11 1-16-19-10-15-18-30-14-16-45-24-41-10-67-17-63Z"/>
      <path fill="${ramas}" d="M0-100 17-68 9-71 22-45 13-49 28-20 10-25 16-16-2-21-18-14-13-22-29-17-12-49-22-45-9-70-17-65Z"/>
      <path fill="${luz}" d="M0-100V-74L-16-65ZM0-68V-55L-22-45-10-67-11-59ZM0-48V-29L-28-17-16-43-17-34Z"/>
      <path fill="${brote}" d="M0-100 9-80-1-86-11-75ZM-11-67-12-62-5-65-18-51ZM-15-42-11-44-15-36-17-30-25-24Z"/>
      <path fill="#102e49" opacity=".55" d="M-11-67 1-73 13-68 5-68 11-57 0-67-8-62ZM-16-46 1-54 16-46 7-47 13-36 0-46-13-39Z"/>
      ${fiesta}
    </g>`;
}

function lucesDelLago(tarde) {
  const noche = `<path fill="#fff3b8" d="M133 20a36 36 0 1 0 38 53q-39 7-38-53Z"/>
    <path fill="#fff3b8" d="m51 16 2 5 6 2-6 2-2 6-2-6-5-2 5-2zm140 22 2 4 4 2-4 1-2 5-1-5-5-1 5-2zm260-19 2 6 6 2-6 2-2 6-2-6-5-2 5-2zm146 14 2 4 5 2-5 1-2 6-2-6-4-1 4-2Z"/>
    <path fill="#ffeac9" d="M18 35h3v3h-3ZM87 13h2v2h-2ZM184 21h3v3h-3ZM221 56h3v3h-3ZM274 14h2v2h-2ZM354 29h3v3h-3ZM406 20h2v2h-2ZM409 55h3v3h-3ZM535 19h3v3h-3ZM632 11h2v2h-2ZM674 24h3v3h-3Z"/>`;
  const dia = `<circle cx="136" cy="67" r="36" fill="#fffadc"/>
    <path d="M186 14 222 0 142 81ZM100 50 64 0H32ZM70 56 0 13V0ZM161 72 230 26 262 22Z" fill="#fffacf" opacity=".24"/>
    <path d="M189 32q6-3 10 3 3-9 12-9M225 49q6-4 9 0 4-6 11-6M218 16q6-2 11 3 4-8 11-8" fill="none" stroke="#335375" stroke-width="2.2" stroke-linecap="round"/>`;
  return `<circle cx="136" cy="65" r="62" fill="#ffcc96" opacity=".17"/>
    <circle cx="136" cy="65" r="46" fill="#ffdb9f" opacity=".31"/>
    ${tarde ? noche : dia}
    <path class="db-nube" fill="${tarde?'#ef9d99':'#fff6da'}" d="M-14 65h127l-13-4q-8-13-24-7-14-27-36-12-14-7-24 9-14-1-30 14ZM371 61h159l-23-5q-17-17-32-7-20-20-39-4-12-6-24 4l-22 3Zm205-17h168V24l-31 9q-24-10-35 0-15-2-20 5Z"/>
    <path fill="#fff3c7" opacity=".83" d="M-2 68h86l-44 3H-2Zm99 6h95l-48 3h-47Zm311-10h129l-59 3h-45Zm229-17h72l-52 3Z"/>`;
}

export function panoramaBosque(meses, tope, fase, tarde) {
  const id = tarde ? 'db-ocaso' : 'db-alba';
  const [alto,bajo,lejos,roca,ladera,lago,orilla,prado] = tarde
    ? ['#24386c','#ffa877','#a06f8f','#393860','#70658e','#496985','#315366','#54867a']
    : ['#42accc','#ffeaab','#8bb5b5','#235477','#568ea2','#4facbb','#1c6765','#94bf75'];
  const fondo = arboleda(0,250,x=>111+x*.16,35,7,3)+arboleda(343,725,x=>191-x*.135,39,6,5);
  const lomas = arboleda(0,123,x=>132+x*.22,47,9,6)+arboleda(587,725,x=>313-x*.27,60,10,3);
  return `<svg class="db-lamina" viewBox="0 0 720 330" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="${id}" x2="0" y2="1">
        <stop offset="0" stop-color="${alto}"/><stop offset=".73" stop-color="${bajo}"/>
        <stop offset="1" stop-color="#ffcb82"/>
      </linearGradient>
    </defs>
    <path fill="url(#${id})" d="M0 0H720V171H0Z"/>
    ${lucesDelLago(tarde)}
    <path fill="${lejos}" d="M0 76 48 63 116 107 178 74 207 96 260 52 306 77 384 91 442 62 486 85 500 74 558 101 636 51 720 99V173H0Z"/>
    <path fill="#ffedc7" d="m151 92 27-18 13 10-13-3-8 7-2-3Zm88-23 21-17 23 12-22-4-4 6-3-4Zm186 2 17-9 14 8-14-3-4 5-1-4Z"/>
    <path fill="${roca}" d="M0 101 90 122 128 112 165 127 192 88 234 109 271 76 286 72 324 26 354 48 371 76 395 78 436 108 475 92 507 119 572 61 590 72 614 67 666 106 720 81V163H0Z"/>
    <path fill="${ladera}" d="M192 88 170 137 118 154ZM324 26 311 71 296 85 303 89 240 146 185 148 271 76 286 72ZM324 26 351 65 352 89 381 132 341 99 333 73ZM411 117 385 132 395 78 411 99ZM572 61 554 103 551 115 488 129ZM614 67 604 99 585 109Z"/>
    <path fill="#fff7df" d="M269 77 285 72 324 26 354 48 371 76 391 78 405 90 378 83 361 69 355 73 344 57 343 65 332 53 319 62 319 52 308 70 305 65 295 74 288 76 277 85ZM540 89 572 61 590 72 614 67 632 81 615 74 606 81 604 77 591 83 572 70 562 83 561 77Z"/>
    <path fill="${bajo}" opacity=".6" d="m324 26-5 25-14 16 4-12-15 14ZM277 84 267 106 244 121Zm43-9-7 28-9 6Zm60 9 12 18-16-9Zm192-23-7 12-16 11Z"/>
    <path fill="${orilla}" d="${fondo} M0 104Q213 169 324 134T720 85V169H0Z"/>
    <path fill="${lago}" d="M0 152H720V243H0Z"/>
    <path fill="${lejos}" d="M217 152h207l-48 15h-23l-25 12-28-7Z"/>
    <path fill="${bajo}" opacity=".67" d="M91 153h123l-58 6 41 2-56 7 24 3-62 4 40-13H96Zm172 6h87l-42 3h-46Z"/>
    <path class="db-brillo" fill="#fff0b9" d="M149 169h75l-45 2h-26Zm-29 10h101l-26 3h-57Zm118 4h36l-20 2Zm48-11h54l-14 2h-23Zm44 20h-38l17-2Z"/>
    <path fill="${orilla}" d="${lomas} M0 123 102 148 140 177H0ZM303 190Q469 124 571 140L720 100V210Z"/>
    <path fill="${prado}" d="M347 173q123-52 222-33l151-36v58l-151-7-75-9Z"/>
    <path fill="#ffc781" d="M472 147q75-19 139 2l-84 7-59 10 23-13-32-2Z"/>
    ${casaDelBosque(fase)}
    <path fill="#583849" d="M0 148h135v9H0ZM11 156h9v38h-9Zm90 0h10v37h-10Z"/>
    <path fill="#f3b578" d="M0 145h136v6H0Z"/>
    <path fill="${orilla}" d="M0 167Q122 171 195 207T387 200Q527 143 720 144V330H0Z"/>
    <path fill="${prado}" d="M0 187Q125 189 213 222T453 211Q604 170 720 179V330H0Z"/>
    <path fill="#163c4b" opacity=".22" d="M0 209Q166 228 286 250T720 198V330H0Z"/>
    <path fill="#194742" d="M0 263Q176 306 410 275T720 257V330H0Z"/>
    <path fill="#eca364" d="M0 322Q185 264 407 300T720 288V308Q557 353 409 320T0 339Z"/>
    <path fill="#ffda91" d="M0 315Q184 270 407 300T720 286V299Q582 343 405 313T0 337Z"/>
    ${meses.map((m,i)=>pinoDelMes(m,i,tope)).join('')}
    <path fill="#102f3d" d="M0 274l34 30 1-12 15 11 18-5 45 32H0ZM720 279l-22 32-16-21-4 25-16-8-67 23h125Z"/>
    <path fill="#348472" d="M5 286l18 8 3 12 5-17 4 22 27 10-43-7Zm711 2-7 21-13 10-16 3 4-13 4 8 6-21 2 16Z"/>
    <path fill="#ffb33f" d="m29 316 6-9 7 8-7 7Zm45 3 5-7 5 6-6 6Zm561-2 7-8 5 9-7 5Zm29-10 7-6 5 8-6 5Z"/>
  </svg>`;
}
