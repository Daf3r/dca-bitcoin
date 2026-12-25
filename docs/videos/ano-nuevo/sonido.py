"""La banda sonora: una cumbia propia tocada con FluidR3 (MIT), las voces encima y tres cohetes.
   python -I sonido.py carpeta_con_voces  → mezcla.wav y bocas.json (cuánto abre la boca cada oso en cada cuadro)"""
import json, subprocess, sys
import mido
import numpy as np
import soundfile as sf

D = sys.argv[1]
SR, FPS, DUR = 48000, 24, 16.0
B = 60 / 104                     # un pulso
CAE = 6.3                        # entra el baile
VOZ = {'1': 0.35, '2': 3.95}     # cuándo habla cada uno
QUIEN = {'1': 'osezna', '2': 'abuela'}
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'

notas = []                       # (segundos, dura, canal, nota, fuerza)
def n(pulso, dura, canal, nota, v):
    notas.append((CAE + pulso * B, dura * B, canal, nota, v))

MARIMBA, BAJO, ACORDEON, TROMPETA, PIZZ, CAMPANAS, TAMBOR = 0, 1, 2, 3, 4, 5, 9
PROG = {MARIMBA: 12, BAJO: 32, ACORDEON: 21, TROMPETA: 56, PIZZ: 45, CAMPANAS: 9}
PAN = {MARIMBA: 52, BAJO: 64, ACORDEON: 40, TROMPETA: 88, PIZZ: 78, CAMPANAS: 74}
FA, SIB, DO, REm = (65, 69, 72), (65, 70, 74), (64, 67, 72), (65, 69, 74)

# Mientras hablan: apenas un colchón.
for i, (ac, raiz) in enumerate([(FA, 41), (REm, 38), (SIB, 46), (DO, 36), (FA, 41)]):
    p = -10 + i * 2
    for k, x in enumerate(ac):
        n(p + k * 0.06, 0.5, PIZZ, x, 66); n(p + 1 + k * 0.06, 0.4, PIZZ, x, 50)
    n(p, 1.2, BAJO, raiz, 62)
for p, x in [(-10.4, 72), (-10.2, 77), (-10, 81)]:
    n(p, 1, CAMPANAS, x, 70)
for i in range(8):               # redoble que mete el baile
    n(-2 + i * 0.25, 0.2, TAMBOR, 64 if i % 2 else 63, 52 + i * 8)

# El baile: tres compases.
ACORDES = [(FA, 41, 48), (SIB, 46, 41), (DO, 36, 43)]
MEL = [[(0, .5, 69), (.5, .5, 72), (1.5, .5, 72), (2, .5, 69), (2.5, .5, 72), (3, .9, 77)],
       [(0, .5, 74), (.5, .5, 77), (1.5, .5, 77), (2, .5, 74), (2.5, .5, 72), (3, .9, 70)],
       [(0, .5, 72), (.5, .5, 76), (1, .5, 79), (1.5, .5, 76), (2, .33, 72), (2.33, .33, 74), (2.66, .34, 76), (3, .9, 79)]]
for c, ((ac, raiz, quinta), mel) in enumerate(zip(ACORDES, MEL)):
    p = c * 4
    for a, d, x in mel:
        n(p + a, d, MARIMBA, x, 112); n(p + a, d, MARIMBA, x - 12, 84)
        if c == 2: n(p + a, d, CAMPANAS, x + 12, 62)
    n(p, 1.4, BAJO, raiz, 108); n(p + 2, .5, BAJO, quinta, 96); n(p + 3, .7, BAJO, raiz + 12, 100)
    for k in range(4):
        for x in ac: n(p + k + .5, .28, ACORDEON, x, 62)
        n(p + k, .45, TAMBOR, 74, 84); n(p + k + .5, .2, TAMBOR, 73, 70); n(p + k + .75, .2, TAMBOR, 73, 62)
        n(p + k, .3, TAMBOR, 56, 40)
        n(p + k + .5, .2, TAMBOR, 54, 60); n(p + k, .2, TAMBOR, 54, 44)
    for a in (0, 2): n(p + a, .5, TAMBOR, 36, 104)
    for a in (1, 3): n(p + a, .3, TAMBOR, 39, 88); n(p + a, .3, TAMBOR, 62, 70)
    for a in (1.5, 3.5): n(p + a, .3, TAMBOR, 63, 92)
    if c: 
        for a, x in [(1.5, 77), (1.75, 77), (2.0, 81)]: n(p + a - (0 if c == 1 else .0), .22, TROMPETA, x if c == 1 else x + 2, 74)
