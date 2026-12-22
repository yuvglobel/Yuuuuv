/* yuuuuv — core DOM & formatting utilities */
(function () {
  'use strict';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function el(html) {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  function fmtNum(n) {
    n = Number(n) || 0;
    if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '') + 'M';
    if (n >= 1e4) return (n / 1e3).toFixed(n >= 1e5 ? 0 : 1).replace(/\.0$/, '') + 'K';
    if (n >= 1000) return n.toLocaleString();
    return String(n);
  }

  function ago(ts) {
    const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return s + 's';
    const m = Math.floor(s / 60); if (m < 60) return m + 'm';
    const h = Math.floor(m / 60); if (h < 24) return h + 'h';
    const d = Math.floor(h / 24); if (d < 7) return d + 'd';
    const w = Math.floor(d / 7); if (w < 5) return w + 'w';
    return Math.floor(d / 30) + 'mo';
  }

  function agoLong(ts) {
    const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (s < 60) return 'Just now';
    const m = Math.floor(s / 60); if (m < 60) return m + (m === 1 ? ' minute ago' : ' minutes ago');
    const h = Math.floor(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    const d = Math.floor(h / 24); if (d < 7) return d + (d === 1 ? ' day ago' : ' days ago');
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function fmtDate(ts) {
    return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function fmtTime(ts) {
    return new Date(ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  }

  function haptic(ms) {
    try { if (navigator.vibrate) navigator.vibrate(ms || 10); } catch (_) {}
  }

  function debounce(fn, wait) {
    let t;
    return function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), wait || 180);
    };
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  function linkify(text) {
    const safe = esc(text);
    return safe
      .replace(/(^|\s)@([a-zA-Z0-9._]{2,24})/g, '$1<button type="button" class="mention" data-mention="$2">@$2</button>')
      .replace(/(^|\s)#([a-zA-Z0-9_]{1,32})/g, '$1<button type="button" class="hashtag" data-hashtag="$2">#$2</button>');
  }

  function pickFile(opts) {
    opts = opts || {};
    return new Promise((resolve) => {
      const inp = opts.imageOnly ? $('#imageOnlyPicker') : $('#filePicker');
      if (!inp) return resolve(null);
      inp.value = '';
      inp.accept = opts.accept || (opts.imageOnly ? 'image/*' : 'image/*,video/*');
      const done = () => {
        inp.removeEventListener('change', done);
        const f = inp.files && inp.files[0];
        resolve(f || null);
      };
      inp.addEventListener('change', done);
      inp.click();
    });
  }

  function fileToDataURL(file, maxDim) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Read failed'));
      reader.onload = () => {
        const src = String(reader.result);
        if (!maxDim || !file.type.startsWith('image/')) return resolve(src);
        const img = new Image();
        img.onerror = () => resolve(src);
        img.onload = () => {
          const w = img.naturalWidth || img.width;
          const h = img.naturalHeight || img.height;
          if (Math.max(w, h) <= maxDim) return resolve(src);
          const scale = maxDim / Math.max(w, h);
          const c = document.createElement('canvas');
          c.width = Math.round(w * scale);
          c.height = Math.round(h * scale);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.84));
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    });
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function sanitizeUsername(s) {
    return String(s || '').trim().replace(/^@+/, '').toLowerCase().replace(/[^a-z0-9._]/g, '');
  }

  function downloadDataURL(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename || 'yuuuuv.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  window.Util = {
    $, $$, esc, el, fmtNum, ago, agoLong, fmtDate, fmtTime,
    haptic, debounce, copyText, linkify, pickFile, fileToDataURL,
    clamp, sanitizeUsername, downloadDataURL
  };
})();
