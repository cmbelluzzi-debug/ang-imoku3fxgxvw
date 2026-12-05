/* AngolOn Classroom: one teaching area that reuses existing resources (Learn › Sound Lab, Language Lab, Words, scene pictures, conversation prompts, games).
   Teacher first: a laptop plugged into a TV. Everything opens in any order; there is no sequence, no score, no account and nothing about a learner is stored.
   The same boards work on a phone for independent practice (single column, same content).
   Data is read from files that already ship: learn/textbook/expansion/v53-data.js (window.AP_V53) and test/assessment/teacher/scenes.js (pictures and labelled spots only; the teacher ladders and keys stay encrypted elsewhere).
   Only UI preferences are saved on this device: the temporary computer-voice switch. Audio goes through Angolon.speak (shared/js/voice-hub.js): Chrisler recording first, otherwise silent unless the teacher switches the temporary computer voice on. */
(function(){
  const A = window.Angolon; if (!A) return;
  const hu = () => A.lang() === 'hu';
  const L = (en, h) => hu() ? h : en;
  const D = () => window.AP_V53 || {sound:[], vocab:[], lab:[], games:{}};
  const SC = () => window.ANGOLON_SCENES || {};
  const root = document.getElementById('cls-root');
  const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); Object.entries(attrs || {}).forEach(([k, v]) => { if (v === false || v == null) return; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }); kids.flat().forEach(c => { if (c == null || c === false) return; e.append(c.nodeType ? c : document.createTextNode(c)); }); return e; };
  const go = p => { location.hash = p; };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const say = (text, o) => A.speak && A.speak(Object.assign({text}, o || {}));
  let keyHandler = null;
  const setKeys = f => { keyHandler = f; };
  document.addEventListener('keydown', e => { if (!keyHandler || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.altKey || e.ctrlKey || e.metaKey) return; keyHandler(e); });

  /* ---------- shared chrome ---------- */
  function voiceSwitch(){
    if (!A.voiceHub || !A.voiceHub.canSpeak()) return h('span', {class: 'cls-voice'}, L('Sound: you say it. (No audio in this browser.)', 'Hang: te mondod ki. (Ebben a böngészőben nincs hang.)'));
    const on = A.voiceHub.pref();
    const b = h('button', {type: 'button', class: 'cls-tool sm', 'aria-pressed': String(on), title: L('Temporary computer voice, for when Chrisler recordings are not ready', 'Ideiglenes számítógépes hang, amíg nincs kész Chrisler-felvétel')}, (on ? '🔊 ' : '🔇 ') + L(on ? 'Computer voice: on (temporary)' : 'Computer voice: off', on ? 'Számítógépes hang: be (ideiglenes)' : 'Számítógépes hang: ki'));
    b.onclick = () => { A.voiceHub.setPref(!on); A.voiceHub.stop(); render(); };
    return b;
  }
  function bar(title, extra){
    return h('div', {class: 'cls-bar'}, h('a', {class: 'cls-btn', href: '#/'}, '← ' + L('Classroom', 'Tanterem')), h('h1', {}, title), extra,
      h('button', {type: 'button', class: 'cls-tool', onclick: () => { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch(e){} }}, '⛶ ' + L('Full screen', 'Teljes képernyő')),
      voiceSwitch());
  }
  function keysHint(extra){ return h('p', {class: 'cls-keys'}, h('kbd', {}, '←'), ' ', h('kbd', {}, '→'), ' ' + L('move', 'lépés') + (extra ? ' · ' + extra : '') + ' · ', h('kbd', {}, 'Esc'), ' ' + L('back to the Classroom', 'vissza a Tanterembe')); }
  const goHome = e => { if (e.key === 'Escape') go('#/'); };

  /* ---------- hub ---------- */
  const TILES = () => [
    ['picture', L('Show a picture', 'Mutass egy képet'), L('Start with one word, then a phrase, then a sentence. Twelve scenes, open-ended.', 'Egy szóval kezdd, aztán kifejezés, aztán mondat. Tizenkét jelenet, nyitott feladat.')],
    ['words', L('Word boards', 'Szótáblák'), L('Big cards for everyday words, food, animals, colours, body, time and more. Cover them to recall.', 'Nagy kártyák mindennapi szavakhoz, ételekhez, állatokhoz, színekhez, testrészekhez, időhöz és más témákhoz. Letakarhatók felidézéshez.')],
    ['numbers', L('Numbers: thirteen or thirty?', 'Számok: thirteen vagy thirty?'), L('Teen and tens side by side, with the stressed beat shown.', 'A -teen és a -ty számok egymás mellett, a hangsúlyos ütemmel.')],
    ['vw', L('Sounds: V or W?', 'Hangok: V vagy W?'), L('Four word pairs with mouth tips: vine and wine, vest and west.', 'Négy szópár szájtippekkel: vine és wine, vest és west.')],
    ['usedto', L('Grammar: used to, be used to, get used to', 'Nyelvtan: used to, be used to, get used to'), L('One contrast on the screen at a time, then a choose-one moment.', 'Egyszerre egy ellentét a képernyőn, majd egy választós pillanat.')],
    ['talk', L('Speaking cards and games', 'Beszédkártyák és játékok'), L('This or that, would you rather, describe it without naming it. Pass is always allowed.', 'Ez vagy az, mit választanál, írd le a nevét nélkül. A passz mindig megengedett.')]
  ];
  function hub(){
    const more = [[L('Learning Library', 'Tanulási könyvtár'), 'learn/textbook/index.html#/hub'], ['Sound Lab', 'learn/textbook/index.html#/sound'], ['Language Lab', 'learn/textbook/index.html#/lab'], [L('Words', 'Szavak'), 'words/'], [L('Games', 'Játékok'), 'play/'], [L('Prototype Lab', 'Prototípus labor'), 'lab/'], [L('Methodology', 'Módszertan'), 'methodology/']];
    root.replaceChildren(
      h('h1', {}, L('Classroom', 'Tanterem')),
      h('p', {class: 'cls-lead'}, L('Teaching boards for a laptop and a big screen. Pick anything, in any order, and leave whenever you like. Nothing here is scored or saved.', 'Tanítási táblák laptopra és nagy képernyőre. Válassz bármit, bármilyen sorrendben, és bármikor kiléphetsz. Itt semmit nem pontozunk és nem mentünk.')),
      h('div', {class: 'cls-top'}, voiceSwitch(), h('button', {type: 'button', class: 'cls-tool sm', onclick: () => A.setPresent && A.setPresent(!A.present())}, '🖥 ' + L('Big-screen text', 'Nagy képernyős szöveg')), h('span', {class: 'cls-sp'})),
      h('div', {class: 'cls-grid'}, TILES().map(([id, t, d]) => h('article', {class: 'cls-card'}, h('h2', {}, t), h('p', {}, d), h('a', {class: 'cls-btn go', href: '#/' + id}, L('Open', 'Megnyitás') + ' →')))),
      h('div', {class: 'cls-more'}, h('h2', {}, L('Go deeper (existing pages)', 'Mélyebbre (meglévő oldalak)')), h('div', {class: 'cls-links'}, more.map(([t, p]) => h('a', {class: 'cls-tool', href: A.href(p)}, t)), h('a', {class: 'cls-tool', 'data-mode-only': 'chrisler', href: A.href('test/assessment/teacher/')}, L('Guided assessment (one skill at a time)', 'Vezetett felmérés (egyszerre egy készség)')))),
      h('p', {class: 'cls-note'}, L('Student phones are often not allowed in class, so the boards are made for the teacher’s screen first. On a phone the same boards work for practice on your own. Private teacher guidance and answer keys are never part of this area.', 'A diáktelefonok gyakran nem használhatók órán, ezért a táblák elsősorban a tanári képernyőre készültek. Telefonon ugyanezek önálló gyakorlásra is jók. A tanári útmutatók és megoldókulcsok sosem részei ennek a résznek.'))
    ); setKeys(null);
  }

  /* ---------- picture to sentence ---------- */
  const FOLLOW = () => [L('What can you see?', 'Mit látsz?'), L('Who is here?', 'Ki van itt?'), L('What is happening?', 'Mi történik?'), L('What is on the left? On the right?', 'Mi van balra? Jobbra?'), L('What colour is it?', 'Milyen színű?'), L('What would you do here?', 'Te mit csinálnál itt?')];
  function picture(id){
    const S = SC(), ids = Object.keys(S);
    if (!id || !S[id]) {
      root.replaceChildren(bar(L('Show a picture', 'Mutass egy képet')), h('div', {class: 'cls-stage'}, h('p', {class: 'cls-lead'}, L('Choose a scene. The picture stays open: model, label and describe in whatever order suits the class.', 'Válassz egy jelenetet. A kép nyitva marad: modellezz, nevezz meg és írj le bármilyen sorrendben.')),
        h('div', {class: 'cls-thumbs'}, ids.map(k => h('button', {type: 'button', class: 'cls-thumb', onclick: () => go('#/picture/' + k)}, h('img', {src: A.href('test/assessment/teacher/' + S[k].img), alt: k, loading: 'lazy'}), h('span', {}, L(k, k)))))), keysHint()); setKeys(goHome); return;
    }
    const i = ids.indexOf(id), step = {n: 0}; let all = false, q = 0; const open = new Set();
    const spots = Object.entries(S[id].hot).filter(([, v]) => v);
    const imgBox = h('div', {class: 'cls-img'}, h('img', {src: A.href('test/assessment/teacher/' + S[id].img), alt: id}));
    const steps = [[L('1 · Word', '1 · Szó'), L('Point and ask: What is it?', 'Mutass rá: Mi ez?'), 'bus'], [L('2 · Phrase', '2 · Kifejezés'), L('Add a describing word: colour, size, number.', 'Adj hozzá egy jelzőt: szín, méret, szám.'), 'a blue bus'], [L('3 · Sentence', '3 · Mondat'), L('Put it together. Then ask: what else?', 'Rakd össze. Aztán kérdezz: mi más?'), 'It’s a blue bus.']];
    const stepEls = steps.map(([t, d, ex], k) => h('button', {type: 'button', class: 'cls-step', onclick: () => { step.n = k; paint(); }}, h('b', {}, t), d, h('em', {}, ex)));
    const follow = h('p', {class: 'cls-q'}), pins = [];
    spots.forEach(([name, [x, y]], k) => { const p = h('button', {type: 'button', class: 'cls-pin q', style: `left:${x}%;top:${y}%`, 'aria-label': L('Reveal a word', 'Szó felfedése'), onclick: () => { open.has(name) ? open.delete(name) : (open.add(name), say(name, {kind: 'word'})); paint(); }}, '?'); pins.push([name, p]); imgBox.append(p); });
    function paint(){ pins.forEach(([n, p]) => { const on = all || open.has(n); p.textContent = on ? n : '?'; p.classList.toggle('q', !on); p.classList.toggle('open', on); }); stepEls.forEach((e, k) => e.classList.toggle('on', k === step.n)); follow.textContent = FOLLOW()[q % FOLLOW().length]; tg.setAttribute('aria-pressed', String(all)); tg.textContent = all ? L('Hide words', 'Szavak elrejtése') : L('Show all words', 'Minden szó mutatása'); }
    const tg = h('button', {type: 'button', class: 'cls-btn', 'aria-pressed': 'false', onclick: () => { all = !all; paint(); }});
    const nav = d => go('#/picture/' + ids[(i + d + ids.length) % ids.length]);
    root.replaceChildren(bar(id.charAt(0).toUpperCase() + id.slice(1), h('a', {class: 'cls-tool', href: '#/picture'}, '▦ ' + L('All pictures', 'Összes kép'))),
      h('div', {class: 'cls-stage'}, h('div', {class: 'cls-pic'}, imgBox, h('div', {}, h('div', {class: 'cls-steps'}, stepEls), h('div', {class: 'cls-ctl'}, tg, h('button', {type: 'button', class: 'cls-btn', onclick: () => { q++; paint(); }}, L('Another question', 'Másik kérdés'))), follow))),
      h('div', {class: 'cls-ctl'}, h('button', {type: 'button', class: 'cls-btn', onclick: () => nav(-1)}, '← ' + L('Previous picture', 'Előző kép')), h('button', {type: 'button', class: 'cls-btn go', onclick: () => nav(1)}, L('Next picture', 'Következő kép') + ' →'), h('button', {type: 'button', class: 'cls-btn', onclick: () => go('#/picture/' + ids[Math.floor(Math.random() * ids.length)])}, '🎲 ' + L('Surprise me', 'Lepj meg'))),
      keysHint(L('<kbd>W</kbd> words', 'W szavak').replace(/<[^>]+>/g, '') ), h('p', {class: 'cls-note'}, L('Tap a ? to reveal one word. The same pictures are used in the guided assessment, so for assessment days pick a different picture.', 'Koppints egy ?-re egy szó felfedéséhez. Ugyanezek a képek a vezetett felmérésben is szerepelnek, ezért felmérés napján válassz másikat.')));
    setKeys(e => { if (e.key === 'ArrowRight') nav(1); else if (e.key === 'ArrowLeft') nav(-1); else if (e.key === 'Escape') go('#/picture'); else if (e.key.toLowerCase() === 'w') { all = !all; paint(); } else if (e.key === ' ') { e.preventDefault(); q++; paint(); } }); paint();
  }

  /* ---------- word boards ---------- */
  function wordSets(){
    const d = D(), out = [];
    d.vocab.forEach(s => out.push({id: 'v-' + s.id, title: hu() && s.title_hu ? s.title_hu : s.title, group: 'words', items: s.words.map(w => ({t: w.en, hu: w.hu, def: w.definition, ex: w.example, em: ''}))}));
    d.sound.filter(s => ['colors', 'shapes', 'body', 'days', 'months', 'time', 'classroom', 'routine'].includes(s.id)).forEach(s => out.push({id: 's-' + s.id, title: s.title.replace(/\s*\(.*$/, ''), group: 'pictures', items: s.items.map(it => ({t: it.t, say: it.s || it.t, em: s.kind === 'color' ? '' : it.v, sw: s.kind === 'color' ? it.v : ''}))}));
    return out;
  }
  function words(id){
    const sets = wordSets(), set = sets.find(s => s.id === id);
    if (!set) {
      root.replaceChildren(bar(L('Word boards', 'Szótáblák')), h('div', {class: 'cls-stage'}, h('p', {class: 'cls-lead'}, L('Pick a board. Tap a card to see it big. Use Cover to hide the words and recall them.', 'Válassz egy táblát. Koppints egy kártyára, és nagyban látod. A Letakarás elrejti a szavakat felidézéshez.')),
        ['pictures', 'words'].map(g => h('div', {style: 'margin-bottom:16px'}, h('h2', {style: 'font-size:1em;color:#6b5a3a;letter-spacing:.04em;text-transform:uppercase'}, g === 'pictures' ? L('Picture boards', 'Képes táblák') : L('Word and phrase boards', 'Szó- és kifejezéstáblák')), h('div', {class: 'cls-links'}, sets.filter(s => s.group === g).map(s => h('a', {class: 'cls-btn', href: '#/words/' + s.id}, s.title, ' ', h('small', {}, '(' + s.items.length + ')'))))))), keysHint()); setKeys(goHome); return;
    }
    let cover = false, showHu = false, order = set.items.slice();
    const grid = h('div', {class: 'cls-words'});
    const spot = k => {
      const it = order[k], ov = h('div', {class: 'cls-spot', role: 'dialog', 'aria-label': it.t}), close = () => { ov.remove(); document.removeEventListener('keydown', ek); setKeys(ks); };
      const ek = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') { close(); spot((k + 1) % order.length); } else if (e.key === 'ArrowLeft') { close(); spot((k - 1 + order.length) % order.length); } };
      ov.append(it.sw ? h('span', {style: `width:min(40vw,320px);height:min(40vw,320px);border-radius:50%;background:${it.sw};border:6px solid #fff;box-shadow:0 8px 30px rgba(0,0,0,.25)`}) : (it.em ? h('div', {class: 'big'}, it.em) : null), h('div', {class: 'big'}, it.t), it.def ? h('div', {class: 'def'}, it.def) : null, it.ex ? h('div', {class: 'ex'}, '“' + it.ex + '”') : null, showHu && it.hu ? h('div', {class: 'def'}, it.hu) : null,
        h('div', {class: 'row'}, h('button', {type: 'button', class: 'cls-btn', onclick: () => { close(); spot((k - 1 + order.length) % order.length); }}, '←'), h('button', {type: 'button', class: 'cls-btn go', onclick: () => say(it.say || it.t, {kind: 'word'})}, '🔊 ' + L('Say it', 'Mondd ki')), h('button', {type: 'button', class: 'cls-btn', onclick: () => { close(); spot((k + 1) % order.length); }}, '→'), h('button', {type: 'button', class: 'cls-btn', onclick: close}, '✕ ' + L('Close', 'Bezár'))));
      document.body.append(ov); document.addEventListener('keydown', ek); setKeys(null); ov.querySelector('.go').focus();
    };
    const ks = e => { if (e.key === 'Escape') go('#/words'); else if (e.key.toLowerCase() === 'c') { cover = !cover; paintG(); } };
    function paintG(){ grid.replaceChildren(...order.map((it, k) => h('button', {type: 'button', class: 'cls-w' + (cover ? ' cover' : ''), onclick: () => { spot(k); }}, it.sw ? h('span', {style: `width:64px;height:64px;border-radius:50%;background:${it.sw};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.25)`}) : (it.em ? h('span', {class: 'em'}, it.em) : null), h('b', {}, it.t), showHu && it.hu ? h('small', {}, it.hu) : null))); cv.setAttribute('aria-pressed', String(cover)); cv.textContent = cover ? L('Uncover', 'Felfed') : L('Cover words', 'Szavak letakarása'); hb.setAttribute('aria-pressed', String(showHu)); }
    const cv = h('button', {type: 'button', class: 'cls-chip', onclick: () => { cover = !cover; paintG(); }}), hb = h('button', {type: 'button', class: 'cls-chip', onclick: () => { showHu = !showHu; paintG(); }}, L('Hungarian', 'Magyar'));
    root.replaceChildren(bar(set.title, h('a', {class: 'cls-tool', href: '#/words'}, '▦ ' + L('All boards', 'Összes tábla'))), h('div', {class: 'cls-stage'}, h('div', {class: 'cls-ctl', style: 'margin:0 0 14px'}, cv, hb, h('button', {type: 'button', class: 'cls-chip', onclick: () => { order = shuffle(order); paintG(); }}, '🔀 ' + L('Shuffle', 'Keverés'))), grid), keysHint(L('C cover', 'C letakarás'))); setKeys(ks); paintG();
  }

  /* ---------- pair boards: numbers and V/W ---------- */
  const beat = w => /teen$/.test(w) ? w.replace(/teen$/, '-TEEN') : (/ty$/.test(w) ? w.replace(/ty$/, '').toUpperCase() + '-ty' : w);
  /* Isolated sounds (Chris's recordings). Shown as audio unavailable if the recording is not in the library. */
  function iso(){
    const st = h('span', {class: 'cls-voice', role: 'status'});
    const btn = k => h('button', {type: 'button', class: 'cls-chip', 'aria-label': L('Sound ', 'Hang ') + k, onclick: () => { if (A.voice && A.voice.has({type: 'phoneme', key: k})) { st.textContent = ''; A.speak({kind: 'phoneme', key: k}); } else st.textContent = L('Audio is not available yet. Say it yourself.', 'A hang még nem elérhető. Mondd te.'); }}, '🔈 /' + k + '/');
    return h('div', {class: 'cls-ctl'}, h('b', {}, L('Isolated sounds', 'Különálló hangok')), btn('v'), btn('w'), st);
  }
  function pairBoard(setId, title, tips){
    const set = D().sound.find(s => s.id === setId); if (!set) { root.replaceChildren(bar(title), h('p', {}, L('This board is not available.', 'Ez a tábla nem érhető el.'))); return; }
    let g = 0, pairs = set.groups.slice(), flip = false, showBeat = false, picked = null, cueOn = false;
    const stage = h('div', {class: 'cls-stage'}), cue = h('div', {class: 'cls-cue'});
    function paint(){
      const [a, b] = pairs[g].map(k => set.items[k]), sides = flip ? [b, a] : [a, b];
      const side = it => h('button', {type: 'button', class: 'cls-side' + (picked === it ? ' pick' : ''), 'aria-label': it.s, onclick: () => { picked = null; say(it.s, {kind: 'word', key: it.s}); }}, setId === 'numbers' ? h('span', {class: 'big'}, it.t) : [h('span', {class: 'em'}, it.v), h('span', {class: 'big', style: 'font-size:clamp(3rem,9vw,7rem)'}, it.t)], h('span', {class: 'sub'}, setId === 'numbers' ? (showBeat ? beat(it.s) : '') : (showBeat ? it.s : '')));
      cue.className = 'cls-cue' + (cueOn ? ' show' : ''); cue.textContent = picked ? L('Say: ', 'Mondd: ') + picked.s : '';
      stage.replaceChildren(h('div', {class: 'cls-pair'}, sides.map(side)), cue, h('div', {class: 'cls-tip'}, tips.map(t => h('div', {}, t))), ...(setId === 'wv' ? [iso()] : []), h('div', {class: 'cls-ctl'}, h('button', {type: 'button', class: 'cls-btn', onclick: () => step(-1)}, '←'), h('span', {}, (g + 1) + ' / ' + pairs.length), h('button', {type: 'button', class: 'cls-btn go', onclick: () => step(1)}, L('Next pair', 'Következő pár') + ' →'), h('button', {type: 'button', class: 'cls-chip', 'aria-pressed': String(showBeat), onclick: () => { showBeat = !showBeat; paint(); }}, setId === 'numbers' ? L('Show the beat', 'Hangsúly mutatása') : L('Show the words said', 'A kimondott szavak')), h('button', {type: 'button', class: 'cls-chip', onclick: () => { flip = !flip; paint(); }}, '⇄ ' + L('Swap sides', 'Oldalcsere')), h('button', {type: 'button', class: 'cls-chip', onclick: () => { pairs = shuffle(pairs); g = 0; paint(); }}, '🔀 ' + L('Mix the order', 'Sorrend keverése')), h('button', {type: 'button', class: 'cls-chip', onclick: () => { picked = [a, b][Math.floor(Math.random() * 2)]; cueOn = false; paint(); stage.querySelectorAll('.cls-side').forEach(s => s.classList.remove('pick')); }}, '🎯 ' + L('Pick one for me', 'Válassz nekem')), h('button', {type: 'button', class: 'cls-chip', 'aria-pressed': String(cueOn), onclick: () => { cueOn = !cueOn; paint(); }}, '👁 ' + L('Teacher cue (private)', 'Tanári súgó (privát)'))));
    }
    const step = d => { g = (g + d + pairs.length) % pairs.length; picked = null; cueOn = false; paint(); };
    root.replaceChildren(bar(title, h('a', {class: 'cls-tool', href: A.href('learn/textbook/index.html#/sound/' + setId)}, L('More practice: Sound Lab', 'Több gyakorlás: Sound Lab'))), stage, keysHint(L('B beat · P pick one', 'B ütem · P válassz')), h('p', {class: 'cls-note'}, L('“Pick one for me” chooses a side without showing it. “Teacher cue” shows what to say, so keep it off the shared screen if you want the class to guess. Hearing and saying are separate: ask them to point first, then say it.', 'A „Válassz nekem” kiválaszt egy oldalt anélkül, hogy megmutatná. A „Tanári súgó” megmutatja, mit mondj, ezért ha a csoportnak kell kitalálnia, ne a közös képernyőn használd. A hallás és a kimondás külön dolog: előbb mutassanak rá, aztán mondják ki.')));
    setKeys(e => { if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key.toLowerCase() === 'b') { showBeat = !showBeat; paint(); } else if (e.key.toLowerCase() === 'p') { picked = [0, 1][Math.floor(Math.random() * 2)] ? set.items[pairs[g][1]] : set.items[pairs[g][0]]; paint(); } else if (e.key === 'Escape') go('#/'); }); paint();
  }
  const numbers = () => pairBoard('numbers', L('Numbers: thirteen or thirty?', 'Számok: thirteen vagy thirty?'), [L('-teen numbers have the beat at the END: thir-TEEN. -ty numbers have it at the START: THIR-ty.', 'A -teen számoknál a hangsúly a VÉGÉN van: thir-TEEN. A -ty számoknál az ELEJÉN: THIR-ty.'), L('For an important number, add the digits: thirteen, one-three.', 'Fontos számnál mondd el a számjegyeket is: thirteen, one-three.')]);
  const vw = () => pairBoard('wv', L('Sounds: V or W?', 'Hangok: V vagy W?'), [L('V: let your top teeth touch your bottom lip lightly. vine, vest.', 'V: a felső fogad finoman érintse az alsó ajkad. vine, vest.'), L('W: round your lips, no teeth. wine, west. Keep it gentle: you don’t need to push.', 'W: kerekítsd az ajkad, fog nélkül. wine, west. Finoman: nem kell erőltetni.')]);

  /* ---------- used to ---------- */
  function usedto(){
    const lab = (D().lab || []).find(l => l.id === 'used-to') || {mc: [], ctx: []};
    const COLS = [
      ['used to', L('USED TO + base verb', 'USED TO + igető'), L('A past habit or state. Not true now.', 'Régi szokás vagy állapot. Ma már nem igaz.'), 'I used to take the bus.', L('Which one fits your life?', 'Melyik illik hozzád?')],
      ['be used to', L('BE USED TO + noun / -ing', 'BE USED TO + főnév / -ing'), L('It feels normal and familiar now.', 'Most már megszokott, természetes.'), 'I’m used to walking.', ''],
      ['get used to', L('GET USED TO + noun / -ing', 'GET USED TO + főnév / -ing'), L('It is starting to feel normal.', 'Kezd megszokottá válni.'), 'I’m getting used to leaving earlier.', '']
    ];
    let on = -1, qi = 0, done = false; const mc = lab.mc || [];
    const cols = h('div', {class: 'cls-three'}), prac = h('div', {class: 'cls-stage', style: 'margin-top:18px'});
    function paint(){
      cols.replaceChildren(...COLS.map((c, k) => h('button', {type: 'button', class: 'cls-col' + (on === k ? ' on' : ''), 'aria-pressed': String(on === k), onclick: () => { on = on === k ? -1 : k; say(c[3], {kind: 'grammar', key: 'AO-CL-001.' + (k + 1)}); paint(); }}, h('h3', {}, c[0]), h('p', {}, c[1]), h('p', {}, c[2]), on === k || on === -1 ? h('p', {class: 'ex'}, c[3]) : null, on === k && c[4] ? h('p', {}, c[4]) : null)));
      const q = mc[qi % Math.max(1, mc.length)]; if (!q) { prac.replaceChildren(); return; }
      prac.replaceChildren(h('p', {class: 'cls-teachonly'}, L('Choose-one moment. No score, nothing saved: ask the class first, then tap.', 'Választós pillanat. Nincs pontszám, semmi nem mentődik: előbb kérdezd a csoportot, aztán koppints.')), h('p', {class: 'cls-q'}, q[0]), h('div', {class: 'cls-opts'}, q[1].map((o, oi) => h('button', {type: 'button', class: 'cls-opt' + (done ? (oi === q[2] ? ' right' : ' other') : ''), onclick: () => { done = true; paint(); }}, o))), h('div', {class: 'cls-ctl'}, h('button', {type: 'button', class: 'cls-btn go', onclick: () => { qi++; done = false; paint(); }}, L('Next question', 'Következő kérdés') + ' →')));
    }
    root.replaceChildren(bar(L('Used to, be used to, get used to', 'Used to, be used to, get used to'), h('a', {class: 'cls-tool', href: A.href('learn/textbook/index.html#/lab/used-to')}, L('Full Language Lab lesson', 'Teljes Language Lab lecke'))), h('div', {class: 'cls-stage'}, h('p', {class: 'cls-lead'}, L('Three things can sound alike. Tap one to focus the screen on it.', 'Három dolog hangozhat hasonlóan. Koppints egyre, hogy a képernyő arra fókuszáljon.')), cols), prac, keysHint(L('Space next question', 'Szóköz következő kérdés')));
    setKeys(e => { if (e.key === ' ') { e.preventDefault(); qi++; done = false; paint(); } else if (e.key === '1' || e.key === '2' || e.key === '3') { on = (+e.key) - 1; paint(); } else if (e.key === 'Escape') go('#/'); }); paint();
  }

  /* ---------- speaking cards and games ---------- */
  function talk(){
    const G = D().games || {}, tot = G.this_or_that || {levels: [], pairs: []}, wyr = G.would_you_rather || {};
    const pool = (tot.pairs || []).filter(p => Array.isArray(p) && p.length === 2), wyrList = Object.values(wyr).filter(x => typeof x === 'string');
    const everyday = (D().vocab.find(v => v.id === 'everyday') || {words: []}).words, objs = D().vocab.flatMap(v => v.words).filter(w => /^[a-z]+$/.test(w.en)).slice(0, 80);
    let mode = 'tot', lvl = 0, deck = shuffle(pool), di = 0, wi = 0, deckW = shuffle(wyrList), deckO = shuffle(objs), dj = 0;
    const stage = h('div', {class: 'cls-stage'});
    function paint(){
      const seg = h('div', {class: 'cls-seg'}, [['tot', L('This or that', 'Ez vagy az')], ['wyr', L('Would you rather', 'Mit választanál')], ['desc', L('Describe it without naming it', 'Írd le a nevét nélkül')]].map(([k, t]) => h('button', {type: 'button', class: 'cls-chip', 'aria-pressed': String(mode === k), onclick: () => { mode = k; paint(); }}, t)));
      let card;
      if (mode === 'tot') { const p = deck[di % Math.max(1, deck.length)] || ['tea', 'coffee'], lv = (tot.levels || [])[lvl] || {}; card = h('div', {class: 'cls-pcard'}, h('div', {class: 'or'}, p[0], h('i', {}, L('or', 'vagy')), p[1]), h('div', {class: 'fr'}, hu() ? (lv.frame_hu || '') : (lv.frame || ''))); }
      else if (mode === 'wyr') { card = h('div', {class: 'cls-pcard'}, h('div', {class: 'or', style: 'font-size:clamp(1.6rem,4vw,3rem)'}, deckW[wi % Math.max(1, deckW.length)] || ''), h('div', {class: 'fr'}, L('Say why. One sentence is enough.', 'Indokold meg. Egy mondat elég.'))); }
      else { const w = deckO[dj % Math.max(1, deckO.length)] || {en: 'bottle'}; card = h('div', {class: 'cls-pcard'}, h('div', {class: 'or'}, '???'), h('div', {class: 'fr'}, L('Tell us what it looks like, what it does, or what it is made of. Do not say the word.', 'Mondd el, hogy néz ki, mire jó, miből van. A szót ne mondd ki.')), h('button', {type: 'button', class: 'cls-chip', onclick: e => { e.target.textContent = w.en; }}, '👁 ' + L('Teacher: show the word', 'Tanár: szó mutatása'))); }
      const lvls = mode === 'tot' ? h('div', {class: 'cls-seg'}, (tot.levels || []).map((l, k) => h('button', {type: 'button', class: 'cls-chip', 'aria-pressed': String(lvl === k), onclick: () => { lvl = k; paint(); }}, (k + 1) + ' · ' + (hu() ? l.name_hu : l.name)))) : null;
      stage.replaceChildren(h('div', {class: 'cls-deck'}, seg, lvls, card, h('div', {class: 'cls-ctl'}, h('button', {type: 'button', class: 'cls-btn', onclick: () => { next(); }}, L('Pass', 'Passz')), h('button', {type: 'button', class: 'cls-btn go', onclick: () => next()}, L('Next card', 'Következő kártya') + ' →'))));
    }
    const next = () => { mode === 'tot' ? di++ : mode === 'wyr' ? wi++ : dj++; paint(); };
    const games = [[L('Games hub', 'Játékok'), 'play/'], ['English Quest', 'english-quest/'], [L('Story worlds', 'Mesevilágok'), 'worlds/'], [L('Prototype Lab', 'Prototípus labor'), 'lab/'], [L('Practice: Language Lab games', 'Gyakorlás: Language Lab'), 'learn/textbook/index.html#/lab']];
    root.replaceChildren(bar(L('Speaking cards and games', 'Beszédkártyák és játékok')), stage, h('div', {class: 'cls-more'}, h('h2', {}, L('Games', 'Játékok')), h('div', {class: 'cls-links'}, games.map(([t, p]) => h('a', {class: 'cls-tool', href: A.href(p)}, t)))), h('p', {class: 'cls-note'}, L('Cards are for talking, not testing. Pass is always fine. Physical games such as Seasons UNO work well alongside: the cards here can give the sentence or question a player needs.', 'A kártyák beszélgetésre valók, nem tesztelésre. A passz mindig rendben van. A fizikai játékok, például a Seasons UNO, jól kiegészítik: a kártyák mondatot vagy kérdést adhatnak a játékosnak.')), keysHint(L('Space next card', 'Szóköz következő kártya')));
    setKeys(e => { if (e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); next(); } else if (e.key === 'Escape') go('#/'); }); paint();
  }

  /* ---------- router ---------- */
  function render(){
    document.querySelectorAll('.cls-spot').forEach(e => e.remove());
    const [, page, arg] = (location.hash || '#/').replace(/^#/, '').split('/'); window.scrollTo(0, 0);
    if (A.speakStop) A.speakStop();
    ({picture, words, numbers, vw, usedto, talk}[page] || hub)(arg);
    document.title = 'AngolOn · ' + L('Classroom', 'Tanterem');
  }
  window.addEventListener('hashchange', render);
  window.addEventListener('angolon:lang', render);
  window.addEventListener('angolon:ready', render);
  render();
})();
