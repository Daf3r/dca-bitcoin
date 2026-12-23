// Las fotos del valle en 3D que ilustran las tarjetas (campamento 443). Son `foto-*.webp`, hechas con `valle3d/postales.mjs`. La imagen la
// pone la hoja de estilos (`.foto-…`), que es donde el servidor le añade su versión; así cada una se pide solo cuando su tarjeta se ve.

/** `encima` se dibuja sobre la foto, en las medidas de `medida`; `cuadra` es su `preserveAspectRatio`, si la foto se recorta (y el mismo lado va en
 * `background-position`). @param {string} cual @param {[number, number]} medida @param {string} [clase] @param {string} [dice] @param {string} [encima] @param {string} [cuadra] */
export const foto = (cual, [an, al], clase = '', dice = '', encima = '', cuadra = 'xMidYMid slice') =>
  `<svg class="foto foto-${cual}${clase && ` ${clase}`}" viewBox="0 0 ${an} ${al}" preserveAspectRatio="${cuadra}" ${dice ? `role="img" aria-label="${dice}"` : 'aria-hidden="true"'} focusable="false">${encima}</svg>`;
