/* yuuuuv — India Hub (Pan-India Comedy FLIQs, Civic & Political Sparks, Creators Directory) */
(function () {
  'use strict';
  const { $, $$, esc, el, fmtNum, ago, haptic, verifiedHTML, avatarHTML, artHTML, hydrate, toast, openOverlay, closeOverlay, emptyState } = U;

  function open(initialTab) {
    let tab = initialTab || 'ig'; // 'ig' | 'x' | 'creators' | 'import' | 'log'
    let igFilter = 'all'; // 'all' | 'comedy' | 'fliq' | 'india'
    let spFilter = 'all'; // 'all' | 'civic' | 'comedy'

    const ov = el(`<div class="overlay">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('back', 24)}</button>
        <h2>${Ic('globe', 18)} India Hub</h2>
        <button class="btn btn-primary btn-xs btn-pill" id="dsRunNow">${Ic('sync', 12)} Refresh</button>
      </div>
      <div class="overlay-body" id="dsBody"></div>
    </div>`);
    openOverlay(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);

    const draw = () => {
      const st = FeedSync.getStatus();
      const body = $('#dsBody', ov);
      body.innerHTML = `
        <div class="handler-hero">
          <div class="hh-top">${Ic('sparkle', 18)} All-India Live Community</div>
          <div class="hh-sub">Comedy FLIQs, regional creators from 28 states & 8 UTs, and balanced civic & political Sparks with visual cards.</div>
          <div class="handler-stats">
            <div class="handler-stat"><b>${fmtNum(st.totalUsers)}+</b><span>Users</span></div>
            <div class="handler-stat"><b>${fmtNum(st.totalFliqs)}+</b><span>FLIQs</span></div>
            <div class="handler-stat"><b>${fmtNum(st.totalSparks)}+</b><span>Sparks</span></div>
          </div>
          <button class="set-row" id="dsToggleAuto" style="border-radius:10px;background:rgba(128,128,128,0.18);border:0;color:inherit;padding:10px 12px;margin-top:4px">
            <div class="sr-txt">
              <b>Daily auto-refresh</b>
              <small style="color:inherit;opacity:.78">${st.lastSyncTs ? 'Updated ' + ago(st.lastSyncTs) + ' ago' : 'Always fresh'}</small>
            </div>
            <span class="toggle ${st.autoDaily ? 'on' : ''}"></span>
          </button>
        </div>

        <div class="inbox-tabs scroll-x" data-no-swipe="1">
          <button class="inbox-tab ${tab === 'ig' ? 'active' : ''}" data-dt="ig">FLIQs</button>
          <button class="inbox-tab ${tab === 'x' ? 'active' : ''}" data-dt="x">Civic & Sparks</button>
          <button class="inbox-tab ${tab === 'creators' ? 'active' : ''}" data-dt="creators">Creators</button>
          <button class="inbox-tab ${tab === 'import' ? 'active' : ''}" data-dt="import">Publish</button>
          <button class="inbox-tab ${tab === 'log' ? 'active' : ''}" data-dt="log">Log</button>
        </div>
        <div id="dsContent"></div>`;

      $('#dsToggleAuto', body).onclick = () => {
        FeedSync.setAutoDaily(!st.autoDaily);
        toast(st.autoDaily ? 'Daily refresh paused' : 'Daily refresh enabled');
        draw();
      };
      $$('[data-dt]', body).forEach(b => b.onclick = () => { tab = b.dataset.dt; draw(); });

      const content = $('#dsContent', body);

      if (tab === 'ig') {
        const allItems = Store.data().posts.filter(p => p.source === 'creator_in' || p.kind === 'fliq');
        const posts = igFilter === 'comedy' ? allItems.filter(p => p.category === 'Comedy')
          : igFilter === 'fliq' ? allItems.filter(p => p.kind === 'fliq')
          : igFilter === 'india' ? allItems.filter(p => p.category !== 'Comedy')
          : allItems;

        content.innerHTML = `
          <div class="feed-mode-bar" style="padding:12px 14px 10px">
            <button class="mode-pill ${igFilter === 'all' ? 'active' : ''}" data-igf="all">All (${allItems.length})</button>
            <button class="mode-pill ${igFilter === 'comedy' ? 'active' : ''}" data-igf="comedy">Comedy</button>
            <button class="mode-pill ${igFilter === 'fliq' ? 'active' : ''}" data-igf="fliq">FLIQs</button>
            <button class="mode-pill ${igFilter === 'india' ? 'active' : ''}" data-igf="india">Across India</button>
          </div>
          ${posts.length ? `<div class="prof-grid">${posts.map(p => `<button class="prof-tile" data-ig-p="${esc(p.id)}">
            ${artHTML(p, { w: 3, h: 4, px: 300, hideLens: true })}
            <span class="tile-ic">${Ic(p.kind === 'fliq' ? 'fliq' : 'image', 15)}</span>
            <span class="demo-chip-ov">${esc(p.category || (p.kind === 'fliq' ? 'FLIQ' : 'INDIA'))}</span>
          </button>`).join('')}</div>` : emptyState('fliq', 'No FLIQs here yet', 'Tap Refresh above to load more comedy & India FLIQs.')}`;

        hydrate(content);
        $$('[data-igf]', content).forEach(b => b.onclick = () => { igFilter = b.dataset.igf; draw(); });
        $$('[data-ig-p]', content).forEach(b => b.onclick = () => {
          const p = Store.getPost(b.dataset.igP);
          if (p && p.kind === 'fliq') { closeOverlay(ov); App.goTo(1); ReelsView.focusPost(p.id); }
          else HomeView.openPostDetail(b.dataset.igP);
        });
      } else if (tab === 'x') {
        const allSparks = window.SparksStore ? SparksStore.data().sparks.filter(s => !s.parentId) : [];
        const list = spFilter === 'civic' ? allSparks.filter(s => s.category === 'Civic')
          : spFilter === 'comedy' ? allSparks.filter(s => s.category === 'Comedy')
          : allSparks;

        content.innerHTML = `
          <div class="row-between" style="padding:12px 14px 6px">
            <div class="feed-mode-bar" style="padding:0;flex:1">
              <button class="mode-pill ${spFilter === 'all' ? 'active' : ''}" data-spf="all">All</button>
              <button class="mode-pill ${spFilter === 'civic' ? 'active' : ''}" data-spf="civic">Civic & Politics</button>
              <button class="mode-pill ${spFilter === 'comedy' ? 'active' : ''}" data-spf="comedy">Comedy</button>
            </div>
            <button class="btn btn-primary btn-xs btn-pill" id="dsOpenSparks">Sparks →</button>
          </div>
          ${list.length ? list.map(s => {
            const u = SparksStore.getUser(s.userId);
            return `<button class="spark-card" style="width:100%;text-align:left" data-open-xs="${esc(s.id)}">
              <div class="spark-gutter">${avatarHTML(u, { size: 'sm' })}</div>
              <div class="spark-main">
                <div class="spark-who"><span>${esc(u ? u.username : 'user')}</span> ${verifiedHTML(u, 12)} <span class="source-pill">${esc(s.category || 'India')}</span> <span class="st">· ${ago(s.ts)}</span></div>
                <div class="spark-text" style="margin-bottom:6px">${esc(s.text)}</div>
                ${(s.mediaSrc || s.seed) ? `<div class="spark-media" style="margin-bottom:6px">${artHTML(s, { w: 16, h: 10, px: 440, hideLens: true })}</div>` : ''}
                <div class="tiny faint">${fmtNum(s.views || 0)} views · ${fmtNum(SparksStore.likeCount(s))} likes · ${fmtNum(SparksStore.resparkCount(s))} resparks</div>
              </div>
            </button>`;
          }).join('') : emptyState('sparks', 'No sparks here', 'Tap Refresh above to load more civic & comedy threads.')}`;

        hydrate(content);
        $('#dsOpenSparks', content).onclick = () => { closeOverlay(ov); SparksView.open(); };
        $$('[data-spf]', content).forEach(b => b.onclick = () => { spFilter = b.dataset.spf; draw(); });
        $$('[data-open-xs]', content).forEach(b => b.onclick = () => { closeOverlay(ov); SparksView.open(b.dataset.openXs); });
      } else if (tab === 'creators') {
        const users = Store.data().users
          .filter(u => u.role !== 'handler')
          .sort((a, b) => Store.totalFollowers(b) - Store.totalFollowers(a));
        content.innerHTML = `
          <div class="tiny bold muted" style="padding:12px 14px 4px;text-transform:uppercase;letter-spacing:.07em">Top India Creators (${fmtNum(st.totalUsers)}+ members)</div>
          ${users.map(u => `<button class="people-row" style="width:100%;text-align:left" data-cr-u="${esc(u.id)}">
            ${avatarHTML(u, { size: 'md', online: u.online })}
            <div class="who">
              <div class="u">${esc(u.username)} ${verifiedHTML(u, 13)} <span class="source-pill">${esc(u.category || 'Creator')}</span></div>
              <div class="s">${esc(u.name)} · ${fmtNum(Store.totalFollowers(u))} followers</div>
            </div>
            ${Ic('chevron', 16)}
          </button>`).join('')}`;
        hydrate(content);
        $$('[data-cr-u]', content).forEach(b => b.onclick = () => ProfileView.open(b.dataset.crU));
      } else if (tab === 'import') {
        content.innerHTML = `
          <div style="padding:14px;display:flex;flex-direction:column;gap:14px">
            <div class="set-card" style="padding:14px;display:flex;flex-direction:column;gap:10px">
              <div class="bold" style="display:flex;align-items:center;gap:6px">${Ic('fliq', 18)} Publish Creator FLIQ / Post</div>
              <input class="input" id="imIgUser" placeholder="Creator username (e.g. jaipur.comedy)">
              <div class="mode-seg" style="padding:0;border:0">
                <button class="active" data-im-kind="fliq">Comedy FLIQ</button>
                <button data-im-kind="post">India Post</button>
              </div>
              <input class="input" id="imIgTitle" placeholder="Poster headline (shown on image)">
              <textarea class="input textarea" id="imIgCap" placeholder="Caption, #hashtags…" style="min-height:70px"></textarea>
              <button class="btn btn-primary btn-block" id="imIgAdd">Publish to Feed</button>
            </div>

            <div class="set-card" style="padding:14px;display:flex;flex-direction:column;gap:10px">
              <div class="bold" style="display:flex;align-items:center;gap:6px">${Ic('sparks', 17)} Publish Civic / Comedy Spark</div>
              <input class="input" id="imXUser" placeholder="Handle (e.g. city_pulse)">
              <div class="mode-seg" style="padding:0;border:0">
                <button class="active" data-im-sp="civic">Civic / Politics</button>
                <button data-im-sp="comedy">Comedy</button>
              </div>
              <input class="input" id="imXTitle" placeholder="Card image headline">
              <textarea class="input textarea" id="imXText" placeholder="Spark text, #hashtags…" style="min-height:70px"></textarea>
              <button class="btn btn-primary btn-block" id="imXAdd">Publish to Sparks</button>
            </div>
          </div>`;

        let igKind = 'fliq';
        let spKind = 'civic';
        $$('[data-im-kind]', content).forEach(b => b.onclick = () => {
          igKind = b.dataset.imKind;
          $$('[data-im-kind]', content).forEach(x => x.classList.toggle('active', x.dataset.imKind === igKind));
        });
        $$('[data-im-sp]', content).forEach(b => b.onclick = () => {
          spKind = b.dataset.imSp;
          $$('[data-im-sp]', content).forEach(x => x.classList.toggle('active', x.dataset.imSp === spKind));
        });

        $('#imIgAdd', content).onclick = () => {
          const uname = Util.sanitizeUsername($('#imIgUser', content).value);
          const cap = $('#imIgCap', content).value.trim();
          const title = $('#imIgTitle', content).value.trim();
          if (uname.length < 3 || !cap) { toast('Enter username & caption'); return; }
          const u = Store.ensureDemoUser({ username: uname, name: uname, verified: 'blue', category: igKind === 'fliq' ? 'Comedy' : 'India' });
          Store.addDemoPost({
            userId: u.id, kind: igKind, category: igKind === 'fliq' ? 'Comedy' : 'India',
            artKind: igKind === 'fliq' ? 'comedy' : 'india', artTag: igKind === 'fliq' ? 'COMEDY FLIQ' : 'INDIA',
            artTitle: title || cap.slice(0, 48), caption: cap, seed: 'pub_' + Date.now()
          });
          toast(`Published ${igKind === 'fliq' ? 'FLIQ' : 'post'} as @${u.username}`);
          if (window.App) App.refreshAll();
          tab = 'ig'; draw();
        };

        $('#imXAdd', content).onclick = () => {
          const uname = Util.sanitizeUsername($('#imXUser', content).value);
          const txt = $('#imXText', content).value.trim();
          const title = $('#imXTitle', content).value.trim();
          if (uname.length < 3 || !txt) { toast('Enter handle & text'); return; }
          const u = SparksStore.ensureDemoUser({ username: uname, name: uname, verified: 'blue', category: spKind === 'civic' ? 'Civic' : 'Comedy' });
          SparksStore.createSpark({
            userId: u.id, category: spKind === 'civic' ? 'Civic' : 'Comedy', text: txt, source: 'creator_in',
            seed: spKind + '_' + Date.now(), artKind: spKind, artTag: spKind === 'civic' ? 'CIVIC PULSE' : 'COMEDY SPARK',
            artTitle: title || txt.slice(0, 52)
          });
          toast(`Published Spark as @${u.username}`);
          tab = 'x'; draw();
        };
      } else {
        content.innerHTML = st.history.length ? st.history.map(h => `
          <div class="notif-row">
            <span class="empty-ic" style="width:36px;height:36px;border:1px solid var(--border);border-radius:50%;display:flex;align-items:center;justify-content:center">${Ic('sync', 15)}</span>
            <div class="ntxt">
              <b>${esc(h.reason)}</b> — +${h.igAdded} FLIQs & posts, +${h.xAdded} Sparks
              <div class="ntime">${esc(h.day)} · ${ago(h.ts)} ago</div>
            </div>
          </div>`).join('') : emptyState('clock', 'No refresh history', 'Tap Refresh above to pull fresh posts.');
      }
    };

    $('#dsRunNow', ov).onclick = () => {
      const res = FeedSync.syncBatch({ igCount: 5, xCount: 5, reason: 'Live refresh' });
      haptic(12);
      toast(`Added +${res.igAdded} FLIQs & +${res.xAdded} Sparks`);
      if (window.App) App.refreshAll();
      draw();
    };

    draw();
  }

  window.DemoView = { open };
  window.IndiaHubView = window.DemoView;
})();
