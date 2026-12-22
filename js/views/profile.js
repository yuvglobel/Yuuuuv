/* yuuuuv — Profile View (Posts / FLIQ / Reposts / Tagged + QR Share + Edit + Multi-account) */
(function () {
  'use strict';
  const { $, $$, esc, el, fmtNum, verifiedHTML, avatarHTML, artHTML, hydrate, toast, sheet, modal, openOverlay, closeOverlay, openQRProfile, emptyState } = U;

  function open(userId) {
    const me = Store.currentUser();
    const u = Store.getUser(userId || (me && me.id));
    if (!me || !u) return;
    const isMe = u.id === me.id;
    let ptab = 'posts'; // 'posts' | 'fliq' | 'reposts' | 'tagged'

    const ov = el(`<div class="overlay">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('back', 24)}</button>
        <button class="row" style="flex:1;min-width:0;gap:4px" id="profHeaderBtn">
          <h2 style="flex:0 1 auto">${esc(u.username)} ${verifiedHTML(u, 15)}</h2>
          ${isMe ? Ic('chevronDown', 16) : ''}
        </button>
        ${isMe ? `<button class="icon-btn" id="profCreate" aria-label="Create">${Ic('plusSq', 22)}</button>
                  <button class="icon-btn" id="profSettings" aria-label="Settings">${Ic('menu', 23)}</button>`
               : `<button class="icon-btn" id="profQR" aria-label="QR Code">${Ic('qr', 21)}</button>`}
      </div>
      <div class="overlay-body" id="profBody"></div>
    </div>`);
    openOverlay(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);
    if (isMe) {
      $('#profHeaderBtn', ov).onclick = () => U.openAccountSwitcherSheet();
      $('#profCreate', ov).onclick = () => CreateView.open('post');
      $('#profSettings', ov).onclick = () => SettingsView.open();
    } else {
      $('#profQR', ov).onclick = () => openQRProfile(u);
    }

    const draw = () => {
      const fresh = Store.getUser(u.id);
      const curMe = Store.currentUser();
      const body = $('#profBody', ov);
      if (!fresh || !body) return;
      const allPosts = Store.data().posts.filter(p => !(fresh.archived || []).includes(p.id));
      const userPosts = allPosts.filter(p => p.userId === fresh.id && p.kind !== 'fliq');
      const userFliqs = allPosts.filter(p => p.userId === fresh.id && p.kind === 'fliq');
      const userReposts = allPosts.filter(p => (p.reposts || []).includes(fresh.id));
      const userTagged = allPosts.filter(p => (p.tagged || []).includes(fresh.id));
      const sparkCount = Store.data().sparks.filter(s => s.userId === fresh.id && !s.parentId).length;
      const isFollowing = curMe.following.includes(fresh.id);
      const activeList = ptab === 'fliq' ? userFliqs : ptab === 'reposts' ? userReposts : ptab === 'tagged' ? userTagged : allPosts.filter(p => p.userId === fresh.id);

      body.innerHTML = `
        <div class="prof-top">
          ${avatarHTML(fresh, { size: 'xl', ring: Store.activeStories().some(s => s.userId === fresh.id) })}
          <div class="prof-stats">
            <div class="prof-stat"><b>${fmtNum(userPosts.length + userFliqs.length)}</b><span>posts</span></div>
            <button class="prof-stat" id="stFollowers"><b>${fmtNum(fresh.followers.length)}</b><span>followers</span></button>
            <button class="prof-stat" id="stFollowing"><b>${fmtNum(fresh.following.length)}</b><span>following</span></button>
          </div>
        </div>
        <div class="prof-bio">
          <div class="pb-name">${esc(fresh.name)} ${verifiedHTML(fresh, 13)} ${fresh.role === 'handler' ? `<span class="chip">Handler</span>` : ''}</div>
          ${fresh.category ? `<div class="pb-cat">${esc(fresh.category)}</div>` : ''}
          ${fresh.bio ? `<div style="white-space:pre-line">${esc(fresh.bio)}</div>` : ''}
          ${fresh.link ? `<span class="pb-link">${esc(fresh.link)}</span>` : ''}
        </div>
        <div class="prof-actions">
          ${isMe ? `
            <button class="btn btn-subtle" id="btnEditProf">Edit profile</button>
            <button class="btn btn-subtle" id="btnShareQR">${Ic('qr', 15)} Share profile</button>
            ${fresh.role === 'handler' ? `<button class="btn btn-primary" id="btnHandler">${Ic('shield', 15)} Handler</button>` : ''}
          ` : `
            <button class="btn ${isFollowing ? 'btn-subtle' : 'btn-primary'}" id="btnFollow">${isFollowing ? 'Following' : 'Follow'}</button>
            <button class="btn btn-subtle" id="btnMsg">Message</button>
            <button class="btn btn-subtle icon-act" id="btnShareQR" aria-label="Share">${Ic('qr', 16)}</button>
          `}
        </div>
        <button class="prof-sparks-pill" id="btnProfSparks" style="width:calc(100% - 32px)">
          <span class="row" style="gap:7px">${Ic('sparks', 16)} <span>${esc(fresh.username)} on Sparks</span></span>
          <span class="tiny muted">${sparkCount} sparks →</span>
        </button>
        <div class="prof-tabs">
          <button class="prof-tab ${ptab === 'posts' ? 'active' : ''}" data-pt="posts" title="Posts">${Ic('grid', 21)}</button>
          <button class="prof-tab ${ptab === 'fliq' ? 'active' : ''}" data-pt="fliq" title="FLIQ">${Ic('fliq', 21)}</button>
          <button class="prof-tab ${ptab === 'reposts' ? 'active' : ''}" data-pt="reposts" title="Reposts">${Ic('repost', 21)}</button>
          <button class="prof-tab ${ptab === 'tagged' ? 'active' : ''}" data-pt="tagged" title="Tagged">${Ic('tagPerson', 21)}</button>
        </div>
        ${activeList.length ? `<div class="prof-grid">${activeList.map(p => `<button class="prof-tile" data-open-post="${esc(p.id)}">
          ${artHTML(p, { w: 3, h: 4, px: 300, hideLens: true })}
          ${p.kind === 'fliq' ? `<span class="tile-ic">${Ic('fliq', 16)}</span>` : ''}
          ${ptab === 'reposts' ? `<span class="tile-ic">${Ic('repost', 16)}</span>` : ''}
        </button>`).join('')}</div>`
        : emptyState(ptab === 'fliq' ? 'fliq' : ptab === 'reposts' ? 'repost' : ptab === 'tagged' ? 'tagPerson' : 'camera',
          `No ${ptab} yet`, isMe ? 'Share your first moment to fill your grid.' : 'Nothing here yet.')}`;

      hydrate(body);

      $$('[data-pt]', body).forEach(b => b.onclick = () => { ptab = b.dataset.pt; draw(); });
      $$('[data-open-post]', body).forEach(b => b.onclick = () => HomeView.openPostDetail(b.dataset.openPost));
      $('#btnProfSparks', body).onclick = () => SparksView.open();
      $('#btnShareQR', body).onclick = () => openQRProfile(fresh);
      $('#stFollowers', body).onclick = () => openPeopleList('Followers', fresh.followers);
      $('#stFollowing', body).onclick = () => openPeopleList('Following', fresh.following);

      if (isMe) {
        $('#btnEditProf', body).onclick = () => openEditProfile(draw);
        const hb = $('#btnHandler', body);
        if (hb) hb.onclick = () => HandlerView.open();
      } else {
        $('#btnFollow', body).onclick = () => { Store.toggleFollow(fresh.id); draw(); };
        $('#btnMsg', body).onclick = () => {
          const th = Store.getOrCreateThread(fresh.id);
          InboxView.openChat(th.id);
        };
      }
    };
    draw();
  }

  function openPeopleList(title, ids) {
    const users = (ids || []).map(Store.getUser).filter(Boolean);
    const s = sheet({
      title: `${title} (${users.length})`,
      content: users.length ? users.map(u => `<button class="people-row" style="width:100%;text-align:left" data-pu="${esc(u.id)}">
        ${avatarHTML(u, { size: 'md' })}
        <div class="who"><div class="u">${esc(u.username)} ${verifiedHTML(u, 13)}</div><div class="s">${esc(u.name)}</div></div>
      </button>`).join('') : `<div class="center muted tiny" style="padding:26px">No users yet.</div>`
    });
    $$('[data-pu]', s.body).forEach(b => b.onclick = () => { s.close(); open(b.dataset.pu); });
  }

  function openEditProfile(onDone) {
    const me = Store.currentUser();
    if (!me) return;
    const ov = el(`<div class="overlay">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('close', 22)}</button>
        <h2>Edit profile</h2>
        <button class="btn btn-primary btn-sm" id="epSave">Save</button>
      </div>
      <div class="overlay-body" style="padding:18px 16px;display:flex;flex-direction:column;gap:14px">
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px">
          <div id="epAv">${avatarHTML(me, { size: 'xl' })}</div>
          <button class="btn btn-outline btn-xs" id="epPhoto">Change photo</button>
        </div>
        <div class="field"><label>Name</label><input class="input" id="epName" value="${esc(me.name)}" maxlength="40"></div>
        <div class="field"><label>Username</label><input class="input" id="epUser" value="${esc(me.username)}" maxlength="24"></div>
        <div class="field"><label>Category</label><input class="input" id="epCat" value="${esc(me.category || '')}" placeholder="Creator, Photographer, Designer…"></div>
        <div class="field"><label>Bio</label><textarea class="input textarea" id="epBio" maxlength="160">${esc(me.bio || '')}</textarea></div>
        <div class="field"><label>Link</label><input class="input" id="epLink" value="${esc(me.link || '')}" placeholder="yourwebsite.com"></div>
      </div>
    </div>`);
    let newPhoto = me.photo;
    openOverlay(ov);
    hydrate(ov);
    $('[data-close]', ov).onclick = () => closeOverlay(ov);
    $('#epPhoto', ov).onclick = async () => {
      const f = await Util.pickFile({ imageOnly: true });
      if (!f) return;
      newPhoto = await Util.fileToDataURL(f, 400);
      $('#epAv', ov).innerHTML = `<span class="av sz-xl"><img src="${esc(newPhoto)}" alt=""></span>`;
    };
    $('#epSave', ov).onclick = () => {
      const nu = Util.sanitizeUsername($('#epUser', ov).value);
      if (nu.length < 3) { toast('Username too short'); return; }
      const existing = Store.getByUsername(nu);
      if (existing && existing.id !== me.id) { toast('Username already taken'); return; }
      Store.updateProfile(me.id, {
        name: $('#epName', ov).value.trim() || nu,
        username: nu,
        category: $('#epCat', ov).value.trim(),
        bio: $('#epBio', ov).value.trim(),
        link: $('#epLink', ov).value.trim(),
        photo: newPhoto
      });
      toast('Profile saved');
      closeOverlay(ov);
      if (onDone) onDone();
      if (window.App) App.refreshAll();
    };
  }

  window.ProfileView = { open, openEditProfile };
})();
