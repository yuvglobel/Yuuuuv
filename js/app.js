/* yuuuuv — App Bootstrap, Horizontal Slide Pager, Tab Bar & PWA Install */
(function () {
  'use strict';
  const { $, $$, avatarHTML, hydrate, toast, haptic } = U;

  // Pager index: 0 = Home, 1 = FLIQ, 2 = Chats, 3 = Search, 4 = Profile
  const PAGES = ['home', 'reels', 'inbox', 'explore', 'profile'];
  const STEP_PCT = 100 / PAGES.length; // 20%
  let curIndex = 0;
  let deferredInstall = null;

  function renderTabbar() {
    const nav = $('#tabbar');
    const me = Store.currentUser();
    if (!nav || !me) return;
    const unreadDm = Store.unreadChatCount();
    nav.innerHTML = `
      <button class="tab ${curIndex === 0 ? 'active' : ''}" data-go="0" aria-label="Home">
        ${Ic(curIndex === 0 ? 'homeFill' : 'home', 24)}
      </button>
      <button class="tab ${curIndex === 1 ? 'active' : ''}" data-go="1" aria-label="FLIQ">
        ${Ic(curIndex === 1 ? 'fliqFill' : 'fliq', 24)}
      </button>
      <button class="tab ${curIndex === 2 ? 'active' : ''}" data-go="2" aria-label="Chats" style="position:relative">
        ${Ic('dm', 23, curIndex === 2 ? 2.4 : 1.85)}
        ${unreadDm ? `<span class="icon-badge" style="top:8px;right:calc(50% - 17px)">${unreadDm > 9 ? '9+' : unreadDm}</span>` : ''}
      </button>
      <button class="tab ${curIndex === 3 ? 'active' : ''}" data-go="3" aria-label="Search">
        ${Ic(curIndex === 3 ? 'searchFill' : 'search', 24)}
      </button>
      <button class="tab ${curIndex === 4 ? 'active' : ''}" id="tabProfile" aria-label="Profile">
        <span class="tab-av" style="${curIndex === 4 ? 'box-shadow:0 0 0 2px var(--text)' : ''}">${avatarHTML(me, { size: 'xs' })}</span>
      </button>`;
    hydrate(nav);

    $$('[data-go]', nav).forEach(b => b.onclick = () => goTo(Number(b.dataset.go)));

    // Render handler impersonation banner if active
    const banner = $('#handlerBanner');
    const appRoot = $('#appRoot');
    if (banner) {
      if (Store.isImpersonating()) {
        banner.classList.remove('hidden');
        if (appRoot) appRoot.classList.add('has-handler-banner');
        banner.innerHTML = `<span>${Ic('shield', 13)} Handler mode · Using @${U.esc(me.username)}</span><button id="exitImpBtn">Return to @yuuuuvsupport</button>`;
        $('#exitImpBtn', banner).onclick = () => {
          Store.exitImpersonation();
          U.closeAllOverlays();
          refreshAll();
          toast('Returned to @yuuuuvsupport');
        };
      } else {
        banner.classList.add('hidden');
        if (appRoot) appRoot.classList.remove('has-handler-banner');
        banner.innerHTML = '';
      }
    }

    // Profile tap -> open profile; long-press -> instant multi-account switcher!
    const profBtn = $('#tabProfile', nav);
    let lpTimer = null, lpFired = false;
    profBtn.addEventListener('pointerdown', () => {
      lpFired = false;
      lpTimer = setTimeout(() => {
        lpFired = true;
        haptic(18);
        U.openAccountSwitcherSheet();
      }, 480);
    });
    const clearLP = () => { if (lpTimer) { clearTimeout(lpTimer); lpTimer = null; } };
    profBtn.addEventListener('pointerup', clearLP);
    profBtn.addEventListener('pointercancel', clearLP);
    profBtn.addEventListener('pointerleave', clearLP);
    profBtn.onclick = () => {
      if (lpFired) return;
      goTo(4);
    };
  }

  function goTo(index, instant) {
    index = Math.max(0, Math.min(PAGES.length - 1, index));
    curIndex = index;
    // Pause FLIQ music automatically when leaving FLIQ page
    if (index !== 1 && window.YuMusic && YuMusic.isPlaying()) {
      YuMusic.stop();
    }
    const pager = $('#pager');
    if (!pager) return;
    if (instant) pager.classList.add('dragging');
    pager.style.transform = `translate3d(${-index * STEP_PCT}%, 0, 0)`;
    if (instant) { void pager.offsetWidth; pager.classList.remove('dragging'); }
    if (index === 4 && window.ProfileView && ProfileView.renderInline) ProfileView.renderInline();
    renderTabbar();
  }

  /* ---------- Horizontal Swipe / Slide Pager (Touch + Mouse Pointer) ---------- */
  function initPagerSwipe() {
    const pager = $('#pager');
    if (!pager) return;
    let startX = 0, startY = 0, dx = 0, active = false, locked = null;

    const shouldIgnore = (target) => {
      if (!target) return true;
      if (target.closest('[data-no-swipe], input, textarea, select')) return true;
      return false;
    };

    pager.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || shouldIgnore(e.target)) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0;
      locked = null;
      active = true;
    }, { passive: true });

    pager.addEventListener('touchmove', (e) => {
      if (!active || e.touches.length !== 1) return;
      const mx = e.touches[0].clientX - startX;
      const my = e.touches[0].clientY - startY;
      if (locked === null) {
        if (Math.abs(mx) > 10 || Math.abs(my) > 10) {
          locked = Math.abs(mx) > Math.abs(my) * 1.25 ? 'h' : 'v';
          if (locked === 'h') pager.classList.add('dragging');
        }
      }
      if (locked !== 'h') return;
      dx = mx;
      const w = pager.parentElement.clientWidth || window.innerWidth;
      // Edge resistance
      let eff = dx;
      if ((curIndex === 0 && dx > 0) || (curIndex === PAGES.length - 1 && dx < 0)) eff = dx * 0.25;
      const basePct = -curIndex * STEP_PCT;
      const deltaPct = (eff / w) * STEP_PCT;
      pager.style.transform = `translate3d(${basePct + deltaPct}%, 0, 0)`;
    }, { passive: true });

    const endSwipe = () => {
      if (!active) return;
      active = false;
      pager.classList.remove('dragging');
      if (locked === 'h') {
        const w = pager.parentElement.clientWidth || window.innerWidth;
        const threshold = Math.min(82, w * 0.2);
        if (dx < -threshold && curIndex < PAGES.length - 1) goTo(curIndex + 1);
        else if (dx > threshold && curIndex > 0) goTo(curIndex - 1);
        else goTo(curIndex);
      }
      dx = 0;
      locked = null;
    };

    pager.addEventListener('touchend', endSwipe, { passive: true });
    pager.addEventListener('touchcancel', endSwipe, { passive: true });
  }

  function refreshAll() {
    if (!Store.currentUser()) return;
    HomeView.render();
    ReelsView.render();
    InboxView.render();
    ExploreView.render();
    if (window.ProfileView && ProfileView.renderInline) ProfileView.renderInline();
    renderTabbar();
  }

  function handleDeepLink() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h) return;
    if (h === 'fliq') goTo(1, true);
    else if (h === 'chats') goTo(2, true);
    else if (h === 'search') goTo(3, true);
    else if (h === 'profile') goTo(4, true);
    else if (h === 'sparks') SparksView.open();
    else if (h === 'demo' || h === 'india') DemoView.open('ig');
    else if (h.startsWith('user/')) {
      const u = Store.getByUsername(h.slice(5));
      if (u) ProfileView.open(u.id);
    } else if (h.startsWith('post/')) {
      const pid = h.slice(5);
      if (Store.getPost(pid)) HomeView.openPostDetail(pid);
    }
  }

  function registerSW() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstall = e;
    });
  }

  function triggerInstall() {
    if (!deferredInstall) return false;
    deferredInstall.prompt();
    deferredInstall.userChoice.then(() => { deferredInstall = null; });
    return true;
  }

  function init() {
    Store.setTheme(Store.getTheme());
    initPagerSwipe();
    registerSW();

    // Daily India feed refresh (populates Comedy FLIQs & Civic/Comedy Sparks)
    if (window.FeedSync) {
      const synced = FeedSync.autoCheckDaily();
      if (synced && (synced.igAdded || synced.xAdded)) {
        setTimeout(() => toast(`India feed updated: +${synced.igAdded} FLIQs & +${synced.xAdded} Sparks`), 2200);
      }
    }

    // Animated boot splash: y -> yuuuuv, then fade cleanly into app or login
    const boot = $('#boot');
    setTimeout(() => {
      if (Store.currentUser()) {
        AuthView.hide();
        refreshAll();
        goTo(0, true);
        handleDeepLink();
      } else {
        AuthView.show('login');
      }
      if (boot) {
        boot.classList.add('out');
        setTimeout(() => boot.remove(), 480);
      }
    }, 1750);
  }

  window.App = { init, goTo, refreshAll, renderTabbar, triggerInstall };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
