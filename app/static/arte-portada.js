// Un retrato del pequeño para la entrada y la cubierta de privacidad.
// Piezas simétricas en coordenadas locales. El gesto solo depende del foco.
export function osoPortada(luz = false) {
  const par = (pieza) => pieza + `<g transform="translate(144 0) scale(-1 1)">${pieza}</g>`;
  const oreja = `<circle fill="#c68f73" cx="30" cy="26" r="18"/>
    <circle fill="#fff0d6" cx="30" cy="24" r="17"/>
    <circle fill="#e6987f" cx="31" cy="25" r="11"/>
    <path fill="#b35847" d="M21 27Q20 12 33 16L39 21Q27 16 21 27"/>`;
  const ojo = `<g class="op-ojo" fill="#382023">
    <ellipse cx="47" cy="54" rx="7.7" ry="9"/>
    <path fill="#965037" d="M42 57Q47 62 53 56Q48 67 42 57"/>
    <circle fill="#fff" cx="45" cy="51" r="2.7"/><circle fill="#fff6be" cx="51" cy="55" r="1.1"/>
  </g>`;
  const mano = `<g class="op-mano">
    <path class="op-brazo" fill="#d69d79" d="M13 113C11 122 8 141 22 158H42L55 111Z"/>
    <path class="op-brazo" fill="#f5cb9b" d="M14 109Q15 151 32 156L48 111Z"/>
    <path fill="#cb8860" d="M13 116C12 98 15 84 29 83S54 98 56 116Z"/>
    <path fill="#f5cb9b" d="M14 114C15 96 18 85 32 85S52 99 53 114Z"/>
    <path fill="#ffefd3" d="M16 110Q15 77 40 88Q25 92 23 114H16"/>
    <path fill="#af6148" d="M26 103C28 94 40 95 42 104Q42 109 35 108Q24 110 26 103"/>
    <path fill="#d67b61" d="M25 97a2.7 3 0 1 1 0-6 2.7 3 0 0 1 0 6m8-3a2.6 3 0 1 1 0-6 2.6 3 0 0 1 0 6m8 3a2.7 3 0 1 1 0-6 2.7 3 0 0 1 0 6"/>
  </g>`;
  return `<svg viewBox="${luz ? '-61 0 220 114' : '0 0 144 114'}" class="oso-portada" aria-hidden="true" focusable="false">
    ${luz ? equipaje() : ''}
    <path fill="#123d4e" d="M17 114Q20 68 72 68T127 114Z"/>
    <path fill="#2b8190" d="M31 114Q47 89 76 92T122 114Z"/>
    <path fill="#b73327" d="M85 93Q101 91 113 96L120 114H97Z"/>
    <path fill="#ed5929" d="M24 77Q66 93 116 74Q124 97 74 104Q23 102 24 77Z"/>
    <path fill="#ffac39" d="M24 78Q70 89 117 74Q92 111 26 91Z"/>
    <path fill="none" stroke="#ffe58a" stroke-width="4" d="M66 93L69 102M76 92L79 101"/>
    <g class="op-cabeza">
      ${par(oreja)}
      <path fill="#c07c5a" d="M19 54C20 26 40 12 61 11L59 5L72 9L81 5L79 10Q122 15 125 54Q129 93 72 95Q15 94 19 54Z"/>
      <path fill="#f7c594" d="M19 51C23 23 42 12 61 10L59 4L72 8L81 4L80 9Q121 12 125 52Q127 90 72 91Q15 91 19 51Z"/>
      <path fill="#ffebc7" d="M20 50Q24 16 61 10L59 4L72 8L81 4L80 9Q111 13 119 40Q126 68 101 79Q65 90 32 73Q19 67 20 50Z"/>
      <path fill="#fff8df" d="M22 48Q24 17 61 10L59 4L72 8L81 4L80 9Q97 10 106 21Q83 13 76 21L66 15L65 21Q36 21 22 48Z"/>
      ${par(`<ellipse fill="#fdab85" cx="36" cy="65" rx="10" ry="5"/>
        <path fill="#975833" d="M40 40Q43 32 51 37L49 39Q45 37 40 40"/>`)}
      ${par(ojo)}
      <path fill="#fff9e3" d="M51 70C50 47 93 47 93 70C91 88 53 88 51 70Z"/>
      <path fill="#412229" d="M61 61Q62 54 72 55Q83 54 83 61Q79 68 72 68Q64 67 61 61Z"/>
      <ellipse fill="#9d6862" cx="69" cy="58" rx="5" ry="1.6"/>
      <path fill="none" stroke="#56272c" stroke-width="2.6" stroke-linecap="round" d="M72 66V72M62 71Q65 78 72 72Q79 78 82 71"/>
      ${luz ? '' : par(mano)}
    </g>
    ${luz ? bienvenida() : ''}
  </svg>`;
}

