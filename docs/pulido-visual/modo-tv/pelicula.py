# Pone el texto encima de los cuadros de pelicula.mjs y hace el vídeo y la tira: python pelicula.py <carpeta> <letras> <toma.json> <salida>
# <letras>: carpeta con a.png (el bloque de A) y g.png (la cosa grande), en transparente, de letras.mjs.
import glob, json, subprocess, sys
import numpy as np
from PIL import Image

dir, letras, toma, salida = sys.argv[1:5]
t = json.load(open(toma))['tiempos']
sale, vuela, queda = t['sale'], t['vuela'], t['queda']
A, G = (np.asarray(Image.open(f'{letras}/{n}.png').convert('RGBA'), float) / 255 for n in 'ag')
f = sorted(glob.glob(f'{dir}/[0-9]*.jpg'))

def suave(x):
    x = min(1, max(0, x))
    return x * x * (3 - 2 * x)

def opaco(s):
    """Lo que se ve de A y de lo grande en el segundo s: nunca los dos a la vez."""
    a = 1 - suave((s - sale + .9) / .9) if s < sale + vuela else suave((s - sale - 2 * vuela - queda + .5) / 1.1)
    g = suave((s - sale - vuela + 1.1) / 1.5) * (1 - suave((s - sale - vuela - queda + .5) / 1))
    return a, g

def pon(im, capa, k, dy=0):
    if k < .002: return im
    if dy: capa = np.roll(capa, round(dy), 0)
    q = capa[..., 3:] * k
    return im * (1 - q) + capa[..., :3] * q

w, h = Image.open(f[0]).size
v = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', '20', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{salida}.mp4'], stdin=subprocess.PIPE)
tira = []
cada = [sale - .7, sale + vuela * .3, sale + vuela * .52, sale + vuela * .72, sale + vuela - .3, sale + vuela + 1.2, sale + vuela + queda + .1, sale + vuela * 1.5 + queda, sale + 2 * vuela + queda + 1]
for i, n in enumerate(f):
    s = i / 20
    a, g = opaco(s)
    im = np.asarray(Image.open(n).convert('RGB'), float) / 255
    im = pon(pon(im, A, a), G, g, (1 - g) * 6 if s < sale + vuela + queda / 2 else 0)
    im = (im.clip(0, 1) * 255 + .5).astype(np.uint8)
    v.stdin.write(im.tobytes())
    if any(i == round(c * 20) for c in cada): tira.append(im)
v.stdin.close(); v.wait()
if not tira: sys.exit(print(len(f), 'cuadros'))
W = 640; H = W * h // w
o = Image.new('RGB', (3 * W + 8, 3 * H + 8), (20, 24, 30))
for i, im in enumerate(tira[:9]): o.paste(Image.fromarray(im).resize((W, H), Image.LANCZOS), ((i % 3) * (W + 4), (i // 3) * (H + 4)))
o.save(f'{salida}.webp', quality=86)
print(len(f), 'cuadros', len(tira), 'en la tira')
