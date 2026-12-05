/* Plays Chris's authentic recorded clips (letter names, "vine", isolated sounds) inside existing activities, without opening the Chrisler bubble.
   Used by Sound Lab: Angolon.authentic.play(text) returns true only if an authentic recording exists for exactly that text and playback started; otherwise the caller keeps its existing behaviour.
   Reads audio/chrisler/library.json (tracks with voice "authentic" and a word / letter-name / phoneme target). One clip at a time. Nothing autoplays. */
(function(){
  const root = (document.documentElement.getAttribute('data-root') || './').replace(/\/?$/, '/'); let lib = null, a = null, cb = null;
  const base = root + 'audio/chrisler/';
  const ready = fetch(base + 'library.json').then(r => r.ok ? r.json() : null).then(j => { lib = j; }).catch(() => {});
  const find = (type, key) => { if (!lib) return null; key = String(key || '').trim(); return lib.tracks.find(t => t.status !== 'superseded' && /authentic/i.test(t.voice || '') && (t.targets || []).some(g => g.type === type && String(g.key) === key)) || lib.tracks.find(t => t.status !== 'superseded' && /authentic/i.test(t.voice || '') && (t.targets || []).some(g => g.type === type && String(g.key).toLowerCase() === key.toLowerCase() && key.length > 1)); };
  function play(text, onEnd, type){
    const t = find(type || 'word', text) || (/^[A-Za-z]$/.test(String(text).trim()) ? find('letter-name', text) : null); if (!t) return false;
    try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer);
    a = new Audio(base + t.src); a.onended = () => { onEnd && onEnd(); }; a.onerror = () => { onEnd && onEnd(); };
    a.play().catch(() => { onEnd && onEnd(); }); return true;
  }
  /* Spelling: "A, N, N, A" plays the recorded letter names one after another (never a synthetic voice reading letters). Returns true only if every letter has a recording. */
  let seqTimer = null;
  function playSeq(text, onEnd){
    const L = String(text || '').split(/[\s,.\-]+/).filter(Boolean); if (!L.length || !L.every(x => /^[A-Za-z]$/.test(x))) return false;
    const ts = L.map(x => find('letter-name', x)); if (ts.some(t => !t)) return false;
    try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer);
    let i = 0; const step = () => { if (i >= ts.length) { onEnd && onEnd(); return; } a = new Audio(base + ts[i++].src); a.onended = () => { seqTimer = setTimeout(step, 320); }; a.onerror = () => { onEnd && onEnd(); }; a.play().catch(() => { onEnd && onEnd(); }); };
    step(); return true;
  }
  /* Warm the cache for the 26 letter clips (about 0.6 MB) so a tap plays at once. */
  function warm(){ ready.then(() => { if (!lib) return; 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(c => { const t = find('letter-name', c); if (t) { const x = new Audio(); x.preload = 'auto'; x.src = base + t.src; } }); }); }
  /* Educational Voice A clips (word targets) for Sound Lab vocabulary: only approved ones, or review ones when ?audioreview=1 is on. Authentic recordings always win (play() is tried first by the caller). */
  const reviewOn = () => { try { if (/[?&]audioreview=1\b/.test(location.search)) localStorage.setItem('angolon.audio.review', '1'); if (/[?&]audioreview=0\b/.test(location.search)) localStorage.removeItem('angolon.audio.review'); return localStorage.getItem('angolon.audio.review') === '1'; } catch(e){ return false; } };
  const findEdu = text => { if (!lib) return null; const k = String(text || '').trim().toLowerCase(); return lib.tracks.find(t => t.edu && t.status !== 'superseded' && (t.status === 'approved' || reviewOn()) && (t.targets || []).some(g => g.type === 'word' && String(g.key).trim().toLowerCase() === k)) || null; };
  function playEdu(text, onEnd){ const t = findEdu(text); if (!t) return false; try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){} clearTimeout(seqTimer); a = new Audio(base + t.src); a.onended = () => { onEnd && onEnd(); }; a.onerror = () => { onEnd && onEnd(); }; a.play().catch(() => { onEnd && onEnd(); }); return true; }
  window.addEventListener('pagehide', () => { try { a && a.pause(); } catch(e){} });
  window.AngolonAuthentic = {play, playSeq, playEdu, findEdu, warm, ready: () => ready, loaded: () => !!lib, find, has: (text, type) => !!find(type || 'word', text), stop: () => { try { a && a.pause(); } catch(e){} }};
  (window.Angolon = window.Angolon || {}).authentic = window.AngolonAuthentic;
})();
