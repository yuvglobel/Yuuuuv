/* yuuuuv — compact real QR code encoder (byte mode, ECC-M, versions 1-10) */
(function () {
  'use strict';
  const GF_EXP = new Array(512), GF_LOG = new Array(256);
  (function () {
    let x = 1;
    for (let i = 0; i < 255; i++) { GF_EXP[i] = x; GF_LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();
  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
  function rsGen(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const np = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) { np[j] ^= poly[j]; np[j + 1] ^= gfMul(poly[j], GF_EXP[i]); }
      poly = np;
    }
    return poly;
  }
  function rsEncode(data, ecLen) {
    const gen = rsGen(ecLen);
    const res = data.concat(new Array(ecLen).fill(0));
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef === 0) continue;
      for (let j = 0; j < gen.length; j++) res[i + j] ^= gfMul(gen[j], coef);
    }
    return res.slice(data.length);
  }
  const VER = {
    1: [16, 10, [[1, 16]], []],
    2: [28, 16, [[1, 28]], [6, 18]],
    3: [44, 26, [[1, 44]], [6, 22]],
    4: [64, 18, [[2, 32]], [6, 26]],
    5: [86, 24, [[2, 43]], [6, 30]],
    6: [108, 16, [[4, 27]], [6, 34]],
    7: [124, 18, [[4, 31]], [6, 22, 38]],
    8: [154, 22, [[2, 38], [2, 39]], [6, 24, 42]],
    9: [182, 22, [[3, 36], [2, 37]], [6, 26, 46]],
    10: [216, 26, [[4, 43], [1, 44]], [6, 28, 50]]
  };
  function formatBits(mask, ecBits) {
    const data = (ecBits << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    return ((data << 10) | rem) ^ 0x5412;
  }
  function versionBits(v) {
    let rem = v;
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    return (v << 12) | rem;
  }
  const MASK_FN = [
    (i, j) => (i + j) % 2 === 0,
    (i) => i % 2 === 0,
    (i, j) => j % 3 === 0,
    (i, j) => (i + j) % 3 === 0,
    (i, j) => ((i / 2 | 0) + (j / 3 | 0)) % 2 === 0,
    (i, j) => (i * j) % 2 + (i * j) % 3 === 0,
    (i, j) => ((i * j) % 2 + (i * j) % 3) % 2 === 0,
    (i, j) => ((i + j) % 2 + (i * j) % 3) % 2 === 0
  ];
  function buildMatrix(ver, codewords, mask) {
    const size = ver * 4 + 17;
    const m = Array.from({ length: size }, () => new Array(size).fill(null));
    const isFn = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (r, c, v) => { m[r][c] = v; isFn[r][c] = true; };
    const finder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
        const rr = r0 + r, cc = c0 + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const inF = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        set(rr, cc, inF && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)));
      }
    };
    finder(0, 0); finder(0, size - 7); finder(size - 7, 0);
    for (let i = 8; i < size - 8; i++) {
      if (!isFn[6][i]) set(6, i, i % 2 === 0);
      if (!isFn[i][6]) set(i, 6, i % 2 === 0);
    }
    const centers = VER[ver][3];
    for (const cr of centers) for (const cc of centers) {
      if ((cr === 6 && cc === 6) || (cr === 6 && cc === size - 7) || (cr === size - 7 && cc === 6)) continue;
      for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) set(cr + r, cc + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
    }
    set(size - 8, 8, true);
    for (let i = 0; i < 9; i++) { if (!isFn[i][8]) set(i, 8, false); if (!isFn[8][i]) set(8, i, false); }
    for (let i = 0; i < 8; i++) { if (!isFn[8][size - 1 - i]) set(8, size - 1 - i, false); if (!isFn[size - 1 - i][8]) set(size - 1 - i, 8, false); }
    if (ver >= 7) {
      const vb = versionBits(ver);
      for (let i = 0; i < 18; i++) {
        const bit = ((vb >> i) & 1) === 1;
        set((i / 3 | 0), i % 3 + size - 11, bit);
        set(i % 3 + size - 11, (i / 3 | 0), bit);
      }
    }
    let inc = -1, row = size - 1, bitIndex = 7, byteIndex = 0;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (;;) {
        for (let c = 0; c < 2; c++) {
          const cc = col - c;
          if (m[row][cc] === null) {
            let dark = byteIndex < codewords.length ? ((codewords[byteIndex] >>> bitIndex) & 1) === 1 : false;
            if (MASK_FN[mask](row, cc)) dark = !dark;
            m[row][cc] = dark;
            bitIndex--;
            if (bitIndex === -1) { byteIndex++; bitIndex = 7; }
          }
        }
        row += inc;
        if (row < 0 || row >= size) { row -= inc; inc = -inc; break; }
      }
    }
    const fmt = formatBits(mask, 0);
    for (let i = 0; i < 15; i++) {
      const bit = ((fmt >> i) & 1) === 1;
      if (i < 6) m[i][8] = bit; else if (i < 8) m[i + 1][8] = bit; else m[size - 15 + i][8] = bit;
      if (i < 8) m[8][size - i - 1] = bit; else if (i < 9) m[8][15 - i] = bit; else m[8][15 - i - 1] = bit;
    }
    m[size - 8][8] = true;
    return m;
  }
  function penalty(m) {
    const n = m.length; let score = 0;
    const runScore = (line) => {
      let run = 1;
      for (let i = 1; i < line.length; i++) {
        if (line[i] === line[i - 1]) run++;
        else { if (run >= 5) score += 3 + (run - 5); run = 1; }
      }
      if (run >= 5) score += 3 + (run - 5);
      const s = line.map(v => v ? 1 : 0).join('');
      for (let i = 0; i + 11 <= s.length; i++) {
        const sub = s.substr(i, 11);
        if (sub === '10111010000' || sub === '00001011101') score += 40;
      }
    };
    for (let r = 0; r < n; r++) runScore(m[r]);
    for (let c = 0; c < n; c++) runScore(m.map(row => row[c]));
    for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
      const v = m[r][c]; if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
    }
    let dark = 0; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) dark++;
    return score + Math.floor(Math.abs(dark / (n * n) * 100 - 50) / 5) * 10;
  }
  function encode(text) {
    const bytes = new TextEncoder().encode(text);
    let ver = 1;
    for (; ver <= 10; ver++) {
      if (4 + (ver < 10 ? 8 : 16) + bytes.length * 8 <= VER[ver][0] * 8) break;
    }
    if (ver > 10) return null;
    const cap = VER[ver][0], bits = [];
    const push = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    push(4, 4); push(bytes.length, ver < 10 ? 8 : 16);
    for (const b of bytes) push(b, 8);
    for (let i = 0; i < 4 && bits.length < cap * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const cw = [];
    for (let i = 0; i < bits.length; i += 8) { let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j]; cw.push(v); }
    let pad = 0; while (cw.length < cap) { cw.push(pad % 2 === 0 ? 0xec : 0x11); pad++; }
    const [, ecLen, blocksDef] = VER[ver];
    const dataBlocks = [], ecBlocks = []; let off = 0;
    for (const [count, dlen] of blocksDef) for (let i = 0; i < count; i++) {
      const d = cw.slice(off, off + dlen); off += dlen;
      dataBlocks.push(d); ecBlocks.push(rsEncode(d, ecLen));
    }
    const final = [], maxD = Math.max(...dataBlocks.map(b => b.length));
    for (let i = 0; i < maxD; i++) for (const b of dataBlocks) if (i < b.length) final.push(b[i]);
    for (let i = 0; i < ecLen; i++) for (const b of ecBlocks) final.push(b[i]);
    let best = null, bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const m = buildMatrix(ver, final, mask), sc = penalty(m);
      if (sc < bestScore) { bestScore = sc; best = m; }
    }
    return { size: best.length, modules: best, version: ver };
  }
  function toCanvas(canvas, text, opts) {
    opts = opts || {};
    const qr = encode(text);
    if (!qr) return false;
    const quiet = opts.quiet == null ? 3 : opts.quiet;
    const total = qr.size + quiet * 2;
    const px = canvas.width = canvas.height = opts.size || 260;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = opts.light || '#ffffff';
    ctx.fillRect(0, 0, px, px);
    const cell = px / total;
    ctx.fillStyle = opts.dark || '#000000';
    for (let r = 0; r < qr.size; r++) for (let c = 0; c < qr.size; c++) {
      if (qr.modules[r][c]) {
        const x = (c + quiet) * cell, y = (r + quiet) * cell;
        if (opts.rounded && !((r < 7 && c < 7) || (r < 7 && c >= qr.size - 7) || (r >= qr.size - 7 && c < 7))) {
          ctx.beginPath();
          ctx.arc(x + cell / 2, y + cell / 2, cell * 0.44, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    return qr;
  }
  function toDataURL(text, opts) {
    const c = document.createElement('canvas');
    toCanvas(c, text, opts || { size: 480, rounded: true });
    return c.toDataURL('image/png');
  }
  window.YuQR = { encode, toCanvas, toDataURL };
})();
