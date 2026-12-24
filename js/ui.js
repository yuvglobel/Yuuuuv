/* yuuuuv — shared UI components: overlays, sheets, modals, QR cards, comments, share */
(function () {
  'use strict';
  const { $, $$, esc, el, fmtNum, ago, haptic, copyText, linkify, downloadDataURL } = Util;

  const overlayStack = [];

  function verifiedHTML(user, size) {
    if (!user || !user.verified) return '';
    const cls = user.verified === 'gold' ? 'gold' : user.verified === 'partner' ? 'partner' : 'blue';
    const title = cls === 'gold' ? 'Gold verified' : cls === 'partner' ? 'yuvindia partner' : 'Verified';
    return `<span class="vbadge ${cls}" title="${title}">${Ic('verified', size || 14)}</span>`;
  }

  function avatarHTML(user, opts) {
    opts = opts || {};
    const sz = opts.size ? `sz-${opts.size}` : '';
    const ring = opts.ring ? `ring ${opts.seen ? 'seen' : ''}` : '';
    const seed = user ? (user.avatarSeed || user.username) : 'y';
    const label = user ? (user.name || user.username) : 'Y';
    const inner = user && user.photo
      ? `<img src="${esc(user.photo)}" alt="${esc(label)}">`
      : `<canvas data-avatar="${esc(seed)}" data-label="${esc(label)}" width="128" height="128"></canvas>`;
    const dot = opts.online && user && user.online ? `<span class="online-dot"></span>` : '';
    const plus = opts.plus ? `<span class="story-plus">${Ic('plus', 12, 2.8)}</span>` : '';
    return `<span class="av ${sz} ${ring}">${opts.ring ? `<span class="av-in">${inner}</span>` : inner}${dot}${plus}</span>`;
  }

  function artHTML(item, opts) {
    opts = opts || {};
    const f = item.filter ? YuFilters.getFilter(item.filter) : null;
    const filterCss = f && f.css !== 'none' ? `style="filter:${f.css}"` : '';
    const lens = opts.hideLens ? '' : YuFilters.lensOverlayHTML(item.lens);
    if (item.mediaSrc && item.mediaType === 'video') {
      return `<video src="${esc(item.mediaSrc)}" playsinline loop muted autoplay ${filterCss}></video>${lens}`;
    }
    if (item.mediaSrc) {
      return `<img src="${esc(item.mediaSrc)}" alt="${esc(item.caption || '')}" ${filterCss}>${lens}`;
    }
    const w = opts.w || item.w || 4;
    const h = opts.h || item.h || 5;
    const posterAttrs = item.artTitle
      ? ` data-art-kind="${esc(item.artKind || 'india')}" data-art-title="${esc(item.artTitle)}" data-art-sub="${esc(item.artSub || '')}" data-art-tag="${esc(item.artTag || '')}"`
      : '';
    return `<canvas data-art="${esc(item.seed || item.id)}" data-w="${w}" data-h="${h}" width="${opts.px || 480}"${posterAttrs} ${filterCss}></canvas>${lens}`;
  }

  function hydrate(root) {
    const scope = root || document;
    $$('canvas[data-avatar]', scope).forEach(c => {
      if (c.dataset.done) return;
      YuArt.drawAvatar(c, c.dataset.avatar, c.dataset.label);
      c.dataset.done = '1';
    });
    $$('canvas[data-art]', scope).forEach(c => {
      if (c.dataset.done) return;
      if (c.dataset.artTitle && YuArt.drawPoster) {
        YuArt.drawPoster(c, c.dataset.art, Number(c.dataset.w) || 4, Number(c.dataset.h) || 5, {
          kind: c.dataset.artKind || 'india',
          title: c.dataset.artTitle,
          sub: c.dataset.artSub || '',
          tag: c.dataset.artTag || ''
        });
      } else {
        YuArt.drawArt(c, c.dataset.art, Number(c.dataset.w) || 4, Number(c.dataset.h) || 5);
      }
      c.dataset.done = '1';
    });
    // Wire inline @mentions and #hashtags
    $$('[data-mention]', scope).forEach(b => {
      if (b.dataset.wired) return;
      b.dataset.wired = '1';
      b.onclick = (e) => {
        e.stopPropagation();
        const u = Store.getByUsername(b.dataset.mention);
        if (u && window.ProfileView) ProfileView.open(u.id);
        else toast(`@${b.dataset.mention} not found`);
      };
    });
    $$('[data-hashtag]', scope).forEach(b => {
      if (b.dataset.wired) return;
      b.dataset.wired = '1';
      b.onclick = (e) => {
        e.stopPropagation();
        closeAllOverlays();
        if (window.SparksView) SparksView.close();
        if (window.App) App.goTo(3);
        if (window.ExploreView) ExploreView.setQuery('#' + b.dataset.hashtag);
      };
    });
  }

  /* ---------- Toast ---------- */
  function toast(msg, ms) {
    const root = $('#toastRoot');
    if (!root) return;
    const node = el(`<div class="toast">${esc(msg)}</div>`);
    root.appendChild(node);
    setTimeout(() => {
      node.style.opacity = '0';
      node.style.transition = 'opacity 0.2s';
      setTimeout(() => node.remove(), 220);
    }, ms || 2000);
  }

  /* ---------- Overlay Stack ---------- */
  function openOverlay(node, opts) {
    opts = opts || {};
    const root = $('#overlayRoot');
    root.appendChild(node);
    const entry = { node, onClose: opts.onClose };
    overlayStack.push(entry);
    requestAnimationFrame(() => node.classList.add('open'));
    return node;
  }

  function closeOverlay(node) {
    const idx = node ? overlayStack.findIndex(e => e.node === node) : overlayStack.length - 1;
    if (idx < 0) return;
    const entry = overlayStack[idx];
    overlayStack.splice(idx, 1);
    entry.node.classList.remove('open');
    setTimeout(() => {
      entry.node.remove();
      if (entry.onClose) entry.onClose();
    }, 290);
  }

  function closeAllOverlays() {
    while (overlayStack.length) {
      const e = overlayStack.pop();
      e.node.remove();
      if (e.onClose) e.onClose();
    }
  }

  /* ---------- Bottom Sheet ---------- */
  function sheet(opts) {
    const root = $('#sheetRoot');
    const bd = el(`<div class="sheet-backdrop">
      <div class="sheet" role="dialog">
        <div class="sheet-handle"></div>
        ${opts.title ? `<div class="sheet-head"><h3>${esc(opts.title)}</h3><button class="icon-btn" data-sheet-close>${Ic('close', 20)}</button></div>` : ''}
        <div class="sheet-body"></div>
      </div>
    </div>`);
    const body = $('.sheet-body', bd);
    if (typeof opts.content === 'string') body.innerHTML = opts.content;
    else if (opts.content) body.appendChild(opts.content);
    root.appendChild(bd);
    hydrate(bd);
    requestAnimationFrame(() => bd.classList.add('open'));
    const close = () => {
      bd.classList.remove('open');
      setTimeout(() => { bd.remove(); if (opts.onClose) opts.onClose(); }, 250);
    };
    bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
    const cb = $('[data-sheet-close]', bd);
    if (cb) cb.onclick = close;
    return { bd, body, close };
  }

  /* ---------- Modal ---------- */
  function modal(opts) {
    return new Promise((resolve) => {
      const root = $('#modalRoot');
      const bd = el(`<div class="modal-backdrop">
        <div class="modal" role="alertdialog">
          ${opts.title ? `<h3>${esc(opts.title)}</h3>` : ''}
          ${opts.text ? `<p>${esc(opts.text)}</p>` : ''}
          ${opts.input ? `<input class="input" id="modalInput" placeholder="${esc(opts.placeholder || '')}" value="${esc(opts.value || '')}">` : ''}
          <div class="modal-actions">
            <button class="btn btn-primary btn-block" data-ok>${esc(opts.confirmText || 'OK')}</button>
            ${opts.cancelText !== false ? `<button class="btn btn-outline btn-block" data-cancel>${esc(opts.cancelText || 'Cancel')}</button>` : ''}
          </div>
        </div>
      </div>`);
      root.appendChild(bd);
      const inp = $('#modalInput', bd);
      if (inp) setTimeout(() => inp.focus(), 60);
      const done = (val) => { bd.remove(); resolve(val); };
      $('[data-ok]', bd).onclick = () => done(opts.input ? (inp ? inp.value : '') : true);
      const cancel = $('[data-cancel]', bd);
      if (cancel) cancel.onclick = () => done(opts.input ? null : false);
      bd.onclick = (e) => { if (e.target === bd) done(opts.input ? null : false); };
    });
  }

  function emptyState(icon, title, sub) {
    return `<div class="empty">
      <div class="empty-ic">${Ic(icon || 'info', 26)}</div>
      <b>${esc(title)}</b>
      <span>${esc(sub || '')}</span>
    </div>`;
  }

  /* ---------- Comments Sheet ---------- */
  function openComments(postId, onUpdate) {
    const p = Store.getPost(postId);
    if (!p) return;
    const s = sheet({
      title: 'Comments',
      content: `<div id="cmList"></div>
        <div class="comment-bar">
          ${avatarHTML(Store.currentUser(), { size: 'sm' })}
          <input class="input" id="cmInput" placeholder="Add a comment…" style="height:40px;border-radius:999px">
          <button class="btn btn-primary btn-sm" id="cmSend">Post</button>
        </div>`
    });
    const render = () => {
      const list = $('#cmList', s.body);
      const fresh = Store.getPost(postId);
      if (!fresh.comments.length) {
        list.innerHTML = `<div class="center muted tiny" style="padding:26px 0">No comments yet. Start the conversation.</div>`;
      } else {
        list.innerHTML = fresh.comments.map(c => {
          const u = Store.getUser(c.userId);
          return `<div class="comment-row">
            ${avatarHTML(u, { size: 'sm' })}
            <div class="cm-body">
              <div><b>${esc(u ? u.username : 'user')}</b>${verifiedHTML(u, 12)} ${linkify(c.text)}</div>
              <div class="cm-meta"><span>${ago(c.ts)}</span></div>
            </div>
          </div>`;
        }).join('');
      }
      hydrate(list);
    };
    render();
    const send = () => {
      const inp = $('#cmInput', s.body);
      const val = inp.value.trim();
      if (!val) return;
      Store.addComment(postId, val);
      inp.value = '';
      render();
      haptic(10);
      if (onUpdate) onUpdate();
    };
    $('#cmSend', s.body).onclick = send;
    $('#cmInput', s.body).addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  }

  /* ---------- Share Post Sheet ---------- */
  function openShareSheet(postId) {
    const p = Store.getPost(postId);
    if (!p) return;
    const author = Store.getUser(p.userId);
    const me = Store.currentUser();
    const peers = Store.data().users.filter(u => u.id !== me.id).slice(0, 8);
    const s = sheet({
      title: 'Share',
      content: `
        <div class="tiny muted bold" style="padding:4px 4px 8px">Send via chat</div>
        <div class="scroll-x" style="display:flex;gap:12px;padding:0 4px 14px;border-bottom:1px solid var(--border-soft)">
          ${peers.map(u => `<button class="story-item" data-send-dm="${esc(u.id)}">${avatarHTML(u, { size: 'lg' })}<span class="sname">${esc(u.username)}</span></button>`).join('')}
        </div>
        <button class="sheet-item" data-copy-link>${Ic('link', 20)} Copy link</button>
        <button class="sheet-item" data-repost-now>${Ic('repost', 20)} ${(p.reposts || []).includes(me.id) ? 'Remove repost' : 'Repost to your profile'}</button>
        <button class="sheet-item" data-share-sparks>${Ic('sparks', 20)} Share to Sparks</button>
        ${navigator.share ? `<button class="sheet-item" data-native-share>${Ic('share', 20)} More share options</button>` : ''}
      `
    });
    $$('[data-send-dm]', s.body).forEach(b => b.onclick = () => {
      const th = Store.getOrCreateThread(b.dataset.sendDm);
      Store.sendMessage(th.id, { text: `Shared a ${p.kind === 'fliq' ? 'FLIQ' : 'post'} by @${author ? author.username : 'user'}: "${(p.caption || '').slice(0, 60)}"` });
      toast('Sent in chat');
      s.close();
    });
    $('[data-copy-link]', s.body).onclick = async () => {
      await copyText(`${location.origin}${location.pathname}#post/${p.id}`);
      toast('Link copied');
      s.close();
    };
    $('[data-repost-now]', s.body).onclick = () => {
      const on = Store.toggleRepost(p.id);
      toast(on ? 'Reposted' : 'Repost removed');
      if (window.HomeView) HomeView.render();
      s.close();
    };
    $('[data-share-sparks]', s.body).onclick = () => {
      if (window.SparksStore && SparksStore.currentUser()) {
        SparksStore.createSpark({ text: `Check out this ${p.kind === 'fliq' ? 'FLIQ' : 'post'} by @${author ? author.username : 'user'}: ${p.caption}`, seed: p.seed, mediaSrc: p.mediaSrc, source: 'native' });
        toast('Shared to Sparks');
      } else {
        toast('Sign in to Sparks to share');
        if (window.SparksView) SparksView.open();
      }
      s.close();
    };
    const ns = $('[data-native-share]', s.body);
    if (ns) ns.onclick = () => {
      navigator.share({ title: 'yuuuuv', text: p.caption, url: `${location.href.split('#')[0]}#post/${p.id}` }).catch(() => {});
      s.close();
    };
  }

  /* ---------- Profile QR Share Card ---------- */
  function openQRProfile(user) {
    if (!user) return;
    const url = `${location.href.split('#')[0]}#user/${user.username}`;
    let darkCard = false;
    const s = sheet({
      title: 'Share profile',
      content: `
        <div id="qrWrap"></div>
        <div class="row" style="gap:8px;padding:8px 4px 4px">
          <button class="btn btn-outline btn-sm" style="flex:1" id="qrToggle">${Ic('palette', 16)} Flip style</button>
          <button class="btn btn-outline btn-sm" style="flex:1" id="qrCopy">${Ic('copy', 16)} Copy link</button>
          <button class="btn btn-primary btn-sm" style="flex:1" id="qrSave">${Ic('download', 16)} Save QR</button>
        </div>`
    });
    const drawCard = () => {
      const wrap = $('#qrWrap', s.body);
      wrap.innerHTML = `<div class="qr-card ${darkCard ? 'dark-card' : ''}">
        <canvas id="qrCanvas" width="210" height="210"></canvas>
        <div class="qr-handle">@${esc(user.username)} ${verifiedHTML(user, 15)}</div>
        <div class="tiny" style="opacity:.7">${esc(user.name)}</div>
        <div class="qr-sub">yuuuuv · from yuvindia</div>
      </div>`;
      YuQR.toCanvas($('#qrCanvas', wrap), url, {
        size: 420,
        dark: darkCard ? '#ffffff' : '#000000',
        light: darkCard ? '#0d0d0d' : '#ffffff',
        rounded: true
      });
    };
    drawCard();
    $('#qrToggle', s.body).onclick = () => { darkCard = !darkCard; drawCard(); };
    $('#qrCopy', s.body).onclick = async () => { await copyText(url); toast('Profile link copied'); };
    $('#qrSave', s.body).onclick = () => {
      const dataUrl = $('#qrCanvas', s.body).toDataURL('image/png');
      downloadDataURL(dataUrl, `yuuuuv-${user.username}-qr.png`);
      toast('QR saved');
    };
  }

  /* ---------- Quick Multi-Account Switcher Sheet ---------- */
  function openAccountSwitcherSheet() {
    const accounts = Store.deviceAccounts();
    const cur = Store.currentId();
    const s = sheet({
      title: 'Switch account',
      content: `
        ${accounts.map(u => `<button class="people-row" style="width:100%;text-align:left" data-sw="${esc(u.id)}">
          ${avatarHTML(u, { size: 'md' })}
          <div class="who">
            <div class="u">${esc(u.username)} ${verifiedHTML(u, 13)}</div>
            <div class="s">${esc(u.name)}${u.role === 'handler' ? ' · Handler' : ''}</div>
          </div>
          ${u.id === cur ? `<span class="chip inv">Active</span>` : ''}
        </button>`).join('')}
        <button class="sheet-item" data-add-acct style="margin-top:6px">${Ic('plus', 20)} Add or create yuuuuv account</button>
      `
    });
    $$('[data-sw]', s.body).forEach(b => b.onclick = () => {
      Store.switchAccount(b.dataset.sw);
      s.close();
      closeAllOverlays();
      toast('Switched account');
      if (window.App) App.refreshAll();
    });
    $('[data-add-acct]', s.body).onclick = () => {
      s.close();
      if (window.AuthView) AuthView.openSwitcher();
    };
  }

  /* ---------- Tag People Picker ---------- */
  function openTagPicker(selected) {
    return new Promise((resolve) => {
      const set = new Set(selected || []);
      const me = Store.currentUser();
      const users = Store.data().users.filter(u => u.id !== me.id);
      const s = sheet({
        title: 'Tag people',
        content: `<div class="searchbar" style="margin-bottom:8px">${Ic('search', 16)}<input id="tagQ" placeholder="Search accounts…"></div>
          <div id="tagList" style="max-height:45vh;overflow-y:auto"></div>
          <button class="btn btn-primary btn-block" style="margin-top:10px" id="tagDone">Done (${set.size})</button>`,
        onClose: () => {}
      });
      const draw = (q) => {
        const list = $('#tagList', s.body);
        const filtered = users.filter(u => !q || u.username.includes(q.toLowerCase()) || u.name.toLowerCase().includes(q.toLowerCase()));
        list.innerHTML = filtered.map(u => `<button class="people-row" style="width:100%;text-align:left" data-t="${esc(u.id)}">
          ${avatarHTML(u, { size: 'sm' })}
          <div class="who"><div class="u">${esc(u.username)} ${verifiedHTML(u, 12)}</div><div class="s">${esc(u.name)}</div></div>
          ${set.has(u.id) ? Ic('check', 20, 2.4) : ''}
        </button>`).join('');
        hydrate(list);
        $$('[data-t]', list).forEach(b => b.onclick = () => {
          const id = b.dataset.t;
          if (set.has(id)) set.delete(id); else set.add(id);
          $('#tagDone', s.body).textContent = `Done (${set.size})`;
          draw($('#tagQ', s.body).value);
        });
      };
      draw('');
      $('#tagQ', s.body).addEventListener('input', (e) => draw(e.target.value));
      $('#tagDone', s.body).onclick = () => { const res = Array.from(set); s.close(); resolve(res); };
    });
  }

  /* ---------- Story Viewer ---------- */
  function openStoryViewer(userId) {
    const all = Store.activeStories();
    const list = all.filter(s => s.userId === userId);
    if (!list.length) return;
    let idx = 0, timer = null;
    const u = Store.getUser(userId);
    const root = $('#viewerRoot');
    const node = el(`<div class="story-viewer">
      <div class="sv-bars">${list.map(() => `<div class="sv-bar"><i></i></div>`).join('')}</div>
      <div class="sv-head">
        <div class="row">${avatarHTML(u, { size: 'sm' })}<b>${esc(u.username)}</b>${verifiedHTML(u, 13)}<span class="tiny" style="opacity:.7" id="svTime"></span></div>
        <button class="icon-btn" style="color:#fff" data-sv-close>${Ic('close', 24)}</button>
      </div>
      <div class="sv-stage">
        <div id="svMedia" style="position:absolute;inset:0"></div>
        <div class="sv-caption" id="svCap"></div>
        <div class="sv-tap-l"></div>
        <div class="sv-tap-r"></div>
      </div>
      <div class="sv-reply">
        <input id="svInput" placeholder="Reply to ${esc(u.username)}…">
        <button class="icon-btn" style="color:#fff" id="svSend">${Ic('send', 20)}</button>
      </div>
    </div>`);
    root.appendChild(node);

    const stop = () => { if (timer) { clearTimeout(timer); timer = null; } };
    const close = () => { stop(); node.remove(); if (window.HomeView) HomeView.render(); };
    const show = () => {
      stop();
      const st = list[idx];
      Store.markStorySeen(st.id);
      const bars = $$('.sv-bar i', node);
      bars.forEach((b, i) => {
        b.style.transition = 'none';
        b.style.width = i < idx ? '100%' : '0%';
      });
      $('#svMedia', node).innerHTML = artHTML(st, { w: 9, h: 16, px: 540 });
      $('#svCap', node).textContent = st.caption || '';
      $('#svTime', node).textContent = ago(st.ts);
      hydrate(node);
      requestAnimationFrame(() => {
        const cur = bars[idx];
        if (cur) { cur.style.transition = 'width 5s linear'; cur.style.width = '100%'; }
      });
      timer = setTimeout(() => {
        if (idx < list.length - 1) { idx++; show(); }
        else close();
      }, 5000);
    };
    $('[data-sv-close]', node).onclick = close;
    $('.sv-tap-l', node).onclick = () => { if (idx > 0) { idx--; show(); } };
    $('.sv-tap-r', node).onclick = () => { if (idx < list.length - 1) { idx++; show(); } else close(); };
    $('#svSend', node).onclick = () => {
      const inp = $('#svInput', node);
      const txt = inp.value.trim();
      if (!txt || u.id === Store.currentId()) return;
      const th = Store.getOrCreateThread(u.id);
      Store.sendMessage(th.id, { text: `Replied to story: ${txt}` });
      i
