// El álbum de Historia. La ilustración recibe únicamente año y mes. No se
// inyectan en ella importes, comentarios, identificadores ni nombres.
import { cronista } from './arte-osos-poses.js';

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

function escritorio() {
  return `<path fill="#684038" d="M0 184H420V224H0Z"/>
  <path fill="#c9743d" d="M0 180H420V216H0Z"/>
  <path fill="#ec9d4f" d="M0 180H420V184H0Z M0 188H67L0 191Z M420 195H297L420 198Z M0 214H420V217H0Z"/>
  <path fill="#9a4b2e" d="M0 199H420V200H0Z M248 209H317L263 211Z M381 187H420V189Z M0 209H75L57 211Z"/>
  <ellipse cx="154" cy="198" rx="112" ry="15" fill="#60322f" opacity=".75"/>
  <path fill="#78332c" d="M52 207L79 179H222L251 208 155 216H141L52 211Z"/>
  <path fill="#e6b178" d="M58 204L79 176 148 180 216 175 243 207 153 213 141 213 58 208Z"/>
  <path fill="#fff4d4" d="M58 204L76 175Q105 168 148 180Q185 166 218 175L243 204Q186 199 148 210Q119 199 58 204Z"/>
  <path fill="#e6c193" d="M148 180L139 178 144 208 148 210 152 185 168 175Z"/>
  <path fill="#d34a38" d="M119 199L118 219 124 216 130 220 129 199Z"/>
  <path d="M110 184l20 2m-30 3 32 2m-41 3 42 2m27-9 29-5m-29 10 24-4" fill="none" stroke="#ad8565" stroke-width="2.2" stroke-linecap="round"/>
  <path fill="#fff8dd" class="po-hoja" d="M148 180Q185 166 218 175L243 204Q186 199 148 210Z"/>
  <path fill="#fff8ee" stroke="#c6b9b2" stroke-width="3" d="M100 150Q85 140 78 158L74 175Q74 191 96 190L105 178Q115 161 100 150"/>
  <path fill="#edb288" d="M76 181Q75 168 86 164Q100 161 107 172Q113 186 99 191Q84 195 76 181"/>
  <g class="po-escribe">
    <path fill="#efe6df" stroke="#bdaea5" stroke-width="3" d="M190 147Q209 139 223 157Q238 181 212 185L201 169L183 158Z"/>
    <path fill="#482832" d="M183 196L188 183 197 191Z"/>
    <path fill="#ffe0a1" d="M186 191L193 174 206 184 189 194Z"/>
    <path fill="#db5632" d="M193 174L228 123 240 131 206 184Z"/>
    <path fill="#ffc055" d="M195 175L229 124 234 127 200 179Z"/>
    <path fill="#cf3144" d="M228 123L232 118Q242 117 244 126L240 132Z"/>
    <path fill="#fff1d7" d="M226 125L230 120 243 129 239 135Z"/>
    <path fill="#efb78a" d="M200 155Q211 146 224 157Q237 169 223 181Q208 191 198 179Q189 169 200 155Z"/>
  </g>
  <ellipse fill="#783933" cx="292" cy="202" rx="32" ry="5"/>
  <path fill="none" stroke="#ffe2ad" stroke-width="6" d="M305 178q25-1 15 12q-3 4-17 4"/>
  <path fill="#166a68" d="M270 171L273 196Q290 208 306 197L310 171Z"/>
  <path fill="#28968b" d="M289 181L306 178 303 196 289 199Z"/>
  <path fill="#ffe29e" d="M280 194L288 181 292 188 295 185 301 193Z"/>
  <ellipse cx="290" cy="172" rx="20" ry="5.5" stroke="#ffe1ac" stroke-width="3" fill="#603529"/>
  <path class="po-vapor" fill="none" stroke="#fff5d8" stroke-width="3" opacity=".85" stroke-linecap="round" d="M285 163c5-8-10-12-3-21m14 22c-6-9 9-11 2-20"/>`;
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

export function postal(anio, mes) {
  const epoca = mes === 12 ? 'noche' : mes >= 9 ? 'tarde' : mes >= 5 ? 'lluvia' : 'oro';
  const [alto, medio, bajo, agua, fondo, sombra, luz] = tintas[epoca];
  const gradiente = (id, colores) => `<linearGradient id="po-${id}" x2="0%" y2="100%">${colores.map((color, i) => `<stop offset="${i / (colores.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
  return `<svg aria-hidden="true" focusable="false" class="oso-ilu po-lamina" data-epoca="${epoca}" viewBox="0 0 420 224" preserveAspectRatio="xMidYMid slice">
    <defs>${gradiente('cielo', [alto, medio, bajo])}${gradiente('roca', [luz, sombra])}${gradiente('agua', [agua, fondo])}</defs>
    <path fill="url(#po-cielo)" d="M0 0H420V136H0Z"/>
    ${cielo(epoca, 337 + (anio % 4) * 6)}
    ${montes(anio)}
    ${orilla(epoca)}
    ${epoca === 'noche' ? `<path fill="none" stroke="#513c4c" stroke-width="2" d="M-8 12Q90 67 220 -4"/>
      <path class="po-astros" fill="#ffcf60" d="M14 25a4 5 0 1 0 8 0a4 5 0 1 0-8 0M58 36a4 5 0 1 0 8 0a4 5 0 1 0-8 0M101 35a4 5 0 1 0 8 0a4 5 0 1 0-8 0M144 26a4 5 0 1 0 8 0a4 5 0 1 0-8 0M186 11a4 5 0 1 0 8 0a4 5 0 1 0-8 0"/>` : ''}
    ${cronista(epoca === 'noche')}
    ${escritorio()}
  </svg>`;
}
