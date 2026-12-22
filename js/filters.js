/* yuuuuv — Snapchat-style camera/photo filters & AR overlays */
(function () {
  'use strict';

  const FILTERS = [
    { id: 'none',      name: 'Normal',     css: 'none' },
    { id: 'noir',      name: 'Noir',       css: 'grayscale(1) contrast(1.38) brightness(0.95)' },
    { id: 'silver',    name: 'Silver',     css: 'grayscale(1) contrast(1.08) brightness(1.12)' },
    { id: 'ink',       name: 'Ink',        css: 'grayscale(1) contrast(1.8) brightness(0.9)' },
    { id: 'fade',      name: 'Fade',       css: 'contrast(0.84) brightness(1.12) saturate(0.75)' },
    { id: 'vivid',     name: 'Vivid',      css: 'contrast(1.18) saturate(1.45)' },
    { id: 'warm',      name: 'Golden',     css: 'sepia(0.32) contrast(1.08) brightness(1.05) saturate(1.2)' },
    { id: 'cool',      name: 'Ice',        css: 'hue-rotate(185deg) saturate(0.7) contrast(1.06) brightness(1.06)' },
    { id: 'vintage',   name: '90s Film',   css: 'sepia(0.45) contrast(1.08) brightness(0.94) saturate(0.85)', stamp: '90s' },
    { id: 'vhs',       name: 'VHS',        css: 'contrast(1.2) saturate(1.35) brightness(0.95)', vhs: true },
    { id: 'chrome',    name: 'Chrome',     css: 'contrast(1.3) saturate(0.25) brightness(1.08)' },
    { id: 'sunset',    name: 'Sunset',     css: 'sepia(0.4) hue-rotate(-22deg) saturate(1.55) contrast(1.08)' },
    { id: 'cyber',     name: 'Cyber',      css: 'hue-rotate(240deg) saturate(1.5) contrast(1.2)' },
    { id: 'emerald',   name: 'Emerald',    css: 'hue-rotate(95deg) saturate(1.15) contrast(1.08)' },
    { id: 'rose',      name: 'Blossom',    css: 'hue-rotate(-30deg) saturate(1.3) brightness(1.06)' },
    { id: 'dramatic',  name: 'Drama',      css: 'contrast(1.52) brightness(0.86) saturate(0.55)', vignette: true },
    { id: 'matte',     name: 'Matte',      css: 'contrast(0.82) brightness(1.08) sepia(0.12)' },
    { id: 'dream',     name: 'Dreamy',     css: 'brightness(1.14) contrast(0.92) saturate(1.15) blur(0.4px)' },
    { id: 'xpro',      name: 'X-Pro',      css: 'contrast(1.4) saturate(1.35) hue-rotate(8deg)' },
    { id: 'invert',    name: 'Negative',   css: 'invert(1) hue-rotate(180deg)' }
  ];

  // Snapchat-style fun AR lens overlays drawn live & baked onto canvas on save
  const LENSES = [
    { id: 'none',     name: 'None',      badge: '⊘' },
    { id: 'glasses',  name: 'Shades',    badge: '🕶️' },
    { id: 'ears',     name: 'Pup',       badge: '🐶' },
    { id: 'crown',    name: 'Crown',     badge: '👑' },
    { id: 'halo',     name: 'Halo',      badge: '😇' },
    { id: 'sparkles', name: 'Sparkles',  badge: '✨' },
    { id: 'hearts',   name: 'Hearts',    badge: '🖤' },
    { id: 'cat',      name: 'Cat',       badge: '🐱' },
    { id: 'cinema',   name: 'Cinema',    badge: '🎬' },
    { id: 'frame',    name: 'Polaroid',  badge: '🖼️' },
    { id: 'date',     name: 'Date',      badge: '📅' },
    { id: 'stars',    name: 'Starlight', badge: '✦' }
  ];

  function getFilter(id) {
    return FILTERS.find(f => f.id === id) || FILTERS[0];
  }

  function getLens(id) {
    return LENSES.find(l => l.id === id) || LENSES[0];
  }

  function drawLens(ctx, lensId, W, H, filter) {
    ctx.save();
    // Optional filter extras
    if (filter && filter.vignette) {
      const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.68)');
      ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    }
    if (filter && filter.vhs) {
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 2);
      ctx.font = `700 ${Math.round(W * 0.045)}px monospace`;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.fillText('PLAY ▶', W * 0.06, H * 0.08);
      ctx.fillText('REC ●', W * 0.72, H * 0.08);
    }
    if (filter && filter.stamp === '90s') {
      const now = new Date();
      ctx.font = `700 ${Math.round(W * 0.042)}px monospace`;
      ctx.fillStyle = 'rgba(255,175,70,0.9)';
      ctx.fillText(`'98 ${String(now.getMonth() + 1).padStart(2, '0')} ${String(now.getDate()).padStart(2, '0')}`, W * 0.62, H * 0.93);
    }

    if (!lensId || lensId === 'none') { ctx.restore(); return; }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (lensId === 'glasses') {
      ctx.font = `${Math.round(W * 0.36)}px serif`;
      ctx.fillText('🕶️', W * 0.5, H * 0.44);
    } else if (lensId === 'ears') {
      ctx.font = `${Math.round(W * 0.24)}px serif`;
      ctx.fillText('👂', W * 0.24, H * 0.26);
      ctx.fillText('👂', W * 0.76, H * 0.26);
      ctx.font = `${Math.round(W * 0.16)}px serif`;
      ctx.fillText('🐾', W * 0.5, H * 0.58);
      ctx.font = `800 ${Math.round(W * 0.04)}px sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fillText('WOOF', W * 0.5, H * 0.72);
    } else if (lensId === 'crown') {
      ctx.font = `${Math.round(W * 0.26)}px serif`;
      ctx.fillText('👑', W * 0.5, H * 0.24);
    } else if (lensId === 'halo') {
      ctx.strokeStyle = 'rgba(255,255,255,0.95)';
      ctx.lineWidth = Math.max(4, W * 0.015);
      ctx.shadowColor = 'rgba(255,255,255,0.8)';
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.ellipse(W * 0.5, H * 0.2, W * 0.22, H * 0.045, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (lensId === 'sparkles') {
      const pts = [[0.18, 0.2, 0.09], [0.82, 0.25, 0.11], [0.22, 0.75, 0.08], [0.78, 0.72, 0.1], [0.5, 0.15, 0.07], [0.86, 0.5, 0.06], [0.14, 0.48, 0.07]];
      pts.forEach(([x, y, s]) => {
        ctx.font = `${Math.round(W * s)}px serif`;
        ctx.fillText('✨', W * x, H * y);
      });
    } else if (lensId === 'hearts') {
      const pts = [[0.2, 0.22, 0.1], [0.8, 0.22, 0.1], [0.15, 0.58, 0.07], [0.84, 0.62, 0.08], [0.5, 0.16, 0.08]];
      ctx.fillStyle = '#fff';
      pts.forEach(([x, y, s]) => {
        ctx.font = `${Math.round(W * s)}px sans-serif`;
        ctx.fillText('♡', W * x, H * y);
      });
    } else if (lensId === 'cat') {
      // Drawn minimalist cat ears & whiskers
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.beginPath();
      ctx.moveTo(W * 0.22, H * 0.3); ctx.lineTo(W * 0.3, H * 0.14); ctx.lineTo(W * 0.4, H * 0.26); ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(W * 0.78, H * 0.3); ctx.lineTo(W * 0.7, H * 0.14); ctx.lineTo(W * 0.6, H * 0.26); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(2, W * 0.008);
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath(); ctx.moveTo(W * 0.14, H * (0.5 + i * 0.04)); ctx.lineTo(W * 0.34, H * (0.52 + i * 0.015)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W * 0.86, H * (0.5 + i * 0.04)); ctx.lineTo(W * 0.66, H * (0.52 + i * 0.015)); ctx.stroke();
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.52, W * 0.025, 0, Math.PI * 2); ctx.fill();
    } else if (lensId === 'cinema') {
      const bar = H * 0.12;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, bar);
      ctx.fillRect(0, H - bar, W, bar);
      ctx.font = `600 ${Math.round(W * 0.028)}px sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.fillText('YUUUUV · 24FPS · ANAMORPHIC', W * 0.5, H - bar * 0.48);
    } else if (lensId === 'frame') {
      const b = W * 0.055;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = b * 2;
      ctx.strokeRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, H - H * 0.16, W, H * 0.16);
      ctx.font = `700 ${Math.round(W * 0.04)}px sans-serif`;
      ctx.fillStyle = '#000';
      ctx.fillText('yuuuuv moment', W * 0.5, H - H * 0.08);
    } else if (lensId === 'date') {
      const d = new Date();
      const label = d.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      const pw = W * 0.46, ph = H * 0.068;
      ctx.fillRect(W * 0.27, H * 0.85, pw, ph);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.strokeRect(W * 0.27, H * 0.85, pw, ph);
      ctx.font = `700 ${Math.round(W * 0.036)}px monospace`;
      ctx.fillStyle = '#fff';
      ctx.fillText(label, W * 0.5, H * 0.884);
    } else if (lensId === 'stars') {
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      const pts = [[0.15, 0.18, 0.06], [0.85, 0.2, 0.08], [0.22, 0.78, 0.07], [0.8, 0.76, 0.05], [0.5, 0.12, 0.05], [0.12, 0.5, 0.04], [0.88, 0.52, 0.05]];
      pts.forEach(([x, y, s]) => {
        ctx.font = `${Math.round(W * s)}px sans-serif`;
        ctx.fillText('✦', W * x, H * y);
      });
    }
    ctx.restore();
  }

  function renderToCanvas(sourceCanvasOrImg, filterId, lensId, targetW, targetH) {
    const f = getFilter(filterId);
    const c = document.createElement('canvas');
    c.width = targetW || 720;
    c.height = targetH || 900;
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.filter = f.css || 'none';
    // cover-fit
    const sw = sourceCanvasOrImg.videoWidth || sourceCanvasOrImg.naturalWidth || sourceCanvasOrImg.width || c.width;
    const sh = sourceCanvasOrImg.videoHeight || sourceCanvasOrImg.naturalHeight || sourceCanvasOrImg.height || c.height;
    const sr = sw / sh, tr = c.width / c.height;
    let dx = 0, dy = 0, dw = c.width, dh = c.height;
    if (sr > tr) { dw = c.height * sr; dx = (c.width - dw) / 2; }
    else { dh = c.width / sr; dy = (c.height - dh) / 2; }
    ctx.drawImage(sourceCanvasOrImg, dx, dy, dw, dh);
    ctx.restore();
    drawLens(ctx, lensId, c.width, c.height, f);
    return c;
  }

  function lensOverlayHTML(lensId) {
    if (!lensId || lensId === 'none') return '';
    const map = {
      glasses: '<span style="position:absolute;top:36%;left:50%;transform:translate(-50%,-50%);font-size:84px;pointer-events:none">🕶️</span>',
      ears: '<span style="position:absolute;top:16%;left:18%;font-size:52px;pointer-events:none">👂</span><span style="position:absolute;top:16%;right:18%;font-size:52px;pointer-events:none">👂</span><span style="position:absolute;bottom:22%;left:50%;transform:translateX(-50%);font-size:20px;font-weight:800;letter-spacing:.18em;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6);pointer-events:none">WOOF</span>',
      crown: '<span style="position:absolute;top:10%;left:50%;transform:translateX(-50%);font-size:66px;pointer-events:none">👑</span>',
      halo: '<span style="position:absolute;top:13%;left:50%;transform:translateX(-50%);width:130px;height:26px;border:5px solid #fff;border-radius:50%;box-shadow:0 0 18px rgba(255,255,255,.85);pointer-events:none"></span>',
      sparkles: '<span style="position:absolute;top:14%;left:14%;font-size:28px;pointer-events:none">✨</span><span style="position:absolute;top:18%;right:14%;font-size:34px;pointer-events:none">✨</span><span style="position:absolute;bottom:22%;left:18%;font-size:26px;pointer-events:none">✨</span><span style="position:absolute;bottom:20%;right:18%;font-size:32px;pointer-events:none">✨</span>',
      hearts: '<span style="position:absolute;top:16%;left:16%;font-size:30px;color:#fff;pointer-events:none">♡</span><span style="position:absolute;top:16%;right:16%;font-size:30px;color:#fff;pointer-events:none">♡</span><span style="position:absolute;bottom:26%;left:50%;transform:translateX(-50%);font-size:28px;color:#fff;pointer-events:none">♡</span>',
      cat: '<span style="position:absolute;top:12%;left:20%;font-size:44px;color:#fff;pointer-events:none">▲</span><span style="position:absolute;top:12%;right:20%;font-size:44px;color:#fff;pointer-events:none">▲</span><span style="position:absolute;top:52%;left:50%;transform:translate(-50%,-50%);font-size:18px;color:#fff;letter-spacing:18px;white-space:nowrap;pointer-events:none">— ● —</span>',
      cinema: '<div style="position:absolute;top:0;left:0;right:0;height:11%;background:#000;pointer-events:none"></div><div style="position:absolute;bottom:0;left:0;right:0;height:11%;background:#000;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:10px;letter-spacing:.18em;pointer-events:none">YUUUUV · 24FPS</div>',
      frame: '<div style="position:absolute;inset:0;border:14px solid #fff;border-bottom:46px solid #fff;pointer-events:none"></div><span style="position:absolute;bottom:14px;left:0;right:0;text-align:center;color:#000;font-size:12px;font-weight:700;letter-spacing:.08em;pointer-events:none">yuuuuv moment</span>',
      date: `<span style="position:absolute;bottom:12%;left:50%;transform:translateX(-50%);padding:6px 14px;background:rgba(0,0,0,.6);border:1px solid rgba(255,255,255,.7);color:#fff;font-family:monospace;font-size:12px;letter-spacing:.1em;pointer-events:none">${new Date().toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()}</span>`,
      stars: '<span style="position:absolute;top:14%;left:14%;color:#fff;font-size:22px;pointer-events:none">✦</span><span style="position:absolute;top:16%;right:14%;color:#fff;font-size:30px;pointer-events:none">✦</span><span style="position:absolute;bottom:22%;left:20%;color:#fff;font-size:26px;pointer-events:none">✦</span><span style="position:absolute;bottom:24%;right:20%;color:#fff;font-size:20px;pointer-events:none">✦</span>'
    };
    return map[lensId] || '';
  }

  window.YuFilters = { FILTERS, LENSES, getFilter, getLens, drawLens, renderToCanvas, lensOverlayHTML };
})();
