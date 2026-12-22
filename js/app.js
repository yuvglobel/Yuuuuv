/* yuuuuv — App Bootstrap, Horizontal Slide Pager, Tab Bar & PWA Install */
(function () {
  'use strict';
  const { $, $$, avatarHTML, hydrate, toast, haptic } = U;

  // Pager index: 0 = Chats, 1 = Home (default), 2 = Search/Explore, 3 = FLIQ
  const PAGES = ['inbox', 'home', 'explore', 'reels'];
  let curIndex = 1;
  let deferredInstall = null;

  function renderTabbar() {
    const nav = $('#tabbar');
    const me = Store.currentUser();
    if (!nav || !me) return;
    nav.innerHTML = `
      <button class="tab ${curIndex === 1 ? 'active' : ''}" data-go="1" aria-label="Home">
        ${Ic(curIndex === 1 ? 'homeFill' : 'home', 24)}
      </button>
      <button class="tab ${curIndex === 2 ? 'active' : ''}" data-go="2" aria-label="Search">
        ${Ic(curIndex === 2 ? 'searchFill' : 'search', 24)}
      </button>
      <button class="tab" id="tabCreate" aria-label="Create">
        ${Ic('plusSq', 25)}
      </button>
      <button class="tab ${curIndex === 3 ? 'active' : ''}" data-go="3" aria-label="FLIQ">
        ${Ic(curIndex === 3 ? 'fliqFill' : 'fliq', 24)}
      </button>
      <button class="tab" id="tabProfile" aria-label="Profile">
        <span class="tab-av">${avatarHTML(me, { size: 'xs' })}</span>
      </button>`;
    hydrate(nav);

    $$('[data-go]', nav).forEach(b => b.onclick = () => goTo(Number(b.dataset.go)));
    $('#tabCreate', nav).onclick = () => CreateView.open('post');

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
      ProfileView.open(me.id);
    };
  }

  function goTo(index, instant) {
    index = Math.max(0, Math.min(PAGES.length - 1, index));
    curIndex = index;
    const pager = $('#pager');
    if (!pager) return;
    if (instant) pager.classList.add('dragging');
    pager.style.transform = `translate3d(${-index * 25}%, 0, 0)`;
    if (instant) { void pager.offsetWidth; pager.classList.remove('dragging'); }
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
      const basePct = -curIndex * 25;
      const deltaPct = (eff / w) * 25;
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
    InboxView.render();
    HomeView.render();
    ExploreView.render();
    ReelsView.render();
    renderTabbar();
  }

  function handleDeepLink() {
    const h = (location.hash || '').replace(/^#/, '');
    if (!h) return;
    if (h === 'fliq') goTo(3, true);
    else if (h === 'chats') goTo(0, true);
    else if (h === 'sparks') SparksView.open();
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

    // Animated boot splash: y -> yuuuuv, then fade cleanly into app or login
    const boot = $('#boot');
    setTimeout(() => {
      if (Store.currentUser()) {
        AuthView.hide();
        refreshAll();
        goTo(1, true);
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
