/* yuuuuv — FLIQ (Full-screen vertical reels experience) */
(function () {
  'use strict';
  const { $, $$, esc, fmtNum, haptic, verifiedHTML, avatarHTML, artHTML, hydrate, toast, openComments, openShareSheet } = U;

  let muted = true;

  function render() {
    const page = $('#page-reels');
    if (!page) return;
    page.classList.add('reels-page');
    const me = Store.currentUser();
    if (!me) return;

    // Prioritize FLIQ posts, followed by all posts so feed is always rich
    const fliqs = Store.data().posts.filter(p => p.kind === 'fliq');
    const rest = Store.data().posts.filter(p => p.kind !== 'fliq');
    const list = fliqs.concat(rest);

    page.innerHTML = `
      <div class="reels-header">
        <h2>FLIQ</h2>
        <div class="row" style="gap:4px">
          <button class="icon-btn" id="fliqMute" style="color:#fff" aria-label="Toggle sound">${Ic(muted ? 'mute' : 'sound', 22)}</button>
          <button class="icon-btn" id="fliqCreate" style="color:#fff" aria-label="Create FLIQ">${Ic('camera', 22)}</button>
        </div>
      </div>
      <div class="reels-feed" id="reelsFeed">
        ${list.map(p => reelHTML(p, me)).join('')}
      </div>`;

    hydrate(page);

    $('#fliqMute', page).onclick = () => {
      muted = !muted;
      $('#fliqMute', page).innerHTML = Ic(muted ? 'mute' : 'sound', 22);
      toast(muted ? 'Sound off' : 'Sound on');
    };
    $('#fliqCreate', page).onclick = () => CreateView.open('fliq');

    $$('[data-rl-user]', page).forEach(b => b.onclick = () => ProfileView.open(b.dataset.rlUser));
    $$('[data-rl-follow]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleFollow(b.dataset.rlFollow);
      b.textContent = on ? 'Following' : 'Follow';
      haptic(10);
    });
    $$('[data-rl-like]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleLike(b.dataset.rlLike);
      const p = Store.getPost(b.dataset.rlLike);
      b.innerHTML = `${Ic(on ? 'heartFill' : 'heart', 29)}<span>${fmtNum(p.likes.length)}</span>`;
      haptic(10);
    });
    $$('[data-rl-comment]', page).forEach(b => b.onclick = () => openComments(b.dataset.rlComment, render));
    $$('[data-rl-repost]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleRepost(b.dataset.rlRepost);
      const p = Store.getPost(b.dataset.rlRepost);
      b.innerHTML = `${Ic('repost', 26, on ? 2.6 : 1.9)}<span>${fmtNum((p.reposts || []).length)}</span>`;
      toast(on ? 'Reposted' : 'Repost removed');
    });
    $$('[data-rl-share]', page).forEach(b => b.onclick = () => openShareSheet(b.dataset.rlShare));
    $$('[data-rl-save]', page).forEach(b => b.onclick = () => {
      const on = Store.toggleSave(b.dataset.rlSave);
      b.innerHTML = Ic(on ? 'bookmarkFill' : 'bookmark', 25);
      toast(on ? 'Saved' : 'Unsaved');
    });

    // Double-tap heart burst on FLIQ media
    $$('.reel-item', page).forEach(item => {
      let last = 0;
      item.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const now = Date.now();
        if (now - last < 280) {
          const pid = item.dataset.reelId;
          const p = Store.getPost(pid);
          if (p && !p.likes.includes(me.id)) Store.toggleLike(pid);
          const burst = $('[data-burst]', item);
          if (burst) { burst.classList.remove('pop'); void burst.offsetWidth; burst.classList.add('pop'); }
          const lb = $(`[data-rl-like="${pid}"]`, item);
          if (lb && p) lb.innerHTML = `${Ic('heartFill', 29)}<span>${fmtNum(p.likes.length)}</span>`;
          haptic(14);
        }
        last = now;
      });
    });
  }

  function reelHTML(p, me) {
    const u = Store.getUser(p.userId);
    if (!u) return '';
    const liked = p.likes.includes(me.id);
    const reposted = (p.reposts || []).includes(me.id);
    const saved = (me.saved || []).includes(p.id);
    const following = me.following.includes(u.id);
    return `<article class="reel-item" data-reel-id="${esc(p.id)}">
      <div class="reel-media">${artHTML(p, { w: 9, h: 16, px: 540 })}</div>
      <div class="reel-shade"></div>
      <span class="heart-burst" data-burst>${Ic('heartFill', 92)}</span>
      <div class="reel-side">
        <button class="reel-act" data-rl-like="${esc(p.id)}">${Ic(liked ? 'heartFill' : 'heart', 29)}<span>${fmtNum(p.likes.length)}</span></button>
        <button class="reel-act" data-rl-comment="${esc(p.id)}">${Ic('comment', 27)}<span>${fmtNum(p.comments.length)}</span></button>
        <button class="reel-act" data-rl-repost="${esc(p.id)}">${Ic('repost', 26, reposted ? 2.6 : 1.9)}<span>${fmtNum((p.reposts || []).length)}</span></button>
        <button class="reel-act" data-rl-share="${esc(p.id)}">${Ic('send', 26)}<span>Share</span></button>
        <button class="reel-act" data-rl-save="${esc(p.id)}">${Ic(saved ? 'bookmarkFill' : 'bookmark', 25)}</button>
        <div class="reel-disc">${Ic('music', 15)}</div>
      </div>
      <div class="reel-info">
        <div class="reel-user">
          <button class="row" style="gap:8px;color:#fff" data-rl-user="${esc(u.id)}">
            ${avatarHTML(u, { size: 'sm' })}
            <b>${esc(u.username)} ${verifiedHTML(u, 13)}</b>
          </button>
          ${u.id !== me.id ? `<button class="reel-follow" data-rl-follow="${esc(u.id)}">${following ? 'Following' : 'Follow'}</button>` : ''}
        </div>
        <div class="reel-caption">${esc(p.caption || '')}</div>
        <div class="reel-audio">${Ic('music', 13)} ${esc(p.audio || `Original Audio · ${u.username}`)}</div>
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
