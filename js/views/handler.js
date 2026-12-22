/* yuuuuv — Handler Console (yuuuuvsupport only: search accounts & grant/remove badges) */
(function () {
  'use strict';
  const { $, $$, esc, el, fmtNum, ago, verifiedHTML, avatarHTML, hydrate, toast, openOverlay, closeOverlay, emptyState, haptic } = U;

  let tab = 'accounts';
  let query = '';

  function open() {
    const me = Store.currentUser();
    if (!me || me.role !== 'handler') { toast('Handler access only'); return; }

    const ov = el(`<div class="overlay">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('back', 24)}</button>
        <h2>${Ic('shield', 18)} Handler Console</h2>
        <span class="chip">@${esc(me.username)}</span>
      </div>
      <div class="overlay-body" id="handlerBody"></div>
    </div>`);
    openOverlay(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);

    const draw = () => {
      const d = Store.data();
      const verifiedCount = d.users.filter(u => u.verified).length;
      const pending = Store.pendingRequests();
      const log = d.handlerLog || [];
      const body = $('#handlerBody', ov);
      body.innerHTML = `
        <div class="handler-hero">
          <div class="hh-top">${Ic('shield', 22)} Verification control</div>
          <div class="hh-sub">Search any yuuuuv account to grant or remove Blue, Gold or Partner verification badges directly. Every change notifies the user and is logged below.</div>
          <div class="handler-stats">
            <div class="handler-stat"><b>${d.users.length}</b><span>Accounts</span></div>
            <div class="handler-stat"><b>${verifiedCount}</b><span>Verified</span></div>
            <div class="handler-stat"><b>${pending.length}</b><span>Pending</span></div>
          </div>
        </div>
        <div class="inbox-tabs">
          <button class="inbox-tab ${tab === 'accounts' ? 'active' : ''}" data-ht="accounts">Accounts</button>
          <button class="inbox-tab ${tab === 'requests' ? 'active' : ''}" data-ht="requests">Requests (${pending.length})</button>
          <button class="inbox-tab ${tab === 'log' ? 'active' : ''}" data-ht="log">Log (${log.length})</button>
        </div>
        <div id="handlerTab"></div>`;

      $$('[data-ht]', body).forEach(b => b.onclick = () => { tab = b.dataset.ht; draw(); });
      const target = $('#handlerTab', body);

      if (tab === 'accounts') {
        target.innerHTML = `
          <div style="padding:12px 14px 4px">
            <div class="searchbar">${Ic('search', 16)}<input id="hSearch" placeholder="Search accounts by @username or name…" value="${esc(query)}"></div>
          </div>
          <div id="hList"></div>`;
        const renderList = () => {
          const users = Store.searchAccounts(query).filter(u => u.id !== me.id);
          const list = $('#hList', target);
          list.innerHTML = users.length ? users.map(u => `
            <div class="acct-card" data-aid="${esc(u.id)}">
              <button data-open-prof="${esc(u.id)}">${avatarHTML(u, { size: 'md' })}</button>
              <div class="who">
                <div class="u">${esc(u.username)} ${verifiedHTML(u, 14)}</div>
                <div class="s">${esc(u.name)} · ${fmtNum(u.followers.length)} followers</div>
                <div class="b">${u.verified ? (u.verified === 'gold' ? 'Gold verified' : u.verified === 'partner' ? 'yuvindia partner' : 'Blue verified') : 'Unverified'}</div>
              </div>
              <div class="acct-btns">
                <button class="btn btn-primary btn-xs" data-grant="blue">Blue ✓</button>
                <button class="btn btn-ghost btn-xs" data-grant="gold">Gold</button>
                <button class="btn btn-ghost btn-xs" data-grant="partner">Partner</button>
                ${u.verified ? `<button class="btn btn-outline btn-xs" data-grant="">Remove</button>` : ''}
              </div>
            </div>`).join('') : emptyState('search', 'No accounts found', 'Try another username.');
          hydrate(list);
          $$('[data-open-prof]', list).forEach(b => b.onclick = () => ProfileView.open(b.dataset.openProf));
          $$('[data-grant]', list).forEach(b => b.onclick = () => {
            const uid = b.closest('[data-aid]').dataset.aid;
            const badge = b.dataset.grant || null;
            Store.setBadge(uid, badge);
            haptic(12);
            toast(badge ? `Granted ${badge} badge` : 'Removed badge');
            renderList();
            const stats = $$('.handler-stat b', ov);
            if (stats[1]) stats[1].textContent = Store.data().users.filter(x => x.verified).length;
            if (stats[2]) stats[2].textContent = Store.pendingRequests().length;
          });
        };
        renderList();
        $('#hSearch', target).addEventListener('input', (e) => { query = e.target.value; renderList(); });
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
          toast('Request approved & badge granted');
          draw();
        });
        $$('[data-deny]', target).forEach(b => b.onclick = () => {
          Store.resolveRequest(b.closest('[data-rid]').dataset.rid, false);
          toast('Request declined');
          draw();
        });
      } else {
        target.innerHTML = log.length ? log.map(entry => {
          const t = Store.getUser(entry.target);
          return `<div class="notif-row">
            ${avatarHTML(t, { size: 'sm' })}
            <div class="ntxt"><b>@${esc(t ? t.username : 'account')}</b> — ${esc(entry.action)} <div class="ntime">${ago(entry.ts)} ago</div></div>
          </div>`;
        }).join('') : emptyState('clock', 'No activity yet', 'Badge grants and removals are recorded here.');
        hydrate(target);
      }
    };
    draw();
  }

  window.HandlerView = { open };
})();
