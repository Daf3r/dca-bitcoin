// 357 · Sellos de la estación. Solo se descargan al entrar en pantalla grande.
// Cada vagón comparte el mismo dibujo, incluidos sus reflejos y sus ruedas.
export const grabados = `
  <symbol id="tv-vagon" viewBox="0 0 50 40">
    <path fill="#102936" d="M1 28h48v6H1z"/>
    <path fill="#ffc067" d="m10 14 12-6 12 6v13H10z"/>
    <path fill="#ffe0a7" d="m10 14 12-6 12 6-12 6z"/>
    <path fill="#c26938" d="M22 20l12-6v12H22z"/>
    <path fill="#94e6da" d="m26 15 7-4 9 4v10H26z"/>
    <path fill="#ebfff4" d="m26 15 7-4 9 4-8 4z"/>
    <path fill="#287d80" stroke="#092931" stroke-width="2" d="M5 19h40l-2 12H7z"/>
    <path fill="#62c4b4" d="M6 20h37l-1 5H7z"/>
    <path fill="none" stroke="#ffe4ad" stroke-width="2" d="M4 19h42M11 22v7m8-7v7m12-7v7m8-7v7"/>
    <path fill="#ffb261" d="M5 30h40v2H5z"/>
    <path fill="#f5ca83" stroke="#102b34" stroke-width="3.3" d="M18 34a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0m23 0a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0"/>
  </symbol>
  <symbol id="tv-locomotora" viewBox="0 0 50 40">
    <path fill="#152a36" stroke="#152a36" stroke-linejoin="round" stroke-width="3" d="M4 31h43v-2h-3V7h3V4H24v3h2v10h-8v-4h1V9H9v4h2v5H7v10z"/>
    <path fill="#ff7c32" d="M10 18h18V8h15v21H8z"/>
    <path fill="#ffd36a" d="M7 19h20v4H7zm5-7h5v7h-5zm-3-2h11v3H9zm15-6h23v3H24z"/>
    <path fill="#255063" d="M30 10h11v10H30z"/>
    <path fill="#fff3d8" d="M31 15a2 2 0 1 1 2-3q3-2 5 0a2 2 0 1 1 2 3q1 5-4 5t-5-5"/>
    <path stroke="#502538" stroke-linecap="round" stroke-width="1.7" d="M34 15v.4m4-.4v.4M36 17h.1"/>
    <path fill="none" stroke="#fff2b4" stroke-width="2.2" d="M12 18v10m10-10v10m-15 1h38"/>
    <path fill="#ff6736" d="M8 26 1 35h10z"/>
    <path fill="#fff7ae" d="M9 22a3.6 3.6 0 1 1-7.2 0A3.6 3.6 0 0 1 9 22"/>
    <path fill="#ffb357" stroke="#132730" stroke-width="3.4" d="M21 34a4.3 4.3 0 1 1-8.6 0 4.3 4.3 0 0 1 8.6 0m21-2a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0"/>
    <path fill="none" stroke="#fff2bd" stroke-width="2.4" d="m16.7 34 19-2"/>
  </symbol>
  <radialGradient id="tva-luz">
    <stop stop-color="#fff693"/><stop offset=".32" stop-color="#ffc057" stop-opacity=".83"/>
    <stop offset="1" stop-color="#ff9532" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="tva-fondo" x2="0" y2="1">
    <stop stop-color="#2a6078"/><stop offset=".85" stop-color="#79babb"/>
  </linearGradient>
  <symbol id="tv-paisaje" viewBox="0 0 1440 220" preserveAspectRatio="none">
    <path fill="#4b9d99" opacity=".2" d="M0 35l50 32 62-34 26 22 30 4 81 73 32-12 35 27 54-55 38 33 21-11 47 43 22-12 50 20 141 9 170-15 44-19 43 7 78-51 30 18 32-15 31 10 46-52 22 18 47-45 72 43 68-62 68 28v183H0Z"/>
    <path fill="#8bc5b0" opacity=".19" d="M65 58l47-25 26 22 30 4 29 27-42-17-9 9-30-29-3 16-15-9-30 11Zm1125 13 23-14 22 18 47-45 47 28-52-13-4 25-7-8-18 23-16-1-16-12-14 9Zm145 30 37-80 68 28v17l-59-27-5 26-8-6-8 9Z"/>
    <path fill="#419090" opacity=".22" d="M0 102l60-14 92 38 46-21 104 45 49-7 75 24 133 10 149 22 99-26 114-14 101-27 54 19 110-39 82-17 85 21 87-47v161H0Z"/>
    <path fill="#0c4855" opacity=".6" d="M0 89q95 33 115 18l88 24 34 22 93 4 62 35 188-14 176 16 119-5 122-21 118-8 113-12 92-41 67 11 53-14v116H0Z"/>
    <path fill="#0c3340" d="M0 131q38-11 99 10l66-8 150 17 64 20 38 24 211 24-67 2H0ZM1440 124l-137 16-41-9-149 42-158 47h485Z"/>
    <g fill="#092834">
      <defs><path id="tv-abeto" d="M0 0l-8 26 4-2-11 23 6-3-12 26 10-5-13 29 21-5v14h6V89l21 5-13-29 10 5-12-26 6 3L4 24l4 2Z"/></defs>
      <use href="#tv-abeto" transform="translate(6 24) scale(1.26)"/>
      <use href="#tv-abeto" transform="translate(49 68) scale(.88)"/>
      <use href="#tv-abeto" transform="translate(80 92) scale(.72)"/>
      <use href="#tv-abeto" transform="translate(112 46) scale(1.2)"/>
      <use href="#tv-abeto" transform="translate(157 88) scale(.78)"/>
      <use href="#tv-abeto" transform="translate(209 104) scale(.68)"/>
      <use href="#tv-abeto" transform="translate(244 88) scale(.92)"/>
      <use href="#tv-abeto" transform="translate(276 124) scale(.62)"/>
      <use href="#tv-abeto" transform="translate(365 128) scale(.54)"/>
      <use href="#tv-abeto" transform="translate(1096 149) scale(.47)"/>
      <use href="#tv-abeto" transform="translate(1134 122) scale(.7)"/>
      <use href="#tv-abeto" transform="translate(1198 92) scale(.84)"/>
      <use href="#tv-abeto" transform="translate(1232 84) scale(.98)"/>
      <use href="#tv-abeto" transform="translate(1262 121) scale(.53)"/>
      <use href="#tv-abeto" transform="translate(1312 48) scale(1.4)"/>
      <use href="#tv-abeto" transform="translate(1368 63) scale(.98)"/>
      <use href="#tv-abeto" transform="translate(1426 14) scale(1.56)"/>
      <path d="M0 146q98-21 214 13l85 5 138 38 162 18H0ZM1440 131l-133 28-128 12-128 22-196 27h585Z"/>
    </g>
    <path fill="none" stroke="#eab474" stroke-linecap="round" stroke-width="3" opacity=".65" d="M234 144h.7m28 5h.8m14-2h.8m42 6h.8m9-1h.8m27 6h.8m18-2h.8m12 8h.8m13 2h.8m41 8h.8m610-21h.8m20-2h.8m60-26h.7m10 2h.7m24 12h.7m40-8h.7m103-29h.7m68-14h.7"/>
    <path fill="#6fa5a4" opacity=".24" d="M566 187h257l61 3-101 2-26 3 137 1-60 4H670l36-4-77-4Zm-1 19h121l19 3h-81Zm200 6h155l-60 3h-88Z"/>
  </symbol>
`;
