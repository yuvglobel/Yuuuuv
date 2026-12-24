/* yuuuuv — Search & Explore */
(function () {
  'use strict';
  const { $, $$, esc, fmtNum, verifiedHTML, avatarHTML, artHTML, hydrate, emptyState } = U;

  let query = '';
  let tab = 'top'; // 'top' | 'accounts' | 'tags' | 'sparks'

  function render() {
    const page = $('#page-explore');
    if (!page) return;
    page.innerHTML = `
      <div class="search-head">
        <div class="searchbar">
          ${Ic('search', 17, 2)}
          <input id="expSearch" placeholder="Search yuuuuv, @accounts, #tags…" value="${esc(query)}" autocomplete="off">
          ${query ? `<button class="icon-btn" id="expClear" style="width:28px;height:28px">${Ic('close', 16)}</button>` : ''}
        </div>
        ${query ? `<div class="search-tabs">
          <button class="stab ${tab === 'top' ? 'active' : ''}" data-et="top">Top</button>
          <button class="stab ${tab === 'accounts' ? 'active' : ''}" data-et="accounts">Accounts</button>
          <button class="stab ${tab === 'tags' ? 'active' : ''}" data-et="tags">Tags</button>
          <button class="stab ${tab === 'sparks' ? 'active' : ''}" data-et="sparks">Sparks</button>
        </div>` : ''}
      </div>
      <div class="page-inner" id="expBody"></div>`;

    const inp = $('#expSearch', page);
    inp.addEventListener('input', () => {
      query = inp.value;
      drawBody(page);
      if (!!query !== !!$('.search-tabs', page)) {
        render();
        const ni = $('#expSearch', page);
        if (ni) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); }
      }
    });
    const clr = $('#expClear', page);
    if (clr) clr.onclick = () => { query = ''; render(); };
    $$('[data-et]', page).forEach(b => b.onclick = () => { tab = b.dataset.et; render(); });
    drawBody(page);
  }

  function drawBody(page) {
    const body = $('#expBody', page);
    if (!body) return;
    const q = query.trim().toLowerCase();
    const posts = Store.data().posts;

    if (!q) {
      // Trending chips + Explore masonry grid
      const tags = Store.trendingTags().slice(0, 6);
      body.innerHTML = `
        <div class="row" style="gap:8px;padding:10px 12px 2px">
          <button class="btn btn-subtle btn-xs btn-pill" id="expDemoIG">${Ic('fliq', 13)} Comedy & India FLIQs</button>
          <button class="btn btn-subtle btn-xs btn-pill" id="expDemoX">${Ic('sparks', 12)} Civic & Political Sparks</button>
        </div>
        <div class="tiny muted" style="padding:6px 14px 2px"><b>${fmtNum(Store.COMMUNITY_STATS.totalUsers)}+</b> creators & members across 28 states & 8 UTs</div>
        ${tags.length ? `<div class="scroll-x" style="display:flex;gap:8px;padding:10px 12px">${tags.map(([t, c]) => `<button class="chip" data-pick-tag="${esc(t)}">${esc(t)} · ${c}</button>`).join('')}</div>` : ''}
        <div class="explore-grid">
          ${posts.map((p, i) => `<button class="explore-tile ${i % 9 === 2 ? 'tall' : ''}" data-open-post="${esc(p.id)}">
            ${artHTML(p, { w: 4, h: i % 9 === 2 ? 8 : 4, px: 300, hideLens: true })}
            ${p.kind === 'fliq' ? `<span class="tile-ic">${Ic('fliq', 18)}</span>` : ''}
          </button>`).join('')}
        </div>`;
      hydrate(body);
      $('#expDemoIG', body).onclick = () => DemoView.open('ig');
      $('#expDemoX', body).onclick = () => DemoView.open('x');
      $$('[data-pick-tag]', body).forEach(b => b.onclick = () => setQuery(b.dataset.pickTag));
      $$('[data-open-post]', body).forEach(b => b.onclick = () => HomeView.openPostDetail(b.dataset.openPost));
      return;
    }

    if (tab === 'accounts' || tab === 'top') {
      const users = Store.searchAccounts(q);
      const matchedPosts = tab === 'top' ? posts.filter(p => (p.caption || '').toLowerCase().includes(q) || (p.location || '').toLowerCase().includes(q)) : [];
      if (!users.length && !matchedPosts.length) {
        body.innerHTML = emptyState('search', 'No matches', `Nothing found for "${query}".`);
        return;
      }
      body.innerHTML = `
        ${users.map(u => `<button class="people-row" style="width:100%;text-align:left" data-open-user="${esc(u.id)}">
          ${avatarHTML(u, { size: 'md' })}
          <div class="who">
            <div class="u">${esc(u.username)} ${verifiedHTML(u, 13)}</div>
            <div class="s">${esc(u.name)} · ${fmtNum(Store.totalFollowers(u))} followers</div>
          </div>
          ${u.role === 'handler' ? `<span class="chip">Official</span>` : ''}
        </button>`).join('')}
        ${matchedPosts.length ? `<div class="explore-grid" style="margin-top:8px">${matchedPosts.map(p => `<button class="explore-tile" data-open-post="${esc(p.id)}">${artHTML(p, { w: 4, h: 4, px: 300, hideLens: true })}</button>`).join('')}</div>` : ''}`;
      hydrate(body);
      $$('[data-open-user]', body).forEach(b => b.onclick = () => ProfileView.open(b.dataset.openUser));
      $$('[data-open-post]', body).forEach(b => b.onclick = () => HomeView.openPostDetail(b.dataset.openPost));
      return;
    }

    if (tab === 'tags') {
      const clean = q.startsWith('#') ? q : '#' + q;
      const tagged = posts.filter(p => (p.caption || '').toLowerCase().includes(clean));
      body.innerHTML = tagged.length
        ? `<div style="padding:12px 14px;font-weight:800">${esc(clean)} <span class="muted tiny">${tagged.length} posts</span></div>
           <div class="explore-grid">${tagged.map(p => `<button class="explore-tile" data-open-post="${esc(p.id)}">${artHTML(p, { w: 4, h: 4, px: 300, hideLens: true })}</button>`).join('')}</div>`
        : emptyState('tag', 'No tag results', `No posts use ${clean} yet.`);
      hydrate(body);
      $$('[data-open-post]', body).forEach(b => b.onclick = () => HomeView.openPostDetail(b.dataset.openPost));
      return;
    }

    if (tab === 'sparks') {
      const sp = window.SparksStore ? SparksStore.data().sparks.filter(s => s.text.toLowerCase().includes(q)) : [];
      body.innerHTML = sp.length
        ? sp.map(s => {
            const u = SparksStore.getUser(s.userId);
            return `<button class="spark-card" style="width:100%;text-align:left" data-open-spark="${esc(s.id)}">
              <div class="spark-gutter">${avatarHTML(u, { size: 'sm' })}</div>
              <div class="spark-main">
                <div class="spark-who">${esc(u ? u.username : 'user')} ${verifiedHTML(u, 12)} ${s.category ? `<span class="source-pill">${esc(s.category)}</span>` : ''}</div>
                <div class="spark-text">${esc(s.text)}</div>
              </div>
            </button>`;
          }).join('')
        : emptyState('sparks', 'No sparks found', `Try searching another keyword.`);
      hydrate(body);
      $$('[data-open-spark]', body).forEach(b => b.onclick = () => SparksView.open(b.dataset.openSpark));
    }
  }

  function setQuery(q) {
    query = q || '';
    tab = q.startsWith('#') ? 'tags' : 'top';
    render();
  }

  window.ExploreView = { render, setQuery };
})();
