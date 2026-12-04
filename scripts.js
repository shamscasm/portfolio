(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  function initReveals() {
    const items = [...document.querySelectorAll('[data-reveal]')];
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || reducedMotion) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    const groups = new Map();
    items.forEach((item) => {
      const parent = item.closest('section') || document.body;
      if (!groups.has(parent)) groups.set(parent, 0);
      if (!item.style.getPropertyValue('--delay')) {
        const index = groups.get(parent);
        item.style.setProperty('--delay', `${Math.min(index * 24, 144)}ms`);
        groups.set(parent, index + 1);
      }
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -8% 0px' });

    items.forEach((item) => observer.observe(item));
  }

  function initScrollProgress() {
    const root = document.documentElement;
    const update = () => {
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      root.style.setProperty('--scroll-progress', String(clamp(window.scrollY / max, 0, 1)));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  function initActiveNav() {
    const links = [...document.querySelectorAll('[data-nav]')];
    if (!links.length || !('IntersectionObserver' in window)) return;
    const byId = new Map(links.map((link) => [link.getAttribute('href')?.slice(1), link]));
    const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => link.classList.remove('is-active'));
        byId.get(entry.target.id)?.classList.add('is-active');
      });
    }, { rootMargin: '-38% 0px -52% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }


  function initEvidenceInstrument() {
    const shell = document.querySelector('.hero-instrument');
    const stage = document.querySelector('[data-instrument-stage]');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!shell || !stage || reducedMotion || !finePointer) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = null;

    const render = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      stage.style.transform = `rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;
      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        frame = requestAnimationFrame(render);
      } else {
        frame = null;
      }
    };

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    shell.addEventListener('pointermove', (event) => {
      const rect = shell.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      targetX = clamp(-y * 8, -6, 6);
      targetY = clamp(x * 10, -8, 8);
      queue();
    });

    shell.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      queue();
    });
  }

  function initTactilePrints() {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reducedMotion || !finePointer) return;

    document.querySelectorAll('.print-tilt, .evidence-tile').forEach((item) => {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let frame = null;

      const render = () => {
        currentX += (targetX - currentX) * 0.18;
        currentY += (targetY - currentY) * 0.18;
        item.style.setProperty('--rx', `${currentX.toFixed(2)}deg`);
        item.style.setProperty('--ry', `${currentY.toFixed(2)}deg`);
        if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
          frame = requestAnimationFrame(render);
        } else {
          frame = null;
        }
      };

      const queue = () => {
        if (!frame) frame = requestAnimationFrame(render);
      };

      item.addEventListener('pointermove', (event) => {
        const rect = item.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        targetX = clamp(-y * 5.5, -4.5, 4.5);
        targetY = clamp(x * 6.5, -5.5, 5.5);
        queue();
      });

      item.addEventListener('pointerleave', () => {
        targetX = 0;
        targetY = 0;
        queue();
      });
    });
  }


  function initExplodedPrints() {
    document.querySelectorAll('.exploded-print').forEach((item) => {
      const setState = (expanded) => {
        item.classList.toggle('is-exploded', expanded);
        item.setAttribute('aria-pressed', String(expanded));
      };

      item.addEventListener('click', () => {
        setState(!item.classList.contains('is-exploded'));
      });

      item.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        setState(!item.classList.contains('is-exploded'));
      });
    });
  }

  initExplodedPrints();
  initEvidenceInstrument();
  initTactilePrints();
  initReveals();
  initScrollProgress();
  initActiveNav();
})();
