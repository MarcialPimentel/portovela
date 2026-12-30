# Every text colour in theme.css against every ground it sits on; fails under 4.5:1.
import re, sys
css = open(sys.argv[1], encoding='utf8').read()
def tok(block): return dict(re.findall(r'--([\w-]+):\s*(#[0-9a-f]{6})', block))
def lum(h):
    c = [int(h[i:i+2], 16) / 255 for i in (1, 3, 5)]; c = [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c]
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]
day = tok(css.split(':root {')[1].split('}')[0]); eve = {**day, **tok(css.split("evening'] {")[1].split('}')[0])}; bad = 0
for name, t in (('day', day), ('evening', eve)):
    for a, b in [('ink', 'glaze'), ('ink', 'table'), ('ink', 'sea'), ('muted', 'glaze'), ('leaf', 'glaze'), ('brick', 'glaze'), ('on-ink', 'ink')]:
        x, y = sorted((lum(t[a]), lum(t[b]))); r = (y + .05) / (x + .05); bad += r < 4.5; print(f'{name:8} {a:7} on {b:6} {r:4.1f}', '' if r >= 4.5 else 'FAIL')
r = (lum('#ffd23a') + .05) / (lum('#1f3f86') + .05); print(f'both     cobalt  on lemon  {r:4.1f}'); sys.exit(bad > 0 or r < 4.5)
