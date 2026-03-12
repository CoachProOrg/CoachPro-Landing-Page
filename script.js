/* ============================================================
   CoachPro — Homepage Animations & Interactivity
   ============================================================ */

// ---- Reduced Motion Check ----
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Old bookmark redirect ----
if (location.hash === '#get-in-touch') {
  location.replace('contact.html');
}

// ---- Text Scramble Effect ----
class TextScramble {
  constructor(el) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789$%@&';
    this.update = this.update.bind(this);
    this.frameRequest = null;
  }

  setText(newText) {
    const oldText = this.el.innerText;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise(resolve => this.resolve = resolve);
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || '';
      const to = newText[i] || '';
      const start = Math.floor(Math.random() * 30);
      const end = start + Math.floor(Math.random() * 40);
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }

  update() {
    let output = '';
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.28) {
          char = this.chars[Math.floor(Math.random() * this.chars.length)];
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }

  stop() {
    cancelAnimationFrame(this.frameRequest);
  }
}

// ---- Palantir-style Left-to-Right Text Reveal ----
class PalantirScramble {
  constructor(el, options = {}) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789$%@&';
    this.framesPerChar = options.framesPerChar || 3;
    this.frameRequest = null;
  }

  setText(newText) {
    const promise = new Promise(resolve => this.resolve = resolve);
    this.text = newText;
    this.frame = 0;
    this.totalFrames = newText.length * this.framesPerChar;
    cancelAnimationFrame(this.frameRequest);
    this._update();
    return promise;
  }

  _update() {
    const cursorPos = Math.floor(this.frame / this.framesPerChar);
    let output = '';

    for (let i = 0; i < this.text.length; i++) {
      if (i < cursorPos) {
        output += this.text[i];
      } else if (i === cursorPos) {
        if (this.text[i] === ' ') {
          output += ' ';
        } else {
          const ch = this.chars[Math.floor(Math.random() * this.chars.length)];
          output += `<span class="scramble-char">${ch}</span>`;
        }
      } else {
        output += `<span style="visibility:hidden">${this.text[i]}</span>`;
      }
    }

    this.el.innerHTML = output;
    this.frame++;

    if (cursorPos >= this.text.length) {
      this.el.textContent = this.text;
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(() => this._update());
    }
  }

  stop() {
    cancelAnimationFrame(this.frameRequest);
  }
}

