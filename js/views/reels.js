/* yuuuuv — FLIQ (Full-screen animated vertical reels with real All-India audio playback) */
(function () {
  'use strict';
  const { $, $$, esc, fmtNum, haptic, verifiedHTML, avatarHTML, artHTML, hydrate, toast, openComments, openShareSheet } = U;

  let soundOn = false;
  let paused = false;

  function render() {
    const page = $('#page-reels');
    if (!page) return;
    page.classList.add('reels-page');
    const me = Store.currentUser();
    if (!me) return;

    const fliqs = Store.data().posts.filter(p => p.kind === 'fliq');
    const rest = Store.data().posts.filter(p => p.kind !== 'fliq');
    const list = fliqs.concat(rest);

    page.innerHTML = `
      <div class="reels-header">
        <h2>FLIQ</h2>
        <div class="row" style="gap:4px">
          <button class="btn btn-xs btn-pill" id="fliqSongsBtn" style="background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.3)">${Ic('music', 12)} Songs</button>
          <button class="btn btn-xs btn-pill" id="fliqDemoPage" style="background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.3)">${Ic('globe', 12)} India Hub</button>
          <button class="icon-btn" id="fliqMute" style="color:#fff" aria-label="Toggle sound">${Ic(soundOn ? 'sound' : 'mute', 22)}</button>
          <button class="icon-btn" id="fliqCreate" style="color:#fff" aria-label="Create FLIQ">${Ic('camera', 22)}</button>
        </div>
      </div>
      <div class="reels-feed ${paused ? 'reels-paused' : ''}" id="reelsFeed">
        ${list.map((p, idx) => reelHTML(p, me, idx)).join('')}
      </div>`;

    hydrate(page);

    $('#fliqSongsBtn', page).onclick = () => YuMusic.openPicker();
    $('#fliqDemoPage', page).onclick = () => DemoView.open('ig');
    $('#fliqMute', page).onclick = () => {
      soundOn = !soundOn;
      $('#fliqMute', page).innerHTML = Ic(soundOn ? 'sound' : 'mute', 22);
      if (soundOn) {
        const first = list[0];
        const tr = YuMusic.findByLabel(first ? first.audio : '');
        YuMusic.play(tr.id);
        toast(`Playing: ${tr.title}`);
      } else {
        YuMusic.stop();
        toast('Sound off');
      }
    };
    $('#fliqCreate', page).onclick = () => CreateView.open('fliq');

    $$('[data-rl-song]', page).forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const label = b.dataset.rlSong;
      const tr = YuMusic.findByLabel(label);
      soundOn = true;
      $('#fliqMute', page).innerHTML = Ic('sound', 22);
      YuMusic.play(tr.id);
      toast(`♪ ${tr.title} · ${tr.artist}`);
    });
    $$('[data-rl-user]', page).forEach(b => b.onclick = () => ProfileView.open(b.dataset.rlUser));
    $$('[data-rl-follow]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleFollow(b.dataset.rlFollow);
      b.textContent = on ? 'Following' : 'Follow';
      haptic(10);
    });
    $$('[data-rl-like]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleLike(b.dataset.rlLike);
      const p = Store.getPost(b.dataset.rlLike);
      b.innerHTML = `${Ic(on ? 'heartFill' : 'heart', 29)}<span>${fmtNum(Store.postLikeCount(p))}</span>`;
      haptic(10);
    });
    $$('[data-rl-comment]', page).forEach(b => b.onclick = () => openComments(b.dataset.rlComment, render));
    $$('[data-rl-repost]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleRepost(b.dataset.rlRepost);
      const p = Store.getPost(b.dataset.rlRepost);
      b.innerHTML = `${Ic('repost', 26, on ? 2.6 : 1.9)}<span>${fmtNum(Store.postRepostCount(p))}</span>`;
      toast(on ? 'Reposted' : 'Repost removed');
    });
    $$('[data-rl-share]', page).forEach(b => b.onclick = () => openShareSheet(b.dataset.rlShare));
    $$('[data-rl-save]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleSave(b.dataset.rlSave);
      b.innerHTML = Ic(on ? 'bookmarkFill' : 'bookmark', 25);
      toast(on ? 'Saved' : 'Unsaved');
    });

    // Single-tap play/pause toggle; double-tap heart burst
    $$('.reel-item', page).forEach(item => {
      let last = 0, singleTimer = null;
      item.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const now = Date.now();
        if (now - last < 260) {
          if (singleTimer) { clearTimeout(singleTimer); singleTimer = null; }
          const pid = item.dataset.reelId;
          const p = Store.getPost(pid);
          if (p && !p.likes.includes(me.id)) Store.toggleLike(pid);
          const burst = $('[data-burst]', item);
          if (burst) { burst.classList.remove('pop'); void burst.offsetWidth; burst.classList.add('pop'); }
          const lb = $(`[data-rl-like="${pid}"]`, item);
          if (lb && p) lb.innerHTML = `${Ic('heartFill', 29)}<span>${fmtNum(Store.postLikeCount(p))}</span>`;
          haptic(14);
        } else {
          singleTimer = setTimeout(() => {
            paused = !paused;
            const feed = $('#reelsFeed', page);
            if (feed) feed.classList.toggle('reels-paused', paused);
            const ind = $('[data-play-ind]', item);
            if (ind) {
              ind.classList.remove('show');
              void ind.offsetWidth;
              ind.innerHTML = Ic(paused ? 'pause' : 'play', 44);
              ind.classList.add('show');
            }
            if (paused && soundOn) YuMusic.stop();
            else if (!paused && soundOn) {
              const p = Store.getPost(item.dataset.reelId);
              const tr = YuMusic.findByLabel(p ? p.audio : '');
              YuMusic.play(tr.id);
            }
          }, 270);
        }
        last = now;
      });
    });

    // Auto-switch audio track when scrolling between FLIQs while sound is ON
    const feed = $('#reelsFeed', page);
    if (feed && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(en => {
          if (en.isIntersecting && soundOn && !paused) {
            const p = Store.getPost(en.target.dataset.reelId);
            if (p) {
              const tr = YuMusic.findByLabel(p.audio);
              if (!YuMusic.current() || YuMusic.current().id !== tr.id) YuMusic.play(tr.id);
            }
          }
        });
      }, { root: feed, threshold: 0.72 });
      $$('.reel-item', feed).forEach(el => io.observe(el));
    }
  }

  function reelHTML(p, me, idx) {
    const u = Store.getUser(p.userId);
    if (!u) return '';
    const liked = p.likes.includes(me.id);
    const reposted = (p.reposts || []).includes(me.id);
    const saved = (me.saved || []).includes(p.id);
    const following = me.following.includes(u.id);
    const motionCls = idx % 2 === 0 ? 'reel-kb-a' : 'reel-kb-b';
    const audioLabel = p.audio || `Original Audio · ${u.username}`;

    return `<article class="reel-item" data-reel-id="${esc(p.id)}">
      <div class="reel-media ${p.mediaType === 'video' ? '' : motionCls}">${artHTML(p, { w: 9, h: 16, px: 540 })}</div>
      <div class="reel-shade"></div>
      <span class="heart-burst" data-burst>${Ic('heartFill', 92)}</span>
      <span class="reel-play-ind" data-play-ind>${Ic('pause', 44)}</span>
      <div class="reel-progress"><i></i></div>
      <div class="reel-side">
        <button class="reel-act" data-rl-like="${esc(p.id)}">${Ic(liked ? 'heartFill' : 'heart', 29)}<span>${fmtNum(Store.postLikeCount(p))}</span></button>
        <button class="reel-act" data-rl-comment="${esc(p.id)}">${Ic('comment', 27)}<span>${fmtNum(Store.postCommentCount(p))}</span></button>
        <button class="reel-act" data-rl-repost="${esc(p.id)}">${Ic('repost', 26, reposted ? 2.6 : 1.9)}<span>${fmtNum(Store.postRepostCount(p))}</span></button>
        <button class="reel-act" data-rl-share="${esc(p.id)}">${Ic('send', 26)}<span>Share</span></button>
        <button class="reel-act" data-rl-save="${esc(p.id)}">${Ic(saved ? 'bookmarkFill' : 'bookmark', 25)}</button>
        <button class="reel-disc" data-rl-song="${esc(audioLabel)}" title="Play song">${Ic('music', 15)}</button>
      </div>
      <div class="reel-info">
        <div class="reel-user">
          <button class="row" style="gap:8px;color:#fff" data-rl-user="${esc(u.id)}">
            ${avatarHTML(u, { size: 'sm' })}
            <b>${esc(u.username)} ${verifiedHTML(u, 13)} ${p.category ? `<span class="demo-reel-tag">${esc(p.category)}</span>` : ''}</b>
          </button>
          ${u.id !== me.id ? `<button class="reel-follow" data-rl-follow="${esc(u.id)}">${following ? 'Following' : 'Follow'}</button>` : ''}
        </div>
        <div class="reel-caption">${esc(p.caption || '')}</div>
        <button class="reel-audio" data-rl-song="${esc(audioLabel)}" style="text-align:left">${Ic('music', 13)} ${esc(audioLabel)} · Tap to play</button>
      </div>
    </article>`;
  }

  function focusPost(postId) {
    render();
    const target = $(`[data-reel-id="${postId}"]`);
    if (target) target.scrollIntoView({ behavior: 'instant' });
  }

  window.ReelsView = { render, focusPost };
})();
