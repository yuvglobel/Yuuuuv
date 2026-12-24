/* yuuuuv — Inbox / Chats (Notes + Per-Chat Custom Theme Picker) */
(function () {
  'use strict';
  const { $, $$, esc, el, ago, haptic, verifiedHTML, avatarHTML, hydrate, toast, sheet, modal, openOverlay, closeOverlay, emptyState } = U;

  let tab = 'primary'; // 'primary' | 'unread'

  function render() {
    const page = $('#page-inbox');
    if (!page) return;
    const me = Store.currentUser();
    if (!me) return;
    const threads = Store.myThreads();
    const list = tab === 'unread' ? threads.filter(t => (t.unreadBy || []).includes(me.id)) : threads;
    const noteUsers = Store.data().users.filter(u => u.id !== me.id && u.note);

    page.innerHTML = `
      <header class="inbox-head">
        <button class="row" style="gap:5px" id="inboxAcct">
          <h2>${esc(me.username)} ${verifiedHTML(me, 14)} ${Ic('chevronDown', 15)}</h2>
        </button>
        <div class="row" style="gap:2px">
          <button class="icon-btn" id="inboxNew">${Ic('edit', 21)}</button>
          <button class="icon-btn" id="inboxBackHome" aria-label="Home">${Ic('chevron', 21)}</button>
        </div>
      </header>
      <div class="page-inner">
        <div style="padding:10px 14px 2px">
          <div class="searchbar">${Ic('search', 16)}<input id="chatFilter" placeholder="Search chats…"></div>
        </div>
        <!-- Notes bar (Instagram-style) -->
        <div class="notes-row scroll-x" data-no-swipe="1">
          <button class="note-item" id="myNoteBtn">
            <span class="note-bubble">${esc(me.note || 'Note…')}</span>
            ${avatarHTML(me, { size: 'lg' })}
            <span class="note-name">Your note</span>
          </button>
          ${noteUsers.map(u => `<button class="note-item" data-dm-user="${esc(u.id)}">
            <span class="note-bubble">${esc(u.note)}</span>
            ${avatarHTML(u, { size: 'lg', online: true })}
            <span class="note-name">${esc(u.username)}</span>
          </button>`).join('')}
        </div>
        <div class="inbox-tabs">
          <button class="inbox-tab ${tab === 'primary' ? 'active' : ''}" data-itab="primary">Messages (${threads.length})</button>
          <button class="inbox-tab ${tab === 'unread' ? 'active' : ''}" data-itab="unread">Unread (${Store.unreadChatCount()})</button>
        </div>
        <div id="chatList">
          ${list.length ? list.map(t => chatRowHTML(t, me)).join('') : emptyState('dm', 'No chats here', 'Tap the compose icon to start a conversation.')}
        </div>
      </div>`;

    hydrate(page);
    $('#inboxAcct', page).onclick = () => U.openAccountSwitcherSheet();
    $('#inboxBackHome', page).onclick = () => App.goTo(0);
    $('#inboxNew', page).onclick = openNewChatSheet;
    $$('[data-itab]', page).forEach(b => b.onclick = () => { tab = b.dataset.itab; render(); });
    $$('[data-dm-user]', page).forEach(b => b.onclick = () => {
      const th = Store.getOrCreateThread(b.dataset.dmUser);
      openChat(th.id);
    });
    $$('[data-open-th]', page).forEach(b => b.onclick = () => openChat(b.dataset.openTh));
    $('#myNoteBtn', page).onclick = async () => {
      const val = await modal({
        title: 'Share a note',
        text: 'Shown above your inbox to people you follow.',
        input: true,
        value: me.note || '',
        placeholder: 'What’s on your mind? (max 60 chars)',
        confirmText: 'Save note'
      });
      if (val !== null) { Store.setNote(val); render(); toast(val.trim() ? 'Note shared' : 'Note cleared'); }
    };
    $('#chatFilter', page).addEventListener('input', (e) => {
      const q = e.target.value.toLowerCase();
      $$('[data-open-th]', page).forEach(row => {
        row.style.display = row.dataset.search.includes(q) ? '' : 'none';
      });
    });
  }

  function chatRowHTML(th, me) {
    const otherId = th.members.find(id => id !== me.id);
    const other = Store.getUser(otherId);
    if (!other) return '';
    const last = th.messages[th.messages.length - 1];
    const unread = (th.unreadBy || []).includes(me.id);
    const themeObj = Store.CHAT_THEMES.find(x => x.id === th.theme) || Store.CHAT_THEMES[0];
    return `<button class="chat-row ${unread ? 'unread' : ''}" style="width:100%;text-align:left" data-open-th="${esc(th.id)}" data-search="${esc((other.username + ' ' + other.name).toLowerCase())}">
      ${avatarHTML(other, { size: 'md', online: true })}
      <div class="cr-meta">
        <div class="cr-name">${esc(other.username)} ${verifiedHTML(other, 13)}</div>
        <div class="cr-last">${last ? (last.from === me.id ? 'You: ' : '') + esc(last.text || 'Sent a photo') + ' · ' + ago(last.ts) : 'Say hi!'} · ${esc(themeObj.name)}</div>
      </div>
      ${unread ? `<span class="cr-unread-dot"></span>` : ''}
    </button>`;
  }

  function openNewChatSheet() {
    const me = Store.currentUser();
    const users = Store.data().users.filter(u => u.id !== me.id);
    const s = sheet({
      title: 'New message',
      content: users.map(u => `<button class="people-row" style="width:100%;text-align:left" data-nc="${esc(u.id)}">
        ${avatarHTML(u, { size: 'md' })}
        <div class="who"><div class="u">${esc(u.username)} ${verifiedHTML(u, 13)}</div><div class="s">${esc(u.name)}</div></div>
      </button>`).join('')
    });
    $$('[data-nc]', s.body).forEach(b => b.onclick = () => {
      s.close();
      const th = Store.getOrCreateThread(b.dataset.nc);
      openChat(th.id);
    });
  }

  function openChat(threadId) {
    const me = Store.currentUser();
    const th = Store.getThread(threadId);
    if (!me || !th) return;
    Store.markThreadRead(threadId);
    const otherId = th.members.find(id => id !== me.id);
    const other = Store.getUser(otherId);
    let replyTo = null;

    const ov = el(`<div class="overlay chat-view" data-chat-theme="${esc(th.theme || 'mono')}">
      <div class="overlay-head">
        <button class="icon-btn" data-close>${Ic('back', 24)}</button>
        <button class="row" style="flex:1;min-width:0;text-align:left" data-prof>
          ${avatarHTML(other, { size: 'sm', online: true })}
          <div style="min-width:0">
            <div class="bold sm" style="display:flex;align-items:center;gap:4px">${esc(other ? other.username : 'chat')} ${verifiedHTML(other, 13)}</div>
            <div class="tiny" style="opacity:.65">${other && other.online ? 'Active now' : 'yuuuuv chat'}</div>
          </div>
        </button>
        <button class="icon-btn" data-theme-pick title="Chat theme">${Ic('palette', 21)}</button>
      </div>
      <div class="chat-messages" id="chatMsgs"></div>
      <div id="replyBar" class="hidden" style="padding:6px 14px;font-size:12px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid rgba(128,128,128,.16)">
        <span id="replyText"></span>
        <button id="replyCancel">${Ic('close', 16)}</button>
      </div>
      <div class="chat-composer">
        <button class="icon-btn" id="chatImg" aria-label="Send photo">${Ic('image', 21)}</button>
        <div class="chat-input-pill">
          <input id="chatInp" placeholder="Message…" autocomplete="off">
          <button class="chat-send-btn" id="chatSend" aria-label="Send">${Ic('send', 16)}</button>
        </div>
      </div>
    </div>`);

    const applyChatTheme = (tid) => {
      const tObj = Store.CHAT_THEMES.find(x => x.id === tid) || Store.CHAT_THEMES[0];
      ov.setAttribute('data-chat-theme', tObj.id);
      ov.classList.remove('is-light-chat', 'is-dark-chat');
      if (tObj.id !== 'mono') ov.classList.add(tObj.light ? 'is-light-chat' : 'is-dark-chat');
    };
    applyChatTheme(th.theme || 'mono');

    openOverlay(ov, { onClose: () => render() });
    hydrate(ov);

    const drawMsgs = () => {
      const fresh = Store.getThread(threadId);
      const box = $('#chatMsgs', ov);
      if (!fresh.messages.length) {
        box.innerHTML = `<div class="center" style="margin:auto;opacity:.65;padding:30px">
          ${avatarHTML(other, { size: 'lg' })}
          <div class="bold" style="margin-top:10px">${esc(other ? other.username : '')}</div>
          <div class="tiny" style="margin-top:4px">Tap the palette icon above to change this chat’s theme.</div>
        </div>`;
        hydrate(box);
        return;
      }
      box.innerHTML = fresh.messages.map(m => {
        const isMe = m.from === me.id;
        return `<div class="msg-row ${isMe ? 'me' : 'them'}" data-mid="${esc(m.id)}">
          ${m.replyTo ? `<div class="msg-reply-ref">${esc(m.replyTo.slice(0, 48))}</div>` : ''}
          <div class="msg-bubble">
            ${m.image ? `<img src="${esc(m.image)}" alt="photo" style="margin-bottom:${m.text ? 6 : 0}px">` : ''}
            ${m.text ? esc(m.text) : ''}
          </div>
          ${m.react ? `<span class="msg-react">${esc(m.react)}</span>` : ''}
          <div class="msg-time">${Util.fmtTime(m.ts)}</div>
        </div>`;
      }).join('');
      box.scrollTop = box.scrollHeight;
      $$('[data-mid]', box).forEach(row => {
        row.onclick = () => {
          const mid = row.dataset.mid;
          const m = fresh.messages.find(x => x.id === mid);
          if (!m) return;
          const s = sheet({
            title: 'Message',
            content: `
              <div class="row" style="justify-content:space-around;padding:8px 0 14px;border-bottom:1px solid var(--border-soft)">
                ${['❤️', '🔥', '😂', '👏', '😮', '✦'].map(em => `<button style="font-size:26px" data-em="${em}">${em}</button>`).join('')}
              </div>
              <button class="sheet-item" data-do-reply>${Ic('reply', 19)} Reply</button>
            `
          });
          $$('[data-em]', s.body).forEach(b => b.onclick = () => {
            Store.reactMessage(threadId, mid, b.dataset.em);
            s.close();
            drawMsgs();
          });
          $('[data-do-reply]', s.body).onclick = () => {
            replyTo = m.text || 'Photo';
            $('#replyBar', ov).classList.remove('hidden');
            $('#replyText', ov).textContent = `Replying to: ${replyTo.slice(0, 36)}`;
            s.close();
            $('#chatInp', ov).focus();
          };
        };
      });
    };
    drawMsgs();

    const send = () => {
      const inp = $('#chatInp', ov);
      const txt = inp.value.trim();
      if (!txt) return;
      Store.sendMessage(threadId, { text: txt, replyTo });
      inp.value = '';
      replyTo = null;
      $('#replyBar', ov).classList.add('hidden');
      haptic(8);
      drawMsgs();
    };
    $('#chatSend', ov).onclick = send;
    $('#chatInp', ov).addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
    $('#replyCancel', ov).onclick = () => { replyTo = null; $('#replyBar', ov).classList.add('hidden'); };

    $('#chatImg', ov).onclick = async () => {
      const file = await Util.pickFile({ imageOnly: true });
      if (!file) return;
      const src = await Util.fileToDataURL(file, 720);
      Store.sendMessage(threadId, { image: src, text: '' });
      drawMsgs();
    };

    $('[data-theme-pick]', ov).onclick = () => {
      const cur = Store.getThread(threadId).theme || 'mono';
      const s = sheet({
        title: 'Chat theme',
        content: `
          <div class="tiny muted" style="padding:0 2px 8px">Themes apply only to this chat. The rest of yuuuuv stays pure monochrome.</div>
          <div class="chat-theme-grid">
            ${Store.CHAT_THEMES.map(t => `<button class="chat-theme-card ${cur === t.id ? 'active' : ''}" data-ct="${esc(t.id)}">
              <span class="chat-theme-swatch" style="background:${t.swatch}"></span>
              <span>${esc(t.name)}</span>
            </button>`).join('')}
          </div>`
      });
      $$('[data-ct]', s.body).forEach(b => b.onclick = () => {
        Store.setThreadTheme(threadId, b.dataset.ct);
        applyChatTheme(b.dataset.ct);
        toast(`Chat theme: ${Store.CHAT_THEMES.find(x => x.id === b.dataset.ct).name}`);
        s.close();
      });
    };

    $('[data-prof]', ov).onclick = () => { if (other) ProfileView.open(other.id); };
    $('[data-close]', ov).onclick = () => closeOverlay(ov);
  }

  window.InboxView = { render, openChat };
})();
