/* Plays Chris's authentic recorded clips (letter names, "vine", isolated sounds) inside existing activities, without opening the Chrisler bubble.
   Used by Sound Lab: Angolon.authentic.play(text) returns true only if an authentic recording exists for exactly that text and playback started; otherwise the caller keeps its existing behaviour.
   Reads audio/chrisler/library.json (tracks with voice "authentic" and a word / letter-name / phoneme target). One clip at a time. Nothing autoplays. */
(function(){
  const root = (document.documentElement.getAttribute('data-root') || './').replace(/\/?$/, '/'); let lib = null, a = null, cb = null;
  const base = root + 'audio/chrisler/';
  fetch(base + 'library.json').then(r => r.ok ? r.json() : null).then(j => { lib = j; }).catch(() => {});
  const find = (type, key) => { if (!lib) return null; key = String(key || '').trim(); return lib.tracks.find(t => t.status !== 'superseded' && /authentic/i.test(t.voice || '') && (t.targets || []).some(g => g.type === type && String(g.key) === key)) || lib.tracks.find(t => t.status !== 'superseded' && /authentic/i.test(t.voice || '') && (t.targets || []).some(g => g.type === type && String(g.key).toLowerCase() === key.toLowerCase() && key.length > 1)); };
  function play(text, onEnd, type){
    const t = find(type || 'word', text) || (/^[A-Za-z]$/.test(String(text).trim()) ? find('letter-name', text) : null); if (!t) return false;
    try { if (a) a.pause(); } catch(e){} try { speechSynthesis.cancel(); } catch(e){}
    a = new Audio(base + t.src); a.onended = () => { onEnd && onEnd(); }; a.onerror = () => { onEnd && onEnd(); };
    a.play().catch(() => { onEnd && onEnd(); }); return true;
  }
  window.addEventListener('pagehide', () => { try { a && a.pause(); } catch(e){} });
  window.AngolonAuthentic = {play, find, has: (text, type) => !!find(type || 'word', text), stop: () => { try { a && a.pause(); } catch(e){} }};
  (window.Angolon = window.Angolon || {}).authentic = window.AngolonAuthentic;
})();
