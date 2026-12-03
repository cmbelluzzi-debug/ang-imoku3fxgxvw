(function(){
  const A = window.Angolon, C = window.AsCommon, h = C.h, tr = C.tr;
  function view(){
    const root = document.getElementById('as-root'); root.innerHTML = '';
    root.append(h('div',{class:'as-hero'}, h('span',{class:'as-eyebrow'}, tr('Exam preparation','Vizsgafelkészítés')), h('h1',{}, tr('Exam modules','Vizsgamodulok')),
      h('p',{}, tr('Independent practice modules. They are original material, not official exams, and no band is ever calculated automatically. Your teacher reviews speaking and writing.','Önálló gyakorló modulok. Eredeti anyagok, nem hivatalos vizsgák, és sávot sosem számolunk automatikusan. A beszédet és az írást a tanár nézi át.'))));
    const grid = h('div',{class:'as-grid'}); window.ANGOLON_EXAM_MODULES.forEach(m => grid.append(h('div',{class:'as-card'}, h('span',{class:'as-tag'}, m.family), h('h3',{}, tr(m.title.en, m.title.hu)), h('p',{}, tr(m.desc.en, m.desc.hu)), m.status === 'available' ? h('a',{class:'as-btn',href:A.href(m.path)}, tr('Open','Megnyitás')+' →') : h('span',{class:'as-flag'}, tr('Coming later','Később érkezik'))))); root.append(grid,
      h('p',{}, h('a',{href:A.href('progress/')}, tr('My Progress','Haladásom')), ' · ', h('a',{href:A.href('test/assessment/')}, tr('English Assessment','Angol szintfelmérő'))));
  }
  window.addEventListener('angolon:ready', view); window.addEventListener('angolon:lang', view);
})();
