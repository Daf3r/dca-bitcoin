// ── El pueblo de los pinares (boceto 56): las casas de hoy, de tablas oscuras y paños claros, con el techo curvo. ──
const MADERO = ['#4b3026', '#5a3a2b', '#3f281f'], PANO = '#f2e3c4', TECHO_P = /*TECHO*/['#2f7f78', '#256c69', '#3b9087'], FILO_P = /*FILO*/'#1c5152', ORO = '#e8b24a';
export function tejado(m, w, d, alto, { a = 0.7 } = {}) { m.en({ y: 0.12 }, () => aguaCurva(m, w, d, alto * 1.12, { a: a + 0.1, punta: 0.5, nx: Math.max(8, Math.round(w * 1.7)) })); }
