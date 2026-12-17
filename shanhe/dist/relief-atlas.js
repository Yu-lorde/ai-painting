(function () {
  'use strict';

  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sat = x => clamp(x, 0, 1);
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, x) => {
    const t = sat((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const TAU = 2 * Math.PI;
  const positive = (x, fallback) => Number.isFinite(+x) && +x > 0 ? +x : fallback;

  function sheet(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }

  function encodeBytes(bytes) {
    const parts = [];
    for (let i = 0; i < bytes.length; i += 16384) {
      parts.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 16384)));
    }
    return btoa(parts.join(''));
  }

  function decodeBytes(value) {
    if (value instanceof ArrayBuffer) return new Uint8Array(value);
    if (ArrayBuffer.isView(value)) {
      return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    }
    const s = atob(String(value).replace(/^data:[^,]*,/, ''));
    const bytes = new Uint8Array(s.length);
    for (let i = 0; i < s.length; ++i) bytes[i] = s.charCodeAt(i);
    return bytes;
  }

  const stops = [0, 0.25, 0.55, 0.80, 1];
  const minerals = [
    [42, 94, 92], [220, 193, 144], [99, 153, 117],
    [66, 92, 142], [248, 235, 202]
  ];
  const palette = new Uint8Array(1024 * 3);
  for (let i = 0, j = 0; i < 1024; ++i) {
    const h = i / 1023;
    while (j < 3 && h > stops[j + 1]) ++j;
    const t = smooth(stops[j], stops[j + 1], h);
    for (let k = 0; k < 3; ++k) {
      palette[3 * i + k] = Math.round(mix(minerals[j][k], minerals[j + 1][k], t));
    }
  }

  function contour(h, interval, dh, weight) {
    const q = h / interval;
    const fw = Math.max(0.009, dh / interval);
    const radius = clamp(fw * weight, 0.019, 0.30);
    return (1 - smooth(Math.max(0, radius - fw * 0.5), radius + fw * 0.5,
      Math.abs(q - Math.round(q)))) * (1 - smooth(0.55, 1.4, fw));
  }

  // Bilinear reconstruction at display resolution, not nearest-neighbour enlargement
  // of a pre-banded grid. dh is the height footprint of one display pixel.
  function fieldSheets(field, nx, ny, w, h, width, depth, vertical, mask) {
    const depthCanvas = sheet(w, h);
    const dc = depthCanvas.getContext('2d');
    const di = dc.createImageData(w, h);
    const dst = di.data;
    const semantic = mask ? sheet(w, h) : null;
    const sc = semantic && semantic.getContext('2d');
    const si = sc && sc.createImageData(w, h);
    const sem = si && si.data;
    const stepX = (nx - 1) / Math.max(1, w - 1);
    const stepY = (ny - 1) / Math.max(1, h - 1);
    const xs = new Int32Array(w), fx = new Float32Array(w);
    for (let x = 0; x < w; ++x) {
      xs[x] = Math.min(nx - 2, Math.floor(x * stepX));
      fx[x] = x * stepX - xs[x];
    }
    for (let y = 0, p = 0; y < h; ++y) {
      const v = y / Math.max(1, h - 1);
      const iy = Math.min(ny - 2, Math.floor(y * stepY)), fy = y * stepY - iy;
      for (let x = 0; x < w; ++x, p += 4) {
        const i = iy * nx + xs[x], t = fx[x];
        const a = field[i], b = field[i + 1], c = field[i + nx], d = field[i + nx + 1];
        const gx = mix(b - a, d - c, fy), gy = mix(c - a, d - b, t);
        const z = sat(mix(a, c, fy) + t * gx);
        const dh = Math.abs(gx * stepX) + Math.abs(gy * stepY);
        const dx = gx * vertical * (nx - 1) / width;
        const dz = gy * vertical * (ny - 1) / depth;
        const light = sat((0.48 * dx + 0.80 + 0.36 * dz) / Math.sqrt(1 + dx * dx + dz * dz));
        const shade = 0.83 + 0.20 * light;
        const ink = smooth(0.011, 0.039, z) * Math.max(
          0.55 * contour(z, 0.08, dh, 0.53), 0.83 * contour(z, 0.24, dh, 1.05)
        );
        const k = Math.round(z * 1023) * 3;
        dst[p] = mix(palette[k] * shade, 34, ink);
        dst[p + 1] = mix(palette[k + 1] * shade, 54, ink);
        dst[p + 2] = mix(palette[k + 2] * shade, 54, ink);
        dst[p + 3] = 255;
        if (sem) {
          const m = mask[i + (fy >= 0.5 ? nx : 0) + (t >= 0.5 ? 1 : 0)];
          let r, g, bl;
          if (z < 0.095 || (m < 0.22 && z < 0.28)) {
            r = 231 - 14 * v; g = 236 - 4 * v; bl = 216 + 2 * v;
          } else if (z > 0.68 || (v < 0.43 && z > 0.54)) {
            const cap = smooth(0.86, 1, z);
            r = mix(69, 177, cap); g = mix(99, 85, cap); bl = mix(148, 63, cap);
          } else if (v > 0.68 || (v > 0.53 && z < 0.26)) {
            r = 202; g = 157; bl = 96;
          } else {
            r = 90; g = 146; bl = 117;
          }
          sem[p] = r; sem[p + 1] = g; sem[p + 2] = bl; sem[p + 3] = 255;
        }
      }
    }
    dc.putImageData(di, 0, 0);
    if (sc) sc.putImageData(si, 0, 0);
    return { depth: depthCanvas, semantic };
  }

  function quantile(hist, n, fraction) {
    let sum = 0;
    for (let i = 0; i < 256; ++i) {
      sum += hist[i];
      if (sum >= n * fraction) return i;
    }
    return 255;
  }

  function estimatePaper(rgb, nx, ny) {
    const n = nx * ny, lum = new Uint8Array(n), chroma = new Uint8Array(n);
    const border = new Uint8Array(n);
    const allHist = new Uint32Array(256), borderHist = new Uint32Array(256);
    const chromaHist = new Uint32Array(256);
    const bx = Math.max(2, Math.round(nx * 0.08)), by = Math.max(2, Math.round(ny * 0.08));
    let nb = 0;
    for (let y = 0, i = 0; y < ny; ++y) {
      for (let x = 0; x < nx; ++x, ++i) {
        const k = 4 * i, r = rgb[k], g = rgb[k + 1], b = rgb[k + 2];
        const l = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
        lum[i] = l;
        chroma[i] = Math.max(r, g, b) - Math.min(r, g, b);
        ++allHist[l];
        if (x < bx || x >= nx - bx || y < by || y >= ny - by) {
          border[i] = 1; ++borderHist[l]; ++nb;
        }
      }
    }
    const qa = quantile(allHist, n, 0.85);
    const qb = Math.max(quantile(borderHist, nb, 0.72), qa - 32);
    let count = 0;
    for (let i = 0; i < n; ++i) {
      if (lum[i] >= qa || (border[i] && lum[i] >= qb)) {
        ++chromaHist[chroma[i]]; ++count;
      }
    }
    // A relative chroma cutoff also accepts old, quite yellow silk.
    const qc = Math.max(18, quantile(chromaHist, count, 0.53) + 4);
    let r = 0, g = 0, b = 0, weight = 0;
    for (let i = 0; i < n; ++i) {
      if (chroma[i] > qc || (lum[i] < qa && !(border[i] && lum[i] >= qb))) continue;
      const w = border[i] ? 3 : 1;
      r += w * rgb[4 * i]; g += w * rgb[4 * i + 1]; b += w * rgb[4 * i + 2];
      weight += w;
    }
    return [r / weight, g / weight, b / weight];
  }

  // Separable binomial Gaussian, radius two, with replicated boundary samples.
  function gaussian(src, tmp, out, nx, ny) {
    for (let y = 0; y < ny; ++y) {
      const lo = y * nx, hi = lo + nx - 1;
      for (let i = lo; i <= hi; ++i) {
        tmp[i] = (src[Math.max(lo, i - 2)] + 4 * src[Math.max(lo, i - 1)] +
          6 * src[i] + 4 * src[Math.min(hi, i + 1)] + src[Math.min(hi, i + 2)]) / 16;
      }
    }
    for (let y = 0; y < ny; ++y) {
      const a = Math.max(0, y - 2) * nx, b = Math.max(0, y - 1) * nx, c = y * nx;
      const d = Math.min(ny - 1, y + 1) * nx, e = Math.min(ny - 1, y + 2) * nx;
      for (let x = 0; x < nx; ++x) {
        out[c + x] = (tmp[a + x] + 4 * tmp[b + x] + 6 * tmp[c + x] +
          4 * tmp[d + x] + tmp[e + x]) / 16;
      }
    }
  }

  function landmarks(h, mask, nx, ny) {
    const used = [], maxima = new Uint8Array(nx * ny);
    for (let y = 1; y < ny - 1; ++y) {
      for (let x = 1; x < nx - 1; ++x) {
        const i = y * nx + x, z = h[i];
        if (z < 0.085) continue;
        const hi = Math.max(h[i - 1], h[i + 1], h[i - nx], h[i + nx],
          h[i - nx - 1], h[i - nx + 1], h[i + nx - 1], h[i + nx + 1]);
        if (z >= hi && (z > h[i - 1] || z > h[i - nx])) maxima[i] = 1;
      }
    }
    let peakCount = 0;
    function pick(name, desc, lo, hi, goalU, goalV, heightWeight, water) {
      let best = -Infinity, index = 0;
      for (let y = Math.max(1, Math.ceil(lo * (ny - 1))); y <= Math.min(ny - 2, hi * (ny - 1)); ++y) {
        const v = y / (ny - 1);
        for (let x = 2; x < nx - 2; ++x) {
          const u = x / (nx - 1), i = y * nx + x;
          let separation = 2;
          for (let j = 0; j < used.length; ++j) {
            const du = u - used[j].u, dv = v - used[j].v;
            separation = Math.min(separation, du * du + dv * dv);
          }
          if (separation < 0.165 * 0.165) continue;
          const score = (water ? -2.8 * h[i] - 1.55 * mask[i] :
            heightWeight * h[i] + 0.74 * maxima[i]) -
            0.63 * Math.abs(v - goalV) - 0.32 * Math.abs(u - goalU) +
            0.13 * Math.min(separation, 0.4);
          if (score > best) { best = score; index = i; }
        }
      }
      const s = {
        name, title: name, desc,
        u: (index % nx) / (nx - 1), v: Math.floor(index / nx) / (ny - 1)
      };
      if (!water && maxima[index]) ++peakCount;
      used.push(s);
      return s;
    }
    const peak = pick('高远主峰', '取上部山体的隆起处，循坡麓仰读主峰。', 0.045, 0.79, 0.50, 0.31, 2.8, false);
    const water = pick('留白水岸', '取相对平缓、少墨处，让水天的空白接住游观视线。', 0.035, 0.965, 0.28, 0.85, 0, true);
    const near = pick('近岸坡石', '前景坡石是入画的落脚处，也衬出后方山势。', 0.65, 0.975,
      water.u < 0.5 ? 0.74 : 0.26, 0.79, 1.45, false);
    const mid = pick('中景层峦', '中段墨层的起伏承前启后，可由山隙向里探看。', 0.32, 0.73,
      near.u < 0.5 ? 0.71 : 0.29, 0.52, 1.65, false);
    const far = pick('远岫余韵', '远处山肩收束视线，在峰影与天际之间留出余韵。', 0.045, 0.48,
      peak.u < 0.5 ? 0.76 : 0.24, 0.20, 1.12, false);
    return { sites: [peak, mid, near, water, far], peakCount };
  }

  function zoneAround(s, type, rx, ry, h, nx, ny) {
    const names = ['高远', '深远', '平远'];
    const at = (u, v) => h[Math.round(sat(v) * (ny - 1)) * nx + Math.round(sat(u) * (nx - 1))];
    const center = at(s.u, s.v), radii = [], points = [];
    for (let i = 0; i < 20; ++i) {
      const a = TAU * i / 20;
      let r = 0.40;
      for (let k = 5; k <= 12; ++k) {
        const t = k / 10;
        const z = at(s.u + t * rx * Math.cos(a), s.v + t * ry * Math.sin(a));
        if (type === 2 ? z > center + 0.17 : z < Math.max(0.065, center * 0.39)) break;
        r = t;
      }
      radii.push(r);
    }
    for (let i = 0; i < 20; ++i) {
      const r = (radii[(i + 19) % 20] + 2 * radii[i] + radii[(i + 1) % 20]) / 4;
      const a = TAU * i / 20;
      points.push([sat(s.u + rx * r * Math.cos(a)), sat(s.v + ry * r * Math.sin(a))]);
    }
    return { name: names[type], label: ['高远 · 仰观', '深远 · 探幽', '平远 · 旷望'][type],
      u: s.u, v: s.v, points };
  }

  // Find a short, non-crossing walk through the actual anchors. Prefer opposed
  // bends (an S rather than a spiral) and a progression into the picture.
  function scholarlyWalk(sites) {
    const turn = (a, b, c) => (b.u - a.u) * (c.v - b.v) - (b.v - a.v) * (c.u - b.u);
    let best = Infinity, path;
    function visit(list, rest) {
      if (rest.length) {
        rest.forEach((p, i) => visit(list.concat(p), rest.filter((_, j) => i !== j)));
        return;
      }
      let score = 0, prev = 0;
      for (let i = 1; i < list.length; ++i) {
        const a = list[i - 1], b = list[i];
        score += Math.hypot(a.u - b.u, a.v - b.v) + 0.60 * Math.max(0, b.v - a.v);
        if (i > 1) {
          const bend = turn(list[i - 2], a, b);
          if (prev * bend < -0.0002) score -= 0.27;
          prev = bend;
        }
        for (let j = 1; j < i - 1; ++j) {
          const c = list[j - 1], d = list[j];
          if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) score += 3;
        }
      }
      score += 0.4 * list[4].v;
      if (score < best) { best = score; path = list; }
    }
    visit([sites[3]], [sites[0], sites[1], sites[2], sites[4]]);
    return path.map(p => [p.u, p.v]);
  }

  window.reconstructLandscapeFromImage = function reconstructLandscapeFromImage(img, title) {
    const iw = img && img.naturalWidth, ih = img && img.naturalHeight;
    if (!(iw > 0 && ih > 0)) throw new TypeError('A loaded, canvas-readable image is required.');
    const aspect = iw / ih, isVertical = aspect < 0.85;
    const nx = aspect >= 1 ? 160 : clamp(Math.round(152 * aspect), 76, 152);
    const ny = aspect >= 1 ? clamp(Math.round(160 / aspect), 72, 160) : 152;
    const scale = Math.min(1, 1024 / Math.max(iw, ih));
    const display = sheet(iw * scale, ih * scale), dc = display.getContext('2d');
    dc.fillStyle = '#f6efdf';
    dc.fillRect(0, 0, display.width, display.height);
    dc.imageSmoothingQuality = 'high';
    dc.drawImage(img, 0, 0, display.width, display.height);
    const small = sheet(nx, ny), ctx = small.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(display, 0, 0, nx, ny);
    const rgb = ctx.getImageData(0, 0, nx, ny).data;
    const paperRGB = estimatePaper(rgb, nx, ny);
    const n = nx * ny, density = new Float32Array(n), mask = new Float32Array(n);
    let mass = 0, moment = 0, blank = 0, maxDist = 0;
    for (let y = 0, i = 0; y < ny; ++y) {
      for (let x = 0; x < nx; ++x, ++i) {
        const k = 4 * i, r = rgb[k], g = rgb[k + 1], b = rgb[k + 2];
        const dr = r - paperRGB[0], dg = g - paperRGB[1], db = b - paperRGB[2];
        const inkDist = Math.sqrt((dr * dr + dg * dg + db * db) / 3) / 255;
        const darkness = 1 - (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
        const inkDensity = sat(inkDist * 1.35 + darkness * 0.45 + chroma * 0.35);
        density[i] = inkDensity;
        mask[i] = smooth(0.11, 0.34, inkDensity);
        if (mask[i] < 0.23) ++blank;
        maxDist = Math.max(maxDist, inkDist);
        if (y >= ny * 0.12 && y <= ny * 0.72) {
          const w = mask[i] * inkDensity;
          mass += w; moment += w * x / (nx - 1);
        }
      }
    }
    const cx = mass > 0.001 ? moment / mass : 0.5;
    let field = new Float32Array(n), next = new Float32Array(n);
    const tmp = new Float32Array(n), fine = new Float32Array(n);
    for (let y = 0, i = 0; y < ny; ++y) {
      const v = y / (ny - 1);
      const top = 0.055 + 0.945 * smooth(0.006, 0.15, v);
      const foreground = smooth(0.67, 0.72, v);
      const belt = 1 - smooth(0, 0.40, Math.abs(v - 0.41));
      for (let x = 0; x < nx; ++x, ++i) {
        const center = 1 - smooth(0, 0.60, Math.abs(x / (nx - 1) - cx));
        const peakPrior = 1 + 0.35 * center * (0.52 + 0.48 * belt);
        const slopePrior = 0.45 + 0.30 * (1 - smooth(0.72, 1, v)) * (0.65 + 0.35 * center);
        const verticalPrior = top * mix(peakPrior, slopePrior, foreground);
        field[i] = mask[i] * (0.28 + 0.72 * Math.pow(density[i], 0.85)) * verticalPrior;
      }
    }
    for (let pass = 0; pass < 4; ++pass) {
      gaussian(field, tmp, next, nx, ny);
      const swap = field; field = next; next = swap;
      if (pass === 1) fine.set(field);
    }
    let low = Infinity, high = -Infinity;
    for (let i = 0; i < n; ++i) {
      // Unsharp the already denoised fine scale, never the raw brush pixels.
      const ridge = fine[i] + 0.65 * (fine[i] - field[i]);
      const z = Math.max(0, mix(field[i], ridge, 0.32) - 0.004);
      field[i] = z; low = Math.min(low, z); high = Math.max(high, z);
    }
    const inv = maxDist > 0.012 && high > 0.009 && high - low > 0.001 ? 1 / (high - low) : 0;
    const packed = new Uint8Array(n * 4);
    let upperMass = 0, totalMass = 0;
    for (let i = 0; i < n; ++i) {
      const k = i * 4, z = sat((field[i] - low) * inv);
      field[i] = z;
      packed[k] = rgb[k]; packed[k + 1] = rgb[k + 1]; packed[k + 2] = rgb[k + 2];
      packed[k + 3] = Math.round(z * 255);
      totalMass += z;
      if (i < n * 0.53) upperMass += z;
    }

    const { sites, peakCount } = landmarks(field, mask, nx, ny);
    const zones = [
      zoneAround(sites[0], 0, 0.15, 0.20, field, nx, ny),
      zoneAround(sites[1], 1, 0.21, 0.145, field, nx, ny),
      zoneAround(sites[3], 2, 0.255, 0.10, field, nx, ny)
    ];
    const sightline = scholarlyWalk(sites);
    const longSide = isVertical ? 8.8 : 10.6;
    const width = longSide * Math.min(1, aspect), depth = longSide / Math.max(1, aspect);
    const vertical = isVertical ? 3.95 : clamp(3.0 / Math.sqrt(aspect), 1.15, 3.1);
    const blankRatio = blank / n;
    const dominantSanYuan = !inv || blankRatio > 0.72 || aspect > 2.5 ? '平远' :
      (isVertical || upperMass > 0.65 * totalMass ? '高远' : '深远');
    const name = String(title || '自选山水');

    // Bound the cost for unusual, needle-shaped uploads without distorting them.
    const th = clamp(Math.round(360 / aspect), 1, 900);
    const tw = clamp(Math.round(th * aspect), 1, 360);
    const analysisW = aspect >= 1 ? 360 : tw;
    const diag = fieldSheets(field, nx, ny, analysisW, th, width, depth, vertical, mask);
    const thumb = sheet(360, th), tc = thumb.getContext('2d');
    function thumbnail(source, jpeg) {
      tc.fillStyle = '#f3eddf'; tc.fillRect(0, 0, 360, th);
      tc.drawImage(source, Math.floor((360 - analysisW) / 2), 0, analysisW, th);
      return jpeg ? thumb.toDataURL('image/jpeg', 0.88) : thumb.toDataURL('image/png');
    }
    const original = thumbnail(display, true);
    const semantic = thumbnail(diag.semantic, false);
    const depthImage = thumbnail(diag.depth, false);
    const textureURL = display.toDataURL('image/jpeg', 0.88);
    return {
      meta: { name: 'custom', nx, ny, grid: encodeBytes(packed), texture: textureURL.slice(textureURL.indexOf(',') + 1) },
      guide: { title: name, volume: '自选', form: '离线构图重构', width, depth, vertical, tint: '#3b584c', sites },
      zones, sightline, analysis: { original, semantic, depth: depthImage },
      stats: {
        blankRatio, peakCount, gridSize: nx + '×' + ny, isVertical, dominantSanYuan,
        note: inv ? '《' + name + '》依纸色、墨层与留白推估相对高程；游观点兼取峰顶与坡岸，并非实测地形。' :
          '画面墨色差异不足，保留平面；标记为构图取样位置，不代表实测山峰。'
      }
    };
  };

  function uv(p) {
    if (!p) return null;
    let u, v;
    if (Array.isArray(p)) {
      const k = Number.isFinite(+p[0]) ? 0 : 1;
      u = p[k]; v = p[k + 1];
    } else {
      u = p.u ?? p.cx ?? p.x; v = p.v ?? p.cy ?? p.y;
      if ((u == null || v == null) && p.center) return uv(p.center);
    }
    return u != null && v != null && Number.isFinite(+u) && Number.isFinite(+v) ? [sat(+u), sat(+v)] : null;
  }

  const zoneColors = [
    ['rgba(207,76,48,.43)', 'rgba(83,122,184,.32)', '#713e36'],
    ['rgba(43,125,100,.46)', 'rgba(56,69,135,.42)', '#284e52'],
    ['rgba(229,182,85,.48)', 'rgba(134,194,157,.37)', '#655837']
  ];

  function prepareZones(input, sites) {
    if (!Array.isArray(input) || !input.length) {
      input = [[0.53, 0.27], [0.36, 0.53], [0.70, 0.79]].map((p, i) => ({
        center: sites[[0, 1, 3][i]]?.p || p, rx: [0.15, 0.21, 0.24][i], ry: [0.19, 0.15, 0.10][i]
      }));
    }
    return input.filter(Boolean).map((z, i) => {
      const name = String(z.label || z.name || z.title || z.type || ['高远', '深远', '平远'][i % 3]);
      const key = name + ' ' + (z.kind || z.type || '');
      const type = /高远|high/i.test(key) ? 0 : /深远|deep/i.test(key) ? 1 :
        /平远|level|flat/i.test(key) ? 2 : i % 3;
      let points = z.points || z.polygon || (Array.isArray(z[0]) ? z : []);
      points = Array.isArray(points) ? points.map(uv).filter(Boolean) : [];
      let p = uv(z);
      if (!points.length && z.w > 0 && z.h > 0 && p) {
        const [x, y] = p;
        points = [[x, y], [sat(x + z.w), y], [sat(x + z.w), sat(y + z.h)], [x, sat(y + z.h)]];
        p = null;
      }
      if (!p && points.length) {
        p = points.reduce((s, q) => [s[0] + q[0], s[1] + q[1]], [0, 0]).map(t => t / points.length);
      }
      return { name, type, p: p || [0.5, [0.28, 0.52, 0.78][type]], points,
        rx: positive(z.rx || z.r, 0.18), ry: positive(z.ry || z.r, 0.13) };
    });
  }

  function overlaySheet(s) {
    const aspect = s.width / s.depth;
    const c = sheet(Math.max(192, 1024 * Math.min(1, aspect)), Math.max(192, 1024 / Math.max(1, aspect)));
    const ctx = c.getContext('2d'), w = c.width, h = c.height;
    const pen = Math.max(1.35, Math.max(w, h) / 530);
    for (const z of s.zones) {
      const x = z.p[0] * w, y = z.p[1] * h, colors = zoneColors[z.type];
      const g = ctx.createLinearGradient(x - z.rx * w, y - z.ry * h, x + z.rx * w, y + z.ry * h);
      g.addColorStop(0, colors[0]); g.addColorStop(1, colors[1]);
      ctx.beginPath();
      if (z.points.length >= 3) {
        z.points.forEach((p, i) => i ? ctx.lineTo(p[0] * w, p[1] * h) : ctx.moveTo(p[0] * w, p[1] * h));
        ctx.closePath();
      } else {
        ctx.ellipse(x, y, z.rx * w, z.ry * h, 0, 0, TAU);
      }
      ctx.fillStyle = g; ctx.fill();
      ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,244,208,.64)';
      ctx.lineWidth = pen * 1.65; ctx.stroke();
      ctx.setLineDash([pen * 4.1, pen * 2.7]); ctx.lineWidth = pen;
      ctx.strokeStyle = colors[2]; ctx.stroke();
    }
    return c;
  }

  // All meshes use xyz, world normal, uv, normalized height (ribbon: opacity), rgb.
  const STRIDE = 12;
  function mesh(vertices, indices) {
    return { vertices: new Float32Array(vertices), indices: new Uint16Array(indices) };
  }

  function heightAt(s, u, v) {
    const x = sat(u) * (s.gx - 1), y = sat(v) * (s.gy - 1);
    const ix = Math.min(s.gx - 2, Math.floor(x)), iy = Math.min(s.gy - 2, Math.floor(y));
    const tx = x - ix, ty = y - iy, i = iy * s.gx + ix, h = s.heights;
    // Use the very same diagonal as the triangle index buffer.
    return tx + ty <= 1 ? h[i] + tx * (h[i + 1] - h[i]) + ty * (h[i + s.gx] - h[i]) :
      h[i + s.gx + 1] + (1 - tx) * (h[i + s.gx] - h[i + s.gx + 1]) +
      (1 - ty) * (h[i + 1] - h[i + s.gx + 1]);
  }

  function world(s, u, v, lift) {
    return [(u - 0.5) * s.width, s.vertical * heightAt(s, u, v) + lift, (v - 0.5) * s.depth];
  }

  function terrain(s, bytes, nx, ny) {
    const down = Math.max(1, (nx - 1) / 250, (ny - 1) / 250);
    const gx = s.gx = Math.max(2, Math.round((nx - 1) / down) + 1);
    const gy = s.gy = Math.max(2, Math.round((ny - 1) / down) + 1);
    const h = s.heights = new Float32Array(gx * gy);
    for (let y = 0; y < gy; ++y) {
      const j = Math.round(y * (ny - 1) / (gy - 1)) * nx;
      for (let x = 0; x < gx; ++x) h[y * gx + x] = bytes[(j + Math.round(x * (nx - 1) / (gx - 1))) * 4 + 3] / 255;
    }
    const data = new Float32Array(gx * gy * STRIDE), idx = new Uint16Array((gx - 1) * (gy - 1) * 6);
    for (let y = 0, i = 0, k = 0; y < gy; ++y) {
      for (let x = 0; x < gx; ++x, ++i) {
        const u = x / (gx - 1), v = y / (gy - 1);
        const l = Math.max(0, x - 1), r = Math.min(gx - 1, x + 1);
        const b = Math.max(0, y - 1), f = Math.min(gy - 1, y + 1);
        const dx = (h[y * gx + r] - h[y * gx + l]) * s.vertical * (gx - 1) / ((r - l) * s.width);
        const dz = (h[f * gx + x] - h[b * gx + x]) * s.vertical * (gy - 1) / ((f - b) * s.depth);
        const inv = 1 / Math.sqrt(1 + dx * dx + dz * dz), p = i * STRIDE;
        data[p] = (u - 0.5) * s.width; data[p + 1] = h[i] * s.vertical; data[p + 2] = (v - 0.5) * s.depth;
        data[p + 3] = -dx * inv; data[p + 4] = inv; data[p + 5] = -dz * inv;
        data[p + 6] = u; data[p + 7] = v; data[p + 8] = h[i];
        data[p + 9] = data[p + 10] = data[p + 11] = 1;
        if (x + 1 < gx && y + 1 < gy) {
          idx[k++] = i; idx[k++] = i + gx; idx[k++] = i + 1;
          idx[k++] = i + 1; idx[k++] = i + gx; idx[k++] = i + gx + 1;
        }
      }
    }
    return { vertices: data, indices: idx };
  }

  function plinth(s) {
    const a = [], ix = [], unit = Math.min(s.width, s.depth) * 0.061;
    const hw = s.width / 2, hd = s.depth / 2;
    s.floor = -1.16 * unit; s.overhang = 0.96 * unit;
    function ring(e, y) {
      const w = hw + unit * e, d = hd + unit * e;
      return [[-w, y * unit, -d], [-w, y * unit, d], [w, y * unit, d], [w, y * unit, -d]];
    }
    function quad(p, q, r, t, color) {
      const x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2];
      const X = r[0] - p[0], Y = r[1] - p[1], Z = r[2] - p[2];
      let nx = y * Z - z * Y, ny = z * X - x * Z, nz = x * Y - y * X;
      const inv = 1 / (Math.hypot(nx, ny, nz) || 1);
      nx *= inv; ny *= inv; nz *= inv;
      const start = a.length / STRIDE;
      for (const v of [p, q, r, t]) a.push(...v, nx, ny, nz, 0, 0, 1, ...color);
      ix.push(start, start + 1, start + 2, start, start + 2, start + 3);
    }
    let prev = ring(0.67, -1.16);
    const tint = /^#[0-9a-f]{6}$/i.test(s.tint) ? [1, 3, 5].map(k => parseInt(s.tint.slice(k, k + 2), 16) / 255) :
      [0.20, 0.32, 0.29];
    for (const [e, y, color] of [
      [0.93, -0.99, [0.17, 0.25, 0.22]], [0.96, -0.56, tint.map(v => v * 0.78)],
      [0.91, -0.42, [0.53, 0.40, 0.25]], [0.78, -0.32, [0.65, 0.49, 0.29]],
      [0.78, -0.23, [0.83, 0.68, 0.39]], [0.66, -0.18, [0.47, 0.35, 0.22]],
      [0.60, -0.024, [0.80, 0.73, 0.56]]
    ]) {
      const next = ring(e, y);
      for (let i = 0; i < 4; ++i) quad(prev[i], prev[(i + 1) % 4], next[(i + 1) % 4], next[i], color);
      prev = next;
    }
    quad(prev[0], prev[1], prev[2], prev[3], [0.89, 0.82, 0.66]);
    function skirt(u, v, U, V) {
      const p = world(s, u, v, 0), q = world(s, U, V, 0);
      quad([p[0], -0.025 * unit, p[2]], [q[0], -0.025 * unit, q[2]], q, p, [0.50, 0.47, 0.35]);
    }
    for (let x = 1; x < s.gx; ++x) {
      const u = (x - 1) / (s.gx - 1), U = x / (s.gx - 1);
      skirt(u, 1, U, 1); skirt(U, 0, u, 0);
    }
    for (let y = 1; y < s.gy; ++y) {
      const v = (y - 1) / (s.gy - 1), V = y / (s.gy - 1);
      skirt(0, v, 0, V); skirt(1, V, 1, v);
    }
    return mesh(a, ix);
  }

  function spline(a, b, c, d, t) {
    const t2 = t * t;
    return sat(0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 +
      (-a + 3 * b - 3 * c + d) * t2 * t));
  }

  function ribbon(s, coarse) {
    const pts = s.line, samples = [], a = [], ix = [];
    const unit = Math.min(s.width, s.depth), half = unit * 0.0057;
    const lift = s.lift = Math.max(unit * 0.010, s.vertical * 0.017);
    for (let j = 0; j + 1 < pts.length; ++j) {
      const A = pts[Math.max(0, j - 1)], B = pts[j], C = pts[j + 1], D = pts[Math.min(pts.length - 1, j + 2)];
      const n = clamp(Math.ceil(Math.hypot((B[0] - C[0]) * s.gx, (B[1] - C[1]) * s.gy) *
        (coarse ? 0.40 : 1.8)), 8, coarse ? 34 : 172);
      for (let k = 0; k < n; ++k) {
        const t = k / n;
        samples.push([spline(A[0], B[0], C[0], D[0], t), spline(A[1], B[1], C[1], D[1], t)]);
      }
    }
    samples.push(pts[pts.length - 1]);
    const lanes = [
      [-3.2, 0, 1, 0.50, 0.12], [-1.4, 0.24, 1, 0.49, 0.14], [-0.91, 1, 0.76, 0.17, 0.09],
      [0, 1, 1, 0.88, 0.49], [0.91, 1, 0.89, 0.27, 0.12], [1.4, 0.24, 1, 0.49, 0.14], [3.2, 0, 1, 0.50, 0.12]
    ];
    function vertex(p, x, z, y, alpha, r, g, b) {
      const u = sat(p[0] + x / s.width), v = sat(p[1] + z / s.depth);
      const i = a.length / STRIDE;
      a.push(...world(s, u, v, lift + y), 0, 1, 0, u, v, alpha, r, g, b);
      return i;
    }
    const tangents = [], lengths = [0];
    for (let j = 0; j < samples.length; ++j) {
      const p = samples[j], before = samples[Math.max(0, j - 1)], after = samples[Math.min(j + 1, samples.length - 1)];
      const x = (after[0] - before[0]) * s.width, z = (after[1] - before[1]) * s.depth;
      const norm = Math.hypot(x, z) || 1, tx = x / norm, tz = z / norm;
      tangents.push([tx, tz]);
      if (j) lengths.push(lengths[j - 1] + Math.hypot((p[0] - before[0]) * s.width, (p[1] - before[1]) * s.depth));
      for (let k = 0; k < lanes.length; ++k) {
        const [offset, alpha, r, g, b] = lanes[k];
        const i = vertex(p, -tz * offset * half, tx * offset * half, 0, alpha, r, g, b);
        if (j && k) ix.push(i - 8, i - 1, i, i - 8, i, i - 7);
      }
    }
    for (const t of [0.12, 0.38, 0.65, 0.90]) {
      const j = lengths.findIndex(v => v >= t * lengths[lengths.length - 1]);
      const p = samples[j], [tx, tz] = tangents[j];
      const node = (f, side, y, color) => vertex(p, (tx * f - tz * side) * half, (tz * f + tx * side) * half,
        lift * y, 1, ...color);
      const tip = node(5.8, 0, 0.35, [1, 0.94, 0.61]);
      const left = node(-2.3, -3.1, 0.30, [0.70, 0.16, 0.09]);
      const core = node(-0.6, 0, 0.79, [1, 0.68, 0.26]);
      const right = node(-2.3, 3.1, 0.30, [0.85, 0.27, 0.12]);
      ix.push(tip, left, core, tip, core, right, left, right, core);
    }
    return mesh(a, ix);
  }

  function makeScene(meta, guide, zones, sightline, coarse) {
    const nx = +meta.nx, ny = +meta.ny;
    if (!Number.isInteger(nx) || !Number.isInteger(ny) || nx < 2 || ny < 2) throw new RangeError('Invalid relief grid dimensions.');
    const bytes = decodeBytes(meta.grid);
    if (bytes.length !== nx * ny * 4) throw new RangeError('Expected nx × ny packed [r,g,b,h] samples.');
    const s = {
      width: positive(guide.width, 9), depth: positive(guide.depth, 9 * ny / nx),
      vertical: Number.isFinite(+guide.vertical) && +guide.vertical >= 0 ? +guide.vertical : 2.8,
      tint: guide.tint || '#3b584c', cpuTextures: []
    };
    s.sites = (guide.sites || []).map((site, j) => ({
      p: uv(site) || [0.5, 0.5],
      name: String(site.name || site.label || site.title ||
        (Array.isArray(site) ? (typeof site[0] === 'string' ? site[0] : site[2]) : '') || '景点 ' + (j + 1)),
      desc: String(site.desc || site.description || site.text || '')
    }));
    s.zones = prepareZones(zones || guide.compositionZones, s.sites);
    const line = sightline || guide.sightline;
    s.line = (Array.isArray(line) ? line : line?.points || []).map(uv).filter(Boolean);
    if (s.line.length > 32) s.line = Array.from({ length: 32 }, (_, i) => s.line[Math.round(i * (s.line.length - 1) / 31)]);
    if (s.line.length < 2) s.line = [[0.24, 0.89], [0.64, 0.73], [0.50, 0.53], [0.33, 0.37], [0.58, 0.18]];
    const base = sheet(nx, ny), ctx = base.getContext('2d'), image = ctx.createImageData(nx, ny);
    image.data.set(bytes);
    for (let i = 3; i < bytes.length; i += 4) image.data[i] = 255;
    ctx.putImageData(image, 0, 0);
    s.paint = base;
    s.terrain = terrain(s, bytes, nx, ny);
    s.plinth = plinth(s);
    s.ribbon = ribbon(s, coarse);
    s.overlay = overlaySheet(s);
    return s;
  }

  function webglRenderer(gl) {
    const derivatives = gl.getExtension('OES_standard_derivatives');
    const anis = gl.getExtension('EXT_texture_filter_anisotropic');
    const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision ? 'highp' : 'mediump';
    const vary = `precision ${precision} float;
      varying vec3 vNormal, vColor;
      varying vec2 vUV;
      varying float vH;
    `;
    const vs = vary + `
      attribute vec3 aPosition, aNormal, aColor;
      attribute vec2 aUV;
      attribute float aHeight;
      uniform highp mat4 uVP;
      void main() {
        vNormal = aNormal; vUV = aUV; vH = aHeight; vColor = aColor;
        gl_Position = uVP * vec4(aPosition, 1.0);
      }`;
    const fs = (derivatives ? '#extension GL_OES_standard_derivatives : enable\n' : '') + vary + `
      uniform sampler2D uPainting, uOverlay;
      uniform int uMode, uKind;
      uniform float uPixel;
      vec3 mineral(float h) {
        vec3 c = mix(vec3(42.,94.,92.), vec3(220.,193.,144.), smoothstep(0.,.25,h));
        c = mix(c, vec3(99.,153.,117.), smoothstep(.25,.55,h));
        c = mix(c, vec3(66.,92.,142.), smoothstep(.55,.80,h));
        return mix(c, vec3(248.,235.,202.), smoothstep(.80,1.,h)) / 255.;
      }
      float contour(float h, float gap, float dh, float weight) {
        float q = h/gap;
        float fw = max(.009, dh/gap);
        float r = clamp(fw*weight, .019, .30);
        float d = abs(fract(q+.5)-.5);
        return (1.-smoothstep(max(0.,r-.5*fw),r+.5*fw,d))*(1.-smoothstep(.55,1.4,fw));
      }
      void main() {
        vec3 n = normalize(vNormal);
        float sun = max(0.,dot(n,normalize(vec3(-.48,.80,-.36))));
        if (uKind == 2) {
          gl_FragColor = vec4(vColor, vH);
        } else if (uKind == 1) {
          float reflected = max(0., dot(n,normalize(vec3(.52,.26,.75))));
          gl_FragColor = vec4(vColor*(.66+.30*sun+.12*reflected),1.);
        } else if (uMode == 2) {
          float h = clamp(vH,0.,1.);
          float dh = ${derivatives ? 'max(.0002, fwidth(h))' : 'uPixel'};
          float ink = smoothstep(.011,.039,h)*max(.55*contour(h,.08,dh,.53),.83*contour(h,.24,dh,1.05));
          vec3 c = mineral(h)*(.83+.20*sun);
          gl_FragColor = vec4(mix(c,vec3(.133,.212,.212),ink),1.);
        } else {
          vec3 c = texture2D(uPainting,vUV).rgb;
          float lum = dot(c,vec3(.2126,.7152,.0722));
          c = mix(vec3(lum),c,1.055);
          c = mix(c,vec3(.973,.936,.842),.024);
          if (uMode == 1) {
            vec4 wash = texture2D(uOverlay,vUV);
            c = mix(c,wash.rgb,wash.a);
          }
          gl_FragColor = vec4(c*(.80+.245*sun)+vec3(.010,.008,.004)*max(n.y,0.),1.);
        }
      }`;
    function compile(type, source) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        const error = gl.getShaderInfoLog(sh); gl.deleteShader(sh); throw new Error(error);
      }
      return sh;
    }
    const prog = gl.createProgram();
    const vert = compile(gl.VERTEX_SHADER, vs), frag = compile(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(prog, vert); gl.attachShader(prog, frag);
    const attrs = ['aPosition', 'aNormal', 'aUV', 'aHeight', 'aColor'];
    attrs.forEach((a, i) => gl.bindAttribLocation(prog, i, a));
    gl.linkProgram(prog); gl.deleteShader(vert); gl.deleteShader(frag);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    const loc = {};
    for (const n of ['uVP', 'uMode', 'uKind', 'uPixel', 'uPainting', 'uOverlay']) loc[n] = gl.getUniformLocation(prog, n);
    gl.useProgram(prog);
    gl.uniform1i(loc.uPainting, 0); gl.uniform1i(loc.uOverlay, 1);
    const textures = [gl.createTexture(), gl.createTexture()];
    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const maxAnis = anis ? Math.min(8, gl.getParameter(anis.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 1;
    function upload(unit, source) {
      let w = source.naturalWidth || source.width, h = source.naturalHeight || source.height;
      if (Math.max(w, h) > maxSize) {
        const f = maxSize / Math.max(w, h), c = sheet(w * f, h * f);
        c.getContext('2d').drawImage(source, 0, 0, c.width, c.height);
        source = c; w = c.width; h = c.height;
      }
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, textures[unit]);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      const pot = !(w & (w - 1)) && !(h & (h - 1));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, pot ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (pot) gl.generateMipmap(gl.TEXTURE_2D);
      if (anis) gl.texParameterf(gl.TEXTURE_2D, anis.TEXTURE_MAX_ANISOTROPY_EXT, maxAnis);
    }
    function prepare(s) {
      for (const m of [s.terrain, s.plinth, s.ribbon]) {
        m.vbo = gl.createBuffer(); m.ibo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo); gl.bufferData(gl.ARRAY_BUFFER, m.vertices, gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.indices, gl.STATIC_DRAW);
      }
      upload(0, s.paint); upload(1, s.overlay);
    }
    function drawMesh(m, kind) {
      gl.uniform1i(loc.uKind, kind);
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo);
      let offset = 0;
      [3, 3, 2, 1, 3].forEach((size, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
        offset += size;
      });
      gl.drawElements(gl.TRIANGLES, m.indices.length, gl.UNSIGNED_SHORT, 0);
    }
    return {
      prepare, upload,
      release(s) {
        for (const m of [s.terrain, s.plinth, s.ribbon]) {
          gl.deleteBuffer(m.vbo); gl.deleteBuffer(m.ibo);
        }
      },
      draw(s, vp, mode, w, h) {
        gl.viewport(0, 0, w, h); gl.useProgram(prog);
        gl.clearColor(0, 0, 0, 0); gl.clearDepth(1);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
        gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniformMatrix4fv(loc.uVP, false, vp); gl.uniform1i(loc.uMode, mode);
        gl.uniform1f(loc.uPixel, 1.25 / Math.max(1, Math.min(w, h)));
        for (let i = 0; i < 2; ++i) {
          gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        }
        drawMesh(s.plinth, 1); drawMesh(s.terrain, 0);
        if (mode === 1) {
          gl.enable(gl.BLEND);
          gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthMask(false); drawMesh(s.ribbon, 2);
          gl.depthMask(true); gl.disable(gl.BLEND);
        }
      }
    };
  }

  function cpuTexture(s, mode) {
    if (s.cpuTextures[mode]) return s.cpuTextures[mode];
    const image = s.paint;
    const aspect = s.width / s.depth;
    let c;
    if (mode === 2) {
      const w = Math.max(80, Math.round(800 * Math.min(1, aspect)));
      const h = Math.max(80, Math.round(800 / Math.max(1, aspect)));
      c = fieldSheets(s.heights, s.gx, s.gy, w, h, s.width, s.depth, s.vertical, null).depth;
    } else {
      const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
      const scale = Math.min(1, 1280 / Math.max(iw, ih));
      c = sheet(Math.max(256, iw * scale), Math.max(192, ih * scale));
      const ctx = c.getContext('2d');
      ctx.drawImage(image, 0, 0, c.width, c.height);
      ctx.fillStyle = 'rgba(248,238,215,.025)'; ctx.fillRect(0, 0, c.width, c.height);
      if (mode === 1) ctx.drawImage(s.overlay, 0, 0, c.width, c.height);
      if (!s.shading) {
        s.shading = sheet(s.gx, s.gy);
        const sh = s.shading.getContext('2d'), im = sh.createImageData(s.gx, s.gy);
        const a = s.terrain.vertices;
        for (let j = 0; j < s.heights.length; ++j) {
          const k = j * STRIDE + 3;
          const shade = 255 * (0.80 + 0.245 * Math.max(0, -0.48 * a[k] + 0.8 * a[k + 1] - 0.36 * a[k + 2]));
          im.data[j * 4] = im.data[j * 4 + 1] = im.data[j * 4 + 2] = shade; im.data[j * 4 + 3] = 255;
        }
        sh.putImageData(im, 0, 0);
      }
      ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(s.shading, 0, 0, c.width, c.height);
      ctx.globalCompositeOperation = 'source-over';
    }
    s.cpuTextures[mode] = c;
    return c;
  }

  function project(m, p, w, h, out) {
    const x = p[0], y = p[1], z = p[2];
    const d = m[3] * x + m[7] * y + m[11] * z + m[15];
    out[0] = w * (0.5 + 0.5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / d);
    out[1] = h * (0.5 - 0.5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / d);
    out[2] = d;
    return out;
  }

  function textureTriangle(ctx, tex, a, b, c) {
    const x = a.screen[0], y = a.screen[1];
    const bx = b.screen[0], by = b.screen[1], cx = c.screen[0], cy = c.screen[1];
    const w = tex.width, h = tex.height;
    const u = a.u * w, v = a.v * h;
    const u1 = (b.u - a.u) * w, u2 = (c.u - a.u) * w, v1 = (b.v - a.v) * h, v2 = (c.v - a.v) * h;
    const det = u1 * v2 - v1 * u2;
    const A = ((bx - x) * v2 - (cx - x) * v1) / det, B = ((by - y) * v2 - (cy - y) * v1) / det;
    const C = (u1 * (cx - x) - u2 * (bx - x)) / det, D = (u1 * (cy - y) - u2 * (by - y)) / det;
    const mx = (x + bx + cx) / 3, my = (y + by + cy) / 3;
    const sx = Math.max(0, Math.floor(u + Math.min(0, u1, u2)) - 1);
    const sy = Math.max(0, Math.floor(v + Math.min(0, v1, v2)) - 1);
    const sw = Math.min(w, Math.ceil(u + Math.max(0, u1, u2)) + 1) - sx;
    const sh = Math.min(h, Math.ceil(v + Math.max(0, v1, v2)) + 1) - sy;
    ctx.save(); ctx.beginPath();
    // A subpixel bleed prevents antialias cracks along shared triangle edges.
    for (const p of [a.screen, b.screen, c.screen]) {
      const dx = p[0] - mx, dy = p[1] - my, f = 0.68 / (Math.hypot(dx, dy) || 1);
      if (p === a.screen) ctx.moveTo(p[0] + dx * f, p[1] + dy * f);
      else ctx.lineTo(p[0] + dx * f, p[1] + dy * f);
    }
    ctx.closePath(); ctx.clip();
    ctx.setTransform(A, B, C, D, x - A * u - C * v, y - B * u - D * v);
    ctx.drawImage(tex, sx, sy, sw, sh, sx, sy, sw, sh);
    ctx.restore();
  }

  function painter(s) {
    const verts = [], faces = [];
    function vertex(p, u, v) {
      const t = { p, u, v, screen: [0, 0, 0] }; verts.push(t); return t;
    }
    function face(a, b, c, layer, css) { faces.push({ a, b, c, layer, css, z: 0 }); }
    const nx = Math.min(s.gx, Math.round(clamp(32 * Math.sqrt(s.width / s.depth), 18, 48)));
    const ny = Math.min(s.gy, Math.round(clamp(29 * Math.sqrt(s.depth / s.width), 16, 46)));
    for (let y = 0; y < ny; ++y) {
      for (let x = 0; x < nx; ++x) {
        const u = x / (nx - 1), v = y / (ny - 1), i = verts.length;
        vertex(world(s, u, v, 0), u, v);
        if (x && y) {
          face(verts[i - nx - 1], verts[i - 1], verts[i - nx], 1, null);
          face(verts[i - nx], verts[i - 1], verts[i], 1, null);
        }
      }
    }
    function solid(m, layer) {
      const start = verts.length, a = m.vertices;
      for (let k = 0; k < a.length; k += STRIDE) vertex([a[k], a[k + 1], a[k + 2]], 0, 0);
      for (let j = 0; j < m.indices.length; j += 3) {
        const I = m.indices[j], J = m.indices[j + 1], K = m.indices[j + 2];
        const i = I * STRIDE, k = J * STRIDE, l = K * STRIDE;
        const shade = layer === 0 ? 0.69 + 0.32 * Math.max(0, -0.48 * a[i + 3] + 0.80 * a[i + 4] - 0.36 * a[i + 5]) : 1;
        const col = n => Math.round(85 * shade * (a[i + n] + a[k + n] + a[l + n]));
        const alpha = layer === 0 ? 1 : (a[i + 8] + a[k + 8] + a[l + 8]) / 3;
        const css = 'rgba(' + col(9) + ',' + col(10) + ',' + col(11) + ',' + alpha.toFixed(3) + ')';
        face(verts[start + I], verts[start + J], verts[start + K], layer, css);
      }
    }
    solid(s.plinth, 0); solid(s.ribbon, 2);
    const visible = [];
    return function draw(ctx, vp, mode, w, h) {
      const tex = cpuTexture(s, mode);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
      for (const p of verts) project(vp, p.p, w, h, p.screen);
      visible.length = 0;
      for (const f of faces) {
        if (f.layer === 2 && mode !== 1) continue;
        const a = f.a.screen, b = f.b.screen, c = f.c.screen;
        const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        if (Math.abs(area) < 0.012 || (f.layer === 0 && area > 0)) continue;
        f.z = a[2] + b[2] + c[2]; visible.push(f);
      }
      visible.sort((a, b) => (a.layer !== 0) - (b.layer !== 0) || b.z - a.z || a.layer - b.layer);
      for (const f of visible) {
        if (!f.css) { textureTriangle(ctx, tex, f.a, f.b, f.c); continue; }
        const a = f.a.screen, b = f.b.screen, c = f.c.screen;
        ctx.fillStyle = f.css; ctx.beginPath(); ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.fill();
      }
    };
  }

  function camera(s, aspect, angle, elevation, zoom) {
    const target = [0, s.vertical * (s.vertical > 3.2 ? 0.42 : 0.28), 0];
    const ly = 0.34;
    const distW = (s.width * 0.64) / (aspect * ly);
    const distD = (s.depth * 0.78) / ly;
    const distH = (s.vertical * 1.48) / ly;
    const distance = Math.max(distW, distD, distH, 11.6) / zoom;
    const sa = Math.sin(angle), ca = Math.cos(angle), se = Math.sin(elevation), ce = Math.cos(elevation);
    const bx = sa * ce, by = se, bz = ca * ce, ux = -sa * se, uy = ce, uz = -ca * se;
    const X = s.width / 2 + s.overhang, Z = s.depth / 2 + s.overhang;
    const top = s.vertical + 2 * s.lift - target[1], bottom = s.floor - target[1];
    const span = Math.abs(bx) * X + Math.abs(bz) * Z;
    const front = span + by * top, back = -span + by * bottom;
    // At extreme viewport ratios/orbits, keep the eye outside the case and
    // widen the projection only if a bounding corner would leave the frame.
    const eye = Math.max(distance, front + Math.max(0.01, distance * 0.025));
    let lens = ly;
    for (const x of [-X, X]) for (const z of [-Z, Z]) for (const y of [bottom, top]) {
      const d = eye - bx * x - by * y - bz * z;
      lens = Math.max(lens, Math.abs(ux * x + uy * y + uz * z) / (0.958 * d),
        Math.abs(ca * x - sa * z) / (0.978 * aspect * d));
    }
    const near = Math.max(0.0001, (eye - front) * 0.45), far = eye - back + distance * 0.2 + 1;
    const q = (far + near) / (far - near), t = eye + by * target[1];
    return new Float32Array([
      ca / (aspect * lens), ux / lens, -q * bx, -bx,
      0, uy / lens, -q * by, -by,
      -sa / (aspect * lens), uz / lens, -q * bz, -bz,
      0, -uy * target[1] / lens, q * t - 2 * near * far / (far - near), t
    ]);
  }

  function markerLayer(el, callbacks) {
    if (!el) return { build() {}, layout() {} };
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const layer = document.createElement('div');
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:visible;';
    el.appendChild(layer);
    const NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;';
    let items = [];
    function build(s) {
      layer.replaceChildren(svg); svg.replaceChildren(); items = [];
      function add(rec, j, zone) {
        const node = document.createElement(zone ? 'span' : 'button');
        node.className = zone ? 'atlaszone' : 'atlaspin';
        node.textContent = rec.name;
        node.style.cssText = 'position:absolute;left:0;top:0;right:auto;bottom:auto;transform:none;margin:0;' +
          'box-sizing:border-box;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' +
          'line-height:1.4;visibility:hidden;font-family:serif;letter-spacing:.045em;' +
          (zone ? 'pointer-events:none;font-size:11px;padding:2px 7px;border-radius:3px;' +
            'color:#fff2d1;background:' + zoneColors[rec.type][2] + ';border:1px solid #dcc79a;' :
            'pointer-events:auto;cursor:pointer;font-size:12px;padding:3px 8px;border-radius:12px;' +
            'border:1px solid #ae996c;background:rgba(251,246,228,.95);color:#333e34;box-shadow:0 1px 4px #293a3026;');
        if (!zone) {
          node.type = 'button'; node.title = rec.desc || rec.name;
          node.addEventListener('click', e => { e.stopPropagation(); callbacks?.onSite?.(j); });
        }
        const g = document.createElementNS(NS, 'g'), line = document.createElementNS(NS, 'line');
        const dot = document.createElementNS(NS, 'circle');
        const ink = zone ? zoneColors[rec.type][2] : '#715f40';
        line.setAttribute('stroke', ink); line.setAttribute('stroke-width', '1.1');
        line.setAttribute('opacity', '.8'); dot.setAttribute('r', zone ? '2.1' : '2.8');
        dot.setAttribute('fill', zone ? ink : '#b95c3c'); dot.setAttribute('stroke', '#fff1cb');
        dot.setAttribute('stroke-width', '1');
        g.append(line, dot); g.style.display = 'none'; svg.appendChild(g); layer.appendChild(node);
        items.push({ node, g, line, dot, zone, p: world(s, rec.p[0], rec.p[1], s.lift * 0.22) });
      }
      s.sites.forEach((r, j) => add(r, j, false));
      s.zones.forEach((r, j) => add(r, j, true));
    }
    function layout(vp, rect, mode) {
      const lr = layer.getBoundingClientRect();
      const dx = rect.left - lr.left, dy = rect.top - lr.top, w = rect.width, h = rect.height;
      const pad = 3, gap = 4, placed = [];
      for (const item of items) {
        const on = !item.zone || mode === 1;
        item.node.style.display = on ? 'block' : 'none';
        item.node.style.maxWidth = Math.max(1, w - 2 * pad) + 'px';
        if (!on) item.g.style.display = 'none';
      }
      const sizes = items.map(i => [i.node.offsetWidth, i.node.offsetHeight]);
      for (let j = 0; j < items.length; ++j) {
        const it = items[j], [lw, lh] = sizes[j];
        if (it.zone && mode !== 1) continue;
        const [px, py] = project(vp, it.p, w, h, []);
        const xmax = w - pad - lw, ymax = h - pad - lh;
        const ax = px - lw / 2, ay = py - lh - 7;
        const xs = [ax, px + 8, px - lw - 8, pad, xmax], ys = [ay, py + 7, pad, ymax];
        for (const r of placed) {
          xs.push(r.x - lw - gap, r.r + gap); ys.push(r.y - lh - gap, r.b + gap);
        }
        let best = Infinity, left, top;
        if (xmax >= pad && ymax >= pad && lw && lh) {
          for (const Y of ys) for (const X of xs) {
            const x = clamp(X, pad, xmax), y = clamp(Y, pad, ymax);
            const cost = (x - ax) ** 2 + (y - ay) ** 2;
            if (cost >= best || placed.some(r => x < r.r + gap && x + lw + gap > r.x &&
              y < r.b + gap && y + lh + gap > r.y)) continue;
            best = cost; left = x; top = y;
          }
        }
        // On a physically too-small display, suppress overflow rather than stack labels.
        it.node.style.visibility = best === Infinity ? 'hidden' : 'visible';
        it.g.style.display = best === Infinity ? 'none' : '';
        if (best === Infinity) continue;
        placed.push({ x: left, y: top, r: left + lw, b: top + lh });
        it.node.style.left = (dx + left).toFixed(2) + 'px'; it.node.style.top = (dy + top).toFixed(2) + 'px';
        it.line.setAttribute('x1', dx + px); it.line.setAttribute('y1', dy + py);
        it.line.setAttribute('x2', dx + clamp(px, left, left + lw)); it.line.setAttribute('y2', dy + clamp(py, top, top + lh));
        it.dot.setAttribute('cx', dx + px); it.dot.setAttribute('cy', dy + py);
      }
    }
    return { build, layout };
  }

  function lookup(collection, i, keys) {
    if (!collection) return null;
    if (collection.grid) return collection;
    if (!Array.isArray(collection)) {
      for (const k of keys) if (k != null && Object.prototype.hasOwnProperty.call(collection, k)) return collection[k];
      if (collection[i] != null) return collection[i];
    }
    const list = Array.isArray(collection) ? collection : Object.values(collection);
    return list.find(e => e && [e.id, e.key, e.name, e.slug].some(k => k != null && keys.includes(k))) || list[i];
  }

  function builtIn(i) {
    const works = typeof WORKS !== 'undefined' ? WORKS : window.WORKS;
    const guides = typeof FIELD_GUIDES !== 'undefined' ? FIELD_GUIDES : window.FIELD_GUIDES;
    const assets = typeof reliefAssets !== 'undefined' ? reliefAssets : window.reliefAssets;
    const w = lookup(works, i, []) || {};
    const keys = [w.id, w.key, w.slug, w.name, typeof w === 'string' ? w : null].filter(k => k != null);
    const item = lookup(assets && (assets.works || assets.reliefs || assets.landscapes || assets.items || assets.assets || assets), i, keys);
    const meta = item?.meta || item;
    if (!meta?.grid) return null;
    const guide = lookup(guides, i, [meta.name, ...keys]) || item.guide || w.guide || {};
    return { meta, guide, zones: guide.compositionZones || w.compositionZones || item.compositionZones || item.zones,
      sightline: guide.sightline || w.sightline || item.sightline };
  }

  window.createReliefAtlas = function createReliefAtlas(canvas, markersEl, callbacks) {
    if (!canvas || typeof canvas.getContext !== 'function') throw new TypeError('An atlas canvas is required.');
    const labels = markerLayer(markersEl, callbacks);
    let gl = null, gpu = null, ctx = null, surface = canvas, lost = false;
    try {
      const options = { alpha: true, antialias: true, depth: true, premultipliedAlpha: true };
      gl = canvas.getContext('webgl', options) || canvas.getContext('experimental-webgl', options);
      if (gl) gpu = webglRenderer(gl);
    } catch (_) { gpu = null; }
    function enablePainter() {
      gpu = null;
      try { ctx = canvas.getContext('2d'); } catch (_) { ctx = null; }
      if (!ctx) {
        // A canvas which already acquired a GL context cannot switch context types.
        surface = sheet(1, 1);
        surface.style.cssText = 'position:absolute;pointer-events:none;';
        surface.setAttribute('aria-hidden', 'true');
        canvas.insertAdjacentElement('afterend', surface);
        ctx = surface.getContext('2d');
      }
      if (!ctx) throw new Error('Neither WebGL nor a 2D canvas is available.');
    }
    if (!gpu) enablePainter();

    const modes = ['painted', 'composition', 'elevation'];
    const angles = [-0.17, -0.18, 0.22], elevations = [0.60, 0.64, 0.56];
    let model = null, current = 0, pending = null, mode = 0;
    let angle = angles[0], elevation = elevations[0], zoom = 1;
    let pointer = null, lastX = 0, lastY = 0, idleSince = performance.now();
    let frame = 0, dirty = true, inView = true, lastDraw = -Infinity;
    const reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

    function breathe(t) {
      if (pointer !== null || reduced?.matches) return 0;
      const s = Math.max(0, (t - idleSince) / 1000);
      return 0.024 * Math.sin(s * 0.31) * smooth(0, 1.4, s);
    }
    function schedule() {
      if (!frame && !lost && inView && !document.hidden && model) frame = requestAnimationFrame(render);
    }
    function invalidate() { dirty = true; schedule(); }

    function sizeSurface(rect) {
      const dpr = Math.min(window.devicePixelRatio || 1, gpu ? 2 : 1.5,
        Math.sqrt(6000000 / Math.max(1, rect.width * rect.height)));
      const w = Math.max(1, Math.round(rect.width * dpr)), h = Math.max(1, Math.round(rect.height * dpr));
      if (surface !== canvas) {
        surface.style.left = canvas.offsetLeft + 'px'; surface.style.top = canvas.offsetTop + 'px';
        surface.style.width = rect.width + 'px'; surface.style.height = rect.height + 'px';
      }
      if (surface.width !== w || surface.height !== h) {
        const css = getComputedStyle(canvas), cssW = css.width, cssH = css.height;
        surface.width = w; surface.height = h;
        if (surface === canvas) {
          // Preserve intrinsic CSS sizing on a bare, unstyled <canvas>.
          const after = canvas.getBoundingClientRect();
          if (Math.abs(after.width - rect.width) > 1) canvas.style.width = cssW;
          if (Math.abs(after.height - rect.height) > 1) canvas.style.height = cssH;
        }
      }
    }
    function render(t) {
      frame = 0;
      if (lost || !inView || document.hidden || !model) return;
      if (dirty || t - lastDraw >= (gpu ? 32 : 90)) {
        const r = canvas.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return;
        sizeSurface(r);
        const vp = camera(model, r.width / r.height, angle + breathe(t), elevation, zoom);
        if (gpu) gpu.draw(model, vp, mode, surface.width, surface.height);
        else {
          if (!model.painter) model.painter = painter(model);
          model.painter(ctx, vp, mode, surface.width, surface.height);
        }
        labels.layout(vp, r, mode); dirty = false; lastDraw = t;
      }
      if (pointer === null && !reduced?.matches) schedule();
    }

    function resetCamera() {
      angle = angles[current] ?? -0.17;
      elevation = elevations[current] ?? (model && model.vertical > 3.2 ? 0.56 : 0.60);
      zoom = 1; idleSince = performance.now(); invalidate();
    }

    function install(meta, guide, zones, line, index) {
      const s = makeScene(meta, guide || {}, zones, line, !gpu);
      if (model && gpu && !lost) gpu.release(model);
      model = s; current = index; pending = null;
      if (gpu && !lost) gpu.prepare(s);
      labels.build(s); resetCamera();
      function accept(image) {
        if (model !== s) return;
        if (gpu && !lost) {
          try { gpu.upload(0, image); } catch (_) { return; }
        }
        s.paint = image; s.cpuTextures.length = 0; invalidate();
      }
      if (typeof meta.texture === 'string' && meta.texture.length) {
        const image = new Image(), str = meta.texture;
        image.onload = () => accept(image);
        image.decoding = 'async';
        image.src = /^(data:|blob:)/i.test(str) ? str :
          'data:' + (/^iVBOR/.test(str) ? 'image/png' : /^UklGR/.test(str) ? 'image/webp' : 'image/jpeg') + ';base64,' + str;
      } else if (meta.texture && (meta.texture.naturalWidth || meta.texture.width)) accept(meta.texture);
      invalidate();
    }
    function select(i) {
      i = Number(i);
      if (!Number.isInteger(i) || i < 0) return;
      const asset = builtIn(i);
      if (!asset) { pending = i; return; }
      install(asset.meta, asset.guide, asset.zones, asset.sightline, i);
    }
    function refresh() {
      if (pending !== null) select(pending);
      invalidate();
    }

    if (!canvas.hasAttribute('tabindex')) canvas.tabIndex = 0;
    if (!canvas.hasAttribute('aria-label')) canvas.setAttribute('aria-label', '山水舆图：拖动或用方向键旋转，滚轮缩放，Home 复位');
    canvas.style.touchAction = 'none';
    canvas.addEventListener('pointerdown', e => {
      if (pointer !== null || e.button !== 0) return;
      angle += breathe(performance.now());
      pointer = e.pointerId; lastX = e.clientX; lastY = e.clientY;
      try { canvas.setPointerCapture(pointer); } catch (_) {}
      canvas.focus({ preventScroll: true }); e.preventDefault(); invalidate();
    });
    canvas.addEventListener('pointermove', e => {
      if (e.pointerId !== pointer) return;
      angle -= (e.clientX - lastX) * 0.007;
      elevation = clamp(elevation + (e.clientY - lastY) * 0.0055, 0.16, 1.35);
      lastX = e.clientX; lastY = e.clientY; invalidate();
    });
    function release(e) {
      if (e.pointerId !== pointer) return;
      pointer = null; idleSince = performance.now();
      if (canvas.hasPointerCapture?.(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      invalidate();
    }
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('lostpointercapture', release);
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      const dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1);
      zoom = clamp(zoom * Math.exp(-clamp(dy, -700, 700) * 0.00125), 0.70, 1.70);
      invalidate();
    }, { passive: false });
    canvas.addEventListener('keydown', e => {
      if (e.key === 'Home') { e.preventDefault(); resetCamera(); return; }
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault(); angle += breathe(performance.now()); idleSince = performance.now();
      const step = e.shiftKey ? 0.16 : 0.065;
      if (e.key === 'ArrowLeft') angle -= step;
      if (e.key === 'ArrowRight') angle += step;
      if (e.key === 'ArrowUp') elevation = clamp(elevation + step, 0.16, 1.35);
      if (e.key === 'ArrowDown') elevation = clamp(elevation - step, 0.16, 1.35);
      invalidate();
    });

    if (gl && gpu) {
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; });
      canvas.addEventListener('webglcontextrestored', () => {
        lost = false;
        try {
          gpu = webglRenderer(gl);
          if (model) gpu.prepare(model);
        } catch (_) { enablePainter(); }
        invalidate();
      });
    }
    if (window.ResizeObserver) new ResizeObserver(refresh).observe(canvas);
    if (window.IntersectionObserver) {
      new IntersectionObserver(entries => {
        inView = entries[entries.length - 1].isIntersecting;
        if (inView) refresh();
      }).observe(canvas);
    }
    if (reduced?.addEventListener) reduced.addEventListener('change', invalidate);
    else reduced?.addListener?.(invalidate);
    window.addEventListener('resize', refresh);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) invalidate(); });
    document.fonts?.ready?.then(invalidate);

    select(0);
    return {
      select,
      loadCustom(meta, guide, zones, sightline) { install(meta, guide, zones, sightline, -1); },
      setViewMode(value) {
        const m = modes.indexOf(value);
        if (m !== -1 && m !== mode) { mode = m; invalidate(); }
      },
      getViewMode() { return modes[mode]; },
      resetCamera, refresh
    };
  };
})();
