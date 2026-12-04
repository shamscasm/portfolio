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

    const baseX = 7;
    const baseY = -13;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let frame = null;
    let inView = true;
    let lastPointerAt = -10000;

    const render = (now) => {
      const idleBlend = clamp((now - lastPointerAt - 1600) / 1400, 0, 1);
      const idleX = Math.sin(now / 3600) * 1.35 * idleBlend;
      const idleY = Math.cos(now / 4300) * 2.1 * idleBlend;
      const desiredX = targetX + idleX;
      const desiredY = targetY + idleY;
      currentX += (desiredX - currentX) * 0.11;
      currentY += (desiredY - currentY) * 0.11;
      stage.style.transform = `rotateX(${(baseX + currentX).toFixed(2)}deg) rotateY(${(baseY + currentY).toFixed(2)}deg)`;
      frame = inView ? requestAnimationFrame(render) : null;
    };

    const start = () => {
      if (!frame && inView) frame = requestAnimationFrame(render);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) start();
      }, { threshold: 0 });
      observer.observe(shell);
    }

    shell.addEventListener('pointermove', (event) => {
      const rect = shell.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      lastPointerAt = performance.now();
      targetX = clamp(-y * 11, -8, 8);
      targetY = clamp(x * 13, -11, 11);
      start();
    });

    shell.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      start();
    });

    start();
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


  function initOpsConsole() {
    const consoleEl = document.querySelector('[data-ops-console]');
    if (!consoleEl) return;

    const stages = {
      brand: {
        kicker: 'Memory before generation',
        title: 'Brand Brain',
        text: 'The system extracts voice, visual identity, products, audience facts and exclusions from the customer URL, then stores them as reusable brand memory.',
        metrics: ['pgvector memory', 'grounding checks', 'traceable context'],
      },
      generate: {
        kicker: 'Controlled creation',
        title: 'Generate',
        text: 'Briefs become social posts, carousels, ads, blogs, video scripts and outreach variants, grounded against Brand Brain instead of freestyle prompts.',
        metrics: ['multi-model generation', 'brief-to-batch flow', 'brand drift control'],
      },
      approve: {
        kicker: 'Human control surface',
        title: 'Approve',
        text: 'Humans review and edit batches before anything publishes, while quality gates catch weak hooks, drift, factual errors and off-brand output.',
        metrics: ['review workflow', 'quality gates', 'edit-before-publish'],
      },
      publish: {
        kicker: 'Distribution engine',
        title: 'Publish',
        text: 'Campaigns schedule across 5+ social channels, email and WhatsApp outreach, with DMs, comments and lead capture moving through one operating surface.',
        metrics: ['5+ social channels', 'email and WhatsApp', 'lead capture'],
      },
      learn: {
        kicker: 'Compounding feedback',
        title: 'Learn',
        text: 'Performance and engagement feed back into the next batch, with failure classes, regression rubrics, latency and cost monitored like production infrastructure.',
        metrics: ['regression rubrics', 'failure classes', 'cost and latency'],
      },
    };

    const buttons = [...consoleEl.querySelectorAll('[data-stage]')];
    const panel = consoleEl.querySelector('.ops-panel');
    const kicker = consoleEl.querySelector('[data-ops-kicker]');
    const title = consoleEl.querySelector('[data-ops-title]');
    const text = consoleEl.querySelector('[data-ops-text]');
    const metrics = consoleEl.querySelector('[data-ops-metrics]');

    const render = (key, focus = false) => {
      const stage = stages[key];
      if (!stage) return;
      buttons.forEach((button) => {
        const active = button.dataset.stage === key;
        button.setAttribute('aria-selected', String(active));
        button.tabIndex = active ? 0 : -1;
        if (active) {
          panel.setAttribute('aria-labelledby', button.id);
          if (focus) button.focus();
        }
      });
      kicker.textContent = stage.kicker;
      title.textContent = stage.title;
      text.textContent = stage.text;
      metrics.replaceChildren(...stage.metrics.map((metric) => {
        const item = document.createElement('span');
        item.textContent = metric;
        return item;
      }));
      if (!reducedMotion && panel.animate) {
        panel.animate([
          { opacity: 0.68, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 180, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' });
      }
    };

    buttons.forEach((button, index) => {
      button.tabIndex = button.getAttribute('aria-selected') === 'true' ? 0 : -1;
      button.addEventListener('click', () => render(button.dataset.stage));
      button.addEventListener('keydown', (event) => {
        if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft' && event.key !== 'Home' && event.key !== 'End') return;
        event.preventDefault();
        let nextIndex = index;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % buttons.length;
        if (event.key === 'ArrowLeft') nextIndex = (index - 1 + buttons.length) % buttons.length;
        if (event.key === 'Home') nextIndex = 0;
        if (event.key === 'End') nextIndex = buttons.length - 1;
        render(buttons[nextIndex].dataset.stage, true);
      });
    });
  }



  function initAutomationPlane() {
    const plane = document.querySelector('[data-plane-tilt]');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const wideEnough = window.matchMedia('(min-width: 881px)').matches;
    if (!plane || reducedMotion || !finePointer || !wideEnough) return;

    const baseX = 9;
    const baseY = -9;
    let targetX = baseX;
    let targetY = baseY;
    let currentX = baseX;
    let currentY = baseY;
    let frame = null;

    const render = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      plane.style.transform = `rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;
      if (Math.abs(targetX - currentX) > 0.02 || Math.abs(targetY - currentY) > 0.02) {
        frame = requestAnimationFrame(render);
      } else {
        frame = null;
      }
    };

    const queue = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    plane.addEventListener('pointermove', (event) => {
      const rect = plane.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      targetX = baseX + clamp(-y * 5, -3.5, 3.5);
      targetY = baseY + clamp(x * 6, -4.5, 4.5);
      queue();
    });

    plane.addEventListener('pointerleave', () => {
      targetX = baseX;
      targetY = baseY;
      queue();
    });
  }

  function initNerdStats() {
    if (reducedMotion || !Element.prototype.animate) return;
    const ease = 'cubic-bezier(0.16, 1, 0.3, 1)';

    document.querySelectorAll('.nerd-stats').forEach((details) => {
      const summary = details.querySelector('summary');
      const content = details.querySelector('div');
      if (!summary || !content) return;

      summary.addEventListener('click', (event) => {
        event.preventDefault();
        if (details.dataset.animating === 'true') return;
        details.dataset.animating = 'true';
        details.style.overflow = 'hidden';

        if (details.open) {
          const startHeight = details.offsetHeight;
          const endHeight = summary.offsetHeight;
          content.animate([
            { opacity: 1, transform: 'translateY(0)' },
            { opacity: 0, transform: 'translateY(-4px)' },
          ], { duration: 150, easing: ease });
          const animation = details.animate([
            { height: `${startHeight}px` },
            { height: `${endHeight}px` },
          ], { duration: 220, easing: ease });
          let finished = false;
          const finish = () => {
            if (finished) return;
            finished = true;
            details.open = false;
            details.style.removeProperty('overflow');
            delete details.dataset.animating;
          };
          animation.onfinish = finish;
          window.setTimeout(finish, 260);
          return;
        }

        const startHeight = details.offsetHeight;
        details.open = true;
        const endHeight = details.offsetHeight;
        const animation = details.animate([
          { height: `${startHeight}px` },
          { height: `${endHeight}px` },
        ], { duration: 240, easing: ease });
        content.animate([
          { opacity: 0, transform: 'translateY(6px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ], { duration: 200, delay: 40, easing: ease, fill: 'backwards' });
        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          details.style.removeProperty('overflow');
          delete details.dataset.animating;
        };
        animation.onfinish = finish;
        window.setTimeout(finish, 280);
      });
    });
  }

  function initHeroLight() {
    const hero = document.querySelector('.hero');
    const light = document.querySelector('.hero-light');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!hero || !light || reducedMotion || !finePointer) return;

    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      light.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
      light.classList.add('is-visible');
    });

    hero.addEventListener('pointerleave', () => {
      light.classList.remove('is-visible');
    });
  }

  function initProofTicker() {
    const track = document.querySelector('.strip-track');
    if (!track || reducedMotion) return;
    track.innerHTML += track.innerHTML;
    track.classList.add('is-marquee');
  }


  function initMetricCount() {
    const metrics = [...document.querySelectorAll('.hero-readout dt[data-count]')];
    if (!metrics.length || reducedMotion || !('IntersectionObserver' in window)) return;

    const format = (element, value) => {
      const decimals = Number(element.dataset.decimals || 0);
      const prefix = element.dataset.prefix || '';
      const suffix = element.dataset.suffix || '';
      const rounded = decimals ? value.toFixed(decimals) : Math.round(value).toLocaleString('en-US');
      return `${prefix}${rounded}${suffix}`;
    };

    const run = (element) => {
      const target = Number(element.dataset.count);
      const duration = 980;
      const start = performance.now();
      const tick = (now) => {
        const progress = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        element.textContent = format(element, target * eased);
        if (progress < 1) requestAnimationFrame(tick);
        else element.textContent = format(element, target);
      };
      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        run(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.55 });

    metrics.forEach((metric) => observer.observe(metric));
  }

  initMetricCount();
  initHeroLight();
  initProofTicker();
  initAutomationPlane();
  initNerdStats();
  initOpsConsole();
  initExplodedPrints();
  initEvidenceInstrument();
  initTactilePrints();
  initReveals();
  initScrollProgress();
  initActiveNav();
})();
