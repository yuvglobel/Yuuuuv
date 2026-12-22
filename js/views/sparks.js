/* yuuuuv — Sparks (Inbuilt Twitter/Threads app sharing the exact same account & profile) */
(function () {
  'use strict';
  const { $, $$, esc, fmtNum, ago, haptic, linkify, verifiedHTML, avatarHTML, artHTML, hydrate, toast, sheet, modal, emptyState } = U;

  let activeTab = 'foryou'; // 'foryou' | 'following' | 'trending' | 'saved'
  let threadId = null;

  function open(focusSparkId) {
    const root = $('#sparksRoot');
    if (!root) return;
    threadId = focusSparkId || null;
    root.classList.add('open');
    render();
  }

  function close() {
    const root = $('#sparksRoot');
    if (root) root.classList.remove('open');
    threadId = null;
  }

  function render() {
    const root = $('#sparksRoot');
    const me = Store.currentUser();
    if (!root || !me) return;

    if (threadId) return renderThread(root, me, threadId);

    const allTop = Store.data().sparks.filter(s => !s.parentId);
    const list = activeTab === 'following'
      ? allTop.filter(s => s.userId === me.id || me.following.includes(s.userId) || s.resparks.some(r => me.following.includes(r)))
      : activeTab === 'saved'
        ? Store.data().sparks.filter(s => (me.savedSparks || []).includes(s.id))
        : allTop;

    root.innerHTML = `
      <header class="sparks-head">
        <button class="btn btn-outline btn-xs btn-pill" id="spBack">← yuuuuv</button>
        <div class="sparks-brand">${Ic('sparksFill', 18)} Sparks</div>
        <button class="icon-btn" id="spProfile" aria-label="Profile">${avatarHTML(me, { size: 'xs' })}</button>
      </header>
      <div class="sparks-tabs">
        <button class="sparks-tab ${activeTab === 'foryou' ? 'active' : ''}" data-st="foryou">For you</button>
        <button class="sparks-tab ${activeTab === 'following' ? 'active' : ''}" data-st="following">Following</button>
        <button class="sparks-tab ${activeTab === 'trending' ? 'active' : ''}" data-st="trending">Trending</button>
        <button class="sparks-tab ${activeTab === 'saved' ? 'active' : ''}" data-st="saved">Saved</button>
      </div>
      <div class="sparks-body scroll-y" id="spBody">
        ${activeTab === 'trending' ? renderTrendingHTML() : (list.length ? list.map(s => sparkCardHTML(s, me)).join('') : emptyState('sparks', 'No sparks here', 'Post a thought or switch tabs.'))}
      </div>
      <button class="sparks-fab" id="spCompose" aria-label="New Spark">${Ic('plus', 24, 2.4)}</button>
      <nav class="sparks-nav">
        <button class="${activeTab === 'foryou' ? 'active' : ''}" data-st="foryou">${Ic(activeTab === 'foryou' ? 'homeFill' : 'home', 22)}</button>
        <button class="${activeTab === 'trending' ? 'active' : ''}" data-st="trending">${Ic('trend', 22)}</button>
        <button id="spNavCompose">${Ic('plusSq', 23)}</button>
        <button class="${activeTab === 'saved' ? 'active' : ''}" data-st="saved">${Ic(activeTab === 'saved' ? 'bookmarkFill' : 'bookmark', 21)}</button>
        <button id="spNavBack">${Ic('arrowRight', 21)}</button>
      </nav>`;

    hydrate(root);
    $('#spBack', root).onclick = close;
    $('#spNavBack', root).onclick = close;
    $('#spProfile', root).onclick = () => { close(); ProfileView.open(me.id); };
    $('#spCompose', root).onclick = () => openComposer();
    $('#spNavCompose', root).onclick = () => openComposer();
    $$('[data-st]', root).forEach(b => b.onclick = () => { activeTab = b.dataset.st; render(); });
    bindSparkEvents(root);
  }

  function renderTrendingHTML() {
    const tags = Store.trendingTags();
    return `<div style="padding:14px">
      <div class="tiny bold muted" style="text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px">Trending on yuuuuv & Sparks</div>
      ${tags.length ? tags.map(([tag, count], i) => `<button class="set-row" style="border:1px solid var(--border-soft);border-radius:12px;margin-bottom:8px;background:var(--surface)" data-tr-tag="${esc(tag)}">
        <span class="bold muted" style="width:22px">${i + 1}</span>
        <div class="sr-txt"><b>${esc(tag)}</b><small>${count} posts & sparks</small></div>
        ${Ic('chevron', 17)}
      </button>`).join('') : emptyState('trend', 'No trends yet', 'Start using #hashtags in Sparks!')}
    </div>`;
  }

  function sparkCardHTML(s, me, opts) {
    opts = opts || {};
    const u = Store.getUser(s.userId);
    if (!u) return '';
    const replies = Store.data().sparks.filter(r => r.parentId === s.id);
    const liked = s.likes.includes(me.id);
    const resparked = s.resparks.includes(me.id);
    const saved = (me.savedSparks || []).includes(s.id);
    const quote = s.quoteId ? Store.getSpark(s.quoteId) : null;
    const qu = quote ? Store.getUser(quote.userId) : null;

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
          <button class="spark-act ${liked ? 'on' : ''}" data-sp-like="${esc(s.id)}">${Ic(liked ? 'heartFill' : 'heart', 19)} ${s.likes.length ? fmtNum(s.likes.length) : ''}</button>
          <button class="spark-act" data-open-thread="${esc(s.id)}">${Ic('comment', 18)} ${replies.length ? fmtNum(replies.length) : ''}</button>
          <button class="spark-act ${resparked ? 'on' : ''}" data-sp-re="${esc(s.id)}">${Ic('repost', 18, resparked ? 2.6 : 1.85)} ${s.resparks.length ? fmtNum(s.resparks.length) : ''}</button>
          <button class="spark-act" data-sp-quote="${esc(s.id)}" title="Quote Spark">${Ic('edit', 16)}</button>
          <button class="spark-act ${saved ? 'on' : ''}" data-sp-save="${esc(s.id)}">${Ic(saved ? 'bookmarkFill' : 'bookmark', 17)}</button>
        </div>
      </div>
    </article>`;
  }

  function renderThread(root, me, id) {
    const parent = Store.getSpark(id);
    if (!parent) { threadId = null; render(); return; }
    const replies = Store.data().sparks.filter(r => r.parentId === id).sort((a, b) => a.ts - b.ts);
    root.innerHTML = `
      <header class="sparks-head">
        <button class="icon-btn" id="thBack">${Ic('back', 23)}</button>
        <div class="sparks-brand" style="font-size:17px">Thread</div>
        <button class="btn btn-outline btn-xs btn-pill" id="thHome">yuuuuv</button>
      </header>
      <div class="sparks-body scroll-y" style="padding-bottom:84px">
        ${sparkCardHTML(parent, me, { hideLine: replies.length === 0 })}
        <div class="tiny bold muted" style="padding:10px 14px 4px;text-transform:uppercase;letter-spacing:.08em">Replies (${replies.length})</div>
        ${replies.length ? replies.map(r => {
          const u = Store.getUser(r.userId);
          return `<div class="reply-card">
            ${avatarHTML(u, { size: 'sm' })}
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
        <input class="input" id="replyInp" placeholder="Reply to this thread…" style="height:40px;border-radius:999px">
        <button class="btn btn-primary btn-sm" id="replySend">Reply</button>
      </div>`;
    hydrate(root);
    $('#thBack', root).onclick = () => { threadId = null; render(); };
    $('#thHome', root).onclick = close;
    bindSparkEvents(root);
    const send = () => {
      const inp = $('#replyInp', root);
      const val = inp.value.trim();
      if (!val) return;
      Store.createSpark({ text: val, parentId: id });
      haptic(8);
      render();
    };
    $('#replySend', root).onclick = send;
    $('#replyInp', root).addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
  }

  function bindSparkEvents(root) {
    $$('[data-sp-user]', root).forEach(b => b.onclick = (e) => { e.stopPropagation(); close(); ProfileView.open(b.dataset.spUser); });
    $$('[data-open-thread]', root).forEach(b => b.onclick = (e) => {
      if (e.target.closest('.mention, .hashtag')) return;
      threadId = b.dataset.openThread; render();
    });
    $$('[data-sp-like]', root).forEach(b => b.onclick = () => { Store.toggleSparkLike(b.dataset.spLike); haptic(8); render(); });
    $$('[data-sp-re]', root).forEach(b => b.onclick = () => { const on = Store.toggleRespark(b.dataset.spRe); toast(on ? 'Resparked' : 'Removed respark'); render(); });
    $$('[data-sp-save]', root).forEach(b => b.onclick = () => { const on = Store.toggleSparkSave(b.dataset.spSave); toast(on ? 'Saved spark' : 'Unsaved'); render(); });
    $$('[data-sp-quote]', root).forEach(b => b.onclick = () => openComposer(b.dataset.spQuote));
    $$('[data-vote]', root).forEach(b => b.onclick = () => { Store.votePoll(b.dataset.vote, Number(b.dataset.vidx)); haptic(8); render(); });
    $$('[data-tr-tag]', root).forEach(b => b.onclick = () => { close(); App.goTo(2); ExploreView.setQuery(b.dataset.trTag); });
    $$('[data-sp-more]', root).forEach(b => b.onclick = async () => {
      const s = Store.getSpark(b.dataset.spMore);
      const me = Store.currentUser();
      if (!s || !me) return;
      const canDel = s.userId === me.id || me.role === 'handler';
      const sh = sheet({
        title: 'Spark options',
        content: `
          <button class="sheet-item" data-sm="quote">${Ic('edit', 19)} Quote spark</button>
          <button class="sheet-item" data-sm="save">${Ic('bookmark', 19)} ${(me.savedSparks || []).includes(s.id) ? 'Unsave' : 'Save spark'}</button>
          ${canDel ? `<button class="sheet-item" data-sm="del">${Ic('trash', 19)} Delete spark</button>` : ''}
        `
      });
      $$('[data-sm]', sh.body).forEach(x => x.onclick = async () => {
        sh.close();
        if (x.dataset.sm === 'quote') openComposer(s.id);
        else if (x.dataset.sm === 'save') { Store.toggleSparkSave(s.id); render(); }
        else if (x.dataset.sm === 'del') {
          const ok = await modal({ title: 'Delete spark?', confirmText: 'Delete' });
          if (ok) { Store.deleteSpark(s.id); if (threadId === s.id) threadId = null; render(); toast('Deleted'); }
        }
      });
    });
  }

  function openComposer(quoteId) {
    const me = Store.currentUser();
    let mediaSrc = null;
    let showPoll = false;
    const s = sheet({
      title: quoteId ? 'Quote Spark' : 'New Spark',
      content: `
        <div class="row" style="align-items:flex-start;gap:10px;padding:6px 0">
          ${avatarHTML(me, { size: 'md' })}
          <div style="flex:1">
            <div class="bold sm" style="margin-bottom:6px">${esc(me.username)} ${verifiedHTML(me, 12)}</div>
            <textarea class="input textarea" id="scText" placeholder="Start a thread or drop a Spark…" maxlength="420" style="min-height:110px"></textarea>
            <div id="scPrev" style="margin-top:8px"></div>
            <div id="scPoll" class="hidden" style="display:flex;flex-direction:column;gap:6px;margin-top:8px">
              <input class="input" id="poll1" placeholder="Poll option 1" style="height:38px">
              <input class="input" id="poll2" placeholder="Poll option 2" style="height:38px">
            </div>
            <div class="row-between" style="margin-top:10px">
              <div class="row" style="gap:4px">
                <button class="icon-btn" id="scImg" title="Attach image">${Ic('image', 20)}</button>
                <button class="icon-btn" id="scPollBtn" title="Add poll">${Ic('poll', 20)}</button>
              </div>
              <button class="btn btn-primary btn-sm btn-pill" id="scPost">Post Spark</button>
            </div>
          </div>
        </div>`
    });
    $('#scImg', s.body).onclick = async () => {
      const f = await Util.pickFile({ imageOnly: true });
      if (!f) return;
      mediaSrc = await Util.fileToDataURL(f, 720);
      $('#scPrev', s.body).innerHTML = `<img src="${esc(mediaSrc)}" style="border-radius:10px;max-height:180px">`;
    };
    $('#scPollBtn', s.body).onclick = () => {
      showPoll = !showPoll;
      $('#scPoll', s.body).classList.toggle('hidden', !showPoll);
    };
    $('#scPost', s.body).onclick = () => {
      const txt = $('#scText', s.body).value.trim();
      if (!txt && !mediaSrc) { toast('Write something first'); return; }
      let poll = null;
      if (showPoll) {
        const o1 = $('#poll1', s.body).value.trim(), o2 = $('#poll2', s.body).value.trim();
        if (o1 && o2) poll = { options: [{ text: o1, votes: [] }, { text: o2, votes: [] }] };
      }
      Store.createSpark({ text: txt, mediaSrc, quoteId: quoteId || null, poll });
      toast('Spark posted');
      s.close();
      activeTab = 'foryou';
      render();
    };
  }

  window.SparksView = { open, close, render };
})();
