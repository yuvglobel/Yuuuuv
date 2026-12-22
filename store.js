/* yuuuuv — Complete client-side store (localStorage backed) */
(function () {
  'use strict';

  const KEY = 'yuuuuv.data.v1';
  const SESSION_KEY = 'yuuuuv.session.v1';

  const CHAT_THEMES = [
    { id: 'mono',     name: 'Classic',  swatch: 'linear-gradient(135deg,#000,#555)', light: false },
    { id: 'ocean',    name: 'Ocean',    swatch: 'linear-gradient(135deg,#0077b6,#00b4d8)', light: false },
    { id: 'sunset',   name: 'Sunset',   swatch: 'linear-gradient(135deg,#ff512f,#dd2476)', light: false },
    { id: 'lavender', name: 'Lavender', swatch: 'linear-gradient(135deg,#7c3aed,#c084fc)', light: false },
    { id: 'forest',   name: 'Forest',   swatch: 'linear-gradient(135deg,#059669,#34d399)', light: false },
    { id: 'berry',    name: 'Berry',    swatch: 'linear-gradient(135deg,#ec4899,#9333ea)', light: false },
    { id: 'amber',    name: 'Amber',    swatch: 'linear-gradient(135deg,#f59e0b,#ea580c)', light: false },
    { id: 'midnight', name: 'Midnight', swatch: 'linear-gradient(135deg,#3730a3,#6366f1)', light: false },
    { id: 'graphite', name: 'Graphite', swatch: 'linear-gradient(135deg,#27272a,#52525b)', light: false },
    { id: 'ice',      name: 'Ice',      swatch: 'linear-gradient(135deg,#bae6fd,#0284c7)', light: true },
    { id: 'rose',     name: 'Rose',     swatch: 'linear-gradient(135deg,#fecdd3,#e11d48)', light: true },
    { id: 'sage',     name: 'Sage',     swatch: 'linear-gradient(135deg,#bbf7d0,#15803d)', light: true }
  ];

  function uid(p) {
    return (p || 'id') + '_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  }
  function hashPass(s) {
    let h = 5381;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
    return 'yh_' + (h >>> 0).toString(36);
  }

  let D = null;
  let S = null; // { currentId, accounts: [], theme: 'dark' }

  function seed() {
    const T = Date.now();
    const MIN = 60e3, HR = 3600e3, DAY = 86400e3;
    const users = [];
    const mk = (u) => {
      const obj = Object.assign({
        id: uid('u'),
        username: u.username,
        name: u.name || u.username,
        email: u.email || '',
        password: hashPass(u.password || 'yuuuuv1234'),
        bio: '',
        link: '',
        category: '',
        verified: null, // null | 'blue' | 'gold' | 'partner'
        role: 'user',
        avatarSeed: u.username,
        photo: null,
        followers: [],
        following: [],
        saved: [],
        savedSparks: [],
        archived: [],
        isPrivate: false,
        showActivity: true,
        joinDate: T - (u.ageDays || 180) * DAY,
        note: '',
        noteTs: 0,
        online: !!u.online
      }, u);
      if (u.password) obj.password = hashPass(u.password);
      users.push(obj);
      return obj;
    };

    // Official Handler account (password requested by user: Yuuuuv@2026)
    const handler = mk({
      username: 'yuuuuvsupport',
      name: 'yuuuuv support',
      password: 'Yuuuuv@2026',
      role: 'handler',
      verified: 'blue',
      category: 'Official Handler · yuvindia',
      bio: 'Official handler account for yuuuuv.\nVerification badges, trust & account care.\nBuilt by yuvindia.',
      link: 'yuvindia.in/support',
      ageDays: 420,
      online: true,
      note: 'Need verification? DM us ✓',
      noteTs: T - 15 * MIN
    });

    const creators = [
      { username: 'aarav.mono', name: 'Aarav Mehta', verified: 'blue', category: 'Visual Artist', bio: 'Shadows, architecture & quiet frames.\nNew FLIQ every Friday.', link: 'aarav.studio', online: true, note: 'Golden hour shadows ◐', noteTs: T - 22 * MIN },
      { username: 'diya.frames', name: 'Diya Kapoor', verified: 'blue', category: 'Photographer', bio: '35mm monochrome • Mumbai nights', link: 'diyaframes.in', online: true, note: 'Shooting film today', noteTs: T - 40 * MIN },
      { username: 'kabir.sound', name: 'Kabir Verma', verified: 'gold', category: 'Music Producer', bio: 'Analog synths & midnight tapes.', link: 'kabirsound.co', online: false },
      { username: 'nisha.builds', name: 'Nisha Rao', verified: 'blue', category: 'Product Designer', bio: 'Minimal interfaces & Sparks addict ✦', link: 'nisha.design', online: true, note: 'New thread on Sparks!', noteTs: T - 55 * MIN },
      { username: 'rohan.motion', name: 'Rohan Nair', category: 'FLIQ Creator', bio: 'Short films in vertical format.', online: false },
      { username: 'tara.sketch', name: 'Tara Sen', category: 'Illustrator', bio: 'Ink lines & brutalist posters.', online: true },
      { username: 'vikram.run', name: 'Vikram Iyer', category: 'Athlete', bio: '5am runs. Zero excuses.', online: false },
      { username: 'zoya.studio', name: 'Zoya Khan', verified: 'partner', category: 'Creative Studio', bio: 'Brand worlds by yuvindia partners.', link: 'zoyastudio.in', online: true }
    ];
    creators.forEach(c => mk(c));

    // Follow graph
    const others = users.filter(u => u.id !== handler.id);
    others.forEach((u, idx) => {
      u.following.push(handler.id);
      handler.followers.push(u.id);
      if (idx % 2 === 0) { handler.following.push(u.id); u.followers.push(handler.id); }
      others.forEach((t, ti) => {
        if (ti !== idx && (ti + idx) % 2 === 0 && !u.following.includes(t.id)) {
          u.following.push(t.id);
          t.followers.push(u.id);
        }
      });
    });

    // Posts & FLIQ reels
    const postSpecs = [
      { u: 1, kind: 'post', cap: 'Silence in concrete. Shot on 35mm #monochrome #architecture', loc: 'Mumbai, IN', seed: 'p_arch1', tags: ['diya.frames'], hrs: 2 },
      { u: 2, kind: 'fliq', cap: 'Late night subway study. Watch till the end #fliq #film', loc: 'Delhi, IN', seed: 'f_sub1', audio: 'Kabir Verma · Midnight Tape', tags: ['aarav.mono'], hrs: 3 },
      { u: 4, kind: 'post', cap: 'Pure black and white hits harder than every gradient. #design #minimal', loc: 'Bengaluru, IN', seed: 'p_des1', tags: ['zoya.studio'], hrs: 5 },
      { u: 3, kind: 'fliq', cap: 'New synth loop from the studio. Headphones on #music #fliq', loc: 'Goa, IN', seed: 'f_syn1', audio: 'Kabir Verma · Analog 04', tags: [], hrs: 6 },
      { u: 8, kind: 'post', cap: 'Forms carved by morning light. #studio #yuvindia', loc: 'Hyderabad, IN', seed: 'p_stu1', tags: ['nisha.builds', 'aarav.mono'], hrs: 9 },
      { u: 5, kind: 'fliq', cap: 'One minute vertical story from the rooftop #fliq #cinema', loc: 'Pune, IN', seed: 'f_roof1', audio: 'Original Audio · rohan.motion', tags: [], hrs: 12 },
      { u: 6, kind: 'post', cap: 'Ink study no. 14 — geometry meets calm. #art #ink', loc: 'Kolkata, IN', seed: 'p_ink1', tags: ['diya.frames'], hrs: 16 },
      { u: 7, kind: 'fliq', cap: '5:00 AM city streets before anyone wakes up #running #fliq', loc: 'Chennai, IN', seed: 'f_run1', audio: 'Sunrise Pulse · Original', tags: ['kabir.sound'], hrs: 20 },
      { u: 1, kind: 'post', cap: 'Eclipse horizon from yesterday evening #minimal #sky', loc: 'Jaipur, IN', seed: 'p_ecl1', tags: [], hrs: 26 },
      { u: 2, kind: 'post', cap: 'Grain & contrast. Never over-edited. #portrait #bw', loc: 'Kochi, IN', seed: 'p_gr1', tags: ['tara.sketch'], hrs: 31 },
      { u: 0, kind: 'post', cap: 'Welcome to yuuuuv. Built for creators, minimal by design. Official updates right here. #yuuuuv #yuvindia', loc: 'India', seed: 'p_wel1', tags: ['zoya.studio', 'nisha.builds'], hrs: 38 }
    ];

    const posts = postSpecs.map((sp, i) => {
      const author = users[sp.u];
      const tagIds = (sp.tags || []).map(un => (users.find(x => x.username === un) || {}).id).filter(Boolean);
      const likes = users.filter((_, ui) => (ui + i) % 2 === 0 && ui !== sp.u).map(x => x.id);
      const reposts = i % 3 === 0 ? [users[(sp.u + 2) % users.length].id] : [];
      const comments = i % 2 === 0 ? [
        { id: uid('c'), userId: users[(sp.u + 1) % users.length].id, text: 'This looks insane. Cleanest frame today.', ts: T - sp.hrs * HR + 20 * MIN, likes: [] },
        { id: uid('c'), userId: users[(sp.u + 3) % users.length].id, text: 'Need the lens settings for this one!', ts: T - sp.hrs * HR + 40 * MIN, likes: [] }
      ] : [
        { id: uid('c'), userId: handler.id, text: 'Clean work ✦', ts: T - sp.hrs * HR + 15 * MIN, likes: [] }
      ];
      return {
        id: uid('p'),
        userId: author.id,
        kind: sp.kind, // 'post' | 'fliq'
        mediaType: 'art',
        mediaSrc: null,
        seed: sp.seed,
        w: sp.kind === 'fliq' ? 9 : 4,
        h: sp.kind === 'fliq' ? 16 : 5,
        filter: 'none',
        lens: 'none',
        caption: sp.cap,
        location: sp.loc,
        audio: sp.audio || '',
        tagged: tagIds,
        likes,
        reposts,
        comments,
        views: sp.kind === 'fliq' ? 1400 + i * 730 : 0,
        ts: T - sp.hrs * HR
      };
    });

    // Stories
    const stories = [
      { id: uid('st'), userId: handler.id, seed: 'st_yuv', mediaType: 'art', caption: 'Welcome to yuuuuv · from yuvindia', filter: 'vivid', lens: 'stars', ts: T - 1 * HR, seenBy: [] },
      { id: uid('st'), userId: users[1].id, seed: 'st_a1', mediaType: 'art', caption: 'New series dropping tonight', filter: 'warm', lens: 'date', ts: T - 2 * HR, seenBy: [] },
      { id: uid('st'), userId: users[2].id, seed: 'st_d1', mediaType: 'art', caption: 'Golden hour studio light', filter: 'none', lens: 'cinema', ts: T - 3 * HR, seenBy: [] },
      { id: uid('st'), userId: users[4].id, seed: 'st_n1', mediaType: 'art', caption: 'Try Sparks from Home →', filter: 'fade', lens: 'sparkles', ts: T - 4 * HR, seenBy: [] },
      { id: uid('st'), userId: users[8].id, seed: 'st_z1', mediaType: 'art', caption: 'Dark or Light theme — your vibe.', filter: 'none', lens: 'frame', ts: T - 5 * HR, seenBy: [] }
    ];

    // Sparks (Twitter/Threads-style posts inside the inbuilt Sparks app)
    const s1Id = uid('sp');
    const s2Id = uid('sp');
    const sparks = [
      {
        id: s1Id,
        userId: handler.id,
        text: 'Welcome to Sparks — live inside yuuuuv with the exact same account & profile.\n\nReply with threads, respark posts, or vote in polls. #yuuuuv #yuvindia',
        seed: null, mediaSrc: null, parentId: null, quoteId: null,
        likes: [users[1].id, users[2].id, users[4].id, users[8].id],
        resparks: [users[4].id],
        poll: {
          options: [
            { text: 'Dark mode forever', votes: [users[1].id, users[4].id, users[8].id] },
            { text: 'Clean light mode', votes: [users[2].id] }
          ]
        },
        ts: T - 4 * HR
      },
      {
        id: uid('sp'),
        userId: users[4].id,
        text: 'Honest take: monochrome UI + custom chat themes is the exact upgrade social apps needed. Zero visual noise.',
        seed: null, mediaSrc: null, parentId: s1Id, quoteId: null,
        likes: [handler.id, users[1].id],
        resparks: [],
        ts: T - 3 * HR
      },
      {
        id: s2Id,
        userId: users[1].id,
        text: 'Drop your best monochrome photo of the week below. Reposting my favourites on FLIQ tonight. #monochrome #photography',
        seed: 'sp_art1', mediaSrc: null, parentId: null, quoteId: null,
        likes: [users[2].id, users[3].id, users[6].id],
        resparks: [users[2].id],
        ts: T - 7 * HR
      },
      {
        id: uid('sp'),
        userId: users[3].id,
        text: 'Just finished a 4-minute ambient tape purely on hardware. Should I drop it on FLIQ or keep it for the weekend?',
        seed: null, mediaSrc: null, parentId: null, quoteId: null,
        likes: [users[1].id, users[5].id],
        resparks: [],
        poll: {
          options: [
            { text: 'Drop on FLIQ now', votes: [users[1].id, users[2].id] },
            { text: 'Save for weekend', votes: [users[4].id] }
          ]
        },
        ts: T - 10 * HR
      },
      {
        id: uid('sp'),
        userId: users[8].id,
        text: 'Design reminder: whitespace is a feature, not empty space. #design #yuvindia',
        seed: null, mediaSrc: null, parentId: null, quoteId: s1Id,
        likes: [handler.id, users[4].id, users[6].id],
        resparks: [users[1].id],
        ts: T - 14 * HR
      },
      {
        id: uid('sp'),
        userId: users[2].id,
        text: 'Morning grain.',
        seed: 'sp_art2', mediaSrc: null, parentId: s2Id, quoteId: null,
        likes: [users[1].id],
        resparks: [],
        ts: T - 6 * HR
      }
    ];

    // Chats (DMs with per-chat custom themes!)
    const threads = [
      {
        id: uid('th'),
        members: [handler.id, users[1].id],
        theme: 'ocean',
        unreadBy: [handler.id],
        messages: [
          { id: uid('m'), from: users[1].id, text: 'Hey! Loving the new yuuuuv monochrome interface.', ts: T - 50 * MIN, react: '🔥' },
          { id: uid('m'), from: handler.id, text: 'Glad you like it! Try changing this chat theme from the palette icon up top.', ts: T - 42 * MIN, react: '' },
          { id: uid('m'), from: users[1].id, text: 'Just switched us to Ocean theme. Looks unreal!', ts: T - 20 * MIN, react: '' }
        ]
      },
      {
        id: uid('th'),
        members: [handler.id, users[4].id],
        theme: 'lavender',
        unreadBy: [],
        messages: [
          { id: uid('m'), from: users[4].id, text: 'Sparks threads feel super smooth inside the same app.', ts: T - 3 * HR, react: '' },
          { id: uid('m'), from: handler.id, text: 'Same account, same profile, instant switch.', ts: T - 2.5 * HR, react: '✦' }
        ]
      },
      {
        id: uid('th'),
        members: [handler.id, users[2].id],
        theme: 'mono',
        unreadBy: [],
        messages: [
          { id: uid('m'), from: users[2].id, text: 'Uploaded a new FLIQ reel with the Noir filter!', ts: T - 8 * HR, react: '' }
        ]
      }
    ];

    // Sample pending verification request for handler to review
    const verifyRequests = [
      { id: uid('vr'), userId: users[5].id, reason: 'FLIQ short film creator with weekly original uploads.', category: 'Creator', status: 'pending', ts: T - 2 * HR },
      { id: uid('vr'), userId: users[6].id, reason: 'Independent illustrator & poster designer.', category: 'Artist', status: 'pending', ts: T - 5 * HR }
    ];

    const notifications = [
      { id: uid('n'), to: handler.id, from: users[1].id, type: 'like', text: 'liked your post.', refId: posts[posts.length - 1].id, ts: T - 18 * MIN, read: false },
      { id: uid('n'), to: handler.id, from: users[5].id, type: 'verify_req', text: 'requested verification badge.', refId: verifyRequests[0].id, ts: T - 2 * HR, read: false },
      { id: uid('n'), to: handler.id, from: users[4].id, type: 'respark', text: 'resparked your spark.', refId: s1Id, ts: T - 3 * HR, read: false },
      { id: uid('n'), to: handler.id, from: users[8].id, type: 'follow', text: 'started following you.', refId: users[8].id, ts: T - 9 * HR, read: true }
    ];

    const handlerLog = [
      { id: uid('hl'), by: handler.id, target: users[1].id, action: 'Granted blue badge', ts: T - 4 * DAY },
      { id: uid('hl'), by: handler.id, target: users[8].id, action: 'Granted partner badge', ts: T - 2 * DAY }
    ];

    return { users, posts, stories, sparks, threads, verifyRequests, notifications, handlerLog };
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
      S = sr ? JSON.parse(sr) : { currentId: null, accounts: [], theme: 'dark' };
    } catch (_) {
      S = { currentId: null, accounts: [], theme: 'dark' };
    }
    if (!D || !Array.isArray(D.users) || !D.users.length) {
      D = seed();
      save();
    }
    // Guarantee handler account always exists
    if (!D.users.some(u => u.username === 'yuuuuvsupport')) {
      const s = seed();
      D.users.unshift(s.users[0]);
      save();
    }
    // Ensure old seeded stories are upgraded from grayscale filters to full color
    if (Array.isArray(D.stories)) {
      let changed = false;
      const fixMap = { st_yuv: 'vivid', st_a1: 'warm', st_d1: 'none' };
      D.stories.forEach(st => {
        if (fixMap[st.seed] && (st.filter === 'noir' || st.filter === 'silver' || st.filter === 'ink')) {
          st.filter = fixMap[st.seed];
          changed = true;
        }
      });
      if (changed) save();
    }
    if (!S.theme) S.theme = 'dark';
    if (!Array.isArray(S.accounts)) S.accounts = [];
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(D));
    } catch (e) {
      // Storage full — keep in memory for this session
      console.warn('yuuuuv storage quota reached', e);
    }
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

  /* ---------- Theme ---------- */
  function getTheme() { return S.theme || 'dark'; }
  function setTheme(t) {
    S.theme = t === 'light' ? 'light' : 'dark';
    document.body.setAttribute('data-theme', S.theme);
    const meta = document.getElementById('metaTheme');
    if (meta) meta.setAttribute('content', S.theme === 'light' ? '#ffffff' : '#000000');
    saveSession();
  }

  /* ---------- Auth & Multi-Account ---------- */
  function currentId() { return S.currentId; }
  function currentUser() { return S.currentId ? getUser(S.currentId) : null; }
  function getSession() { return S; }
  function deviceAccounts() {
    return (S.accounts || []).map(getUser).filter(Boolean);
  }
  function getUser(id) { return D.users.find(u => u.id === id) || null; }
  function getByUsername(un) {
    const clean = Util.sanitizeUsername(un);
    return D.users.find(u => u.username.toLowerCase() === clean) || null;
  }

  function login(username, password) {
    const u = getByUsername(username);
    if (!u) return { ok: false, err: 'Account not found. Check username or create one.' };
    if (u.password !== hashPass(password)) return { ok: false, err: 'Incorrect password.' };
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    u.online = true;
    save(); saveSession();
    return { ok: true, user: u };
  }

  function register({ username, name, email, password }) {
    const clean = Util.sanitizeUsername(username);
    if (clean.length < 3) return { ok: false, err: 'Username must be at least 3 characters.' };
    if (clean === 'yuuuuvsupport') return { ok: false, err: 'That username is reserved.' };
    if (getByUsername(clean)) return { ok: false, err: 'That username is already taken.' };
    if (!password || password.length < 4) return { ok: false, err: 'Password must be at least 4 characters.' };
    const u = {
      id: uid('u'),
      username: clean,
      name: (name || clean).trim(),
      email: (email || '').trim(),
      password: hashPass(password),
      bio: '',
      link: '',
      category: '',
      verified: null,
      role: 'user',
      avatarSeed: clean,
      photo: null,
      followers: [],
      following: [],
      saved: [],
      savedSparks: [],
      archived: [],
      isPrivate: false,
      showActivity: true,
      joinDate: Date.now(),
      note: '',
      noteTs: 0,
      online: true
    };
    // Auto-follow official handler so feed isn't empty on new accounts
    const h = getByUsername('yuuuuvsupport');
    if (h) { u.following.push(h.id); h.followers.push(u.id); }
    D.users.push(u);
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    save(); saveSession();
    return { ok: true, user: u };
  }

  function switchAccount(userId) {
    const u = getUser(userId);
    if (!u) return false;
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    saveSession();
    return true;
  }

  function logoutCurrent() {
    S.accounts = S.accounts.filter(id => id !== S.currentId);
    S.currentId = S.accounts[0] || null;
    saveSession();
  }

  function removeAccount(userId) {
    S.accounts = S.accounts.filter(id => id !== userId);
    if (S.currentId === userId) S.currentId = S.accounts[0] || null;
    saveSession();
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

  function updateProfile(userId, patch) {
    const u = getUser(userId);
    if (!u) return false;
    Object.assign(u, patch);
    save();
    return true;
  }

  /* ---------- Follow / Search ---------- */
  function toggleFollow(targetId) {
    const me = currentUser(), t = getUser(targetId);
    if (!me || !t || me.id === t.id) return false;
    const i = me.following.indexOf(targetId);
    if (i >= 0) {
      me.following.splice(i, 1);
      t.followers = t.followers.filter(id => id !== me.id);
      save();
      return false;
    } else {
      me.following.push(targetId);
      if (!t.followers.includes(me.id)) t.followers.push(me.id);
      notify(t.id, me.id, 'follow', 'started following you.', me.id);
      save();
      return true;
    }
  }

  function searchAccounts(q) {
    const s = String(q || '').trim().toLowerCase().replace(/^@/, '');
    if (!s) return D.users.slice();
    return D.users.filter(u =>
      u.username.toLowerCase().includes(s) ||
      u.name.toLowerCase().includes(s) ||
      (u.category || '').toLowerCase().includes(s)
    );
  }

  /* ---------- Posts & FLIQ ---------- */
  function createPost(data) {
    const me = currentUser();
    if (!me) return null;
    const post = {
      id: uid('p'),
      userId: me.id,
      kind: data.kind || 'post', // 'post' | 'fliq'
      mediaType: data.mediaType || 'image', // 'image' | 'video' | 'art'
      mediaSrc: data.mediaSrc || null,
      seed: data.seed || ('post_' + Date.now()),
      w: data.w || (data.kind === 'fliq' ? 9 : 4),
      h: data.h || (data.kind === 'fliq' ? 16 : 5),
      filter: data.filter || 'none',
      lens: data.lens || 'none',
      caption: (data.caption || '').trim(),
      location: (data.location || '').trim(),
      audio: (data.audio || (data.kind === 'fliq' ? `Original Audio · ${me.username}` : '')).trim(),
      tagged: Array.isArray(data.tagged) ? data.tagged : [],
      likes: [],
      reposts: [],
      comments: [],
      views: data.kind === 'fliq' ? 1 : 0,
      ts: Date.now()
    };
    D.posts.unshift(post);
    post.tagged.forEach(tid => {
      if (tid !== me.id) notify(tid, me.id, 'tag', `tagged you in a ${post.kind === 'fliq' ? 'FLIQ' : 'post'}.`, post.id);
    });
    save();
    return post;
  }

  function deletePost(postId) {
    const me = currentUser();
    const p = getPost(postId);
    if (!p || !me || (p.userId !== me.id && me.role !== 'handler')) return false;
    D.posts = D.posts.filter(x => x.id !== postId);
    save();
    return true;
  }

  function getPost(id) { return D.posts.find(p => p.id === id) || null; }

  function toggleLike(postId) {
    const me = currentUser(), p = getPost(postId);
    if (!me || !p) return false;
    const i = p.likes.indexOf(me.id);
    if (i >= 0) { p.likes.splice(i, 1); save(); return false; }
    p.likes.push(me.id);
    if (p.userId !== me.id) notify(p.userId, me.id, 'like', `liked your ${p.kind === 'fliq' ? 'FLIQ' : 'post'}.`, p.id);
    save();
    return true;
  }

  function toggleRepost(postId) {
    const me = currentUser(), p = getPost(postId);
    if (!me || !p) return false;
    if (!p.reposts) p.reposts = [];
    const i = p.reposts.indexOf(me.id);
    if (i >= 0) { p.reposts.splice(i, 1); save(); return false; }
    p.reposts.push(me.id);
    if (p.userId !== me.id) notify(p.userId, me.id, 'repost', `reposted your ${p.kind === 'fliq' ? 'FLIQ' : 'post'}.`, p.id);
    save();
    return true;
  }

  function toggleSave(postId) {
    const me = currentUser();
    if (!me) return false;
    if (!me.saved) me.saved = [];
    const i = me.saved.indexOf(postId);
    if (i >= 0) { me.saved.splice(i, 1); save(); return false; }
    me.saved.push(postId);
    save();
    return true;
  }

  function addComment(postId, text) {
    const me = currentUser(), p = getPost(postId);
    const t = String(text || '').trim();
    if (!me || !p || !t) return null;
    const c = { id: uid('c'), userId: me.id, text: t, ts: Date.now(), likes: [] };
    p.comments.push(c);
    if (p.userId !== me.id) notify(p.userId, me.id, 'comment', `commented: "${t.slice(0, 42)}"`, p.id);
    save();
    return c;
  }

  function archivePost(postId) {
    const me = currentUser();
    if (!me) return false;
    if (!me.archived) me.archived = [];
    const i = me.archived.indexOf(postId);
    if (i >= 0) me.archived.splice(i, 1);
    else me.archived.push(postId);
    save();
    return true;
  }

  /* ---------- Stories ---------- */
  function addStory(data) {
    const me = currentUser();
    if (!me) return null;
    const st = {
      id: uid('st'),
      userId: me.id,
      mediaType: data.mediaType || 'image',
      mediaSrc: data.mediaSrc || null,
      seed: data.seed || ('st_' + Date.now()),
      filter: data.filter || 'none',
      lens: data.lens || 'none',
      caption: (data.caption || '').trim(),
      ts: Date.now(),
      seenBy: []
    };
    D.stories.unshift(st);
    save();
    return st;
  }
  function markStorySeen(storyId) {
    const me = currentUser();
    const st = D.stories.find(s => s.id === storyId);
    if (!me || !st) return;
    if (!st.seenBy.includes(me.id)) { st.seenBy.push(me.id); save(); }
  }
  function activeStories() {
    const cutoff = Date.now() - 48 * 3600e3;
    return D.stories.filter(s => s.ts >= cutoff);
  }

  /* ---------- Sparks (Twitter / Threads app) ---------- */
  function createSpark(data) {
    const me = currentUser();
    if (!me) return null;
    const sp = {
      id: uid('sp'),
      userId: me.id,
      text: (data.text || '').trim(),
      mediaSrc: data.mediaSrc || null,
      seed: data.seed || null,
      parentId: data.parentId || null,
      quoteId: data.quoteId || null,
      likes: [],
      resparks: [],
      poll: data.poll || null,
      ts: Date.now()
    };
    D.sparks.unshift(sp);
    if (sp.parentId) {
      const parent = getSpark(sp.parentId);
      if (parent && parent.userId !== me.id) {
        notify(parent.userId, me.id, 'comment', `replied on Sparks: "${sp.text.slice(0, 40)}"`, parent.id);
      }
    }
    save();
    return sp;
  }
  function getSpark(id) { return D.sparks.find(s => s.id === id) || null; }
  function deleteSpark(id) {
    const me = currentUser(), s = getSpark(id);
    if (!me || !s || (s.userId !== me.id && me.role !== 'handler')) return false;
    D.sparks = D.sparks.filter(x => x.id !== id && x.parentId !== id);
    save();
    return true;
  }
  function toggleSparkLike(id) {
    const me = currentUser(), s = getSpark(id);
    if (!me || !s) return false;
    const i = s.likes.indexOf(me.id);
    if (i >= 0) { s.likes.splice(i, 1); save(); return false; }
    s.likes.push(me.id);
    if (s.userId !== me.id) notify(s.userId, me.id, 'like', 'liked your spark.', s.id);
    save();
    return true;
  }
  function toggleRespark(id) {
    const me = currentUser(), s = getSpark(id);
    if (!me || !s) return false;
    const i = s.resparks.indexOf(me.id);
    if (i >= 0) { s.resparks.splice(i, 1); save(); return false; }
    s.resparks.push(me.id);
    if (s.userId !== me.id) notify(s.userId, me.id, 'respark', 'resparked your spark.', s.id);
    save();
    return true;
  }
  function toggleSparkSave(id) {
    const me = currentUser();
    if (!me) return false;
    if (!me.savedSparks) me.savedSparks = [];
    const i = me.savedSparks.indexOf(id);
    if (i >= 0) { me.savedSparks.splice(i, 1); save(); return false; }
    me.savedSparks.push(id);
    save();
    return true;
  }
  function votePoll(sparkId, optIdx) {
    const me = currentUser(), s = getSpark(sparkId);
    if (!me || !s || !s.poll || !s.poll.options[optIdx]) return;
    s.poll.options.forEach(o => { o.votes = (o.votes || []).filter(id => id !== me.id); });
    s.poll.options[optIdx].votes.push(me.id);
    save();
  }

  /* ---------- Chats (DMs with Per-Chat Themes) ---------- */
  function getOrCreateThread(otherId) {
    const me = currentUser();
    if (!me || !otherId) return null;
    let th = D.threads.find(t => t.members.includes(me.id) && t.members.includes(otherId));
    if (!th) {
      th = { id: uid('th'), members: [me.id, otherId], theme: 'mono', unreadBy: [], messages: [] };
      D.threads.unshift(th);
      save();
    }
    return th;
  }
  function getThread(id) { return D.threads.find(t => t.id === id) || null; }
  function myThreads() {
    const me = currentUser();
    if (!me) return [];
    return D.threads
      .filter(t => t.members.includes(me.id))
      .sort((a, b) => {
        const ta = a.messages.length ? a.messages[a.messages.length - 1].ts : 0;
        const tb = b.messages.length ? b.messages[b.messages.length - 1].ts : 0;
        return tb - ta;
      });
  }
  function unreadChatCount() {
    const me = currentUser();
    if (!me) return 0;
    return D.threads.filter(t => t.members.includes(me.id) && (t.unreadBy || []).includes(me.id)).length;
  }
  function sendMessage(threadId, payload) {
    const me = currentUser(), th = getThread(threadId);
    if (!me || !th) return null;
    const msg = {
      id: uid('m'),
      from: me.id,
      text: (payload.text || '').trim(),
      image: payload.image || null,
      replyTo: payload.replyTo || null,
      react: '',
      ts: Date.now()
    };
    th.messages.push(msg);
    const other = th.members.find(id => id !== me.id);
    th.unreadBy = other ? [other] : [];
    save();
    return msg;
  }
  function markThreadRead(threadId) {
    const me = currentUser(), th = getThread(threadId);
    if (!me || !th) return;
    th.unreadBy = (th.unreadBy || []).filter(id => id !== me.id);
    save();
  }
  function setThreadTheme(threadId, themeId) {
    const th = getThread(threadId);
    if (!th) return false;
    th.theme = themeId || 'mono';
    save();
    return true;
  }
  function reactMessage(threadId, msgId, emoji) {
    const th = getThread(threadId);
    if (!th) return;
    const m = th.messages.find(x => x.id === msgId);
    if (!m) return;
    m.react = m.react === emoji ? '' : emoji;
    save();
  }
  function setNote(text) {
    const me = currentUser();
    if (!me) return;
    me.note = String(text || '').trim().slice(0, 60);
    me.noteTs = me.note ? Date.now() : 0;
    save();
  }

  /* ---------- Notifications ---------- */
  function notify(to, from, type, text, refId) {
    if (!to || to === from) return;
    D.notifications.unshift({ id: uid('n'), to, from, type, text, refId: refId || '', ts: Date.now(), read: false });
    if (D.notifications.length > 200) D.notifications.length = 200;
  }
  function myNotifs() {
    const me = currentUser();
    if (!me) return [];
    return D.notifications.filter(n => n.to === me.id);
  }
  function unreadNotifCount() {
    return myNotifs().filter(n => !n.read).length;
  }
  function markNotifsRead() {
    const me = currentUser();
    if (!me) return;
    D.notifications.forEach(n => { if (n.to === me.id) n.read = true; });
    save();
  }

  /* ---------- Verification & Handler Console (yuuuuvsupport) ---------- */
  function requestVerification(reason, category) {
    const me = currentUser();
    if (!me) return { ok: false, err: 'Please log in first.' };
    if (me.verified) return { ok: false, err: 'Your account is already verified.' };
    if (D.verifyRequests.some(r => r.userId === me.id && r.status === 'pending')) {
      return { ok: false, err: 'You already have a pending verification request.' };
    }
    const req = {
      id: uid('vr'), userId: me.id,
      reason: String(reason || '').trim(),
      category: category || 'Creator',
      status: 'pending',
      ts: Date.now()
    };
    D.verifyRequests.unshift(req);
    const h = getByUsername('yuuuuvsupport');
    if (h) notify(h.id, me.id, 'verify_req', 'requested a verification badge.', req.id);
    save();
    return { ok: true, req };
  }

  function pendingRequests() {
    return (D.verifyRequests || []).filter(r => r.status === 'pending');
  }

  function myVerifyRequest() {
    const me = currentUser();
    if (!me) return null;
    return (D.verifyRequests || []).find(r => r.userId === me.id) || null;
  }

  function setBadge(targetId, badge) {
    const me = currentUser(), t = getUser(targetId);
    if (!me || me.role !== 'handler' || !t) return false;
    t.verified = badge || null;
    const label = badge ? `Granted ${badge} verified badge` : 'Removed verification badge';
    D.handlerLog.unshift({ id: uid('hl'), by: me.id, target: t.id, action: label, ts: Date.now() });
    // Close any pending request
    D.verifyRequests.forEach(r => {
      if (r.userId === t.id && r.status === 'pending') r.status = badge ? 'approved' : 'denied';
    });
    notify(t.id, me.id, 'verify', badge ? `verified your account with a ${badge} badge.` : 'updated your verification badge status.', t.id);
    save();
    return true;
  }

  function resolveRequest(reqId, approve, badge) {
    const me = currentUser();
    if (!me || me.role !== 'handler') return false;
    const r = D.verifyRequests.find(x => x.id === reqId);
    if (!r) return false;
    r.status = approve ? 'approved' : 'denied';
    if (approve) setBadge(r.userId, badge || 'blue');
    else {
      D.handlerLog.unshift({ id: uid('hl'), by: me.id, target: r.userId, action: 'Declined verification request', ts: Date.now() });
      notify(r.userId, me.id, 'verify', 'reviewed your verification request.', r.userId);
    }
    save();
    return true;
  }

  function trendingTags() {
    const counts = {};
    const collect = (txt) => {
      const m = String(txt || '').match(/#[a-zA-Z0-9_]+/g) || [];
      m.forEach(tag => { const k = tag.toLowerCase(); counts[k] = (counts[k] || 0) + 1; });
    };
    D.posts.forEach(p => collect(p.caption));
    D.sparks.forEach(s => collect(s.text));
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }

  load();

  window.Store = {
    CHAT_THEMES,
    data: () => D,
    save, resetAll,
    getTheme, setTheme,
    currentId, currentUser, getSession, deviceAccounts,
    getUser, getByUsername, login, register, switchAccount, logoutCurrent, removeAccount, changePassword, updateProfile,
    toggleFollow, searchAccounts,
    createPost, deletePost, getPost, toggleLike, toggleRepost, toggleSave, addComment, archivePost,
    addStory, markStorySeen, activeStories,
    createSpark, getSpark, deleteSpark, toggleSparkLike, toggleRespark, toggleSparkSave, votePoll,
    getOrCreateThread, getThread, myThreads, unreadChatCount, sendMessage, markThreadRead, setThreadTheme, reactMessage, setNote,
    myNotifs, unreadNotifCount, markNotifsRead,
    requestVerification, pendingRequests, myVerifyRequest, setBadge, resolveRequest,
    trendingTags
  };
})();
