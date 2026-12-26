const template = document.getElementById('card-template');
const fmt = (n) => (n < 0 ? '−' + Math.abs(n) : String(n));

/* ---------- Weather data ---------- */
const DAY = {
  sunny: {
    city: 'Mumbai', temp: 31, cond: 'Sunny', hl: 'H:33°  L:26°',
    hum: '42%', wind: '9 km/h', feels: '34°',
    hours: [['Now', 'sun', 31], ['1 PM', 'sun', 32], ['2 PM', 'cloud-sun', 33], ['3 PM', 'sun', 32], ['4 PM', 'cloud-sun', 30]]
  },
  rainy: {
    city: 'London', temp: 14, cond: 'Light Rain', hl: 'H:16°  L:11°',
    hum: '88%', wind: '18 km/h', feels: '12°',
    hours: [['Now', 'rain', 14], ['1 PM', 'rain', 14], ['2 PM', 'cloud', 15], ['3 PM', 'rain', 13], ['4 PM', 'rain', 12]]
  },
  snowy: {
    city: 'Zurich', temp: -3, cond: 'Snowfall', hl: 'H:0°  L:−6°',
    hum: '74%', wind: '12 km/h', feels: '−8°',
    hours: [['Now', 'snow', -3], ['1 PM', 'snow', -2], ['2 PM', 'cloud', -1], ['3 PM', 'snow', -3], ['4 PM', 'snow', -4]]
  },
  stormy: {
    city: 'Miami', temp: 24, cond: 'Thunderstorm', hl: 'H:27°  L:22°',
    hum: '94%', wind: '42 km/h', feels: '26°',
    hours: [['Now', 'storm', 24], ['1 PM', 'storm', 24], ['2 PM', 'rain', 25], ['3 PM', 'storm', 23], ['4 PM', 'rain', 23]]
  }
};

const NIGHT = {
  sunny: {
    city: 'Mumbai', temp: 24, cond: 'Clear Night', hl: 'H:33°  L:24°',
    hum: '68%', wind: '6 km/h', feels: '25°',
    hours: [['Now', 'moon', 24], ['10 PM', 'moon', 24], ['11 PM', 'cloud-moon', 23], ['12 AM', 'moon', 23], ['1 AM', 'moon', 22]]
  },
  rainy: {
    city: 'London', temp: 10, cond: 'Light Rain', hl: 'H:16°  L:9°',
    hum: '91%', wind: '16 km/h', feels: '8°',
    hours: [['Now', 'rain', 10], ['10 PM', 'rain', 10], ['11 PM', 'cloud', 9], ['12 AM', 'rain', 9], ['1 AM', 'rain', 9]]
  },
  snowy: {
    city: 'Zurich', temp: -7, cond: 'Snowfall', hl: 'H:0°  L:−8°',
    hum: '80%', wind: '10 km/h', feels: '−12°',
    hours: [['Now', 'snow', -7], ['10 PM', 'snow', -7], ['11 PM', 'cloud', -8], ['12 AM', 'snow', -8], ['1 AM', 'snow', -8]]
  },
  stormy: {
    city: 'Miami', temp: 22, cond: 'Thunderstorm', hl: 'H:27°  L:21°',
    hum: '96%', wind: '46 km/h', feels: '23°',
    hours: [['Now', 'storm', 22], ['10 PM', 'storm', 22], ['11 PM', 'rain', 21], ['12 AM', 'storm', 21], ['1 AM', 'rain', 21]]
  }
};

/* Rain / snow settings for each weather */
const FX = {
  sunny:  { type: null,   count: 0,   wind: 0,    speed: 1 },
  rainy:  { type: 'rain', count: 160, wind: -80,  speed: 1 },
  snowy:  { type: 'snow', count: 130, wind: 20,   speed: 1 },
  stormy: { type: 'rain', count: 300, wind: -300, speed: 1.35, lightning: true }
};

/* Replay the slide-in animation on a text element */
function swapText(node, text, delay = 0) {
  node.textContent = text;
  node.style.animationDelay = delay + 'ms';
  node.classList.remove('rise');
  void node.offsetWidth;
  node.classList.add('rise');
}