n(0, 2, TAMBOR, 49, 84)
# El remate.
for x, c in [(65, ACORDEON), (69, ACORDEON), (72, ACORDEON), (77, TROMPETA), (81, MARIMBA), (89, CAMPANAS)]:
    n(12, 2.2, c, x, 100)
n(12, 2.2, BAJO, 41, 115); n(12, 1, TAMBOR, 36, 115); n(12, 2.5, TAMBOR, 49, 92)
for i, x in enumerate([77, 81, 84, 89, 93]):
    n(13 + i * .18, 1.6, CAMPANAS, x, 72 - i * 4)

mid = mido.MidiFile(ticks_per_beat=1000)
tr = mido.MidiTrack(); mid.tracks.append(tr)
tr.append(mido.MetaMessage('set_tempo', tempo=1_000_000))   # 1 pulso = 1 segundo: las notas van en segundos
for c, p in PROG.items():
    tr.append(mido.Message('program_change', channel=c, program=p))
    tr.append(mido.Message('control_change', channel=c, control=10, value=PAN[c]))
    tr.append(mido.Message('control_change', channel=c, control=91, value=50))
ev = []
for t, d, c, x, v in notas:
    ev += [(t, 1, c, x, min(127, v)), (t + d * 0.95, 0, c, x, 0)]
antes = 0
for t, on, c, x, v in sorted(ev):
    tk = round(max(0, t) * 1000)
    tr.append(mido.Message('note_on' if on else 'note_off', channel=c, note=x, velocity=v, time=tk - antes)); antes = tk
mid.save(f'{D}/cumbia.mid')
subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-r', str(SR), '-F', f'{D}/cumbia.wav', SF2, f'{D}/cumbia.mid'], check=True, capture_output=True)

N = int(SR * DUR)
m = sf.read(f'{D}/cumbia.wav', always_2d=True)[0][:N]
m = np.pad(m, ((0, N - len(m)), (0, 0)))
m *= 0.7 / max(1e-6, np.abs(m).max())
t = np.arange(N) / SR
voz, habla, bocas = np.zeros(N), np.zeros(N), {}
for i, ini in VOZ.items():
    a = sf.read(f'{D}/voz{i}.wav')[0]
    k = int(ini * SR); a = a[:N - k]
    voz[k:k + len(a)] += a
    habla[max(0, k - 4800):k + len(a) + 6000] = 1
    # La boca: el volumen de su voz en cada cuadro.
    paso = SR // FPS
    r = np.array([np.sqrt(np.mean(voz[j:j + paso] ** 2)) for j in range(0, N, paso)])
    de, hasta = int(ini * FPS), int((ini + len(a) / SR) * FPS) + 1
    x = np.zeros(len(r)); x[de:hasta] = np.clip(r[de:hasta] / np.percentile(r[de:hasta], 88), 0, 1) ** 0.8
    x = np.convolve(x, [0.15, 0.7, 0.15], 'same'); x[x < 0.08] = 0
    bocas[QUIEN[i]] = [round(float(v), 3) for v in x]
suave = np.convolve(habla, np.ones(9600) / 9600, 'same')
m *= (1 - 0.55 * suave)[:, None]

az = np.random.default_rng(31)
def cohete(seg, pan, fuerza):
    k, d = int(seg * SR), int(1.4 * SR)
    tt = np.arange(d) / SR
    r = az.standard_normal(d)
    bajo = np.convolve(r, np.ones(220) / 220, 'same') * np.exp(-tt * 5) * 5
    chispas = np.where(az.random(d) < 0.0025, r, 0) * np.exp(-((tt - 0.55) / 0.3) ** 2) * 0.5
    s = (bajo + chispas)[:N - k] * fuerza
    m[k:k + len(s), 0] += s * (1 - pan); m[k:k + len(s), 1] += s * pan
for seg, pan, f in [(CAE + 0.05, .25, .5), (CAE + 2.4, .8, .4), (CAE + 4.6, .4, .45), (CAE + 12 * B, .5, .55)]:
    cohete(seg, pan, f)

mz = m + voz[:, None] * 0.95
mz *= np.minimum(1, np.minimum(t / 0.05, (DUR - t) / 0.6))[:, None]
sf.write(f'{D}/mezcla-cruda.wav', mz / max(1, np.abs(mz).max() / 0.98), SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/mezcla-cruda.wav', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-ar', '48000', f'{D}/mezcla.wav'], check=True)
json.dump(bocas, open(f'{D}/bocas.json', 'w'))
print('listo', DUR, 's')
