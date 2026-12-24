/* yuuuuv — Complete client-side store (localStorage backed) */
(function () {
  'use strict';

  const KEY = 'yuuuuv.data.v4';
  const SESSION_KEY = 'yuuuuv.session.v4';

  // Community scale metrics (simulated pan-India scale so app stays blazing fast on-device)
  const COMMUNITY_STATS = {
    totalUsers: 1284650,
    totalFliqs: 4820400,
    totalPosts: 11640900,
    cities: 28
  };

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
      { username: 'aarav.mono', name: 'Aarav Mehta', verified: 'blue', category: 'Visual Artist', bio: 'Shadows, architecture & quiet frames.\nNew FLIQ every Friday.', link: 'aarav.studio', online: true, note: 'Golden hour shadows ◐', noteTs: T - 22 * MIN, baseFollowers: 482000, baseFollowing: 318, basePosts: 214 },
      { username: 'diya.frames', name: 'Diya Kapoor', verified: 'blue', category: 'Photographer', bio: '35mm street frames • Mumbai nights', link: 'diyaframes.in', online: true, note: 'Shooting film today', noteTs: T - 40 * MIN, baseFollowers: 915000, baseFollowing: 402, basePosts: 389 },
      { username: 'kabir.sound', name: 'Kabir Verma', verified: 'gold', category: 'Music Producer', bio: 'Analog synths & midnight tapes.', link: 'kabirsound.co', online: false, baseFollowers: 1420000, baseFollowing: 184, basePosts: 146 },
      { username: 'nisha.builds', name: 'Nisha Rao', verified: 'blue', category: 'Product Designer', bio: 'Minimal interfaces & Sparks addict ✦', link: 'nisha.design', online: true, note: 'New thread on Sparks!', noteTs: T - 55 * MIN, baseFollowers: 634000, baseFollowing: 265, basePosts: 178 },
      { username: 'rohan.motion', name: 'Rohan Nair', category: 'FLIQ Creator', bio: 'Short films in vertical format.', online: false, baseFollowers: 294000, baseFollowing: 410, basePosts: 95 },
      { username: 'tara.sketch', name: 'Tara Sen', category: 'Illustrator', bio: 'Ink lines & vibrant posters.', online: true, baseFollowers: 518000, baseFollowing: 290, basePosts: 162 },
      { username: 'vikram.run', name: 'Vikram Iyer', category: 'Athlete', bio: '5am runs. Zero excuses.', online: false, baseFollowers: 386000, baseFollowing: 152, basePosts: 131 },
      { username: 'zoya.studio', name: 'Zoya Khan', verified: 'partner', category: 'Creative Studio', bio: 'Brand worlds by yuvindia partners.', link: 'zoyastudio.in', online: true, baseFollowers: 2150000, baseFollowing: 120, basePosts: 408 }
    ];
    handler.baseFollowers = 1284640;
    handler.baseFollowing = 84;
    handler.basePosts = 0;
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
      { u: 1, kind: 'post', cap: 'Silence in concrete & sunset glow over Marine Drive #mumbai #india #sunset', loc: 'Mumbai, IN', seed: 'p_arch1', mediaSrc: './assets/media/mumbai_sunset.jpg', mediaType: 'image', tags: ['diya.frames'], hrs: 2 },
      { u: 2, kind: 'fliq', cap: 'Standup night in the city — wait till the punchline #comedy #fliq #india', loc: 'Mumbai, IN', seed: 'f_sub1', mediaSrc: './assets/media/comedy_stage.jpg', mediaType: 'image', audio: 'Standup Stage Bounce · Chai Banter', tags: ['aarav.mono'], hrs: 3 },
      { u: 4, kind: 'post', cap: 'Pink City glowing at 6 AM before the traffic starts #jaipur #india #heritage', loc: 'Jaipur, IN', seed: 'p_des1', mediaSrc: './assets/media/jaipur_palace.jpg', mediaType: 'image', tags: ['zoya.studio'], hrs: 5 },
      { u: 3, kind: 'fliq', cap: 'Misty dawn on the Kerala backwaters. Headphones on #kerala #travel #fliq', loc: 'Alleppey, IN', seed: 'f_syn1', mediaSrc: './assets/media/kerala_backwaters.jpg', mediaType: 'image', audio: 'Alleppey Backwater Flute · Dev', tags: [], hrs: 6 },
      { u: 8, kind: 'post', cap: 'Steaming Hyderabadi dum biryani fresh off the flame #hyderabad #food #india', loc: 'Hyderabad, IN', seed: 'p_stu1', mediaSrc: './assets/media/hyderabadi_biryani.jpg', mediaType: 'image', tags: ['nisha.builds', 'aarav.mono'], hrs: 9 },
      { u: 0, kind: 'post', cap: 'Welcome to yuuuuv. Swipe left: Home → FLIQ → Chats → Search → Profile. #yuuuuv #yuvindia', loc: 'India', seed: 'p_wel1', tags: ['zoya.studio', 'nisha.builds'], hrs: 18 }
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
        mediaType: sp.mediaSrc ? (sp.mediaType || 'image') : 'art',
        mediaSrc: sp.mediaSrc || null,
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
      S = sr ? JSON.parse(sr) : { currentId: null, accounts: [], theme: 'dark', handlerReturnId: null };
    } catch (_) {
      S = { currentId: null, accounts: [], theme: 'dark', handlerReturnId: null };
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
    // Normalize new v3 fields
    D.users.forEach(u => {
      if (typeof u.suspended !== 'boolean') u.suspended = false;
      if (!u.source) u.source = 'native';
      if (typeof u.baseFollowers !== 'number') u.baseFollowers = 0;
      if (typeof u.baseFollowing !== 'number') u.baseFollowing = 0;
      if (typeof u.basePosts !== 'number') u.basePosts = 0;
    });
    if (!Array.isArray(D.handlerLog)) D.handlerLog = [];
    if (!Array.isArray(D.verifyRequests)) D.verifyRequests = [];
    if (!Array.isArray(D.notifications)) D.notifications = [];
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
    if (typeof S.handlerReturnId === 'undefined') S.handlerReturnId = null;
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
    if (u.suspended && u.role !== 'handler') return { ok: false, err: 'This account is suspended. Contact @yuuuuvsupport.' };
    if (u.password !== hashPass(password)) return { ok: false, err: 'Incorrect password.' };
    if (!S.accounts.includes(u.id)) S.accounts.push(u.id);
    S.currentId = u.id;
    S.handlerReturnId = null;
    u.online = true;
    save(); saveSession();
    return { ok: true, user: u };
  }

  function register({ username, name, email, password }) {
    const clean = Util.sanitizeUsername(username);
    if (clean.length < 3) return { ok: false, err: 'Username must be at least 3 characters.' };
    if (clean === 'yuuuuvsupport') return { ok: false, err: 'That username is reserved.' };
    if (getByUsername(clean)) return { ok: false, err: 'That u
