/* yuuuuv — Separate Inbuilt Sparks App Store (Independent Accounts, India Civic & Comedy Feeds) */
(function () {
  'use strict';

  const KEY = 'yuuuuv.sparks.data.v4';
  const SESSION_KEY = 'yuuuuv.sparks.session.v4';

  const COMMUNITY_STATS = {
    totalUsers: 1284650,
    totalSparks: 9410200,
    topics: 140
  };

  function uid(p) {
    return (p || 'sp') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }
  function hashPass(s) {
    let h = 5381;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return 'sh_' + (h >>> 0).toString(36);
  }

  let D = null;
  let S = null;

  function seed() {
    const T = Date.now();
    const MIN = 60e3, HR = 3600e3, DAY = 86400e3;
    const users = [];
    const mk = (u) => {
      const obj = Object.assign({
        id: uid('su'),
        username: u.username,
        name: u.name || u.username,
        email: u.email || '',
        password: hashPass(u.password || 'sparks1234'),
        bio: u.bio || '',
        link: u.link || '',
        location: u.location || 'India',
        category: u.category || 'Creator',
        verified: u.verified || null,
        source: u.source || 'native',
        originHandle: u.originHandle || ('@' + u.username),
        avatarSeed: u.avatarSeed || ('sx_' + u.username),
        photo: null,
        baseFollowers: u.baseFollowers || (140000 + Math.floor(Math.random() * 2400000)),
        baseFollowing: u.baseFollowing || (90 + Math.floor(Math.random() * 340)),
        followers: [],
        following: [],
        saved: [],
        suspended: false,
        joinDate: T - (u.ageDays || 260) * DAY
      }, u);
      obj.password = hashPass(u.password || 'sparks1234');
      users.push(obj);
      return obj;
    };

    const main = mk({
      username: 'yuvindia.pulse',
      name: 'India Pulse',
      password: 'sparks1234',
      bio: 'Pan-India threads, daily civic updates, comedy banter & creator highlights.',
      link: 'yuvindia.in',
      category: 'India Hub',
      verified: 'partner',
      source: 'native',
      baseFollowers: 1284650,
      baseFollowing: 112,
      ageDays: 420
    });

    const indiaCreators = [
      { username: 'bharat.civic', name: 'Bharat Civic Desk', verified: 'gold', source: 'creator_in', category: 'Politics & Policy', bio: 'Non-partisan Indian policy explainers, Parliament briefs & voter literacy.', location: 'New Delhi, IN', baseFollowers: 2480000 },
      { username: 'policy.brief', name: 'Policy Brief IN', verified: 'blue', source: 'creator_in', category: 'Economy & Budget', bio: 'Tracking Union Budget, RBI cues, infrastructure & state reforms in simple threads.', location: 'Mumbai, IN', baseFollowers: 1320000 },
      { username: 'parliament.watch', name: 'Parliament Watch', verified: 'gold', source: 'creator_in', category: 'Public Affairs', bio: 'Bills, committee updates & balanced summaries from every session.', location: 'New Delhi, IN', baseFollowers: 1840000 },
      { username: 'urban.india', name: 'Urban India Notes', verified: 'blue', source: 'creator_in', category: 'Civic & Cities', bio: 'Metros, water planning, footpaths & governance across 28 Indian states.', location: 'Bengaluru, IN', baseFollowers: 742000 },
      { username: 'comedy.thread', name: 'Comedy Thread IN', verified: 'blue', source: 'creator_in', category: 'Comedy', bio: 'Daily desi punchlines, relatable office chaos & weekend standup threads.', location: 'Mumbai, IN', baseFollowers: 3150000 },
      { username: 'desimemes.in', name: 'Desi Banter', verified: 'blue', source: 'creator_in', category: 'Comedy', bio: 'Chai-time sarcasm, cricket reactions & hostel nostalgia.', location: 'Indore, IN', baseFollowers: 2790000 },
      { username: 'techpulse_in', name: 'TechPulse India', verified: 'gold', source: 'creator_in', category: 'Tech', bio: 'Startups, AI tools, gadgets & Indian digital infrastructure.', location: 'Bengaluru, IN', baseFollowers: 1620000 },
      { username: 'cricketdaily', name: 'Cricket Daily', verified: 'blue', source: 'creator_in', category: 'Sports', bio: 'Match analytics, over-by-over reactions & classic memories.', location: 'India', baseFollowers: 4210000 },
      { username: 'cinema_talk', name: 'Cinema Talk', verified: 'blue', source: 'creator_in', category: 'Cinema', bio: 'Hindi, Tamil, Telugu, Malayalam & indie film conversations.', location: 'Hyderabad, IN', baseFollowers: 1980000 },
      { username: 'space_brief', name: 'Space Brief IN', verified: 'gold', source: 'creator_in', category: 'Science', bio: 'Launches, missions, astronomy & deep-sky snapshots.', location: 'Sriharikota, IN', baseFollowers: 1540000 }
    ];
    indiaCreators.forEach(c => mk(c));

    users.forEach((u, i) => {
      users.forEach((t, j) => {
        if (i !== j && (i + j) % 2 === 0) {
          u.following.push(t.id);
          t.followers.push(u.id);
        }
      });
    });

    const today = new Date().toISOString().slice(0, 10);
    const s1 = uid('st');
    const s2 = uid('st');
    const s3 = uid('st');

    const sparks = [
      {
        id: s1,
        userId: users[1].id,
        category: 'Civic',
        text: 'India’s local city budgets matter as much as national headlines — drainage, bus fleets & public parks are decided at the municipal ward level. Should ward council meetings be live-streamed in every city? #India #Civic #Policy',
        mediaSrc: null, seed: 'pol_civic1',
        artKind: 'civic', artTag: 'CIVIC PULSE', artTitle: 'Should Every City Live-Stream Ward Meetings?', artSub: 'Local governance • Transparent budgets • 28 states',
        parentId: null, quoteId: null, source: 'creator_in', originDay: today,
        likes: [users[0].id, users[2].id, users[3].id, users[4].id],
        resparks: [users[2].id, users[4].id],
        baseLikes: 84200, baseResparks: 19400,
        views: 1840000,
        poll: {
          options: [
            { text: 'Yes, full transparency', votes: [users[0].id, users[2].id, users[4].id] },
            { text: 'Publish summaries only', votes: [users[3].id] }
          ]
        },
        ts: T - 1 * HR
      },
      {
        id: uid('st'),
        userId: users[4].id,
        category: 'Civic',
        text: '100%. Citizens engage way more when road tenders and park timelines are visible right on their phones.',
        mediaSrc: null, seed: null, parentId: s1, quoteId: null,
        source: 'creator_in', originDay: today,
        likes: [users[1].id, users[0].id], resparks: [], baseLikes: 6400, baseResparks: 920,
        views: 192000, ts: T - 42 * MIN
      },
      {
        id: s2,
        userId: users[5].id,
        category: 'Comedy',
        text: 'Every Indian dad saying "we’ll leave at 6 AM sharp" actually means standing near the gate with a suitcase at 4:45 AM questioning everyone’s life choices. #Comedy #India #Relatable',
        mediaSrc: './assets/media/comedy_stage.jpg', seed: 'com_sp1',
        artKind: 'comedy', artTag: 'COMEDY • INDIA', artTitle: '“We leave at 6 AM sharp”', artSub: 'Translation: Ready at 4:45 AM with full stress',
        parentId: null, quoteId: null, source: 'creator_in', originDay: today,
        likes: [users[0].id, users[6].id, users[8].id, users[9].id],
        resparks: [users[6].id, users[9].id],
        baseLikes: 146500, baseResparks: 38200,
        views: 3120000,
        ts: T - 2 * HR
      },
      {
        id: s3,
        userId: users[2].id,
        category: 'Civic',
        text: 'Big economic question this quarter: how fast can UPI-style public digital rails transform healthcare records and farm logistics across Tier-2 & Tier-3 towns? #Economy #DigitalIndia #Policy',
        mediaSrc: null, seed: 'pol_econ2',
        artKind: 'civic', artTag: 'ECONOMY BRIEF', artTitle: 'Next Digital Wave: Health & Agri Rails', artSub: 'Beyond payments • Tier-2 & Tier-3 growth outlook',
        parentId: null, quoteId: null, source: 'creator_in', originDay: today,
        likes: [users[0].id, users[1].id, users[7].id],
        resparks: [users[1].id, users[7].id],
        baseLikes: 59800, baseResparks: 12700,
        views: 1420000,
        ts: T - 3 * HR
      },
      {
        id: uid('st'),
        userId: users[3].id,
        category: 'Civic',
        text: 'Session tracker: Clean-air funding, EV charging corridors, and rural broadband expansion are the top 3 bipartisan debates getting spotlight across states this month. #Parliament #India #Infrastructure',
        mediaSrc: null, seed: 'pol_parl3',
        artKind: 'civic', artTag: 'PUBLIC AFFAIRS', artTitle: 'Top 3 National Debates This Month', artSub: 'Clean Air • EV Corridors • Rural Broadband',
        parentId: null, quoteId: null, source: 'creator_in', originDay: today,
        likes: [users[0].id, users[1].id, users[2].id, users[4].id],
        resparks: [users[1].id, users[4].id],
        baseLikes: 71300, baseResparks: 16400,
        views: 1690000,
        poll: {
          options: [
            { text: 'Clean air & transit first', votes: [users[0].id, users[4].id] },
            { text: 'Jobs & broadband first', votes: [users[1].id, users[2].id] }
          ]
        },
        ts: T - 5 * HR
      },
      {
        id: uid('st'),
        userId: users[6].id,
        category: 'Comedy',
        text: 'Boss: "Quick 5-minute sync?"\n\nMe: cancels lunch, evening chai, and 3 weekend plans. #Comedy #OfficeLife #India',
        mediaSrc: null, seed: 'com_sp2',
        artKind: 'comedy', artTag: 'OFFICE HUMOR', artTitle: '“Quick 5-Minute Sync”', artSub: 'Longest 5 minutes known to humanity',
        parentId: null, quoteId: null, source: 'creator_in', originDay: today,
        likes: [users[0].id, users[5].id, users[8].id],
        resparks: [users[5].id],
        baseLikes: 118400, baseResparks: 29100,
        views: 2560000,
        ts: T - 6 * HR
      },
      {
        id: uid('st'),
        userId: users[8].id,
        category: 'Sports',
        text: 'Day-night Test matches under stadium lights hit a completely different energy level across India. Pick your favorite iconic venue! #Cricket #India',
        mediaSrc: null, seed: 'sp_cricket1',
        artKind: 'india', artTag: 'CRICKET INDIA', artTitle: 'Best Stadium Atmosphere Under Lights?', artSub: 'Kolkata • Mumbai • Ahmedabad • Chennai',
        parentId: null, quoteId: null, source: 'creator_in', originDay: today,
        likes: [users[1].id, users[5].id, users[9].id],
        resparks: [users[5].id],
        baseLikes: 95200, baseResparks: 21300,
        views: 2180000,
        ts: T - 8 * HR
      },
      {
        id: uid('st'),
        userId: main.id,
        category: 'India',
        text: '1.28M+ voices across 28 states & 8 UTs — from late-night comedy punchlines to balanced civic discussions. Drop what’s trending in your city today! #India #Sparks #yuuuuv',
        mediaSrc: './assets/media/mumbai_sunset.jpg', seed: 'in_welcome1',
        artKind: 'india', artTag: 'ALL INDIA', artTitle: '1.28M+ Voices Across India', artSub: 'Comedy • Civic Pulse • Sports • Cinema • Tech',
        parentId: null, quoteId: null, source: 'native', originDay: today,
        likes: [users[1].id, users[4].id, users[5].id, users[7].id],
        resparks: [users[1].id, users[5].id],
        baseLikes: 162400, baseResparks: 41200,
        views: 4210000,
        ts: T - 4 * HR
      }
    ];

    const notifications = [
      { id: uid('sn'), to: main.id, from: users[1].id, type: 'like', text: 'liked your spark.', refId: sparks[sparks.length - 1].id, ts: T - 22 * MIN, read: false },
      { id: uid('sn'), to: main.id, from: users[5].id, type: 'follow', text: 'started following you on Sparks.', refId: users[5].id, ts: T - 2 * HR, read: false }
    ];

    return { users, sparks, notifications };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      D = raw ? JSON.parse(raw) : seed();
    } catch (_) {
      D = seed();
    }
    try {
      const sr = localStorage.getItem(SESSION_KEY);
      S = sr ? JSON.parse(sr) : { currentId: null, accounts: [], handlerReturnId: null };
    } catch (_) {
      S = { currentId: null, accounts: [], handlerReturnId: null };
    }
    if (!D || !Array.isArray(D.users) || !D.users.length) {
      D = seed();
      save();
    }
    D.users.forEach(u => {
      if (typeof u.suspended !== 'boolean') u.suspended = false;
      if (!u.source) u.source = 'native';
      if (typeof u.baseFollowers !== 'number') u.baseFollowers = 0;
      if (typeof u.baseFollowing !== 'number') u.baseFollowing = 0;
      if (!Array.isArray(u.saved)) u.saved = [];
      if (!Array.isArray(u.followers)) u.followers = [];
      if (!Array.isArray(u.following)) u.following = [];
    });
    if (!Array.isArray(D.sparks)) D.sparks = [];
    if (!Array.isArray(D.notifications)) D.notifications = [];
    if (!Array.isArray(S.accounts)) S.accounts = [];
    if (typeof S.handlerReturnId === 'undefined') S.handlerReturnId = null;

    if (!S.currentId && D.users.length) {
      const g = D.users.find(u => u.username === 'yuvindia.pulse') || D.users[0];
      S.currentId = g.id;
      if (!S.accounts.includes(g.id)) S.accounts.push(g.id);
      saveSession();
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(D)); } catch (e) { console.warn('Sparks storage quota reached', e); }
  }
  function saveSession() {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(S)); } catch (_) {}
  }

  function resetAll() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(SESSION_KEY);
    load();
    save();
    saveSession();
  }

  function currentId() { return S.currentId; }
  function currentUser() { return S.currentId ? getUser(S.currentId) : null; }
  function deviceAccounts() { return (S.accounts || []).map(getUser).filter(Boolean); }
  function getUser(id) { return D.users.find(u => u.id === id) || null; }
  function getByUsername(un) {
    const clean = Util.sanitizeUsername(un);
    return D.users.find(u => u.username.toLowerCase() === clean) || null;
  }

  function totalFollowers(u) { return u ? (u.followers.length + (u.baseFollowers || 0)) : 0; }
  function totalFollowing(u) { return u ? (u.following.length + (u.baseFollowing || 0)) : 0; }
  function likeCount(s) { return s ? (s.likes.length + (s.baseLikes || 0)) : 0; }
  function resparkCount(s) { return s ? (s.resparks.length + (s.baseResparks || 0)) : 0; }

  function login(username, password) {
    const u = getByUsername(username);
    if (!u) return { ok: false, err: 'Sparks account not found.' };
    if (u.suspended) return { ok: false, err: 'This Sparks account is suspended by @yuuuuvsupport.' };
    if (u.password !== hashPass(password)) return { ok: false, err: 'Incorrect Sparks password.' };
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    S.handlerReturnId = null;
    save(); saveSession();
    return { ok: true, user: u };
  }

  function register({ username, name, email, password, bio }) {
    const clean = Util.sanitizeUsername(username);
    if (clean.length < 3) return { ok: false, err: 'Handle must be at least 3 characters.' };
    if (getByUsername(clean)) return { ok: false, err: 'That Sparks handle is already taken.' };
    if (!password || password.length < 4) return { ok: false, err: 'Password must be at least 4 characters.' };
    const u = {
      id: uid('su'),
      username: clean,
      name: (name || clean).trim(),
      email: (email || '').trim(),
      password: hashPass(password),
      bio: (bio || '').trim(),
      link: '',
      location: 'India',
      category: 'Sparks User',
      verified: null,
      source: 'native',
      originHandle: '@' + clean,
      avatarSeed: 'sx_' + clean,
      photo: null,
      baseFollowers: 0,
      baseFollowing: 0,
      followers: [],
      following: [],
      saved: [],
      suspended: false,
      joinDate: Date.now()
    };
    D.users.push(u);
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    S.handlerReturnId = null;
    save(); saveSession();
    return { ok: true, user: u };
  }

  function switchAccount(userId) {
    const u = getUser(userId);
    if (!u) return false;
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    S.handlerReturnId = null;
    saveSession();
    return true;
  }

  function logoutCurrent() {
    S.accounts = S.accounts.filter(id => id !== S.currentId);
    S.currentId = S.accounts[0] || null;
    S.handlerReturnId = null;
    saveSession();
  }

  function removeAccount(userId) {
    S.accounts = S.accounts.filter(id => id !== userId);
    if (S.currentId === userId) S.currentId = S.accounts[0] || null;
    saveSession();
  }

  function updateProfile(userId, patch) {
    const u = getUser(userId);
    if (!u) return false;
    Object.assign(u, patch);
    save();
    return true;
  }

  function changePassword(userId, oldPass, newPass) {
    const u = getUser(userId);
    if (!u) return { ok: false, err: 'Account not found.' };
    if (u.password !== hashPass(oldPass)) return { ok: false, err: 'Current password is incorrect.' };
    if (!newPass || newPass.length < 4) return { ok: false, err: 'New password must be at least 4 characters.' };
    u.password = hashPass(newPass);
    save();
    return { ok: true };
  }

  /* ---------- Handler (yuuuuvsupport) Cross-App Controls ---------- */
  function isImpersonating() { return !!S.handlerReturnId; }
  function adminResetPassword(targetId, newPass) {
    if (!window.Store || !Store.isHandlerCapable()) return { ok: false, err: 'Handler access only.' };
    const t = getUser(targetId);
    if (!t) return { ok: false, err: 'Sparks account not found.' };
    if (!newPass || String(newPass).length < 4) return { ok: false, err: 'Password must be at least 4 characters.' };
    t.password = hashPass(newPass);
    notify(t.id, null, 'system', '@yuuuuvsupport reset your Sparks password.', t.id);
    Store.logHandlerAction(null, `Sparks: reset password for @${t.username}`);
    save();
    return { ok: true };
  }
  function adminSetBadge(targetId, badge) {
    if (!window.Store || !Store.isHandlerCapable()) return false;
    const t = getUser(targetId);
    if (!t) return false;
    t.verified = badge || null;
    notify(t.id, null, 'system', badge ? `@yuuuuvsupport granted ${badge} badge on Sparks.` : `@yuuuuvsupport removed your Sparks badge.`, t.id);
    Store.logHandlerAction(null, `Sparks: ${badge ? 'granted ' + badge + ' badge to' : 'removed badge from'} @${t.username}`);
    save();
    return true;
  }
  function adminToggleSuspend(targetId) {
    if (!window.Store || !Store.isHandlerCapable()) return { ok: false, err: 'Handler access only.' };
    const t = getUser(targetId);
    if (!t) return { ok: false, err: 'Sparks account not found.' };
    t.suspended = !t.suspended;
    Store.logHandlerAction(null, `Sparks: ${t.suspended ? 'suspended' : 'restored'} @${t.username}`);
    save();
    return { ok: true, suspended: t.suspended };
  }
  function impersonateUser(targetId) {
    if (!window.Store || !Store.isHandlerCapable()) return false;
    const t = getUser(targetId);
    if (!t) return false;
    if (!S.handlerReturnId) S.handlerReturnId = S.currentId || '__none__';
    S.currentId = t.id;
    Store.logHandlerAction(null, `Sparks: switched into @${t.username}`);
    saveSession();
    return true;
  }
  function exitImpersonation() {
    if (!S.handlerReturnId) return false;
    S.currentId = S.handlerReturnId === '__none__' ? (D.users[0] && D.users[0].id) || null : S.handlerReturnId;
    S.handlerReturnId = null;
    saveSession();
    return true;
  }

  /* ---------- Follow / Search ---------- */
  function toggleFollow(targetId) {
    const me = currentUser(), t = getUser(targetId);
    if (!me || !t || me.id === t.id) return false;
    const i = me.following.indexOf(targetId);
    if (i >= 0) {
   
