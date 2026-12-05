/* Assessment front door (Assessment Center integration, 2 Dec 2026).
   The assessment engine is Codex's hosted Angolon Assessment Center. This page only routes learners to it, using site.config.js (external.assessmentCenter).
   No engine, answer key or student data lives on this site. Independent assessment needs no account. Classroom mode is optional.
   The earlier static pages (picture activity, written diagnostic) stay reachable as an offline backup. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr;
  const AC = () => {
    const c = Object.assign({}, ((window.ANGOLON_CONFIG || {}).external || {}).assessmentCenter || {});
    /* Local testing only: ?center=http://127.0.0.1:PORT/ points the page at a Center running on this computer. Any other host is ignored. */
    try { const o = new URL(new URLSearchParams(location.search).get('center') || ''); if (/^(127\.0\.0\.1|localhost)$/.test(o.hostname)) { c.base = o.origin + '/'; c.teacher = c.base + 'teacher'; c.inbox = c.base + 'teacher/inbox'; c.direct = true; } } catch (e) {}
    c.inbox = c.inbox || (c.base || '') + 'teacher/inbox'; return c;
  };
  const AGES = [['4-6','4–6'],['7-10','7–10'],['11-14','11–14'],['15-17','15–17'],['18+','18+']];
  const S = {age:''};
  function view(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    const cfg = AC();
    const parts = [
      h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, 'Angolon'), h('h1',{}, tr('English Assessment Center','Angol felmérőközpont')),
        h('p',{}, tr('A simple way to see what you can do in English and what to practise next. No account and no classroom code are needed to start on your own. Your teacher can also run it for a whole class.','Egyszerű módja annak, hogy lásd, mit tudsz angolul, és mit érdemes gyakorolni. Önálló kezdéshez nem kell fiók és osztálykód. A tanárod egy egész osztállyal is használhatja.'))),
      h('p',{'data-chrisler-chip':'assessment-start',style:'margin:10px 0 0'}), h('div',{class:'as-note',id:'as-which'}, h('b',{}, tr('Which one is for me?','Melyik való nekem?')), h('ul',{}, h('li',{}, tr('On your own: the independent assessment below (choose an age group, then start).','Egyedül: az alábbi önálló felmérés (válassz korcsoportot, majd indítsd el).')), h('li',{}, tr('With Chris: the teacher-guided assessment, used during a lesson. It needs the teacher beside you.','Chrisszel: a tanár által vezetett felmérés, óra közben. A tanárnak melletted kell lennie.')), h('li',{}, tr('For an exam: exam practice is separate and is not a level test.','Vizsgára: a vizsgagyakorlás külön van, és nem szintfelmérés.')), h('li', {}, h('a', {href:A.href('exam/')}, tr('Open exam practice','Vizsgagyakorlás megnyitása'))))),
      h('div',{class:'as-card',id:'as-teacherguided'}, h('h2',{}, tr('Teacher-guided assessment (for my own students)','Tanár által vezetett felmérés (saját tanulóimnak)')),
        h('p',{class:'as-note'}, tr('The teacher sits with one student and records what the student says, shows or does: picture dictionary, scenes, conversation, grammar. No account, no code, no fixed length. Reports are filed as private records.','A tanár egy tanulóval ül, és rögzíti, amit a tanuló mond, mutat vagy tesz: képes szótár, jelenetek, beszélgetés, nyelvtan. Nincs fiók, kód vagy rögzített hossz. A jelentések privát rekordként archiválódnak.')),
        h('a',{class:'as-btn',id:'as-teacherlink',href:A.href('test/assessment/teacher/')}, tr('Open the Teacher Assessment','A tanári felmérés megnyitása')+' →')),
      h('div',{class:'as-note'}, tr('Independent assessment for students and parents (secondary route):','Önálló felmérés tanulóknak és szülőknek (másodlagos út):')),
      h('div',{class:'as-card'}, h('h2',{}, '1. '+tr('Age group','Korcsoport')),
        h('p',{class:'as-note'}, tr('Age decides which questions are suitable. English level is chosen separately, so a young learner can still get a harder form.','A korcsoport dönti el, mely kérdések megfelelőek. Az angol szintet külön választjuk, így egy fiatalabb tanuló is kaphat nehezebb feladatsort.')),
        h('div',{}, ...AGES.map(([k,l]) => h('button',{type:'button',class:'as-btn'+(S.age===k?'':' alt'),'aria-pressed':String(S.age===k),style:'margin:4px 6px 4px 0',onclick:() => {S.age = k; view();}}, l)))),
      S.age ? h('div',{class:'as-card',id:'as-go'}, h('h2',{}, '2. '+tr('Start','Indítás')),
        h('p',{}, tr('Enter your name on the next screen and begin. You can start alone, with no classroom code and no invitation. Use a short name your teacher knows, for example first name and last initial.','A következő képernyőn add meg a neved, és kezdd el. Egyedül is elkezdheted, osztálykód és meghívó nélkül. Írj be egy rövid nevet, amelyről a tanárod felismer, például keresztnév és a vezetéknév kezdőbetűje.')),
        h('ul',{class:'as-note',style:'margin:8px 0 8px 18px'}, h('li',{}, tr('Allow about 5 to 30 minutes, depending on your age group.','Számolj kb. 5–30 perccel, a korcsoportodtól függően.')), h('li',{}, tr('You can go back and change answers before you send them. If the page closes, your answers are kept on this device.','A beküldés előtt visszaléphetsz és módosíthatod a válaszokat. Ha bezárul az oldal, a válaszaid megmaradnak ezen az eszközön.')), h('li',{}, tr('Answer on your own. Do not use a translator or AI.','Egyedül válaszolj. Ne használj fordítót vagy mesterséges intelligenciát.')), h('li',{}, tr('The questions are in English, because that is what we measure.','A kérdések angolul vannak, mert ezt mérjük.'))),
        S.age === '4-6' && cfg.earlyMode !== 'hosted' ? [h('p',{class:'as-note'}, tr('For ages 4 to 6 the questions are spoken: the child listens and taps a picture, a colour or a letter. Nothing needs reading. A grown-up helps with the buttons, not with the answers. Results stay on this device and are saved as a file for the teacher.','4–6 éves kortól a kérdéseket felvételről hallják: a gyerek hallgat, és egy képre, színre vagy betűre koppint. Olvasni nem kell. A felnőtt a gombokban segít, a válaszokban nem. Az eredmény ezen az eszközön marad, és fájlként menthető a tanárnak.')),
          h('a',{class:'as-btn',id:'as-start',href:A.href('test/assessment/early/'),rel:'noopener'}, tr('Start the picture and sound activity','A képes és hangos feladat indítása')+' →')]
        : cfg.direct ? h('a',{class:'as-btn',id:'as-start',href:cfg.base + 'start?age=' + encodeURIComponent(S.age),rel:'noopener'}, tr('Start the assessment','A felmérés indítása')+' →')
          : h('p',{class:'as-note',id:'as-soon',role:'status'}, tr('The new assessment is being switched on and is not open yet. Please try again soon.','Az új felmérés bekapcsolás alatt áll, még nem érhető el. Kérlek, próbáld újra hamarosan.'))) : null,
      h('div',{class:'as-card'}, h('h2',{}, tr('Teacher: student results','Tanár: diákok eredményei')),
        h('p',{}, tr('Review what students submitted, mark answers, and approve practice. Opening needs your private teacher key.','Nézd át, mit adtak be a diákok, értékeld a válaszokat, és hagyd jóvá a gyakorlást. A megnyitáshoz a privát tanári kulcsod kell.')),
        h('a',{class:'as-btn',id:'as-inbox',href:cfg.inbox,rel:'noopener'}, tr('Open the private results inbox','A privát eredmény-postaláda megnyitása')+' →')),
      h('div',{class:'as-card'}, h('h2',{}, tr('Classroom mode (optional)','Osztálymód (választható)')),
        h('p',{}, tr('Only if you want a group link or a guided session. Students never need it.','Csak akkor, ha csoportos linket vagy vezetett felmérést szeretnél. A diákoknak soha nincs rá szükségük.')),
        h('a',{class:'as-btn alt',id:'as-teacher',href:cfg.teacher,rel:'noopener'}, tr('Manage classrooms','Osztályok kezelése')+' →')),
      h('div',{class:'as-card'}, h('h2',{}, tr('After the assessment','A felmérés után')),
        h('p',{}, tr('Turn the practice your teacher approved into targeted exercises from the Mistake Library, and note it in My Progress.','A tanár által jóváhagyott gyakorlást alakítsd célzott Hibatár-feladatokká, és jegyezd fel a Haladásomban.')),
        h('a',{class:'as-btn alt',href:A.href('test/assessment/next/')}, tr('Practise what comes next','Gyakorold, ami következik')+' →'), ' ',
        h('a',{class:'as-btn alt',href:A.href('progress/')}, tr('My Progress','Haladásom')), ' ',
        h('a',{class:'as-btn alt',href:cfg.practice,rel:'noopener'}, tr('Unscored English Challenges','Pontozatlan angol kihívások'))),
      h('div',{class:'as-note'}, tr('Results are practice suggestions, not a CEFR certificate and not a school grade. Your teacher reviews written answers, and speaking and listening are checked separately. Teacher links and answer keys are private and never appear on this site.','Az eredmények gyakorlási javaslatok, nem CEFR-bizonyítvány és nem iskolai jegy. A tanár átnézi az írásbeli válaszokat, a beszédet és a hallás utáni értést külön ellenőrzik. A tanári linkek és a megoldókulcsok privátak, és sosem jelennek meg ezen az oldalon.')),
      h('details',{class:'as-note'}, h('summary',{}, tr('Offline backup: the earlier on-site activities','Tartalék: a korábbi, oldalon futó feladatok')),
        h('p',{}, h('a',{href:A.href('test/assessment/early/')}, tr('Picture activity (no reading needed)','Képes feladat (olvasás nélkül)')), ' · ', ...((window.ANGOLON_GAMES_ENV && window.ANGOLON_GAMES_ENV.public) ? [] : [h('a',{href:A.href('test/assessment/diagnostic/')}, tr('Written diagnostic A1 to C2 (saves a file)','Írásbeli diagnosztika A1–C2 (fájlt ment)')), ' · ']), h('a',{href:A.href('test/assessment/start/')}, tr('Link builder','Linkgenerátor'))))
    ];
    root.append(...parts.filter(Boolean));
  }
  const go = () => view(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go); if (window.Angolon && window.Angolon.root !== undefined && document.readyState !== 'loading') setTimeout(go, 0);
})();
