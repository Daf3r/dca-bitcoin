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

// En el banco del cronista, el farol de la ruta ilumina las páginas.
// La Sala cambia el prefijo de los degradados al montar su propia lámina.
function farol() {
  return `<defs>
    <radialGradient id="po-resplandor">
      <stop stop-color="#ffd470" stop-opacity=".88"/>
      <stop offset=".43" stop-color="#ffab33" stop-opacity=".38"/>
      <stop offset="1" stop-color="#ff8217" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="po-laton" x2="100%" y2="0%">
      <stop stop-color="#9c542d"/><stop offset=".28" stop-color="#ffe496"/>
      <stop offset=".68" stop-color="#e69a3a"/><stop offset="1" stop-color="#724336"/>
    </linearGradient>
    <linearGradient id="po-vidrio" x2="0%" y2="100%">
      <stop stop-color="#de6721"/><stop offset=".52" stop-color="#ffc33d"/><stop offset="1" stop-color="#fff9ad"/>
    </linearGradient>
  </defs>
  <g transform="translate(54 165)">
    <circle r="72" fill="url(#po-resplandor)"/>
    <ellipse cy="31" rx="84" ry="15" fill="url(#po-resplandor)"/>
    <ellipse cy="36" rx="34" ry="6" fill="#572836" opacity=".7"/>
    <path d="M-20-12Q-24-39-10-46Q0-52 10-46Q24-39 20-12" fill="none" stroke="#35283a" stroke-width="5"/>
    <path d="M-20-12Q-24-39-10-46Q0-52 10-46Q24-39 20-12" fill="none" stroke="url(#po-laton)" stroke-width="2.6"/>
    <path d="M-22 23L-18-19H18L22 23Z" fill="#3c2c38" stroke="#28243a" stroke-width="3"/>
    <path d="M-15-16H15L18 11Q18 20 9 21H-9Q-18 20-18 11Z" fill="url(#po-vidrio)" stroke="#ffd176" stroke-width="1.5"/>
    <path d="M-13-11L-15 9M13-11L15 9" fill="none" stroke="#fff6d8" stroke-linecap="round" stroke-width="2"/>
    <path class="po-llama" fill="#fffde2" d="M0 17Q-11 13-5 3Q-3-1-3-8Q2-4 3 4L6 1Q12 13 0 17"/>
    <path d="M-18-18Q-9-27-8-30H8Q9-27 18-18Z M-21 21H21L27 29V34Q0 40-27 34V29Z" fill="#273245" stroke="#231e32" stroke-width="2"/>
    <path d="M-19-18Q-10-31-4-31L-8-18Z M-16 21H-6L-8 34L-21 32Z" fill="#566076"/>
    <path d="M-23 22Q0 26 23 22M-24 31Q0 37 24 31M-21-17H21M-8-30H8" fill="none" stroke="url(#po-laton)" stroke-linecap="round" stroke-width="4"/>
    <circle cy="-35" r="3.6" fill="none" stroke="#ffc462" stroke-width="2.7"/>
    <path d="M0 25L3 28L0 32L-3 28Z" fill="#ffde78"/>
  </g>`;
}

function luces() {
  const bombillas = [[24,26],[63,37],[105,38],[148,29],[189,15]];
  return `<path fill="none" stroke="#4e3842" stroke-width="2" d="M-8 12Q90 67 220-4"/>
    <g class="po-astros">${bombillas.map(([x,y]) => `<g transform="translate(${x} ${y})">
      <path fill="#43323d" d="M-2-7H2V0H-2Z"/>
      <circle r="11" fill="#ffc353" opacity=".16"/>
      <circle r="6.5" fill="#ffae38" opacity=".48"/>
      <circle r="4" fill="#ffe57d"/><circle r="2.6" fill="#fffee3"/>
    </g>`).join('')}</g>`;
}

