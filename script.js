const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Scroll reveal and progress bar
document.documentElement.classList.add('js');
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in')), { threshold: 0.08 });
$$('.reveal').forEach(el => io.observe(el));
addEventListener('scroll', () => {
  $('#progress').style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight)})`;
}, { passive: true });

// Cursor: dot, trailing ring and gold ribbon
if (mouse && !calm) {
  document.documentElement.classList.add('has-cursor');
  const dot = $('#dot'), ring = $('#ring'), c = $('#trail'), g = c.getContext('2d');
  let x = -100, y = -100, rx = x, ry = y, pts = [];
  const size = () => { c.width = innerWidth; c.height = innerHeight; };
  size(); addEventListener('resize', size);

  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY;
    pts.push({ x, y, life: 1 });
    const t = e.target.closest('a,button,.handle');
    const view = e.target.closest('.project');
    ring.classList.toggle('view', !!view);
    ring.classList.toggle('hover', !!t && !view);
    ring.firstChild.textContent = view ? 'VIEW' : '';
    // floating tool icons drift with the mouse
    $$('.chip').forEach(ch => {
      ch.style.setProperty('--px', (x / innerWidth - .5) * ch.dataset.depth + 'px');
      ch.style.setProperty('--py', (y / innerHeight - .5) * ch.dataset.depth + 'px');
    });
  });
  // gold burst on click
  addEventListener('pointerdown', e => {
    for (let i = 0; i < 10; i++) {
      const s = document.createElement('i');
      s.textContent = '✦';
      s.style.cssText = `position:fixed;left:${e.clientX}px;top:${e.clientY}px;color:#ecb224;pointer-events:none;z-index:45`;
      document.body.append(s);
      const a = i / 10 * Math.PI * 2;
      s.animate([{ transform: 'translate(-50%,-50%)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * 60}px,${Math.sin(a) * 60}px) scale(.3)`, opacity: 0 }], 600).onfinish = () => s.remove();
    }
  });

  (function frame() {
    rx += (x - rx) * .18; ry += (y - ry) * .18;
    dot.style.transform = `translate(${x}px,${y}px)`;
    ring.style.transform = `translate(${rx}px,${ry}px)`;
    g.clearRect(0, 0, c.width, c.height);
    pts = pts.filter(p => (p.life -= .05) > 0);
    for (let i = 1; i < pts.length; i++) {
      g.strokeStyle = `rgba(236,178,36,${pts[i].life * .7})`;
      g.lineWidth = pts[i].life * 4;
      g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.stroke();
    }
    requestAnimationFrame(frame);
  })();

  // Spotlight that fills the PORTFOLIO lettering
  const title = $('.title');
  title.addEventListener('pointermove', e => {
    const r = title.getBoundingClientRect();
    title.style.setProperty('--x', e.clientX - r.left + 'px');
    title.style.setProperty('--y', e.clientY - r.top + 'px');
  });

  // Magnetic buttons, 3D tilt, card glow
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.x - r.width / 2) * .25}px,${(e.clientY - r.y - r.height / 2) * .35}px)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.x) / r.width - .5, py = (e.clientY - r.y) / r.height - .5;
      el.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });
  $$('.card').forEach(el => el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.x + 'px');
    el.style.setProperty('--my', e.clientY - r.y + 'px');
  }));
}

// Project filter and enlarge view
$$('.filters button').forEach(b => b.onclick = () => {
  $$('.filters button').forEach(o => o.classList.toggle('on', o === b));
  $$('.project').forEach(p => p.hidden = b.dataset.f !== 'all' && p.dataset.k !== b.dataset.f);
});
const box = $('#box');
$$('.project').forEach(p => p.onclick = () => {
  const img = p.querySelector('img');
  box.querySelector('img').src = img.src;
  box.querySelector('img').alt = img.alt;
  document.documentElement.classList.remove('has-cursor'); // dialog sits above the custom cursor
  box.showModal();
});
box.onclick = e => { if (e.target.tagName !== 'IMG') box.close(); };
box.onclose = () => { if (mouse && !calm) document.documentElement.classList.add('has-cursor'); };

// Pen tool playground
const svg = $('#pen'), handles = $$('.handle');
function draw() {
  const [a, b] = handles.map(h => [+h.getAttribute('cx'), +h.getAttribute('cy')]);
  $('#curve').setAttribute('d', `M80 260 C${a} ${b} 720 100`);
  [['#l1', 80, 260, a], ['#l2', 720, 100, b]].forEach(([id, x, y, p]) =>
    Object.entries({ x1: x, y1: y, x2: p[0], y2: p[1] }).forEach(([k, v]) => $(id).setAttribute(k, v)));
}
function place(h, x, y) {
  h.setAttribute('cx', Math.max(10, Math.min(790, x)));
  h.setAttribute('cy', Math.max(10, Math.min(350, y)));
  draw();
}
handles.forEach(h => {
  h.addEventListener('pointerdown', e => h.setPointerCapture(e.pointerId));
  h.addEventListener('pointermove', e => {
    if (!h.hasPointerCapture(e.pointerId)) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    place(h, p.x, p.y);
  });
  h.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (d) { e.preventDefault(); place(h, +h.getAttribute('cx') + d[0], +h.getAttribute('cy') + d[1]); }
  });
});
draw();
