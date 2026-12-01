// ---------- Seasonal Weather ----------
// Snow from November 15 through February, rain during the rest of the year.
(function initWeather() {
  const canvas = document.getElementById('rain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let particles = [];
  let raf = 0;

  function isWinterSeason() {
    const now = new Date();
    const month = now.getMonth();
    const day = now.getDate();

    return month === 10 && day >= 15 || month === 11 || month === 0 || month === 1;
  }

  const snowing = isWinterSeason();

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function createParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const density = w > 1200 ? (snowing ? 18000 : 30000) : (snowing ? 6000 : 10000);
    const count = Math.floor((w * h) / density);

    particles.length = Math.min(particles.length, count);
    while (particles.length < count) {
      particles.push(snowing ? {
        x: Math.random() * w,
        y: Math.random() * h,
        radius: Math.random() * 2.2 + 0.8,
        speed: Math.random() * 0.7 + 0.35,
        drift: Math.random() * 0.8 - 0.4,
        opacity: Math.random() * 0.45 + 0.35,
      } : {
        x: Math.random() * w,
        y: Math.random() * h,
        length: Math.random() * 30 + 15,
        speed: Math.random() * 1.5 + 0.8,
        opacity: Math.random() * 0.3 + 0.1,
      });
    }
  }

  let last = performance.now();

  function draw(now) {
    // Time-based so 60Hz and 120Hz screens fall at the same speed.
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;

    const w = window.innerWidth;
    const h = window.innerHeight;

    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';

    for (const particle of particles) {
      if (snowing) {
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(225, 235, 255, ${particle.opacity})`;
        ctx.fill();

        particle.y += particle.speed * dt * 60;
        particle.x += particle.drift * dt * 60;
        if (particle.y > h) {
          particle.y = -particle.radius;
          particle.x = Math.random() * w;
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(particle.x, particle.y + particle.length);
        ctx.strokeStyle = `rgba(100, 140, 200, ${particle.opacity * 1.5})`;
        ctx.stroke();

        particle.y += particle.speed * dt * 60;
        if (particle.y > h) {
          particle.y = -particle.length;
          particle.x = Math.random() * w;
        }
      }
    }

    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (reduceMotion.matches) {
      // Draw one static frame so the background isn't empty.
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const particle of particles) {
        if (snowing) {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(225, 235, 255, ${particle.opacity})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(particle.x, particle.y);
          ctx.lineTo(particle.x, particle.y + particle.length);
          ctx.strokeStyle = `rgba(100, 140, 200, ${particle.opacity * 1.5})`;
          ctx.stroke();
        }
      }
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(draw);
  }

  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }

  function onResize() {
    stop();
    resize();
    start();
  }

  function onMotionChange() {
    stop();
    start();
  }

  function onVisibilityChange() {
    if (document.hidden) {
      stop();
    } else {
      start();
    }
  }

  let resizeTimer;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(onResize, 100);
  });
  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', onMotionChange);
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  resize();
  start();
})();

// ---------- Menu ----------
document.addEventListener('DOMContentLoaded', () => {
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = document.getElementById('menuIcon');
  const menuLinks = document.querySelectorAll('.menu-item');

  function setMenu(open) {
    if (!mobileMenu || !menuIcon) return;
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    menuToggle?.setAttribute('aria-expanded', String(open));
    menuToggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuIcon.classList.toggle('fa-bars', !open);
    menuIcon.classList.toggle('fa-xmark', open);
  }

  function toggleMenu() {
    if (!mobileMenu) return;
    setMenu(!mobileMenu.classList.contains('open'));
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', toggleMenu);
  }

  menuLinks.forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileMenu && mobileMenu.classList.contains('open')) {
        setMenu(false);
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileMenu?.classList.contains('open')) {
      setMenu(false);
      menuToggle?.focus();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      mobileMenu?.classList.contains('open') &&
      !mobileMenu.contains(event.target) &&
      !menuToggle?.contains(event.target)
    ) {
      setMenu(false);
    }
  });
});
