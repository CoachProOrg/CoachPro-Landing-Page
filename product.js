/* ============================================================
   CoachPro — Product Page Animations
   ============================================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Text Scramble (duplicate for standalone use) ----
class TextScramble {
  constructor(el, options = {}) {
    this.el = el;
    this.chars = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789$%@&';
    this.startRange = options.startRange || 20;
    this.endRange = options.endRange || 25;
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
      const start = Math.floor(Math.random() * this.startRange);
      const end = start + Math.floor(Math.random() * this.endRange);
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

// ---- DOM Ready ----
document.addEventListener('DOMContentLoaded', () => {

  const loader = document.getElementById('pageLoader');

  function onPageReady() {
    if (prefersReducedMotion) {
      if (loader) loader.classList.add('done');
      document.body.classList.remove('loading');
      initAllStatic();
      return;
    }

    const waitForGSAP = setInterval(() => {
      if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        clearInterval(waitForGSAP);
        gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);
        runPageLoad();
      }
    }, 50);
  }

  function initAllStatic() {
    // Show everything
    document.querySelectorAll('.schedule-row, .schedule-slot, .chat-msg, .timeline-entry, .package-tier, .skill-tag, .timeline-summary, .timeline-rec, .device-desktop, .device-phone').forEach(el => {
      el.classList.add('visible');
    });
    // Set headline text directly (scramble clears them)
    const staticHeadlines = {
      'productHeroHeadline': 'THE PRODUCT',
      'schedulingHeadline': 'SMART SCHEDULING',
      'paymentsHeadline': 'PAYMENTS & ENROLLMENT',
      'platformsHeadline': 'WEB APP + MOBILE APP',
      'aiHeadline': 'AI COACH TOOLS',
      'devHeadline': 'PLAYER DEVELOPMENT'
    };
    Object.entries(staticHeadlines).forEach(([id, text]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = text;
    });
    initNav();
    initCookie();
  }

  function runPageLoad() {
    const tl = gsap.timeline({
      onComplete: () => {
        initScheduling();
        initPayments();
        initPlatforms();
        initAITools();
        initDevelopment();
        initHeadlineScrambles();
        initGlobalEffects();
        // Recalculate ScrollTrigger positions after all layout is settled
        ScrollTrigger.refresh();
      }
    });

    tl.to(loader, { opacity: 0, duration: 0.4, ease: 'power2.out' })
      .add(() => { loader.classList.add('done'); document.body.classList.remove('loading'); })
      .fromTo('#navBar', { y: -80, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, '-=0.1');

    initNav();
    initCookie();
  }

  if (document.readyState === 'complete') {
    onPageReady();
  } else {
    window.addEventListener('load', onPageReady);
    setTimeout(onPageReady, 3000);
  }

  // =============================================
  // NAVIGATION (same as homepage)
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

    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 50) {
        navBar.classList.add('scrolled');
      } else {
        navBar.classList.remove('scrolled');
      }
    }, { passive: true });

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

    setTimeout(() => banner.classList.remove('hidden'), 1500);

    acceptBtn.addEventListener('click', () => {
      localStorage.setItem('cookieAccepted', 'true');
      banner.classList.add('hidden');
      setTimeout(() => banner.remove(), 500);
    });
  }

  // =============================================
  // HEADLINE SCRAMBLES (triggered on scroll)
  // =============================================
  function initHeadlineScrambles() {
    // Hero: slow all-at-once TextScramble, clear first to avoid self-morph
    const heroEl = document.getElementById('productHeroHeadline');
    if (heroEl) {
      heroEl.textContent = '';
      const heroScramble = new TextScramble(heroEl, { startRange: 40, endRange: 60 });
      heroScramble.setText('THE PRODUCT');
    }

    // Section headers: Palantir left-to-right reveal on scroll
    const sectionHeadlines = [
      { id: 'schedulingHeadline', text: 'SMART SCHEDULING' },
      { id: 'paymentsHeadline', text: 'PAYMENTS & ENROLLMENT' },
      { id: 'platformsHeadline', text: 'WEB APP + MOBILE APP' },
      { id: 'aiHeadline', text: 'AI COACH TOOLS' },
      { id: 'devHeadline', text: 'PLAYER DEVELOPMENT' }
    ];

    sectionHeadlines.forEach(({ id, text }) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = '';
      const scramble = new PalantirScramble(el, { framesPerChar: 2 });

      ScrollTrigger.create({
        trigger: el,
        start: 'top 80%',
        once: true,
        onEnter: () => scramble.setText(text)
      });
    });
  }

  // =============================================
  // SECTION 1: SCHEDULING
  // =============================================
  function initScheduling() {
    const rows = document.querySelectorAll('.schedule-row');
    const slots = document.querySelectorAll('.schedule-slot');

    // Rows slide in staggered
    gsap.fromTo(rows,
      { opacity: 0, x: -30 },
      {
        opacity: 1,
        x: 0,
        duration: 0.5,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#scheduleGrid',
          start: 'top 75%',
          once: true
        },
        onStart: function() {
          rows.forEach(r => r.classList.add('visible'));
        }
      }
    );

    // Slots snap in after rows
    gsap.fromTo(slots,
      { opacity: 0, scale: 0.7 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.4,
        stagger: 0.04,
        ease: 'back.out(1.7)',
        delay: 0.4,
        scrollTrigger: {
          trigger: '#scheduleGrid',
          start: 'top 75%',
          once: true
        },
        onComplete: () => {
          // Shimmer effect
          setTimeout(() => {
            slots.forEach((slot, i) => {
              setTimeout(() => slot.classList.add('shimmer'), i * 80);
            });
          }, 300);
        },
        onStart: function() {
          slots.forEach(s => s.classList.add('visible'));
        }
      }
    );
  }

  // =============================================
  // SECTION 2: PAYMENTS & ENROLLMENT
  // =============================================
  function initPayments() {
    const packageName = document.getElementById('packageName');
    const tiers = document.querySelectorAll('.package-tier');
    const totalValue = document.getElementById('packageTotal');

    // Dot glow
    initDotGlow('paymentsDotGlow');

    ScrollTrigger.create({
      trigger: '#payments',
      start: 'top 70%',
      once: true,
      onEnter: async () => {
        // Package name types in with scramble
        if (packageName) {
          const nameScramble = new TextScramble(packageName);
          await nameScramble.setText('Junior Development');
        }

        // Tiers stack up
        tiers.forEach((tier, i) => {
          gsap.fromTo(tier,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              delay: 0.5 + i * 0.15,
              ease: 'back.out(1.5)',
              onComplete: () => tier.classList.add('visible')
            }
          );
        });

        // Animate tier cycling
        await delay(2000);
        cycleTiers(tiers, totalValue);
      }
    });
  }

  async function cycleTiers(tiers, totalEl) {
    const prices = ['$190/mo', '$260/mo', '$390/mo'];
    const tiersArr = Array.from(tiers);

    for (let cycle = 0; cycle < 2; cycle++) {
      for (let i = 0; i < tiersArr.length; i++) {
        tiersArr.forEach(t => t.classList.remove('active'));
        tiersArr[i].classList.add('active');
        if (totalEl) {
          gsap.to(totalEl, {
            duration: 0.2,
            opacity: 0,
            onComplete: () => {
              totalEl.textContent = prices[i];
              gsap.to(totalEl, { duration: 0.2, opacity: 1 });
            }
          });
        }
        await delay(800);
      }
    }
  }

  // =============================================
  // SECTION 3: PLATFORMS (Split screen)
  // =============================================
  function initPlatforms() {
    const desktop = document.getElementById('deviceDesktop');
    const phone = document.getElementById('devicePhone');

    if (desktop) {
      gsap.fromTo(desktop,
        { opacity: 0, x: -60 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#splitDevices',
            start: 'top 75%',
            once: true
          },
          onComplete: () => desktop.classList.add('visible')
        }
      );
    }

    if (phone) {
      gsap.fromTo(phone,
        { opacity: 0, x: 60 },
        {
          opacity: 1,
          x: 0,
          duration: 0.8,
          delay: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#splitDevices',
            start: 'top 75%',
            once: true
          },
          onComplete: () => phone.classList.add('visible')
        }
      );
    }

    // SVG connection lines stroke animation
    const lines = document.querySelectorAll('#connectionLines line');
    lines.forEach((line, i) => {
      const length = 30;
      line.style.strokeDasharray = length;
      line.style.strokeDashoffset = length;

      gsap.to(line, {
        strokeDashoffset: 0,
        duration: 0.6,
        delay: 1 + i * 0.2,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '#splitDevices',
          start: 'top 75%',
          once: true
        }
      });
    });
  }

  // =============================================
  // SECTION 4: AI COACH TOOLS
  // =============================================
  function initAITools() {
    initDotGlow('aiDotGlow');

    let aiStarted = false;

    ScrollTrigger.create({
      trigger: '#ai-tools',
      start: 'top 60%',
      once: true,
      onEnter: () => {
        if (!aiStarted) {
          aiStarted = true;
          runAIShowcase();
        }
      }
    });
  }

  async function runAIShowcase() {
    // Mode 1: Chat
    await runChatMode();

    // Transition to Mode 2: Voice
    switchAIMode('aiModeChat', 'aiModeVoice');
    await delay(500);
    await runVoiceMode();

    // Transition to Mode 3: Insights
    switchAIMode('aiModeVoice', 'aiModeInsights');
    await delay(500);
    await runInsightsMode();
  }

  function switchAIMode(fromId, toId) {
    const from = document.getElementById(fromId);
    const to = document.getElementById(toId);
    if (from) from.classList.remove('active');
    if (to) to.classList.add('active');
  }

  async function runChatMode() {
    const container = document.getElementById('chatMessages');
    if (!container) return;

    // Clear any existing messages to prevent duplicates
    container.innerHTML = '';

    const messages = [
      { type: 'user', text: "What does Monday look like?" },
      { type: 'ai', text: "Monday has 4 sessions: Junior Dev at 8 AM (6/8), Adult Clinic at 9:30 AM (10/12), a Private at 2 PM, and Junior Advanced at 4 PM (6/8). Total 23 players scheduled." },
      { type: 'user', text: "Create a drop-in for Wednesday 4pm" },
      { type: 'ai', text: "Done! Created 'Open Drop-In' for Wednesday 4:00 PM, Court 3. Capacity set to 6 players. It's now visible in the catalog." },
      { type: 'user', text: "How many students does the Martinez family have enrolled?" },
      { type: 'ai', text: "The Martinez family has 3 students enrolled: Sofia (Junior Dev, 3x/week), Carlos (Junior Advanced, 5x/week), and Isabella (Adult Clinic, 2x/week). Total monthly: $840." }
    ];

    for (const msg of messages) {
      // Show typing indicator for AI messages
      if (msg.type === 'ai') {
        const typing = document.createElement('div');
        typing.className = 'chat-typing';
        typing.innerHTML = '<span></span><span></span><span></span>';
        container.appendChild(typing);
        container.scrollTop = container.scrollHeight;
        await delay(1200);
        typing.remove();
      }

      const div = document.createElement('div');
      div.className = `chat-msg ${msg.type}`;
      div.textContent = msg.text;
      container.appendChild(div);
      container.scrollTop = container.scrollHeight;

      // Animate in
      gsap.fromTo(div,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );
      div.classList.add('visible');

      await delay(msg.type === 'user' ? 600 : 1000);
    }

    await delay(1500);
  }

  async function runVoiceMode() {
    const transcript = document.getElementById('voiceTranscript');
    const tags = document.querySelectorAll('.skill-tag');

    // Typewriter transcript
    if (transcript) {
      const text = "Great session today, backhand is really coming along. Footwork drills made a huge difference...";
      let i = 0;
      await new Promise(resolve => {
        const interval = setInterval(() => {
          if (i < text.length) {
            transcript.textContent = text.substring(0, i + 1);
            i++;
          } else {
            clearInterval(interval);
            resolve();
          }
        }, 30);
      });
    }

    // Skill tags bounce in
    await delay(500);
    tags.forEach((tag, i) => {
      gsap.fromTo(tag,
        { opacity: 0, y: 15, scale: 0.8 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          delay: i * 0.15,
          ease: 'back.out(2)',
          onComplete: () => tag.classList.add('visible')
        }
      );
    });

    await delay(2500);
  }

  async function runInsightsMode() {
    // Skill bars fill
    const fills = document.querySelectorAll('#skillBars .skill-bar-fill');
    fills.forEach(fill => {
      fill.style.width = fill.dataset.width;
    });

    // Trend line draw
    const trendLine = document.getElementById('trendLine');
    if (trendLine) {
      const length = trendLine.getTotalLength ? trendLine.getTotalLength() : 400;
      trendLine.style.strokeDasharray = length;
      trendLine.style.strokeDashoffset = length;
      gsap.to(trendLine, {
        strokeDashoffset: 0,
        duration: 1.5,
        ease: 'power2.out'
      });
    }

    // AI summary typewriter
    const summary = document.getElementById('aiSummary');
    if (summary) {
      const fullText = summary.textContent;
      summary.textContent = '';
      let i = 0;
      await new Promise(resolve => {
        const interval = setInterval(() => {
          if (i < fullText.length) {
            summary.textContent = fullText.substring(0, i + 1);
            i++;
          } else {
            clearInterval(interval);
            resolve();
          }
        }, 15);
      });
    }

    // Confidence bar
    const confidenceFill = document.getElementById('confidenceFill');
    if (confidenceFill) {
      await delay(300);
      confidenceFill.style.width = confidenceFill.dataset.width;
    }
  }

  // =============================================
  // SECTION 5: PLAYER DEVELOPMENT TIMELINE
  // =============================================
  function initDevelopment() {
    const timelineLine = document.getElementById('timelineLine');
    const entries = document.querySelectorAll('.timeline-entry');
    const summary = document.getElementById('timelineSummary');
    const rec = document.getElementById('timelineRec');

    ScrollTrigger.create({
      trigger: '#timeline',
      start: 'top 70%',
      once: true,
      onEnter: () => {
        // Line grows
        if (timelineLine) {
          gsap.to(timelineLine, {
            height: '100%',
            duration: 2,
            ease: 'power2.out'
          });
        }

        // Entries fly in alternating
        entries.forEach((entry, i) => {
          const fromX = i % 2 === 0 ? -30 : 30;
          gsap.fromTo(entry,
            { opacity: 0, x: fromX },
            {
              opacity: 1,
              x: 0,
              duration: 0.6,
              delay: 0.3 + i * 0.3,
              ease: 'elastic.out(1, 0.5)',
              onComplete: () => entry.classList.add('visible')
            }
          );
        });

        // Summary slides up
        if (summary) {
          gsap.fromTo(summary,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.7,
              delay: 1.5,
              ease: 'power3.out',
              onComplete: () => {
                summary.classList.add('visible');
                // Fill progress bars
                summary.querySelectorAll('.progress-fill').forEach(fill => {
                  fill.style.width = fill.dataset.width;
                });
              }
            }
          );
        }

        // Recommendation badge stamps in
        if (rec) {
          gsap.fromTo(rec,
            { opacity: 0, scale: 0.5 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.5,
              delay: 2.5,
              ease: 'back.out(3)',
              onComplete: () => rec.classList.add('visible')
            }
          );
        }

        // Timeline tags bounce
        document.querySelectorAll('.timeline-tags .timeline-tag').forEach((tag, i) => {
          gsap.fromTo(tag,
            { opacity: 0, y: 8, scale: 0.8 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.4,
              delay: 0.8 + i * 0.06,
              ease: 'back.out(2)'
            }
          );
        });
      }
    });
  }

  // =============================================
  // GLOBAL EFFECTS
  // =============================================
  function initGlobalEffects() {
    initScrollProgress();
    initCustomCursor();
  }

  function initScrollProgress() {
    const bar = document.getElementById('scrollProgress');
    if (!bar) return;
    window.addEventListener('scroll', () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (window.pageYOffset / docHeight) * 100 : 0;
      document.documentElement.style.setProperty('--scroll-progress', progress + '%');
    }, { passive: true });
  }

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
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      dotX += (cursorX - dotX) * 0.15;
      dotY += (cursorY - dotY) * 0.15;
      dot.style.left = dotX + 'px';
      dot.style.top = dotY + 'px';
      requestAnimationFrame(renderCursor);
    }
    requestAnimationFrame(renderCursor);

    const selectors = 'a, button, input, textarea, .feature-card, .btn, .nav-cta, .radio-option, .schedule-slot, .package-tier';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(selectors)) cursor.classList.add('hovering');
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(selectors)) cursor.classList.remove('hovering');
    });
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
});
