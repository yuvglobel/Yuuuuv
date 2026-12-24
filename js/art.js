/* yuuuuv — vibrant full-color generative artwork & avatars (offline-ready)
   App UI chrome stays clean dark/light theme; posts, FLIQs, stories and
   profile pictures render in rich full color. */
(function () {
  'use strict';

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 16; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
    return h >>> 0;
  }

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5; let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hexA(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  // Rich photography-inspired full-color palettes for posts, FLIQs, stories & Sparks
  const COLOR_PALS = [
    ['#ff5f6d', '#ffc371', '#ff9966'], // Sunset coral
    ['#0f2027', '#2c5364', '#00b4db'], // Deep ocean dusk
    ['#4158d0', '#c850c0', '#ffcc70'], // Golden twilight
    ['#11998e', '#38ef7d', '#0f766e'], // Emerald coast
    ['#f953c6', '#b91d73', '#ff7e5f'], // Berry twilight
    ['#1e3c72', '#2a5298', '#6dd5ed'], // Clear alpine sky
    ['#ff6a00', '#ee0979', '#ffd200'], // Warm marigold
    ['#667eea', '#764ba2', '#f093fb'], // Lavender aurora
    ['#134e5e', '#71b280', '#e0f2d9'], // Forest mist
    ['#fc466b', '#3f5efb', '#6a11cb'], // Electric indigo
    ['#c94b4b', '#4b134f', '#f4a261'], // Desert canyon
    ['#00c6ff', '#0072ff', '#48cae4'], // Azure lagoon
    ['#f7971e', '#ffd200', '#e63946'], // Saffron glow
    ['#2b5876', '#4e4376', '#f7b267']  // City dusk
  ];

  // Vibrant colorful gradients for profile picture avatars
  const AVATAR_TONES = [
    ['#ff512f', '#dd2476'],
    ['#0072ff', '#00c6ff'],
    ['#7f00ff', '#e100ff'],
    ['#11998e', '#38ef7d'],
    ['#f7971e', '#ff512f'],
    ['#ec4899', '#8b5cf6'],
    ['#059669', '#0ea5e9'],
    ['#f59e0b', '#ef4444'],
    ['#4f46e5', '#06b6d4'],
    ['#e11d48', '#fb923c'],
    ['#2563eb', '#9333ea'],
    ['#14b8a6', '#22c55e']
  ];

  function drawAvatar(canvas, seed, label) {
    const size = canvas.width = canvas.height = (canvas.width > 80 ? canvas.width : 128);
    const ctx = canvas.getContext('2d');
    const r = rng(hashStr(seed || 'y'));
    const pal = AVATAR_TONES[hashStr(seed + 'av') % AVATAR_TONES.length];
    const g = ctx.createLinearGradient(0, 0, size, size);
    g.addColorStop(0, pal[0]);
    g.addColorStop(1, pal[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Soft glowing highlight orbs for depth
    for (let i = 0; i < 2; i++) {
      const rg = ctx.createRadialGradient(
        size * (0.2 + r() * 0.6), size * (0.15 + r() * 0.5), 0,
        size * 0.5, size * 0.5, size * 0.72
      );
      rg.addColorStop(0, 'rgba(255,255,255,' + (0.22 + r() * 0.14) + ')');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, size, size);
    }

    const ch = (label || seed || 'Y').replace(/^@/, '').trim().charAt(0).toUpperCase() || 'Y';
    ctx.font = '800 ' + Math.round(size * 0.45) + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = size * 0.06;
    ctx.fillText(ch, size / 2, size / 2 + size * 0.02);
    ctx.shadowBlur = 0;
  }

  function drawArt(canvas, seed, w, h) {
    const W = canvas.width || 480;
    canvas.width = W;
    canvas.height = Math.round(W * ((h || 5) / (w || 4)));
    const H = canvas.height;
    const ctx = canvas.getContext('2d');
    const r = rng(hashStr(seed || 'yuuuuv'));
    const pal = COLOR_PALS[hashStr(seed + 'cp') % COLOR_PALS.length];
    const style = hashStr(seed + 'cs') % 7;

    // Vivid sky/canvas gradient base
    const g = ctx.createLinearGradient(r() * W * 0.35, 0, W * (0.65 + r() * 0.35), H);
    g.addColorStop(0, pal[0]);
    g.addColorStop(0.55, pal[1]);
    g.addColorStop(1, pal[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Ambient colorful bokeh orbs
    for (let i = 0; i < 5; i++) {
      const cx = r() * W, cy = r() * H, rad = (0.18 + r() * 0.42) * W;
      const rg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      const c = pal[i % pal.length];
      rg.addColorStop(0, hexA(c, 0.36 + r() * 0.2));
      rg.addColorStop(1, hexA(c, 0));
      ctx.fillStyle = rg;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    if (style === 0) {
      // Glowing sunset / golden sun over horizon
      const cx = W * (0.35 + r() * 0.3), cy = H * (0.36 + r() * 0.16);
      const rad = Math.min(W, H) * (0.18 + r() * 0.1);
      const glow = ctx.createRadialGradient(cx, cy, rad * 0.3, cx, cy, rad * 2.5);
      glow.addColorStop(0, 'rgba(255,250,220,0.92)');
      glow.addColorStop(0.35, hexA(pal[2], 0.48));
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,248,225,0.95)'; ctx.fill();
      // Foreground horizon water reflections
      ctx.fillStyle = 'rgba(10,12,24,0.28)';
      ctx.fillRect(0, H * 0.62, W, H * 0.38);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = 'rgba(255,245,210,' + (0.16 + r() * 0.18) + ')';
        const rw = W * (0.12 + (1 - i / 8) * 0.36);
        ctx.fillRect(cx - rw / 2, H * (0.64 + i * 0.042), rw, 3 + r() * 4);
      }
    } else if (style === 1) {
      // Architectural sunlit color stripes
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = i % 2 === 0
          ? hexA(pal[2], 0.18 + r() * 0.2)
          : 'rgba(255,255,255,' + (0.06 + r() * 0.14) + ')';
        const x = (W / 7) * i;
        ctx.fillRect(x, 0, W * (0.06 + r() * 0.12), H);
      }
      ctx.beginPath();
      ctx.moveTo(0, H * (0.64 + r() * 0.1));
      ctx.lineTo(W, H * (0.44 + r() * 0.16));
      ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
      ctx.fillStyle = hexA(pal[0], 0.42); ctx.fill();
    } else if (style === 2) {
      // Layered colorful coastal waves
      for (let k = 0; k < 7; k++) {
        ctx.beginPath();
        const y0 = H * (0.24 + k * 0.105);
        ctx.moveTo(0, H);
        const phase = r() * 4;
        for (let x = 0; x <= W; x += 10) {
          const y = y0 + Math.sin(x * 0.014 + k * 0.9 + phase) * H * 0.068 + Math.cos(x * 0.006 + k) * H * 0.036;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath();
        const col = k % 2 === 0 ? '#ffffff' : pal[k % pal.length];
        ctx.fillStyle = hexA(col, 0.14 + (k % 3) * 0.07);
        ctx.fill();
      }
    } else if (style === 3) {
      // Luminous neon ripples
      const cx = W * (0.3 + r() * 0.4), cy = H * (0.3 + r() * 0.4);
      for (let i = 1; i <= 20; i++) {
        ctx.beginPath();
        ctx.strokeStyle = i % 3 === 0 ? hexA('#ffffff', 0.34) : hexA(pal[i % pal.length], 0.35);
        ctx.lineWidth = i % 4 === 0 ? 3 : 1.5;
        ctx.arc(cx, cy, i * (Math.min(W, H) / 19), 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (style === 4) {
      // Vivid editorial dot matrix
      const step = W / 12;
      for (let gy = 0; gy < H / step; gy++) {
        for (let gx = 0; gx < 12; gx++) {
          const d = Math.hypot(gx - 5.5, gy - (H / step) / 2) / 8;
          const rad = Math.max(1, (1 - d) * step * 0.36 * (0.55 + r() * 0.65));
          ctx.beginPath();
          ctx.arc(gx * step + step / 2, gy * step + step / 2, rad, 0, Math.PI * 2);
          ctx.fillStyle = (gx + gy) % 3 === 0 ? 'rgba(255,255,255,0.34)' : hexA(pal[(gx + gy) % pal.length], 0.42);
          ctx.fill();
        }
      }
    } else if (style === 5) {
      // Scenic colorful mountain ranges
      for (let layer = 0; layer < 5; layer++) {
        const base = H * (0.38 + layer * 0.125);
        ctx.beginPath();
        ctx.moveTo(0, H);
        let y = base;
        for (let x = 0; x <= W; x += 16) {
          y = base + Math.sin(x * 0.012 + layer * 2.1 + r() * 0.5) * H * 0.075;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = layer < 2
          ? hexA(pal[2], 0.3 + layer * 0.12)
          : layer < 4 ? hexA(pal[1], 0.48 + (layer - 2) * 0.14)
          : 'rgba(12,16,32,0.62)';
        ctx.fill();
      }
    } else {
      // Soft diagonal glass light prisms
      for (let i = 0; i < 10; i++) {
        ctx.save();
        ctx.translate(W * r(), H * r());
        ctx.rotate(-0.7 + r() * 1.4);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : hexA(pal[i % pal.length], 0.28);
        ctx.fillRect(-W * 0.4, -12, W * 0.9, 10 + r() * 38);
        ctx.restore();
      }
    }
    ctx.restore();

    // Gentle photography vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.36, W / 2, H / 2, Math.max(W, H) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // Subtle film grain
    ctx.globalAlpha = 0.045;
    for (let i = 0; i < 200; i++) {
      ctx.fillStyle = r() > 0.5 ? '#fff' : '#000';
      ctx.fillRect(r() * W, r() * H, 1.4, 1.4);
    }
    ctx.globalAlpha = 1;
  }

  function wrapText(ctx, text, maxW, maxLines) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
        if (lines.length >= maxLines - 1) {
          const rest = words.slice(i).join(' ');
          lines.push(rest.length > 26 ? rest.slice(0, 24) + '…' : rest);
          return lines;
        }
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawPoster(canvas, seed, w, h, opts) {
    opts = opts || {};
    drawArt(canvas, seed, w, h);
    const W = canvas.width, H = canvas.height;
    const ctx = canvas.getContext('2d');
    const kind = opts.kind || 'india';
    const title = opts.title || '';
    const sub = opts.sub || '';
    const tag = (opts.tag || (kind === 'comedy' ? 'COMEDY' : kind === 'civic' ? 'CIVIC PULSE' : 'INDIA')).toUpperCase();

    // Rich dark scrim for ultra-crisp editorial readability
    const scrim = ctx.createLinearGradient(0, 0, 0, H);
    if (kind === 'civic') {
      scrim.addColorStop(0, 'rgba(8,14,28,0.68)');
      scrim.addColorStop(0.55, 'rgba(8,14,28,0.42)');
      scrim.addColorStop(1, 'rgba(6,10,20,0.88)');
    } else if (kind === 'comedy') {
      scrim.addColorStop(0, 'rgba(18,8,22,0.28)');
      scrim.addColorStop(0.5, 'rgba(12,6,18,0.46)');
      scrim.addColorStop(1, 'rgba(10,4,14,0.84)');
    } else {
      scrim.addColorStop(0, 'rgba(0,0,0,0.18)');
      scrim.addColorStop(0.5, 'rgba(0,0,0,0.22)');
      scrim.addColorStop(1, 'rgba(0,0,0,0.78)');
    }
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, W, H);

    // Subtle editorial frame accent for Civic / News cards
    if (kind === 'civic') {
      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = Math.max(2, W * 0.004);
      const pad = Math.round(W * 0.055);
      ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
      // Decorative mini bar-chart graphic in top-right corner
      const bx = W - pad - W * 0.19, by = pad + H * 0.055;
      [0.45, 0.78, 0.56, 0.92, 0.68].forEach((val, idx) => {
        ctx.fillStyle = idx === 3 ? 'rgba(255,255,255,0.92)' : 'rgba(255,255,255,0.34)';
        const bw = W * 0.025, bh = H * 0.11 * val;
        ctx.fillRect(bx + idx * (bw + W * 0.01), by + H * 0.11 - bh, bw, bh);
      });
    }

    // Playful oversized quote marks for Comedy cards
    if (kind === 'comedy') {
      ctx.font = '900 ' + Math.round(W * 0.28) + 'px Georgia, serif';
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', W * 0.06, H * 0.05);
    }

    // Pill tag at top-left
    const padX = Math.round(W * 0.075);
    const padY = Math.round(H * 0.085);
    ctx.font = '800 ' + Math.round(W * 0.032) + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const tw = ctx.measureText(tag).width;
    const ph = Math.round(W * 0.066);
    const pw = tw + Math.round(W * 0.056);
    ctx.fillStyle = kind === 'civic' ? 'rgba(255,255,255,0.94)' : 'rgba(0,0,0,0.58)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(padX, padY, pw, ph, ph / 2);
    else ctx.rect(padX, padY, pw, ph);
    ctx.fill();
    ctx.fillStyle = kind === 'civic' ? '#0b1220' : '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(tag, padX + Math.round(W * 0.028), padY + ph / 2 + 1);

    // Bold headline center/lower
    if (title) {
      const fSize = Math.round(W * (kind === 'comedy' ? 0.076 : 0.064));
      ctx.font = '900 ' + fSize + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = Math.round(W * 0.025);
      const lines = wrapText(ctx, title, W - padX * 2, 4);
      const lh = Math.round(fSize * 1.16);
      const blockH = lines.length * lh;
      let startY = kind === 'comedy' ? Math.round((H - blockH) * 0.48) : Math.round(H - blockH - H * 0.19);
      lines.forEach((ln, i) => ctx.fillText(ln, padX, startY + i * lh));
      ctx.shadowBlur = 0;

      if (sub) {
        const sSize = Math.round(W * 0.036);
        ctx.font = '600 ' + sSize + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        const slines = wrapText(ctx, sub, W - padX * 2, 2);
        const sy = startY + blockH + Math.round(fSize * 0.32);
        slines.forEach((ln, i) => ctx.fillText(ln, padX, sy + i * Math.round(sSize * 1.32)));
      }
    }

    // Subtle India tricolor micro-stripe at very bottom for Civic cards
    if (kind === 'civic') {
      const sh = Math.max(4, Math.round(H * 0.012));
      ctx.fillStyle = '#FF9933'; ctx.fillRect(0, H - sh, W / 3, sh);
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(W / 3, H - sh, W / 3, sh);
      ctx.fillStyle = '#138808'; ctx.fillRect((W * 2) / 3, H - sh, W / 3, sh);
    }
  }

  window.YuArt = { hashStr, rng, drawAvatar, drawArt, drawPoster, COLOR_PALS, AVATAR_TONES };
})();
