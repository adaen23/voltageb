const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Fotogalerij
document.querySelectorAll('.galerij').forEach(galerij => {
  const groot = galerij.querySelector('.groot');
  const knoppen = galerij.querySelectorAll('button');
  knoppen.forEach(knop => knop.addEventListener('click', () => {
    groot.src = knop.dataset.foto;
    groot.alt = knop.getAttribute('aria-label');
    knoppen.forEach(k => k.setAttribute('aria-pressed', k === knop));
    if (!rustig) groot.animate(
      [{ opacity: 0, transform: 'scale(1.1)', filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'none' }],
      { duration: 450, easing: 'ease-out' });
  }));
});

if (rustig) {
  document.querySelectorAll('video[autoplay]').forEach(v => { v.autoplay = false; v.pause(); v.controls = true; });
} else {
  // Intro met logo, één keer per bezoek
  let gezien = false;
  try { gezien = sessionStorage.getItem('intro'); sessionStorage.setItem('intro', '1'); } catch {}
  if (!gezien) document.documentElement.classList.add('met-intro');

  // Inschuiven bij scrollen
  const kijker = new IntersectionObserver(items => items.forEach(i => {
    if (i.isIntersecting) { i.target.classList.add('zichtbaar'); kijker.unobserve(i.target); }
  }), { threshold: 0.12 });
  document.documentElement.classList.add('beweegt');
  document.querySelectorAll('.onthul').forEach(el => kijker.observe(el));

  // 3D-kantelen met de muis
  document.querySelectorAll('.kantel').forEach(el => {
    el.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    el.addEventListener('pointerleave', () => el.style.transform = '');
  });

  // Elektrische vonken achter het logo ("Voltage")
  const doek = document.querySelector('.vonken');
  if (doek) {
    const c = doek.getContext('2d');
    const maat = () => { doek.width = doek.clientWidth; doek.height = doek.clientHeight; };
    addEventListener('resize', maat); maat();
    const flits = () => {
      const w = doek.width, h = doek.height;
      const links = Math.random() < 0.5;
      let x = links ? 0 : w, y = h * (0.15 + Math.random() * 0.7);
      const punten = [[x, y]];
      for (let i = 0; i < 12; i++) {
        x += (links ? 1 : -1) * w / 40;
        y += (Math.random() - 0.5) * 60;
        punten.push([x, y]);
      }
      const start = performance.now();
      const teken = nu => {
        const t = (nu - start) / 500;
        c.clearRect(0, 0, w, h);
        if (t >= 1) return;
        c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - t)})`;
        c.shadowColor = '#fff'; c.shadowBlur = 14; c.lineWidth = 1.6;
        c.beginPath();
        punten.slice(0, Math.ceil(punten.length * Math.min(1, t * 2.5))).forEach(([px, py]) => c.lineTo(px, py));
        c.stroke();
        requestAnimationFrame(teken);
      };
      requestAnimationFrame(teken);
      setTimeout(flits, 1300 + Math.random() * 1600);
    };
    setTimeout(flits, 900);
  }
}

// Zwevende deeltjes op de achtergrond
const laag = document.querySelector('.deeltjes');
if (laag && !rustig) {
  const c = laag.getContext('2d');
  let punten = [];
  const vul = () => {
    laag.width = innerWidth; laag.height = innerHeight;
    punten = Array.from({ length: Math.min(90, Math.round(innerWidth / 14)) }, () => ({
      x: Math.random() * laag.width, y: Math.random() * laag.height,
      r: Math.random() * 1.8 + 0.5, s: Math.random() * 0.4 + 0.1, f: Math.random() * 6
    }));
  };
  addEventListener('resize', vul); vul();
  const teken = t => {
    c.clearRect(0, 0, laag.width, laag.height);
    punten.forEach(p => {
      p.y -= p.s; if (p.y < 0) p.y = laag.height;
      c.fillStyle = `rgba(255,255,255,${0.25 + 0.3 * (1 + Math.sin(t / 700 + p.f)) / 2})`;
      c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill();
    });
    requestAnimationFrame(teken);
  };
  requestAnimationFrame(teken);
}