function filete() {
  const esquina = '<path d="M3 24Q3 17 10 17Q17 17 17 10Q17 3 24 3 M3 15C2 9 7 3 11 5S10 12 8 9 M17 10Q23 9 24 3"/><circle cx="3" cy="23" r="1.2"/>';
  return `<g stroke-linejoin="round" fill="none" stroke="#ffce66" stroke-width="1.7">
    <path d="M24 3H396M24 221H396M3 24V200M417 24V200"/>
    <path opacity=".7" stroke-width="1" d="M25 6H395M25 218H395M6 25V199M414 25V199"/>
    ${esquina}<g transform="translate(420) scale(-1 1)">${esquina}</g>
    <g transform="translate(0 224) scale(1 -1)">${esquina}</g>
    <g transform="translate(420 224) scale(-1 -1)">${esquina}</g>
  </g>`;
}

function escritorio() {
  return `<path fill="#684038" d="M0 184H420V224H0Z"/>
  <path fill="#c9743d" d="M0 180H420V216H0Z"/>
  <path fill="#ec9d4f" d="M0 180H420V184H0Z M0 188H67L0 191Z M420 195H297L420 198Z M0 214H420V217H0Z"/>
  <path fill="#9a4b2e" d="M0 199H420V200H0Z M248 209H317L263 211Z M381 187H420V189Z M0 209H75L57 211Z"/>
  <g transform="translate(40)">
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
  <path class="po-vapor" fill="none" stroke="#fff5d8" stroke-width="3" opacity=".85" stroke-linecap="round" d="M285 163c5-8-10-12-3-21m14 22c-6-9 9-11 2-20"/>
  </g>`;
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
    <g transform="translate(40)">${cronista(epoca === 'noche', quien)}</g>
    ${escritorio()}
    ${farol()}
    ${filete()}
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

// 108 · Dos vistas del mismo mirador. Los árboles del primer plano ocupan
// los doce meses, no los huecos aleatorios del pinar de fondo.
function casaDelBosque(fase) {
  let casa = fase < 2
    ? '<path d="M-32 0-5-38 23 0Z" fill="#ffc66e"/><path fill="#ad4f37" d="M-5-38 14-35 37 0H20Z"/><path fill="#513844" d="M-16 0-5-23 2 0Z"/>'
    : `<path fill="#a95036" d="M-35-35h74V0h-74Z"/><path fill="#dc834a" d="M-36-33-13-57 10-33V0h-46Z"/>
       <path fill="#683742" d="M16-58h9v26h-9zM-45-29l32-34h39l25 34H5l-18-23-23 23Z"/>
       <path d="M-46-31l32-34h42l5 6h-46l-26 28Z" fill="#fff1ca"/>
       <path d="M-23 0v-25h17V0Z" fill="#483545"/><path fill="#ffd479" d="M-17-42h7v7h-7ZM15-23h15v15H15Z"/>
       <path stroke="#773d37" stroke-width="2" d="M22-23V-8m-7-8h15"/> `;
  if (fase >= 1) casa += '<path d="M-65-17V2m20-19V2m-26-11h33m94-8V2m19-19V2M50-9h31" stroke-width="5" stroke="#89523b"/>';
  if (fase >= 3) casa += '<path d="M-65-34v27m140-27v27" stroke="#65394a" stroke-width="4"/><path fill="#fff4a6" stroke="#eb983d" stroke-width="3" d="M-70-35h10v13h-10ZM70-35h10v13H70Z"/>';
  if (fase >= 4) casa += '<path d="M-91 0v-56" stroke="#523042" stroke-width="5"/><path fill="#ffb63b" d="M-89-56l29 9-29 10Z"/>';
  return `<g transform="translate(517 154)">${casa}</g>`;
}

export function panoramaBosque(meses, tope, fase, tarde) {
  const id = tarde ? 'db-ocaso' : 'db-alba';
  const [alto, bajo, sol, lejos, sombra, agua, tierra] = tarde
    ? ['#354681','#ffac82','#ffe8a0','#8c748d','#413f69','#7287a8','#567e72']
    : ['#53b7cf','#fff0b5','#fffbd7','#7ba8ac','#366785','#65b8bf','#92b064'];
  const pinos = meses.map((m, i) => {
    const x = 30 + i * 60;
    if (!m.ultima) return `<ellipse cx="${x}" cy="278" rx="5" ry="2.6" fill="#e7d399"/>`;
    const h = Math.round(37 + 86 * m.sats / tope);
    const [luz, fondo] = i % 3 === 1 ? ['#72c997','#205a50'] : ['#55ac98','#164750'];
    return `<ellipse cx="${x + 3}" cy="278" rx="24" ry="5" fill="#122c3d" opacity=".31"/>
      <g transform="translate(${x} 278) scale(${(.75 + h / 500).toFixed(2)} ${(h / 100).toFixed(2)})">
        <path fill="#603744" d="M-4 0v-47h8V0Z"/>
        <path fill="${fondo}" d="M0-100l18 36-6-2 12 27-9-2 15 26-30 3-30-3 15-26-9 2 12-27-6 2Z"/>
        <path fill="${luz}" d="M0-100v30l-18 6Zm0 36v19l-24 6 12-27Zm0 25v20l-30 4 15-26Z"/>
        <path fill="#bde295" opacity=".65" d="M0-100-9-73l-9 9Zm-12 34-1 8-11 19Z"/>
      </g>`;
  }).join('');
  return `<svg class="db-lamina" viewBox="0 0 720 330" aria-hidden="true" focusable="false">
    <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${alto}"/><stop offset="1" stop-color="${bajo}"/></linearGradient></defs>
    <path fill="url(#${id})" d="M0 0H720V171H0Z"/>
    <circle cx="147" cy="76" r="54" fill="${sol}" opacity=".24"/><circle cx="147" cy="76" r="39" fill="${sol}"/>
    <path fill="#fff3d2" opacity=".85" d="M-4 54h130l-19-6Q83 24 63 39Q44 14 17 42H-4ZM383 49h136l-18-6q-16-19-36-8-29-23-52 6Z"/>
    <path fill="${lejos}" d="M0 63 106 131 172 93 215 117 294 54 378 113 438 75 542 119 656 51 720 95V186H0Z"/>
    <path fill="${sombra}" d="M0 94 93 151 168 117 221 135 332 38 423 118 459 108 507 135 623 66 677 111 720 87V192H0Z"/>
    <path fill="${lejos}" d="M332 38 296 107 326 93 270 143 221 135ZM623 66 571 132 533 122Z"/>
    <path fill="#fff9df" d="M267 96 332 38 391 90 359 76 351 84 325 63 302 91 302 79ZM582 91 623 66 652 90 630 81 619 90 616 78Z"/>
    <path fill="${agua}" d="M0 168H720V260H0Z"/>
    <path fill="${bajo}" opacity=".75" d="M105 172h107l-49 6h24l-53 6 18 3-44 3 35-11H92ZM264 197h98l-37 3h-58Z"/>
    <path fill="#22485a" d="${arboleda(0,184,x=>168+x*.07,43,9,9)} ${arboleda(578,725,x=>173-x*.035,57,10,3)}"/>
    <path fill="${tierra}" d="M318 190Q486 132 566 150L720 100V214Z"/>
    ${casaDelBosque(fase)}
    <path fill="#215458" d="M0 136Q111 213 325 225Q581 215 720 161V330H0Z"/>
    <path fill="${tierra}" d="M0 207Q166 253 346 240T720 197V330H0Z"/>
    <path fill="#efd394" d="M0 308Q215 255 465 295T720 281V309Q597 346 411 306T0 329Z"/>
    ${pinos}
    <path fill="#20483f" d="M0 287l22 26 10-9 15 16 43 10H0ZM720 305l-19 9-9-15-4 19-37 12h69Z"/>
  </svg>`;
}
