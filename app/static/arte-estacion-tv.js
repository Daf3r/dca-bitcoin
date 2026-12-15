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
  <symbol id="tv-bitacora" viewBox="0 0 64 64">
    <path fill="#062534" d="M4 48q24-2 28 6 7-7 28-5V18q-18-6-28 2-9-7-28-2Z"/>
    <path fill="#e27b38" d="M2 16v34q19-3 30 5 10-7 30-5V17q-19-5-30 2-16-8-30-3Z"/>
    <path fill="#ffda8f" d="M5 46q18-2 27 6 8-7 27-6V14q-14-5-27 2-14-7-27-3Z"/>
    <path fill="#fff4d4" d="M8 42q14-2 24 6 8-7 24-6V10q-14-4-24 3-12-7-24-3Z"/>
    <path fill="#f5c884" d="M32 13v35l-4-2V11Z"/>
    <path fill="#dd5939" d="M45 9v13l4-3 4 3V9Z"/>
    <path stroke="#a56439" stroke-linecap="round" stroke-width="2.5" fill="none" d="m13 19 11 2m-11 4 11 2m-11 4 7 1"/>
    <path fill="#de8445" d="M35 38l7-11 4 5 3-4 5 8q-12-1-19 2Z"/>
    <path fill="#346660" d="m35 40 8-8 4 4 4-4 4 5q-10 0-20 3Z"/>
    <path fill="#ffbb36" d="m4 8 2 6 6 2-6 2-2 6-2-6-2-2 2-2Z"/>
  </symbol>
  <radialGradient id="tva-luz">
    <stop stop-color="#fff693"/><stop offset=".32" stop-color="#ffc057" stop-opacity=".83"/>
    <stop offset="1" stop-color="#ff9532" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="tva-fondo" x2="0" y2="1">
    <stop stop-color="#2a6078"/><stop offset=".85" stop-color="#79babb"/>
  </linearGradient>
  <symbol id="tv-anden" viewBox="0 0 144 120">
    <path fill="#163341" stroke="#dfa452" stroke-width="2.6" d="M13 105V56C13-13 131-13 131 56V105Z"/>
    <path fill="url(#tva-fondo)" d="M18 91V57C18-8 126-8 126 57V92Z"/>
    <path fill="#ffcf74" d="M23 57a14 14 0 1 1 28 0 14 14 0 1 1-28 0"/>
    <path fill="#4f7183" d="m18 73 23-18 12 7 26-25 19 16 13-18 15 18v42H18Z"/>
    <path fill="#e6ece1" d="m97 54 14-19 12 14-5-2 1 4-8-5-4 7-2-3Z"/>
    <path fill="#ffe599" d="m33 20 1.3 5 5 1.5-5 1.4-1.3 5-1.5-5-5-1.4 5-1.5ZM94 13l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
    <path fill="#1d4a50" d="m4 88 10-23h-5l9-21 9 21h-4l10 23h-6l6 12H4l6-12Zm107-1 10-23h-5l9-20 8 20h-4l10 23h-6l6 13h-28l6-13Z"/>
    <path fill="#103439" d="m13 101 10-20h-5l10-21 9 21h-4l11 20zm81 0 11-22h-5l8-18 10 18h-4l10 22Z"/>
    <path fill="#10323d" d="M33 105c0-39 63-53 72 0"/>
    <path fill="#158b8b" d="M38 105c0-38 56-47 62 0Z"/>
    <path fill="#ffd682" d="M57 80h17l-8 23Z"/>
    <path fill="#eb6240" d="m56 78 17 4-5 6 2 9-5 6-4-6 2-9Z"/>
    <path fill="#0d575f" d="m36 83 17-9 10 29-16-10 5-4Zm60-1L79 74l-10 29 16-10-4-5Z"/>
    <path fill="#d9925d" d="M30 47a12 12 0 1 1 18-14l38-1a12 12 0 1 1 17 15Z"/>
    <path fill="#fff3dc" d="M29 46a11 11 0 1 1 16-13l42-1a11 11 0 1 1 15 14Z"/>
    <path fill="#d58d75" d="M32 44a6 6 0 1 1 9-8l50-1a6 6 0 1 1 9 9Z"/>
    <path fill="#eeb788" d="M30 58c-2-46 70-53 72-3 7 41-77 46-72 3"/>
    <path fill="#fff6e4" d="M31 55C30 11 99 9 101 54c4 40-75 43-70 1"/>
    <path fill="#ffe4be" d="M49 66c0-18 33-19 34 0 0 15-33 16-34 0"/>
    <path fill="#fa9471" d="M36 63a6 3 0 1 0 12 0 6 3 0 1 0-12 0m48 0a6 3 0 1 0 12 0 6 3 0 1 0-12 0"/>
    <g fill="#34212a">
      <ellipse cx="50" cy="54" rx="4.1" ry="4.6"/><ellipse cx="82" cy="54" rx="4.1" ry="4.6"/>
      <path d="M59 59c0-5.7 14-5.7 14 0-1 6-12 7-14 0"/>
      <path fill="none" stroke="#34212a" stroke-width="2.6" stroke-linecap="round" d="M66 63v3m-8 0q4 6 8 0 4 6 8 0"/>
    </g>
    <path fill="#fff" d="M48 53a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0m32 0a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 1 0-2.8 0m-16 5q1-2 5-1-2 2-5 1"/>
    <path fill="#113447" stroke="#0d3545" stroke-width="1.8" d="M39 35Q20 18 65 12q48 3 28 23l-1 6q-28-3-51 0Z"/>
    <path fill="#20818b" d="M39 28Q30 17 66 13q33 1 28 14-25-6-55 1"/>
    <path fill="#f3ad4b" d="M39 31q28-7 55-1v5q-27-6-55 1"/>
    <path fill="#084052" stroke="#184354" stroke-width="2" d="M40 39q24-7 52-1-9 8-26 6-15 1-26-5"/>
    <path stroke="#ffe2a2" stroke-width="1.9" fill="none" d="M47 40q22 8 39-1"/>
    <circle cx="66" cy="27" r="8" fill="#ffce77" stroke="#974e23" stroke-width="1.4"/>
    <path fill="#8b421e" d="m59 30 5-6 2 2 3-4 5 8Z"/>
    <path fill="#f1bb82" d="M31 99a10 10 0 1 1 20-1 10 10 0 1 1-20 1m55-9a10 10 0 1 1 20-1 10 10 0 1 1-20 1"/>
    <path fill="#fff3d9" d="M32 96a9 9 0 1 1 18 0 9 9 0 1 1-18 0m55-9a9 9 0 1 1 18 0 9 9 0 1 1-18 0"/>
    <path fill="none" stroke="#ffc15e" stroke-width="3" d="M100 78V67a10 10 0 0 1 20 0v11"/>
    <path fill="#77362a" stroke="#ffb442" stroke-width="2.3" d="M99 76h22l-2 22h-18Z"/>
    <path fill="#ffe487" d="m102 78 2 17h12l2-17Z"/>
    <path fill="#ffb04a" d="m94 76 12-10h8l12 10zm2 26 5-6h18l5 6Z"/>
    <circle fill="url(#tva-luz)" cx="110" cy="86" r="26"/>
    <path fill="#fffddd" d="m110 75 2 8 6 3-6 2-2 9-2-9-6-2 6-3Z"/>
    <path stroke="#0b2b34" stroke-width="9" stroke-linecap="round" d="M7 107h130"/>
    <path stroke="#d49250" stroke-width="4" stroke-linecap="round" d="M8 104h128"/>
    <path stroke="#ffe1a0" stroke-width="1.6" d="M9 102h126"/>
  </symbol>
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
  <symbol id="tv-arropados" viewBox="0 0 344 156">
    <defs>
      <g id="tv-cachorro">
        <path fill="#96644b" stroke="#dba875" stroke-width="5" d="M-47-25a14 14 0 1 0 28 0 14 14 0 1 0-28 0m66 0a14 14 0 1 0 28 0 14 14 0 1 0-28 0"/>
        <path fill="currentColor" stroke="#ce976d" stroke-width="2" d="M-47 5C-47-53 45-55 47 5Q48 40 0 40T-47 5Z"/>
        <path fill="#fff2d9" d="M-28 19Q-28 4 0 6T28 19Q27 36 0 36T-28 19"/>
        <path fill="#e68e67" d="M-41 12a7 3 0 1 0 14 0 7 3 0 1 0-14 0m68 0a7 3 0 1 0 14 0 7 3 0 1 0-14 0"/>
        <path fill="none" stroke="#352334" stroke-width="3.6" stroke-linecap="round" d="M-28 3q6 7 13 0m30 0q7 7 13 0m-37 16q4 4 9-2 5 6 9 2M0 17v-4"/>
        <path fill="#392938" d="M-7 10q7-6 14 0 0 4-7 5-7-2-7-5Z"/>
      </g>
    </defs>
    <path fill="#485d7a" d="M16 81Q-4 17 50 33Q98 31 146 8L215 18Q278 36 303 33Q344 29 329 90Z"/>
    <path fill="#344666" d="M18 61Q44 39 96 48Q134 10 191 21L270 45Q302 37 328 69L312 109H38Z"/>
    <use href="#tv-cachorro" transform="translate(172 57) scale(1.26)" color="#f5daba"/>
    <use href="#tv-cachorro" transform="translate(77 73) rotate(-11)" color="#ffd89e"/>
    <use href="#tv-cachorro" transform="translate(265 75) rotate(11) scale(.94)" color="#ffe6ba"/>
    <path fill="#376884" d="M19 103Q3 66 37 85Q84 112 130 86Q170 65 209 87Q257 112 312 82Q343 70 320 117L309 139Q161 161 32 141Z"/>
    <path fill="none" stroke="#72aeb4" stroke-width="9" stroke-linecap="round" d="M22 87Q84 112 130 87Q171 69 213 89Q267 112 320 85"/>
    <path stroke="#e4b371" fill="none" stroke-width="3" d="M31 112l14 14 18-11 16 16 15-14 16 13 21-21 14 13 27-26 26 26 14-13 22 21 16-13 15 14 17-15 17 10 14-14M55 137Q192 146 286 137"/>
    <path fill="#ffcf86" d="M172 107l12 12-12 12-12-12Zm-92 2 5 6-5 6-6-6Zm186 0 6 6-6 6-6-6Z"/>
    <path fill="#f9d3a5" stroke="#d29371" stroke-width="2" d="M107 90a11 9 0 1 0 22 0 11 9 0 1 0-22 0M213 90a11 9 0 1 0 22 0 11 9 0 1 0-22 0"/>
    <path fill="#fdcc74" d="M44 7l3 8 7 2-7 2-3 8-2-8-7-2 7-2Zm244 3 2 5 5 2-5 2-2 5-2-5-5-2 5-2ZM13 34l2 4 5 2-5 2-2 5-2-5-4-2 4-2Z"/>
  </symbol>`;
