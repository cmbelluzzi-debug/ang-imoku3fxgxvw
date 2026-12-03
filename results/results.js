/* Student results (schema angolon.student-report.v1). A report is approved and exported by the teacher from the private review page; this page only shows it.
   Everything is read in this tab and stored in the existing My Progress store (angolon.progress.v1: reports + a normal evaluation record). Nothing is uploaded.
   The report holds no answers, keys, evidence ids or contact details. Levels are teacher estimates, never certificates; written-task percentages are not comparable across routes. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr, P = window.AngolonProgress;
  const LEVELS = ['Pre-A1','A1','A1–A2','A2','A2–B1','B1','B1–B2','B2','B2–C1','C1','C1–C2','C2'], ROUTES = ['A1','A2','B1','B2','C1','C2','Advanced'];
  const OR = [['Comprehension','Listening (teacher)','Hallás utáni értés (tanár)'], ['Fluency','Speaking','Beszéd'], ['Grammar','Grammar','Nyelvtan'], ['Vocabulary','Vocabulary','Szókincs'], ['Pronunciation','Pronunciation','Kiejtés']];
  const DS = [['Grammar','Grammar','Nyelvtan'], ['Vocabulary','Vocabulary and usage','Szókincs és használat'], ['Reading','Reading','Olvasás'], ['Writing','Writing','Írás']];
  let msg = '', msgBad = false;
  const text = (x, n) => { if (typeof x !== 'string' || x.length > n) throw Error('Invalid text'); return x; };
  const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  function sanitize(x){
    if (!x || x.schema !== 'angolon.student-report.v1' || !P.dateOK(x.date) || typeof x.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(x.id)) throw Error('This is not an Angolon results report.');
    const r = {schema:'angolon.student-report.v1', id:x.id, rev:x.rev === undefined ? 1 : x.rev, date:x.date, name:text(x.name, 120), level:'', route:'', feedback:text(x.feedback, 4000), scores:{}, digital:{}, priorities:[]};
    if (!Number.isInteger(r.rev) || r.rev < 1 || r.rev > 1000) throw Error('Invalid revision');
    if (x.level !== '' && x.level !== undefined) { if (!LEVELS.includes(x.level)) throw Error('Invalid level'); r.level = x.level; }
    if (x.route) { if (!ROUTES.includes(x.route)) throw Error('Invalid route'); r.route = x.route; }
    OR.forEach(([k]) => { const v = x.scores && x.scores[k]; if (v != null && !int(v, 10)) throw Error('Invalid teacher score'); r.scores[k] = v == null ? null : v; });
    DS.forEach(([k]) => { const d = x.digital && x.digital[k]; if (d == null) return; const {presented, answered, reviewed, points} = d;
      if (![presented, answered, reviewed].every(v => Number.isInteger(v) && v >= 0 && v <= 1000) || reviewed > answered || answered > presented || typeof points !== 'number' || !Number.isFinite(points) || points < 0 || points > reviewed + 1e-9) throw Error('Invalid written-task evidence');
      r.digital[k] = {presented, answered, reviewed, points}; });
    if (!Array.isArray(x.priorities) || x.priorities.length > 3) throw Error('Invalid priorities');
    r.priorities = x.priorities.map(p => { if (!Array.isArray(p.practice) || p.practice.length > 3) throw Error('Invalid practice list'); const o = {label:text(p.label, 1000), practice:p.practice.map(a => { if (typeof a.id !== 'string' || !/^[A-Za-z0-9-]{1,80}$/.test(a.id) || !LEVELS.includes(a.level)) throw Error('Invalid practice reference'); return {id:a.id, level:a.level}; })};
      if (p.target) { if (typeof p.target !== 'string' || !/^T-[0-9A-F]{6,20}$/.test(p.target)) throw Error('Invalid practice target'); o.target = p.target; } return o; });
    return r;
  }
  async function readFile(f){ if (!f) return null; if (f.size > 1000000) throw Error(tr('File too large.','A fájl túl nagy.')); return JSON.parse(await f.text()); }
  function importReport(x){
    const rep = sanitize(x), {state, error} = P.load(); if (error && !state.reports) throw Error(error);
    const have = state.reports || []; if (have.length && have[0].name !== rep.name) throw Error(tr('This report is for a different name. Remove the current results first (one learner per browser).','Ez a jelentés másik névre szól. Előbb töröld a jelenlegi eredményeket (egy tanuló böngészőnként).'));
    const r = P.addReport(rep); try { localStorage.setItem('angolon.assessed', '1'); } catch(e) {}
    return r.replaced ? tr('Report updated (newer revision).','Jelentés frissítve (újabb változat).') : r.added ? tr('Report added. Practice from your assessment is now unlocked.','Jelentés hozzáadva. A felmérésben használt gyakorlás most már elérhető.') : tr('This report (or a newer version of it) is already here. Nothing changed.','Ez a jelentés (vagy újabb változata) már megvan. Nem változott semmi.');
  }
  function bar(v, max, label){ const p = h('progress',{'aria-label':label}); p.max = max; p.value = v; return p; }
  const tile = (title, big, sub, prog) => h('div',{class:'rs-tile'}, h('b',{}, title), h('span',{class:'rs-big'}, big), prog || null, h('small',{}, sub));
  function latest(r, routes){
    const box = h('div',{});
    box.append(h('div',{class:'rs-level'}, h('small',{}, r.name + ' · ' + r.date + (r.route ? ' · ' + tr('route ','útvonal ') + r.route : '')), h('span',{class:'rs-lv'}, r.level || '—'), h('p',{}, r.level ? tr('Your teacher’s provisional estimate. It is not a certificate or exam result.','A tanárod előzetes becslése. Nem bizonyítvány és nem vizsgaeredmény.') : tr('Your teacher has not given a level estimate yet.','A tanárod még nem adott szintbecslést.'))));
    box.append(h('h2',{}, tr('Written tasks (grammar, vocabulary, reading, writing)','Írásos feladatok (nyelvtan, szókincs, olvasás, írás)')));
    const g1 = h('div',{class:'rs-grid'}); DS.forEach(([k, en, hu]) => { const d = r.digital[k]; if (!d) { g1.append(tile(tr(en, hu), '–', tr('Not in this route','Nem része ennek az útvonalnak'))); return; }
      if (!d.reviewed) { g1.append(tile(tr(en, hu), '–', tr('Not reviewed yet','Még nincs átnézve') + ' · ' + d.answered + '/' + d.presented + ' ' + tr('answered','megválaszolt'))); return; }
      const pc = Math.round(d.points / d.reviewed * 100); g1.append(tile(tr(en, hu), pc + '%', d.reviewed + ' ' + tr('reviewed','átnézve') + ', ' + (d.answered - d.reviewed) + ' ' + tr('pending','függőben') + ', ' + (d.presented - d.answered) + ' ' + tr('blank','üres'), bar(pc, 100, tr(en, hu)))); }); box.append(g1);
    box.append(h('p',{class:'as-flag'}, tr('Percentages show how many reviewed tasks were right on your route. They are not CEFR scores and cannot be compared between different routes.','A százalék azt mutatja, hogy az átnézett feladatok hányad része volt helyes az útvonaladon. Nem CEFR-pontszám, és különböző útvonalak között nem hasonlítható össze.')));
    box.append(h('h2',{}, tr('Assessed in person by your teacher (0 to 10)','A tanárod személyesen értékelte (0–10)')));
    const g2 = h('div',{class:'rs-grid'}); OR.forEach(([k, en, hu]) => { const v = r.scores[k]; g2.append(v == null ? tile(tr(en, hu), '–', tr('Not assessed','Nincs értékelve')) : tile(tr(en, hu), v + '/10', '', bar(v, 10, tr(en, hu)))); }); box.append(g2);
    box.append(h('h2',{}, tr('Teacher feedback','Tanári visszajelzés')), h('p',{class:'rs-fb'}, r.feedback || tr('No feedback written.','Nincs szöveges visszajelzés.')));
    box.append(h('h2',{}, tr('Your next steps','A következő lépéseid')));
    if (!r.priorities.length) box.append(h('p',{}, tr('Your teacher has not selected practice priorities yet.','A tanárod még nem választott gyakorlási prioritást.')));
    r.priorities.forEach(p => box.append(h('div',{class:'as-grp'}, h('h3',{}, p.label), p.practice.length ? h('p',{class:'as-flag'}, tr('Practice references: ','Gyakorlás hivatkozások: ') + p.practice.map(a => a.id + ' (' + a.level + ')').join(', ')) : null, h('a',{class:'as-btn alt',href:A.href('learn/textbook/index.html#/fixit' + (p.target ? '/t-' + p.target : ''))}, tr('Practise this','Gyakorold ezt') + ' →'))));
    if (routes.size > 1) box.append(h('p',{class:'as-flag'}, tr('Your reports use different routes: compare teacher scores and levels, not the written-task percentages.','A jelentéseid különböző útvonalakat használnak: a tanári pontszámokat és szinteket hasonlítsd össze, ne az írásos százalékokat.')));
    return box;
  }
  function render(){
    const root = document.getElementById('as-root'); root.innerHTML = ''; const {state, error} = P.load(), reps = state.reports || [], r = reps[reps.length - 1];
    root.append(h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, 'Angolon'), h('h1',{}, tr('My results','Az eredményeim')), h('p',{}, tr('Your teacher approves and gives you a results file after your assessment. Open it here to see your levels, skills, feedback and next steps. Your results stay in this browser only.','A tanárod a felmérés után jóváhagyja és odaadja az eredményfájlt. Itt megnyitva látod a szinteket, készségeket, visszajelzést és a következő lépéseket. Az eredmények csak ebben a böngészőben maradnak.'))));
    const f = h('input',{type:'file',accept:'application/json,.json',id:'f-report','aria-label':tr('Open a results file from your teacher','Tanári eredményfájl megnyitása'),onchange:async e => { try { const x = await readFile(e.target.files[0]); if (x) { msg = importReport(x); msgBad = false; } } catch(err) { msg = err.message; msgBad = true; } e.target.value = ''; render(); }});
    root.append(h('div',{class:'as-panel'}, h('label',{for:'f-report'}, tr('Open a results file','Eredményfájl megnyitása')), f, msg ? h('p',{class:msgBad ? 'as-flag' : 'as-status',role:'status','aria-live':'polite'}, msg) : null, error ? h('p',{class:'as-flag',role:'alert'}, error) : null));
    if (!r) { root.append(h('div',{class:'as-panel'}, h('p',{}, tr('No results yet. Ask your teacher for your results file.','Még nincs eredmény. Kérd el a tanárodtól az eredményfájlt.')))); return; }
    const routes = new Set(reps.map(x => x.route).filter(Boolean));
    root.append(h('div',{class:'as-panel'}, latest(r, routes)));
    if (reps.length > 1) root.append(h('div',{class:'as-panel'}, h('h2',{}, tr('Progress over time','Fejlődés az idő során')), h('div',{class:'rs-hist'}, reps.slice().reverse().map(x => h('div',{class:'as-grp'}, h('h3',{}, x.date + ' · ' + (x.level || tr('no estimate','nincs becslés')) + (x.route ? ' · ' + x.route : '')), OR.map(([k, en, hu]) => x.scores[k] == null ? null : h('div',{class:'rs-line'}, h('span',{}, tr(en, hu) + ' ' + x.scores[k] + '/10'), bar(x.scores[k], 10, tr(en, hu)))))))));
    root.append(h('div',{class:'as-nav noprint'}, h('button',{class:'as-btn',type:'button',onclick:() => print()}, tr('Print or save as PDF','Nyomtatás vagy mentés PDF-ként')), h('a',{class:'as-btn alt',href:A.href('progress/')}, tr('My Progress','Haladásom')), h('button',{class:'as-btn alt',type:'button',onclick:() => { if (confirm(tr('Remove the results reports from this browser? Your other progress stays.','Törlöd az eredményjelentéseket ebből a böngészőből? A többi haladásod megmarad.'))) { const s = P.load().state; delete s.reports; P.save(s); msg = ''; render(); } }}, tr('Remove results from this device','Eredmények törlése erről az eszközről'))));
  }
  const go = () => render(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go);
  window.AngolonResults = {sanitize};
})();
