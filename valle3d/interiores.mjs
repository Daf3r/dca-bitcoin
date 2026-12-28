// 774 · node valle3d/interiores.mjs carpeta [--revisar]. Las capas de cada objeto salen juntas en un WebP.
// --revisar guarda también los GLB animados, los seis costados y los fotogramas de comprobación, fuera de la app.
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { build } from 'esbuild';
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { construir, piezas } from './fuente/interiores.js';

const aqui = import.meta.dirname,
  arg = process.argv[2],
  revisar = process.argv.includes('--revisar');
if (!arg || arg.startsWith('--')) throw new Error('Indica una carpeta de salida');
const carpeta = resolve(arg);
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? join(aqui, '../tests/'))('playwright');
const vistas = ['frente', 'tres-cuartos', 'derecha', 'izquierda', 'dorso', 'planta'];
const hojas = {
  herbario: [
    ['05-herbario-seca', 0],
    ['05-herbario-seca', 1],
    ['05-herbario-seca', 2],
  ],
  traslado: [
    ['06-hacia-caja', 0],
    ['06-entre-wallets', 0],
    ['06-desde-caja', 1, 0.5],
    ['06-hacia-caja', 1, 0.5],
  ],
  relieve: [0, 1, 2, 3, 4].map((i) => ['10-entre-las-paginas', i]),
};

// Proyección ortográfica. Una traslación rígida en el carril equivale exactamente a trasladar su foto.
function camara(T, { an, al, altura, inclinacion: p, giro: g }) {
  const cam = new T.OrthographicCamera(-an / 2, an / 2, al / 2, -al / 2, 0.1, 50);
  cam.position.set(12 * Math.cos(p) * Math.sin(g), altura + 12 * Math.sin(p), 12 * Math.cos(p) * Math.cos(g));
  cam.lookAt(0, altura, 0);
  cam.updateMatrixWorld();
  return cam;
}

function medir(id) {
  const o = construir(id),
    cam = camara(T, o),
    punto = new T.Vector3();
  const limites = new T.Box3(),
    vertices = new Set();
  let mallas = 0,
    triangulos = 0;
  const inicio = o.mueven.map(([g]) => g.position.clone().project(cam));
  o.root.traverse((obj) => {
    if (!obj.isMesh) return;
    mallas++;
    const g = obj.geometry,
      pos = g.attributes.position,
      normal = g.attributes.normal,
      ix = g.index;
    if (!normal || normal.count !== pos.count) throw Error(obj.name + ' sin normales');
    for (let i = 0; i < pos.count; i++) if (!(Math.abs(punto.fromBufferAttribute(normal, i).length() - 1) < 0.002)) throw Error(obj.name + ' con normal inválida');
    const a = new T.Vector3(),
      b = a.clone(),
      c = a.clone();
    const toma = (v, i) => v.fromBufferAttribute(pos, ix ? ix.getX(i) : i);
    for (let i = 0; i < (ix?.count ?? pos.count); i += 3) {
      triangulos++;
      toma(a, i);
      toma(b, i + 1);
      toma(c, i + 2);
      if (!(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-19)) throw Error(obj.name + ' con cara plana');
    }
    vertices.add(obj);
  });
  if (Math.abs(new T.Box3().setFromObject(o.root, true).min.y) > 0.0001) throw Error(id + ' fuera de la base');
  // Si ni siquiera se tocan las cajas de una decoración y su soporte, la pieza ha quedado en el aire.
  for (const capa of o.capas) {
    const grupos = [];
    capa.traverse((m) => {
      if (!m.isMesh) return;
      const caja = new T.Box3().setFromObject(m, true).expandByScalar(0.00005);
      const grupo = [caja];
      for (let i = grupos.length - 1; i >= 0; i--)
        if (grupos[i].some((otra) => otra.intersectsBox(caja))) grupo.push(...grupos.splice(i, 1)[0]);
      grupos.push(grupo);
    });
    if (grupos.length !== 1) throw Error(id + ' con piezas aisladas en ' + capa.name);
  }
  if (id === '10-entre-las-paginas') {
    const tramos = o.root.getObjectsByProperty('name', 'Camino de oro').reverse();
    const extremo = (m, t) => m.localToWorld(m.geometry.parameters.path.getPoint(t)).project(cam);
    if (tramos.length !== 3) throw Error('Falta un tramo del camino');
    for (let i = 1; i < tramos.length; i++) {
      const salto = extremo(tramos[i - 1], 1).sub(extremo(tramos[i], 0));
      if (Math.hypot(salto.x, salto.y) > 0.00001) throw Error('Camino abierto al cerrar el álbum');
    }
  }
  for (const t of [0, 1]) {
    o.posar(t);
    for (const obj of vertices) {
      const p = obj.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) limites.expandByPoint(punto.fromBufferAttribute(p, i).applyMatrix4(obj.matrixWorld).project(cam));
    }
  }
  const margen = Math.min(1 - limites.max.x, 1 + limites.min.x, 1 - limites.max.y, 1 + limites.min.y);
  if (!(margen > 0.01)) throw Error(id + ' se corta al proyectar ' + JSON.stringify(limites));
  const proyeccion = o.mueven.map(([g], i) => {
    const d = g.position.clone().project(cam).sub(inicio[i]);
    return { pieza: g.name, x: +(d.x * 50).toFixed(6), y: +(-d.y * 50).toFixed(6) };
  });
  return { id, mallas, triangulos, margen, proyeccion };
}

