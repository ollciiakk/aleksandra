(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  // seeded random so the forest looks the same every visit
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  /* ================= SNOW ================= */
  const cv = $('#snow'), cx = cv.getContext('2d');
  let flakes = [];
  const sizeSnow = () => {
    cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
    cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    flakes = Array.from({ length: Math.min(90, Math.round(innerWidth / 16)) }, () => ({
      x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      r: Math.random() * 2.2 + .6, s: Math.random() * .6 + .25, d: Math.random() * Math.PI * 2
    }));
  };
  const snow = () => {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    cx.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of flakes) {
      f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .35;
      if (f.y > innerHeight + 4) { f.y = -4; f.x = Math.random() * innerWidth; }
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 7); cx.fill();
    }
    requestAnimationFrame(snow);
  };
  if (!reduce) { sizeSnow(); addEventListener('resize', sizeSnow); snow(); }

  /* ================= SKIPASS ================= */
  const pass = $('#pass'), stage = $('.pass-stage');
  let flipped = false, tx = 0, ty = 0;
  const applyPass = () => {
    pass.style.transform = `rotateY(${(flipped ? 180 : 0) + tx}deg) rotateX(${ty}deg)`;
  };
  pass.addEventListener('click', () => { flipped = !flipped; applyPass(); });
  if (!reduce) {
    stage.addEventListener('mousemove', e => {
      const r = pass.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tx = (px - .5) * 18; ty = -(py - .5) * 12;
      pass.style.transition = 'transform .15s ease-out';
      pass.style.setProperty('--hx', `${px * 100}%`); pass.style.setProperty('--hy', `${py * 100}%`);
      $('.pass-holo').style.backgroundPosition = `${px * 100}% ${py * 100}%`;
      applyPass();
    });
    stage.addEventListener('mouseleave', () => {
      tx = ty = 0; pass.style.transition = 'transform .8s cubic-bezier(.2,.8,.2,1)'; applyPass();
    });
  }
  // barcode
  const bc = $('#barcode');
  let bs = 3;
  for (let i = 0; i < 46; i++) {
    bs = (bs * 9301 + 49297) % 233280;
    const w = 1 + (bs % 3), g = 1 + ((bs >> 3) % 3);
    const b = document.createElement('i'); b.style.width = w + 'px'; b.style.marginRight = g + 'px';
    bc.appendChild(b);
  }

  /* ================= DATA ================= */
  const COLORS = { red: '#e0362c', blue: '#1d6fd6', black: '#111418', green: '#1f9d55' };
  const DIFF = { red: 'Red · advanced', blue: 'Blue · intermediate', black: 'Black · expert', green: 'Green · easy-going' };

  const RUNS = {
    elewax: {
      n: 1, color: 'black', lift: 'web', name: 'ELEWAX', type: 'Real Estate Sales & Customer Service · 2022–2025',
      img: 'img/elewax-hero.jpg', url: 'elewax.pl',
      text: 'My first long run. For three years I sold apartments for a developer, from start to finish: first phone call, viewings, negotiating, signing, and now and then a complaint to sort out. Honestly, the complaints taught me the most. I also made the presentations and listings that brought buyers in.',
      tags: ['Customer service', 'Negotiation', 'Sales presentations', 'Listings']
    },
    madico: {
      n: 2, color: 'blue', lift: 'web', name: 'Madico&Villarroel', type: 'Sales & Marketing · Spain · 2025–2026',
      custom: () => `<div class="mini-hdr">Half a year in Spain<b>Customers & catalogs</b></div>`,
      text: 'Half a year in Spain. I kept product catalogs correct on several online sales platforms (prices, descriptions, listings), answered customer questions, around 100 a month, and helped plan social media and ad campaigns.',
      tags: ['Product catalogs', 'Customer questions', 'Social & ads', 'Working in English']
    },
    solid: {
      n: 3, color: 'red', lift: 'plugins', name: 'Solid MJK', type: 'Business Administration & Project Support · since Aug 2026',
      custom: () => `<div class="mini-hdr">Real construction site<b>Spend vs. budget</b></div>`,
      text: 'Where I am now. I handle supplier invoices and material orders, keep an eye on spend and delivery dates so the build stays on budget, and write up meetings with investors and contractors so everyone knows who\'s doing what by Friday. I also look after the project\'s website and Facebook page.',
      extra: `
        <div class="sheet" aria-label="Example tracker">
          <div class="sh"><span>Item</span><span>Budget</span><span>Actual</span><span>Delivery</span></div>
          <div><span>Windows</span><span>48 000</span><span>46 900</span><span class="ok">on time</span></div>
          <div><span>Roofing</span><span>31 500</span><span>32 200</span><span class="late">+3 days</span></div>
          <div><span>Insulation</span><span>12 800</span><span>12 800</span><span class="ok">on time</span></div>
        </div>
        <p style="font-size:12.5px;color:#4a5d78;margin:0">The kind of tracker I keep. Numbers made up, habit real.</p>`,
      tags: ['Budget tracking', 'Invoices & orders', 'Meeting notes', 'Asana']
    },
    plugin: {
      n: 4, color: 'black', lift: 'sheets', name: 'Price plugin', type: 'WordPress plugin · Kameralne Żwirki',
      custom: () => `<div class="mini-hdr">Every morning, by itself<b>Prices on autopilot</b></div>`,
      text: 'Polish law says developers have to publish their apartment prices on a government portal, every day. Doing it by hand sounded like a nightmare, so I wrote a WordPress plugin that does it every morning on its own. I also look after the rest of the site.',
      extra: `
        <table class="mini-table" aria-label="Sample price list">
          <thead><tr><th>Unit</th><th>Area</th><th>Price / m²</th><th>Price</th></tr></thead>
          <tbody>
            <tr><td>M12</td><td>38.40 m²</td><td>7 450 zł</td><td>286 080 zł</td></tr>
            <tr><td>M22</td><td>48.95 m²</td><td>7 300 zł</td><td>357 335 zł</td></tr>
            <tr><td>M34</td><td>57.14 m²</td><td>7 150 zł</td><td>408 551 zł</td></tr>
          </tbody>
        </table>
        <p style="font-size:12.5px;color:#4a5d78;margin:0">Sample data.</p>`,
      tags: ['WordPress / PHP', 'Automation', 'Public data portal']
    },
    zacisze: {
      n: 5, color: 'red', lift: 'sheets', name: 'Zacisze Witosa website', type: 'Development website · live',
      img: 'img/zw-bryla.jpg', url: 'zaciszewitosa.pl',
      text: 'When I was selling apartments, the question I heard most was "which one is still free, and how much is it?" So on this site you can spin a 3D model of the building, take off the floors and click an apartment to see its price and floor plan.',
      tags: ['3D building', 'Apartment picker', 'WordPress'],
      link: ['zaciszewitosa.pl', 'https://zaciszewitosa.pl']
    }
  };

  const LIFTS = {
    social: { name: 'Content T-bar', skill: 'Content & comms', alt: '2 150 m', from: [345, 828], to: [268, 408], tag: [262, 352],
      items: ['Presentations people actually read', 'Writing for customers, managers and investors', 'Social media posts and short videos', 'PowerPoint, Canva, CapCut'] },
    web: { name: 'Sales Express', skill: 'People & sales', alt: '2 840 m', from: [612, 828], to: [570, 196], tag: [560, 132],
      items: ['Three years selling apartments, start to finish', 'Customer questions, in Polish and English', 'Sorting out complaints so people come back', 'Keeping product catalogs correct'] },
    plugins: { name: 'Project Chair', skill: 'Projects & budgets', alt: '2 610 m', from: [935, 828], to: [982, 262], tag: [975, 208],
      items: ['MSc in Project Management, Lean Six Sigma', 'Invoices, orders and spend on a real construction project', 'Meeting notes and action items', 'Several deadlines at once, in Asana'] },
    sheets: { name: 'Data Gondola', skill: 'Data & digital tools', alt: '2 390 m', from: [1225, 830], to: [1280, 352], tag: [1275, 298],
      items: ['Excel and Google Sheets, Tableau for dashboards', 'Market and competitor research', 'Automating boring stuff (like a WordPress plugin)', 'Websites built around what customers ask'] },
    base: { name: 'Base station', skill: 'Education & languages', alt: '1 200 m',
      items: ['MSc Project Management, Cracow University of Economics (2023–2025)', 'BSc Business Innovation, Cracow University of Economics (2020–2023)', 'Semesters abroad in Istanbul and Budapest', 'Polish, English (C2), German (working on it)'] }
  };

  /* ================= MAP ================= */
  const svg = $('#mapSvg');
  const forest = $('#forest'), village = $('#village'), liftsG = $('#lifts'), signs = $('#signs');

  // forest
  for (let i = 0; i < 260; i++) {
    const x = rnd() * 1600, y = 640 + rnd() * 220;
    const s = .7 + rnd() * .7 + (y - 640) / 400;
    const g = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})` }, forest);
    el('path', { d: 'M0 -26 L9 0 L-9 0Z', fill: rnd() > .5 ? '#2f5d4a' : '#264d3e' }, g);
    el('path', { d: 'M0 -26 L4 -14 L-4 -14Z', fill: '#f4f8fb' }, g);
    el('rect', { x: -1.2, y: 0, width: 2.4, height: 4, fill: '#4b3a2c' }, g);
  }
  // a few trees on the higher slopes
  for (let i = 0; i < 50; i++) {
    const x = rnd() * 1600, y = 540 + rnd() * 110;
    const g = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(.5 + rnd() * .3).toFixed(2)})`, opacity: .85 }, forest);
    el('path', { d: 'M0 -26 L9 0 L-9 0Z', fill: '#3a6a57' }, g);
  }

  // village / base
  el('rect', { x: 0, y: 840, width: 1600, height: 60, fill: '#eef4fa' }, village);
  const houses = [[180, 860], [230, 868], [420, 858], [470, 866], [560, 860], [612, 868], [1080, 858], [1130, 866], [1420, 860], [1470, 868]];
  houses.forEach(([x, y], i) => {
    const w = 34 + (i % 3) * 6;
    el('rect', { x, y: y - 18, width: w, height: 22, fill: i % 2 ? '#b0533f' : '#8a6a4f' }, village);
    el('path', { d: `M${x - 4} ${y - 18} L${x + w / 2} ${y - 36} L${x + w + 4} ${y - 18}Z`, fill: '#fff' }, village);
    el('rect', { x: x + 6, y: y - 12, width: 6, height: 6, fill: '#ffd88a' }, village);
  });
  const baseG = el('g', { class: 'lift', 'data-id': 'base', tabindex: 0, role: 'button', 'aria-label': 'Base station: education and languages' }, village);
  const baseRect = el('rect', { x: 690, y: 845, width: 230, height: 36, rx: 7, fill: '#13233d', stroke: '#fff', 'stroke-width': 2 }, baseG);
  const bt = el('text', { x: 805, y: 868, 'text-anchor': 'middle', class: 'village-label', fill: '#fff' }, baseG);
  bt.textContent = 'BASE STATION · KRAKÓW';
  bt.setAttribute('style', 'fill:#fff');
  const fitBase = () => { const w = bt.getComputedTextLength() + 40; baseRect.setAttribute('x', 805 - w / 2); baseRect.setAttribute('width', w); };
  requestAnimationFrame(fitBase); if (document.fonts) document.fonts.ready.then(fitBase);

  // lifts
  const chairs = [];
  Object.entries(LIFTS).forEach(([id, L]) => {
    if (!L.from) return;
    const g = el('g', { class: 'lift', 'data-id': id, tabindex: 0, role: 'button', 'aria-label': `Lift: ${L.name}, skill: ${L.skill}` }, liftsG);
    const [x1, y1] = L.from, [x2, y2] = L.to;
    el('line', { x1, y1, x2, y2, stroke: 'transparent', 'stroke-width': 26 }, g);
    el('line', { x1: x1 - 3, y1, x2: x2 - 3, y2, class: 'lift-line' }, g);
    el('line', { x1: x1 + 3, y1, x2: x2 + 3, y2, class: 'lift-line' }, g);
    const len = Math.hypot(x2 - x1, y2 - y1), n = Math.floor(len / 90);
    for (let i = 1; i < n; i++) {
      const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t;
      el('line', { x1: x, y1: y, x2: x, y2: y + 16, class: 'lift-tower' }, g);
      el('line', { x1: x - 6, y1: y, x2: x + 6, y2: y, class: 'lift-tower' }, g);
    }
    el('rect', { x: x1 - 16, y: y1 - 10, width: 32, height: 16, rx: 3, fill: '#13233d' }, g);
    el('rect', { x: x2 - 13, y: y2 - 6, width: 26, height: 13, rx: 3, fill: '#13233d' }, g);
    for (let k = 0; k < Math.max(3, n); k++) {
      const up = el('rect', { width: 7, height: 6, rx: 1.5, class: 'chair' }, g);
      const dn = el('rect', { width: 7, height: 6, rx: 1.5, class: 'chair' }, g);
      chairs.push({ up, dn, x1, y1, x2, y2, o: k / Math.max(3, n) });
    }
    // peak tag
    const [tx, ty] = L.tag;
    const tag = el('g', { class: 'peak-tag', transform: `translate(${tx} ${ty})` }, g);
    const r = el('rect', { x: -10, y: -36, height: 52, rx: 10 }, tag);
    const t1 = el('text', { x: 0, y: 0 }, tag); t1.textContent = L.skill;
    const fitTag = () => {
      const W = t1.getComputedTextLength() + 36;
      t1.setAttribute('x', -W / 2 + 18);
      r.setAttribute('x', -W / 2); r.setAttribute('width', W);
    };
    el('path', { d: 'M-8 16 L0 26 L8 16Z', fill: '#13233d', class: 'tag-tail' }, tag);
    requestAnimationFrame(fitTag); if (document.fonts) document.fonts.ready.then(fitTag);
  });
  if (!reduce) {
    const tick = t => {
      for (const c of chairs) {
        const p = ((t / 22000) + c.o) % 1;
        const ux = c.x1 - 3 + (c.x2 - c.x1) * p, uy = c.y1 + (c.y2 - c.y1) * p;
        const dx = c.x2 + 3 + (c.x1 - c.x2) * p, dy = c.y2 + (c.y1 - c.y2) * p;
        c.up.setAttribute('x', ux - 3.5); c.up.setAttribute('y', uy + 2);
        c.dn.setAttribute('x', dx - 3.5); c.dn.setAttribute('y', dy + 2);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // run signs
  $$('.run').forEach(g => {
    const id = g.dataset.id, R = RUNS[id], line = $('.run-line', g);
    const len = line.getTotalLength();
    const pt = line.getPointAtLength(len * (id === 'zacisze' ? .42 : .5));
    const sg = el('g', { class: 'sign', 'data-id': id, transform: `translate(${pt.x} ${pt.y})` }, signs);
    el('circle', { class: 'halo', r: 19 }, sg);
    el('circle', { r: 19, fill: '#fff' }, sg);
    if (R.color === 'black') el('rect', { class: 'sg', x: -13, y: -13, width: 26, height: 26, fill: COLORS.black, transform: 'rotate(45)' }, sg);
    else el('circle', { class: 'sg', r: 16, fill: COLORS[R.color] }, sg);
    const t = el('text', {}, sg); t.textContent = R.n;
    if (!line.getAttribute('stroke-dasharray')) {
      line.style.strokeDasharray = len; line.style.strokeDashoffset = len; line.style.setProperty('--len', len);
    }
  });

  // draw runs on view
  const mapIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.run').forEach((g, i) => {
      const line = $('.run-line', g);
      if (reduce) { line.style.strokeDashoffset = 0; return; }
      setTimeout(() => g.classList.add('draw'), i * 220);
    });
    mapIO.disconnect();
  }), { threshold: .25 });
  mapIO.observe(svg);

  /* ---------- info board ---------- */
  const body = $('#panelBody'), board = $('.board'), tip = $('#mapTip'), mapWrap = $('.map-wrap');
  const clearOn = () => { svg.classList.remove('focus'); $$('.on').forEach(n => n.classList.remove('on')); };
  const mark = sel => { svg.classList.add('focus'); $$(sel).forEach(n => n.classList.add('on')); };
  const numBadge = r => `<span class="num" style="background:${COLORS[r.color]};${r.color === 'black' ? 'border-radius:4px' : ''}">${r.n}</span>`;

  function render(html) {
    body.classList.remove('board-card'); void body.offsetWidth; body.classList.add('board-card');
    body.innerHTML = html;
    board.scrollTop = 0;
    $$('[data-go]', body).forEach(b => b.addEventListener('click', () => openRun(b.dataset.go)));
    $$('[data-lift-go]', body).forEach(b => b.addEventListener('click', e => { e.preventDefault(); openLift(b.dataset.liftGo); }));
    const back = $('.board-back', body); if (back) back.addEventListener('click', () => { clearOn(); intro(); });
  }
  function reveal(fromMap) {
    svg.classList.add('touched');
    // on narrow screens the board sits under the map: bring it into view
    if (fromMap && innerWidth <= 1100) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function intro() {
    render(`
      <div class="board-intro">
        <p class="legend-h">Resort info board</p>
        <h3>Pick a run.</h3>
        <p>Each run on the map is something I did. Each lift is a skill that got me up there. Click a numbered sign on the map, or just pick one here.</p>
        <div class="go">${Object.entries(RUNS).map(([k, r]) => `<button data-go="${k}">${numBadge(r)}<span>${r.name}<small>${r.type}</small></span></button>`).join('')}</div>
      </div>`);
  }
  function openRun(id, fromMap) {
    const R = RUNS[id];
    clearOn(); mark(`.run[data-id=${id}], .sign[data-id=${id}], .chip[data-run=${id}]`);
    const top = R.img
      ? `<div class="frame"><div class="frame-bar"><i></i><i></i><i></i>${R.url ? `<span>${R.url}</span>` : ''}</div><img src="${R.img}" alt="${R.name} screenshot"></div>`
      : R.custom();
    render(`
      <button class="board-back">← All runs</button>
      ${top}
      <div class="p-body">
        <span class="p-diff"><span class="p-dot ${R.color}" style="background:${COLORS[R.color]}"></span>Run ${R.n} · ${DIFF[R.color]}</span>
        <h3>${R.name}</h3>
        <p class="p-type">${R.type}<br>Lift: <a href="#" data-lift-go="${R.lift}">${LIFTS[R.lift].skill}</a></p>
        <p>${R.text}</p>
        ${R.extra || ''}
        <ul class="p-tags">${R.tags.map(t => `<li>${t}</li>`).join('')}</ul>
        ${R.link ? `<a class="p-link" href="${R.link[1]}" target="_blank" rel="noopener">${R.link[0]} ↗</a>` : ''}
      </div>`);
    reveal(fromMap);
  }
  function openLift(id, fromMap) {
    const L = LIFTS[id];
    const runs = Object.entries(RUNS).filter(([, r]) => r.lift === id);
    clearOn(); mark(`.lift[data-id=${id}], .chip[data-lift=${id}]` + runs.map(([k]) => `, .run[data-id=${k}], .sign[data-id=${k}]`).join(''));
    render(`
      <button class="board-back">← All runs</button>
      <div class="mini-hdr">${id === 'base' ? 'Where it all starts' : 'Lift · ' + L.name} · ${L.alt}<b>${L.skill}</b></div>
      <div class="p-body">
        <ul class="skill-list">${L.items.map(i => `<li>${i}</li>`).join('')}</ul>
        ${runs.length ? `<p class="legend-h" style="margin-top:22px">Runs from this lift</p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">${runs.map(([k, r]) => `<button class="chip" data-go="${k}">${numBadge(r)}${r.name}</button>`).join('')}</div>` : ''}
      </div>`);
    reveal(fromMap);
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') { clearOn(); intro(); } });

  const activate = (node, fn) => {
    node.addEventListener('click', () => fn(true));
    node.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(true); } });
  };
  $$('.run').forEach(g => activate(g, f => openRun(g.dataset.id, f)));
  $$('.sign').forEach(g => activate(g, f => openRun(g.dataset.id, f)));
  $$('.lift').forEach(g => activate(g, f => openLift(g.dataset.id, f)));

  // hover tooltip
  const tipFor = n => {
    if (n.classList.contains('lift')) { const L = LIFTS[n.dataset.id]; return `${L.skill}<small>${n.dataset.id === 'base' ? 'base station' : 'lift'} · click to open</small>`; }
    const R = RUNS[n.dataset.id]; return `${R.n} · ${R.name}<small>${DIFF[R.color].split(' · ')[0].toLowerCase()} run · click to open</small>`;
  };
  $$('.run, .sign, .lift').forEach(n => {
    n.addEventListener('mouseenter', () => { tip.innerHTML = tipFor(n); tip.hidden = false; });
    n.addEventListener('mouseleave', () => { tip.hidden = true; });
  });
  mapWrap.addEventListener('mousemove', e => {
    const r = mapWrap.getBoundingClientRect();
    tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
  });

  // legend chips under the map
  const lr = $('#legendRuns'), ll = $('#legendLifts');
  Object.entries(RUNS).forEach(([k, r]) => {
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.run = k;
    b.innerHTML = `${numBadge(r)}${r.name}`;
    b.addEventListener('click', () => openRun(k, true));
    lr.appendChild(b);
  });
  Object.entries(LIFTS).forEach(([k, L]) => {
    const b = document.createElement('button'); b.className = 'chip'; b.dataset.lift = k;
    b.innerHTML = `<span class="num" style="background:#13233d">▲</span>${L.skill}`;
    b.addEventListener('click', () => openLift(k, true));
    ll.appendChild(b);
  });
  intro();

  /* ================= REVEAL ================= */
  const rv = $$('.section-head, .log-list li, .gear, .apres-inner');
  rv.forEach(n => n.classList.add('reveal'));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  rv.forEach(n => io.observe(n));
})();
