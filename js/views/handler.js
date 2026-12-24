/* yuuuuv — Handler Console (yuuuuvsupport: badges, password resets, account switching, Sparks control & Demo Sync) */
(function () {
  'use strict';
  const { $, $$, esc, el, fmtNum, ago, verifiedHTML, avatarHTML, hydrate, toast, sheet, modal, openOverlay, closeOverlay, emptyState, haptic } = U;

  let tab = 'accounts'; // 'accounts' | 'sparks' | 'requests' | 'demo' | 'log'
  let query = '';

  function open() {
    const me = Store.currentUser();
    if (!Store.isHandlerCapable()) { toast('Handler access only (@yuuuuvsupport)'); return; }

    const ov = el(`<div class="overlay">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('back', 24)}</button>
        <h2>${Ic('shield', 18)} Handler Console</h2>
        <span class="chip">@yuuuuvsupport</span>
      </div>
      <div class="overlay-body" id="handlerBody"></div>
    </div>`);
    openOverlay(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);

    const draw = () => {
      const d = Store.data();
      const sCount = window.SparksStore ? SparksStore.data().users.length : 0;
      const pending = Store.pendingRequests();
      const log = d.handlerLog || [];
      const body = $('#handlerBody', ov);
      body.innerHTML = `
        <div class="handler-hero">
          <div class="hh-top">${Ic('shield', 22)} Full Account Control · yuvindia</div>
          <div class="hh-sub">Manage all yuuuuv & separate Sparks accounts across the 1.28M+ community: grant/remove verification badges, reset passwords, suspend/restore, switch into ("use") accounts with audit logging, and refresh live India feeds.</div>
          <div class="handler-stats">
            <div class="handler-stat"><b>${fmtNum(Store.COMMUNITY_STATS.totalUsers)}+</b><span>India Users</span></div>
            <div class="handler-stat"><b>${d.users.length} / ${sCount}</b><span>Managed Accts</span></div>
            <div class="handler-stat"><b>${pending.length}</b><span>Pending</span></div>
          </div>
        </div>
        <div class="inbox-tabs scroll-x" data-no-swipe="1">
          <button class="inbox-tab ${tab === 'accounts' ? 'active' : ''}" data-ht="accounts">yuuuuv</button>
          <button class="inbox-tab ${tab === 'sparks' ? 'active' : ''}" data-ht="sparks">Sparks</button>
          <button class="inbox-tab ${tab === 'requests' ? 'active' : ''}" data-ht="requests">Req (${pending.length})</button>
          <button class="inbox-tab ${tab === 'demo' ? 'active' : ''}" data-ht="demo">India Hub</button>
          <button class="inbox-tab ${tab === 'log' ? 'active' : ''}" data-ht="log">Log</button>
        </div>
        <div id="handlerTab"></div>`;

      $$('[data-ht]', body).forEach(b => b.onclick = () => { tab = b.dataset.ht; draw(); });
      const target = $('#handlerTab', body);

      if (tab === 'accounts') {
        target.innerHTML = `
          <div style="padding:12px 14px 4px">
            <div class="searchbar">${Ic('search', 16)}<input id="hSearch" placeholder="Search yuuuuv accounts…" value="${esc(query)}"></div>
          </div>
          <div id="hList"></div>`;
        const renderList = () => {
          const users = Store.searchAccounts(query);
          const list = $('#hList', target);
          list.innerHTML = users.length ? users.map(u => `
            <div class="acct-card acct-card-v2" data-aid="${esc(u.id)}">
              <div class="row" style="width:100%">
                <button data-open-prof="${esc(u.id)}">${avatarHTML(u, { size: 'md' })}</button>
                <div class="who">
                  <div class="u">${esc(u.username)} ${verifiedHTML(u, 14)} ${u.category && u.role !== 'handler' ? `<span class="source-pill">${esc(u.category)}</span>` : ''} ${u.suspended ? `<span class="chip">Suspended</span>` : ''}</div>
                  <div class="s">${esc(u.name)} · ${fmtNum(Store.totalFollowers(u))} followers</div>
                  <div class="b">${u.role === 'handler' ? 'Official Handler · ' : ''}${u.verified ? u.verified + ' verified' : 'Unverified'}</div>
                </div>
              </div>
              <div class="acct-action-grid">
                <button class="btn btn-primary btn-xs" data-grant="blue">Blue ✓</button>
                <button class="btn btn-ghost btn-xs" data-grant="gold">Gold</button>
                <button class="btn btn-ghost btn-xs" data-grant="partner">Partner</button>
                ${u.verified ? `<button class="btn btn-outline btn-xs" data-grant="">Unverify</button>` : ''}
                <button class="btn btn-subtle btn-xs" data-reset-pw="${esc(u.id)}">${Ic('key', 12)} Password</button>
                ${u.id !== Store.currentId() ? `<button class="btn btn-subtle btn-xs" data-use-acct="${esc(u.id)}">${Ic('switchAcct', 12)} Use acct</button>` : ''}
                ${u.role !== 'handler' ? `<button class="btn btn-outline btn-xs" data-susp="${esc(u.id)}">${u.suspended ? 'Restore' : 'Suspend'}</button>` : ''}
              </div>
            </div>`).join('') : emptyState('search', 'No accounts found', 'Try another username.');
          hydrate(list);
          $$('[data-open-prof]', list).forEach(b => b.onclick = () => ProfileView.open(b.dataset.openProf));
          $$('[data-grant]', list).forEach(b => b.onclick = () => {
            const uid = b.closest('[data-aid]').dataset.aid;
            const badge = b.dataset.grant || null;
            Store.setBadge(uid, badge);
            haptic(10);
            toast(badge ? `Granted ${badge} badge` : 'Removed badge');
            renderList();
          });
          $$('[data-reset-pw]', list).forEach(b => b.onclick = () => openPasswordReset('yuuuuv', b.dataset.resetPw));
          $$('[data-use-acct]', list).forEach(b => b.onclick = () => {
            const uid = b.dataset.useAcct;
            const u = Store.getUser(uid);
            if (Store.impersonateUser(uid)) {
              closeOverlay(ov);
              App.refreshAll();
              App.goTo(0, true);
              toast(`Using @${u ? u.username : 'account'} (Handler mode)`);
            }
          });
          $$('[data-susp]', list).forEach(b => b.onclick = () => {
            const r = Store.adminToggleSuspend(b.dataset.susp);
            if (r.ok) { toast(r.suspended ? 'Account suspended' : 'Account restored'); renderList(); }
          });
        };
        renderList();
        $('#hSearch', target).addEventListener('input', (e) => { query = e.target.value; renderList(); });
      } else if (tab === 'sparks') {
        target.innerHTML = `
          <div style="padding:12px 14px 4px">
            <div class="searchbar">${Ic('search', 16)}<input id="hsSearch" placeholder="Search separate Sparks accounts…" value="${esc(query)}"></div>
          </div>
          <div id="hsList"></div>`;
        const renderSparksList = () => {
          const users = window.SparksStore ? SparksStore.searchAccounts(query) : [];
          const list = $('#hsList', target);
          list.innerHTML = users.length ? users.map(u => `
            <div class="acct-card acct-card-v2" data-said="${esc(u.id)}">
              <div class="row" style="width:100%">
                ${avatarHTML(u, { size: 'md' })}
                <div class="who">
                  <div class="u">@${esc(u.username)} ${verifiedHTML(u, 14)} <span class="source-pill">${esc(u.category || 'Sparks')}</span> ${u.suspended ? `<span class="chip">Suspended</span>` : ''}</div>
                  <div class="s">${esc(u.name)} · ${fmtNum(SparksStore.totalFollowers(u))} followers</div>
                </div>
              </div>
              <div class="acct-action-grid">
                <button class="btn btn-primary btn-xs" data-sgrant="blue">Blue ✓</button>
                <button class="btn btn-ghost btn-xs" data-sgrant="gold">Gold</button>
                ${u.verified ? `<button class="btn btn-outline btn-xs" data-sgrant="">Unverify</button>` : ''}
                <button class="btn btn-subtle btn-xs" data-sreset="${esc(u.id)}">${Ic('key', 12)} Password</button>
                <button class="btn btn-subtle btn-xs" data-suse="${esc(u.id)}">${Ic('switchAcct', 12)} Use in Sparks</button>
                <button class="btn btn-outline btn-xs" data-ssusp="${esc(u.id)}">${u.suspended ? 'Restore' : 'Suspend'}</button>
              </div>
            </div>`).join('') : emptyState('sparks', 'No Sparks accounts', 'Create or sync Sparks accounts first.');
          hydrate(list);
          $$('[data-sgrant]', list).forEach(b => b.onclick = () => {
            const uid = b.closest('[data-said]').dataset.said;
            SparksStore.adminSetBadge(uid, b.dataset.sgrant || null);
            toast('Updated Sparks badge');
            renderSparksList();
          });
          $$('[data-sreset]', list).forEach(b => b.onclick = () => openPasswordReset('sparks', b.dataset.sreset));
          $$('[data-suse]', list).forEach(b => b.onclick = () => {
            if (SparksStore.impersonateUser(b.dataset.suse)) {
              closeOverlay(ov);
              SparksView.open();
              toast('Opened Sparks account in handler mode');
            }
          });
          $$('[data-ssusp]', list).forEach(b => b.onclick = () => {
            const r = SparksStore.adminToggleSuspend(b.dataset.ssusp);
            if (r.ok) { toast(r.suspended ? 'Sparks account suspended' : 'Restored'); renderSparksList(); }
          });
        };
        renderSparksList();
        $('#hsSearch', target).addEventListener('input', (e) => { query = e.target.value; renderSparksList(); });
      } else if (tab === 'requests') {
        target.innerHTML = pending.length ? pending.map(r => {
          const u = Store.getUser(r.userId);
          if (!u) return '';
          return `<div class="acct-card" data-rid="${esc(r.id)}">
            ${avatarHTML(u, { size: 'md' })}
            <div class="who">
              <div class="u">${esc(u.username)} ${verifiedHTML(u, 13)}</div>
              <div class="s">${esc(r.category || 'Creator')} · ${ago(r.ts)}</div>
              <div class="b">${esc(r.reason || 'No note provided.')}</div>
            </div>
            <div class="acct-btns">
              <button class="btn btn-primary btn-xs" data-app="blue">Approve ✓</button>
              <button class="btn btn-ghost btn-xs" data-app="gold">Gold</button>
              <button class="btn btn-outline btn-xs" data-deny>Decline</button>
            </div>
          </div>`;
        }).join('') : emptyState('shield', 'No pending requests', 'Accounts requesting verification will appear here.');
        hydrate(target);
        $$('[data-app]', target).forEach(b => b.onclick = () => {
          Store.resolveRequest(b.closest('[data-rid]').dataset.rid, true, b.dataset.app);
          toast('Request approved');
          draw();
        });
        $$('[data-deny]', target).forEach(b => b.onclick = () => {
          Store.resolveRequest(b.closest('[data-rid]').dataset.rid, false);
          toast('Request declined');
          draw();
        });
      } else if (tab === 'demo') {
        const st = FeedSync.getStatus();
        target.innerHTML = `<div style="padding:14px;display:flex;flex-direction:column;gap:10px">
          <div class="set-card" style="padding:14px">
            <div class="bold" style="margin-bottom:4px">All-India Feed Controls</div>
            <div class="tiny muted" style="margin-bottom:10px">Community reach: ${fmtNum(st.totalUsers)}+ members across India.<br>FLIQs: ${st.igFliqs} loaded (${st.comedyCount} comedy) · Sparks: ${st.xTweets} loaded (${st.civicCount} civic & policy).</div>
            <button class="btn btn-primary btn-block" id="hdSyncNow">${Ic('sync', 15)} Refresh India Feed Now</button>
            <button class="btn btn-outline btn-block" id="hdOpenHub" style="margin-top:8px">Open India Hub →</button>
          </div>
        </div>`;
        $('#hdSyncNow', target).onclick = () => {
          const res = FeedSync.syncBatch({ igCount: 5, xCount: 5, reason: 'Handler refresh' });
          Store.logHandlerAction(null, `India feed refresh: +${res.igAdded} FLIQs, +${res.xAdded} Sparks`);
          toast(`Added +${res.igAdded} FLIQs & +${res.xAdded} Sparks`);
          if (window.App) App.refreshAll();
          draw();
        };
        $('#hdOpenHub', target).onclick = () => { closeOverlay(ov); DemoView.open('ig'); };
      } else {
        target.innerHTML = log.length ? log.map(entry => {
          const t = Store.getUser(entry.target);
          return `<div class="notif-row">
            ${avatarHTML(t, { size: 'sm' })}
            <div class="ntxt"><b>@${esc(t ? t.username : 'system')}</b> — ${esc(entry.action)} <div class="ntime">${ago(entry.ts)} ago</div></div>
          </div>`;
        }).join('') : emptyState('clock', 'No activity yet', 'Admin actions are recorded here.');
        hydrate(target);
      }
    };
    draw();
  }

  function openPasswordReset(scope, userId) {
    const u = scope === 'sparks' ? SparksStore.getUser(userId) : Store.getUser(userId);
    if (!u) return;
    const s = sheet({
      title: `Reset ${scope === 'sparks' ? 'Sparks' : 'yuuuuv'} password`,
      content: `
        <div class="tiny muted" style="padding-bottom:8px">Setting a new password for local account <b>@${esc(u.username)}</b>. This action is logged in the Handler audit log.</div>
        <div class="field" style="margin-bottom:10px"><label>New password</label><input class="input" id="hrPw" type="text" placeholder="Enter new password (min 4 chars)"></div>
        <div class="err-line" id="hrErr"></div>
        <button class="btn btn-primary btn-block" id="hrSave" style="margin-top:8px">Set New Password</button>`
    });
    $('#hrSave', s.body).onclick = () => {
      const val = $('#hrPw', s.body).value;
      const r = scope === 'sparks'
        ? SparksStore.adminResetPassword(userId, val)
        : Store.adminResetPassword(userId, val);
      if (!r.ok) { $('#hrErr', s.body).textContent = r.err; return; }
      toast(`Password updated for @${u.username}`);
      s.close();
    };
  }

  window.HandlerView = { open };
})();