function contactos(o, ficha) {
  const limites = (g) => new T.Box3().setFromObject(g, true);
  const centro = (b) => b.getCenter(new T.Vector3());
  const piezas = (g, nombre) => g.getObjectsByProperty('name', nombre);
  const [base, primera, segunda] = o.capas;
  let espacio, desnivel;
  if (ficha.id.startsWith('05')) {
    // En las coordenadas de las guías, incluyendo el espesor de cada pétalo y el fondo de la otra página.
    const profundidades = (hoja) => {
      const punto = new T.Vector3(),
        caja = new T.Box3();
      hoja.traverse((m) => {
        if (!m.isMesh) return;
        const girar = new T.Matrix4().makeRotationX(o.inclinacion).multiply(m.matrixWorld);
        const p = m.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) caja.expandByPoint(punto.fromBufferAttribute(p, i).applyMatrix4(girar));
      });
      return caja;
    };
    const [a, b] = [primera, segunda].map(profundidades).sort((a, b) => a.min.z - b.min.z);
    espacio = b.min.z - a.max.z;
    const guias = piezas(base, 'Guía forrada').map(profundidades);
    desnivel = Math.max(...[primera, segunda].map((hoja) => {
      const fondo = profundidades(hoja.getObjectByName('Cubierta'));
      const apoyo = guias.find((g) => Math.abs(centro(g).z - centro(fondo).z) < 0.0001);
      if (!apoyo || apoyo.min.x > fondo.min.x || apoyo.max.x < fondo.max.x) throw Error('Hoja fuera de la guía');
      return Math.abs(fondo.min.y - apoyo.max.y);
    }));
  } else if (ficha.id.startsWith('06')) {
    const izquierda = base.getObjectByName('Bolsillo de cuero');
    const derecha = base.getObjectByName('Caja cerrada') ?? base.getObjectByName('Bolsillo azul');
    const carro = limites(primera);
    espacio = Math.min(carro.min.x - limites(izquierda).max.x, limites(derecha).min.x - carro.max.x);
    const podio = limites(base.getObjectByName('Podio')).max.y;
    const carriles = piezas(base, 'Carril').map(limites);
    const ruedas = piezas(primera, 'Rueda').map(limites);
    if (ruedas.length !== 4 || carriles.length !== 2) throw Error('Falta una rueda o un carril');
    desnivel = Math.max(
      ...ruedas.map((rueda) => {
        const c = centro(rueda);
        const apoyo = carriles.find((r) => c.z >= r.min.z && c.z <= r.max.z && c.x >= r.min.x && c.x <= r.max.x);
        if (!apoyo) throw Error('Rueda fuera de la vía');
        return Math.abs(rueda.min.y - apoyo.max.y);
      }),
      Math.abs(limites(izquierda).min.y - podio),
      Math.abs(limites(derecha).min.y - podio)
    );
  } else {
    const planos = o.capas.slice(1).map(limites);
    espacio = Math.min(...planos.slice(1).map((v, i) => v.min.z - planos[i].max.z));
    const guias = piezas(base, 'Carril de latón').map(limites);
    const topes = o.capas.slice(1).flatMap((g) => piezas(g, 'Bisagra').map(limites));
    if (topes.length !== 8 || guias.length !== 2) throw Error('Falta una bisagra o un carril');
    desnivel = Math.max(...topes.map((b) => {
      const apoyo = guias.find((g) => Math.abs(centro(g).x - centro(b).x) < 0.0001);
      if (!apoyo || b.min.z < apoyo.min.z || b.max.z > apoyo.max.z) throw Error('Lámina fuera de la guía');
      return Math.abs(b.min.y - apoyo.max.y);
    }));
  }
  if (!(espacio > 0.01 && Math.abs(desnivel) < 0.0001)) throw Error(ficha.id + ' separación o apoyo ' + espacio + ' / ' + desnivel);
  ficha.separacionMinima = Math.min(ficha.separacionMinima ?? Infinity, espacio);
  ficha.desnivelMaximo = Math.max(ficha.desnivelMaximo ?? 0, Math.abs(desnivel));
}

