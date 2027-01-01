// Metros, con el valle hacia +z. La borda y la ruta siguen la planta de La flota.
export const TAU = 2 * Math.PI;
export const RAD = Math.PI / 180;
export const tope = x => Math.min(1, Math.max(0, x));
export const mezcla = (a, b, t) => a + (b - a) * t;
export function paso(a, b, x) {
  const u = tope((x - a) / (b - a));
  return u * u * (3 - 2 * u);
}
export function semilla(s) {
  return () => (s = Math.imul(s, 1664525) + 1013904223 >>> 0) / 4294967296;
}
const angosta = x => 1 - 0.46 * tope((x - 31) / 30) ** 2;
const perfil = a => 1 + 0.04 * Math.sin(2 * a + 5) + 0.04 * Math.sin(3 * a + 10.5) + 0.03 * Math.sin(5 * a + 16.5);
export function cubierta(x) {
  const u = (x - 31) / 30;
  return 37 + 3.4 * Math.max(0, u) ** 2.2 + 1.7 * Math.max(0, -u) ** 2.4;
}
export function radio(x, z) {
  const u = (x - 31) / 30, v = (z + 9) / (16 * angosta(x));
  return Math.hypot(u, v) / perfil(Math.atan2(v, u));
}
export function borde(a, r = 1) {
  const k = perfil(a) * r, x = 31 + 30 * Math.cos(a) * k;
  return [x, -9 + 16 * angosta(x) * Math.sin(a) * k];
}
const puntas = [[27.6, -10, 19, 14, 20, 1.15], [47, -8, 13, 10, 11, 1.2],
  [37.5, -7, 9, 9, 15, 1.05], [18, -11, 9, 9, 13, 1.05]];
export function fondo(x, z, r = 1-radio(x,z)) {
  let h = 0;
  for (const [a, b, u, v, s, p] of puntas) {
    const d = Math.hypot((x - a) / u, (z - b) / v);
    if (d < 1) h = Math.max(h, s * (1 - d) ** p);
  }
  return cubierta(x) - 1.5 - 3.4 * tope(r / 0.3) - h * paso(0, 0.22, r);
}
function en(g, h, sale = 0.5) {
  const a = g * RAD;
  let x = 31, z = -9;
  for (let i = 0; i < 9; i++) {
    const k = 1 - 0.87 * tope((h - cubierta(x)) / 10) ** (1 / 0.86);
    x = 31 + Math.cos(a) * (30 * k + sale);
    z = -9 + Math.sin(a) * (16 * angosta(x) * k + sale);
  }
  return [x, h, z];
}
export const MUELLE = [[-2, 9.9, 37.4], [1.6, 9.9, 33], [6.8, 9.9, 29.2], [11.6, 10, 25.8], [12, 10.7, 22.8]];
export const SALTO = [[15.4, 27.5, 16.6], [23, 32.6, 13.6], [30.4, 37.8, 9.4]];
export const RUTA = [SALTO[2], en(98, 38.4), en(112, 38.9), en(126, 39.4), en(140, 39.9),
  en(154, 40.4), en(166, 40.9), en(164, 41.5, 0), en(150, 42, 0.2), en(134, 42.5),
  en(116, 43), en(98, 43.4), en(80, 43.8), en(62, 44.2), en(46, 44.6), en(34, 45.2, 0.2),
  en(48, 45.8, 0), en(70, 46.3, 0.2), [32.4, 47.2, -9.2]];
export const ARROYO = [[41.6, -2.4], [40.9, -0.8], [40.2, 1], [40.4, 2.8], [40.7, 4.4], [40.5, 5.6]];
export const MASTIL = [29.6, 46, -14.6];
export const EJE = [9.4, 55.7, -11];
export const BAUPRES = [66.4, 45.6, -9.4];
export const POPA = [-2.1, 40.3, -9.2];

