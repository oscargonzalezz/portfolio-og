/**
 * Oscar Gonzalez — Portfolio JavaScript
 * Módulos: Loader · Cursor · Partículas · Navbar · Typing · Counter · Scroll Reveal · Skills · Contacto
 */

'use strict';

/* ================================================================
   UTILIDADES
   ================================================================ */

/**
 * Selector abreviado
 * @param {string} sel
 * @param {Document|Element} ctx
 */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/**
 * Clampar valor entre min y max
 */
const clamp = (val, min, max) => Math.min(Math.max(val, min), max);

/**
 * Ejecutar función cuando el DOM esté listo
 */
const onReady = (fn) =>
  document.readyState !== 'loading' ? fn() : document.addEventListener('DOMContentLoaded', fn);


/* ================================================================
   1. LOADER
   ================================================================ */
const Loader = (() => {
  let progress = 0;
  let animFrame = null;

  function init() {
    const loaderEl  = qs('#loader');
    const barEl     = qs('#loaderBar');
    if (!loaderEl || !barEl) return;

    const speed = () => Math.random() * 4 + 1;

    const tick = () => {
      progress += speed();
      progress  = clamp(progress, 0, 100);
      barEl.style.width = progress + '%';

      if (progress < 100) {
        animFrame = requestAnimationFrame(tick);
      } else {
        setTimeout(hide, 400);
      }
    };

    animFrame = requestAnimationFrame(tick);

    function hide() {
      loaderEl.classList.add('loader--hidden');
      document.body.style.overflow = '';
      // Disparar animaciones de entrada
      setTimeout(() => triggerHeroReveal(), 200);
    }
  }

  function triggerHeroReveal() {
    const heroRevealEls = qsa('[data-reveal]', qs('.hero'));
    heroRevealEls.forEach((el, i) => {
      setTimeout(() => el.classList.add('revealed'), i * 120);
    });
    CounterAnimation.start();
  }

  return { init };
})();


/* ================================================================
   2. CURSOR PERSONALIZADO
   ================================================================ */
const CustomCursor = (() => {
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;
  let rafId = null;

  function init() {
    const cursor   = qs('#cursor');
    const follower = qs('#cursorFollower');
    if (!cursor || !follower) return;

    // Seguir mouse
    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursor.style.left = mouseX + 'px';
      cursor.style.top  = mouseY + 'px';
    });

    // Follower con delay (lerp)
    const lerp = (a, b, t) => a + (b - a) * t;

    function animate() {
      followerX = lerp(followerX, mouseX, 0.12);
      followerY = lerp(followerY, mouseY, 0.12);
      follower.style.left = followerX + 'px';
      follower.style.top  = followerY + 'px';
      rafId = requestAnimationFrame(animate);
    }

    animate();

    // Hover state en elementos interactivos
    const interactables = 'a, button, .skill-card, .project-card, .contact-card, input, textarea';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactables)) {
        follower.classList.add('cursor--hover');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactables)) {
        follower.classList.remove('cursor--hover');
      }
    });

    // Ocultar al salir de la ventana
    document.addEventListener('mouseleave', () => {
      cursor.style.opacity   = '0';
      follower.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      cursor.style.opacity   = '1';
      follower.style.opacity = '1';
    });
  }

  return { init };
})();


/* ================================================================
   3. CANVAS PARTÍCULAS
   ================================================================ */