// En la entrada el pequeño apoya el farol en el alféizar. Al pedir la
// contraseña lo suelta para cubrirse los ojos. Ningún gesto depende de las letras.
function bienvenida() {
  const pata = `<g class="op-mano">
    <path class="op-brazo" fill="#185361" stroke="#103c44" stroke-width="3" d="M16 104Q6 128 25 158H43L56 108Z"/>
    <path fill="#d28a5e" d="M10 103C10 72 59 72 58 104Q57 116 45 114Q38 118 32 115Q25 117 21 114Q10 115 10 103Z"/>
    <path fill="#ffdda9" d="M11 101C11 72 58 73 56 102Q55 113 45 111Q38 116 32 113Q26 115 21 112Q11 112 11 101Z"/>
    <path fill="#fff6dc" d="M12 102C12 76 49 73 55 97Q29 85 12 102"/>
    <path stroke="#dc9162" fill="none" stroke-width="2.5" stroke-linecap="round" d="M21 113l1-10m10 10 1-11m12 10 1-8"/>
  </g>`;
  return `<path class="op-manga" fill="#1d6969" stroke="#153e47" stroke-width="3" d="M37 98Q29 82 14 75L-7 51L-31 61Q-14 107 37 114Z"/>
    <g transform="translate(-27 89)">
      <defs>
        <radialGradient id="op-ambar">
          <stop stop-color="#ffffa4"/><stop offset=".48" stop-color="#ffca43" stop-opacity=".5"/>
          <stop offset="1" stop-color="#ff9921" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <circle r="44" fill="url(#op-ambar)"/>
      <path fill="none" stroke="#633622" stroke-width="5" d="M-16-10Q-17-37 0-36T16-10"/>
      <path fill="none" stroke="#fbb343" stroke-width="2" d="M-16-10Q-17-37 0-36T16-10"/>
      <path fill="#172936" stroke="#302132" stroke-width="2" d="M-17-11L-7-19H7L17-11L20 15L24 20V23H-24V20L-20 15Z"/>
      <path fill="#f78c1d" stroke="#ffd974" stroke-width="2" d="M-12-10H12L14 9Q14 14 0 14T-14 9Z"/>
      <path fill="#ffeb78" d="M-9-8H9L11 10H-11Z"/>
      <path class="op-luz" fill="#fffce6" d="M0 12Q-11 8-2-6L2 3L5 0Q10 9 0 12Z"/>
      <path fill="none" stroke="#f6ae3c" stroke-width="2.8" stroke-linecap="round" d="M-16-11H16M-21 18Q0 22 21 18M-7-19H7"/>
      <path fill="#fff3a8" d="M-24-4l2 6 6 1-6 1-2 6-1-6-6-1 6-1Z"/>
    </g>
    <g class="op-izq">${pata}</g><g transform="translate(144) scale(-1 1)">${pata}</g>`;
}

function equipaje() {
  return `<path fill="#247253" d="M114 111q40-5 43-33-14 4-18 13 16-25 2-35l-10 32 3-12Z"/>
    <path fill="#e59041" stroke="#7b4329" stroke-width="3" d="M98 105L102 66Q118 60 135 70T138 112Z"/>
    <path fill="#813f21" d="M103 73Q151 56 143 94Q141 105 128 107V92Z"/>
    <path fill="#fca84c" d="M128 94c-11-26 21-27 11-3q-4 8-8 1t6-9q-11 16 1 8 6-11-3-14-12 3-7 17"/>
    <path fill="#654028" d="M102 74L112 68L133 100L124 106Z"/>
    <path fill="#ffd17b" d="M138 46l3 6 8 2-8 2-3 8-1-8-8-2 8-2Z M-7 18l3 10 10 2-10 3-3 11-3-11-10-3 10-2Z M5 5l2 5 6 1-6 2-2 6-2-6-5-2 5-1Z"/>
    <path fill="#25715c" d="M-34 114Q-62 114-59 90Q-47 90-34 114M106 114Q141 92 157 100Q134 113 106 114"/>
    <path fill="#e4b65b" d="M-51 112L-60 109L-53 106L-56 100L-48 104ZM137 109l7-7 1 5 7 1-6 5Z"/>`;
}