// ---- Start video 1 early (behind the loader) ----
document.addEventListener('DOMContentLoaded', () => {
  const earlyVideo = document.getElementById('heroVideo1');
  if (earlyVideo && !prefersReducedMotion) {
    const tryEarlyPlay = () => {
      earlyVideo.currentTime = 0;
      earlyVideo.play().catch(() => {});
    };
    if (earlyVideo.readyState >= 3) tryEarlyPlay();
    else earlyVideo.addEventListener('canplay', tryEarlyPlay, { once: true });
  }

  // =============================================
  // PAGE LOAD ANIMATION
  // =============================================
  const loader = document.getElementById('pageLoader');

  let pageReadyFired = false;
  function onPageReady() {
    if (pageReadyFired) return;
    pageReadyFired = true;

    if (prefersReducedMotion) {
      loader.classList.add('done');
      document.body.classList.remove('loading');
      initAllStatic();
      return;
    }

    // Wait for GSAP to be available
    const waitForGSAP = setInterval(() => {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        clearInterval(waitForGSAP);
        gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
        runPageLoadAnimation();
      }
    }, 50);
  }

  function initAllStatic() {
    // Show everything immediately for reduced motion
    const layer1 = document.getElementById('heroLayer1');
    const layer2 = document.getElementById('heroLayer2');
    // Hide layer 1, show layer 2 at final state
    if (layer1) layer1.style.display = 'none';
    if (layer2) layer2.style.opacity = '1';
    document.querySelectorAll('.hero-headline, .hero-subtitle-text, .hero-midtext, .scroll-indicator, .hero-cta-group').forEach(el => {
      el.classList.add('visible');
    });
    loader.classList.add('done');
    document.body.classList.remove('loading');
    // Show hero headline text directly
    const h = document.getElementById('heroHeadline');
    if (h) h.textContent = "YOUR ACADEMY'S COMMAND CENTER FOR TRAINING & PRODUCTIVITY.";
    // Show midtext directly (scramble leaves it empty)
    const mid = document.getElementById('heroMidtext');
    if (mid) mid.textContent = 'FROM COURTS TO COMPLETE CONTROL';
    // Show features text directly (Palantir clears them)
    const fh = document.getElementById('featuresHeadline');
    if (fh) fh.textContent = 'Everything your academy needs';
    const fs = document.querySelector('#features .section-subheadline');
    if (fs) fs.textContent = 'Powerful tools that work together seamlessly, so you can focus on what matters: your players.';
    initForm();
    initCookie();
    initNav();
  }

  function runPageLoadAnimation() {
    const tl = gsap.timeline({
      onComplete: () => {
        initHero();
        initFeatures();
        initStats();
        initTestimonial();
        initGlobalEffects();
        // Recalculate ScrollTrigger positions after all layout is settled
        ScrollTrigger.refresh();
      }
    });

    tl.to(loader, { opacity: 0, duration: 0.3, ease: 'power2.out' })
      .add(() => { loader.classList.add('done'); document.body.classList.remove('loading'); })
      .fromTo('#navBar', { y: -60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, '-=0.1')
      .add(() => {
        const indicator = document.getElementById('scrollIndicator');
        if (indicator) indicator.classList.add('visible');
      });

    initNav();
    initForm();
    initCookie();
  }

  // Trigger on window load for images/videos
  if (document.readyState === 'complete') {
    onPageReady();
  } else {
    window.addEventListener('load', onPageReady);
    // Fallback if load event already fired
    setTimeout(onPageReady, 3000);
  }

  // =============================================
  // NAVIGATION
  // =============================================
  function initNav() {
    const navBar = document.getElementById('navBar');
    const hamburger = document.getElementById('navHamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileOverlay = document.getElementById('mobileOverlay');

    // Ensure mobile menu starts closed
    if (mobileMenu) mobileMenu.classList.remove('open');
    if (mobileOverlay) mobileOverlay.classList.remove('open');
    if (hamburger) hamburger.classList.remove('open');

    // Scroll state
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const scroll = window.pageYOffset;
      if (scroll > 50) {
        navBar.classList.add('scrolled');
      } else {
        navBar.classList.remove('scrolled');
      }
      lastScroll = scroll;
    }, { passive: true });

    // Hamburger
    if (hamburger) {
      hamburger.addEventListener('click', () => {
        const isOpen = mobileMenu.classList.contains('open');
        hamburger.classList.toggle('open');
        mobileMenu.classList.toggle('open');
        mobileOverlay.classList.toggle('open');
        document.body.style.overflow = isOpen ? '' : 'hidden';
      });
    }

    if (mobileOverlay) {
      mobileOverlay.addEventListener('click', closeMobileMenu);
    }

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          closeMobileMenu();
          if (typeof gsap !== 'undefined') {
            gsap.to(window, { duration: 0.8, scrollTo: { y: target, offsetY: 72 }, ease: 'power3.inOut' });
          } else {
            target.scrollIntoView({ behavior: 'smooth' });
          }
        }
      });
    });
  }

  // =============================================
  // HERO — Cinematic crossfade state machine
  // =============================================
  // States: PHASE_1 (0) → PHASE_1_READY (1) → PHASE_2 (2) → COMPLETE (3)
  const PHASE_1 = 0, PHASE_1_READY = 1, PHASE_2 = 2, COMPLETE = 3;

  function initHero() {
    const heroStage = document.getElementById('heroStage');
    if (!heroStage) return;

    const video1 = document.getElementById('heroVideo1');
    const video2 = document.getElementById('heroVideo2');
    const headline = document.getElementById('heroHeadline');
    const subtitle = document.getElementById('heroSubtitle');
    const midtext = document.getElementById('heroMidtext');
    const indicator = document.getElementById('scrollIndicator');
    const ctaGroup = document.getElementById('heroCTAGroup');
    const fallback1 = document.getElementById('heroFallback1');
    const fallback2 = document.getElementById('heroFallback2');
    const layer1 = document.getElementById('heroLayer1');
    const layer2 = document.getElementById('heroLayer2');

    const isMobile = window.innerWidth <= 768;

    // Text scramble for hero headline
    const headlineScramble = headline ? new TextScramble(headline) : null;
    let headlineScrambleDone = false;

    // Palantir scramble for midtext
    const midtextScramble = midtext ? new PalantirScramble(midtext, { framesPerChar: 3 }) : null;
    let midtextScrambleDone = false;

    function runMidtextScramble() {
      if (midtextScrambleDone || !midtext) return;
      midtextScrambleDone = true;
      midtext.classList.add('visible');
      midtextScramble.setText('FROM COURTS TO COMPLETE CONTROL');
    }

    let textShownAt = 0;
    function runHeadlineScramble() {
      if (headlineScrambleDone || !headline) return;
      headlineScrambleDone = true;
      textShownAt = Date.now();
      headline.classList.add('visible');
      headlineScramble.setText("YOUR ACADEMY'S COMMAND CENTER FOR TRAINING & PRODUCTIVITY.");
    }

    if (isMobile) {
      initHeroMobile();
      return;
    }

    // --- State machine ---
    let heroState = PHASE_1;
    let transitioning = false;
    const listeners = []; // track for cleanup

    function addListener(target, event, handler, opts) {
      target.addEventListener(event, handler, opts);
      listeners.push({ target, event, handler, opts });
    }

    function removeAllListeners() {
      listeners.forEach(({ target, event, handler, opts }) => {
        target.removeEventListener(event, handler, opts);
      });
      listeners.length = 0;
    }

    // --- Scroll blocking ---
    function onWheel(e) {
      if (heroState >= COMPLETE) return;
      e.preventDefault();

      if ((heroState === PHASE_1 || heroState === PHASE_1_READY) && !transitioning && e.deltaY > 30 && textShownAt > 0 && Date.now() - textShownAt >= 2000) {
        startCrossfade();
      }
    }

    function onWindowWheel(e) {
      if (heroState >= COMPLETE) return;
      if (window.scrollY === 0) {
        e.preventDefault();
      }
    }

    let touchStartY = 0;
    function onTouchStart(e) {
      if (heroState >= COMPLETE) return;
      touchStartY = e.touches[0].clientY;
    }

    function onTouchMove(e) {
      if (heroState >= COMPLETE) return;
      e.preventDefault();
      const deltaY = touchStartY - e.touches[0].clientY;
      if ((heroState === PHASE_1 || heroState === PHASE_1_READY) && !transitioning && deltaY > 50 && textShownAt > 0 && Date.now() - textShownAt >= 2000) {
        startCrossfade();
      }
    }

    // Attach scroll listeners
    addListener(heroStage, 'wheel', onWheel, { passive: false });
    addListener(window, 'wheel', onWindowWheel, { passive: false });
    addListener(heroStage, 'touchstart', onTouchStart, { passive: true });
    addListener(heroStage, 'touchmove', onTouchMove, { passive: false });

    // Ensure we start at top
    window.scrollTo(0, 0);

    // Hide fallbacks initially
    if (fallback1) fallback1.style.opacity = '0';
    if (fallback2) fallback2.style.opacity = '0';

    // Show indicator
    if (indicator) indicator.classList.add('visible');

    // --- Video 1 progress: headline at 75% ---
    if (video1) {
      video1.addEventListener('timeupdate', function onProgress() {
        if (!video1.duration) return;
        if (video1.currentTime / video1.duration >= 0.50) {
          runHeadlineScramble();
          if (subtitle) subtitle.classList.add('visible');
          video1.removeEventListener('timeupdate', onProgress);
        }
      });

      // Video 1 ended → PHASE_1_READY
      video1.addEventListener('ended', () => {
        if (heroState === PHASE_1) {
          runHeadlineScramble();
          if (subtitle) subtitle.classList.add('visible');
          heroState = PHASE_1_READY;
        }
      });

      // Catch up if video already passed 50% (started early, listener attached late)
      if (video1.duration && video1.currentTime / video1.duration >= 0.50) {
        runHeadlineScramble();
        if (subtitle) subtitle.classList.add('visible');
      }
      if (video1.ended && heroState === PHASE_1) {
        runHeadlineScramble();
        if (subtitle) subtitle.classList.add('visible');
        heroState = PHASE_1_READY;
      }

      // Try to play video 1 (may already be playing from early start)
      if (video1.paused) {
        if (video1.ended) video1.currentTime = 0;
        const playPromise = video1.play();
        if (playPromise) {
          playPromise.catch(() => {
            // Autoplay blocked — show fallback
            if (fallback1) fallback1.style.opacity = '1';
            runHeadlineScramble();
            if (subtitle) subtitle.classList.add('visible');
            heroState = PHASE_1_READY;
          });
        }
      }

      // 5s timeout: if video 1 never plays, show fallback + advance state
      setTimeout(() => {
        if (heroState === PHASE_1 && (video1.paused || video1.ended)) {
          if (fallback1) fallback1.style.opacity = '1';
          runHeadlineScramble();
          if (subtitle) subtitle.classList.add('visible');
          heroState = PHASE_1_READY;
        }
      }, 5000);
    } else {
      // No video element — skip to ready
      runHeadlineScramble();
      if (subtitle) subtitle.classList.add('visible');
      heroState = PHASE_1_READY;
    }


    // --- Pre-buffer video 2 so first frame is decoded before crossfade ---
    if (video2) {
      video2.preload = 'auto';
      video2.currentTime = 0;
      // Trigger decode of the first frame
      if (video2.readyState < 2) {
        video2.load();
      }
    }

    // --- Crossfade: layer 1 → layer 2 ---
    function startCrossfade() {
      if (transitioning || heroState >= PHASE_2) return;
      transitioning = true;
      heroState = PHASE_2;

      // Hide subtitle before crossfade
      if (subtitle) subtitle.classList.remove('visible');
      if (indicator) indicator.classList.remove('visible');

      // Start video 2 at the BEGINNING of crossfade so it's moving during the blend
      if (video2) {
        video2.currentTime = 0;
        video2.play().catch(() => {
          if (fallback2) fallback2.style.opacity = '1';
        });
      }

      // GSAP crossfade — both layers animate simultaneously, cinematic 1.2s blend
      const tl = gsap.timeline({
        onComplete: () => {
          transitioning = false;
          // If video 2 failed to play, finish hero immediately
          if (!video2 || video2.paused) {
            finishHero();
          }
        }
      });

      tl.to(layer1, { opacity: 0, duration: 1.2, ease: 'power2.inOut' }, 0)
        .to(layer2, { opacity: 1, duration: 1.2, ease: 'power2.inOut' }, 0);
    }

    // --- Video 2 progress: midtext + dashboard ---
    if (video2) {
      video2.addEventListener('timeupdate', () => {
        if (!video2.duration) return;
        const progress = video2.currentTime / video2.duration;

        if (progress > 0.2) {
          runMidtextScramble();
        }

        // Near end: finish
        if (progress > 0.85) {
          finishHero();
        }
      });

      video2.addEventListener('ended', () => {
        finishHero();
      });
    }

    // --- Finish hero: show midtext + CTA, remove locks ---
    let heroFinished = false;
    function finishHero() {
      if (heroFinished) return;
      heroFinished = true;
      heroState = COMPLETE;

      runMidtextScramble();
      if (ctaGroup) ctaGroup.classList.add('visible');

      // Layer 1 is gone forever
      if (layer1) layer1.style.display = 'none';
      // Ensure layer 2 is fully visible
      if (layer2) layer2.style.opacity = '1';

      // Remove all scroll-blocking listeners
      removeAllListeners();
    }
  }

  function initHeroMobile() {
    // On mobile: show static images, headline text, no videos
    const headline = document.getElementById('heroHeadline');
    const subtitle = document.getElementById('heroSubtitle');
    const indicator = document.getElementById('scrollIndicator');
    const ctaGroup = document.getElementById('heroCTAGroup');

    // Hide layer 2 entirely on mobile
    const layer2 = document.getElementById('heroLayer2');
    if (layer2) layer2.style.display = 'none';

    // Show content immediately
    if (headline) {
      headline.classList.add('visible');
      if (!prefersReducedMotion) {
        const scramble = new TextScramble(headline);
        scramble.setText("YOUR ACADEMY'S COMMAND CENTER FOR TRAINING & PRODUCTIVITY.");
      } else {
        headline.textContent = "YOUR ACADEMY'S COMMAND CENTER FOR TRAINING & PRODUCTIVITY.";
      }
    }

    if (subtitle) subtitle.classList.add('visible');
    if (indicator) indicator.classList.add('visible');

    // Show CTA in layer 1 on mobile
    if (ctaGroup) {
      ctaGroup.style.position = 'relative';
      ctaGroup.style.bottom = 'auto';
      ctaGroup.style.transform = 'none';
      ctaGroup.style.left = 'auto';
      ctaGroup.style.marginTop = '2rem';
      const overlay1 = document.getElementById('heroOverlay1');
      if (overlay1) {
        overlay1.appendChild(ctaGroup);
      }
      ctaGroup.classList.add('visible');
    }
  }

  // =============================================
  // FEATURES — Staggered GSAP entrance
  // =============================================
  function initFeatures() {
    const cards = document.querySelectorAll('.feature-card');
    if (!cards.length) return;

    // Store original text and clear for Palantir reveal
    const featuresHeadline = document.getElementById('featuresHeadline');
    const featuresSubheadline = document.querySelector('#features .section-subheadline');

    const headlineText = featuresHeadline ? featuresHeadline.textContent.trim() : '';
    const subheadlineText = featuresSubheadline ? featuresSubheadline.textContent.trim() : '';

    if (featuresHeadline) featuresHeadline.textContent = '';
    if (featuresSubheadline) featuresSubheadline.textContent = '';

    // Store card text and clear
    const cardData = [];
    cards.forEach(card => {
      const h3 = card.querySelector('h3');
      const p = card.querySelector('p');
      cardData.push({
        h3Text: h3 ? h3.textContent.trim() : '',
        pText: p ? p.textContent.trim() : '',
        h3El: h3,
        pEl: p
      });
      if (h3) h3.textContent = '';
      if (p) p.textContent = '';
    });

    // Headline + subheadline Palantir on scroll
    if (featuresHeadline) {
      const hScramble = new PalantirScramble(featuresHeadline, { framesPerChar: 2 });
      const sScramble = featuresSubheadline ? new PalantirScramble(featuresSubheadline, { framesPerChar: 1 }) : null;

      ScrollTrigger.create({
        trigger: '#features',
        start: 'top 70%',
        once: true,
        onEnter: async () => {
          await hScramble.setText(headlineText);
          if (sScramble) sScramble.setText(subheadlineText);
        }
      });
    }

    // Cards: GSAP stagger entrance + Palantir text in each card
    gsap.fromTo(cards,
      { y: 60, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.7,
        stagger: {
          each: 0.1,
          onStart: function() {
            const index = Array.from(cards).indexOf(this.targets()[0]);
            const data = cardData[index];
            if (data && data.h3El) {
              const h3Scramble = new PalantirScramble(data.h3El, { framesPerChar: 2 });
              h3Scramble.setText(data.h3Text);
            }
            if (data && data.pEl) {
              const pScramble = new PalantirScramble(data.pEl, { framesPerChar: 1 });
              pScramble.setText(data.pText);
            }
          }
        },
        ease: 'back.out(1.7)',
        scrollTrigger: {
          trigger: '#featuresGrid',
          start: 'top 80%',
          once: true
        }
      }
    );

    // Dot glow interactivity
    initDotGlow('featuresDotGlow');
    initDotGlow('testimonialDotGlow');
  }

  function initDotGlow(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const parent = el.parentElement;
    parent.addEventListener('mousemove', (e) => {
      const rect = parent.getBoundingClientRect();
      el.style.setProperty('--mouse-x', (e.clientX - rect.left) + 'px');
      el.style.setProperty('--mouse-y', (e.clientY - rect.top) + 'px');
    }, { passive: true });
  }

  // =============================================
  // STATS — Number counters with scramble
  // =============================================
  function initStats() {
    const row = document.getElementById('statsRow');
    if (!row) return;

    const statNumbers = row.querySelectorAll('.stat-number');

    ScrollTrigger.create({
      trigger: '#stats',
      start: 'top 75%',
      once: true,
      onEnter: () => {
        statNumbers.forEach(el => {
          const target = parseInt(el.dataset.target);
          const suffix = el.dataset.suffix || '';
          const duration = 2000;
          const start = Date.now();

          function formatNumber(n) {
            return n.toLocaleString();
          }

          function tick() {
            const elapsed = Date.now() - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 4);
            const current = Math.floor(target * eased);
            el.textContent = formatNumber(current) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        });
      }
    });
  }

  // =============================================
  // TESTIMONIAL — Fade in
  // =============================================
  function initTestimonial() {
    const card = document.getElementById('testimonialCard');
    if (!card) return;

    gsap.fromTo(card,
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#testimonial',
          start: 'top 70%',
          once: true
        }
      }
    );
  }

  // =============================================
  // CONTACT FORM
  // =============================================
  function initForm() {
    const form = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    if (!form || !submitBtn) return;

    // Contact headline scramble (only on contact.html where ScrollTrigger may not exist)
    const contactHeadline = document.getElementById('contactHeadline');
    if (contactHeadline && typeof ScrollTrigger !== 'undefined') {
      const cScramble = new TextScramble(contactHeadline);
      ScrollTrigger.create({
        trigger: '#get-in-touch',
        start: 'top 70%',
        once: true,
        onEnter: () => {
          cScramble.setText("Let's connect");
        }
      });
    } else if (contactHeadline) {
      // On contact.html without ScrollTrigger, just scramble immediately
      const cScramble = new TextScramble(contactHeadline);
      cScramble.setText("Let's connect");
    }

    function checkValidity() {
      const players = form.querySelector('input[name="players"]:checked');
      const adminTime = form.querySelector('input[name="admin-time"]:checked');
      const attendance = form.querySelector('textarea[name="attendance"]');
      const email = form.querySelector('input[name="email"]');
      const isValid = players && adminTime && attendance && attendance.value.trim() && email && email.value.trim();
      submitBtn.disabled = !isValid;
    }

    form.addEventListener('input', checkValidity);
    form.addEventListener('change', checkValidity);

    form.addEventListener('submit', (e) => {
      // Let Formspree handle it natively; add visual feedback
      const original = submitBtn.textContent;
      submitBtn.textContent = 'Sending...';
      submitBtn.disabled = true;

      // If form action is #, prevent default
      if (form.action.endsWith('#')) {
        e.preventDefault();
        submitBtn.textContent = 'Submitted!';
        setTimeout(() => {
          form.reset();
          submitBtn.textContent = original;
          checkValidity();
        }, 3000);
      }
    });
  }

  // =============================================
  // COOKIE BANNER
  // =============================================
  function initCookie() {
    const banner = document.getElementById('cookieBanner');
    const acceptBtn = document.getElementById('cookieAccept');
    if (!banner || !acceptBtn) return;

    if (localStorage.getItem('cookieAccepted')) {
      banner.remove();
      return;
    }

    // Show after 1.5s
    setTimeout(() => {
      banner.classList.remove('hidden');
    }, 1500);

    acceptBtn.addEventListener('click', () => {
      localStorage.setItem('cookieAccepted', 'true');
      banner.classList.add('hidden');
      setTimeout(() => banner.remove(), 500);
    });
  }

  // =============================================
  // GLOBAL EFFECTS
  // =============================================
  function initGlobalEffects() {
    initScrollProgress();
    initCustomCursor();
  }

  // Scroll progress bar
  function initScrollProgress() {
    const bar = document.getElementById('scrollProgress');
    if (!bar) return;

    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (window.pageYOffset / docHeight) * 100 : 0;
      document.documentElement.style.setProperty('--scroll-progress', progress + '%');
    }, { passive: true });
  }

  // Custom cursor
  function initCustomCursor() {
    if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(hover: none)').matches) return;

    const cursor = document.getElementById('customCursor');
    const dot = document.getElementById('cursorDot');
    if (!cursor || !dot) return;

    cursor.classList.add('active');
    dot.classList.add('active');

    let cursorX = 0, cursorY = 0;
    let dotX = 0, dotY = 0;

    document.addEventListener('mousemove', (e) => {
      cursorX = e.clientX;
      cursorY = e.clientY;
    }, { passive: true });

    function renderCursor() {
      // Cursor follows immediately
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';

      // Dot trails with lerp
      dotX += (cursorX - dotX) * 0.15;
      dotY += (cursorY - dotY) * 0.15;
      dot.style.left = dotX + 'px';
      dot.style.top = dotY + 'px';

      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    // Hover detection
    const interactiveSelectors = 'a, button, input, textarea, .feature-card, .btn, .nav-cta, .radio-option';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        cursor.classList.add('hovering');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(interactiveSelectors)) {
        cursor.classList.remove('hovering');
      }
    });
  }
});

// ---- Utility ----
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function closeMobileMenu() {
  const hamburger = document.getElementById('navHamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileOverlay = document.getElementById('mobileOverlay');
  if (hamburger) hamburger.classList.remove('open');
  if (mobileMenu) mobileMenu.classList.remove('open');
  if (mobileOverlay) mobileOverlay.classList.remove('open');
  document.body.style.overflow = '';
}
