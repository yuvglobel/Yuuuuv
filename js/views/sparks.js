/* yuuuuv — Sparks (Separate Inbuilt App with Independent Accounts, Profiles, Data & X Demo Feed) */
(function () {
  'use strict';
  const { $, $$, esc, fmtNum, ago, haptic, linkify, verifiedHTML, avatarHTML, artHTML, hydrate, toast, sheet, modal, emptyState } = U;

  let activeTab = 'foryou'; // 'foryou' | 'following' | 'trending' | 'demox' | 'saved'
  let viewMode = 'feed';    // 'feed' | 'thread' | 'profile' | 'auth' | 'notifs'
  let threadId = null;
  let profileId = null;
  let authMode = 'login';   // 'login' | 'signup' | 'switcher'

  function open(focusSparkId) {
    const root = $('#sparksRoot');
    if (!root) return;
    if (focusSparkId) {
      threadId = focusSparkId;
      viewMode = 'thread';
    } else if (!SparksStore.currentUser()) {
      viewMode = 'auth';
      authMode = 'login';
    } else {
      viewMode = 'feed';
      threadId = null;
    }
    root.classList.add('open');
    render();
  }

  function openProfile(userId) {
    const root = $('#sparksRoot');
    if (!root) return;
    profileId = userId || SparksStore.currentId();
    viewMode = 'profile';
    root.classList.add('open');
    render();
  }

  function close() {
    const root = $('#sparksRoot');
    if (root) root.classList.remove('open');
    threadId = null;
    viewMode = 'feed';
  }

  function handlerBannerHTML(me) {
    if (!SparksStore.isImpersonating()) return '';
    return `<div class="handler-banner">
      <span>${Ic('shield', 13)} Sparks Handler mode · @${esc(me ? me.username : 'user')}</span>
      <button id="spExitImp">Return</button>
    </div>`;
  }

  function bindHandlerBanner(root) {
    const b = $('#spExitImp', root);
    if (b) b.onclick = () => {
      SparksStore.exitImpersonation();
      toast('Exited Sparks handler session');
      render();
    };
  }

  function render() {
    const root = $('#sparksRoot');
    if (!root) return;
    const me = SparksStore.currentUser();

    if (!me || viewMode === 'auth') return renderAuth(root, me);
    if (viewMode === 'thread' && threadId) return renderThread(root, me, threadId);
    if (viewMode === 'profile' && profileId) return renderProfile(root, me, profileId);
    if (viewMode === 'notifs') return renderNotifs(root, me);

    const allTop = SparksStore.data().sparks.filter(s => !s.parentId);
    const list = activeTab === 'following'
      ? allTop.filter(s => s.userId === me.id || me.following.includes(s.userId) || s.resparks.some(r => me.following.includes(r)))
      : activeTab === 'saved'
        ? SparksStore.data().sparks.filter(s => (me.saved || []).includes(s.id))
        : activeTab === 'demox'
          ? allTop.filter(s => s.category === 'Civic')
          : activeTab === 'comedy'
            ? allTop.filter(s => s.category === 'Comedy')
            : allTop;

    const unread = SparksStore.unreadNotifCount();

    root.innerHTML = `
      ${handlerBannerHTML(me)}
      <header class="sparks-head">
        <button class="btn btn-outline btn-xs btn-pill" id="spBack">← yuuuuv</button>
        <div class="sparks-brand">${Ic('sparksFill', 17)} Sparks</div>
        <div class="row" style="gap:4px">
          <button class="icon-btn" id="spNotifBtn" aria-label="Sparks notifications" style="width:34px;height:34px">
            ${Ic('bell', 19)}
            ${unread ? `<span class="icon-badge">${unread > 9 ? '9+' : unread}</span>` : ''}
          </button>
          <button class="icon-btn" id="spProfile" aria-label="Sparks account" style="width:34px;height:34px">${avatarHTML(me, { size: 'xs' })}</button>
        </div>
      </header>
      <div class="sparks-tabs">
        <button class="sparks-tab ${activeTab === 'foryou' ? 'active' : ''}" data-st="foryou">For you</button>
        <button class="sparks-tab ${activeTab === 'demox' ? 'active' : ''}" data-st="demox">Civic</button>
        <button class="sparks-tab ${activeTab === 'comedy' ? 'active' : ''}" data-st="comedy">Comedy</button>
        <button class="sparks-tab ${activeTab === 'trending' ? 'active' : ''}" data-st="trending">Trends</button>
        <button class="sparks-tab ${activeTab === 'saved' ? 'active' : ''}" data-st="saved">Saved</button>
      </div>
      <div class="sparks-body scroll-y" id="spBody">
        ${activeTab === 'trending' ? renderTrendingHTML()
          : activeTab === 'demox' ? renderDemoXHeaderHTML() + (list.length ? list.map(s => sparkCardHTML(s, me)).join('') : emptyState('sparks', 'No civic sparks yet', 'Tap Refresh above to load civic & policy updates.'))
          : (list.length ? list.map(s => sparkCardHTML(s, me)).join('') : emptyState('sparks', 'No sparks here', 'Post a thought or switch tabs.'))}
      </div>
      <button class="sparks-fab" id="spCompose" aria-label="New Spark">${Ic('plus', 24, 2.4)}</button>
      <nav class="sparks-nav">
        <button class="${activeTab === 'foryou' ? 'active' : ''}" data-st="foryou" title="Home">${Ic(activeTab === 'foryou' ? 'homeFill' : 'home', 22)}</button>
        <button class="${activeTab === 'demox' ? 'active' : ''}" data-st="demox" title="Civic & Policy">${Ic('globe', 20)}</button>
        <button id="spNavCompose" title="New Spark">${Ic('plusSq', 23)}</button>
        <button class="${activeTab === 'trending' ? 'active' : ''}" data-st="trending" title="Trends">${Ic('trend', 21)}</button>
        <button id="spNavProf" title="Sparks Profile">${avatarHTML(me, { size: 'xs' })}</button>
      </nav>`;

    hydrate(root);
    bindHandlerBanner(root);
    $('#spBack', root).onclick = close;
    $('#spNotifBtn', root).onclick = () => { viewMode = 'notifs'; render(); };
    $('#spProfile', root).onclick = () => { profileId = me.id; viewMode = 'profile'; render(); };
    $('#spNavProf', root).onclick = () => { profileId = me.id; viewMode = 'profile'; render(); };
    $('#spCompose', root).onclick = () => openComposer();
    $('#spNavCompose', root).onclick = () => openComposer();
    $$('[data-st]', root).forEach(b => b.onclick = () => { activeTab = b.dataset.st; viewMode = 'feed'; render(); });
    const sxBtn = $('#spSyncXNow', root);
    if (sxBtn) sxBtn.onclick = () => {
      const r = FeedSync.syncBatch({ igCount: 0, xCount: 5, reason: 'Sparks India refresh' });
      haptic(10);
      toast(`Added +${r.xAdded} fresh sparks`);
      render();
    };
    bindSparkEvents(root);
  }

  function renderDemoXHeaderHTML() {
    const xUsers = SparksStore.data().users.filter(u => u.category === 'Politics & Policy' || u.category === 'Economy & Budget' || u.category === 'Public Affairs' || u.category === 'Civic & Cities' || u.category === 'Civic');
    return `<div class="sparks-demo-bar">
      <div class="row-between" style="margin-bottom:8px">
        <div>
          <div class="bold sm">India Civic & Policy Pulse</div>
          <div class="tiny muted">${fmtNum(SparksStore.COMMUNITY_STATS.totalUsers)}+ citizens · balanced public affairs</div>
        </div>
        <button class="btn btn-primary btn-xs btn-pill" id="spSyncXNow">${Ic('sync', 12)} Refresh</button>
      </div>
      <div class="scroll-x" style="display:flex;gap:10px" data-no-swipe="1">
        ${xUsers.map(u => `<button class="story-item" style="width:68px" data-sp-user="${esc(u.id)}">
          ${avatarHTML(u, { size: 'md' })}
          <span class="sname">@${esc(u.username)}</span>
        </button>`).join('')}
      </div>
    </div>`;
  }

  function renderTrendingHTML() {
    const tags = SparksStore.trendingTags();
    return `<div style="padding:14px">
      <div class="tiny bold muted" style="text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px">Trending on Sparks</div>
      ${tags.length ? tags.map(([tag, count], i) => `<div class="set-row" style="border:1px solid var(--border-soft);border-radius:12px;margin-bottom:8px;background:var(--surface)">
        <span class="bold muted" style="width:22px">${i + 1}</span>
        <div class="sr-txt"><b>${esc(tag)}</b><small>${count} sparks</small></div>
        <span class="source-pill">Sparks</span>
      </div>`).join('') : emptyState('trend', 'No trends yet', 'Use #hashtags inside Sparks!')}
    </div>`;
  }

  function sparkCardHTML(s, me, opts) {
    opts = opts || {};
    const u = SparksStore.getUser(s.userId);
    if (!u) return '';
    const replies = SparksStore.data().sparks.filter(r => r.parentId === s.id);
    const liked = s.likes.includes(me.id);
    const resparked = s.resparks.includes(me.id);
    const saved = (me.saved || []).includes(s.id);
    const quote = s.quoteId ? SparksStore.getSpark(s.quoteId) : null;
    const qu = quote ? SparksStore.getUser(quote.userId) : null;

    let pollHTML = '';
    if (s.poll && s.poll.options) {
      const total = s.poll.options.reduce((a, o) => a + (o.votes || []).length, 0);
      pollHTML = `<div class="spark-poll">${s.poll.options.map((o, i) => {
        const cnt = (o.votes || []).length;
        const pct = total ? Math.round((cnt / total) * 100) : 0;
        const voted = (o.votes || []).includes(me.id);
        return `<button class="poll-opt" data-vote="${esc(s.id)}" data-vidx="${i}">
          <span class="poll-fill" style="width:${pct}%"></span>
          <span>${voted ? '✓ ' : ''}${esc(o.text)}</span>
          <span class="muted">${total ? pct + '%' : ''}</span>
        </button>`;
      }).join('')}<div class="tiny faint">${total} vote${total === 1 ? '' : 's'}</div></div>`;
    }

    return `<article class="spark-card" data-sid="${esc(s.id)}">
      <div class="spark-gutter">
        <button data-sp-user="${esc(u.id)}">${avatarHTML(u, { size: 'md' })}</button>
        ${(!opts.hideLine && replies.length > 0) ? `<div class="spark-thread-line"></div>` : ''}
      </div>
      <div class="spark-main">
        <div class="spark-meta">
          <button class="spark-who" data-sp-user="${esc(u.id)}">
            <span>${esc(u.username)}</span>
            ${verifiedHTML(u, 13)}
            ${s.category ? `<span class="source-pill">${esc(s.category)}</span>` : ''}
            <span class="st">· ${ago(s.ts)}</span>
          </button>
          <button class="icon-btn" style="width:28px;height:28px" data-sp-more="${esc(s.id)}">${Ic('more', 16)}</button>
        </div>
        <div class="spark-text" data-open-thread="${esc(s.id)}">${linkify(s.text)}</div>
        ${(s.mediaSrc || s.seed) ? `<div class="spark-media" data-open-thread="${esc(s.id)}">${artHTML(s, { w: 16, h: 10, px: 480, hideLens: true })}</div>` : ''}
        ${pollHTML}
        ${quote && qu ? `<button class="spark-quote" style="width:100%;text-align:left" data-open-thread="${esc(quote.id)}">
          <div class="row" style="gap:6px;margin-bottom:4px">${avatarHTML(qu, { size: 'xs' })}<b class="sm">${esc(qu.username)}</b>${verifiedHTML(qu, 11)}</div>
          <div class="sm muted">${esc(quote.text.slice(0, 140))}</div>
        </button>` : ''}
        <div class="spark-actions">
          <button class="spark-act ${liked ? 'on' : ''}" data-sp-like="${esc(s.id)}">${Ic(liked ? 'heartFill' : 'heart', 19)} ${fmtNum(SparksStore.likeCount(s))}</button>
          <button class="spark-act" data-open-thread="${esc(s.id)}">${Ic('comment', 18)} ${replies.length ? fmtNum(replies.length) : ''}</button>
          <button class="spark-act ${resparked ? 'on' : ''}" data-sp-re="${esc(s.id)}">${Ic('repost', 18, resparked ? 2.6 : 1.85)} ${fmtNum(SparksStore.resparkCount(s))}</button>
          <button class="spark-act" data-sp-quote="${esc(s.id)}" title="Quote Spark">${Ic('edit', 16)}</button>
          <button class="spark-act ${saved ? 'on' : ''}" data-sp-save="${esc(s.id)}">${Ic(saved ? 'bookmarkFill' : 'bookmark', 17)}</button>
          <span class="tiny faint" style="margin-left:auto">${fmtNum(s.views || 0)}</span>
        </div>
      </div>
    </article>`;
  }

  function renderThread(root, me, id) {
    const parent = SparksStore.getSpark(id);
    if (!parent) { threadId = null; viewMode = 'feed'; render(); return; }
    const replies = SparksStore.data().sparks.filter(r => r.parentId === id).sort((a, b) => a.ts - b.ts);
    root.innerHTML = `
      ${handlerBannerHTML(me)}
      <header class="sparks-head">
        <button class="icon-btn" id="thBack">${Ic('back', 23)}</button>
        <div class="sparks-brand" style="font-size:17px">Thread</div>
        <button class="btn btn-outline btn-xs btn-pill" id="thHome">yuuuuv</button>
      </header>
      <div class="sparks-body scroll-y" style="padding-bottom:84px">
        ${sparkCardHTML(parent, me, { hideLine: replies.length === 0 })}
        <div class="tiny bold muted" style="padding:10px 14px 4px;text-transform:uppercase;letter-spacing:.08em">Replies (${replies.length})</div>
        ${replies.length ? replies.map(r => {
          const u = SparksStore.getUser(r.userId);
          return `<div class="reply-card">
            <button data-sp-user="${esc(u ? u.id : '')}">${avatarHTML(u, { size: 'sm' })}</button>
            <div style="flex:1;min-width:0">
              <div class="spark-who">${esc(u ? u.username : 'user')} ${verifiedHTML(u, 12)} <span class="st">· ${ago(r.ts)}</span></div>
              <div class="spark-text" style="margin-bottom:4px">${linkify(r.text)}</div>
              ${(r.mediaSrc || r.seed) ? `<div class="spark-media">${artHTML(r, { w: 16, h: 10, px: 420, hideLens: true })}</div>` : ''}
            </div>
          </div>`;
        }).join('') : `<div class="center muted tiny" style="padding:28px">No replies yet. Add to the thread below!</div>`}
      </div>
      <div class="comment-bar" style="padding:10px 12px calc(var(--safe-b) + 10px);background:var(--bg)">
        ${avatarHTML(me, { size: 'sm' })}
        <input class="input" id="replyInp" placeholder="Reply as @${esc(me.username)}…" style="height:40px;border-radius:999px">
        <button class="btn btn-primary btn-sm" id="replySend">Reply</button>
      </div>`;
    hydrate(root);
    bindHandlerBanner(root);
    $('#thBack', root).onclick = () => { threadId = null; viewMode = 'feed'; render(); };
    $('#thHome', root).onclick = close;
    bindSparkEvents(root);
    const send = () => {
      const inp = $('#replyInp', root);
      const val = inp.value.trim();
      if (!val) return;
      SparksStore.createSpark({ text: val, parentId: id });
      haptic(8);
      render();
    };
    $('#replySend', root).onclick = send;
    $('#replyInp', root).addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  }

  function renderProfile(root, me, uid) {
    const u = SparksStore.getUser(uid);
    if (!u) { viewMode = 'feed'; render(); return; }
    const isMe = u.id === me.id;
    const isFol = me.following.includes(u.id);
    const mySparks = SparksStore.data().sparks.filter(s => s.userId === u.id && !s.parentId);

    root.innerHTML = `
      ${handlerBannerHTML(me)}
      <header class="sparks-head">
        <button class="icon-btn" id="spProfBack">${Ic('back', 23)}</button>
        <div class="sparks-brand" style="font-size:16px">${esc(u.username)} ${verifiedHTML(u, 14)}</div>
        ${isMe ? `<button class="btn btn-outline btn-xs btn-pill" id="spSwitchBtn">Switch</button>` : `<span class="source-pill">${esc(u.category || 'Sparks')}</span>`}
      </header>
      <div class="sparks-body scroll-y">
        <div class="prof-top">
          ${avatarHTML(u, { size: 'xl' })}
          <div class="prof-stats">
            <div class="prof-stat"><b>${fmtNum(mySparks.length)}</b><span>sparks</span></div>
            <div class="prof-stat"><b>${fmtNum(SparksStore.totalFollowers(u))}</b><span>followers</span></div>
            <div class="prof-stat"><b>${fmtNum(SparksStore.totalFollowing(u))}</b><span>following</span></div>
          </div>
        </div>
        <div class="prof-bio">
          <div class="pb-name">${esc(u.name)} ${verifiedHTML(u, 13)} <span class="source-pill">${esc(u.category || 'Sparks')}</span></div>
          ${u.category ? `<div class="pb-cat">${esc(u.category)}${u.location ? ' · ' + esc(u.location) : ''}</div>` : ''}
          ${u.bio ? `<div style="white-space:pre-line">${esc(u.bio)}</div>` : ''}
        </div>
        <div class="prof-actions">
          ${isMe ? `
            <button class="btn btn-subtle" id="spEditProf">Edit Sparks profile</button>
            <button class="btn btn-outline" id="spAcctMgr">Accounts / Sign out</button>
          ` : `
            <button class="btn ${isFol ? 'btn-subtle' : 'btn-primary'}" id="spFolBtn">${isFol ? 'Following' : 'Follow'}</button>
          `}
        </div>
        <div class="tiny bold muted" style="padding:10px 14px 4px;border-top:1px solid var(--border-soft);text-transform:uppercase;letter-spacing:.08em">Sparks (${mySparks.length})</div>
        ${mySparks.length ? mySparks.map(s => sparkCardHTML(s, me)).join('') : emptyState('sparks', 'No sparks yet', 'Posts from this Sparks account appear here.')}
      </div>`;

    hydrate(root);
    bindHandlerBanner(root);
    $('#spProfBack', root).onclick = () => { viewMode = 'feed'; render(); };
    if (isMe) {
      $('#spSwitchBtn', root).onclick = () => { authMode = 'switcher'; viewMode = 'auth'; render(); };
      $('#spAcctMgr', root).onclick = () => { authMode = 'switcher'; viewMode = 'auth'; render(); };
      $('#spEditProf', root).onclick = () => openEditSparksProfile(me);
    } else {
      $('#spFolBtn', root).onclick = () => { SparksStore.toggleFollow(u.id); render(); };
    }
    bindSparkEvents(root);
  }

  function openEditSparksProfile(me) {
    const s = sheet({
      title: 'Edit Sparks profile',
      content: `
        <div class="field" style="margin-bottom:8px"><label>Display name</label><input class="input" id="sepName" value="${esc(me.name)}"></div>
        <div class="field" style="margin-bottom:8px"><label>Bio</label><textarea class="input textarea" id="sepBio">${esc(me.bio || '')}</textarea></div>
        <div class="field" style="margin-bottom:10px"><label>Location</label><input class="input" id="sepLoc" value="${esc(me.location || '')}"></div>
        <button class="btn btn-primary btn-block" id="sepSave">Save Sparks profile</button>`
    });
    $('#sepSave', s.body).onclick = () => {
      SparksStore.updateProfile(me.id, {
        name: $('#sepName', s.body).value.trim() || me.username,
        bio: $('#sepBio', s.body).value.trim(),
        location: $('#sepLoc', s.body).value.trim()
      });
      toast('Sparks profile updated');
      s.close();
      render();
    };
  }

  function renderNotifs(root, me) {
    const list = SparksStore.myNotifs();
    SparksStore.markNotifsRead();
    root.innerHTML = `
      ${handlerBannerHTML(me)}
      <header class="sparks-head">
        <button class="icon-btn" id="snBack">${Ic('back', 23)}</button>
        <div class="sparks-brand" style="font-size:16px">Sparks Activity</div>
        <button class="btn btn-outline btn-xs btn-pill" id="snClose">yuuuuv</button>
      </header>
      <div class="sparks-body scroll-y">
        ${list.length ? list.map(n => {
          const from = n.from ? SparksStore.getUser(n.from) : null;
          return `<div class="notif-row ${n.read ? '' : 'unread'}">
            ${from ? avatarHTML(from, { size: 'sm' }) : `<span class="av sz-sm">${Ic('shield', 18)}</span>`}
            <div class="ntxt"><b>${esc(from ? from.username : 'yuuuuvsupport')}</b> ${esc(n.text)} <div class="ntime">${ago(n.ts)} ago</div></div>
          </div>`;
        }).join('') : emptyState('bell', 'All caught up', 'Sparks likes, replies, resparks and follows appear here.')}
      </div>`;
    hydrate(root);
    bindHandlerBanner(root);
    $('#snBack', root).onclick = () => { viewMode = 'feed'; render(); };
    $('#snClose', root).onclick = close;
  }

  function renderAuth(root, me) {
    const saved = SparksStore.deviceAccounts();
    const allDemo = SparksStore.data().users.slice(0, 5);

    if (authMode === 'switcher') {
      root.innerHTML = `
        <header class="sparks-head">
          <button class="btn btn-outline btn-xs btn-pill" id="saBack">← ${me ? 'Sparks' : 'yuuuuv'}</button>
          <div class="sparks
