"""Pega los letreros (con su saltito) sobre los cuadros y arma el video con la banda sonora.
   python -I arma.py carpeta_de_trabajo ancho salida.mp4"""
import json, subprocess, sys
from PIL import Image

D, W, sal = sys.argv[1], int(sys.argv[2]), sys.argv[3]
H, FPS = W * 16 // 9, 24
tiempos = json.load(open(f'{D}/letreros/tiempos.json'))
letreros = [Image.open(f'{D}/letreros/{i}.png').convert('RGBA').resize((W, H), Image.LANCZOS) for i in range(len(tiempos))]
cajas = [l.getbbox() for l in letreros]
ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', f'{D}/mezcla.wav',
    '-filter_complex', "[0:v]format=gbrp,split[a][b];[b]curves=all='0/0 0.62/0 0.86/0.5 1/1',scale=iw/4:-2,gblur=sigma=5,scale=iw*4:-2:flags=bicubic[g];[a][g]blend=all_mode=screen:all_opacity=0.38,eq=saturation=1.08:contrast=1.03,fade=out:st=15.6:d=0.4,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]",
    '-map', '[v]', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', sal], stdin=subprocess.PIPE)
for k in range(16 * FPS):
    t = k / FPS
    c = Image.open(f'{D}/c{W}/{k:05d}.jpg').convert('RGBA')
    for (de, a), l, caja in zip(tiempos, letreros, cajas):
        if not de <= t < a:
            continue
        # Entra creciendo y con un rebote; el del final, más despacio.
        dura = 0.5 if a >= 16 else 0.2
        u = min(1, (t - de) / dura)
        s = 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2
        s = 0.55 + 0.45 * s
        op = min(1, (t - de) / (dura * 0.6), (a - t) / 0.09 if a < 16 else 1)
        trozo = l.crop(caja)
        w, h = max(1, round(trozo.width * s)), max(1, round(trozo.height * s))
        trozo = trozo.resize((w, h), Image.BICUBIC)
        if op < 1:
            trozo.putalpha(trozo.getchannel('A').point(lambda x: int(x * max(0, op))))
        cx, cy = (caja[0] + caja[2]) // 2, (caja[1] + caja[3]) // 2
        c.alpha_composite(trozo, (max(0, cx - w // 2), max(0, cy - h // 2)))
    ff.stdin.write(c.convert('RGB').tobytes())
ff.stdin.close()
if ff.wait():
    sys.exit('ffmpeg falló')
print('listo', sal)
