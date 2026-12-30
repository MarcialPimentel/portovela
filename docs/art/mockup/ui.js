// Title, HUD, asks, family cards and the diary. Words and numbers are samples; nothing here is the game's code.
import { FAMILIES } from './looks.js'
import { plateSVG, SIGNS } from './crests.js'
import { icon, ICONS } from './icons.js'
const $ = (id) => document.getElementById(id), still = matchMedia('(prefers-reduced-motion:reduce)').matches

function drawTitle(el) {
  const W = innerWidth, H = innerHeight, cx = W * .69, cy = H * .5, R = Math.min(H * .47, W * .29), r = R * .74, T = 92, I = 'var(--ink)', leaf = 'M0 0C9 -13 25 -13 33 0C25 13 9 13 0 0Z'
  const ring = (n, f) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${i * 360 / n})">${f(i)}</g>`).join('')
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>
    <pattern id="wall" width="${T}" height="${T}" patternUnits="userSpaceOnUse"><rect width="${T}" height="${T}" fill="var(--glaze)"/><g fill="none" stroke="var(--sea)" stroke-width="4"><circle r="${T * .36}"/><circle cx="${T}" r="${T * .36}"/><circle cy="${T}" r="${T * .36}"/><circle cx="${T}" cy="${T}" r="${T * .36}"/></g><g transform="translate(${T / 2} ${T / 2})" fill="var(--sea)">${[45, 135, 225, 315].map((a) => `<path transform="rotate(${a}) translate(5 0) scale(.62)" d="${leaf}"/>`).join('')}<circle r="4"/></g><path d="M0 0H${T}V${T}" fill="none" stroke="var(--muted)" stroke-opacity=".28" stroke-width="1.6"/></pattern>
    <mask id="hole"><rect width="${W}" height="${H}" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="#000"/></mask></defs>
    <g mask="url(#hole)"><rect width="${W}" height="${H}" fill="url(#wall)"/><circle cx="${cx + 6}" cy="${cy + 12}" r="${R}" fill="#1f3f86" opacity=".3"/>
    <g transform="translate(${cx} ${cy})"><circle r="${R}" fill="#F0B51F" stroke="${'#1F3F86'}" stroke-width="5"/><circle r="${R * .955}" fill="#FDFAF0" stroke="#1F3F86" stroke-width="3"/>
    ${ring(24, (i) => i % 2 ? '' : `<g transform="translate(0 ${-R * .848}) rotate(${-i * 15}) scale(${R / 410})"><circle r="37" fill="${FAMILIES[i / 2].white ? '#FDFAF0' : FAMILIES[i / 2].c}" stroke="#1F3F86" stroke-width="4"/><path transform="translate(-25 -25) scale(.5)" d="${SIGNS[FAMILIES[i / 2].sign]}" fill="${FAMILIES[i / 2].white ? FAMILIES[i / 2].c : '#FDFAF0'}" fill-rule="evenodd"/></g>`)}
    ${ring(12, () => `<g transform="rotate(15) translate(0 ${-R * .848}) scale(${R / 410})" fill="#1F3F86"><path d="${leaf}" transform="translate(4 0)"/><path d="${leaf}" transform="rotate(180) translate(4 0)"/><path d="${leaf}" transform="rotate(-90) scale(.7) translate(5 0)" fill="#E06A34"/><path d="${leaf}" transform="rotate(90) scale(.7) translate(5 0)" fill="#6FA05A"/><circle r="5" fill="#F0B51F"/></g>`)}
    <circle r="${r + 5}" fill="none" stroke="#1F3F86" stroke-width="10"/><circle r="${r + 12}" fill="none" stroke="#F0B51F" stroke-width="5"/></g></g></svg>
    <div class="words"><h1>Portovela</h1><p class="tag">They ask, you answer, and the town remembers.</p><nav><button data-go>Continue</button><button data-go>New city</button><button data-no>Load a city</button><button data-no>Settings</button><button data-no>Quit</button></nav></div>`
  el.style.transformOrigin = `${cx}px ${cy}px`
  return { dx: cx - W / 2, dy: cy - H / 2 }
}
let sayT; export function say(t) { const e = $('say'); e.textContent = t; e.hidden = false; clearTimeout(sayT); sayT = setTimeout(() => { e.hidden = true }, 3200) }

const WHY = { rosa: ['up:You let them farm by their cousins', 'down:The mill is a long walk'], bellini: ['up:Their street is quiet', 'down:You said “not yet” about more room'], conti: ['up:They live on the piazza', 'up:You kept your promise about the well'], marino: ['up:Home is a step from the boats', 'down:No shop on their street'], ferro: ['up:Work is close by', 'down:The path runs through their garden'], vitale: ['up:Plenty of neighbours', 'down:Their feud with Conti'] }
const ASKTEXT = {
  3: ['We want to open a shop on our corner.', 'Everyone walks past here to the boats, and the nearest shop is by the church.', [['Bakery', 'Homes on these streets eat less'], ['Tavern', 'Feuds heal, and families meet']]],
  9: ['Our street needs water.', 'We carry it from the fountain, up the steps, twice a day.', [['Build a well here', 'Costs 20 stone']]],
  5: ['Bless a wedding?', 'My grandson and a Marino girl met at the tavern. Our families stopped speaking years ago.', [['Give your blessing', 'The feud ends. The Contis won’t like it']]],
}
/** town: { asks, go(x, z, dist), project(ask), near(ask, on), mood(fam, mood), evening(on), offset(dx, dy, seconds), districts } */
export function startUI(town, q) {
  const title = $('title'), hud = $('hud'), moods = FAMILIES.map((_, i) => (i === 4 ? 'against' : i % 3 === 1 ? 'unsure' : 'with')); let open = null
  const off = drawTitle(title); town.offset(off.dx, off.dy, 0); addEventListener('resize', () => { if (!title.classList.contains('gone')) { const o = drawTitle(title); town.offset(o.dx, o.dy, 0) } })
  const play = (fast) => { if (fast) title.style.transition = hud.style.transition = 'none'; title.classList.add('gone'); title.inert = true; hud.classList.remove('off'); town.offset(0, 0, fast || still ? 0 : 1.5); town.go(-14, -5, 165) }
  title.addEventListener('click', (e) => { if (e.target.closest('[data-go]')) play(); else if (e.target.closest('[data-no]')) { hud.classList.remove('off'); [...hud.children].forEach((c) => c.id !== 'say' && (c.style.visibility = 'hidden')); say('Not in this mock-up'); setTimeout(() => { [...hud.children].forEach((c) => { c.style.visibility = '' }); if (!title.classList.contains('gone')) hud.classList.add('off') }, 3200) } })
  $('date').innerHTML = `<b>Spring</b><button aria-label="Pause" data-s="0">❚❚</button><button aria-label="Normal speed" data-s="1" aria-pressed="true">1</button><button aria-label="Fast" data-s="2">2</button><button aria-label="Faster" data-s="4">3</button>`
  $('date').onclick = (e) => { const b = e.target.closest('button'); if (b) { town.speed = +b.dataset.s;[...$('date').querySelectorAll('button')].forEach((x) => x.setAttribute('aria-pressed', x === b)) } }
  $('goods').innerHTML = [['food', 340], ['wood', 128], ['stone', 86], ['metal', 41], ['tools', 23], ['leather', 12], ['medicine', 9], ['finery', 4]].map(([g, n]) => `<span title="${g[0].toUpperCase() + g.slice(1)}">${icon(g, 34)}${n}</span>`).join('')
  $('tools').innerHTML = [['path', 'Path'], ['paving', 'Paving'], ['work', 'Work'], ['water', 'Water'], ['landmark', 'Landmark'], ['undo', 'Pull up']].map(([i, t]) => `<button>${icon(i, 46)}${t}</button>`).join(''); $('tools').onclick = (e) => e.target.closest('button') && say('Building isn’t in this mock-up')
  $('side').innerHTML = `<button id="bd">${icon('diary', 46)}Diary</button><button id="bm">${icon('menu', 46)}Menu</button>`
  $('bm').onclick = () => { close(); title.style.transition = ''; title.classList.remove('gone'); title.inert = false; hud.classList.add('off'); const o = drawTitle(title); town.offset(o.dx, o.dy, 1); town.home() }
  $('mock').innerHTML = `<b>Mock-up only: fly to</b>${town.districts.map((d) => `<button data-d="${d.id}">${d.name}</button>`).join('')}<button id="eve">Evening</button>`
  $('mock').onclick = (e) => { const d = town.districts.find((d) => d.id === e.target.dataset.d); if (d) { close(); town.go(d.x, d.z, d.dist * 1.3) } }
  let eve = false; const evening = (on) => { eve = on; document.documentElement.dataset.time = on ? 'evening' : ''; town.evening(on); $('eve').textContent = on ? 'Day' : 'Evening' }; $('eve').onclick = () => evening(!eve)
  const close = () => { for (const i of ['ask', 'family', 'book']) $(i).hidden = true; if (open) town.near(open, false); open = null }
  const fams = () => { $('fams').innerHTML = FAMILIES.map((f, i) => `<button data-f="${i}" class="${town.asks.some((a) => a.fam === i) ? 'ask' : ''}" aria-label="${f.name}, ${{ with: 'with you', unsure: 'undecided', against: 'against you' }[moods[i]]}${town.asks.some((a) => a.fam === i) ? ', waiting for you' : ''}">${plateSVG(f, moods[i], 50)}</button>`).join('') }
  FAMILIES.forEach((_, i) => town.mood(i, moods[i])); fams()
  $('fams').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.f, a = town.asks.find((a) => a.fam === i); a ? openAsk(a) : openFamily(i) }
  const setMood = (i, m) => { moods[i] = m; town.mood(i, m); fams() }
  function openAsk(a) {
    close(); open = a; town.go(a.x, a.z + 2, 74); const f = FAMILIES[a.fam], [t, why, picks] = ASKTEXT[a.fam], c = $('ask')
    c.innerHTML = `<button class="x" aria-label="Close">✕</button><div class="head">${plateSVG(f, moods[a.fam], 62)}<div><h3>${f.name}</h3><span>${{ man: 'Fisherman', woman: 'Mother', elder: 'Grandfather' }[a.age]}</span></div></div><p>“${t}”</p><p class="why">${why}</p>${picks.map(([n, d]) => `<button class="pick" data-yes="${n}"><b>${n}</b>${d}</button>`).join('')}<div class="half"><button class="pick" data-a="promise"><b>Not yet</b></button><button class="pick" data-a="no"><b>No</b></button></div>`
    c.hidden = false; town.near(a, true); track()
    c.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; if (b.className === 'x') return close()
      close(); if (b.dataset.yes) { setMood(a.fam, 'with'); say(`${f.name}: “Grazie! We’ll start today.”`) } else if (b.dataset.a === 'no') { setMood(a.fam, 'against'); say(`${f.name} trudge home and close the shutters`) } else say(`${f.name} will hold you to that`)
      town.done(a); fams()
    }
  }
  function openFamily(i) {
    close(); const f = FAMILIES[i], c = $('family'), draw = () => {
      c.innerHTML = `<button class="x" aria-label="Close">✕</button><div class="head">${plateSVG(f, moods[i], 74)}<div><h3>${f.name}</h3><span>${f.trade || 'Sample family'}</span></div></div><h3>${{ with: 'With you', unsure: 'Undecided', against: 'Against you' }[moods[i]]}</h3><ul>${(WHY[f.id] ?? ['up:Their street is paved', 'down:Too far from water']).map((w) => `<li class="${w.split(':')[0]}">${w.split(':')[1]}</li>`).join('')}</ul><p class="why">Mock-up only: see their houses when they are</p><div class="half"><button class="pick" data-m="with"><b>With</b></button><button class="pick" data-m="unsure"><b>Unsure</b></button><button class="pick" data-m="against"><b>Against</b></button></div>`
    }; draw(); c.hidden = false; const h = town.homeOf(i); if (h) town.go(h.x, h.z + 2, 80)
    c.onclick = (e) => { const b = e.target.closest('button'); if (b?.className === 'x') return close(); if (b?.dataset.m) { setMood(i, b.dataset.m); draw() } }
  }
  $('bd').onclick = () => { close(); const e = (i, w, t) => `<div>${plateSVG(FAMILIES[i], 'unsure', 58)}<p><i>${w}</i>${t}</p></div>`; $('book').innerHTML = `<h2>The town’s diary</h2>${e(3, 'The first spring', 'A boat came in on an empty bay. The Marinos put up a tent and waved.')}${e(0, 'That summer', 'You gave the Rosas the field by the mill. They have baked there ever since.')}${e(4, 'The next autumn', 'You paved the Ferros’ garden. They closed their shutters.')}${e(5, 'Two winters on', 'You told the Vitales “not yet” about the tavern. They are still waiting.')}${e(2, 'Last spring', 'Old Conti died in the house by the church. His daughter took the quarry, and wants a shop instead.')}<button class="x" aria-label="Close">✕</button>`; $('book').hidden = false; $('book').querySelector('.x').onclick = close }
  function track() { if (!open) return; const p = town.project(open), c = $('ask'); c.style.left = Math.min(innerWidth - c.offsetWidth - 210, Math.max(90, p.x + 62)) + 'px'; c.style.top = Math.min(innerHeight - c.offsetHeight - 112, Math.max(84, p.y - 130)) + 'px'; requestAnimationFrame(track) }
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close() })
  town.onAsk = (a) => openAsk(a)
  // straight to a screen, for pictures
  if (q.get('play') != null) play(true); if (q.get('eve') != null) evening(true); if (q.get('open') === 'ask') openAsk(town.asks[0]); if (q.get('open') === 'family') openFamily(+(q.get('f') ?? 4)); if (q.get('open') === 'diary') $('bd').click(); if (q.get('bare') != null) { hud.style.display = 'none' }
}