// El exportador de Three usa FileReader en el navegador. En Node solo necesita leer el bloque binario.
globalThis.FileReader = class {
  async readAsArrayBuffer(data) {
    this.result = await data.arrayBuffer();
    this.onloadend?.({ target: this });
  }
};
async function guardarModelo(ficha) {
  const o = construir(ficha.id);
  const instantes = Array.from({ length: 31 }, (_, i) => i / 30);
  const pistas = o.mueven.map(([g, x, z]) => {
    const puntos = instantes.flatMap((t) => {
      const u = 0.5 - 0.5 * Math.cos(t * Math.PI);
      return [g.position.x + u * x, g.position.y, g.position.z + u * z];
    });
    return new T.VectorKeyframeTrack(g.uuid + '.position', instantes, puntos);
  });
  const clip = new T.AnimationClip('Recorrido', 1, pistas);
  const bin = await new GLTFExporter().parseAsync(o.root, { binary: true, trs: true, animations: [clip] });
  const recargado = await new GLTFLoader().parseAsync(bin, '');
  const mixer = new T.AnimationMixer(recargado.scene),
    accion = mixer.clipAction(recargado.animations[0]);
  accion.clampWhenFinished = true;
  accion.setLoop(T.LoopOnce, 1).play();
  for (const t of instantes) {
    o.posar(0.5 - 0.5 * Math.cos(t * Math.PI));
    contactos(o, ficha);
    mixer.setTime(t);
    for (const [parte] of o.mueven) {
      const leida = recargado.scene.children[0].children[o.root.children.indexOf(parte)];
      if (leida.position.distanceTo(parte.position) > 0.00005) throw Error(ficha.id + ' cambia el recorrido de ' + parte.name);
    }
    const caja = new T.Box3().setFromObject(o.root, true),
      copia = new T.Box3().setFromObject(recargado.scene, true);
    if (caja.min.distanceTo(copia.min) > 0.00005 || caja.max.distanceTo(copia.max) > 0.00005) throw Error(ficha.id + ' cambia al abrir el GLB');
  }
  ficha.bytes = bin.byteLength;
  ficha.instantes = instantes.length;
  await writeFile(join(carpeta, 'modelos', ficha.id + '.glb'), new Uint8Array(bin));
}

