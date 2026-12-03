(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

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
        item.style.setProperty('--delay', `${Math.min(index * 65, 390)}ms`);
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

  function initCursor() {
    const cursor = document.querySelector('.lamp-cursor');
    if (!cursor || !finePointer || reducedMotion) return;

    let targetX = -100;
    let targetY = -100;
    let x = targetX;
    let y = targetY;
    let visible = false;

    window.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!visible) {
        visible = true;
        x = targetX;
        y = targetY;
        cursor.classList.add('is-visible');
      }
    }, { passive: true });

    document.addEventListener('mouseover', (event) => {
      const interactive = event.target.closest('a, button, summary, .work-print, .drawer-strip a');
      cursor.classList.toggle('is-active', Boolean(interactive));
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      cursor.classList.remove('is-visible');
    });

    const tick = () => {
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      requestAnimationFrame(tick);
    };
    tick();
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

  function initTilt() {
    if (!finePointer || reducedMotion) return;
    document.querySelectorAll('.print-tilt').forEach((element) => {
      let frame = 0;
      element.addEventListener('pointermove', (event) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const rect = element.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          element.style.setProperty('--rx', `${clamp(-py * 4, -3, 3)}deg`);
          element.style.setProperty('--ry', `${clamp(px * 5, -3.5, 3.5)}deg`);
        });
      }, { passive: true });
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--ry', '0deg');
      });
    });
  }

  function initHeroLamp() {
    const windowEl = document.querySelector('.portrait-window');
    if (!windowEl || reducedMotion) return;
    const setLamp = (event) => {
      const rect = windowEl.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      windowEl.style.setProperty('--lamp-x', `${clamp(x, 0, 100)}%`);
      windowEl.style.setProperty('--lamp-y', `${clamp(y, 0, 100)}%`);
    };
    windowEl.addEventListener('pointermove', setLamp, { passive: true });
    windowEl.addEventListener('pointerleave', () => {
      windowEl.style.setProperty('--lamp-x', '54%');
      windowEl.style.setProperty('--lamp-y', '42%');
    });
  }

  function initChemicalField() {
    const canvas = document.getElementById('chemical-field');
    if (!canvas || reducedMotion) {
      if (canvas) canvas.style.display = 'none';
      return;
    }

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance'
    });

    if (!gl) {
      canvas.style.display = 'none';
      return;
    }

    const vertexSource = `
      attribute vec2 a_position;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    const fragmentSource = `
      precision highp float;
      uniform vec2 u_resolution;
      uniform float u_time;
      uniform vec2 u_mouse;

      float hash(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash(i);
        float b = hash(i + vec2(1.0, 0.0));
        float c = hash(i + vec2(0.0, 1.0));
        float d = hash(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        for (int i = 0; i < 5; i++) {
          value += amplitude * noise(p);
          p = p * 2.03 + vec2(11.7, 9.2);
          amplitude *= 0.52;
        }
        return value;
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        float aspect = u_resolution.x / u_resolution.y;
        vec2 p = uv;
        p.x *= aspect;
        vec2 mouse = u_mouse;
        mouse.x *= aspect;

        float slow = u_time * 0.035;
        float cloud = fbm(p * 2.45 + vec2(slow, -slow * 0.6));
        float vein = fbm(p * 6.4 + cloud * 1.8 + vec2(-slow * 0.5, slow));
        float lampDistance = distance(p, mouse);
        float lamp = smoothstep(0.78, 0.0, lampDistance);
        float ember = smoothstep(0.58, 0.98, vein) * 0.11;
        float scan = sin((uv.y + u_time * 0.008) * 760.0) * 0.5 + 0.5;

        vec3 black = vec3(0.024, 0.012, 0.006);
        vec3 brown = vec3(0.19, 0.072, 0.012);
        vec3 amber = vec3(1.0, 0.50, 0.035);
        vec3 enamel = vec3(1.0, 0.88, 0.55);

        vec3 color = mix(black, brown, cloud * 0.86);
        color += amber * pow(lamp, 1.8) * (0.12 + vein * 0.18);
        color += enamel * pow(lamp, 4.0) * 0.055;
        color += amber * ember;
        color += scan * 0.012;

        float vignette = smoothstep(1.15, 0.18, length(uv - vec2(0.5, 0.48)));
        color *= 0.55 + vignette * 0.55;
        color += (hash(gl_FragCoord.xy + u_time) - 0.5) * 0.026;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn('Shader compile failed:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compile(gl.VERTEX_SHADER, vertexSource);
    const fragmentShader = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vertexShader || !fragmentShader) {
      canvas.style.display = 'none';
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('Shader link failed:', gl.getProgramInfoLog(program));
      canvas.style.display = 'none';
      return;
    }

    gl.useProgram(program);
    const positionLocation = gl.getAttribLocation(program, 'a_position');
    const resolutionLocation = gl.getUniformLocation(program, 'u_resolution');
    const timeLocation = gl.getUniformLocation(program, 'u_time');
    const mouseLocation = gl.getUniformLocation(program, 'u_mouse');

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
      -1, -1,
      1, -1,
      -1, 1,
      -1, 1,
      1, -1,
      1, 1
    ]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    let width = 0;
    let height = 0;
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1.25 : 1.6);
      width = Math.max(1, Math.floor(window.innerWidth * ratio));
      height = Math.max(1, Math.floor(window.innerHeight * ratio));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let mouseX = 0.62;
    let mouseY = 0.42;
    let targetMouseX = mouseX;
    let targetMouseY = mouseY;
    window.addEventListener('pointermove', (event) => {
      targetMouseX = event.clientX / window.innerWidth;
      targetMouseY = 1 - (event.clientY / window.innerHeight);
    }, { passive: true });

    let running = true;
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(render);
    });

    let lastFrame = 0;
    const render = (time) => {
      if (!running) return;
      const mobileThrottle = window.innerWidth < 760 ? 33 : 16;
      if (time - lastFrame >= mobileThrottle) {
        lastFrame = time;
        mouseX += (targetMouseX - mouseX) * 0.07;
        mouseY += (targetMouseY - mouseY) * 0.07;
        gl.uniform2f(resolutionLocation, width, height);
        gl.uniform1f(timeLocation, time * 0.001);
        gl.uniform2f(mouseLocation, mouseX, mouseY);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      requestAnimationFrame(render);
    };
    requestAnimationFrame(render);
  }

  initReveals();
  initCursor();
  initScrollProgress();
  initActiveNav();
  initTilt();
  initHeroLamp();
  initChemicalField();
})();
