/* yuuuuv — Notifications / Activity */
(function () {
  'use strict';
  const { $, $$, esc, el, ago, verifiedHTML, avatarHTML, hydrate, openOverlay, closeOverlay, emptyState } = U;

  function open() {
    const me = Store.currentUser();
    if (!me) return;
    const ov = el(`<div class="overlay">
      <div class="overlay-head"><button class="icon-btn" data-close>${Ic('back', 24)}</button><h2>Notifications</h2></div>
      <div class="overlay-body" id="notifBody"></div>
    </div>`);
    openOverlay(ov);
    $('[data-close]', ov).onclick = () => { closeOverlay(ov); if (window.HomeView) HomeView.render(); };

    const list = Store.myNotifs();
    const body = $('#notifBody', ov);
    body.innerHTML = list.length ? list.map(n => {
      const from = Store.getUser(n.from);
      const isFollowing = from && me.following.includes(from.id);
      return `<div class="notif-row ${n.read ? '' : 'unread'}" data-nid="${esc(n.id)}" data-type="${esc(n.type)}" data-ref="${esc(n.refId)}" data-from="${esc(n.from)}">
        ${avatarHTML(from, { size: 'md' })}
        <div class="ntxt">
          <b>${esc(from ? from.username : 'yuuuuv')}</b> ${verifiedHTML(from, 12)} ${esc(n.text)}
          <span class="ntime">${ago(n.ts)}</span>
        </div>
        ${n.type === 'follow' && from && from.id !== me.id ? `<button class="btn ${isFollowing ? 'btn-subtle' : 'btn-primary'} btn-xs" data-nf="${esc(from.id)}">${isFollowing ? 'Following' : 'Follow'}</button>` : ''}
        ${n.type === 'verify_req' && me.role === 'handler' ? `<button class="btn btn-primary btn-xs" data-nh>Review</button>` : ''}
      </div>`;
    }).join('') : emptyState('bell', 'All caught up', 'Likes, comments, reposts, tags and verification updates appear here.');

    Store.markNotifsRead();
    hydrate(body);

    $$('[data-nf]', body).forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const on = Store.toggleFollow(b.dataset.nf);
      b.textContent = on ? 'Following' : 'Follow';
      b.className = `btn ${on ? 'btn-subtle' : 'btn-primary'} btn-xs`;
    });
    $$('[data-nh]', body).forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      HandlerView.open();
    });
    $$('[data-nid]', body).forEach(row => row.onclick = () => {
      const t = row.dataset.type, ref = row.dataset.ref;
      if (t === 'follow') ProfileView.open(row.dataset.from);
      else if (t === 'verify_req' && me.role === 'handler') HandlerView.open();
      else if (t === 'respark') SparksView.open(ref);
      else if (ref && Store.getPost(ref)) HomeView.openPostDetail(ref);
      else ProfileView.open(row.dataset.from);
    });
  }

  window.NotificationsView = { open };
})();
