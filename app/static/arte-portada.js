// Un retrato del pequeño para la entrada y la cubierta de privacidad.
// Piezas simétricas en coordenadas locales. El gesto solo depende del foco.
export function osoPortada() {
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
  return `<svg viewBox="0 0 144 114" class="oso-portada" aria-hidden="true" focusable="false">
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
      ${par(mano)}
    </g>
  </svg>`;
}
