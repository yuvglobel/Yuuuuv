/* yuuuuv — All-India Music & Audio Engine (Original Web Audio Synth — 100% Offline, Instant Play) */
(function () {
  'use strict';

  // 24 original regional Indian tracks with distinct scales, tempos & grooves
  const TRACKS = [
    { id: 'hi_lofi',    title: 'Monsoon Chai Lo-Fi',       artist: 'Aarav · Hindi Beats',     region: 'Hindi',    bpm: 78,  root: 261.63, scale: [0, 2, 4, 7, 9, 12],      mood: 'Chill',    pattern: [0, 2, 4, 2, 3, 1, 0, -1] },
    { id: 'hi_night',   title: 'Marine Drive Midnight',    artist: 'Kabir · Hindi Indie',     region: 'Hindi',    bpm: 92,  root: 293.66, scale: [0, 2, 3, 7, 9, 12],      mood: 'Dreamy',   pattern: [0, 3, 2, 4, 5, 3, 2, 1] },
    { id: 'hi_sufi',    title: 'Sufi Courtyard Dusk',      artist: 'Zoya · Acoustic',         region: 'Hindi',    bpm: 72,  root: 220.00, scale: [0, 1, 4, 5, 7, 8, 11],   mood: 'Soulful',  pattern: [0, 1, 2, 4, 2, 1, 0, 0] },
    { id: 'hi_fest',    title: 'Diwali Lights Pulse',      artist: 'Rohan · Desi Pop',        region: 'Hindi',    bpm: 118, root: 329.63, scale: [0, 2, 4, 6, 7, 9, 11],   mood: 'Upbeat',   pattern: [0, 2, 4, 6, 4, 2, 3, 4] },
    { id: 'pb_dhol',    title: 'Highway Bhangra Drop',     artist: 'Sid · Punjabi Beats',     region: 'Punjabi',  bpm: 128, root: 293.66, scale: [0, 2, 4, 7, 9, 12],      mood: 'Energy',   pattern: [0, 0, 4, 2, 5, 4, 2, 0] },
    { id: 'pb_night',   title: 'Chandigarh Night Drive',   artist: 'Harsh · Punjabi Trap',    region: 'Punjabi',  bpm: 108, root: 246.94, scale: [0, 3, 5, 7, 10, 12],     mood: 'Bass',     pattern: [0, 3, 3, 5, 4, 2, 0, -1] },
    { id: 'pb_folk',    title: 'Mustard Fields Groove',    artist: 'Simran · Punjab Folk',    region: 'Punjabi',  bpm: 114, root: 349.23, scale: [0, 2, 4, 7, 9, 12],      mood: 'Happy',    pattern: [0, 2, 3, 5, 4, 2, 1, 0] },
    { id: 'ta_kuthu',   title: 'Marina Breeze Kuthu',      artist: 'Karthik · Tamil Beats',   region: 'South',    bpm: 132, root: 261.63, scale: [0, 2, 4, 5, 7, 9, 10],   mood: 'Dance',    pattern: [0, 4, 2, 4, 5, 4, 2, 0] },
    { id: 'ta_coffee',  title: 'Filter Coffee Dawn',       artist: 'Ananya · Tamil Chill',    region: 'South',    bpm: 86,  root: 329.63, scale: [0, 2, 4, 7, 9, 12],      mood: 'Calm',     pattern: [0, 1, 2, 4, 3, 2, 1, 0] },
    { id: 'te_synth',   title: 'Charminar Neon Synth',     artist: 'Vamsi · Telugu Vibe',     region: 'South',    bpm: 120, root: 293.66, scale: [0, 3, 5, 7, 10, 12],     mood: 'Cinema',   pattern: [0, 2, 4, 5, 4, 2, 3, 0] },
    { id: 'ml_mist',    title: 'Alleppey Backwater Flute', artist: 'Dev · Malayalam Chill',   region: 'South',    bpm: 74,  root: 392.00, scale: [0, 2, 4, 7, 9, 12],      mood: 'Peaceful', pattern: [0, 2, 3, 5, 4, 3, 2, -1] },
    { id: 'kn_dev',     title: 'Bengaluru Rain Synth',     artist: 'Nisha · Kannada Lo-Fi',   region: 'South',    bpm: 84,  root: 277.18, scale: [0, 2, 4, 6, 9, 11],      mood: 'Focus',    pattern: [0, 2, 4, 3, 5, 2, 1, 0] },
    { id: 'bn_adda',    title: 'Howrah Tram Adda',         artist: 'Tara · Bengali Acoustic', region: 'East',     bpm: 80,  root: 246.94, scale: [0, 2, 4, 5, 7, 9, 11],   mood: 'Warm',     pattern: [0, 2, 3, 4, 2, 1, 0, -1] },
    { id: 'as_hills',   title: 'Brahmaputra Mist',         artist: 'Riya · Assam Folk',       region: 'East',     bpm: 96,  root: 329.63, scale: [0, 2, 4, 7, 9, 12],      mood: 'Scenic',   pattern: [0, 3, 4, 5, 4, 2, 0, 2] },
    { id: 'mr_dhol',    title: 'Pune Dhol Energy',         artist: 'Om · Marathi Beat',       region: 'West',     bpm: 130, root: 293.66, scale: [0, 2, 4, 7, 9, 12],      mood: 'Festival', pattern: [0, 0, 2, 4, 4, 2, 0, 0] },
    { id: 'rj_desert',  title: 'Jaipur Golden Dunes',      artist: 'Maya · Rajasthani Folk',  region: 'West',     bpm: 102, root: 261.63, scale: [0, 1, 4, 5, 7, 8, 10],   mood: 'Royal',    pattern: [0, 2, 4, 5, 4, 2, 1, 0] },
    { id: 'gj_garba',   title: 'Navratri Garba Clap',      artist: 'Dev · Gujarati Rhythm',   region: 'West',     bpm: 122, root: 349.23, scale: [0, 2, 4, 5, 7, 9, 11],   mood: 'Joy',      pattern: [0, 2, 4, 2, 5, 4, 2, 1] },
    { id: 'ga_house',   title: 'Goa Sunset House',         artist: 'Vikram · Coastal Beat',   region: 'West',     bpm: 124, root: 220.00, scale: [0, 3, 5, 7, 10, 12],     mood: 'Party',    pattern: [0, 3, 5, 3, 4, 2, 0, 3] },
    { id: 'co_sting',   title: 'Standup Stage Bounce',     artist: 'Chai Banter · Comedy',    region: 'Comedy',   bpm: 112, root: 329.63, scale: [0, 2, 4, 7, 9, 12],      mood: 'Fun',      pattern: [0, 4, 2, 5, 4, 2, 1, 0] },
    { id: 'co_quirky',  title: 'Desi Chaos Pizzicato',     artist: 'Office Jugaad · Comedy',  region: 'Comedy',   bpm: 126, root: 392.00, scale: [0, 2, 3, 5, 7, 10],      mood: 'Playful',  pattern: [0, 2, 5, 2, 4, 1, 3, 0] },
    { id: 'sp_cricket', title: 'Stadium Floodlights',      artist: 'Cricket Pulse · Anthem',  region: 'Beats',    bpm: 128, root: 261.63, scale: [0, 2, 4, 7, 9, 12],      mood: 'Hype',     pattern: [0, 0, 4, 5, 4, 2, 4, 5] },
    { id: 'tr_ghats',   title: 'Western Ghats Train',      artist: 'Bharat Frames · Travel',  region: 'Beats',    bpm: 88,  root: 293.66, scale: [0, 2, 4, 7, 9, 12],      mood: 'Journey',  pattern: [0, 2, 3, 5, 4, 2, 3, 1] },
    { id: 'cl_raga',    title: 'Evening Raga Yaman',       artist: 'Classical Chill · India', region: 'Beats',    bpm: 68,  root: 261.63, scale: [0, 2, 4, 6, 7, 9, 11],   mood: 'Serene',   pattern: [0, 1, 2, 3, 4, 2, 1, 0] },
    { id: 'in_unite',   title: 'All India Pulse',          artist: 'yuvindia Originals',      region: 'Hindi',    bpm: 110, root: 293.66, scale: [0, 2, 4, 7, 9, 12],      mood: 'Anthem',   pattern: [0, 2, 4, 5, 4, 2, 4, 5] }
  ];

  const REGIONS = ['All', 'Hindi', 'Punjabi', 'South', 'East', 'West', 'Comedy', 'Beats'];

  let audioCtx = null;
  let timer = null;
  let activeTrack = null;
  let stepIdx = 0;

  function ensureCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function midiFreq(root, semi) {
    return root * Math.pow(2, semi / 12);
  }

  function playNote(ctx, freq, dur, type, gainVal) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(gainVal || 0.08, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  }

  function playKick(ctx, vol) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.frequency.setValueAtTime(125, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(42, ctx.currentTime + 0.14);
    g.gain.setValueAtTime(vol || 0.14, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
  }

  function play(trackId) {
    const tr = TRACKS.find(t => t.id === trackId) || TRACKS[0];
    stop();
    const ctx = ensureCtx();
    if (!ctx) return null;
    activeTrack = tr;
    stepIdx = 0;
    const stepMs = Math.round((60000 / tr.bpm) / 2);

    const tick = () => {
      if (!activeTrack) return;
      const p = tr.pattern[stepIdx % tr.pattern.length];
      if (p >= 0) {
        const semi = tr.scale[p % tr.scale.length];
        const f = midiFreq(tr.root, semi);
        playNote(ctx, f, (stepMs / 1000) * 1.65, tr.region === 'Comedy' ? 'sine' : 'triangle', 0.065);
        // Subtle harmonic shimmer on alternate steps
        if (stepIdx % 4 === 0) {
          playNote(ctx, f * 0.5, (stepMs / 1000) * 3.4, 'sine', 0.04);
        }
      }
      // Tabla / dhol-like gentle rhythm pulse
      if (stepIdx % 4 === 0 || (tr.bpm >= 115 && stepIdx % 4 === 2)) {
        playKick(ctx, tr.bpm >= 115 ? 0.12 : 0.07);
      }
      stepIdx++;
    };
    tick();
    timer = setInterval(tick, stepMs);
    return tr;
  }

  function stop() {
    if (timer) { clearInterval(timer); timer = null; }
    activeTrack = null;
  }

  function findByLabel(label) {
    const s = String(label || '').toLowerCase();
    return TRACKS.find(t => s.includes(t.title.toLowerCase()) || s.includes(t.region.toLowerCase())) || TRACKS[0];
  }

  function openPicker(onSelect) {
    let region = 'All';
    let q = '';
    const sh = U.sheet({
      title: 'All-India Songs & Audio',
      content: `
        <div class="searchbar" style="margin-bottom:8px">${Ic('search', 16)}<input id="muSearch" placeholder="Search Hindi, Punjabi, Tamil, Folk, Comedy…"></div>
        <div class="scroll-x" id="muRegs" style="display:flex;gap:6px;padding-bottom:10px" data-no-swipe="1">
          ${REGIONS.map(r => `<button class="mode-pill ${r === region ? 'active' : ''}" data-mr="${r}">${r}</button>`).join('')}
        </div>
        <div id="muList" style="max-height:52vh;overflow-y:auto"></div>
        ${onSelect ? '' : `<button class="btn btn-outline btn-block" id="muStopAll" style="margin-top:10px">${Ic('pause', 14)} Stop playing</button>`}
      `,
      onClose: () => { if (onSelect) stop(); }
    });

    const draw = () => {
      const box = U.$('#muList', sh.body);
      const list = TRACKS.filter(t =>
        (region === 'All' || t.region === region) &&
        (!q || (t.title + ' ' + t.artist + ' ' + t.region + ' ' + t.mood).toLowerCase().includes(q))
      );
      box.innerHTML = list.map(t => {
        const playing = activeTrack && activeTrack.id === t.id;
        return `<div class="music-row ${playing ? 'playing' : ''}" data-tid="${t.id}">
          <button class="music-play-btn" data-mplay="${t.id}" aria-label="Preview">${Ic(playing ? 'pause' : 'play', 14)}</button>
          <div class="mr-txt">
            <b>${U.esc(t.title)}</b>
            <small>${U.esc(t.artist)} · ${U.esc(t.mood)} · ${t.bpm} BPM</small>
          </div>
          ${onSelect ? `<button class="btn btn-primary btn-xs btn-pill" data-mpick="${t.id}">Use</button>` : `<span class="source-pill">${U.esc(t.region)}</span>`}
        </div>`;
      }).join('');
      U.$$('[data-mplay]', box).forEach(b => b.onclick = (e) => {
        e.stopPropagation();
        const tid = b.dataset.mplay;
        if (activeTrack && activeTrack.id === tid) stop();
        else play(tid);
        draw();
      });
      U.$$('[data-mpick]', box).forEach(b => b.onclick = () => {
        const tr = TRACKS.find(x => x.id === b.dataset.mpick);
        stop();
        sh.close();
        if (tr && onSelect) onSelect(tr);
      });
    };
    draw();
    U.$$('[data-mr]', sh.body).forEach(b => b.onclick = () => {
      region = b.dataset.mr;
      U.$$('[data-mr]', sh.body).forEach(x => x.classList.toggle('active', x.dataset.mr === region));
      draw();
    });
    U.$('#muSearch', sh.body).addEventListener('input', (e) => { q = e.target.value.toLowerCase(); draw(); });
    const sa = U.$('#muStopAll', sh.body);
    if (sa) sa.onclick = () => { stop(); draw(); U.toast('Audio stopped'); };
  }

  window.YuMusic = {
    TRACKS,
    REGIONS,
    play,
    stop,
    isPlaying: () => !!activeTrack,
    current: () => activeTrack,
    findByLabel,
    openPicker
  };
})();
