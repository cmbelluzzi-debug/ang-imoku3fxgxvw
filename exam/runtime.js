/* Generic exam-module runtime. Renders window.ANGOLON_MODULE (see ielts-technology-1/module.js). Local only: responses stay in this tab (sessionStorage draft),
   can be exported as a file, and "Record practice" writes ONE activity to My Progress (angolon.progress.v1) with duplicate prevention. It never awards a band. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr, M = window.ANGOLON_MODULE, P = window.AngolonProgress, SK = 'angolon.exam.' + (M && M.id) + '.v1';
  if (!M) return;
  let draft = {}; try { draft = JSON.parse(sessionStorage.getItem(SK) || '{}'); } catch(e){}
  let end = 0, tick = null, status = '';
  const save = () => { try { sessionStorage.setItem(SK, JSON.stringify(draft)); } catch(e){} };
  const T = o => tr(o.en, o.hu);
  const wc = s => (String(s).trim().match(/\S+/g) || []).length;
  function payload(){ const responses = {}; M.sections.forEach(s => s.blocks.forEach(b => { if (b.t === 'field') responses[b.id] = draft[b.id] || ''; })); return {schema:M.schema, module:M.id, date:C.today(), listeningEvidence:draft.heard ? 'teacher-read' : 'unassessed', responses}; }
  function timer(secs, el){ clearInterval(tick); end = Date.now() + secs*1000; const t = () => { const n = Math.max(0, Math.ceil((end - Date.now())/1000)); el.textContent = n ? Math.floor(n/60)+':'+String(n%60).padStart(2,'0') : tr('Time finished','Az idő lejárt'); if (!n) clearInterval(tick); }; t(); tick = setInterval(t, 250); }
  function view(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    const tm = h('p',{id:'timer',role:'timer','aria-live':'off',style:'position:sticky;bottom:0;background:#0B3F4C;color:#FBF4E2;padding:12px;border-radius:12px;margin:12px 0'}, tr('Timer ready','Az időzítő kész'));
    root.append(h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, tr('Exam preparation','Vizsgafelkészítés')), h('h1',{}, T(M.title)), h('p',{}, T(M.notice))), h('p',{}, h('a',{href:A.href('progress/')}, tr('My Progress','Haladásom')), ' · ', h('a',{href:A.href('exam/')}, tr('All exam modules','Összes vizsgamodul'))));
    M.sections.forEach(s => { const panel = h('div',{class:'as-panel'}, h('h2',{}, T(s.title)));
      s.blocks.forEach(b => {
        if (b.t === 'p') panel.append(h('p',{class:b.passage ? 'as-pass' : ''}, b.passage ? b.en : T(b)), b.passage ? h('p',{class:'as-flag'}, b.hu) : null);
        else if (b.t === 'timer') panel.append(h('button',{class:'as-btn alt',type:'button',style:'margin:4px 6px 4px 0',onclick:() => timer(b.seconds, tm)}, T(b)));
        else if (b.t === 'field') { const id = 'm-' + b.id, el = h(b.long ? 'textarea' : 'input',{id, maxlength:'8000', spellcheck:'true'}); el.value = draft[b.id] || ''; const cnt = b.words ? h('small',{id:'c-'+b.id}, wc(el.value)+' '+tr('words','szó')) : null;
          el.oninput = () => { draft[b.id] = el.value; save(); if (cnt) cnt.textContent = wc(el.value)+' '+tr('words','szó'); }; panel.append(h('label',{for:id}, T(b)), el, cnt); }
        else if (b.t === 'check') { const cb = h('input',{type:'checkbox',id:'m-'+b.id}); cb.checked = !!draft[b.id]; cb.onchange = () => { draft[b.id] = cb.checked; save(); }; panel.append(h('label',{for:'m-'+b.id}, cb, ' '+T(b))); }
      }); root.append(panel); });
    const st = h('p',{class:'as-status',role:'status','aria-live':'polite'}, status);
    root.append(h('div',{class:'as-panel'}, h('h2',{}, tr('Save practice','Gyakorlás mentése')), h('p',{}, tr('Export your responses for teacher review. Recording practice adds one line to My Progress and awards no band. Recording the same practice again on the same day does nothing.','Exportáld a válaszaidat tanári átnézésre. A gyakorlás rögzítése egy sort ad a Haladásomhoz, és nem ad sávot. Ugyanannak a gyakorlásnak ugyanazon a napon való újbóli rögzítése nem csinál semmit.')),
      h('div',{class:'as-nav'}, h('button',{class:'as-btn',type:'button',onclick:() => C.download(M.exportName, payload())}, tr('Export responses (file)','Válaszok exportálása (fájl)')),
        h('button',{class:'as-btn alt',type:'button',onclick:() => { try { if (!Object.keys(draft).some(k => draft[k] && k !== 'heard')) throw Error(tr('Enter at least one response first.','Előbb írj be legalább egy választ.')); const r = P.add('activities', {date:C.today(), title:M.activityTitle, note:'Practice attempted; teacher review pending. No band awarded.'}); status = r.added ? tr('Practice recorded in My Progress on this browser. Export your responses separately.','A gyakorlás rögzítve a Haladásomban ezen a böngészőn. A válaszaidat külön exportáld.') : tr('Already recorded today. Nothing was added.','Ma már rögzítve van. Nem adtunk hozzá semmit.'); } catch(e) { status = tr('Not saved: ','Nem mentve: ') + e.message; } st.textContent = status; }}, tr('Record practice in My Progress','Gyakorlás rögzítése a Haladásomban')),
        h('button',{class:'as-btn alt',type:'button',onclick:() => { if (confirm(tr('Clear your responses in this tab?','Törlöd a válaszaidat ebben a lapban?'))) { draft = {}; try { sessionStorage.removeItem(SK); } catch(e){} view(); } }}, tr('Clear my responses','Válaszaim törlése'))), st), tm,
      h('button',{class:'as-btn alt',type:'button',onclick:() => { clearInterval(tick); tm.textContent = tr('Timer stopped','Az időzítő leállt'); }}, tr('Stop timer','Időzítő leállítása')));
  }
  window.addEventListener('angolon:ready', view); window.addEventListener('angolon:lang', view);
  window.AngolonExam = {payload, draft: () => draft};
})();
