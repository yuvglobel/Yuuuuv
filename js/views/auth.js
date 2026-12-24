/* yuuuuv — Auth: Instagram-style Monochrome Login, Signup & Multi-Account Switcher */
(function () {
  'use strict';
  const { $, $$, esc, verifiedHTML, avatarHTML, hydrate, toast, modal, haptic } = U;

  let mode = 'login'; // 'login' | 'signup' | 'switcher'

  function show(targetMode) {
    mode = targetMode || 'login';
    $('#authRoot').classList.remove('hidden');
    $('#appRoot').classList.add('hidden');
    U.closeAllOverlays();
    if (window.SparksView) SparksView.close();
    draw();
  }

  function hide() {
    $('#authRoot').classList.add('hidden');
    $('#appRoot').classList.remove('hidden');
  }

  function openSwitcher() {
    show('switcher');
  }

  function draw() {
    const root = $('#authRoot');
    const accounts = Store.deviceAccounts();
    const theme = Store.getTheme();

    if (mode === 'switcher') {
      root.innerHTML = `<div class="auth-wrap">
        <button class="icon-btn auth-theme-toggle" id="auTheme" aria-label="Toggle theme">${Ic(theme === 'dark' ? 'sun' : 'moon', 20)}</button>
        <div>
          <div class="auth-lang">yuuuuv accounts</div>
          <div class="auth-hero" style="padding:12px 0 20px">
            <div class="auth-logo-mark">y</div>
            <div class="auth-wordmark" style="font-size:28px">Switch account</div>
            <div class="auth-tag">Manage multiple accounts seamlessly on this device</div>
          </div>
          <div style="border:1px solid var(--border);border-radius:16px;overflow:hidden;background:var(--surface)">
            ${accounts.length ? accounts.map(u => `<button class="people-row" style="width:100%;text-align:left;border-bottom:1px solid var(--border-soft)" data-pick="${esc(u.id)}">
              ${avatarHTML(u, { size: 'md' })}
              <div class="who">
                <div class="u">${esc(u.username)} ${verifiedHTML(u, 13)}</div>
                <div class="s">${esc(u.name)}${u.role === 'handler' ? ' · Handler' : ''}</div>
              </div>
              ${u.id === Store.currentId() ? `<span class="chip inv">Active</span>` : `<span class="tiny muted" data-rm="${esc(u.id)}">Remove</span>`}
            </button>`).join('') : `<div class="center muted sm" style="padding:20px">No saved accounts yet.</div>`}
          </div>
          <div style="display:flex;flex-direction:column;gap:10px;margin-top:16px">
            <button class="btn btn-primary btn-block" id="swLogin">Log into another account</button>
            <button class="btn btn-outline btn-block" id="swSignup">Create new account</button>
            ${Store.currentUser() ? `<button class="btn btn-subtle btn-block" id="swBack">Back to yuuuuv</button>` : ''}
          </div>
        </div>
        <div class="auth-bottom">
          <div class="auth-from"><small>from</small><b>yuvindia</b></div>
        </div>
      </div>`;
      hydrate(root);
      $('#auTheme', root).onclick = () => { Store.setTheme(Store.getTheme() === 'dark' ? 'light' : 'dark'); draw(); };
      $$('[data-pick]', root).forEach(b => b.onclick = (e) => {
        if (e.target.closest('[data-rm]')) return;
        Store.switchAccount(b.dataset.pick);
        hide();
        App.refreshAll();
      });
      $$('[data-rm]', root).forEach(b => b.onclick = (e) => {
        e.stopPropagation();
        Store.removeAccount(b.dataset.rm);
        draw();
      });
      $('#swLogin', root).onclick = () => { mode = 'login'; draw(); };
      $('#swSignup', root).onclick = () => { mode = 'signup'; draw(); };
      const back = $('#swBack', root);
      if (back) back.onclick = () => hide();
      return;
    }

    root.innerHTML = `<div class="auth-wrap">
      <button class="icon-btn auth-theme-toggle" id="auTheme" aria-label="Toggle theme">${Ic(theme === 'dark' ? 'sun' : 'moon', 20)}</button>
      <div>
        <div class="auth-lang">English (India)</div>
        <div class="auth-hero">
          <div class="auth-logo-mark">y</div>
          <div class="auth-wordmark">yuuuuv</div>
          <div class="auth-tag">Posts, FLIQ reels, Sparks threads & themed chats.</div>
        </div>
        <form class="auth-form" id="auForm" autocomplete="on">
          <input class="input" id="auUser" placeholder="Username" autocapitalize="none" spellcheck="false" autocomplete="username" maxlength="24">
          ${mode === 'signup' ? `<input class="input" id="auName" placeholder="Full name" autocomplete="name" maxlength="50">` : ''}
          ${mode === 'signup' ? `<input class="input" id="auEmail" type="email" placeholder="Email (optional)" autocomplete="email">` : ''}
          <div class="input-wrap">
            <input class="input" id="auPass" type="password" placeholder="Password" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}">
            <button class="input-eye" id="auEye" type="button" aria-label="Show password">${Ic('eye', 19)}</button>
          </div>
          ${mode === 'signup' ? `<input class="input" id="auPass2" type="password" placeholder="Confirm password" autocomplete="new-password">` : ''}
          <div class="err-line" id="auErr"></div>
          <button class="btn btn-primary btn-block" id="auSubmit" type="submit">${mode === 'login' ? 'Log in' : 'Create account'}</button>
          ${mode === 'login' ? `<button type="button" class="auth-forgot" id="auForgot">Forgot password?</button>` : ''}
        </form>
        ${accounts.length && mode === 'login' ? `<div class="auth-divider">or</div>
          <button class="btn btn-subtle btn-block" id="auSaved">${Ic('users', 17)} Saved accounts (${accounts.length})</button>` : ''}
      </div>
      <div class="auth-bottom">
        <button class="btn btn-outline btn-block auth-create" id="auSwitch">${mode === 'login' ? 'Create new account' : 'Already have an account? Log in'}</button>
        ${mode === 'signup' ? `<div class="auth-legal">Create unlimited accounts on this device and switch anytime from Profile or Settings.</div>` : ''}
        <div class="auth-from"><small>from</small><b>yuvindia</b></div>
      </div>
    </div>`;

    hydrate(root);
    $('#auTheme', root).onclick = () => { Store.setTheme(Store.getTheme() === 'dark' ? 'light' : 'dark'); draw(); };
    const pass = $('#auPass', root);
    $('#auEye', root).onclick = () => {
      const showPw = pass.type === 'password';
      pass.type = showPw ? 'text' : 'password';
      $('#auEye', root).innerHTML = Ic(showPw ? 'eyeOff' : 'eye', 19);
    };
    $('#auSwitch', root).onclick = () => { mode = mode === 'login' ? 'signup' : 'login'; draw(); };
    const savedBtn = $('#auSaved', root);
    if (savedBtn) savedBtn.onclick = () => { mode = 'switcher'; draw(); };
    const forgot = $('#auForgot', root);
    if (forgot) forgot.onclick = () => {
      modal({
        title: 'Forgot password?',
        text: 'Accounts are stored privately on this device. Contact @yuuuuvsupport inside yuuuuv or create a new account.',
        confirmText: 'OK',
        cancelText: false
      });
    };

    $('#auForm', root).addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('#auErr', root);
      const u = $('#auUser', root).value.trim();
      const p = pass.value;
      if (mode === 'login') {
        const r = Store.login(u, p);
        if (!r.ok) { err.textContent = r.err; haptic(18); return; }
      } else {
        const p2 = $('#auPass2', root).value;
        if (p !== p2) { err.textContent = 'Passwords do not match.'; return; }
        const r = Store.register({
          username: u,
          name: $('#auName', root).value,
          email: $('#auEmail', root).value,
          password: p
        });
        if (!r.ok) { err.textContent = r.err; haptic(18); return; }
        toast('Welcome to yuuuuv!');
      }
      hide();
      App.refreshAll();
      App.goTo(0, true);
    });
  }

  window.AuthView = { show, hide, openSwitcher };
})();
