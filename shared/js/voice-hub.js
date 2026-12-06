/* Central playback for spoken items (classroom boards and, later, any page).
   Resolution order for Angolon.speak({id, text, kind, key}):
     1. an approved Chrisler recording (audio/chrisler/library.json: matching id or targets {type:'word', key:text})
     2. an approved recorded clip listed for this item in audio/classroom-audio-map.json (status "approved"; none yet)
     3. the TEMPORARY computer voice, only if the teacher switched it on (default off); American English preferred. Always labelled.
     4. silence: the teacher says it (the boards never autoplay and never fail loudly)
   Every item that ends at step 3 or 4 is listed in the map as "chrisler: needed", which is the recording to-do list.
   Existing players elsewhere (Sound Lab, lessons, games, assessment) are not touched. */
(function(){
  const A = window.Angolon; if (!A) return;
  const KEY = 'angolon.class.voice';
  let map = null, mapP = null, utter = null;
  const loadMap = () => mapP || (mapP = fetch(A.root + 'audio/classroom-audio-map.json', {cache:'no-cache'}).then(r => r.ok ? r.json() : null).catch(() => null).then(j => (map = j || {items:[]})));
  const pref = () => { try { return localStorage.getItem(KEY) === 'on'; } catch(e){ return false; } };
  const setPref = on => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch(e){} window.dispatchEvent(new CustomEvent('angolon:voicepref', {detail:{on}})); };
  const usVoice = () => { try { const v = speechSynthesis.getVoices(); return v.find(x => /^en[-_]US/i.test(x.lang) && /female|samantha|aria|jenny|zira|google us/i.test(x.name)) || v.find(x => /^en[-_]US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; } catch(e){ return null; } };
  /* Policy 2026-12-06: every intended English target has a Chrisler recording, so the temporary computer voice is retired. Missing recording = silence, never another voice. */
  const COMPUTER_VOICE = false;
  const canSpeak = () => COMPUTER_VOICE && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  function stop(){ try { speechSynthesis.cancel(); } catch(e){} utter = null; }
  async function speak(o){
    o = o || {}; await loadMap();
    if (A.voice && A.chrisler) { const t = A.voice.find(o.id ? {id:o.id} : (o.kind ? {type:o.kind, key:o.key || o.text} : {type:'word', key:o.text})); if (t && t.status !== 'draft') { A.chrisler.play(t.id); return {via:'chrisler', id:t.id}; } }
    const m = (map.items || []).find(x => x.id === o.id || (o.text && x.text === o.text)); if (m && m.recorded && m.recorded.status === 'approved' && m.recorded.src) { new Audio(A.root + m.recorded.src).play().catch(() => {}); return {via:'recorded'}; }
    if (pref() && canSpeak() && o.text) { stop(); const u = new SpeechSynthesisUtterance(o.text); u.lang = 'en-US'; u.rate = .85; const v = usVoice(); if (v) u.voice = v; utter = u; speechSynthesis.speak(u); return {via:'computer-voice'}; }
    return {via:'none'};
  }
  A.speak = speak; A.speakStop = stop;
  A.voiceHub = {computerVoice: COMPUTER_VOICE, pref, setPref, canSpeak, loadMap, items: () => (map && map.items) || [], stop};
  if (canSpeak()) { try { speechSynthesis.getVoices(); } catch(e){} }
  window.addEventListener('pagehide', stop);
})();
