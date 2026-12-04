/* Chrisler voice player. Plays ONLY the recordings listed in audio/chrisler/library.json (Voice A, frozen identity, made by Codex).
   - No autoplay. Play/pause, replay, seek bar, transcript. A missing file shows "not available", the transcript still works.
   - Never substitutes another voice or browser speech. Add a track to library.json and it appears here: no redesign needed.
   - Tracks whose status is not "approved" are labelled as a review version. */
(function(){
  const A = window.Angolon; if (!A) return;
  const L = (en, hu) => A.lang() === 'hu' ? hu : en;
  const base = () => A.root + 'audio/chrisler/';
  let lib = null, dlg, audio, cur = 0, built = false, loadErr = false;
  const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
  const title = t => (t.title && (t.title[A.lang()] || t.title.en)) || t.id;
  async function load(){
    if (lib || loadErr) return;
    try { const r = await fetch(base() + 'library.json', {cache:'no-cache'}); if (!r.ok) throw 0; lib = (await r.json()).tracks || []; } catch(e){ loadErr = true; lib = []; }
  }
  function build(){
    if (built) return; built = true;
    dlg = document.createElement('div'); dlg.className = 'cv-modal'; dlg.hidden = true; dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-labelledby', 'cv-title');
    dlg.innerHTML = `<div class="cv-bd"></div><div class="cv-panel">
      <div class="cv-head"><img src="${A.root}shared/media/chrisler-original.webp" alt="" width="56" height="84"><div><h2 id="cv-title"></h2><p class="cv-sub"></p></div><button type="button" class="cv-x" aria-label="Close">✕</button></div>
      <p class="cv-badge" hidden></p>
      <div class="cv-tracks" hidden></div>
      <div class="cv-ctl"><button type="button" class="cv-play" aria-label="Play"></button><button type="button" class="cv-replay"></button>
        <div class="cv-bar"><input type="range" min="0" max="1000" value="0" aria-label="Position"><div class="cv-time"><span class="cv-t0">0:00</span><span class="cv-t1">0:00</span></div></div></div>
      <p class="cv-status" role="status" aria-live="polite"></p>
      <details class="cv-tr"><summary></summary><div class="cv-trtext" tabindex="0"></div></details>
      <p class="cv-foot"></p></div>`;
    document.body.append(dlg);
    audio = new Audio(); audio.preload = 'none';
    const $ = s => dlg.querySelector(s), play = $('.cv-play'), rng = $('input[type=range]');
    const paintPlay = () => { const on = !audio.paused && !audio.ended; play.innerHTML = on ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'; play.setAttribute('aria-label', on ? L('Pause', 'Szünet') : L('Play', 'Lejátszás')); play.setAttribute('aria-pressed', String(on)); };
    audio.addEventListener('play', paintPlay); audio.addEventListener('pause', paintPlay); audio.addEventListener('ended', () => { paintPlay(); $('.cv-status').textContent = L('Finished. Press replay to listen again.', 'Vége. A visszajátszással újra meghallgathatod.'); });
    audio.addEventListener('timeupdate', () => { if (audio.duration) rng.value = Math.round(1000 * audio.currentTime / audio.duration); $('.cv-t0').textContent = fmt(audio.currentTime); });
    audio.addEventListener('loadedmetadata', () => { $('.cv-t1').textContent = fmt(audio.duration); });
    audio.addEventListener('waiting', () => { $('.cv-status').textContent = L('Loading…', 'Betöltés…'); }); audio.addEventListener('playing', () => { $('.cv-status').textContent = ''; });
    audio.addEventListener('error', () => { $('.cv-status').textContent = L('This recording is not available right now. You can still read the transcript below.', 'Ez a felvétel most nem érhető el. Az alábbi átiratot el tudod olvasni.'); paintPlay(); });
    play.onclick = () => { if (!audio.src) return; if (audio.paused) audio.play().catch(() => audio.dispatchEvent(new Event('error'))); else audio.pause(); };
    $('.cv-replay').onclick = () => { if (!audio.src) return; audio.currentTime = 0; audio.play().catch(() => audio.dispatchEvent(new Event('error'))); };
    rng.oninput = () => { if (audio.duration) audio.currentTime = audio.duration * rng.value / 1000; };
    $('.cv-x').onclick = close; $('.cv-bd').onclick = close;
    document.addEventListener('keydown', e => { if (dlg.hidden) return; if (e.key === 'Escape') close(); if (e.key === 'Tab') { const f = [...dlg.querySelectorAll('button,input,summary,[tabindex="0"],select')].filter(x => x.offsetParent); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
    window.addEventListener('angolon:lang', () => { if (!dlg.hidden) show(cur, true); });
  }
  async function show(i, keep){
    const $ = s => dlg.querySelector(s), t = lib[i]; cur = i;
    $('.cv-replay').textContent = L('Replay', 'Újra'); $('.cv-tr summary').textContent = L('Transcript', 'Átirat');
    $('.cv-foot').textContent = L('Chrisler speaks with his own approved voice identity (Voice A). Mini only types.', 'Chrisler a saját, jóváhagyott hangidentitásán (A hang) szólal meg. Mini csak ír.');
    const tr = $('.cv-tracks'); tr.hidden = lib.length < 2; tr.innerHTML = ''; if (lib.length > 1) lib.forEach((x, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = title(x); b.setAttribute('aria-pressed', String(k === i)); b.onclick = () => show(k); tr.append(b); });
    if (!t) { $('#cv-title').textContent = L('Chrisler', 'Chrisler'); $('.cv-sub').textContent = ''; $('.cv-status').textContent = L('No recording is available yet. New recordings will appear here.', 'Még nincs elérhető felvétel. Az új felvételek itt jelennek meg.'); $('.cv-play').disabled = true; $('.cv-replay').disabled = true; $('.cv-trtext').textContent = ''; return; }
    $('#cv-title').textContent = title(t); $('.cv-sub').textContent = t.lang ? (t.lang === 'en-US' ? 'American English' : t.lang) : '';
    const badge = $('.cv-badge'); badge.hidden = t.status === 'approved'; badge.textContent = L('Review version. This recording is not yet approved for production: Chris is still checking pronunciation.', 'Átnézési változat. Ez a felvétel még nincs jóváhagyva: Chris még ellenőrzi a kiejtést.');
    $('.cv-play').disabled = false; $('.cv-replay').disabled = false;
    if (!keep || !audio.src) { audio.pause(); $('.cv-status').textContent = ''; audio.src = base() + t.src; audio.load(); dlg.querySelector('input[type=range]').value = 0; $('.cv-t0').textContent = '0:00'; $('.cv-t1').textContent = t.duration ? fmt(t.duration) : '0:00'; }
    const box = $('.cv-trtext'); box.textContent = L('Loading transcript…', 'Átirat betöltése…');
    if (t.transcript) fetch(base() + t.transcript).then(r => r.ok ? r.text() : Promise.reject()).then(x => { box.innerHTML = ''; x.trim().split(/\n\s*\n/).forEach(p => { const e = document.createElement('p'); e.textContent = p; box.append(e); }); }).catch(() => { box.textContent = L('The transcript is not available.', 'Az átirat nem érhető el.'); });
    else box.textContent = L('No transcript for this recording.', 'Ehhez a felvételhez nincs átirat.');
    play_paint();
  }
  function play_paint(){ audio.dispatchEvent(new Event('pause')); }
  let opener = null;
  async function open(i){
    build(); opener = document.activeElement; await load(); dlg.hidden = false; document.body.classList.add('cv-open');
    const home = lib.findIndex(x => x.slot === 'home-welcome'); await show(typeof i === 'number' ? i : Math.max(0, home)); dlg.querySelector('.cv-play').focus({preventScroll:true});
  }
  function close(){ if (!dlg || dlg.hidden) return; audio.pause(); dlg.hidden = true; document.body.classList.remove('cv-open'); if (opener && opener.focus) opener.focus({preventScroll:true}); }
  A.chrisler = {open, close, tracks: () => lib, state: () => audio ? {src: audio.src, duration: audio.duration, time: audio.currentTime, paused: audio.paused, error: !!audio.error} : null};
  document.addEventListener('click', e => { const b = e.target.closest('[data-chrisler-open]'); if (b) { e.preventDefault(); open(); } });
  if (!document.getElementById('cv-css')) { const l = document.createElement('link'); l.id = 'cv-css'; l.rel = 'stylesheet'; l.href = A.root + 'shared/css/chrisler-voice.css'; document.head.append(l); }
})();