// El estudio se ejecuta en una página local vacía. Luz y cámara constantes, sin deformar la imagen al abrir o cerrar.
function estudio(T, crear, camara) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setClearColor(0, 0);
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  const sol = new T.DirectionalLight('#fff0dc', 2.15),
    suave = new T.HemisphereLight('#fffefe', '#f3c8b3', 1.6);
  sol.position.set(-3.4, 6.1, 5.2);
  sol.target.position.set(0, 1, 0);
  sol.castShadow = true;
  sol.shadow.mapSize.set(768, 768);
  sol.shadow.normalBias = 0.005;
  sol.shadow.bias = -0.00018;
  sol.shadow.radius = 2.4;
  Object.assign(sol.shadow.camera, { left: -2.8, right: 2.8, top: 2.8, bottom: -2.8, near: 0.5, far: 19 });
  const relleno = new T.DirectionalLight('#d9eeff', 1.05);
  relleno.position.set(4.5, 1.1, 2);
  // Solo la sombra de contacto pertenece al papel. Las sombras del objeto sobre sí mismo salen de la luz de estudio.
  const suelo = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: 'varying vec2 p; void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 p;
   void main(){
    vec2 borde=min(p,1.-p);
    float a=smoothstep(0.,.04,borde.x)*smoothstep(0.,.12,borde.y);
    gl_FragColor=vec4(.12,.16,.2,.36*a);
   }`,
    })
  );
  suelo.rotation.x = -Math.PI / 2;
  suelo.position.y = -0.002;
  const sala = new T.Scene();
  sala.add(sol, sol.target, suave, relleno, suelo);
  const maquetas = new Map();
  function poner(id, t, capa) {
    if (!maquetas.has(id)) {
      const m = crear(id);
      maquetas.set(id, m);
      sala.add(m.root);
    }
    for (const [k, m] of maquetas) m.root.visible = k === id;
    const o = maquetas.get(id);
    o.posar(t);
    o.capas.forEach((g, i) => {
      g.visible = capa == null || i === capa;
    });
    suelo.visible = capa === 0 || capa == null;
    const base = new T.Box3().setFromObject(o.capas[0].children[0], true).getSize(new T.Vector3());
    suelo.scale.set(base.x + 0.1, base.z + 0.1, 1);
    return o;
  }
  function lienzo(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    return ctx;
  }
  function toma(ctx, cam, w, h, y = 0) {
    r.setSize(w * 2, h * 2, false);
    r.render(sala, cam);
    ctx.drawImage(r.domElement, 0, y, w, h);
  }
  window.laminas = (capas) => {
    const o = poner(capas[0][0], 0);
    const w = o.px,
      h = Math.round((w * o.al) / o.an);
    const ctx = lienzo(w, h * capas.length);
    capas.forEach(([id, capa, t = 0], i) => {
      const m = poner(id, t, capa);
      toma(ctx, camara(T, m), w, h, h * i);
    });
    return ctx.canvas.toDataURL('image/webp', 0.95);
  };
  window.revisar = ([id, vista, t]) => {
    const o = poner(id, t),
      cerca = vista < 0;
    const w = cerca ? o.px : 512,
      h = cerca ? Math.round((w * o.al) / o.an) : 432;
    const ctx = lienzo(w, h);
    const giro = [0, 0.68, Math.PI / 2, -Math.PI / 2, Math.PI, 0][vista];
    const inclinacion = vista === 5 ? Math.PI / 2 : 0.18;
    const al = id.startsWith('10') ? 4.44 : 3.6;
    const cam = camara(T, cerca ? o : { an: (w * al) / h, al, altura: vista === 5 ? 0 : o.altura, giro, inclinacion });
    toma(ctx, cam, w, h);
    return ctx.canvas.toDataURL('image/webp', 0.94);
  };
}

await mkdir(carpeta, { recursive: true });
const fichas = Object.keys(piezas).map(medir);
for (const f of fichas) console.log(f.id, f.triangulos, JSON.stringify(f.proyeccion));
if (revisar) {
  for (const sub of ['modelos', 'vistas']) await mkdir(join(carpeta, sub), { recursive: true });
  for (const f of fichas) await guardarModelo(f);
  await writeFile(join(carpeta, 'medidas.json'), JSON.stringify(fichas, null, 2) + '\n');
}
const { outputFiles } = await build({
  stdin: { contents: `import * as T from 'three'; import {construir} from './fuente/interiores.js'; (${estudio})(T,construir,${camara});`, resolveDir: aqui },
  write: false,
  bundle: true,
  format: 'iife',
  target: 'es2022',
  minify: true,
});
const navegador = await chromium.launch({ executablePath: process.env.CHROME, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const p = await navegador.newPage();
  p.on('pageerror', (e) => console.error(e.message));
  await p.setContent('<!doctype html><body></body>');
  await p.addScriptTag({ content: outputFiles[0].text });
  async function guardar(nombre, datos) {
    if (!datos.startsWith('data:image/webp;')) throw Error('Falta WebP en ' + nombre);
    const archivo = Buffer.from(datos.split(',')[1], 'base64');
    await writeFile(join(carpeta, nombre + '.webp'), archivo);
    return archivo.length;
  }
  for (const [nombre, capas] of Object.entries(hojas)) {
    const peso = await guardar('foto-' + nombre, await p.evaluate((a) => window.laminas(a), capas));
    console.log(nombre, peso, 'bytes');
  }
  if (revisar)
    for (const { id } of fichas) {
      for (const [i, lado] of vistas.entries()) await guardar('vistas/' + id + '-' + lado, await p.evaluate((a) => window.revisar(a), [id, i, 1]));
      for (let i = 0; i <= 6; i++) await guardar('vistas/' + id + '-' + i, await p.evaluate((a) => window.revisar(a), [id, -1, 0.5 - 0.5 * Math.cos((Math.PI * i) / 6)]));
      console.log(id, 'seis ángulos y siete instantes');
    }
} finally {
  await navegador.close();
}