const ParticleSystem = (() => {
  const CONFIG = {
    particleCount: 80,
    maxSpeed: 0.3,
    minRadius: 0.5,
    maxRadius: 2,
    connectionDistance: 100,
    primaryColor: [99, 102, 241],
    accentColor:  [34, 211, 238],
  };

  let canvas, ctx, particles = [], animId, W, H;

  class Particle {
    constructor() {
      this.reset();
    }

    reset() {
      this.x  = Math.random() * W;
      this.y  = Math.random() * H;
      this.vx = (Math.random() - 0.5) * CONFIG.maxSpeed;
      this.vy = (Math.random() - 0.5) * CONFIG.maxSpeed;
      this.r  = Math.random() * (CONFIG.maxRadius - CONFIG.minRadius) + CONFIG.minRadius;
      this.alpha = Math.random() * 0.4 + 0.1;
      this.color = Math.random() > 0.5 ? CONFIG.primaryColor : CONFIG.accentColor;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > W) this.vx *= -1;
      if (this.y < 0 || this.y > H) this.vy *= -1;
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color.join(',')},${this.alpha})`;
      ctx.fill();
    }
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const p1 = particles[i];
        const p2 = particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONFIG.connectionDistance) {
          const alpha = (1 - dist / CONFIG.connectionDistance) * 0.12;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function loop() {
    ctx.clearRect(0, 0, W, H);

    drawConnections();
    particles.forEach(p => {
      p.update();
      p.draw();
    });

    animId = requestAnimationFrame(loop);
  }

  function init() {
    canvas = qs('#particleCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');

    resize();
    window.addEventListener('resize', resize);

    particles = Array.from({ length: CONFIG.particleCount }, () => new Particle());
    loop();
  }

  return { init };
})();


/* ================================================================
   4. NAVBAR
   ================================================================ */
const Navbar = (() => {
  let navbar, burgerBtn, navMenu, navLinks;
  let lastScrollY = 0;
  let ticking = false;

  function init() {
    navbar    = qs('#navbar');
    burgerBtn = qs('#burgerBtn');
    navMenu   = qs('#navMenu');
    navLinks  = qsa('.navbar__link');

    if (!navbar) return;

    // Scroll handler
    window.addEventListener('scroll', onScroll, { passive: true });

    // Burger toggle
    burgerBtn?.addEventListener('click', toggleMenu);

    // Cerrar menú al hacer click en un link
    navLinks.forEach(link => {
      link.addEventListener('click', () => closeMenu());
    });

    // Intersection observer para highlight de sección activa
    initSectionObserver();

    // Footer year
    const yearEl = qs('#footerYear');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  function onScroll() {
    lastScrollY = window.scrollY;
    if (!ticking) {
      requestAnimationFrame(() => {
        navbar.classList.toggle('navbar--scrolled', lastScrollY > 50);
        // Scroll Top button
        const scrollBtn = qs('#scrollTopBtn');
        scrollBtn?.classList.toggle('visible', lastScrollY > 400);
        ticking = false;
      });
      ticking = true;
    }
  }

  function toggleMenu() {
    const isOpen = navMenu.classList.toggle('open');
    burgerBtn.classList.toggle('open', isOpen);
    burgerBtn.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    navMenu.classList.remove('open');
    burgerBtn?.classList.remove('open');
    burgerBtn?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function initSectionObserver() {
    const sections = qsa('section[id]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(link => {
              const href = link.getAttribute('href');
              link.classList.toggle('active', href === `#${id}`);
            });
          }
        });
      },
      { rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    sections.forEach(s => observer.observe(s));
  }

  return { init };
})();


/* ================================================================
   5. TYPING EFFECT
   ================================================================ */
const TypingEffect = (() => {
  const PHRASES = [
    'Estudiante de Ingeniería en Sistemas',
    'Desarrollador Web Frontend',
    'Programador C / C++',
    'Buscando mi primera experiencia laboral',
    'Enfocado en crear soluciones reales',
  ];

  let idx = 0;
  let charIdx = 0;
  let deleting = false;
  let timeoutId = null;

  function init() {
    const el = qs('#typingText');
    if (!el) return;
    tick(el);
  }

  function tick(el) {
    const phrase = PHRASES[idx];

    if (deleting) {
      el.textContent = phrase.slice(0, charIdx - 1);
      charIdx--;

      if (charIdx === 0) {
        deleting = false;
        idx = (idx + 1) % PHRASES.length;
        timeoutId = setTimeout(() => tick(el), 400);
        return;
      }

      timeoutId = setTimeout(() => tick(el), 40);
    } else {
      el.textContent = phrase.slice(0, charIdx + 1);
      charIdx++;

      if (charIdx === phrase.length) {
        deleting = true;
        timeoutId = setTimeout(() => tick(el), 2200);
        return;
      }

      timeoutId = setTimeout(() => tick(el), 60);
    }
  }

  return { init };
})();


/* ================================================================
   6. CONTADOR ANIMADO
   ================================================================ */
const CounterAnimation = (() => {
  function animateCount(el, target, duration = 1500) {
    const start = performance.now();
    const update = (now) => {
      const elapsed  = now - start;
      const progress = clamp(elapsed / duration, 0, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.round(eased * target);

      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  }

  function start() {
    const counters = qsa('[data-count]');
    counters.forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      animateCount(el, target);
    });
  }

  return { start };
})();


/* ================================================================
   7. SCROLL REVEAL
   ================================================================ */
const ScrollReveal = (() => {
  let observer;

  function init() {
    // Excluir elementos del hero (ya animados por Loader)
    const elements = qsa('[data-reveal]').filter(
      el => !el.closest('.hero')
    );

    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            // Delay escalonado por posición en la sección
            const siblings = qsa('[data-reveal]', entry.target.parentElement);
            const idx = siblings.indexOf(entry.target);
            const delay = idx * 80;

            setTimeout(() => {
              entry.target.classList.add('revealed');
            }, delay);

            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -80px 0px', threshold: 0.1 }
    );

    elements.forEach(el => observer.observe(el));
  }

  return { init };
})();


/* ================================================================
   8. SKILL BARS ANIMATION
   ================================================================ */
const SkillBars = (() => {
  function init() {
    const bars = qsa('.skill-card__bar');
    if (!bars.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const bar = entry.target;
            const target = bar.dataset.width;
            // Pequeño delay para que se vea bien con el reveal
            setTimeout(() => {
              bar.style.width = target + '%';
            }, 300);
            observer.unobserve(bar);
          }
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.2 }
    );

    bars.forEach(bar => observer.observe(bar));
  }

  return { init };
})();


