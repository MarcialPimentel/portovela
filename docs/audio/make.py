"""Makes every sample, measures it, and builds listen.html: python docs/audio/make.py
Needs ffmpeg and numpy. Recordings come from the studio's shared library (all CC0); the rest is made here in code.
Everything with a pitch is in D major, so sounds that overlap never clash with each other or with the loop."""
import base64, os, re, subprocess
from pathlib import Path
import numpy as np

HERE = Path(__file__).parent
OUT = HERE / 'samples'
ART = HERE.parent / 'art'
LIB = Path(os.environ.get('AUDIO', 'C:/Users/marci/Documents/GameDev/_audio'))
IMPACT, RPG = 'kenney/impact-sounds/Audio/', 'kenney/rpg-audio/Audio/'
INK, INK2 = 'chequered-ink/400-sounds-pack/', 'chequered-ink/96-extra-sfx/'
SR = 44100
rng = np.random.default_rng(1500)

B2, D3, A3, B3, D4, E4, FS4, A4, D5, FS5, A5, D6 = (440 * 2 ** (n / 12) for n in (-22, -19, -12, -10, -7, -5, -3, 0, 5, 9, 12, 17))


def ffmpeg(*args, data=None):
    return subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], input=data, capture_output=True, check=True).stdout


def decode(path, channels=1):
    return np.frombuffer(ffmpeg('-i', str(path), '-ac', str(channels), '-ar', str(SR), '-f', 'f32le', '-'), 'f4').astype(float).reshape(-1, channels)


def rec(name, pitch=1.0, start=0.0, length=9.0):
    """A recording, silence trimmed off the front, peak at 1. pitch below 1 is lower and slower."""
    x = decode(LIB / name)[:, 0][int(start * SR):][:int(length * SR)]
    x = x[max(0, np.argmax(np.abs(x) > .06 * np.abs(x).max()) - 40):]
    x = np.interp(np.arange(0, len(x) - 1, pitch), np.arange(len(x)), x)
    fade = min(len(x), 900)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x / np.abs(x).max()


def secs(d):
    return np.arange(int(d * SR)) / SR


def lute(f, d=1.6, damp=1.0):
    t = secs(d)
    x = sum(np.sin(np.pi * n * .17) / n ** 1.15 * np.sin(2 * np.pi * f * n * np.sqrt(1 + 1.2e-4 * n * n) * t) * np.exp(-t * damp * (1.6 + .55 * n)) for n in range(1, 16) if f * n < 9000)
    return x * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .05)


def recorder(f, d=.3):
    t = secs(d)
    phase = 2 * np.pi * np.cumsum(f * (1 - .03 * np.exp(-t * 45)) * (1 + .004 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / .25))) / SR
    breath = bands(rng.normal(size=len(t)), f * .8, f * 3) * .05
    env = np.minimum(1, t / .035) * np.minimum(1, (d - t) / .08)
    return (np.sin(phase) + .09 * np.sin(2 * phase) + .12 * np.sin(3 * phase) + .02 * np.sin(5 * phase) + breath) * env


def bell(f, d=5.0):
    t = secs(d)
    parts = ((.5, .5, .55), (1, .9, .9), (1.19, .6, 1.3), (1.5, .3, 1.8), (2, 1, 1.7), (2.52, .3, 3), (3.01, .25, 3.6), (4.1, .15, 5.5))
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in parts)
    return x * np.minimum(1, t / .003) * np.minimum(1, (d - t) / .3)


def clay(f=2100, d=.22):
    t = secs(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in ((1, 1, 28), (2.32, .4, 45), (3.9, .15, 80)))
    return x * np.minimum(1, t / .0008) * np.minimum(1, (d - t) / .02)


def bands(x, low, high):
    """Keep only low..high Hz. Works in a circle, so a loop stays a loop."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (low / np.maximum(f, 1)) ** 4) / np.sqrt(1 + (f / high) ** 4), len(x))


def mix(d, *parts):
    """parts: (when in seconds, how loud, sound)"""
    out = np.zeros(int(d * SR))
    for at, gain, x in parts:
        i = int(at * SR)
        x = x[:len(out) - i]
        out[i:i + len(x)] += gain * x
    return out


def room(x, wet=.12, d=.5):
    t = secs(d)
    echo = bands(rng.normal(size=len(t)) * np.exp(-t * 7 / d), 250, 4500)
    echo /= np.sqrt((echo ** 2).sum())
    size = len(x) + len(t)
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(echo, size), size)
    y[:len(x)] += x / wet
    return y * wet


def loudest(x):
    """Level of the loudest tenth of a second, in dB, ignoring rumble small speakers can't play."""
    x = bands(np.pad(x, 4410), 150, 16000)
    return 10 * np.log10(np.convolve(x ** 2, np.ones(4410) / 4410, 'same').max())


def save(name, x, level):
    x = x * 10 ** ((level - loudest(x)) / 20)
    x = .6 * np.tanh(x / .6)  # rounds off sharp knocks instead of turning the whole sound down
    x[-400:] *= np.linspace(1, 0, 400)
    write(name, x[:, None])


