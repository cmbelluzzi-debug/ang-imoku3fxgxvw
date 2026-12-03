/* After the assessment: turn approved practice (teaching target ids) into targeted Mistake Library practice, and optionally note it in My Progress.
   Input: ?t=T-XXXXXXXXXXXXXX,T-... (from the teacher's approved practice) or ids pasted into the box. Ids are public route ids, not answers.
   Nothing is sent anywhere. No score and no level is computed. Saving to My Progress records only an activity note on this device. */
(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr, P = window.AngolonProgress, V = window.AP_V80 || {targets:{}, cats:{}};
  const ID = /T-[0-9A-F]{14}/g;
  const parse = s => [...new Set(String(s || '').toUpperCase().match(ID) || [])].slice(0, 12);
  const href = tid => A.href('learn/textbook/') + '#/fixit/t-' + tid;
  let ids = parse(new URLSearchParams(location.search).get('t')), msg = '';
  /* Thematic suitability only: vocabulary-type areas point to the vocabulary lessons, everything else to the speaking and writing lesson. */
  const VOC = /vocab|everyday|natural|professional/i;
  function plusHref(){ const vocab = ids.some(t => V.targets[t] && VOC.test(V.targets[t].cat)); return A.href('plus/practice.html') + '?title=' + encodeURIComponent(tr('My practice after the assessment','Gyakorlásom a felmérés után')) + '&lessons=' + (vocab ? 'B-LIFE-01,B-LIFE-02' : 'B-COMM-02,B-STORY-02'); }
  function save(){
    if (!P || !ids.length) return;
    try { const r = P.add('activities', {date:C.today(), title:'Assessment Center: targeted practice', note:ids.length + ' practice area(s) chosen after the assessment: ' + ids.join(', ')}); P.save(r.state); msg = tr('Noted in My Progress on this device.','Feljegyezve a Haladásomban ezen az eszközön.'); }
    catch(e){ msg = tr('Not saved: ','Nem mentve: ') + e.message; }
    view();
  }
  function view(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    const box = h('textarea',{rows:'3',id:'next-ids','aria-label':tr('Practice area codes','Gyakorlási terület kódok'),style:'width:100%',placeholder:'T-0123456789ABCD, T-...'}, ids.join(', '));
    const parts = [
      h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, tr('After the assessment','A felmérés után')), h('h1',{}, tr('Practise what comes next','Gyakorold, ami következik')),
        h('p',{}, tr('Your teacher approves the practice after reviewing your answers. Paste the practice area codes they gave you, or open the link they sent. Each area opens targeted exercises from the Mistake Library.','A tanár a válaszaid átnézése után hagyja jóvá a gyakorlást. Illeszd be a tőle kapott gyakorlási terület kódokat, vagy nyisd meg a küldött linket. Minden terület célzott Hibatár-feladatokat nyit meg.'))),
      h('div',{class:'as-card'}, h('label',{}, tr('Practice area codes','Gyakorlási terület kódok'), box),
        h('button',{type:'button',class:'as-btn',id:'next-show',onclick:() => { ids = parse(box.value); msg = ''; view(); }}, tr('Show my practice','Gyakorlás megjelenítése'))),
      ids.length ? h('div',{class:'as-card',id:'next-list'}, h('h2',{}, tr('Your practice','A gyakorlásod')), ...ids.map(tid => { const t = V.targets[tid]; return h('p',{}, h('a',{class:'as-btn alt',href:href(tid)}, tr('Practise','Gyakorlás')+' →'), ' ', t ? t.point : tr('Targeted practice area','Célzott gyakorlási terület'), ' ', t ? h('small',{}, '· ' + t.cat) : null); }),
        h('div',{class:'as-grp',id:'next-more'}, h('a',{class:'as-btn alt',id:'next-plus',href:plusHref()}, tr('Angolon Plus practice page','Angolon Plus gyakorlóoldal')+' →'), ' ', h('a',{class:'as-btn alt',id:'next-words',href:A.href('words/')}, tr('Angolon Words: build vocabulary','Angolon Words: szókincsépítés')+' →')),
        h('button',{type:'button',class:'as-btn alt',id:'next-save',onclick:save}, tr('Note this in My Progress','Feljegyzés a Haladásomba')), msg ? h('p',{class:'as-status',role:'status'}, msg) : null) : null,
      h('div',{class:'as-note'}, tr('Practice is not a test. Practising an area does not change your level, and nothing here is a score.','A gyakorlás nem teszt. Egy terület gyakorlása nem változtatja a szintedet, és itt semmi sem pontszám.')),
      h('p',{}, h('a',{href:A.href('test/assessment/')}, '← ', tr('Assessment Center','Felmérőközpont')), ' · ', h('a',{href:A.href('progress/')}, tr('My Progress','Haladásom')), ' · ', h('a',{href:A.href('learn/textbook/') + '#/fixit'}, tr('All Mistake Library practice','Az összes Hibatár-gyakorlás')))
    ];
    root.append(...parts.filter(Boolean));
  }
  const go = () => view(); window.addEventListener('angolon:ready', go); window.addEventListener('angolon:lang', go); if (window.Angolon && window.Angolon.root !== undefined && document.readyState !== 'loading') setTimeout(go, 0);
})();
