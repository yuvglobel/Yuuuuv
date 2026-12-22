/* yuuuuv — Home Feed (Instagram-style monochrome + Sparks launcher) */
(function () {
  'use strict';
  const { $, $$, esc, el, fmtNum, ago, haptic, linkify, verifiedHTML, avatarHTML, artHTML, hydrate, toast, sheet, modal, openComments, openShareSheet, openStoryViewer, emptyState } = U;

  let feedMode = 'foryou'; // 'foryou' | 'following'

  function render() {
    const page = $('#page-home');
    if (!page) return;
    const me = Store.currentUser();
    if (!me) return;
    const unreadNotif = Store.unreadNotifCount();
    const unreadDm = Store.unreadChatCount();

    const stories = Store.activeStories();
    const myStories = stories.filter(s => s.userId === me.id);
    const otherStoryUsers = [];
    stories.forEach(s => {
      if (s.userId !== me.id && !otherStoryUsers.includes(s.userId)) otherStoryUsers.push(s.userId);
    });

    const allPosts = Store.data().posts.filter(p => !(me.archived || []).includes(p.id));
    const posts = feedMode === 'following'
      ? allPosts.filter(p => p.userId === me.id || me.following.includes(p.userId) || (p.reposts || []).some(r => me.following.includes(r)))
      : allPosts;

    const latestSpark = (Store.data().sparks || []).find(s => !s.parentId);

    page.innerHTML = `
      <header class="topbar">
        <button class="brand-btn" id="homeBrand" title="Switch feed">yuuuuv ${Ic('chevronDown', 15, 2.2)}</button>
        <div class="topbar-actions">
          <button class="sparks-launch-btn" id="openSparksTop" aria-label="Open Sparks">${Ic('sparks', 14)} Sparks</button>
          <button class="icon-btn" id="openNotifs" aria-label="Notifications">
            ${Ic('heart', 23)}
            ${unreadNotif ? `<span class="icon-badge">${unreadNotif > 9 ? '9+' : unreadNotif}</span>` : ''}
          </button>
          <button class="icon-btn" id="openDms" aria-label="Chats">
            ${Ic('dm', 22)}
            ${unreadDm ? `<span class="icon-badge">${unreadDm > 9 ? '9+' : unreadDm}</span>` : ''}
          </button>
        </div>
      </header>
      <div class="page-inner" id="homeScroll">
        <!-- Stories Row -->
        <div class="stories-row scroll-x" data-no-swipe="1">
          <button class="story-item me" id="myStoryBtn">
            ${avatarHTML(me, { size: 'lg', ring: myStories.length > 0, plus: myStories.length === 0 })}
            <span class="sname">Your story</span>
          </button>
          ${otherStoryUsers.map(uid => {
            const u = Store.getUser(uid);
            if (!u) return '';
            const unseen = stories.some(s => s.userId === uid && !s.seenBy.includes(me.id));
            return `<button class="story-item" data-story-user="${esc(uid)}">
              ${avatarHTML(u, { size: 'lg', ring: true, seen: !unseen })}
              <span class="sname">${esc(u.username)}</span>
            </button>`;
          }).join('')}
        </div>

        <!-- Inbuilt Sparks Entry Card -->
        <button class="sparks-home-card" id="openSparksCard" style="width:calc(100% - 24px);text-align:left">
          <div class="shc-left">
            <div class="shc-icon">${Ic('sparksFill', 18)}</div>
            <div style="min-width:0">
              <div class="shc-title">Sparks</div>
              <div class="shc-sub">${latestSpark ? esc(latestSpark.text.replace(/\n/g, ' ').slice(0, 48)) : 'Threads & quick thoughts with your same account'}</div>
            </div>
          </div>
          <span class="chip inv">Open</span>
        </button>

        <!-- Feed Mode Toggle -->
        <div class="feed-mode-bar">
          <button class="mode-pill ${feedMode === 'foryou' ? 'active' : ''}" data-mode="foryou">For you</button>
          <button class="mode-pill ${feedMode === 'following' ? 'active' : ''}" data-mode="following">Following</button>
        </div>

        <!-- Posts -->
        <div id="homeFeed">
          ${posts.length ? posts.map(p => postCardHTML(p, me)).join('') : emptyState('home', 'Nothing here yet', 'Follow creators or switch to For you to explore posts.')}
        </div>

        <div class="center faint tiny" style="padding:26px 0 12px;letter-spacing:.08em">yuuuuv · from yuvindia</div>
      </div>`;

    hydrate(page);
    bindHome(page, me);
  }

  function postCardHTML(p, me) {
    const u = Store.getUser(p.userId);
    if (!u) return '';
    const liked = p.likes.includes(me.id);
    const reposted = (p.reposts || []).includes(me.id);
    const saved = (me.saved || []).includes(p.id);
    const isFollowing = me.following.includes(u.id);
    const repostBy = (p.reposts || []).length ? Store.getUser(p.reposts[0]) : null;
    const taggedUsers = (p.tagged || []).map(Store.getUser).filter(Boolean);

    return `<article class="post" data-post-id="${esc(p.id)}">
      ${repostBy && repostBy.id !== p.userId ? `<div class="post-repost-flag">${Ic('repost', 13)} ${esc(repostBy.username)} reposted</div>` : ''}
      <div class="post-head">
        <button class="post-user" data-open-user="${esc(u.id)}">
          ${avatarHTML(u, { size: 'sm' })}
          <div style="text-align:left">
            <div class="pu-name">${esc(u.username)} ${verifiedHTML(u, 13)}</div>
            ${p.location ? `<div class="pu-sub">${esc(p.location)}</div>` : ''}
          </div>
        </button>
        <div class="row" style="gap:4px">
          ${u.id !== me.id && !isFollowing ? `<button class="btn btn-subtle btn-xs" data-follow-user="${esc(u.id)}">Follow</button>` : ''}
          <button class="icon-btn" data-post-more="${esc(p.id)}" aria-label="More">${Ic('more', 19)}</button>
        </div>
      </div>
      <div class="post-media" data-dbl="${esc(p.id)}">
        ${artHTML(p, { w: p.w || 4, h: p.h || 5, px: 540 })}
        ${p.kind === 'fliq' ? `<button class="media-badge" data-open-fliq="${esc(p.id)}">${Ic('fliq', 12)} FLIQ</button>` : ''}
        ${taggedUsers.length ? `<button class="tag-pill" data-toggle-tags aria-label="Tagged">${Ic('user', 14)}</button>
          <div class="tagged-bubble hidden" data-tags-bubble>${taggedUsers.map(tu => `<button data-open-user="${esc(tu.id)}" style="color:#fff;text-align:left">@${esc(tu.username)}</button>`).join('')}</div>` : ''}
        <span class="heart-burst" data-burst>${Ic('heartFill', 88)}</span>
      </div>
      <div class="post-actions">
        <div class="pa-left">
          <button class="post-act-btn" data-like="${esc(p.id)}" aria-label="Like">
            ${Ic(liked ? 'heartFill' : 'heart', 24)}
            <span>${p.likes.length ? fmtNum(p.likes.length) : ''}</span>
          </button>
          <button class="post-act-btn" data-comment="${esc(p.id)}" aria-label="Comment">
            ${Ic('comment', 23)}
            <span>${p.comments.length ? fmtNum(p.comments.length) : ''}</span>
          </button>
          <button class="post-act-btn" data-repost="${esc(p.id)}" aria-label="Repost" style="${reposted ? 'opacity:1' : ''}">
            ${Ic('repost', 22, reposted ? 2.5 : 1.85)}
            <span>${(p.reposts || []).length ? fmtNum(p.reposts.length) : ''}</span>
          </button>
          <button class="post-act-btn" data-share="${esc(p.id)}" aria-label="Share">${Ic('send', 22)}</button>
        </div>
        <button class="post-act-btn" data-save="${esc(p.id)}" aria-label="Save">${Ic(saved ? 'bookmarkFill' : 'bookmark', 22)}</button>
      </div>
      <div class="post-meta">
        <div class="post-likes">${fmtNum(p.likes.length)} ${p.likes.length === 1 ? 'like' : 'likes'}</div>
        ${p.caption ? `<div class="post-caption"><button class="cu" data-open-user="${esc(u.id)}">${esc(u.username)}</button>${linkify(p.caption)}</div>` : ''}
        ${p.comments.length ? `<button class="post-comments-link" data-comment="${esc(p.id)}">View all ${p.comments.length} ${p.comments.length === 1 ? 'comment' : 'comments'}</button>` : ''}
        <div class="post-time">${ago(p.ts)} ago</div>
      </div>
    </article>`;
  }

  function bindHome(page, me) {
    $('#openSparksTop', page).onclick = () => { if (window.SparksView) SparksView.open(); };
    $('#openSparksCard', page).onclick = () => { if (window.SparksView) SparksView.open(); };
    $('#openNotifs', page).onclick = () => { if (window.NotificationsView) NotificationsView.open(); };
    $('#openDms', page).onclick = () => { if (window.App) App.goTo(0); };

    $('#homeBrand', page).onclick = () => {
      const s = sheet({
        title: 'Feed',
        content: `
          <button class="sheet-item" data-fm="foryou">${Ic('home', 20)} For you ${feedMode === 'foryou' ? Ic('check', 18) : ''}</button>
          <button class="sheet-item" data-fm="following">${Ic('users', 20)} Following ${feedMode === 'following' ? Ic('check', 18) : ''}</button>
          <button class="sheet-item" data-fm="sparks">${Ic('sparks', 20)} Open Sparks app</button>
        `
      });
      $$('[data-fm]', s.body).forEach(b => b.onclick = () => {
        s.close();
        if (b.dataset.fm === 'sparks') { SparksView.open(); return; }
        feedMode = b.dataset.fm;
        render();
      });
    };

    $$('[data-mode]', page).forEach(b => b.onclick = () => {
      feedMode = b.dataset.mode;
      render();
    });

    $('#myStoryBtn', page).onclick = () => {
      const mine = Store.activeStories().filter(s => s.userId === me.id);
      if (mine.length) openStoryViewer(me.id);
      else CreateView.open('story');
    };
    $$('[data-story-user]', page).forEach(b => b.onclick = () => openStoryViewer(b.dataset.storyUser));

    bindPostInteractions(page);
  }

  function bindPostInteractions(root) {
    const me = Store.currentUser();
    $$('[data-open-user]', root).forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      ProfileView.open(b.dataset.openUser);
    });
    $$('[data-follow-user]', root).forEach(b => b.onclick = () => {
      const on = Store.toggleFollow(b.dataset.followUser);
      b.textContent = on ? 'Following' : 'Follow';
      haptic(8);
    });
    $$('[data-like]', root).forEach(b => b.onclick = () => {
      const on = Store.toggleLike(b.dataset.like);
      haptic(10);
      const p = Store.getPost(b.dataset.like);
      b.innerHTML = `${Ic(on ? 'heartFill' : 'heart', 24)}<span>${p.likes.length ? fmtNum(p.likes.length) : ''}</span>`;
      const likesEl = b.closest('.post') && $('.post-likes', b.closest('.post'));
      if (likesEl) likesEl.textContent = `${fmtNum(p.likes.length)} ${p.likes.length === 1 ? 'like' : 'likes'}`;
    });
    $$('[data-repost]', root).forEach(b => b.onclick = () => {
      const on = Store.toggleRepost(b.dataset.repost);
      haptic(10);
      toast(on ? 'Reposted to your profile' : 'Repost removed');
      const p = Store.getPost(b.dataset.repost);
      b.innerHTML = `${Ic('repost', 22, on ? 2.5 : 1.85)}<span>${(p.reposts || []).length ? fmtNum(p.reposts.length) : ''}</span>`;
    });
    $$('[data-save]', root).forEach(b => b.onclick = () => {
      const on = Store.toggleSave(b.dataset.save);
      haptic(8);
      toast(on ? 'Saved' : 'Removed from saved');
      b.innerHTML = Ic(on ? 'bookmarkFill' : 'bookmark', 22);
    });
    $$('[data-comment]', root).forEach(b => b.onclick = () => openComments(b.dataset.comment, () => render()));
    $$('[data-share]', root).forEach(b => b.onclick = () => openShareSheet(b.dataset.share));
    $$('[data-open-fliq]', root).forEach(b => b.onclick = () => { App.goTo(3); ReelsView.focusPost(b.dataset.openFliq); });

    $$('[data-toggle-tags]', root).forEach(b => b.onclick = (e) => {
      e.stopPropagation();
      const bub = $('[data-tags-bubble]', b.closest('.post-media'));
      if (bub) bub.classList.toggle('hidden');
    });

    // Double-tap heart burst
    $$('[data-dbl]', root).forEach(box => {
      let last = 0;
      box.addEventListener('click', (e) => {
        if (e.target.closest('button')) return;
        const now = Date.now();
        if (now - last < 280) {
          const pid = box.dataset.dbl;
          const p = Store.getPost(pid);
          if (p && !p.likes.includes(me.id)) Store.toggleLike(pid);
          const burst = $('[data-burst]', box);
          if (burst) { burst.classList.remove('pop'); void burst.offsetWidth; burst.classList.add('pop'); }
          haptic(14);
          const postEl = box.closest('.post');
          const likeBtn = postEl && $(`[data-like="${pid}"]`, postEl);
          if (likeBtn && p) likeBtn.innerHTML = `${Ic('heartFill', 24)}<span>${fmtNum(p.likes.length)}</span>`;
          const likesEl = postEl && $('.post-likes', postEl);
          if (likesEl && p) likesEl.textContent = `${fmtNum(p.likes.length)} ${p.likes.length === 1 ? 'like' : 'likes'}`;
        }
        last = now;
      });
    });

    $$('[data-post-more]', root).forEach(b => b.onclick = () => {
      const p = Store.getPost(b.dataset.postMore);
      if (!p) return;
      const mine = p.userId === me.id || me.role === 'handler';
      const s = sheet({
        title: 'Post options',
        content: `
          <button class="sheet-item" data-mo="save">${Ic('bookmark', 20)} ${(me.saved || []).includes(p.id) ? 'Unsave' : 'Save post'}</button>
          <button class="sheet-item" data-mo="repost">${Ic('repost', 20)} ${(p.reposts || []).includes(me.id) ? 'Remove repost' : 'Repost'}</button>
          <button class="sheet-item" data-mo="share">${Ic('send', 20)} Share</button>
          ${mine ? `<button class="sheet-item" data-mo="archive">${Ic('archive', 20)} ${(me.archived || []).includes(p.id) ? 'Unarchive' : 'Archive'}</button>` : ''}
          ${mine ? `<button class="sheet-item" data-mo="del">${Ic('trash', 20)} Delete post</button>` : ''}
        `
      });
      $$('[data-mo]', s.body).forEach(act => act.onclick = async () => {
        s.close();
        const k = act.dataset.mo;
        if (k === 'save') { Store.toggleSave(p.id); render(); toast('Updated saved'); }
        else if (k === 'repost') { Store.toggleRepost(p.id); render(); toast('Updated reposts'); }
        else if (k === 'share') openShareSheet(p.id);
        else if (k === 'archive') { Store.archivePost(p.id); render(); toast('Updated archive'); }
        else if (k === 'del') {
          const ok = await modal({ title: 'Delete post?', text: 'This cannot be undone.', confirmText: 'Delete' });
          if (ok) { Store.deletePost(p.id); render(); toast('Post deleted'); }
        }
      });
    });
  }

  function openPostDetail(postId) {
    const p = Store.getPost(postId);
    const me = Store.currentUser();
    if (!p || !me) return;
    const ov = el(`<div class="overlay">
      <div class="overlay-head"><button class="icon-btn" data-close>${Ic('back', 24)}</button><h2>${p.kind === 'fliq' ? 'FLIQ' : 'Post'}</h2></div>
      <div class="overlay-body">${postCardHTML(p, me)}</div>
    </div>`);
    U.openOverlay(ov);
    hydrate(ov);
    bindPostInteractions(ov);
    $('[data-close]', ov).onclick = () => U.closeOverlay(ov);
  }

  window.HomeView = { render, postCardHTML, bindPostInteractions, openPostDetail };
})();