/* ================================================================
   9. CONTACT FORM
   ================================================================ */
const ContactForm = (() => {
  function init() {
    const form    = qs('#contactForm');
    const success = qs('#formSuccess');
    const btn     = qs('#submitBtn');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name    = qs('#nameInput').value.trim();
      const email   = qs('#emailInput').value.trim();
      const message = qs('#messageInput').value.trim();

      if (!name || !email || !message) {
        shakeForm(form);
        return;
      }

      if (!isValidEmail(email)) {
        highlightField(qs('#emailInput'));
        return;
      }

      // Simular envío
      btn.disabled = true;
      btn.querySelector('span').textContent = 'Enviando...';
      btn.style.opacity = '0.7';

      await wait(1500);

      // Redirigir a WhatsApp con el mensaje
      const waMes  = encodeURIComponent(
        `Hola Oscar! Soy ${name} (${email}).\n\n${message}`
      );
      const waURL  = `https://wa.me/584149900775?text=${waMes}`;
      window.open(waURL, '_blank', 'noopener,noreferrer');

      // Mostrar éxito
      success.hidden = false;
      form.reset();

      btn.disabled = false;
      btn.querySelector('span').textContent = 'Enviar Mensaje';
      btn.style.opacity = '';

      setTimeout(() => { success.hidden = true; }, 6000);
    });
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function highlightField(el) {
    el.style.borderColor = '#f87171';
    el.addEventListener('input', () => { el.style.borderColor = ''; }, { once: true });
    el.focus();
  }

  function shakeForm(el) {
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = 'shake 0.4s ease';
    el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
  }

  function wait(ms) {
    return new Promise(res => setTimeout(res, ms));
  }

  return { init };
})();


/* ================================================================
   10. SCROLL TO TOP
   ================================================================ */
const ScrollToTop = (() => {
  function init() {
    const btn = qs('#scrollTopBtn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  return { init };
})();


/* ================================================================
   11. HERO IMAGE FALLBACK
   ================================================================ */
const HeroImage = (() => {
  function init() {
    const img = qs('#heroProfileImg');
    if (!img) return;

    // Si la imagen de usuario no existe, usar la generada por IA
    img.addEventListener('error', () => {
      img.src = 'assets/images/profile-ai.png';
    });
  }

  return { init };
})();


/* ================================================================
   12. SMOOTH ANCHOR SCROLLING (accesibilidad)
   ================================================================ */
const SmoothScroll = (() => {
  function init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (href === '#') return;

        const target = qs(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  return { init };
})();


/* ================================================================
   13. SHAKE ANIMATION (CSS injection)
   ================================================================ */
(function injectShakeKeyframe() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%,100% { transform: translateX(0); }
      15%,45%,75% { transform: translateX(-6px); }
      30%,60%,90% { transform: translateX(6px); }
    }
  `;
  document.head.appendChild(style);
})();


/* ================================================================
   14. PROJECT SLIDESHOW
   ================================================================ */
const ProjectSlideshow = (() => {
  function init() {
    const slideshows = qsa('.project-card__slideshow');
    
    slideshows.forEach(slideshow => {
      const imgs = qsa('.slideshow__img', slideshow);
      const dots = qsa('.slideshow__dot', slideshow);
      let currentIndex = 0;
      let intervalId = null;

      if (imgs.length <= 1) return;

      const changeSlide = (index) => {
        imgs[currentIndex].classList.remove('is-active');
        if(dots[currentIndex]) dots[currentIndex].classList.remove('is-active');
        
        currentIndex = index;
        
        imgs[currentIndex].classList.add('is-active');
        if(dots[currentIndex]) dots[currentIndex].classList.add('is-active');
      };

      const nextSlide = () => {
        let nextIndex = (currentIndex + 1) % imgs.length;
        changeSlide(nextIndex);
      };

      dots.forEach((dot, i) => {
        dot.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          changeSlide(i);
          resetInterval();
        });
      });

      const resetInterval = () => {
        clearInterval(intervalId);
        intervalId = setInterval(nextSlide, 3500);
      };

      intervalId = setInterval(nextSlide, 3500);
    });
  }

  return { init };
})();

/* ================================================================
   INICIALIZACIÓN
   ================================================================ */
onReady(() => {
  // Bloquear scroll durante loader
  document.body.style.overflow = 'hidden';

  // Inicializar todos los módulos
  HeroImage.init();
  CustomCursor.init();
  ParticleSystem.init();
  Navbar.init();
  TypingEffect.init();
  ScrollReveal.init();
  SkillBars.init();
  ContactForm.init();
  ScrollToTop.init();
  SmoothScroll.init();
  ProjectSlideshow.init();

  // El loader se inicia al final para que los demás módulos estén listos
  Loader.init();
});