/* ---------- One weather card ---------- */
function createWidget(widget) {
  const isDark = widget.dataset.theme === 'dark';
  const DATA = isDark ? NIGHT : DAY;

  widget.appendChild(template.content.cloneNode(true));
  const card = widget.querySelector('.card');
  const el = {};
  widget.querySelectorAll('[data-el]').forEach((n) => (el[n.dataset.el] = n));
  const { panel, seg, flash, fx: canvas } = el;
  const ctx = canvas.getContext('2d');
  const buttons = widget.querySelectorAll('.seg button');
  let current = 'sunny';

  // Night version: moon instead of sun, plus a sky full of stars
  if (isDark) {
    buttons[0].innerHTML = '<svg class="ico"><use href="#i-moon"/></svg>Clear';
    for (let i = 0; i < 70; i++) {
      const star = document.createElement('i');
      const size = Math.random() < 0.15 ? 2.2 : 1 + Math.random();
      star.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${size}px;height:${size}px;` +
        `--o:${0.4 + Math.random() * 0.6};animation-delay:${-Math.random() * 3}s;animation-duration:${2 + Math.random() * 3}s`;
      el.stars.appendChild(star);
    }
  }

  el.date.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'short', day: 'numeric', month: 'short'
  });

  function animateTemp(to) {
    const from = Number(el.temp.dataset.value ?? to);
    const start = performance.now();
    el.temp.dataset.value = to;

    function step(now) {
      const p = Math.min((now - start) / 900, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.temp.textContent = fmt(Math.round(from + (to - from) * eased));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function renderHours(hours) {
    el.hours.innerHTML = hours.map(([time, icon, t], i) => `
      <div class="hour ${i === 0 ? 'now' : ''}" style="animation-delay:${120 + i * 60}ms">
        <span>${time}</span>
        <svg class="ico ico-${icon}"><use href="#i-${icon}"/></svg>
        <span class="t">${fmt(t)}°</span>
      </div>`).join('');
  }

  function setWeather(type) {
    const d = DATA[type];
    current = type;
    widget.dataset.weather = type;

    buttons.forEach((btn, i) => {
      const on = btn.dataset.weather === type;
      btn.classList.toggle('active', on);
      if (on) seg.style.setProperty('--i', i);
    });

    animateTemp(d.temp);
    swapText(el.city, d.city);
    swapText(el.cond, d.cond, 60);
    swapText(el.hl, d.hl, 120);
    swapText(el.hum, d.hum, 80);
    swapText(el.wind, d.wind, 140);
    swapText(el.feels, d.feels, 200);
    renderHours(d.hours);
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.weather !== current) setWeather(btn.dataset.weather);
    });
  });

  /* ---------- Canvas effects ---------- */
  let W = 0, H = 0, panelTop = 0, panelL = 0, panelR = 0;
  let particles = [];
  let splashes = [];
  let ripples = [];
  let bolts = [];
  let wind = 0;
  let nextBolt = 1;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = card.clientWidth;
    H = card.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    panelTop = panel.offsetTop;
    panelL = panel.offsetLeft;
    panelR = panelL + panel.offsetWidth;
  }

  function makeParticle(type, scatter) {
    const z = 0.35 + Math.random() * 0.65; // depth: bigger = closer
    const p = {
      type, z,
      x: Math.random() * (W + 160) - 80,
      y: scatter ? Math.random() * H : -20 - Math.random() * 80,
      alpha: 0,
      dying: false
    };
    if (type === 'rain') {
      p.len = 10 + 20 * z;
      p.vy = 650 + 700 * z;
      p.width = 0.6 + 0.9 * z;
    } else {
      p.r = 0.8 + 2.6 * z;
      p.vy = 18 + 44 * z;
      p.phase = Math.random() * Math.PI * 2;
      p.sway = 8 + 18 * z;
    }
    return p;
  }

  // Softer over the glass panel so the text stays readable
  const overGlass = (p) => (p.y > panelTop && p.x > panelL && p.x < panelR ? 0.55 : 1);

  function respawn(p) {
    p.x = Math.random() * (W + 160) - 80;
    p.y = -20 - Math.random() * 60;
  }

  function splash(x, y, z) {
    const n = 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      splashes.push({
        x, y,
        vx: (Math.random() - 0.5) * 160,
        vy: -(90 + Math.random() * 140) * z,
        r: 0.9 + Math.random() * 0.9,
        life: 1
      });
    }
    ripples.push({ x, y, life: 1 });
  }

  function makeBolt() {
    let x = W * (0.25 + Math.random() * 0.5);
    let y = 270;
    const end = panelTop - 6;
    const pts = [[x, y]];
    const branches = [];

    while (y < end) {
      y = Math.min(y + 10 + Math.random() * 18, end);
      x += (Math.random() - 0.5) * 34;
      pts.push([x, y]);

      if (Math.random() < 0.2) {
        const dir = Math.random() < 0.5 ? -1 : 1;
        const b = [[x, y]];
        let bx = x, by = y;
        for (let i = 0; i < 3 + Math.random() * 4; i++) {
          bx += dir * (6 + Math.random() * 16);
          by += 8 + Math.random() * 14;
          b.push([bx, by]);
        }
        branches.push(b);
      }
    }
    return { pts, branches, life: 1 };
  }

  function strokePath(pts, width, alpha) {
    ctx.lineWidth = width;
    ctx.strokeStyle = `rgba(235, 240, 255, ${alpha})`;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }

  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    const fx = FX[current];
    wind += (fx.wind - wind) * Math.min(dt * 2, 1);
    ctx.clearRect(0, 0, W, H);

    // Count live particles of the current type and top up
    let alive = 0;
    for (const p of particles) if (!p.dying && p.type === fx.type) alive++;
    if (fx.type && alive < fx.count) {
      const n = Math.min(fx.count - alive, Math.ceil(fx.count * dt * 1.8));
      for (let i = 0; i < n; i++) particles.push(makeParticle(fx.type, true));
      alive += n;
    }

    // Update + draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      if (p.type !== fx.type) p.dying = true;

      p.alpha = p.dying ? p.alpha - dt * 2.5 : Math.min(1, p.alpha + dt * 2);
      if (p.dying && p.alpha <= 0) { particles.splice(i, 1); continue; }

      let out = false;

      if (p.type === 'rain') {
        const vy = p.vy * fx.speed;
        const prevY = p.y;
        p.y += vy * dt;
        p.x += wind * p.z * dt;

        // Close drops splash on top of the glass panel
        if (p.z > 0.75 && prevY < panelTop && p.y >= panelTop && p.x > panelL + 12 && p.x < panelR - 12) {
          splash(p.x, panelTop, p.z);
          out = true;
        } else if (p.y - p.len > H) {
          out = true;
        }

        if (!out) {
          const dx = (wind * p.z) / vy * p.len;
          ctx.lineWidth = p.width;
          ctx.strokeStyle = `rgba(215, 228, 255, ${(0.15 + 0.5 * p.z) * p.alpha * overGlass(p)})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - dx, p.y - p.len);
          ctx.stroke();
        }
      } else {
        p.phase += dt * 1.3;
        p.y += p.vy * dt;
        p.x += (wind * p.z + Math.cos(p.phase) * p.sway) * dt;
        if (p.y - p.r > H) out = true;

        if (!out) {
          ctx.fillStyle = `rgba(255, 255, 255, ${(0.3 + 0.65 * p.z) * p.alpha * overGlass(p)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (p.x < -80) p.x += W + 160;
      else if (p.x > W + 80) p.x -= W + 160;

      if (out) {
        if (p.dying || alive > fx.count) { particles.splice(i, 1); alive--; }
        else respawn(p);
      }
    }

    // Ripples where drops hit the glass edge
    ctx.lineWidth = 1;
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.life -= dt * 3;
      if (r.life <= 0) { ripples.splice(i, 1); continue; }
      const size = (1 - r.life) * 9 + 2;
      ctx.strokeStyle = `rgba(235, 242, 255, ${r.life * 0.7})`;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, size, size * 0.3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Splash droplets
    ctx.fillStyle = 'rgb(235, 242, 255)';
    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.vy += 900 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt * 2.2;
      if (s.life <= 0 || s.y > panelTop + 1) { splashes.splice(i, 1); continue; }
      ctx.globalAlpha = s.life * 0.95;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Lightning
    if (fx.lightning) {
      nextBolt -= dt;
      if (nextBolt <= 0) {
        bolts.push(makeBolt());
        nextBolt = 2.2 + Math.random() * 3;
      }
    }

    let lit = 0;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(170, 195, 255, 0.95)';
    ctx.shadowBlur = 22;
    for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i];
      const a = b.life * (0.55 + Math.random() * 0.45); // flicker
      strokePath(b.pts, 2.6, a);
      b.branches.forEach((br) => strokePath(br, 1.2, a * 0.7));
      lit = Math.max(lit, a);
      b.life -= dt * 2.8;
      if (b.life <= 0) bolts.splice(i, 1);
    }
    ctx.restore();

    flash.style.opacity = lit * 0.45;
    card.style.setProperty('--lit', lit.toFixed(3));

    requestAnimationFrame(frame);
  }

  setWeather('sunny');
  resize();
  // Re-measure when the panel size changes
  new ResizeObserver(resize).observe(panel);
  window.addEventListener('resize', resize);
  requestAnimationFrame(frame);
}

document.querySelectorAll('.widget').forEach(createWidget);
