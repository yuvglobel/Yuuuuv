    },
    {
      u: 'urban.india', cat: 'Civic', artKind: 'civic', artTag: 'SMART CITIES',
      artTitle: 'Footpaths & Heat Action Plans for 2027 Summers',
      artSub: 'Shaded streets • Cooling centers • Urban trees',
      text: 'With hotter Indian summers, city planners are pushing shaded bus stops, cool-roof paints, and more street trees. How walkable is your neighborhood right now? #Cities #Climate #India'
    },
    {
      u: 'youth.vote', cat: 'Civic', artKind: 'civic', artTag: 'VOTER GUIDE',
      artTitle: 'Top Issues Young Voters Rank #1 This Year',
      artSub: 'Jobs • Education • Transit • Digital privacy',
      text: 'Across campus polls nationwide, quality jobs, affordable higher education, reliable public transport, and digital safety top young voters’ checklists. Which one is #1 for you? #India #Civic #Youth',
      poll: ['Jobs & Skills', 'Transit & Clean Air']
    },
    {
      u: 'econ.chai', cat: 'Civic', artKind: 'civic', artTag: 'ECONOMY NOTE',
      artTitle: 'UPI Goes Global: Next Stop for India’s Exports',
      artSub: 'Cross-border payments & small merchant reach',
      text: 'Quick explainer: Digital payment links make cross-border shopping & tourism smoother for Indian families and small businesses alike. Big win for everyday ease. #Economy #UPI #India'
    },
    {
      u: 'comedy.thread', cat: 'Comedy', artKind: 'comedy', artTag: 'CRICKET COMEDY',
      artTitle: 'When You Turn Off TV Because Team Is Losing',
      artSub: 'Suddenly they hit 3 sixes in a row',
      text: 'Scientific fact: 90% of Indian cricket fans genuinely believe sitting in a slightly different sofa angle changes match outcomes. #Cricket #Comedy #India'
    },
    {
      u: 'techpulse_in', cat: 'Tech', artKind: 'india', artTag: 'TECH INDIA',
      artTitle: 'India’s Regional Language AI Wave Is Taking Off',
      artSub: 'Voice tools in Hindi, Tamil, Telugu, Bengali & more',
      text: 'Voice-first regional apps are bringing millions of new Indian users online effortlessly. The next billion users won’t just type in English. #Tech #India #AI'
    },
    {
      u: 'cinema_talk', cat: 'Cinema', artKind: 'india', artTag: 'CINEMA TALK',
      artTitle: 'Pan-India Cinema: Stories Winning Across Languages',
      artSub: 'Strong regional roots • Universal emotions',
      text: 'Malayalam thrillers, Tamil dramas, Telugu spectacles, Marathi gems, Hindi classics — Indian cinema has never felt more united or exciting. Drop your latest 10/10 pick! #Cinema #India'
    },
    {
      u: 'space_brief', cat: 'Science', artKind: 'india', artTag: 'SPACE INDIA',
      artTitle: 'Next Milestone Missions on India’s Space Calendar',
      artSub: 'Science • Satellites • Youth inspiration',
      text: 'Every launch livestream pulls millions of Indian students to watch together. Science communication has never been brighter across the country. #Space #India #Science'
    }
  ];

  let state = null;

  function load() {
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      state = raw ? JSON.parse(raw) : { autoDaily: true, lastSyncDay: '', lastSyncTs: 0, cursorIg: 0, cursorX: 0, history: [] };
    } catch (_) {
      state = { autoDaily: true, lastSyncDay: '', lastSyncTs: 0, cursorIg: 0, cursorX: 0, history: [] };
    }
    if (typeof state.autoDaily !== 'boolean') state.autoDaily = true;
    if (!Array.isArray(state.history)) state.history = [];
    if (typeof state.cursorIg !== 'number') state.cursorIg = 0;
    if (typeof state.cursorX !== 'number') state.cursorX = 0;
  }

  function save() {
    try { localStorage.setItem(SYNC_KEY, JSON.stringify(state)); } catch (_) {}
  }

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function ensureAccounts() {
    INDIA_IG_CREATORS.forEach(a => Store.ensureDemoUser(a));
    if (window.SparksStore) {
      INDIA_SPARKS_CREATORS.forEach(a => SparksStore.ensureDemoUser(a));
    }
  }

  function syncBatch(opts) {
    opts = opts || {};
    const igCount = typeof opts.igCount === 'number' ? opts.igCount : 6;
    const xCount = typeof opts.xCount === 'number' ? opts.xCount : 6;
    const reason = opts.reason || 'Feed refresh';
    const day = todayStr();

    ensureAccounts();

    const igUsers = Store.data().users;
    const xUsers = window.SparksStore ? SparksStore.data().users : [];
    const addedIg = [];
    const addedX = [];

    for (let i = 0; i < igCount; i++) {
      const tpl = FLIQ_POOL[(state.cursorIg + i) % FLIQ_POOL.length];
      const author = Store.getByUsername(tpl.u);
      if (!author) continue;
      const seedKey = `${tpl.artKind || 'in'}_${day}_${state.cursorIg + i}_${Math.random().toString(36).slice(2, 5)}`;
      const likes = igUsers.filter((u, idx) => u.id !== author.id && (idx + i) % 3 === 0).slice(0, 5).map(u => u.id);
      const reposts = i % 2 === 0 ? [igUsers[(i + 2) % igUsers.length].id].filter(id => id !== author.id) : [];
      const post = Store.addDemoPost({
        userId: author.id,
        kind: tpl.kind,
        category: tpl.cat || 'India',
        mediaSrc: tpl.mediaSrc || null,
        mediaType: tpl.mediaSrc ? 'image' : 'art',
        seed: seedKey,
        artKind: tpl.artKind || 'india',
        artTag: tpl.artTag || 'INDIA',
        artTitle: tpl.artTitle || '',
        artSub: tpl.artSub || '',
        caption: tpl.cap,
        location: tpl.loc || 'India',
        audio: tpl.audio || '',
        likes,
        reposts,
        originDay: day,
        ts: Date.now() - (i * 18 * 60e3)
      });
      if (post) addedIg.push(post);
    }
    state.cursorIg = (state.cursorIg + igCount) % FLIQ_POOL.length;

    if (window.SparksStore) {
      for (let i = 0; i < xCount; i++) {
        const tpl = SPARK_POOL[(state.cursorX + i) % SPARK_POOL.length];
        const author = SparksStore.getByUsername(tpl.u);
        if (!author) continue;
        const seedKey = `${tpl.artKind || 'in'}_sp_${day}_${state.cursorX + i}_${Math.random().toString(36).slice(2, 5)}`;
        const likes = xUsers.filter((u, idx) => u.id !== author.id && (idx + i) % 3 === 0).slice(0, 4).map(u => u.id);
        const resparks = i % 2 === 0 ? [xUsers[(i + 1) % xUsers.length].id].filter(id => id !== author.id) : [];
        const poll = tpl.poll ? { options: tpl.poll.map(t => ({ text: t, votes: [] })) } : null;
        const sp = SparksStore.createSpark({
          userId: author.id,
          category: tpl.cat || 'India',
          text: tpl.text,
          mediaSrc: tpl.mediaSrc || null,
          seed: seedKey,
          artKind: tpl.artKind || 'civic',
          artTag: tpl.artTag || 'INDIA',
          artTitle: tpl.artTitle || '',
          artSub: tpl.artSub || '',
          source: 'creator_in',
          originDay: day,
          likes,
          resparks,
          poll,
          ts: Date.now() - (i * 15 * 60e3)
        });
        if (sp) addedX.push(sp);
      }
      state.cursorX = (state.cursorX + xCount) % SPARK_POOL.length;
    }

    state.lastSyncDay = day;
    state.lastSyncTs = Date.now();
    state.history.unshift({
      id: 'sy_' + Date.now().toString(36),
      day,
      ts: state.lastSyncTs,
      reason,
      igAdded: addedIg.length,
      xAdded: addedX.length
    });
    if (state.history.length > 30) state.history.length = 30;
    save();

    return { igAdded: addedIg.length, xAdded: addedX.length, day };
  }

  function autoCheckDaily() {
    load();
    ensureAccounts();
    if (!state.autoDaily) return null;
    const today = todayStr();
    if (state.lastSyncDay !== today) {
      // Generous initial pan-India feed with Comedy FLIQs + Civic/Political Sparks
      const isInitial = !state.lastSyncDay;
      return syncBatch({
        igCount: isInitial ? 12 : 6,
        xCount: isInitial ? 8 : 5,
        reason: isInitial ? 'All-India feed ready' : 'Daily India refresh'
      });
    }
    return null;
  }

  function setAutoDaily(on) {
    state.autoDaily = !!on;
    save();
  }

  function getStatus() {
    const igUsers = Store.data().users.filter(u => u.source === 'creator_in');
    const igPosts = Store.data().posts.filter(p => p.source === 'creator_in');
    const igFliqs = igPosts.filter(p => p.kind === 'fliq');
    const comedyCount = igPosts.filter(p => p.category === 'Comedy').length;
    const xUsers = window.SparksStore ? SparksStore.data().users.filter(u => u.source === 'creator_in') : [];
    const xSparks = window.SparksStore ? SparksStore.data().sparks.filter(s => !s.parentId) : [];
    const civicCount = xSparks.filter(s => s.category === 'Civic').length;
    return {
      autoDaily: state.autoDaily,
      lastSyncDay: state.lastSyncDay,
      lastSyncTs: state.lastSyncTs,
      history: state.history || [],
      totalUsers: Store.COMMUNITY_STATS.totalUsers,
      totalFliqs: Store.COMMUNITY_STATS.totalFliqs + igFliqs.length,
      totalSparks: (window.SparksStore ? SparksStore.COMMUNITY_STATS.totalSparks : 9410200) + xSparks.length,
      igAccounts: igUsers.length,
      igPosts: igPosts.length,
      igFliqs: igFliqs.length,
      comedyCount,
      xAccounts: xUsers.length,
      xTweets: xSparks.length,
      civicCount
    };
  }

  load();

  window.DemoSync = {
    IG_DEMO_ACCOUNTS: INDIA_IG_CREATORS,
    X_DEMO_ACCOUNTS: INDIA_SPARKS_CREATORS,
    autoCheckDaily,
    syncBatch,
    setAutoDaily,
    getStatus,
    ensureAccounts
  };
  window.FeedSync = window.DemoSync;
})();
