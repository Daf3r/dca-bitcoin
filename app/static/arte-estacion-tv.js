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
  </symbol>`;
