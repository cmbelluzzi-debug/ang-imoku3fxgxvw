/* Assessment entry page: age, difficulty, assessment. Builds a direct link to the existing components. No data is stored or sent. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr;
  const S = {age:'', level:'', kind:'written'};
  const AGES = [['6-9','6–9'],['10-12','10–12'],['13-15','13–15'],['16-17','16–17'],['18','18+']];
  const LEVELS = [['A1','A1',tr('beginner','kezdő')],['A2','A2',tr('elementary','alap')],['B1','B1',tr('intermediate','közép')],['B2','B2',tr('upper-intermediate','felsőközép')],['C1','C1',tr('advanced','haladó')],['C2','C2',tr('proficient','mester')],['Advanced','Advanced',tr('challenge','kihívás')]];
  const KINDS = [
    ['written', tr('Written baseline (typed answers)','Írásbeli szintfelmérő (begépelt válaszok)'), tr('Grammar, error correction, vocabulary in context, reading and one independent writing task. About 30 to 45 minutes. Needs a level.','Nyelvtan, hibajavítás, szókincs szövegben, olvasás és egy önálló írásfeladat. Kb. 30–45 perc. Szint kell hozzá.')],
    ['picture', tr('Picture activity (Pre-A1)','Képes feladat (Pre-A1)'), tr('For young children or non-readers. No reading or typing. Needs a parent nearby.','Kisgyerekeknek vagy még nem olvasóknak. Olvasni és gépelni nem kell. Szülő legyen a közelben.')],
    ['mistakes', tr('Mistake Library: fix the error','Hibatár: javítsd a hibát'), tr('Practice, not a test. Find and correct typical Hungarian-speaker mistakes, typed. Any level.','Gyakorlás, nem teszt. Tipikus magyar anyanyelvű hibák megkeresése és javítása, begépelve. Bármely szint.')],
    ['sound', tr('Sound Lab (practice)','Hanglabor (gyakorlás)'), tr('Practice, not a test. Alphabet, numbers, colors and sounds with real recordings.','Gyakorlás, nem teszt. Ábécé, számok, színek és hangok valódi felvételekkel.')]
  ];
  const href = (k, lv) => k === 'written' ? A.href('test/assessment/diagnostic/') + '?route=' + encodeURIComponent(lv)
    : k === 'picture' ? A.href('test/assessment/early/') : k === 'mistakes' ? A.href('learn/textbook/') + '#/fixit' : A.href('learn/textbook/') + '#/sound';
  const abs = u => new URL(u, location.href).href;
  function advice(){
    const a = S.age;
    if (a === '6-9') return tr('Suggested: Picture activity, or written A1 if the child already reads and types in English.','Javaslat: képes feladat, vagy írásbeli A1, ha a gyerek már olvas és gépel angolul.');
    if (a === '10-12') return tr('Suggested: written A1 or A2. Preview the questions first: some items are written for older learners.','Javaslat: írásbeli A1 vagy A2. Előbb nézd át a kérdéseket: néhány feladat idősebbeknek készült.');
    if (a === '13-15') return tr('Suggested: written A2 to B2, chosen by what the student can already do.','Javaslat: írásbeli A2–B2, aszerint, mit tud már a tanuló.');
    return tr('Suggested: written B1 to C1. Start lower if unsure: a route that is too hard tells you little.','Javaslat: írásbeli B1–C1. Ha bizonytalan vagy, kezdj alacsonyabbról: a túl nehéz útvonal keveset árul el.');
  }
  const chip = (txt, on, fn, sub) => h('button',{type:'button',class:'as-btn'+(on?'':' alt'),'aria-pressed':String(on),style:'margin:4px 6px 4px 0',onclick:fn}, txt, sub ? h('small',{style:'display:block;font-weight:400'}, sub) : null);
  function view(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    const need = S.kind === 'written' && !S.level;
    const url = need ? '' : href(S.kind, S.level);
    root.append(
      h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'},'Angolon Plus'), h('h1',{}, tr('Start an assessment','Felmérés indítása')),
        h('p',{}, tr('Choose age, level and activity. You get one link to open or send to the student. Nothing is stored or sent from this page.','Válassz kort, szintet és feladatot. Egy linket kapsz, amit megnyithatsz vagy elküldhetsz a tanulónak. Az oldal semmit nem tárol és nem küld el.'))),
      h('div',{class:'as-card'}, h('h2',{}, '1. '+tr('Age','Életkor')), h('div',{}, ...AGES.map(([k,l]) => chip(l, S.age===k, () => {S.age = k; view();}))), S.age ? h('p',{class:'as-note'}, advice()) : null),
      h('div',{class:'as-card'}, h('h2',{}, '2. '+tr('Activity','Feladat')), ...KINDS.map(([k,t,d]) => h('div',{style:'margin:8px 0'}, chip(t, S.kind===k, () => {S.kind = k; view();}), h('p',{class:'as-note',style:'margin:2px 0 0'}, d)))),
      S.kind === 'written' ? h('div',{class:'as-card'}, h('h2',{}, '3. '+tr('Difficulty','Nehézség')), h('div',{}, ...LEVELS.map(([k,l,s]) => chip(l, S.level===k, () => {S.level = k; view();}, s))),
        h('p',{class:'as-note'}, tr('The level is your choice. The result is a starting point for practice, not a CEFR certificate.','A szintet te választod. Az eredmény gyakorlási kiindulópont, nem CEFR-bizonyítvány.'))) : null,
      h('div',{class:'as-card'}, h('h2',{}, tr('Your link','A linked')),
        need ? h('p',{}, tr('Choose a difficulty first.','Előbb válassz nehézséget.')) : [
          h('p',{}, h('code',{id:'lnk',style:'word-break:break-all'}, abs(url))),
          h('a',{class:'as-btn',href:url}, tr('Open','Megnyitás')+' →'), ' ',
          h('button',{type:'button',class:'as-btn alt',onclick:e => { navigator.clipboard && navigator.clipboard.writeText(abs(url)).then(() => e.target.textContent = tr('Copied','Másolva')); }}, tr('Copy link','Link másolása'))]),
      h('div',{class:'as-note'}, tr('After the written baseline the student saves a file and sends it to the teacher. The teacher reviews it privately, and approved results appear on the Results page.','Az írásbeli felmérés után a tanuló elment egy fájlt, és elküldi a tanárnak. A tanár privátban átnézi, a jóváhagyott eredmény az Eredmények oldalon jelenik meg.')),
      h('p',{}, h('a',{href:A.href('results/')}, tr('Results','Eredmények')), ' · ', h('a',{href:A.href('progress/')}, tr('My Progress','Haladásom'))));
  }
  const go = () => view(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go); if (window.Angolon && window.Angolon.root !== undefined && document.readyState !== 'loading') setTimeout(go, 0);
})();
