// Mira cómo se mueven los osos, sin el valle: una plaza lisa con rayas a cada metro, para ver si un pie resbala (640).
//   node tiras.mjs hoja.png nada --quien panadera --desde 4 --cada 0.1 --n 12     una tira de cuadros
//   node tiras.mjs clip.mp4 posada --quien jose --desde 26 --dura 6               un clip corto
//   … --contra <carpeta fuente>     lo mismo con el código de antes, encima (o a la izquierda en un clip)
// `--solo` quita a los demás y las cosas; `--pies` baja la cámara a las patas; `--de otro` llega andando desde otro momento; `--lado` pone la cámara a un lado del que anda; `--ancho 8`, metros que se ven.
// (720) Con MUNDO=reino o MUNDO=remiendo salen también los de su archivo aparte. `--diciembre`, con el portal puesto; `--dia 2027-02-03`, otro día; con `--de`, `--antes 8`, cuánto llevaba en lo anterior.
import { spawnSync } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from './mundos.mjs';

const aqui = dirname(fileURLToPath(import.meta.url)), arg = process.argv.slice(2), lee = (k, d) => { const i = arg.indexOf(k); return i < 0 ? d : arg.splice(i, 2)[1]; }, hay = (k) => { const i = arg.indexOf(k); return i >= 0 && Boolean(arg.splice(i, 1)); };
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const op = { quien: lee('--quien', ''), desde: Number(lee('--desde', 2)), ancho: Number(lee('--ancho', 7)), de: lee('--de', ''), lado: hay('--lado'), fijo: hay('--fijo'), solo: hay('--solo'), pies: hay('--pies'), dia: lee('--dia', '2026-12-24'), portal: hay('--diciembre'), antes: Number(lee('--antes', 0.5)) }, contra = lee('--contra', ''), dura = Number(lee('--dura', 0)), FPS = 30;
const cada = dura ? 1 / FPS : Number(lee('--cada', 0.1)), n = dura ? Math.round(dura * FPS) : Number(lee('--n', 12)), AN = Number(lee('--an', dura ? 640 : 300)), AL = Number(lee('--al', dura ? 480 : 300)), [sale, momento] = arg;
const entrada = `import * as T from 'three';
import { U } from './materiales.js'; import { vida } from './vida.js'; import { momentos } from './momentos.js'; import { hayCirco } from './camina.js'; import { hay } from './aparte.js'; import { llegan } from './osos.js';
const PASO = 1 / 60;
let g, m, t, r, e, c, blanco = new T.Vector3(), rumbo = 0;
window.abre = (k, dato, op, an, al) => {
  r ??= new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(an, al); document.body.append(r.domElement); r.shadowMap.enabled = true;
  U.uNieblaD.value = 0; U.uLuz.value.set('#fff'); hayCirco(/^(carpa|ensayo|funcion)$/.test(k));
  e = new T.Scene(); e.background = new T.Color('#dfe9e4'); e.add(new T.HemisphereLight('#ffffff', '#b9a98f', 2.1)); const sol = new T.DirectionalLight('#fff3dd', 2.2); sol.position.set(20, 40, 30); e.add(sol);
  c = new T.PerspectiveCamera(24, an / al, 0.5, 400); c.layers.enable(1);
  globalThis.DE_CORRIDO = true; const van = ['los-diez', 'peluche'].map(hay).filter(Boolean); for (const x of van) llegan(x.visten); g = vida(); g.crecen?.(op.dia); m = momentos(g, false, (x) => ({ finde: -400, doce: -100 }[k] ?? 36000) + x, () => ({ hoy: op.dia, hora: 12 })); for (const x of van) m.suma(x, true); e.add(g.grupo); if (m.grupo) e.add(m.grupo);
  const piso = new T.Mesh(new T.PlaneGeometry(120, 80), new T.MeshLambertMaterial({ color: '#e9dcc4' })); piso.rotation.x = -Math.PI / 2; piso.position.set(-34, op.piso ?? 0.4, 104); piso.receiveShadow = true; e.add(piso);
  const raya = new T.GridHelper(80, 80, '#b59f7c', '#cdb996'); raya.position.set(-34, (op.piso ?? 0.4) + 0.004, 104); e.add(raya);
  t = 100; if (op.de) { m.pon(op.de === 'nada' ? '' : op.de, true, '', op.portal); avanza(op.antes); m.pon(k, false, dato, op.portal); } else m.pon(k === 'nada' ? '' : k, true, dato, op.portal); avanza(op.desde);
  return g.todos.filter((s) => s.obj.visible).map((s) => s.quien);
};
const avanza = window.avanza = (s) => { for (let i = 0; i < Math.round(s / PASO); i++) { t += PASO; m.mueve(t); g.anima(t, [0, 0], false, null); m.remata(t); U.uTiempo.value = t; } };
window.pinta = (op, primero) => {
  const s = g.todos.find((x) => x.quien === op.quien) ?? g.todos.find((x) => x.obj.visible), p = s.obj.position;
  if (primero || !op.fijo) { if (primero) blanco.copy(p); else blanco.lerp(p, 0.25); if (primero) rumbo = s.obj.rotation.y + (op.lado ? Math.PI / 2 : 0.6); }
  const d = op.ancho / 2 / Math.tan((c.fov * Math.PI) / 360) / Math.max(1, c.aspect * 0.8), a = op.lado ? rumbo : 0;
  c.position.set(blanco.x + Math.sin(a) * d, blanco.y + d * 0.2 + 1.2, blanco.z + Math.cos(a) * d); c.lookAt(blanco.x, blanco.y + 1.6, blanco.z);
  if (op.pies) { c.position.y = blanco.y + 0.9; c.lookAt(blanco.x, blanco.y + 0.55, blanco.z); }
  if (op.solo) { for (const x of g.todos) if (x !== s) x.obj.visible = false; m.grupo.visible = false; }
  r.render(e, c);
};`;
const casa = await mkdtemp(join(tmpdir(), 'tiras-')), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), hojas = [];
try {
  await Promise.all([contra && resolve(contra), join(aqui, 'fuente')].filter(Boolean).map(async (fuente, j) => {
    const { outputFiles } = await build({ stdin: { contents: entrada, resolveDir: fuente, sourcefile: 'tiras.js' }, nodePaths: [join(aqui, 'node_modules')], write: false, bundle: true, format: 'iife', target: 'es2022', logLevel: 'error' });
    const p = await b.newPage({ viewport: { width: AN, height: AL } });
    p.on('pageerror', (e) => console.error(e.message));
    await p.setContent('<style>body{margin:0}canvas{display:block}</style>');
    await p.addScriptTag({ content: outputFiles[0].text });
    const [k, dato = ''] = momento.split('='), estan = await p.evaluate(([q, d, o, w, h]) => window.abre(q, d, o, w, h), [k, dato, op, AN, AL]);
    if (!j) console.log(`${momento}: ${estan.join(', ')}`);
    for (let i = 0; i < n; i++) {
      const url = await p.evaluate(([o, i, s]) => { if (i) window.avanza(s); window.pinta(o, !i); return document.querySelector('canvas').toDataURL('image/jpeg', 0.92); }, [op, i, cada]);
      await writeFile(join(casa, `${j}-${String(i).padStart(4, '0')}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    }
    hojas[j] = join(casa, `${j}-%04d.jpg`);
  }));
} finally { await b.close(); }
const col = Math.min(n, 12), filas = Math.ceil(n / col), une = hojas.length > 1;
const filtro = dura ? (une ? '[0][1]hstack,format=yuv420p' : 'format=yuv420p') : une ? `[0]tile=${col}x${filas}[a];[1]tile=${col}x${filas}[b];[a][b]vstack` : `tile=${col}x${filas}`;
const { status, stderr } = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...hojas.flatMap((h) => ['-framerate', String(FPS), '-i', h]), '-filter_complex', filtro, ...(dura ? ['-c:v', 'libx264', '-crf', '20', '-movflags', '+faststart'] : ['-frames:v', '1']), resolve(sale)]);
await rm(casa, { recursive: true });
if (status) throw new Error(String(stderr));
console.log(resolve(sale));
