    save();
    return true;
  }
  function toggleLike(id) {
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
  function toggleSave(id) {
    const me = currentUser();
    if (!me) return false;
    if (!me.saved) me.saved = [];
    const i = me.saved.indexOf(id);
    if (i >= 0) { me.saved.splice(i, 1); save(); return false; }
    me.saved.push(id);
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

  function ensureDemoUser(spec) {
    const clean = Util.sanitizeUsername(spec.username);
    let u = getByUsername(clean);
    if (u) return u;
    u = {
      id: uid('su'),
      username: clean,
      name: spec.name || clean,
      email: '',
      password: hashPass(spec.password || 'sparks1234'),
      bio: spec.bio || '',
      link: spec.link || '',
      location: spec.location || 'India',
      category: spec.category || 'Creator',
      verified: spec.verified || null,
      source: 'creator_in',
      originHandle: spec.originHandle || ('@' + clean),
      avatarSeed: spec.avatarSeed || ('sx_' + clean),
      photo: spec.photo || null,
      baseFollowers: spec.baseFollowers || (180000 + Math.floor(Math.random() * 2100000)),
      baseFollowing: spec.baseFollowing || (80 + Math.floor(Math.random() * 320)),
      followers: [],
      following: [],
      saved: [],
      suspended: false,
      joinDate: Date.now() - (spec.ageDays || 200) * 86400e3
    };
    D.users.push(u);
    save();
    return u;
  }

  function notify(to, from, type, text, refId) {
    if (!to || (from && to === from)) return;
    D.notifications.unshift({ id: uid('sn'), to, from: from || '', type, text, refId: refId || '', ts: Date.now(), read: false });
    if (D.notifications.length > 150) D.notifications.length = 150;
  }
  function myNotifs() {
    const me = currentUser();
    if (!me) return [];
    return D.notifications.filter(n => n.to === me.id);
  }
  function unreadNotifCount() { return myNotifs().filter(n => !n.read).length; }
  function markNotifsRead() {
    const me = currentUser();
    if (!me) return;
    D.notifications.forEach(n => { if (n.to === me.id) n.read = true; });
    save();
  }

  function trendingTags() {
    const counts = {};
    D.sparks.forEach(s => {
      const m = String(s.text || '').match(/#[a-zA-Z0-9_]+/g) || [];
      m.forEach(tag => { const k = tag.toLowerCase(); counts[k] = (counts[k] || 0) + 1; });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 12);
  }

  load();

  window.SparksStore = {
    COMMUNITY_STATS,
    data: () => D,
    save, resetAll,
    currentId, currentUser, deviceAccounts,
    getUser, getByUsername, login, register, switchAccount, logoutCurrent, removeAccount, updateProfile, changePassword,
    totalFollowers, totalFollowing, likeCount, resparkCount,
    isImpersonating, adminResetPassword, adminSetBadge, adminToggleSuspend, impersonateUser, exitImpersonation,
    toggleFollow, searchAccounts,
    createSpark, getSpark, deleteSpark, toggleLike, toggleRespark, toggleSave, votePoll,
    ensureDemoUser,
    myNotifs, unreadNotifCount, markNotifsRead,
    trendingTags
  };
})();
