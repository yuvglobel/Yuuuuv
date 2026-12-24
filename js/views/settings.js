/* yuuuuv — Settings (Instagram-style monochrome categories) */
(function () {
  'use strict';
  const { $, $$, esc, el, copyText, verifiedHTML, artHTML, hydrate, toast, sheet, modal, openOverlay, closeOverlay, emptyState } = U;

  function open() {
    const me = Store.currentUser();
    if (!me) return;
    const ov = el(`<div class="overlay">
      <div class="overlay-head"><button class="icon-btn" data-close>${Ic('back', 24)}</button><h2>Settings and activity</h2></div>
      <div class="overlay-body" id="setBody"></div>
    </div>`);
    openOverlay(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);

    const draw = () => {
      const cur = Store.currentUser();
      const theme = Store.getTheme();
      const req = Store.myVerifyRequest();
      const body = $('#setBody', ov);
      body.innerHTML = `
        <div class="set-group">
          <div class="set-title">Your account</div>
          <div class="set-card">
            <button class="set-row" data-s="edit">${Ic('user', 20)}<div class="sr-txt"><b>Edit profile</b><small>@${esc(cur.username)} ${cur.verified ? '· Verified' : ''}</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="accounts">${Ic('switchAcct', 20)}<div class="sr-txt"><b>Switch / add accounts</b><small>${Store.deviceAccounts().length} account(s) on this device</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="password">${Ic('key', 20)}<div class="sr-txt"><b>Change password</b><small>Update your account password</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="qr">${Ic('qr', 20)}<div class="sr-txt"><b>Share profile QR</b><small>Download or copy your profile link</small></div>${Ic('chevron', 18)}</button>
          </div>
        </div>

        ${cur.role === 'handler' ? `
        <div class="set-group">
          <div class="set-title">Handler control · yuvindia</div>
          <div class="set-card">
            <button class="set-row" data-s="handler">${Ic('shield', 20)}<div class="sr-txt"><b>Handler Console</b><small>Search accounts & grant blue / gold / partner badges (${Store.pendingRequests().length} pending)</small></div>${Ic('chevron', 18)}</button>
          </div>
        </div>` : `
        <div class="set-group">
          <div class="set-title">Verification</div>
          <div class="set-card">
            <button class="set-row" data-s="verify">${Ic('verifiedOutline', 20)}<div class="sr-txt"><b>Request blue tick verification</b><small>${cur.verified ? 'Your account is verified ✓' : req && req.status === 'pending' ? 'Request pending review by @yuuuuvsupport' : 'Reviewed directly by @yuuuuvsupport'}</small></div>${Ic('chevron', 18)}</button>
          </div>
        </div>`}

        <div class="set-group">
          <div class="set-title">Appearance & Privacy</div>
          <div class="set-card">
            <button class="set-row" data-s="theme">${Ic(theme === 'dark' ? 'moon' : 'sun', 20)}<div class="sr-txt"><b>Theme (${theme === 'dark' ? 'Dark' : 'Light'})</b><small>Pure monochrome UI — chat themes live inside each chat</small></div><span class="toggle ${theme === 'dark' ? 'on' : ''}"></span></button>
            <button class="set-row" data-s="private">${Ic('lock', 20)}<div class="sr-txt"><b>Private account</b><small>Only approved followers see your posts</small></div><span class="toggle ${cur.isPrivate ? 'on' : ''}"></span></button>
          </div>
        </div>

        <div class="set-group">
          <div class="set-title">Your activity & Inbuilt Apps</div>
          <div class="set-card">
            <button class="set-row" data-s="saved">${Ic('bookmark', 20)}<div class="sr-txt"><b>Saved</b><small>${(cur.saved || []).length} posts</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="archive">${Ic('archive', 20)}<div class="sr-txt"><b>Archive</b><small>${(cur.archived || []).length} archived posts</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="demo">${Ic('globe', 20)}<div class="sr-txt"><b>India Hub (FLIQs & Sparks)</b><small>1.28M+ community · Comedy FLIQs & Civic Sparks</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="songs">${Ic('music', 20)}<div class="sr-txt"><b>All-India Songs Library</b><small>24 original Hindi, Punjabi, South, East & West tracks</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="sparks">${Ic('sparks', 20)}<div class="sr-txt"><b>Open Sparks app</b><small>Separate inbuilt app with its own accounts & data</small></div>${Ic('chevron', 18)}</button>
          </div>
        </div>

        <div class="set-group">
          <div class="set-title">Share & Install app</div>
          <div class="set-card">
            <button class="set-row" data-s="install">${Ic('phone', 20)}<div class="sr-txt"><b>Install yuuuuv on phone</b><small>Add to Home Screen for full-screen app mode</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="shareapp">${Ic('share', 20)}<div class="sr-txt"><b>Share yuuuuv app</b><small>Copy link to send to friends</small></div>${Ic('chevron', 18)}</button>
            <button class="set-row" data-s="reset">${Ic('trash', 20)}<div class="sr-txt"><b>Reset local app data</b><small>Restore default posts, chats & handler</small></div>${Ic('chevron', 18)}</button>
          </div>
        </div>

        <div class="set-group">
          <div class="set-card">
            <button class="set-row" data-s="logout">${Ic('logout', 20)}<div class="sr-txt"><b>Log out @${esc(cur.username)}</b></div></button>
          </div>
        </div>

        <div class="center" style="padding:26px 0 10px">
          <div class="tiny faint">from</div>
          <div class="bold" style="letter-spacing:.1em;font-size:15px">yuvindia</div>
          <div class="tiny faint" style="margin-top:4px">yuuuuv v1.0 · Monochrome Edition</div>
        </div>`;

      $$('[data-s]', body).forEach(b => b.onclick = () => handle(b.dataset.s, cur, draw, ov));
    };

    draw();
  }

  async function handle(action, cur, draw, ov) {
    if (action === 'edit') ProfileView.openEditProfile(draw);
    else if (action === 'accounts') U.openAccountSwitcherSheet();
    else if (action === 'qr') U.openQRProfile(cur);
    else if (action === 'handler') HandlerView.open();
    else if (action === 'demo') DemoView.open('ig');
    else if (action === 'songs') YuMusic.openPicker();
    else if (action === 'sparks') { closeOverlay(ov); SparksView.open(); }
    else if (action === 'theme') {
      Store.setTheme(Store.getTheme() === 'dark' ? 'light' : 'dark');
      draw();
      toast(`Switched to ${Store.getTheme()} theme`);
    } else if (action === 'private') {
      Store.updateProfile(cur.id, { isPrivate: !cur.isPrivate });
      draw();
    } else if (action === 'password') {
      openPasswordSheet(cur);
    } else if (action === 'verify') {
      openVerifyRequestSheet(cur, draw);
    } else if (action === 'saved') {
      openSavedOverlay(cur);
    } else if (action === 'archive') {
      openArchiveOverlay(cur);
    } else if (action === 'install') {
      if (window.App && App.triggerInstall()) return;
      modal({
        title: 'Install on your phone',
        text: 'On Android Chrome: tap ⋮ menu → "Install app" or "Add to Home screen". On iPhone Safari: tap Share → "Add to Home Screen". yuuuuv works full-screen & offline!',
        confirmText: 'Got it',
        cancelText: false
      });
    } else if (action === 'shareapp') {
      const url = location.href.split('#')[0];
      if (navigator.share) navigator.share({ title: 'yuuuuv', text: 'Join me on yuuuuv — from yuvindia', url }).catch(() => {});
      else { await copyText(url); toast('App link copied'); }
    } else if (action === 'reset') {
      const ok = await modal({ title: 'Reset all data?', text: 'This restores seed posts, chats, sparks and accounts on this device.', confirmText: 'Reset' });
      if (ok) { Store.resetAll(); U.closeAllOverlays(); AuthView.show(); }
    } else if (action === 'logout') {
      const ok = await modal({ title: `Log out @${cur.username}?`, text: 'You can log back in anytime.', confirmText: 'Log out' });
      if (ok) {
        Store.logoutCurrent();
        U.closeAllOverlays();
        if (Store.currentUser()) App.refreshAll();
        else AuthView.show();
      }
    }
  }

  function openPasswordSheet(cur) {
    const s = sheet({
      title: 'Change password',
      content: `
        <div class="field" style="margin-bottom:10px"><label>Current password</label><input class="input" id="pwOld" type="password"></div>
        <div class="field" style="margin-bottom:10px"><label>New password</label><input class="input" id="pwNew" type="password"></div>
        <div class="err-line" id="pwErr"></div>
        <button class="btn btn-primary btn-block" id="pwSave" style="margin-top:8px">Update password</button>`
    });
    $('#pwSave', s.body).onclick = () => {
      const r = Store.changePassword(cur.id, $('#pwOld', s.body).value, $('#pwNew', s.body).value);
      if (!r.ok) { $('#pwErr', s.body).textContent = r.err; return; }
      toast('Password updated');
      s.close();
    };
  }

  function openVerifyRequestSheet(cur, draw) {
    if (cur.verified) { toast('You are already verified!'); return; }
    const s = sheet({
      title: 'Request verification',
      content: `
        <div class="tiny muted" style="padding-bottom:10px">Requests go straight to the official handler <b>@yuuuuvsupport</b>.</div>
        <div class="field" style="margin-bottom:10px"><label>Category</label><input class="input" id="vrCat" value="${esc(cur.category || 'Creator')}" placeholder="Creator, Brand, Artist…"></div>
        <div class="field" style="margin-bottom:10px"><label>Why should your account be verified?</label><textarea class="input textarea" id="vrWhy" placeholder="Share links, role or notable work…"></textarea></div>
        <div class="err-line" id="vrErr"></div>
        <button class="btn btn-primary btn-block" id="vrSend" style="margin-top:8px">Submit request</button>`
    });
    $('#vrSend', s.body).onclick = () => {
      const r = Store.requestVerification($('#vrWhy', s.body).value, $('#vrCat', s.body).value);
      if (!r.ok) { $('#vrErr', s.body).textContent = r.err; return; }
      toast('Verification request sent');
      s.close();
      draw();
    };
  }

  function openSavedOverlay(cur) {
    const saved = (cur.saved || []).map(Store.getPost).filter(Boolean);
    const ov = el(`<div class="overlay">
      <div class="overlay-head"><button class="icon-btn" data-close>${Ic('back', 24)}</button><h2>Saved</h2></div>
      <div class="overlay-body">${saved.length ? `<div class="prof-grid">${saved.map(p => `<button class="prof-tile" data-p="${esc(p.id)}">${artHTML(p, { w: 3, h: 4, px: 300, hideLens: true })}</button>`).join('')}</div>` : emptyState('bookmark', 'No saved posts', 'Bookmark posts or FLIQs to find them here.')}</div>
    </div>`);
    openOverlay(ov);
    hydrate(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);
    $$('[data-p]', ov).forEach(b => b.onclick = () => HomeView.openPostDetail(b.dataset.p));
  }

  function openArchiveOverlay(cur) {
    const arch = (cur.archived || []).map(Store.getPost).filter(Boolean);
    const ov = el(`<div class="overlay">
      <div class="overlay-head"><button class="icon-btn" data-close>${Ic('back', 24)}</button><h2>Archive</h2></div>
      <div class="overlay-body">${arch.length ? `<div class="prof-grid">${arch.map(p => `<button class="prof-tile" data-p="${esc(p.id)}">${artHTML(p, { w: 3, h: 4, px: 300, hideLens: true })}</button>`).join('')}</div>` : emptyState('archive', 'Archive empty', 'Archived posts are hidden from your profile grid.')}</div>
    </div>`);
    openOverlay(ov);
    hydrate(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);
    $$('[data-p]', ov).forEach(b => b.onclick = () => HomeView.openPostDetail(b.dataset.p));
  }

  window.SettingsView = { open };
})();
