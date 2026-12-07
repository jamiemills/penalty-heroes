(function () {
  'use strict';

  const crowdCache = new Map();
  const turfCache = new Map();

  function seededRandom(seed) {
    let state = seed % 2147483647;
    if (state <= 0) {
      state += 2147483646;
    }
    return function () {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
    };
  }

  function hashString(value) {
    let hash = 2166136261;
    const text = String(value || '');
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function easeOut(t) {
    const x = clamp(t, 0, 1);
    return 1 - Math.pow(1 - x, 3);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawStadium(ctx, options) {
    const opts = options || {};
    const w = opts.width || 1280;
    const h = opts.height || 720;
    const horizon = opts.horizon || h * 0.5;
    const venue = opts.venue || {};
    const time = opts.time || 0;
    const mood = opts.mood === undefined ? 0.5 : opts.mood;
    const colors = opts.crowdColors || ['#f7d34a', '#f4f6f8', '#c8102e'];

    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, venue.skyTop || '#101a3a');
    sky.addColorStop(1, venue.skyBottom || '#334a7a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizon + 2);

    const glow = ctx.createRadialGradient(w * 0.5, -h * 0.08, 10, w * 0.5, -h * 0.08, h * 0.7);
    glow.addColorStop(0, 'rgba(255, 244, 200, 0.16)');
    glow.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, horizon);

    const standTop = Math.max(h * 0.05, horizon - h * 0.46);
    const stand = ctx.createLinearGradient(0, standTop, 0, horizon);
    stand.addColorStop(0, 'rgba(7, 12, 26, 0.94)');
    stand.addColorStop(0.68, 'rgba(12, 20, 40, 0.88)');
    stand.addColorStop(1, 'rgba(25, 40, 62, 0.82)');
    ctx.fillStyle = stand;
    ctx.beginPath();
    ctx.moveTo(w * 0.02, standTop);
    ctx.lineTo(w * 0.98, standTop);
    ctx.lineTo(w, horizon);
    ctx.lineTo(0, horizon);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = Math.max(1, h * 0.002);
    for (let tier = 1; tier <= 3; tier += 1) {
      const y = standTop + (horizon - standTop) * (tier / 4);
      ctx.beginPath();
      ctx.moveTo(w * 0.01, y);
      ctx.lineTo(w * 0.99, y);
      ctx.stroke();
    }

    const key = Math.round(w) + 'x' + Math.round(h) + ':' + Math.round(horizon) + ':' + (opts.seed || '');
    let dots = crowdCache.get(key);
    if (!dots) {
      const random = seededRandom(hashString(key) || 7);
      dots = [];
      const count = Math.round(clamp((w * (horizon - standTop)) / 1300, 260, 1100));
      for (let i = 0; i < count; i += 1) {
        const row = Math.floor(random() * 22);
        const rowT = row / 21;
        const y = standTop + 8 + rowT * (horizon - standTop - 26);
        const spread = 0.015 + rowT * 0.025;
        const x = w * (0.015 + random() * 0.97);
        dots.push({
          x: x,
          y: y,
          r: Math.max(1.2, h * (0.0026 + random() * 0.0022) * (0.7 + rowT * 0.5)),
          phase: random() * Math.PI * 2,
          speed: 0.7 + random() * 1.4,
          color: colors[Math.floor(random() * colors.length)],
          shade: 0.6 + random() * 0.4,
          alpha: 0.5 + random() * 0.5,
          spread: spread
        });
      }
      crowdCache.set(key, dots);
      if (crowdCache.size > 16) {
        const first = crowdCache.keys().next().value;
        crowdCache.delete(first);
      }
    }

    for (let i = 0; i < dots.length; i += 1) {
      const dot = dots[i];
      const bob = Math.sin(time * dot.speed + dot.phase) * (1.1 + mood * 2.2);
      ctx.globalAlpha = dot.alpha * (0.7 + mood * 0.3);
      ctx.fillStyle = dot.color;
      ctx.beginPath();
      ctx.arc(dot.x + Math.sin(dot.phase) * 2, dot.y + bob, dot.r, 0, Math.PI * 2);
      ctx.fill();
      if (mood > 0.6 && Math.sin(time * 4.2 + dot.phase * 7) > 0.992) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#fff7d6';
        ctx.fillRect(dot.x - dot.r * 0.6, dot.y + bob - dot.r * 2.6, dot.r * 1.2, dot.r * 0.8);
      }
    }
    ctx.globalAlpha = 1;

    const boardH = Math.max(16, h * 0.038);
    const boardY = horizon - boardH;
    const board = ctx.createLinearGradient(0, boardY, 0, horizon);
    board.addColorStop(0, 'rgba(19, 32, 56, 0.96)');
    board.addColorStop(1, 'rgba(8, 16, 32, 0.98)');
    ctx.fillStyle = board;
    ctx.fillRect(0, boardY, w, boardH);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, boardY + 0.5);
    ctx.lineTo(w, boardY + 0.5);
    ctx.stroke();

    const wide = w >= 620;
    const labels = wide
      ? ['FOOTBALL SCHOOL', 'PENALTY HEROES', 'PLAY FAIR', 'DREAM BIG', 'MATHS + SPELLING']
      : ['FOOTBALL SCHOOL', 'PLAY FAIR', 'DREAM BIG'];
    const boards = wide ? Math.max(4, Math.round(w / 320)) : 2;
    for (let i = 0; i < boards; i += 1) {
      const bx = (w / boards) * i;
      const bw = w / boards;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(247, 211, 74, 0.11)' : 'rgba(244, 246, 248, 0.06)';
      ctx.fillRect(bx + 2, boardY + 2, bw - 4, boardH - 4);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(247, 211, 74, 0.82)' : 'rgba(244, 246, 248, 0.7)';
      ctx.font = '700 ' + Math.round(boardH * (wide ? 0.44 : 0.42)) + 'px "Baloo 2", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labels[i % labels.length], bx + bw / 2, boardY + boardH * 0.54);
    }

    drawFloodlights(ctx, w, h, horizon, time);

    const pitchTop = horizon;
    const pitchBottom = h;
    const pitch = ctx.createLinearGradient(0, pitchTop, 0, pitchBottom);
    pitch.addColorStop(0, venue.grassTop || '#2c7a42');
    pitch.addColorStop(1, venue.grassBottom || '#164526');
    ctx.fillStyle = pitch;
    ctx.fillRect(0, pitchTop, w, pitchBottom - pitchTop);

    const turfKey = Math.round(w) + 'x' + Math.round(h) + ':' + Math.round(horizon);
    let flecks = turfCache.get(turfKey);
    if (!flecks) {
      const random = seededRandom(hashString(turfKey) || 11);
      flecks = [];
      for (let i = 0; i < 340; i += 1) {
        const t = random();
        const y = pitchTop + t * (pitchBottom - pitchTop);
        flecks.push({
          x: random() * w,
          y: y,
          len: 1 + random() * (2 + t * 5),
          alpha: 0.04 + random() * 0.08,
          light: random() > 0.5
        });
      }
      turfCache.set(turfKey, flecks);
    }
    ctx.lineWidth = 1;
    for (let i = 0; i < flecks.length; i += 1) {
      const fleck = flecks[i];
      ctx.strokeStyle = fleck.light ? 'rgba(255,255,255,' + fleck.alpha + ')' : 'rgba(0,0,0,' + fleck.alpha + ')';
      ctx.beginPath();
      ctx.moveTo(fleck.x, fleck.y);
      ctx.lineTo(fleck.x + 0.6, fleck.y - fleck.len);
      ctx.stroke();
    }

    const stripes = 12;
    for (let i = 0; i < stripes; i += 1) {
      if (i % 2 === 0) {
        continue;
      }
      const b0 = (i / stripes) * w;
      const b1 = ((i + 1) / stripes) * w;
      const t0 = w * 0.5 + (b0 - w * 0.5) * 0.42;
      const t1 = w * 0.5 + (b1 - w * 0.5) * 0.42;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.028)';
      ctx.beginPath();
      ctx.moveTo(t0, pitchTop);
      ctx.lineTo(t1, pitchTop);
      ctx.lineTo(b1, pitchBottom);
      ctx.lineTo(b0, pitchBottom);
      ctx.closePath();
      ctx.fill();
    }

    const vignette = ctx.createLinearGradient(0, pitchTop, 0, pitchBottom);
    vignette.addColorStop(0, 'rgba(3, 12, 6, 0.32)');
    vignette.addColorStop(0.35, 'rgba(3, 12, 6, 0.04)');
    vignette.addColorStop(1, 'rgba(3, 12, 6, 0.28)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, pitchTop, w, pitchBottom - pitchTop);

    if (venue.weather === 'rain') {
      ctx.save();
      ctx.strokeStyle = 'rgba(205, 230, 245, 0.32)';
      ctx.lineWidth = Math.max(0.7, w * 0.001);
      ctx.lineCap = 'round';
      for (let i = 0; i < 110; i += 1) {
        const speed = 0.6 + (i % 7) * 0.08;
        const x = ((((i * 97.31 + time * 46 * speed) % (w + 60)) + w + 60) % (w + 60)) - 30;
        const y = ((((i * 53.17 + time * 310 * speed) % (h + 80)) + h + 80) % (h + 80)) - 40;
        const length = 8 + (i % 5) * 4;
        ctx.globalAlpha = 0.16 + (i % 4) * 0.05;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 4, y + length);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawFloodlights(ctx, w, h, horizon, time) {
    const lights = [
      { x: w * 0.08, dir: 1 },
      { x: w * 0.92, dir: -1 }
    ];
    for (let i = 0; i < lights.length; i += 1) {
      const light = lights[i];
      const topY = Math.max(0, horizon - h * 0.58);
      ctx.save();
      ctx.globalAlpha = 0.16 + Math.sin(time * 0.8 + i) * 0.02;
      const beam = ctx.createLinearGradient(light.x, topY, light.x + light.dir * w * 0.24, horizon);
      beam.addColorStop(0, 'rgba(255, 246, 210, 0.55)');
      beam.addColorStop(1, 'rgba(255, 246, 210, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(light.x - w * 0.012, topY);
      ctx.lineTo(light.x + w * 0.012, topY);
      ctx.lineTo(light.x + light.dir * w * 0.26 + w * 0.06, horizon);
      ctx.lineTo(light.x + light.dir * w * 0.26 - w * 0.06, horizon);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = 'rgba(10, 16, 28, 0.9)';
      ctx.fillRect(light.x - w * 0.028, topY - h * 0.03, w * 0.056, h * 0.026);
      ctx.fillStyle = 'rgba(255, 247, 214, 0.9)';
      for (let bulb = 0; bulb < 5; bulb += 1) {
        const bx = light.x - w * 0.022 + bulb * w * 0.011;
        ctx.beginPath();
        ctx.arc(bx, topY - h * 0.017, Math.max(1.5, w * 0.0035), 0, Math.PI * 2);
        ctx.fill();
      }
      const halo = ctx.createRadialGradient(light.x, topY - h * 0.017, 2, light.x, topY - h * 0.017, w * 0.07);
      halo.addColorStop(0, 'rgba(255, 248, 214, 0.35)');
      halo.addColorStop(1, 'rgba(255, 248, 214, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(light.x - w * 0.08, topY - h * 0.1, w * 0.16, h * 0.16);
    }
  }

  function drawPitchLines(ctx, goal, spot, width, height) {
    const goalBottom = goal.y + goal.h;
    const boxTop = goalBottom + goal.h * 0.12;
    const boxHalfTop = goal.w * 1.18;
    const boxHalfBottom = width * 0.62;
    const smallHalfTop = goal.w * 0.42;
    const smallHalfBottom = width * 0.28;
    const cx = goal.x + goal.w / 2;
    const bottom = height + 4;

    ctx.lineWidth = Math.max(2, width * 0.0026);
    ctx.strokeStyle = 'rgba(244, 250, 238, 0.62)';
    ctx.beginPath();
    ctx.moveTo(cx - smallHalfTop, goalBottom);
    ctx.lineTo(cx - smallHalfBottom, bottom);
    ctx.moveTo(cx + smallHalfTop, goalBottom);
    ctx.lineTo(cx + smallHalfBottom, bottom);
    ctx.moveTo(cx - smallHalfTop, goalBottom);
    ctx.lineTo(cx + smallHalfTop, goalBottom);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 250, 238, 0.5)';
    ctx.lineWidth = Math.max(2, width * 0.0022);
    ctx.beginPath();
    ctx.moveTo(cx - boxHalfTop, boxTop);
    ctx.lineTo(cx + boxHalfTop, boxTop);
    ctx.moveTo(cx - boxHalfTop, boxTop);
    ctx.lineTo(cx - boxHalfBottom, bottom);
    ctx.moveTo(cx + boxHalfTop, boxTop);
    ctx.lineTo(cx + boxHalfBottom, bottom);
    ctx.stroke();

    ctx.lineWidth = Math.max(2, width * 0.002);
    ctx.strokeStyle = 'rgba(244, 250, 238, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, goalBottom);
    ctx.lineTo(width, goalBottom);
    ctx.stroke();

    if (spot) {
      const arcR = goal.w * 0.36;
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, arcR, arcR * 0.36, 0, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 250, 238, 0.8)';
      ctx.beginPath();
      ctx.ellipse(spot.x, spot.y, Math.max(3, width * 0.006), Math.max(2, width * 0.0022), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawGoal(ctx, goal, options) {
    const opts = options || {};
    const ripple = opts.ripple || null;
    const postW = Math.max(4, goal.w * 0.018);
    const netDepth = Math.max(8, goal.w * 0.035);
    const x = goal.x;
    const y = goal.y;
    const w = goal.w;
    const h = goal.h;

    ctx.save();
    ctx.fillStyle = 'rgba(6, 14, 10, 0.55)';
    ctx.beginPath();
    ctx.moveTo(x - postW, y + postW);
    ctx.lineTo(x - postW - netDepth, y + h);
    ctx.lineTo(x + w + postW + netDepth, y + h);
    ctx.lineTo(x + w + postW, y + postW);
    ctx.closePath();
    ctx.fill();

    const cols = 14;
    const rows = 7;
    const netColor = 'rgba(246, 250, 244, 0.52)';
    const netColorSoft = 'rgba(246, 250, 244, 0.25)';
    const sag = h * 0.035;

    function displaced(px, py) {
      if (!ripple) {
        return { x: px, y: py };
      }
      const dx = px - ripple.x;
      const dy = py - ripple.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      const wave =
        Math.sin(distance * 0.16 - ripple.t * 16) * Math.exp(-distance / (goal.w * 0.24)) * Math.exp(-ripple.t * 2.1);
      return {
        x: px + (distance > 0 ? dx / distance : 0) * wave * goal.w * 0.045 * ripple.strength,
        y: py + (distance > 0 ? dy / distance : 0) * wave * goal.w * 0.035 * ripple.strength
      };
    }

    ctx.lineWidth = Math.max(1, goal.w * 0.004);
    for (let c = 0; c <= cols; c += 1) {
      const px = x + (w / cols) * c;
      ctx.beginPath();
      for (let r = 0; r <= rows; r += 1) {
        const py = y + (h / rows) * r;
        const point = displaced(px, py + Math.sin((r / rows) * Math.PI) * sag);
        if (r === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      }
      ctx.strokeStyle = c % 2 === 0 ? netColor : netColorSoft;
      ctx.stroke();
    }
    for (let r = 0; r <= rows; r += 1) {
      const baseY = y + (h / rows) * r;
      ctx.beginPath();
      for (let c = 0; c <= cols; c += 1) {
        const px = x + (w / cols) * c;
        const py = baseY + Math.sin((r / rows) * Math.PI) * sag;
        const point = displaced(px, py);
        if (c === 0) {
          ctx.moveTo(point.x, point.y);
        } else {
          ctx.lineTo(point.x, point.y);
        }
      }
      ctx.strokeStyle = r === 0 ? netColor : netColorSoft;
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(200, 214, 200, 0.18)';
    ctx.lineWidth = Math.max(1, goal.w * 0.003);
    for (let c = 0; c <= 6; c += 1) {
      ctx.beginPath();
      ctx.moveTo(x + (w / 6) * c, y);
      ctx.lineTo(x - netDepth + (w + netDepth * 2) * (c / 6), y + h);
      ctx.stroke();
    }

    ctx.fillStyle = '#f7faf5';
    roundRect(ctx, x - postW, y - postW, postW, h + postW, postW * 0.35);
    ctx.fill();
    roundRect(ctx, x + w, y - postW, postW, h + postW, postW * 0.35);
    ctx.fill();
    roundRect(ctx, x - postW, y - postW, w + postW * 2, postW, postW * 0.35);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.fillRect(x - postW * 0.55, y + postW * 0.6, postW * 0.22, h - postW);
    ctx.fillRect(x + w + postW * 0.28, y + postW * 0.6, postW * 0.22, h - postW);
    ctx.fillRect(x - postW * 0.55, y - postW * 0.55, w + postW * 1.1, postW * 0.2);

    ctx.strokeStyle = 'rgba(5, 12, 8, 0.35)';
    ctx.lineWidth = Math.max(1, goal.w * 0.004);
    ctx.strokeRect(x, y, w, h);
    ctx.restore();
  }

  function drawBall(ctx, x, y, radius, rotation, options) {
    const opts = options || {};
    const r = Math.max(1, radius);
    ctx.save();
    if (opts.alpha !== undefined) {
      ctx.globalAlpha = opts.alpha;
    }
    if (opts.squash) {
      ctx.translate(x, y);
      ctx.scale(1 + opts.squash * 0.15, 1 - opts.squash * 0.15);
      ctx.translate(-x, -y);
    }
    const shade = ctx.createRadialGradient(x - r * 0.34, y - r * 0.4, r * 0.1, x, y, r * 1.08);
    shade.addColorStop(0, '#ffffff');
    shade.addColorStop(0.65, '#f2f4ef');
    shade.addColorStop(1, '#c9d0c7');
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r * 0.98, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(x, y);
    ctx.rotate(rotation || 0);
    ctx.fillStyle = '#1a2024';
    drawPentagon(ctx, 0, 0, r * 0.4, -Math.PI / 2);
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      drawPentagon(ctx, Math.cos(angle) * r * 0.92, Math.sin(angle) * r * 0.92, r * 0.34, angle);
    }
    ctx.strokeStyle = 'rgba(26, 32, 36, 0.35)';
    ctx.lineWidth = Math.max(0.6, r * 0.035);
    for (let i = 0; i < 5; i += 1) {
      const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(angle) * r * 0.4, Math.sin(angle) * r * 0.4);
      ctx.lineTo(Math.cos(angle) * r * 1.2, Math.sin(angle) * r * 1.2);
      ctx.stroke();
    }
    ctx.restore();

    const shine = ctx.createRadialGradient(x - r * 0.4, y - r * 0.46, 0, x - r * 0.4, y - r * 0.46, r * 0.55);
    shine.addColorStop(0, 'rgba(255, 255, 255, 0.7)');
    shine.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = shine;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 30, 24, 0.28)';
    ctx.lineWidth = Math.max(0.8, r * 0.03);
    ctx.beginPath();
    ctx.arc(x, y, r - 0.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawPentagon(ctx, x, y, r, rotation) {
    ctx.beginPath();
    for (let i = 0; i < 5; i += 1) {
      const angle = rotation + (i / 5) * Math.PI * 2;
      const px = x + Math.cos(angle) * r;
      const py = y + Math.sin(angle) * r;
      if (i === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawShadow(ctx, x, y, width, alpha) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, width);
    gradient.addColorStop(0, 'rgba(4, 12, 7, ' + (alpha || 0.35) + ')');
    gradient.addColorStop(1, 'rgba(4, 12, 7, 0)');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(x, y, width, width * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlayer(ctx, character, x, y, scale, pose, options) {
    const opts = options || {};
    const char = character;
    const p = pose || { kind: 'idle' };
    const t = p.t || 0;
    const kind = p.kind || 'idle';
    const view = opts.view || p.view || 'front';
    const dir = p.dir || 1;
    const goalie = opts.goalie !== undefined ? opts.goalie : false;
    const time = opts.time || 0;
    const expression = opts.expression || (kind === 'slump' ? 'sad' : kind === 'celebrate' ? 'happy' : 'calm');

    drawShadow(ctx, x, y + 2 * scale, 36 * scale, 0.32);

    ctx.save();
    ctx.translate(x, y);

    if (kind === 'dive') {
      const d = easeOut(clamp(t, 0, 1));
      ctx.translate(dir * 62 * d * scale, -34 * d * scale);
      ctx.translate(0, -46 * scale);
      ctx.rotate(dir * 1.18 * d);
      ctx.translate(0, 46 * scale);
    } else if (kind === 'jump') {
      const jump = easeOut(clamp(t, 0, 1));
      ctx.translate(0, -58 * jump * scale);
    } else if (kind === 'celebrate') {
      ctx.translate(0, -Math.abs(Math.sin(time * 6)) * 7 * scale);
    } else if (kind === 'slump') {
      ctx.translate(0, -Math.sin(clamp(t, 0, 1) * Math.PI) * 3 * scale);
    } else if (kind === 'ready') {
      ctx.translate(0, Math.sin(time * 5) * 1.2 * scale);
    } else {
      ctx.translate(0, Math.sin(time * 2.4 + (p.phase || 0)) * 1.4 * scale);
    }

    ctx.scale(scale, scale);

    let crouch = 0;
    let lean = 0;
    if (kind === 'ready') {
      crouch = 5;
    } else if (kind === 'run') {
      lean = view === 'back' ? -0.1 : 0.06;
    } else if (kind === 'kick') {
      lean = 0.12;
    } else if (kind === 'slump') {
      lean = 0.26;
      crouch = 2;
    }

    const hipY = -38 + crouch;
    const shoulderY = -84 + crouch;
    const headY = -110 + crouch;
    const headR = 17.5;
    const skin = char.skin || '#c98a5b';
    const skinShade = char.skinShade || '#a66f46';
    const kit = char.kit || '#c8102e';
    const kitAlt = char.kitAlt || '#f4f6f8';
    const shorts = char.shorts || kit;
    const socks = char.socks || kit;
    const boots = char.boots || '#f4f5f7';
    const accent = char.accent || '#f7d34a';
    const hair = char.hair || '#241811';

    ctx.save();
    if (lean) {
      ctx.translate(0, hipY);
      ctx.rotate(lean);
      ctx.translate(0, -hipY);
    }

    const legSwing = kind === 'run' ? Math.sin(time * 15 + (p.phase || 0)) : 0;
    const leftFoot = { x: -8, y: -1 };
    const rightFoot = { x: 8, y: -1 };
    if (kind === 'run') {
      leftFoot.x = -7 + legSwing * 12;
      leftFoot.y = -1 - Math.max(0, legSwing) * 9;
      rightFoot.x = 7 - legSwing * 12;
      rightFoot.y = -1 - Math.max(0, -legSwing) * 9;
    } else if (kind === 'kick') {
      const kick = Math.sin(clamp(t, 0, 1) * Math.PI);
      leftFoot.x = -10;
      leftFoot.y = -1;
      rightFoot.x = 10 + kick * 28;
      rightFoot.y = -1 - kick * 26;
    } else if (kind === 'ready') {
      leftFoot.x = -13;
      rightFoot.x = 13;
    } else if (kind === 'dive') {
      leftFoot.x = -6;
      rightFoot.x = 7;
    } else if (kind === 'jump') {
      leftFoot.x = -5;
      leftFoot.y = -7;
      rightFoot.x = 5;
      rightFoot.y = -7;
    } else if (kind === 'celebrate') {
      leftFoot.x = -10;
      rightFoot.x = 10;
    }

    drawLeg(ctx, -7, hipY, leftFoot.x, leftFoot.y, skin, skinShade, socks, boots, legSwing * 0.3);
    drawLeg(ctx, 7, hipY, rightFoot.x, rightFoot.y, skin, skinShade, socks, boots, -legSwing * 0.3);

    ctx.fillStyle = shorts;
    roundRect(ctx, -16, hipY - 4, 32, 15, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
    ctx.fillRect(-15, hipY + 8, 30, 2);
    ctx.fillStyle = accent;
    ctx.fillRect(-1.5, hipY - 3, 3, 10);

    const torsoTop = shoulderY - 4;
    const torsoH = hipY - torsoTop + 2;
    ctx.fillStyle = kit;
    ctx.beginPath();
    ctx.moveTo(-15, torsoTop);
    ctx.quadraticCurveTo(0, torsoTop - 5, 15, torsoTop);
    ctx.lineTo(13, hipY + 2);
    ctx.quadraticCurveTo(0, hipY + 5, -13, hipY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = kitAlt;
    ctx.fillRect(-15, torsoTop + 3, 3.5, torsoH - 2);
    ctx.fillRect(11.5, torsoTop + 3, 3.5, torsoH - 2);
    ctx.fillStyle = accent;
    ctx.fillRect(-15, torsoTop + 2, 30, 2);

    ctx.save();
    ctx.translate(0, torsoTop + torsoH * 0.55);
    ctx.fillStyle = view === 'back' ? kitAlt : accent;
    ctx.font = '800 ' + (view === 'back' ? 19 : 15) + 'px "Baloo 2", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.92;
    ctx.fillText(String(char.number || 10), 0, 0);
    ctx.restore();

    const armSwing = kind === 'run' ? Math.sin(time * 15 + (p.phase || 0) + Math.PI) : 0;
    let leftArm = { angle: -0.32 + armSwing * 0.45, length: 25 };
    let rightArm = { angle: 0.32 - armSwing * 0.45, length: 25 };
    if (kind === 'ready') {
      leftArm = { angle: -1.1, length: 28 };
      rightArm = { angle: 1.1, length: 28 };
    } else if (kind === 'dive') {
      leftArm = { angle: dir < 0 ? -2.5 : -0.7, length: 30 };
      rightArm = { angle: dir < 0 ? 2.5 : 0.7, length: 30 };
    } else if (kind === 'jump') {
      leftArm = { angle: -2.55, length: 30 };
      rightArm = { angle: 2.55, length: 30 };
    } else if (kind === 'celebrate') {
      leftArm = { angle: -2.4, length: 28 };
      rightArm = { angle: 2.4, length: 28 };
    } else if (kind === 'kick') {
      leftArm = { angle: -1.25, length: 26 };
      rightArm = { angle: 0.7, length: 25 };
    } else if (kind === 'slump') {
      leftArm = { angle: 0.35, length: 27 };
      rightArm = { angle: -0.35, length: 27 };
    }

    drawArm(
      ctx,
      -14,
      shoulderY + 3,
      leftArm.angle,
      leftArm.length,
      kit,
      skin,
      skinShade,
      goalie,
      char.gloves || '#f4f6f8',
      view
    );
    drawArm(
      ctx,
      14,
      shoulderY + 3,
      rightArm.angle,
      rightArm.length,
      kit,
      skin,
      skinShade,
      goalie,
      char.gloves || '#f4f6f8',
      view
    );

    ctx.fillStyle = skin;
    roundRect(ctx, -5, shoulderY - 1, 10, 9, 3);
    ctx.fill();

    ctx.save();
    ctx.translate(0, headY);
    if (kind === 'slump') {
      ctx.rotate(0.24);
    } else if (kind === 'celebrate') {
      ctx.rotate(Math.sin(time * 3) * 0.06);
    } else if (kind === 'dive') {
      ctx.rotate(dir * 0.08);
    }

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(-headR * 0.93, 1, headR * 0.3, 0, Math.PI * 2);
    ctx.arc(headR * 0.93, 1, headR * 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, 0, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = skinShade;
    ctx.beginPath();
    ctx.ellipse(0, headR * 0.55, headR * 0.62, headR * 0.36, 0, 0.1, Math.PI - 0.1);
    ctx.fill();

    if (view === 'front') {
      drawFace(ctx, headR, expression);
    }
    drawHair(ctx, char.hairStyle || 'short', hair, headR, view, kind);

    if (goalie && kind === 'ready') {
      ctx.strokeStyle = 'rgba(255,255,255,0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, headR + 4, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  function drawLeg(ctx, hipX, hipY, footX, footY, skin, skinShade, socks, boots, offset) {
    const kneeX = (hipX + footX) / 2 + offset * 4;
    const kneeY = (hipY + footY) / 2 - 2;
    ctx.lineCap = 'round';
    ctx.strokeStyle = skin;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.quadraticCurveTo(kneeX, kneeY, (kneeX + footX) / 2, (kneeY + footY) / 2);
    ctx.stroke();
    ctx.strokeStyle = socks;
    ctx.lineWidth = 7.4;
    ctx.beginPath();
    ctx.moveTo((kneeX + footX) / 2, (kneeY + footY) / 2 + 1);
    ctx.quadraticCurveTo((kneeX + footX) / 2, footY - 6, footX, footY - 4);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY + 2);
    ctx.quadraticCurveTo(kneeX, kneeY, (kneeX + footX) / 2, (kneeY + footY) / 2);
    ctx.stroke();
    ctx.fillStyle = boots;
    ctx.save();
    ctx.translate(footX, footY - 2);
    ctx.rotate(footX > hipX ? 0.08 : -0.08);
    roundRect(ctx, -6.5, -3.5, 16, 6.5, 3.2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(-6, 0.5, 14, 2);
    ctx.restore();
  }

  function drawArm(ctx, shoulderX, shoulderY, angle, length, kit, skin, skinShade, goalie, gloveColor, view) {
    const endX = shoulderX + Math.sin(angle) * length;
    const endY = shoulderY + Math.cos(angle) * length * 0.82;
    const elbowX = shoulderX + Math.sin(angle) * length * 0.55;
    const elbowY = shoulderY + Math.cos(angle) * length * 0.45;
    ctx.lineCap = 'round';
    ctx.strokeStyle = kit;
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.quadraticCurveTo(elbowX, elbowY, elbowX, elbowY);
    ctx.stroke();
    ctx.strokeStyle = skin;
    ctx.lineWidth = 5.6;
    ctx.beginPath();
    ctx.moveTo(elbowX, elbowY);
    ctx.quadraticCurveTo((elbowX + endX) / 2, (elbowY + endY) / 2, endX, endY);
    ctx.stroke();
    if (goalie) {
      ctx.fillStyle = gloveColor;
      ctx.beginPath();
      ctx.arc(endX, endY, 5.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.beginPath();
      ctx.arc(endX + 1.4, endY - 0.8, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.arc(endX, endY, 5.6, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(endX, endY, 3.7, 0, Math.PI * 2);
      ctx.fill();
    }
    if (view === 'back') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.lineTo(elbowX, elbowY);
      ctx.stroke();
    }
  }

  function drawFace(ctx, r, expression) {
    const eyeY = -r * 0.08;
    const eyeX = r * 0.38;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(-eyeX, eyeY, r * 0.19, r * 0.22, 0, 0, Math.PI * 2);
    ctx.ellipse(eyeX, eyeY, r * 0.19, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#20242b';
    ctx.beginPath();
    ctx.arc(-eyeX, eyeY + 0.4, r * 0.1, 0, Math.PI * 2);
    ctx.arc(eyeX, eyeY + 0.4, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(-eyeX - r * 0.03, eyeY - r * 0.03, r * 0.035, 0, Math.PI * 2);
    ctx.arc(eyeX - r * 0.03, eyeY - r * 0.03, r * 0.035, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2b1c16';
    ctx.lineWidth = Math.max(1.2, r * 0.07);
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (expression === 'sad') {
      ctx.moveTo(-eyeX - r * 0.2, eyeY - r * 0.3);
      ctx.lineTo(-eyeX + r * 0.16, eyeY - r * 0.24);
      ctx.moveTo(eyeX - r * 0.16, eyeY - r * 0.24);
      ctx.lineTo(eyeX + r * 0.2, eyeY - r * 0.3);
    } else if (expression === 'surprised') {
      ctx.moveTo(-eyeX - r * 0.18, eyeY - r * 0.32);
      ctx.lineTo(-eyeX + r * 0.16, eyeY - r * 0.36);
      ctx.moveTo(eyeX - r * 0.16, eyeY - r * 0.36);
      ctx.lineTo(eyeX + r * 0.18, eyeY - r * 0.32);
    } else {
      ctx.moveTo(-eyeX - r * 0.18, eyeY - r * 0.3);
      ctx.quadraticCurveTo(-eyeX, eyeY - r * 0.4, -eyeX + r * 0.16, eyeY - r * 0.28);
      ctx.moveTo(eyeX - r * 0.16, eyeY - r * 0.28);
      ctx.quadraticCurveTo(eyeX, eyeY - r * 0.4, eyeX + r * 0.18, eyeY - r * 0.3);
    }
    ctx.stroke();

    ctx.strokeStyle = '#6c3429';
    ctx.lineWidth = Math.max(1.2, r * 0.08);
    ctx.beginPath();
    const mouthY = r * 0.46;
    if (expression === 'happy') {
      ctx.arc(0, mouthY - r * 0.1, r * 0.24, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (expression === 'sad') {
      ctx.arc(0, mouthY + r * 0.16, r * 0.22, 1.18 * Math.PI, 1.82 * Math.PI);
    } else {
      ctx.moveTo(-r * 0.15, mouthY);
      ctx.quadraticCurveTo(0, mouthY + r * 0.08, r * 0.15, mouthY);
    }
    ctx.stroke();

    if (expression === 'happy') {
      ctx.fillStyle = 'rgba(242, 120, 80, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.62, r * 0.22, r * 0.18, r * 0.1, 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.62, r * 0.22, r * 0.18, r * 0.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHair(ctx, style, color, r, view, kind) {
    ctx.fillStyle = color;
    const cap = function (scale, yOffset) {
      ctx.beginPath();
      ctx.arc(0, (yOffset || 0) - r * 0.15, r * (scale || 1.03), Math.PI * 0.94, Math.PI * 2.06);
      ctx.quadraticCurveTo(r * 0.7, -r * 0.2, 0, -r * 0.28);
      ctx.quadraticCurveTo(-r * 0.7, -r * 0.2, -r * 1.03, -r * 0.15);
      ctx.closePath();
      ctx.fill();
    };

    if (style === 'buzz' || style === 'fade') {
      cap(1.02, 0);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.beginPath();
      ctx.arc(0, -r * 0.2, r * 0.96, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
      ctx.fillStyle = color;
      for (let i = 0; i < 7; i += 1) {
        ctx.beginPath();
        ctx.arc(-r * 0.7 + i * r * 0.23, -r * 0.82 - Math.sin(i) * r * 0.05, r * 0.14, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'curltop') {
      cap(1.04, 0);
      for (let i = 0; i < 9; i += 1) {
        const angle = Math.PI * 1.04 + (i / 8) * Math.PI * 0.92;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * r * 0.82, Math.sin(angle) * r * 0.82 - r * 0.08, r * 0.25, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'curl') {
      cap(1.05, 0);
      for (let i = 0; i < 8; i += 1) {
        const angle = Math.PI * 1.02 + (i / 7) * Math.PI * 0.96;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * r * 0.8, Math.sin(angle) * r * 0.8 - r * 0.1, r * 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === 'bun') {
      cap(1.03, 0);
      ctx.beginPath();
      ctx.arc(0, -r * 1.08, r * 0.33, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 1.14, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = color;
    } else if (style === 'slick') {
      cap(1.04, 0);
      ctx.beginPath();
      ctx.moveTo(-r * 1.05, -r * 0.2);
      ctx.quadraticCurveTo(-r * 0.2, -r * 1.4, r * 1.02, -r * 0.42);
      ctx.quadraticCurveTo(r * 0.3, -r * 0.95, -r * 1.05, -r * 0.2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, -r * 0.84);
      ctx.quadraticCurveTo(0, -r * 1.2, r * 0.7, -r * 0.7);
      ctx.stroke();
    } else if (style === 'side') {
      cap(1.04, 0);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
      ctx.lineWidth = r * 0.055;
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, -r * 0.68);
      ctx.quadraticCurveTo(-r * 0.35, -r * 1.12, r * 0.28, -r * 0.92);
      ctx.stroke();
    } else {
      cap(1.03, 0);
      ctx.beginPath();
      ctx.ellipse(r * 0.38, -r * 0.82, r * 0.34, r * 0.22, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    if (view === 'back') {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.01, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.3, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      if (kind === 'celebrate') {
        ctx.strokeStyle = color;
        ctx.lineWidth = r * 0.16;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.9);
        ctx.quadraticCurveTo(r * 0.2, -r * 1.3, r * 0.55, -r * 1.24);
        ctx.stroke();
      }
    }
  }

  function drawConfetti(ctx, particles) {
    if (!particles || !particles.length) {
      return;
    }
    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      if (p.life <= 0) {
        continue;
      }
      ctx.save();
      ctx.globalAlpha = clamp(p.life / 0.8, 0, 1) * (p.alpha === undefined ? 1 : p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation || 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }
  }

  function drawAvatar(canvas, character, size) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.max(1, Math.round(size * dpr));
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.clip();
    const bg = ctx.createLinearGradient(0, 0, 0, size);
    bg.addColorStop(0, character.kit || '#c8102e');
    bg.addColorStop(1, character.kitAlt || '#101820');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(size * 0.24, size * 0.18, size * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    drawPlayer(
      ctx,
      character,
      size / 2,
      size * 0.98,
      size / 128,
      { kind: 'idle', phase: 0 },
      { time: 0, view: 'front', goalie: character.role === 'goalie' }
    );
    ctx.restore();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2);
    ctx.stroke();
  }

  window.PenaltyArt = {
    drawStadium: drawStadium,
    drawPitchLines: drawPitchLines,
    drawGoal: drawGoal,
    drawBall: drawBall,
    drawShadow: drawShadow,
    drawPlayer: drawPlayer,
    drawConfetti: drawConfetti,
    drawAvatar: drawAvatar
  };
})();
