// (838, 874) El lado apagado de la luna (cielo.js: `LADO`). El resplandor es más fuerte en el centro del disco y ese lado salía más claro que el cielo, como un plato gris:
// se le quita lo que tiene de más ahí adentro y queda del tono de alrededor. Lo trae cada mapa en `MAR.luna`.
export const LUNA_APAGADA = 'max(liso - uHalo*uHaloF*(1. - uGris*.8)*(.25 + .75*(.5 - .5*cos(6.2832*uFase)))*(.5*(exp(-a*9.) - exp(-uAstroR*9.)) + .38*(exp(-a*a*140.) - exp(-uAstroR*uAstroR*140.)) + .035), 0.)';
