# El peor contraste de cada renglón del bloque, con cada luz y cada tinta que de verdad coinciden: python contraste.py <carpeta>
# Se promedia el fondo en cuadros de 5 px (una estrella suelta no le quita lectura a una letra) y se toma el peor 1 % de lo que hay detrás.
import glob, json, re, sys
import numpy as np
from PIL import Image, ImageFilter

def lum(rgb):
    c = np.asarray(rgb, float) / 255
    c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return c @ np.array([.2126, .7152, .0722])

W, H = 960, 540
yy, xx = np.mgrid[0:H, 0:W]
r0 = np.sqrt(((xx / W - .10) / .62) ** 2 + ((yy / H - .22) / .62) ** 2)
# Los velos de boceto.css. La tinta va con la luz del valle: clara al atardecer y de noche, oscura al amanecer y de día. Con lluvia, de día el velo es de
# niebla clara y al atardecer, oscuro.
VELO = {'tarde': ((66, 30, 66), .70), 'noche': ((8, 18, 46), .38), ('lluvia', 'clara'): ((20, 38, 52), .78), ('lluvia', 'oscura'): ((214, 232, 232), .42)}
TINTA = {'tarde': 'clara', 'noche': 'clara', 'amanecer': 'oscura', 'dia': 'oscura'}
LUZ = {'amanecer': 'amanecer', 'dia': 'dia', 'atardecer': 'tarde', 'noche': 'noche'}
for f in sorted(glob.glob(f'{sys.argv[1]}/colores-*.json')):
    m, d = re.search(r'colores-(\w+)', f)[1], json.load(open(f))
    casos = {}
    for h, cielo, tinta in d['minutos']:
        casos.setdefault((LUZ[cielo], tinta), []).append(h)
        if cielo in ('dia', 'atardecer'): casos.setdefault(('lluvia', tinta), []).append(h)
    for (luz, tinta), horas in casos.items():
        crudo = np.asarray(Image.open(f'{sys.argv[1]}/luz-{m}-{luz}.png').convert('RGB').resize((W, H)), float)
        def mide(im, tinta):
            b, r = np.asarray(Image.fromarray(im.astype(np.uint8)).filter(ImageFilter.BoxBlur(2))), []
            for donde, t in [('hora', 'txt'), ('hora', 'txt2'), ('saldo', 'txt'), ('saldo', 'sats'), ('turno', 'txt')]:
                x, y, w, h = d['cajas'][donde]
                w = max(w, int(.36 * W))  # lo más ancho que puede llegar a ser
                L, c = lum(b[max(0, y):y + h, x:x + w]).ravel(), lum([int(v) for v in re.findall(r'\d+', d['tintas'][tinta][t])[:3]])
                r.append(round(float(np.percentile((np.maximum(L, c) + .05) / (np.minimum(L, c) + .05), 1)), 1))
            return r
        nueva, im = TINTA.get(luz, tinta), crudo
        velo = VELO.get((luz, nueva)) or (VELO.get(luz) if nueva == 'clara' else None)
        if velo:
            c, a = velo
            a = (a * np.interp(r0, [0, .35, .6, .8, 1], [1, .945, .63, .24, 0]))[..., None]
            im = crudo * (1 - a) + np.array(c) * a
        antes, con = mide(crudo, tinta), mide(im, nueva)
        print(f'{m:6} luz {luz:9} {len(horas) / 12:4.1f} h   sin velo, tinta {tinta:7} {antes}   como va en A: {con}', '' if min(con) >= 4.5 else '  ←')
