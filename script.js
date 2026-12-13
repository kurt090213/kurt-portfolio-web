/* ==========================================================================
   VANILLA JAVASCRIPT — ARVIN SALURIA JR. PORTFOLIO
   Zero external libraries or frameworks.
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
  /* ------------------------------------------------------------------------
     1. DARK / LIGHT MODE TOGGLE (Persisted in localStorage)
     ------------------------------------------------------------------------ */
  const themeToggleBtn = document.getElementById('theme-toggle');
  const rootElement = document.documentElement;
  const savedTheme = localStorage.getItem('portfolio-theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

  if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
    rootElement.setAttribute('data-theme', 'dark');
  }

  themeToggleBtn.addEventListener('click', () => {
    const isDark = rootElement.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    rootElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('portfolio-theme', nextTheme);
  });

  /* ------------------------------------------------------------------------
     2. MOBILE HAMBURGER MENU
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const navLinksMenu = document.getElementById('nav-links');
  const navLinks = document.querySelectorAll('.nav-link');

  function closeMobileMenu() {
    navLinksMenu.classList.remove('open');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
  }

  hamburgerBtn.addEventListener('click', () => {
    const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
    hamburgerBtn.setAttribute('aria-expanded', String(!isExpanded));
    navLinksMenu.classList.toggle('open');
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeMobileMenu();
    });
  });

  /* ------------------------------------------------------------------------
     3. HERO TYPING ANIMATION TAGLINE (Vanilla JS)
     ------------------------------------------------------------------------ */
  const typingTarget = document.getElementById('typing-text');
  const phrases = [
    'SELF-TAUGHT DEVELOPER',
    'ASPIRING WEB DEVELOPER',
    'AI ENTHUSIAST',
    'UCU BSIT STUDENT'
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let phraseIndex = 0;
  let charIndex = phrases[0].length;
  let isDeleting = true;

  function runTypingLoop() {
    if (!typingTarget || prefersReducedMotion) return;

    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex -= 1;
      typingTarget.textContent = currentPhrase.substring(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(runTypingLoop, 320);
        return;
      }
      setTimeout(runTypingLoop, 45);
    } else {
      charIndex += 1;
      typingTarget.textContent = currentPhrase.substring(0, charIndex);

      if (charIndex === currentPhrase.length) {
        isDeleting = true;
        setTimeout(runTypingLoop, 1800);
        return;
      }
      setTimeout(runTypingLoop, 80);
    }
  }

  if (!prefersReducedMotion) {
    setTimeout(runTypingLoop, 1600);
  }

  /* ------------------------------------------------------------------------
     4. SCROLL-REVEAL & ANIMATED SKILL PROGRESS BARS (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // Animate progress bars when Skills section enters viewport
  const skillsSection = document.getElementById('skills-container');
  const progressFills = document.querySelectorAll('.progress-fill');

  if (skillsSection) {
    const skillObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            progressFills.forEach((bar) => {
              const targetPercent = bar.getAttribute('data-progress');
              bar.style.width = `${targetPercent}%`;
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    skillObserver.observe(skillsSection);
  }

  /* ------------------------------------------------------------------------
     5. STICKY NAVBAR ACTIVE-LINK HIGHLIGHTING & BACK-TO-TOP BUTTON
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll('main section[id]');
  const backToTopBtn = document.getElementById('back-to-top');

  function handleScrollState() {
    const scrollPos = window.scrollY;

    // Back-to-top button visibility
    if (scrollPos > 450) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }

    // Active section highlight
    let activeId = 'home';
    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 130;
      if (scrollPos >= sectionTop) {
        activeId = section.getAttribute('id');
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-section') === activeId);
    });
  }

  window.addEventListener('scroll', handleScrollState, { passive: true });
  handleScrollState();

  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------------
     6. GALLERY LIGHTBOX (Click to enlarge, Prev/Next, X button, Esc & Arrows)
     ------------------------------------------------------------------------ */
  const galleryTriggers = document.querySelectorAll('.gallery-trigger');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxFallback = document.getElementById('lightbox-fallback');
  const lightboxFallbackTitle = document.getElementById('lightbox-fallback-title');
  const lightboxFallbackPath = document.getElementById('lightbox-fallback-path');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  const galleryItems = Array.from(galleryTriggers).map((trigger, idx) => {
    const imgEl = trigger.querySelector('img');
    const captionSpan = trigger.querySelector('.gallery-caption span');
    return {
      src: imgEl ? imgEl.getAttribute('src') : `images/photo${idx + 1}.jpg`,
      alt: imgEl ? imgEl.getAttribute('alt') : `Gallery photo ${idx + 1}`,
      caption: captionSpan ? captionSpan.textContent : `[ 0${idx + 1} ] GALLERY FRAME`
    };
  });

  let currentSlideIndex = 0;
  let lastFocusedTrigger = null;

  function renderLightboxSlide(index) {
    const total = galleryItems.length;
    currentSlideIndex = (index + total) % total;
    const item = galleryItems[currentSlideIndex];

    lightboxCounter.textContent = `[ 0${currentSlideIndex + 1} / 0${total} ]`;
    lightboxCaption.textContent = item.caption;

    // Reset fallback state before loading image
    lightboxFallback.hidden = true;
    lightboxImg.style.display = 'block';
    lightboxImg.alt = item.alt;
    lightboxImg.src = item.src;

    lightboxImg.onerror = () => {
      lightboxImg.style.display = 'none';
      lightboxFallback.hidden = false;
      lightboxFallbackTitle.textContent = `[ FRAME_0${currentSlideIndex + 1} ]`;
      lightboxFallbackPath.textContent = item.src;
    };
  }

  function openLightbox(index, triggerElement) {
    lastFocusedTrigger = triggerElement;
    renderLightboxSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedTrigger) {
      lastFocusedTrigger.focus();
    }
  }

  galleryTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = Number(trigger.getAttribute('data-index')) || 0;
      openLightbox(idx, trigger);
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', () => renderLightboxSlide(currentSlideIndex - 1));
  lightboxNext.addEventListener('click', () => renderLightboxSlide(currentSlideIndex + 1));

  // Close when clicking backdrop outside the dialog box
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  // Keyboard navigation (Escape, Left Arrow, Right Arrow)
  document.addEventListener('keydown', (event) => {
    if (!lightbox.hidden) {
      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderLightboxSlide(currentSlideIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderLightboxSlide(currentSlideIndex + 1);
      }
    } else if (event.key === 'Escape' && navLinksMenu.classList.contains('open')) {
      closeMobileMenu();
      hamburgerBtn.focus();
    }
  });
});