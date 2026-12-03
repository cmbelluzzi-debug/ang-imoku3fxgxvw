/* Early learner assessment (V7). Recognition only: speaking, reading fluency and CEFR level are NOT established.
   Audio policy: recorded clips from the approved registry only, played when the learner taps Listen. No text-to-speech.
   No clip for an item: an adult reads it (flagged as adult-assisted, never independent evidence) or the item is not assessed.
   Pictures are emoji placeholders pending reviewed picture assets (docs/assessment/ASSESSMENT_MANIFEST.md). No personal data is requested. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr, SK = 'angolon.assess.early.v1';
  const GROUPS = [
    {k:'colors', en:'Colors', hu:'Színek', words:['red','blue','yellow','green','orange','purple'], pics:['#e33','#2674db','#f5d126','#27964a','#f78b22','#873db0'], quick:3},
    {k:'animals', en:'Animals', hu:'Állatok', words:['cat','dog','fish','bird','rabbit','horse'], pics:['🐈','🐕','🐟','🐦','🐇','🐎'], quick:3},
    {k:'food', en:'Food', hu:'Ételek', words:['apple','banana','bread','milk','carrot','egg'], pics:['🍎','🍌','🍞','🥛','🥕','🥚'], quick:3},
    {k:'objects', en:'Objects', hu:'Tárgyak', words:['book','chair','ball','shoe','clock','umbrella'], pics:['📕','🪑','⚽','👟','🕒','☂️'], quick:3},
    {k:'body', en:'Body parts', hu:'Testrészek', words:['head','hand','foot','nose','eye','ear'], pics:['🙂','✋','🦶','👃','👁️','👂'], quick:3},
    {k:'numerals', en:'Numerals (symbols)', hu:'Számjegyek', words:['one','two','three','four','five','six'], pics:['1','2','3','4','5','6'], quick:3},
    {k:'quantities', en:'Quantities (counting pictures)', hu:'Mennyiségek (képek számolása)', type:'qty', quick:3},
    {k:'letters', en:'Letter names', hu:'Betűnevek', words:Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), pics:Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), quick:['A','B','M','S','T','Z']},
    {k:'sounds', en:'Letter sounds (first sound)', hu:'Betűhangok (első hang)', type:'sound', quick:3},
    {k:'instructions', en:'Spoken instructions (adult observes)', hu:'Szóbeli utasítások (felnőtt figyeli)', type:'observe', quick:2}
  ];
  const SOUNDS = [['s','sun','☀️'],['m','moon','🌙'],['b','ball','⚽'],['t','tree','🌳'],['p','pig','🐖'],['d','dog','🐕']];
  const INSTR = [['touch-nose','Touch your nose.','Érintsd meg az orrod.'],['clap','Clap your hands.','Tapsolj.'],['stand','Stand up.','Állj fel.'],['sit','Sit down.','Ülj le.']];
  const TOPICS = [['Animals','Állatok','🐈'],['Food','Ételek','🍎'],['Objects','Tárgyak','⚽'],['Colors','Színek','🎨']];
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fresh = () => ({stage:'home', route:'quick', alphabet:false, adultNav:false, topic:'', pos:0, items:[], ans:{}, played:{}, adult:{}, obs:{}});
  let S = fresh();
  const save = () => { try { sessionStorage.setItem(SK, JSON.stringify({route:S.route, alphabet:S.alphabet, adultNav:S.adultNav, topic:S.topic, pos:S.pos, ids:S.items.map(i => i.id), opts:Object.fromEntries(S.items.map(i => [i.id, i.options || null])), ans:S.ans, played:S.played, adult:S.adult, obs:S.obs, stage:S.stage})); } catch(e){} };
  const load = () => { try { return JSON.parse(sessionStorage.getItem(SK) || 'null'); } catch(e){ return null; } };
  const grp = k => GROUPS.find(g => g.k === k);
  const put = (root, ...n) => n.flat().forEach(x => { if (x != null && x !== false) root.appendChild(typeof x === 'string' ? document.createTextNode(x) : x); });
  function build(){
    const items = [];
    for (const g of GROUPS) {
      let list;
      if (g.type === 'qty') list = [1,2,3,4,5,6].map(n => ({id:g.k+'-'+n, group:g.k, type:'qty', target:String(n), n}));
      else if (g.type === 'sound') list = SOUNDS.map(([l,w,p]) => ({id:g.k+'-'+l, group:g.k, type:'sound', target:l, word:w, pic:p}));
      else if (g.type === 'observe') list = INSTR.map(([id,en,hu]) => ({id:g.k+'-'+id, group:g.k, type:'observe', target:id, en, hu}));
      else list = g.words.map((w,i) => ({id:g.k+'-'+i, group:g.k, type:'pick', target:w, pic:g.pics[i], idx:i}));
      let chosen;
      if (S.route === 'full' || (g.k === 'letters' && S.alphabet)) chosen = list;
      else if (Array.isArray(g.quick)) chosen = list.filter(x => g.quick.includes(x.target));
      else chosen = list.slice(0, g.quick);
      chosen.forEach(x => {
        if (x.type === 'pick') x.options = shuffle([x.idx, ...shuffle(g.words.map((_,j) => j).filter(j => j !== x.idx)).slice(0, 3)]);
        else if (x.type === 'qty') x.options = shuffle([x.n, ...shuffle([1,2,3,4,5,6].filter(n => n !== x.n)).slice(0,3)]);
        else if (x.type === 'sound') x.options = shuffle([x.target, ...shuffle(SOUNDS.map(s => s[0]).filter(l => l !== x.target)).slice(0,3)]);
        items.push(x);
      });
    }
    S.items = items;
  }
  const promptText = it => it.type === 'qty' ? tr('Count the pictures. Find the number.','Számold meg a képeket. Keresd meg a számot.')
    : it.type === 'sound' ? tr('Which letter makes the first sound in "'+it.word+'"? Find the letter.','Melyik betű adja az első hangot ebben: "'+it.word+'"? Keresd meg a betűt.')
    : it.group === 'letters' ? tr('Find the letter '+it.target+'.','Keresd meg a(z) '+it.target+' betűt.')
    : tr('Find '+it.target+'.','Keresd meg: '+it.target+'.');
  const clipFor = it => it.type === 'pick' ? C.clip(it.target) : null;
  function render(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    if (S.stage === 'home') return home(root);
    if (S.stage === 'topic') return topic(root);
    if (S.stage === 'report') return report(root);
    item(root);
  }
  function home(root){
    const prev = load();
    let all = 0, rec = 0; GROUPS.filter(g => g.words).forEach(g => g.words.forEach(w => { all++; if (C.clip(w)) rec++; }));
    put(root, h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, 'Pre-A1'), h('h1',{}, tr('Pictures and listening','Képek és hallgatás')),
      h('p',{}, tr('Tap a picture to answer. No reading and no typing. Parents: help with the buttons, not with the answers.','Koppints egy képre a válaszhoz. Olvasni és gépelni nem kell. Szülők: a gombokban segíthetsz, a válaszokban ne.'))),
      prev && prev.ids && prev.ids.length ? h('div',{class:'as-note'}, tr('You have an unfinished activity on this device. ','Van egy befejezetlen feladatod ezen az eszközön. '), h('button',{class:'as-btn alt',type:'button',onclick:() => resume(prev)}, tr('Continue','Folytatás')), ' ', h('button',{class:'as-btn alt',type:'button',onclick:() => { try { sessionStorage.removeItem(SK); } catch(e){} render(); }}, tr('Start over','Újrakezdés'))) : null,
      h('div',{class:'as-panel'}, h('h2',{}, tr('Choose the length','Válaszd ki a hosszt')),
        h('label',{}, h('input',{type:'radio',name:'rt',value:'quick',checked:S.route==='quick',onchange:() => { S.route = 'quick'; }}), ' '+tr('Quick check (about 5 minutes, a sample of each group)','Gyors ellenőrzés (kb. 5 perc, minden csoportból egy minta)')),
        h('label',{}, h('input',{type:'radio',name:'rt',value:'full',checked:S.route==='full',onchange:() => { S.route = 'full'; }}), ' '+tr('Full set (all items, about 20 minutes)','Teljes készlet (minden feladat, kb. 20 perc)')),
        h('label',{}, h('input',{type:'checkbox',checked:S.alphabet,onchange:e => { S.alphabet = e.target.checked; }}), ' '+tr('Include the full alphabet (26 letter names)','A teljes ábécé is (26 betűnév)')),
        h('label',{}, h('input',{type:'checkbox',checked:S.adultNav,onchange:e => { S.adultNav = e.target.checked; }}), ' '+tr('An adult is helping with the buttons','Egy felnőtt segít a gombokkal'))),
      h('div',{class:'as-note'}, tr('Recorded audio is available for '+rec+' of '+all+' picture prompts. For the others an adult reads the prompt and the item is marked adult-assisted. If neither happens, the item is not assessed, which is not the same as wrong.','Felvett hang '+all+' képes feladatból '+rec+'-hoz van. A többinél egy felnőtt olvassa fel a feladatot, és a feladat „felnőtt segítségével” jelölést kap. Ha egyik sem történik meg, a feladat nincs értékelve, ami nem azonos a hibával.')),
      h('div',{class:'as-nav'}, h('button',{class:'as-btn',type:'button',onclick:() => { S.stage = 'topic'; S.ans = {}; S.played = {}; S.adult = {}; S.obs = {}; S.pos = 0; render(); }}, tr('Next','Tovább')+' →'), h('a',{class:'as-btn alt',href:A.href('test/assessment/')}, tr('Back','Vissza'))));
  }
  function topic(root){
    put(root, h('div',{class:'as-hero'}, h('h1',{}, tr('What do you like?','Mit szeretsz?')), h('p',{}, tr('Choose a favorite topic. It only helps us suggest lessons later. It does not change the assessment.','Válassz egy kedvenc témát. Ez csak a későbbi leckejavaslatokat segíti, az értékelést nem változtatja.'))),
      h('div',{class:'as-opts'}, TOPICS.map(([en,hu,p]) => h('button',{class:'as-choice',type:'button','aria-label':tr(en,hu),onclick:() => start(en)}, p+' ', h('small',{style:'font-size:1rem'}, tr(en,hu))))),
      h('div',{class:'as-nav'}, h('button',{class:'as-btn alt',type:'button',onclick:() => start('No preference')}, tr('Skip','Kihagyás'))));
  }
  function start(t){ S.topic = t; build(); S.stage = 'item'; S.pos = 0; save(); render(); window.scrollTo(0,0); }
  function resume(p){
    S.route = p.route; S.alphabet = p.alphabet; S.adultNav = p.adultNav; S.topic = p.topic; build();
    const byId = Object.fromEntries(S.items.map(i => [i.id, i])); S.items = p.ids.map(id => byId[id]).filter(Boolean);
    S.items.forEach(i => { if (p.opts && p.opts[i.id]) i.options = p.opts[i.id]; });
    S.ans = p.ans || {}; S.played = p.played || {}; S.adult = p.adult || {}; S.obs = p.obs || {}; S.pos = Math.min(p.pos || 0, Math.max(0, S.items.length - 1)); S.stage = p.stage === 'report' ? 'report' : 'item'; render();
  }
  function optNode(it, o, i){
    const sel = S.ans[it.id] === String(o.v);
    return h('button',{class:'as-choice',type:'button','aria-label':tr('Option ','Lehetőség ')+(i+1),'aria-pressed':sel,onclick:() => { S.ans[it.id] = String(o.v); save(); render(); }}, o.node);
  }
  function options(it){
    if (it.type === 'qty') return it.options.map(n => ({v:n, node:h('span',{style:'font-size:2.4rem;font-weight:800'}, String(n))}));
    if (it.type === 'sound') return it.options.map(l => ({v:l, node:h('span',{style:'font-size:2.6rem;font-weight:800'}, l)}));
    const g = grp(it.group); return it.options.map(j => ({v:g.words[j], node: it.group === 'colors' ? h('span',{class:'as-dot',style:'background:'+g.pics[j]}) : h('span',{}, g.pics[j])}));
  }
  function item(root){
    const it = S.items[S.pos]; if (!it) { S.stage = 'report'; return render(); }
    const total = S.items.length, g = grp(it.group), status = h('p',{class:'as-status',role:'status','aria-live':'polite'});
    put(root, h('p',{class:'as-flag',style:'margin:0'}, (S.pos+1)+' / '+total+' · '+tr(g.en,g.hu)), h('div',{class:'as-bar'}, h('i',{style:'width:'+Math.round(S.pos/total*100)+'%'})));
    if (it.type === 'observe') {
      put(root, h('div',{class:'as-panel'}, h('h2',{}, tr('Adult: say this aloud','Felnőtt: mondd ki hangosan')), h('p',{style:'font-size:1.4rem'}, '“'+tr(it.en,it.hu)+'”'),
        h('p',{}, tr('Watch whether the child does it without help. This records what you saw, not what the child tapped.','Figyeld meg, hogy a gyerek segítség nélkül megcsinálja-e. Ez azt rögzíti, amit láttál, nem azt, amit a gyerek megnyomott.')),
        h('div',{class:'as-nav'}, [['yes',tr('Did it','Megcsinálta')],['no',tr('Not yet','Még nem')],['na',tr('Not tried','Nem próbáltuk')]].map(([v,l]) => h('button',{class:'as-btn'+(S.obs[it.id]===v?'':' alt'),type:'button','aria-pressed':S.obs[it.id]===v,onclick:() => { S.obs[it.id] = v; save(); render(); }}, l)))));
    } else {
      const clip = clipFor(it);
      put(root, h('h1',{style:'margin:.2em 0'}, tr('Find it!','Keresd meg!')));
      if (it.type === 'qty') put(root, h('div',{style:'font-size:2.2rem;line-height:1.3;text-align:center'}, Array(it.n).fill('⚽').join(' ')));
      if (it.type === 'sound') put(root, h('div',{style:'font-size:3rem;text-align:center'}, it.pic));
      put(root, h('div',{class:'as-nav'}, h('button',{class:'as-btn',type:'button',disabled:!clip,onclick:() => C.play(clip, status, () => { S.played[it.id] = true; save(); })}, '🔊 '+tr('Listen','Hallgasd')),
        h('button',{class:'as-btn alt',type:'button',onclick:() => { S.adult[it.id] = true; save(); status.textContent = tr('Adult: read aloud “'+promptText(it)+'” without pointing.','Felnőtt: olvasd fel hangosan: „'+promptText(it)+'”, mutogatás nélkül.'); }}, tr('Adult prompt','Felnőtt felolvassa'))),
        clip ? null : h('p',{class:'as-flag'}, tr('No recording for this item. Ask an adult to read it, or skip.','Ehhez a feladathoz nincs felvétel. Kérj meg egy felnőttet az olvasásra, vagy ugord át.')), status,
        h('div',{class:'as-opts'}, options(it).map((o,i) => optNode(it,o,i))));
    }
    put(root, h('div',{class:'as-nav'}, h('button',{class:'as-btn alt',type:'button',disabled:S.pos===0,onclick:() => { S.pos--; save(); render(); }}, tr('Back','Vissza')),
      it.type === 'observe' ? null : h('button',{class:'as-btn alt',type:'button',onclick:() => { S.ans[it.id] = null; next(); }}, tr('Skip / not sure','Kihagyás / nem tudom')),
      h('button',{class:'as-btn',type:'button',disabled:S.ans[it.id] === undefined && !S.obs[it.id],onclick:next}, tr('Next','Tovább')+' →'),
      h('button',{class:'as-btn alt',type:'button',onclick:() => { S.stage = 'report'; save(); render(); }}, tr('Finish now','Befejezés most'))));
  }
  function next(){ if (S.pos < S.items.length - 1) S.pos++; else S.stage = 'report'; save(); render(); window.scrollTo(0,0); }
  function result(){
    return S.items.map(it => {
      if (it.type === 'observe') { const v = S.obs[it.id]; return {id:it.id, group:it.group, target:it.target, response:v || null, attempted:v === 'yes' || v === 'no', correct:v === 'yes' ? true : v === 'no' ? false : null, promptMode:v ? 'adult' : 'unverified'}; }
      const r = S.ans[it.id]; const mode = S.adult[it.id] ? 'adult' : S.played[it.id] ? 'recorded' : 'unverified';
      return {id:it.id, group:it.group, target:it.target, response:r == null ? null : r, attempted:r != null, correct:r == null ? null : r === it.target, promptMode:mode};
    });
  }
  function exportObj(){ return {schema:'angolon.assessment.v7', version:'7', pathway:'early learner', route:S.route + (S.alphabet || S.route === 'full' ? ' + full alphabet' : ''), adultNavigation:S.adultNav, topic:S.topic, created:C.today(), note:'Recognition only. Speaking, reading fluency and CEFR level are not established. promptMode recorded = learner tapped an approved recording; adult = an adult read the prompt (not independent evidence); unverified = not assessed.', items:result()}; }
  function report(root){
    const obj = exportObj(), rec = window.AngolonRecommendations.recommend(obj), L = k => { const g = grp(k); return tr(g.en,g.hu); };
    put(root, h('div',{class:'as-hero'}, h('h1',{}, tr('Early learner profile','Korai tanuló profilja')), h('p',{}, tr('Recognition only. Speaking, reading fluency and CEFR level are not established. Ask a teacher to check independent naming, letter sounds and oral comprehension in person.','Csak felismerés. A beszédet, az olvasási folyékonyságot és a CEFR-szintet nem állapítottuk meg. Kérd meg a tanárt, hogy személyesen ellenőrizze az önálló megnevezést, a betűhangokat és a szóbeli értést.'))));
    rec.groups.forEach(g => { const pill = (a, ok) => a.map(w => h('span',{class:'as-pill'+(ok ? ' ok' : '')}, w));
      put(root, h('div',{class:'as-grp'}, h('h3',{}, L(g.group)),
        h('p',{}, h('b',{}, tr('Independent (recorded prompt): ','Önállóan (felvett hang): ')), g.independent.recognized.length+' '+tr('recognized','felismerve')+' / '+(g.independent.recognized.length + g.independent.practice.length)+' '+tr('attempts','próbálkozás')),
        g.independent.practice.length ? h('p',{}, tr('Practice: ','Gyakorolni: '), pill(g.independent.practice)) : null,
        (g.adultAssisted.recognized.length + g.adultAssisted.practice.length) ? h('p',{class:'as-flag'}, tr('Adult-assisted (not independent evidence): ','Felnőtt segítségével (nem önálló bizonyíték): ')+g.adultAssisted.recognized.length+' / '+(g.adultAssisted.recognized.length + g.adultAssisted.practice.length)) : null,
        h('p',{}, tr('Not assessed: ','Nincs értékelve: ')+g.notAssessed), h('p',{}, '💡 '+g.activity),
        g.resource ? h('p',{}, h('a',{href:A.href(g.resource.href)}, tr('Words (general vocabulary resource)','Words (általános szókincs-forrás)'))) : null));
    });
    put(root, h('p',{}, tr('Favorite topic (a tie-breaker for lesson suggestions only): ','Kedvenc téma (csak a leckejavaslatok döntetlen-feloldója): ')+S.topic),
      h('div',{class:'as-nav'}, h('button',{class:'as-btn',type:'button',onclick:() => C.download('angolon-early-learner-report.json', obj)}, tr('Save parent report (file)','Szülői jelentés mentése (fájl)')),
        h('button',{class:'as-btn alt',type:'button',onclick:() => { S.stage = 'item'; S.pos = Math.max(0, S.items.length - 1); save(); render(); }}, tr('Return','Vissza')),
        h('button',{class:'as-btn alt',type:'button',onclick:() => { try { sessionStorage.removeItem(SK); } catch(e){} S = fresh(); render(); }}, tr('Clear and start over','Törlés és újrakezdés')),
        h('a',{class:'as-btn alt',href:A.href('test/assessment/diagnostic/')}, tr('Independent learner assessment','Önálló tanulói felmérés'))),
      h('p',{class:'as-note'}, tr('Nothing was sent anywhere. The file stays on this device unless you share it.','Semmi nem került elküldésre. A fájl ezen az eszközön marad, hacsak meg nem osztod.')));
  }
  const go = () => render(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go);
})();