def write(name, x):
    ffmpeg('-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'libvorbis', '-q:a', '4', '-fflags', '+bitexact', str(OUT / f'{name}.ogg'), data=x.astype('f4').tobytes())


def effects():
    # The numbers after each sound are its loudness: things you do all the time are quiet, big moments louder.
    for i, (take, f) in enumerate((('000', 2050), ('002', 2200), ('004', 2120)), 1):
        save(f'menu-click-{i}', mix(.25, (0, .5, rec(IMPACT + f'impactGlass_light_{take}.ogg', .9)), (0, .45, clay(f))), -27)

    for name, tune in (('rosa', ((D5, .2), (A5, .42))), ('marino', ((A5, .2), (FS5, .2), (A5, .4))), ('ferro', ((D5, .13), (D5, .13), (FS5, .42)))):
        parts, at = [], 0
        for f, d in tune:
            parts.append((at, 1, recorder(f, d)))
            at += d * .95
        save(f'someone-waves-{name}', room(mix(at + .1, *parts), .2, .7), -23)

    strum = [(.03 * i, .8, lute(f, 1.7)) for i, f in enumerate((D3, A3, D4, FS4, A4))]
    save('answer-yes', room(mix(1.9, (0, .35, clay(2200)), *strum)), -20)
    save('answer-not-yet', room(mix(1.7, (0, .8, lute(A3, 1.2)), (.16, .8, lute(D4, 1.2)), (.36, 1, lute(E4, 1.3)))), -22)
    save('answer-no', room(mix(1.1, (0, .9, lute(D4, .5, 3)), (.2, 1, lute(B2, .9, 1.8)), (.2, .4, lute(B3, .9, 1.8)))), -22)

    tune = [(.32 + .11 * i, .8, lute(f, 1.6)) for i, f in enumerate((D4, FS4, A4, D5))]
    save('family-with-you', room(mix(2.6, (0, 1, rec(IMPACT + 'impactWood_light_000.ogg')), (.12, .9, rec(IMPACT + 'impactWood_light_002.ogg', 1.1)), *tune, (.8, .14, bell(D6, 1.7))), .15, .8), -19)
    save('family-against-you', room(mix(1.9, (0, .8, rec(RPG + 'doorClose_4.ogg', .95)), (.3, 1, rec(IMPACT + 'impactWood_heavy_000.ogg', .95)), (.3, .5, rec(IMPACT + 'impactWood_light_003.ogg', .8)),
                                          (.78, .5, rec(INK + 'Materials/ceramic_jar_open.wav', .8)), (.8, .6, lute(B2, 1.1, 1.6)))), -19)

    for i, (sand, rate) in enumerate((('land_in_sand', .95), ('land_in_dirt', 1.15), ('land_in_sand', 1.12), ('land_in_dirt', 1.02)), 1):
        grit = bands(rec(INK2 + sand + '.wav', rate, length=.3), 200, 3200)
        save(f'draw-path-{i}', mix(.24, (0, .4, rec(IMPACT + f'impactSoft_medium_00{i}.ogg', 1.5)), (0, .7, rec(IMPACT + f'footstep_grass_00{i}.ogg', .9)), (.005, .5, grit)), -26)
    dust = bands(rec(INK2 + 'land_in_dirt.wav', .6), 200, 2600)
    save('place-building', room(mix(.9, (0, 1, rec(IMPACT + 'impactSoft_heavy_001.ogg', 1.15)), (0, .7, rec(IMPACT + 'impactPlank_medium_002.ogg')), (.05, .45, dust))), -18)

    taps = [(at, g, rec(IMPACT + f'impactWood_medium_00{i}.ogg', p)) for i, (at, g, p) in enumerate(((0, .7, 1.25), (.17, .75, 1.3), (.34, .8, 1.25), (.68, 1, 1.15)))]
    save('home-goes-up', room(mix(2.3, *taps, (.86, .3, clay(1500)), (.95, .3, clay(1800)), (1.02, .35, lute(D4, 1.2)), (1.08, .3, lute(A4, 1.2)))), -20)

    save('diary-birth', room(mix(2.8, (0, .8, bands(rec(INK + 'Items/page_turn.wav', 1.2, .3), 300, 7000)), (.55, .17, bell(A5, 2.1)), (.8, .18, bell(D6, 2)))), -22)
    tune = [(1.5 + at, .5, lute(f, 2)) for at, f in ((0, A4), (.45, FS4), (.9, E4), (1.5, D4), (1.5, D3))]
    save('season-ends', room(mix(6, (0, .55, bell(D4, 5.8)), (3.0, .4, bell(D4, 3)), *tune), .2, 1.6), -20)


def gull(base, calls):
    out = []
    for i in range(calls):
        d = .5 - .04 * i
        t = secs(d)
        u = t / d
        f = base * (.78 + .5 * np.sin(np.pi * np.minimum(1, u * 1.25) ** .6) - .28 * u) * (1 + .012 * np.sin(2 * np.pi * 31 * t))
        phase = 2 * np.pi * np.cumsum(f) / SR
        out += [sum(a * np.sin(n * phase) for n, a in ((1, .7), (2, 1), (3, .55), (4, .3), (5, .12))) * np.sin(np.pi * u) ** .7 * (1 - .1 * i), np.zeros(int(.13 * SR))]
    return np.concatenate(out)


def village(length=48):
    """Everything is laid round a circle of `length` seconds, so the end runs into the start with no join."""
    n = length * SR

    def ring(at, x):
        out = np.zeros(n)
        out[(int(at * SR) + np.arange(len(x))) % n] = x
        return out

    def noise(low, high):
        x = bands(rng.normal(size=n), low, high)
        return x / x.std()

    waves = ((1, 1, .4), (7.4, .7, .65), (13.1, .9, .35), (20.3, .75, .6), (26, 1, .5), (32.8, .65, .3), (38.2, .9, .6), (43.6, .6, .45))
    swell = {side: np.zeros(n) for side in 'lr'}
    wash = {side: np.zeros(n) for side in 'lr'}
    for at, size, pan in waves:
        t = secs(7.5)
        rise = np.where(t < 2.4, np.sin(np.pi / 2 * np.minimum(1, t / 2.4)) ** 3, np.exp(-(t - 2.4) * .75)) * np.minimum(1, (7.5 - t) / 1.5)
        hiss = np.where(t < 2.2, 0, np.minimum(1, (t - 2.2) / .5) * np.exp(-np.maximum(0, t - 2.7) * .9)) * np.minimum(1, (7.5 - t) / 1.5)
        for side, share in (('l', 1 - pan), ('r', pan)):
            swell[side] += ring(at, rise) * size * share ** .5
            wash[side] += ring(at, hiss) * size * share ** .5
    birds = ((4.5, 1180, 3, .3, .2), (6.2, 1330, 2, .17, .35), (17.5, 1240, 4, .22, .8), (29.6, 1130, 2, .28, .65), (40.5, 1290, 3, .2, .15))
    sides = []
    for side in 'lr':
        x = .016 * noise(70, 420) + swell[side] * .08 * noise(90, 700) + wash[side] * .045 * noise(700, 3800)
        far = sum(ring(at, bands(np.pad(gull(f, calls), (0, 2000)), 500, 2600)) * loud * (pan if side == 'r' else 1 - pan) ** .5 for at, f, calls, loud, pan in birds) * .11
        far = far + bands(ring(22, bell(D4, 6)) + .8 * ring(24.6, bell(D4, 6)), 120, 1100) * .016
        t = secs(2.2)
        echo = np.pad(bands(rng.normal(size=len(t)) * np.exp(-t * 2.6), 250, 2600), (0, n - len(t)))
        echo /= np.sqrt((echo ** 2).sum())
        sides.append(x + .6 * far + .9 * np.fft.irfft(np.fft.rfft(far) * np.fft.rfft(echo), n))
    write('village-loop', np.stack(sides, 1))


def check():
    for path in sorted(OUT.glob('*.ogg')):
        loop = path.stem == 'village-loop'
        x = decode(path, 2 if loop else 1)
        peak = np.abs(x).max()
        lead = np.argmax(np.abs(x).max(1) > peak * .1) / SR * 1000
        print(f'{path.stem:24}{len(x) / SR:6.2f} s  peak {20 * np.log10(peak):6.1f} dB  loudest {loudest(x[:, 0]):6.1f} dB  starts after {lead:3.0f} ms  {path.stat().st_size // 1024} KB')
        assert peak < .8, f'{path.stem} is close to clipping'
        if loop:
            assert len(x) == 48 * SR, 'the loop changed length'
            jump, usual = np.abs(x[0] - x[-1]).max(), np.abs(np.diff(x, axis=0)).max()
            ends = [20 * np.log10(np.sqrt((part ** 2).mean())) for part in (x[-SR // 2:], x[:SR // 2])]
            print(f'  join: jump {jump:.4f}, largest jump elsewhere {usual:.4f}; half a second before {ends[0]:.1f} dB, after {ends[1]:.1f} dB')
            assert jump < usual and abs(ends[0] - ends[1]) < 3, 'you would hear the join'
        else:
            late = 15 if path.stem.startswith(('menu', 'answer', 'draw', 'place')) else 80  # a click must answer at once
            assert lead < late and np.abs(x[-20:]).max() < .01, f'{path.stem} starts late or stops short'


def page():
    """One file that works offline and can be sent anywhere: sounds, colours and fonts all go inside."""
    def inside(path, kind):
        return f'data:{kind};base64,' + base64.b64encode(path.read_bytes()).decode()

    html = (HERE / 'page.html').read_text('utf8')
    html = html.replace('/*THEME*/', (ART / 'theme.css').read_text('utf8'))
    html = re.sub(r'\.\./art/fonts/[\w-]+\.woff2', lambda m: inside(HERE / m[0], 'font/woff2'), html)
    sounds = ',\n'.join(f'"{p.stem}":"{base64.b64encode(p.read_bytes()).decode()}"' for p in sorted(OUT.glob('*.ogg')))
    (HERE / 'listen.html').write_text(html.replace('/*SOUNDS*/', sounds), 'utf8', newline='\n')


effects()
village()
check()
page()
