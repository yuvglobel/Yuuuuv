/* yuuuuv — Create Post / Story / FLIQ Studio with 20+ Snapchat-style Filters & AR Lenses */
(function () {
  'use strict';
  const { $, $$, esc, el, haptic, hydrate, toast, openOverlay, closeOverlay, openTagPicker } = U;

  function open(initialMode) {
    let mode = initialMode || 'post'; // 'post' | 'story' | 'fliq'
    let filterId = 'none';
    let lensId = 'none';
    let mediaSrc = null;
    let mediaType = 'art';
    let seed = 'create_' + Date.now();
    let tagged = [];
    let stream = null;
    let facing = 'user';
    let camActive = false;

    const ov = el(`<div class="overlay">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('close', 23)}</button>
        <h2 id="crTitle">New ${mode === 'fliq' ? 'FLIQ' : mode === 'story' ? 'Story' : 'Post'}</h2>
        <button class="btn btn-primary btn-sm" id="crShare">Share</button>
      </div>
      <div class="overlay-body">
        <div class="mode-seg">
          <button class="${mode === 'post' ? 'active' : ''}" data-cm="post">Post</button>
          <button class="${mode === 'story' ? 'active' : ''}" data-cm="story">Story</button>
          <button class="${mode === 'fliq' ? 'active' : ''}" data-cm="fliq">FLIQ</button>
        </div>

        <div class="create-stage ${mode === 'fliq' ? 'fliq-ratio' : ''}" id="crStage">
          <div id="crPreview" style="width:100%;height:100%;position:relative"></div>
          <div id="crLensLayer" style="position:absolute;inset:0;pointer-events:none"></div>
          <div class="create-cam-bar">
            <button class="btn btn-ghost btn-xs btn-pill" id="crPick" style="background:rgba(0,0,0,.6);color:#fff;border-color:rgba(255,255,255,.3)">${Ic('image', 14)} Gallery</button>
            <button class="shutter-btn" id="crShutter" title="Capture / Shuffle scene"></button>
            <button class="btn btn-ghost btn-xs btn-pill" id="crCam" style="background:rgba(0,0,0,.6);color:#fff;border-color:rgba(255,255,255,.3)">${Ic('camera', 14)} Camera</button>
            <button class="btn btn-ghost btn-xs btn-pill hidden" id="crFlip" style="background:rgba(0,0,0,.6);color:#fff;border-color:rgba(255,255,255,.3)">${Ic('flip', 14)}</button>
          </div>
        </div>

        <!-- Snapchat-style AR Lenses -->
        <div class="tiny bold muted" style="padding:10px 14px 2px;letter-spacing:.06em;text-transform:uppercase">Lenses</div>
        <div class="lens-strip scroll-x" id="crLenses">
          ${YuFilters.LENSES.map(l => `<button class="lens-chip ${l.id === lensId ? 'active' : ''}" data-lens="${esc(l.id)}"><span>${l.badge}</span><span>${esc(l.name)}</span></button>`).join('')}
        </div>

        <!-- Live Color & Monochrome Filters -->
        <div class="tiny bold muted" style="padding:10px 14px 2px;letter-spacing:.06em;text-transform:uppercase">Filters (${YuFilters.FILTERS.length})</div>
        <div class="filter-strip scroll-x" id="crFilters">
          ${YuFilters.FILTERS.map(f => `<button class="filter-chip ${f.id === filterId ? 'active' : ''}" data-flt="${esc(f.id)}">
            <span class="filter-swatch" style="filter:${f.css}"><canvas data-fsw="${esc(seed)}" width="64" height="64"></canvas></span>
            <span>${esc(f.name)}</span>
          </button>`).join('')}
        </div>

        <div class="create-fields">
          <div class="field">
            <label>Caption</label>
            <textarea class="input textarea" id="crCap" placeholder="Write a caption, @mention or #hashtag…"></textarea>
          </div>
          ${mode !== 'story' ? `
            <div class="field"><label>Location</label><input class="input" id="crLoc" placeholder="Add location (optional)"></div>
            <button class="btn btn-outline btn-block" id="crTagBtn">${Ic('userPlus', 17)} <span id="crTagLbl">Tag people</span></button>
          ` : ''}
          ${mode === 'fliq' ? `<div class="field"><label>All-India Song / Audio</label><div class="row" style="gap:6px"><input class="input" id="crAudio" placeholder="Tap Browse songs or enter custom…" style="flex:1"><button type="button" class="btn btn-outline btn-sm" id="crPickSong">${Ic('music', 15)} Songs</button></div></div>` : ''}
        </div>
      </div>
    </div>`);

    const stopCam = () => {
      if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
      camActive = false;
      const flip = $('#crFlip', ov); if (flip) flip.classList.add('hidden');
    };

    const drawPreview = () => {
      const box = $('#crPreview', ov);
      const lensLayer = $('#crLensLayer', ov);
      const flt = YuFilters.getFilter(filterId);
      const css = flt.css !== 'none' ? `filter:${flt.css}` : '';
      if (camActive && stream) {
        box.innerHTML = `<video id="crVideo" autoplay playsinline muted style="width:100%;height:100%;object-fit:cover;${css}"></video>`;
        const vid = $('#crVideo', box);
        vid.srcObject = stream;
      } else if (mediaSrc && mediaType === 'video') {
        box.innerHTML = `<video src="${esc(mediaSrc)}" autoplay playsinline loop muted style="width:100%;height:100%;object-fit:cover;${css}"></video>`;
      } else if (mediaSrc) {
        box.innerHTML = `<img src="${esc(mediaSrc)}" alt="preview" style="width:100%;height:100%;object-fit:cover;${css}">`;
      } else {
        const w = mode === 'fliq' ? 9 : 4, h = mode === 'fliq' ? 16 : 5;
        box.innerHTML = `<canvas id="crArtCanvas" data-art="${esc(seed)}" data-w="${w}" data-h="${h}" width="540" style="width:100%;height:100%;object-fit:cover;${css}"></canvas>`;
        hydrate(box);
      }
      lensLayer.innerHTML = YuFilters.lensOverlayHTML(lensId);
      $$('[data-fsw]', ov).forEach(c => {
        if (mediaSrc && mediaType === 'image') {
          const im = new Image();
          im.onload = () => { c.getContext('2d').drawImage(im, 0, 0, 64, 64); };
          im.src = mediaSrc;
        } else {
          YuArt.drawArt(c, seed, 1, 1);
        }
      });
    };

    openOverlay(ov, { onClose: stopCam });
    $('[data-close]', ov).onclick = () => closeOverlay(ov);
    drawPreview();

    $$('[data-cm]', ov).forEach(b => b.onclick = () => {
      mode = b.dataset.cm;
      $$('[data-cm]', ov).forEach(x => x.classList.toggle('active', x.dataset.cm === mode));
      $('#crTitle', ov).textContent = `New ${mode === 'fliq' ? 'FLIQ' : mode === 'story' ? 'Story' : 'Post'}`;
      $('#crStage', ov).classList.toggle('fliq-ratio', mode === 'fliq');
      drawPreview();
    });

    $$('[data-flt]', ov).forEach(b => b.onclick = () => {
      filterId = b.dataset.flt;
      $$('[data-flt]', ov).forEach(x => x.classList.toggle('active', x.dataset.flt === filterId));
      haptic(6);
      drawPreview();
    });

    $$('[data-lens]', ov).forEach(b => b.onclick = () => {
      lensId = b.dataset.lens;
      $$('[data-lens]', ov).forEach(x => x.classList.toggle('active', x.dataset.lens === lensId));
      haptic(8);
      $('#crLensLayer', ov).innerHTML = YuFilters.lensOverlayHTML(lensId);
    });

    $('#crPick', ov).onclick = async () => {
      const f = await Util.pickFile({ accept: mode === 'fliq' ? 'image/*,video/*' : 'image/*' });
      if (!f) return;
      stopCam();
      mediaType = f.type.startsWith('video/') ? 'video' : 'image';
      mediaSrc = await Util.fileToDataURL(f, mediaType === 'image' ? 900 : 0);
      drawPreview();
    };

    const startCam = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        toast('Camera not available — use Gallery or tap shutter for scenes');
        return;
      }
      try {
        stopCam();
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing }, audio: false });
        camActive = true;
        $('#crFlip', ov).classList.remove('hidden');
        drawPreview();
      } catch (_) {
        toast('Camera permission denied — tap shutter or Gallery');
      }
    };
    $('#crCam', ov).onclick = () => { if (camActive) { stopCam(); drawPreview(); } else startCam(); };
    $('#crFlip', ov).onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; startCam(); };

    $('#crShutter', ov).onclick = () => {
      haptic(14);
      if (camActive) {
        const vid = $('#crVideo', ov);
        if (vid && vid.videoWidth) {
          const w = mode === 'fliq' ? 540 : 640, h = mode === 'fliq' ? 960 : 800;
          const baked = YuFilters.renderToCanvas(vid, filterId, lensId, w, h);
          mediaSrc = baked.toDataURL('image/jpeg', 0.86);
          mediaType = 'image';
          stopCam();
          toast('Captured!');
          drawPreview();
          return;
        }
      }
      // Shuffle editorial scene artwork if camera isn't live
      mediaSrc = null;
      mediaType = 'art';
      seed = 'scene_' + Math.random().toString(36).slice(2, 8);
      drawPreview();
    };

    const tagBtn = $('#crTagBtn', ov);
    if (tagBtn) tagBtn.onclick = async () => {
      tagged = await openTagPicker(tagged);
      $('#crTagLbl', ov).textContent = tagged.length ? `Tagged ${tagged.length} ${tagged.length === 1 ? 'person' : 'people'}` : 'Tag people';
    };

    const songBtn = $('#crPickSong', ov);
    if (songBtn) songBtn.onclick = () => {
      YuMusic.openPicker((tr) => {
        const inp = $('#crAudio', ov);
        if (inp) inp.value = `${tr.title} · ${tr.artist}`;
        toast(`Selected: ${tr.title}`);
      });
    };

    $('#crShare', ov).onclick = async () => {
      const cap = ($('#crCap', ov) || {}).value || '';
      const loc = ($('#crLoc', ov) || {}).value || '';
      const audio = ($('#crAudio', ov) || {}).value || '';
      let finalSrc = mediaSrc;
      let finalFilter = filterId;
      let finalLens = lensId;

      // Bake filter + AR lens onto uploaded photo so it persists identically everywhere
      if (mediaSrc && mediaType === 'image' && (filterId !== 'none' || lensId !== 'none')) {
        try {
          const img = new Image();
          await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = mediaSrc; });
          const w = mode === 'fliq' ? 540 : 720, h = mode === 'fliq' ? 960 : 900;
          finalSrc = YuFilters.renderToCanvas(img, filterId, lensId, w, h).toDataURL('image/jpeg', 0.85);
          finalFilter = 'none';
          finalLens = 'none';
        } catch (_) {}
      }

      if (mode === 'story') {
        Store.addStory({ mediaType, mediaSrc: finalSrc, seed, filter: finalFilter, lens: finalLens, caption: cap });
        toast('Story posted');
      } else {
        Store.createPost({
          kind: mode, mediaType, mediaSrc: finalSrc, seed,
          w: mode === 'fliq' ? 9 : 4, h: mode === 'fliq' ? 16 : 5,
          filter: finalFilter, lens: finalLens, caption: cap, location: loc, audio, tagged
        });
        toast(mode === 'fliq' ? 'FLIQ published' : 'Post shared');
      }
      stopCam();
      closeOverlay(ov);
      if (window.App) App.refreshAll();
      if (mode === 'fliq' && window.App) App.goTo(1);
      else if (window.App) App.goTo(0);
    };
  }

  window.CreateView = { open };
})();