// El corte de la loma deja lugar para los pisos y sus zócalos. Centro, ancho y fondo.
export const PISOS = {
  molino: [9.4,40.4,-13.2,4.8,4],
  lectura: [47.9,43,-11.1,7.2,6.4],
  cocina: [50.4,41.8,-4.2,5.2,4],
  comedor: [50.4,41.08,2.45,12.1,6.5],
  dormitorioCoral: [43.92,42.5,-1.38,3.424,3.092],
  dormitorioLila: [54.7,40.95,-9.35,3.8,3.5],
  huerto: [35.8,40.1,4.35,8.2,4.5],
  patio: [21,43.8,-13.6,8.4,5.8],
  pesas: [15.5,40,-18.5,5,4],
  hamaca: [14,42.6,-7.65,5.1,2.7],
  cartas: [37.48,44.9,-14.03,6.1,4.41],
  timon: [36.65,47.219,-9.4,4.3,3.5],
  mastil: [29.6,46,-14.6,3.2,3.2],
  cumbre: [32.4,47.2,-9.6,6.6,6.6],
};
const cortes = Object.values(PISOS);
export const distancia = (x,z,[u,,v,w,d]) => Math.max(Math.abs(x-u)-w/2,Math.abs(z-v)-d/2);
export function libre(x,z,r,d = tramo(x,z)[0]) {
  return d > 1.37+r && cortes.every(c => distancia(x,z,c)>r) &&
    ARROYO.every(([a,b]) => Math.hypot(a-x,b-z)>1+r);
}
// Vectores y cotas de cada tramo se calculan una sola vez.
const tramos = RUTA.slice(1).map(([x,h,z],i) => {
  const [a,y,b] = RUTA[i], dx = x-a, dz = z-b;
  return { a,y,b,dx,dz,dh:h-y,k:1/(dx*dx+dz*dz) };
});
function tramo(x,z) {
  let cerca = 100, h = 0;
  for (const p of tramos) {
    const a = x-p.a, b = z-p.b;
    if (Math.abs(a)>9 || Math.abs(b)>9) continue;
    const t = tope((a*p.dx+b*p.dz)*p.k);
    const d = (a-t*p.dx)**2+(b-t*p.dz)**2;
    if (d < cerca) { cerca = d; h = p.y+p.dh*t; }
  }
  return [Math.sqrt(cerca),h];
}
export function suelo(x,z,r = radio(x,z),pintar) {
  let y = cubierta(x)+10*tope((1-r)/.87)**.86;
  y += Math.sin(x*1.36+z)*Math.sin(z*.86-x*.45)*.17;
  let sombra = 1;
  for (const c of cortes) {
    const d = Math.max(Math.abs(x-c[0])-c[3]*.5,Math.abs(z-c[2])-c[4]*.5);
    if (d > 1.5) continue;
    const nivel = c[1]-.33-.14*Math.max(0,d);
    const u = paso(-.08,1.5,d);
    const alzar = .66*(1-paso(.82,1,r));
    y = mezcla(Math.min(nivel,Math.max(y,Math.min(y+alzar,nivel-.46))),y,u);
    sombra = Math.min(sombra,.614+.386*u);
  }
  const [d,h] = tramo(x,z);
  const cartas = distancia(x,z,PISOS.cartas);
  if (cartas < 1.12) y = Math.min(y,44.41+2.5*paso(.27,1.12,cartas));
  const patio = distancia(x,z,PISOS.patio);
  if (patio < 2.26) y = Math.min(y,43.415+3.43*paso(.581,2.26,patio));
  if (d < 2.6) y = mezcla(Math.min(y,h-.38),y,paso(1.1,2.6,d));
  if (pintar) pintar(paso(.9,2.1,d),sombra);
  return y;
}
export function distanciaALaSenda(x,z) {
  return tramo(x,z)[0];
}
export function frente(x,y) {
  let a = -9, b = 12;
  for (let i = 0; i < 16; i++) {
    const z = (a+b)*.5;
    if (radio(x,z) < 1 && fondo(x,z) <= y) a = z;
    else b = z;
  }
  return (a+b)*.5;
}
