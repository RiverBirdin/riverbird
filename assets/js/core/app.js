function getBasePath() {
  const baseAttr = document.documentElement.getAttribute('data-base');
  if (baseAttr === null) {
    return '';
  }
  return baseAttr;
}

const CLEAN_ROUTE_PATHS = {
  'index.html': 'home',
  'about-us.html': 'aboutus',
  'blog.html': 'blog',
  'development-solution.html': 'development-solution',
  'software-solution.html': 'best-software-solution',
  'web-development.html': 'best-web-development',
  'application-development.html': 'best-application-development',
  'digital-marketing.html': 'best-digital-marketing',
  'social-media-marketing.html': 'social-media-marketing',
  'personal-branding.html': 'personal-branding',
  'influencer-marketing.html': 'influencer-marketing',
  'search-engine-optimization.html': 'search-engine-optimization',
  'lead-generation.html': 'lead-generation',
  'google-and-meta-ads.html': 'google-and-meta-ads',
  'video-production-services.html': 'video-production-services',
  'graphic-design-services.html': 'graphic-design-services',
  'branding-services.html': 'branding-services',
  'staffing-solutions.html': 'staffing-solutions',
  'talent-management.html': 'talent-management',
  'hire-talent.html': 'hire-talent',
  'hr-services.html': 'hr-services',
  'products.html': 'products',
  'careers.html': 'careers',
  'contact.html': 'contact',
  'booking.html': 'booking',
  'privacy-policy.html': 'privacy-policy',
  'terms-of-service.html': 'terms-of-service',
  'refund-policy.html': 'refund-policy'
};

function resolvePath(path) {
  const base = getBasePath();

  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('//')) {
    return path;
  }

  const cleanPath = path.startsWith('/') ? path.substring(1) : path;
  const routeMatch = cleanPath.match(/^([^?#]+)(.*)$/);
  const routePath = routeMatch ? routeMatch[1] : cleanPath;
  const routeSuffix = routeMatch ? routeMatch[2] : '';
  const resolvedPath = CLEAN_ROUTE_PATHS[routePath] || routePath;

  return `${base}${resolvedPath}${routeSuffix}`;
}

/** Desktop-only decorative effects (skip touch / reduced-motion for smoother scrolling). */
function shouldRunHeavyEffects() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

/** Pointer spotlight for the Software Development "What We Build" bento. */
function initSoftwareBuildBento() {
  const grid = document.querySelector('.software-build-grid');
  if (!grid || !shouldRunHeavyEffects()) return;

  let activeCard = null;
  let activeRect = null;
  let pointerX = 0;
  let pointerY = 0;
  let frameId = null;

  const clearActiveCard = () => {
    if (activeCard) activeCard.classList.remove('is-active');
    activeCard = null;
    activeRect = null;
    grid.classList.remove('has-active');
  };

  const paintSpotlight = () => {
    frameId = null;
    if (!activeCard || !activeRect) return;

    const x = Math.max(0, Math.min(pointerX - activeRect.left, activeRect.width));
    const y = Math.max(0, Math.min(pointerY - activeRect.top, activeRect.height));
    activeCard.style.setProperty('--mouse-x', `${x}px`);
    activeCard.style.setProperty('--mouse-y', `${y}px`);
  };

  grid.addEventListener('pointermove', (event) => {
    const card = event.target.closest('.software-build-card');
    if (!card || !grid.contains(card)) {
      clearActiveCard();
      return;
    }

    if (card !== activeCard) {
      if (activeCard) activeCard.classList.remove('is-active');
      activeCard = card;
      activeRect = card.getBoundingClientRect();
      activeCard.classList.add('is-active');
      grid.classList.add('has-active');
    }

    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frameId === null) frameId = requestAnimationFrame(paintSpotlight);
  }, { passive: true });

  grid.addEventListener('pointerleave', clearActiveCard, { passive: true });

  window.addEventListener('resize', () => {
    if (activeCard) activeRect = activeCard.getBoundingClientRect();
  }, { passive: true });
}

/** Scroll-linked card stacking for the Software Development "Built for Scale" section. */
function initSoftwareScaleStack() {
  const section = document.querySelector('.software-scale-section');
  if (!section) return;

  const cards = Array.from(section.querySelectorAll('.software-scale-card'));
  const progressItems = Array.from(section.querySelectorAll('.software-scale-progress span'));
  if (cards.length === 0) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let stickyTops = [];
  let frameId = null;
  let isNearSection = false;

  const measureStickyTops = () => {
    stickyTops = cards.map(card => parseFloat(window.getComputedStyle(card).top) || 0);
  };

  const updateStack = () => {
    frameId = null;
    if (!isNearSection) return;

    const viewportHeight = window.innerHeight;
    const isMobile = window.innerWidth <= 767;
    const rects = cards.map(card => card.getBoundingClientRect());
    let activeIndex = 0;

    rects.forEach((rect, index) => {
      const activationLine = Math.min(stickyTops[index] + viewportHeight * 0.2, viewportHeight * 0.56);
      if (rect.top <= activationLine) activeIndex = index;
    });

    const sectionRect = section.getBoundingClientRect();
    if (sectionRect.bottom <= viewportHeight * 0.52) activeIndex = cards.length - 1;

    cards.forEach((card, index) => {
      const surface = card.querySelector('.software-scale-card__surface');
      if (!surface) return;

      const rect = rects[index];
      const entryProgress = clamp(
        (viewportHeight * 0.94 - rect.top) / Math.max(viewportHeight * 0.48, 1),
        0,
        1
      );

      let settleProgress = 0;
      if (index < cards.length - 1) {
        const nextTop = rects[index + 1].top;
        const nextRestingTop = stickyTops[index + 1];
        settleProgress = clamp(
          (viewportHeight * 0.78 - nextTop) / Math.max(viewportHeight * 0.78 - nextRestingTop, 1),
          0,
          1
        );
      }

      const scaleReduction = isMobile ? 0.016 : 0.034;
      const scale = 1 - settleProgress * scaleReduction;
      const enterDistance = isMobile ? 18 : 38;
      const enterOffset = (1 - entryProgress) * enterDistance;
      const opacity = index < activeIndex
        ? 0.9
        : 0.58 + entryProgress * 0.42;

      surface.style.setProperty('--software-scale-enter', `${enterOffset.toFixed(2)}px`);
      surface.style.setProperty('--software-scale-scale', scale.toFixed(4));
      surface.style.setProperty('--software-scale-opacity', opacity.toFixed(3));
      card.classList.toggle('is-active', index === activeIndex);
    });

    progressItems.forEach((item, index) => {
      item.classList.toggle('is-active', index === activeIndex);
    });
  };

  const requestStackUpdate = () => {
    if (!isNearSection || frameId !== null) return;
    frameId = requestAnimationFrame(updateStack);
  };

  const rangeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      isNearSection = entry.isIntersecting;
      if (isNearSection) requestStackUpdate();
    });
  }, { rootMargin: '80% 0px 80% 0px' });

  rangeObserver.observe(section);
  measureStickyTops();
  window.addEventListener('scroll', requestStackUpdate, { passive: true });
  window.addEventListener('resize', () => {
    measureStickyTops();
    requestStackUpdate();
  }, { passive: true });
}

/** Scroll-linked diagnostic stack for the Social Media profile-stagnation section. */
function initSmmChallengesStack() {
  const section = document.querySelector('#smm-challenges');
  if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = Array.from(section.querySelectorAll('.smm-scale-card'));
  const progressItems = Array.from(section.querySelectorAll('.smm-scale-progress span'));
  if (!cards.length) return;

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  let stickyTops = [];
  let frameId = null;
  let isNearSection = false;
  const measure = () => { stickyTops = cards.map(card => parseFloat(window.getComputedStyle(card).top) || 0); };

  const update = () => {
    frameId = null;
    if (!isNearSection) return;
    const viewportHeight = window.innerHeight;
    const compact = window.innerWidth <= 767;
    const rects = cards.map(card => card.getBoundingClientRect());
    let activeIndex = 0;
    rects.forEach((rect, index) => { if (rect.top <= Math.min(stickyTops[index] + viewportHeight * .2, viewportHeight * .56)) activeIndex = index; });
    if (section.getBoundingClientRect().bottom <= viewportHeight * .52) activeIndex = cards.length - 1;
    cards.forEach((card, index) => {
      const surface = card.querySelector('.smm-scale-card__surface');
      if (!surface) return;
      const entry = clamp((viewportHeight * .94 - rects[index].top) / Math.max(viewportHeight * .48, 1), 0, 1);
      const settle = index < cards.length - 1 ? clamp((viewportHeight * .78 - rects[index + 1].top) / Math.max(viewportHeight * .78 - stickyTops[index + 1], 1), 0, 1) : 0;
      surface.style.setProperty('--smm-scale-enter', `${((1 - entry) * (compact ? 18 : 38)).toFixed(2)}px`);
      surface.style.setProperty('--smm-scale-scale', (1 - settle * (compact ? .016 : .034)).toFixed(4));
      surface.style.setProperty('--smm-scale-opacity', (index < activeIndex ? .9 : .58 + entry * .42).toFixed(3));
      card.classList.toggle('is-active', index === activeIndex);
    });
    progressItems.forEach((item, index) => item.classList.toggle('is-active', index === activeIndex));
  };
  const requestUpdate = () => { if (isNearSection && frameId === null) frameId = requestAnimationFrame(update); };
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { isNearSection = entry.isIntersecting; if (isNearSection) requestUpdate(); }), { rootMargin: '80% 0px 80% 0px' });
  observer.observe(section);
  measure();
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', () => { measure(); requestUpdate(); });
}

/** Progressive disclosure for the social platform cards. */
function initSmmPlatformReadMore() {
  document.querySelectorAll('.smm-platform-card__toggle').forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.smm-platform-card');
      const expanded = card.classList.toggle('is-expanded');
      button.setAttribute('aria-expanded', String(expanded));
      button.firstChild.textContent = expanded ? 'Read less ' : 'Read more ';
    });
  });
}

/** Progressive disclosure for the supporting Social Media hero copy. */
function initSmmHeroReadMore() {
  const button = document.querySelector('.smm-hero__more-toggle');
  if (!button) return;

  const content = document.getElementById(button.getAttribute('aria-controls'));
  const label = button.querySelector('.smm-hero__more-toggle-label');
  const intro = document.getElementById('smm-hero-intro');
  const conclusion = document.getElementById('smm-hero-conclusion');
  if (!content || !label || !intro || !conclusion) return;

  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    const nextState = !expanded;
    content.hidden = !nextState;
    button.setAttribute('aria-expanded', String(nextState));
    button.classList.toggle('is-expanded', nextState);
    label.textContent = nextState ? 'Read less' : 'Read more';
    (nextState ? conclusion : intro).append(' ', button);
  });
}

/** Keep the Social Media phone mockup equal to its adjacent content column. */
function initSmmHeroVisualHeight() {
  const hero = document.querySelector('.hero--smm');
  const content = hero?.querySelector('.hero__content');
  if (!hero || !content || !('ResizeObserver' in window)) return;

  const setHeight = () => {
    if (window.innerWidth >= 1024) {
      hero.style.setProperty('--smm-hero-content-height', `${Math.ceil(content.getBoundingClientRect().height)}px`);
    } else {
      hero.style.removeProperty('--smm-hero-content-height');
    }
  };

  new ResizeObserver(setHeight).observe(content);
  window.addEventListener('resize', setHeight, { passive: true });
  setHeight();
}

/** Shared progressive-disclosure helper for hero supporting paragraphs. */
function bindHeroReadMoreToggle(toggleSelector, labelSelector, introId, conclusionId) {
  const button = document.querySelector(toggleSelector);
  if (!button) return;

  const content = document.getElementById(button.getAttribute('aria-controls'));
  const label = button.querySelector(labelSelector);
  const intro = document.getElementById(introId);
  const conclusion = document.getElementById(conclusionId);
  if (!content || !label || !intro || !conclusion) return;

  button.addEventListener('click', () => {
    const nextState = button.getAttribute('aria-expanded') !== 'true';
    content.hidden = !nextState;
    button.setAttribute('aria-expanded', String(nextState));
    button.classList.toggle('is-expanded', nextState);
    label.textContent = nextState ? 'Read less' : 'Read more';
    (nextState ? conclusion : intro).append(' ', button);
  });
}

/** Progressive disclosure for the Personal Branding hero copy. */
function initPersonalBrandingHeroReadMore() {
  bindHeroReadMoreToggle('.pb-hero__more-toggle', '.pb-hero__more-label', 'pb-hero-intro', 'pb-hero-conclusion');
}

/** Progressive disclosure for the Influencer Marketing hero copy. */
function initInfluencerHeroReadMore() {
  bindHeroReadMoreToggle('.infl-hero__more-toggle', '.infl-hero__more-label', 'infl-hero-intro', 'infl-hero-conclusion');
}

/** Progressive disclosure for the SEO hero copy. */
function initLeadInfrastructure() {
  const section = document.getElementById('lead-solutions');
  if (!section) return;
  const panels = section.querySelector('.rb-clean-grid');
  if (!panels) return;
  const cards = Array.from(panels.children);
  const stage = document.createElement('div');
  stage.className = 'lead-infra-stage';
  const layout = document.createElement('div');
  layout.className = 'lead-infra-layout';
  const tabs = document.createElement('div');
  tabs.className = 'lead-infra-tabs';
  tabs.setAttribute('role', 'tablist');
  tabs.setAttribute('aria-label', 'Lead generation infrastructure');
  tabs.setAttribute('aria-orientation', 'vertical');
  panels.before(stage);
  stage.append(layout);
  layout.append(tabs, panels);
  panels.removeAttribute('style');
  panels.className = 'lead-infra-panels';
  const labels = ['Landing pages', 'Lead capture forms', 'Resource downloads', 'Email follow-up', 'CRM integrations', 'B2B verification'];
  const illustrations = [
    ['assets/img/seo-fitkits.png', 'Focused product landing page'],
    ['assets/img/lead-local-enquiries.svg', 'Structured enquiry form'],
    ['assets/img/lead-consultancy-brief.svg', 'Project information and resource checklist'],
    ['assets/img/lead-product-conversation.svg', 'Follow-up conversation with a prospective customer'],
    ['assets/img/paid-ads-dashboard.png', 'Business dashboard for organising campaign information'],
    ['assets/img/lead-b2b-network.svg', 'Verified business contacts connected with sales teams']
  ];
  let active = 0;
  let pinned = false;
  let pending = false;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = cards.map((card, index) => {
    card.className = 'lead-infra-panel';
    const panelHeading = document.createElement('div');
    panelHeading.className = 'lead-infra-panel__heading';
    const panelNumber = document.createElement('span');
    panelNumber.className = 'lead-infra-panel__number';
    panelNumber.textContent = String(index + 1).padStart(2, '0');
    panelNumber.setAttribute('aria-hidden', 'true');
    const heading = card.querySelector('h3');
    heading.before(panelHeading);
    panelHeading.append(panelNumber, heading);
    const introduction = card.querySelector('p');
    const overview = document.createElement('div');
    overview.className = 'lead-infra-panel__overview';
    const visual = document.createElement('div');
    visual.className = 'lead-infra-panel__visual';
    const illustration = document.createElement('img');
    illustration.src = illustrations[index][0];
    illustration.alt = illustrations[index][1];
    illustration.width = 640;
    illustration.height = 280;
    illustration.loading = 'lazy';
    illustration.decoding = 'async';
    visual.append(illustration);
    introduction.before(overview);
    overview.append(visual, introduction);
    card.querySelector('ul').previousElementSibling.classList.add('lead-infra-panel__list-label');
    card.id = `lead-infra-panel-${index}`;
    card.setAttribute('role', 'tabpanel');
    card.setAttribute('aria-labelledby', `lead-infra-tab-${index}`);
    card.tabIndex = 0;
    const button = document.createElement('button');
    button.type = 'button';
    button.id = `lead-infra-tab-${index}`;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-controls', card.id);
    const number = document.createElement('span');
    number.textContent = `${String(index + 1).padStart(2, '0')} · ${labels[index]}`;
    const title = document.createElement('strong');
    title.textContent = card.querySelector('h3').textContent.replace(/\s+/g, ' ').trim();
    button.append(number, title);
    tabs.append(button);
    button.addEventListener('click', () => select(index, true));
    button.addEventListener('keydown', event => {
      let target;
      if (event.key === 'ArrowDown') target = (index + 1) % cards.length;
      if (event.key === 'ArrowUp') target = (index + cards.length - 1) % cards.length;
      if (event.key === 'Home') target = 0;
      if (event.key === 'End') target = cards.length - 1;
      if (target === undefined) return;
      event.preventDefault();
      buttons[target].focus({ preventScroll: true });
      select(target, true);
    });
    return button;
  });
  function select(index, navigate = false) {
    active = index;
    panels.scrollTop = 0;
    cards.forEach((card, i) => { card.hidden = i !== index; });
    buttons.forEach((button, i) => {
      button.setAttribute('aria-selected', String(i === index));
      button.tabIndex = i === index ? 0 : -1;
    });
    if (navigate && pinned) {
      const distance = stage.offsetHeight - layout.offsetHeight;
      const top = stage.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: top + distance * index / (cards.length - 1), behavior: 'instant' });
    }
  }
  function measure() {
    stage.classList.remove('is-pinned');
    stage.style.height = '';
    panels.style.minHeight = '';
    let height = 0;
    cards.forEach(card => {
      card.hidden = false;
      height = Math.max(height, card.offsetHeight);
      card.hidden = true;
    });
    panels.style.minHeight = `${height}px`;
    select(active);
    pinned = window.innerWidth > 1000 && window.innerHeight >= 500 && !reducedMotion.matches;
    if (pinned) {
      stage.style.setProperty('--infra-height', `${Math.min(layout.offsetHeight, window.innerHeight - 120)}px`);
      stage.classList.add('is-pinned');
      stage.style.height = `${layout.offsetHeight + (cards.length - 1) * window.innerHeight * .65}px`;
    }
    updateFromScroll();
  }
  function updateFromScroll() {
    if (!pinned) return;
    const rect = stage.getBoundingClientRect();
    if (rect.top > 100 || rect.bottom < 100 + layout.offsetHeight) return;
    const distance = stage.offsetHeight - layout.offsetHeight;
    const progress = Math.max(0, Math.min(1, (100 - rect.top) / distance));
    const index = Math.round(progress * (cards.length - 1));
    if (index !== active) select(index);
  }
  window.addEventListener('scroll', () => {
    if (!pinned || pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      updateFromScroll();
    });
  }, { passive: true });
  section.classList.add('lead-infra');
  select(0);
  measure();
  window.addEventListener('resize', measure);
  reducedMotion.addEventListener('change', measure);
  if (document.fonts) document.fonts.ready.then(measure);
}

function initLeadJourneySlider() {
  const track = document.getElementById('lead-journey-slides');
  if (!track) return;
  const section = track.closest('section');
  const previous = section.querySelector('.lead-journey-prev');
  const next = section.querySelector('.lead-journey-next');
  const position = section.querySelector('.lead-journey-position');
  const cards = Array.from(track.children);
  const update = () => {
    const step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    const index = Math.round(track.scrollLeft / step);
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    position.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
  };
  const move = (direction) => {
    const step = cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    track.scrollBy({ left: direction * step, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  window.addEventListener('resize', update);
  update();
}

function initSeoHeroReadMore() {
  bindHeroReadMoreToggle('.seo-hero__more-toggle', '.seo-hero__more-label', 'seo-hero-intro', 'seo-hero-conclusion');
}

/** Progressive disclosure for the supporting note in each SEO service card. */
function initSeoServiceReadMore() {
  document.querySelectorAll('.seo-service-card__more-toggle').forEach((button) => {
    const content = document.getElementById(button.getAttribute('aria-controls'));
    const label = button.querySelector('span');
    const card = button.closest('.rb-clean-card');
    const extraPoints = card ? card.querySelectorAll('.seo-service-card__extra-point') : [];
    if (!content || !label) return;

    button.addEventListener('click', () => {
      const nextState = button.getAttribute('aria-expanded') !== 'true';
      content.hidden = !nextState;
      extraPoints.forEach((point) => { point.hidden = !nextState; });
      card?.classList.toggle('is-expanded', nextState);
      button.setAttribute('aria-expanded', String(nextState));
      button.classList.toggle('is-expanded', nextState);
      label.textContent = nextState ? 'Read less' : 'Read more';
    });
  });
}

/** Progressive disclosure for the Personal Branding service-scope cards. */
function initPersonalBrandingServiceReadMore() {
  document.querySelectorAll('.pb-service-card__toggle').forEach(button => {
    const content = document.getElementById(button.getAttribute('aria-controls'));
    const label = button.childNodes[0];
    if (!content || !label) return;

    button.addEventListener('click', () => {
      const nextState = button.getAttribute('aria-expanded') !== 'true';
      content.hidden = !nextState;
      button.setAttribute('aria-expanded', String(nextState));
      button.closest('.pb-service-card')?.classList.toggle('is-expanded', nextState);
      label.textContent = nextState ? 'Read less ' : 'Read more ';
    });
  });
}

/** Scroll-linked active state for Personal Branding's recognition stages. */
function initPersonalBrandingRecognitionScroll() {
  const section = document.querySelector('#pb-recognition');
  if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cards = Array.from(section.querySelectorAll('.pb-recognition-split__card'));
  if (!cards.length) return;

  let frameId = null;
  const update = () => {
    frameId = null;
    const guide = window.innerHeight * .53;
    let active = 0;
    cards.forEach((card, index) => {
      if (card.getBoundingClientRect().top <= guide) active = index;
    });
    cards.forEach((card, index) => card.classList.toggle('is-active', index === active));
  };
  const requestUpdate = () => {
    if (frameId === null) frameId = requestAnimationFrame(update);
  };
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) requestUpdate();
  }, { rootMargin: '70% 0px 70% 0px' });

  observer.observe(section);
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  requestUpdate();
}

function initLayout() {
  const headerContainer = document.getElementById('header-slot');
  const footerContainer = document.getElementById('footer-slot');

  if (headerContainer) {
    headerContainer.innerHTML = getNavbarHTML();
    bindNavbarEvents();
  }

  if (footerContainer) {
    footerContainer.innerHTML = getFooterHTML();
    bindFooterEvents();
    initReviewWidget();
  }

  highlightActiveNav();
  initChatbotAssets();
}

function initChatbotAssets() {
  const cssPath = resolvePath('static/css/chatbot.css');
  const jsPath = resolvePath('static/js/chatbot.js');

  if (!document.querySelector('link[href*="chatbot.css"]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = cssPath;
    document.head.appendChild(link);
  }

  if (!document.querySelector('script[src*="chatbot.js"]')) {
    const script = document.createElement('script');
    script.src = jsPath;
    script.defer = true;
    document.body.appendChild(script);
  }
}

const GOOGLE_REVIEWS_WIDGET_UUID = 'abf64cfa-44ec-4c22-a674-f30f1e372b30';

/**
 * Live Google Business Profile stats (recommended).
 * Create a Places API key in Google Cloud Console, restrict it to riverbird.in, and paste below.
 * Place ID is taken from your connected review-widget business profile.
 */
/** Canonical business contact (footer, maps, structured data). */
const RIVERBIRD_CONTACT = {
  businessName: 'Riverbird',
  legalName: 'Riverbird Solutions',
  phoneDisplay: '+91 99949 67655',
  phoneTel: '+919994967655',
  email: 'info@riverbird.in',
  addressLine:
    '15/1, Pasupatheswar kovil 1st Main Road, Karur Bypass Rd, opp. to Kalaingar Arivalayam, Melachinthamani, Tiruchirappalli, Tamil Nadu 620002',
  addressHtml:
    '15/1, Pasupatheswar kovil 1st Main Road,<br />Karur Bypass Rd, opp. to Kalaingar Arivalayam,<br />Melachinthamani, Tiruchirappalli, Tamil Nadu 620002',
  hudLocationCode: 'MELACHINTHAMANI_TRICHY_IN',
  whatsappUrl:
    'https://wa.me/919994967655?text=Hi%20RiverBird%2C%20I%20would%20like%20a%20quick%20response%20from%20your%20team.',
  mapsEmbedUrl: '',
  mapsUrl: ''
};

/** Pin aligned with Google Business Profile (Place ID). */
const RIVERBIRD_MAP = {
  lat: 10.835896,
  lng: 78.690229,
  zoom: 18,
  /** Official Maps embed (place card + correct â€œOpen in Mapsâ€ target). */
  embedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3918.678520222997!2d78.68761557504281!3d10.835895589316477!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baaf5cf17277963%3A0xb6d3a96e4390a34!2sRiverbird.in%20%7C%20Digital%20Marketing%20Agency!5e0!3m2!1sen!2sin!4v1790852215501!5m2!1sen!2sin',
  /** Legacy @-coords URL (fallback only â€” prefer Place ID links). */
  mapsPlaceUrl:
    'https://www.google.com/maps/place/Riverbird.in+%7C+Digital+Marketing+Agency/@10.8358956,78.6902292,17z/data=!4m6!3m5!1s0x3baaf5cf17277963:0xb6d3a96e4390a34!8m2!3d10.8358956!4d78.6902292'
};

const RIVERBIRD_GBP = {
  placeId: 'ChIJY3knF8_1qjsRNAo55JY6bQs',
  /** Name shown on Google Business Profile (for map links & embed label). */
  mapsListingName: 'Riverbird.in | Digital Marketing Agency',
  mapsUrl: '',
  /** Footer line under stars, e.g. "15+" â†’ "Based on 15+ reviews" */
  footerReviewCountDisplay: '15+'
};

/**
 * Opens the full Google Business Profile place card (address, hours, reviews)
 * instead of a bare map pin / â€œAdd a labelâ€ view.
 * @see https://developers.google.com/maps/documentation/urls/get-started
 */
function getRiverbirdMapsPlacePageUrl() {
  const placeId = (RIVERBIRD_GBP.placeId || '').trim();
  const listingQuery = encodeURIComponent(
    RIVERBIRD_GBP.mapsListingName || RIVERBIRD_CONTACT.businessName || 'Riverbird.in'
  );

  if (placeId) {
    return `https://www.google.com/maps/search/?api=1&query=${listingQuery}&query_place_id=${encodeURIComponent(placeId)}`;
  }

  return RIVERBIRD_MAP.mapsPlaceUrl || `https://www.google.com/maps/search/?api=1&query=${listingQuery}`;
}

/** Google Reviews badge â€” same verified GBP place card as â€œView on Google Mapsâ€. */
function getRiverbirdGbpBadgeHref() {
  return getRiverbirdMapsPlacePageUrl();
}

function getRiverbirdMapsUrls() {
  const mapsEmbedUrl = RIVERBIRD_MAP.embedUrl;
  const mapsUrl = getRiverbirdMapsPlacePageUrl();
  return { mapsEmbedUrl, mapsUrl };
}

Object.assign(RIVERBIRD_CONTACT, getRiverbirdMapsUrls());
RIVERBIRD_GBP.mapsUrl = RIVERBIRD_CONTACT.mapsUrl;

function withCanonicalGbpMapsUrl(stats) {
  if (!stats) return null;
  return { ...stats, url: getRiverbirdGbpBadgeHref() };
}

function getDefaultGbpBadgeStats() {
  const custom = (RIVERBIRD_GBP.footerReviewCountDisplay || '').trim();
  const countFromDisplay = custom ? parseInt(custom.replace(/\D/g, ''), 10) : NaN;

  return {
    rating: 5,
    count: Number.isFinite(countFromDisplay) ? countFromDisplay : 15,
    url: getRiverbirdGbpBadgeHref()
  };
}

const RIVERBIRD_SOCIAL = {
  facebook: 'https://www.facebook.com/profile.php?id=61559792591988',
  instagram: 'https://instagram.com/riverbird.in',
  linkedin: 'https://www.linkedin.com/company/riverbird-in/',
  youtube: 'https://www.youtube.com/@RiverBirddotin'
};

const RIVERBIRD_CAREER_DEPTS = ['it', 'marketing', 'internship'];

function clearGrwWidgetLocalCache() {
  try {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (key.includes('grw') || key.includes(GOOGLE_REVIEWS_WIDGET_UUID)) {
        localStorage.removeItem(key);
      }
    }
  } catch (e) {
    /* ignore private mode */
  }
}

async function fetchGrwWidgetMarkup() {
  const params = new URLSearchParams({
    uuid: GOOGLE_REVIEWS_WIDGET_UUID,
    template: '10',
    lang: 'en',
    theme: 'light',
    _t: String(Date.now())
  });

  const response = await fetch(`https://grwapi.net/api/widget?${params.toString()}`, {
    cache: 'no-store',
    credentials: 'omit'
  });

  if (!response.ok) return null;

  const payload = await response.json();
  if (payload && payload.code === 200 && payload.message) {
    return payload.message;
  }

  return null;
}

let riverbirdSecretsPromise = null;

function ensureRiverbirdSecrets() {
  if (window.RIVERBIRD_SECRETS) {
    return Promise.resolve(window.RIVERBIRD_SECRETS);
  }
  if (riverbirdSecretsPromise) {
    return riverbirdSecretsPromise;
  }
  riverbirdSecretsPromise = new Promise((resolve) => {
    const existing = document.querySelector('script[data-riverbird-secrets]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.RIVERBIRD_SECRETS || {}), { once: true });
      existing.addEventListener('error', () => resolve({}), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = resolvePath('assets/js/config.secrets.js');
    script.async = true;
    script.dataset.riverbirdSecrets = 'true';
    script.onload = () => resolve(window.RIVERBIRD_SECRETS || {});
    script.onerror = () => resolve({});
    document.head.appendChild(script);
  });
  return riverbirdSecretsPromise;
}

function getPlacesApiKey() {
  return (window.RIVERBIRD_SECRETS?.placesApiKey || '').trim();
}

let googleMapsLoaderPromise = null;

function loadGoogleMapsApi(apiKey) {
  if (window.google?.maps?.importLibrary) {
    return Promise.resolve();
  }
  if (googleMapsLoaderPromise) {
    return googleMapsLoaderPromise;
  }

  googleMapsLoaderPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-riverbird-gmaps]');
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Maps JS failed')), { once: true });
      return;
    }

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&loading=async&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.riverbirdGmaps = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Maps JS failed'));
    document.head.appendChild(script);
  });

  return googleMapsLoaderPromise;
}

async function fetchLiveGbpStatsFromMapsJs(apiKey, placeId) {
  try {
    await loadGoogleMapsApi(apiKey);
    const { Place } = await google.maps.importLibrary('places');
    const place = new Place({ id: placeId });
    await place.fetchFields({ fields: ['rating', 'userRatingCount', 'googleMapsURI'] });

    if (typeof place.userRatingCount !== 'number') {
      return null;
    }

    return {
      rating: typeof place.rating === 'number' ? place.rating : 5,
      count: place.userRatingCount,
      url: place.googleMapsURI || RIVERBIRD_GBP.mapsUrl
    };
  } catch (e) {
    return null;
  }
}

async function fetchLiveGbpStatsFromPlacesRest(apiKey, placeId) {
  try {
    const response = await fetch(`https://places.googleapis.com/v1/places/${placeId}`, {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri'
      }
    });

    if (!response.ok) return null;

    const data = await response.json();
    if (typeof data.userRatingCount !== 'number') return null;

    return {
      rating: typeof data.rating === 'number' ? data.rating : 5,
      count: data.userRatingCount,
      url: data.googleMapsUri || RIVERBIRD_GBP.mapsUrl
    };
  } catch (e) {
    return null;
  }
}

/** Live rating + count from Google (Maps JS in browser; REST is a fallback). */
async function fetchLiveGbpStatsFromGoogle() {
  await ensureRiverbirdSecrets();
  const apiKey = getPlacesApiKey();
  const placeId = (RIVERBIRD_GBP.placeId || '').trim();

  if (!apiKey || !placeId) {
    return null;
  }

  const mapsJsStats = await fetchLiveGbpStatsFromMapsJs(apiKey, placeId);
  if (mapsJsStats) {
    return mapsJsStats;
  }

  return fetchLiveGbpStatsFromPlacesRest(apiKey, placeId);
}

/** Read rating/count from review-widget API HTML (data source only; we render our own badge). */
function parseGrwWidgetStats(widgetHtml) {
  if (!widgetHtml) return null;

  const countMatch = widgetHtml.match(/Based on\s+(\d+)\s+reviews?/i);
  if (!countMatch) return null;

  const count = parseInt(countMatch[1], 10);
  let rating = 5;

  const ratingMatch =
    widgetHtml.match(/class="[^"]*grw-net-text[^"]*"[^>]*>\s*(\d+(?:\.\d+)?)/i) ||
    widgetHtml.match(/class="[^"]*grw[^"]*rating[^"]*"[^>]*>\s*(\d+(?:\.\d+)?)/i);

  if (ratingMatch) {
    rating = parseFloat(ratingMatch[1]);
  }

  return {
    rating: Number.isFinite(rating) ? rating : 5,
    count,
    url: getRiverbirdGbpBadgeHref()
  };
}

function resolveFooterGbpStats(placesStats, widgetHtml) {
  if (placesStats) {
    return placesStats;
  }
  return parseGrwWidgetStats(widgetHtml);
}

function formatFooterReviewCountLine(stats) {
  const custom = (RIVERBIRD_GBP.footerReviewCountDisplay || '').trim();
  if (custom) {
    return `Based on ${custom} reviews`;
  }
  if (stats.count === 1) {
    return 'Based on 1 review';
  }
  return `Based on ${stats.count} reviews`;
}

/** SVG stars avoid UTF-8 star (★) mojibake when JS is served without UTF-8. */
function buildGbpStarsMarkup(rating) {
  const starSvg =
    '<svg class="rb-gbp-badge__star" width="13" height="13" viewBox="0 0 20 20" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M10 1.6l2.39 4.84 5.34.78-3.86 3.76.91 5.32L10 14.9l-4.78 2.2.91-5.32-3.86-3.76 5.34-.78L10 1.6z"/></svg>';
  const filled = Math.min(5, Math.max(0, Math.round(Number(rating) || 5)));
  return `<span class="rb-gbp-badge__stars">${starSvg.repeat(filled)}</span>`;
}

function buildFallbackGbpBadge(stats) {
  const ratingText = stats.rating.toFixed(1);
  const reviewLabel = formatFooterReviewCountLine(stats);
  const mapsHref = getRiverbirdGbpBadgeHref();

  return `
    <a class="rb-gbp-badge" href="${mapsHref}" target="_blank" rel="noopener noreferrer" aria-label="View Riverbird on Google â€” office location and reviews">
      <span class="rb-gbp-badge__logo" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
      </span>
      <span class="rb-gbp-badge__body">
        <span class="rb-gbp-badge__title">Google Reviews</span>
        <span class="rb-gbp-badge__rating-row" aria-label="${ratingText} out of 5 stars">
          <strong class="rb-gbp-badge__rating">${ratingText}</strong>
          ${buildGbpStarsMarkup(stats.rating)}
        </span>
        <span class="rb-gbp-badge__count">${reviewLabel}</span>
      </span>
    </a>
  `;
}

async function loadFooterGoogleReviews() {
  const mount = document.getElementById('google-review-widget-mount');
  if (!mount) return;

  clearGrwWidgetLocalCache();

  const [placesStats, widgetHtml] = await Promise.all([
    fetchLiveGbpStatsFromGoogle(),
    fetchGrwWidgetMarkup()
  ]);

  const displayStats =
    withCanonicalGbpMapsUrl(resolveFooterGbpStats(placesStats, widgetHtml)) || getDefaultGbpBadgeStats();

  mount.innerHTML = buildFallbackGbpBadge(displayStats);
}

let reviewWidgetRefreshTimer = null;

function initReviewWidget() {
  loadFooterGoogleReviews();

  if (reviewWidgetRefreshTimer) {
    clearInterval(reviewWidgetRefreshTimer);
  }

  reviewWidgetRefreshTimer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      loadFooterGoogleReviews();
    }
  }, 5 * 60 * 1000);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      loadFooterGoogleReviews();
    }
  });
}

function getNavbarHTML() {
  const logoUrl = resolvePath('assets/img/Logo-with-Text-copy.png');
  const homeUrl = resolvePath('index.html');
  const companyUrl = resolvePath('about-us.html');
  const mktUrl = resolvePath('digital-marketing.html');
  const devUrl = resolvePath('development-solution.html');
  const staffingUrl = resolvePath('staffing-solutions.html');
  const productUrl = resolvePath('products.html');
  const careersUrl = resolvePath('careers.html');
  const contactUrl = resolvePath('contact.html');
  const blogUrl = resolvePath('blog.html');

  return `
    <header class="header" id="main-header">
      <div class="container header__container">
        
        <a href="${homeUrl}" class="header__logo">
          <img src="${logoUrl}" alt="Riverbird Logo" />
        </a>

        <nav class="nav">
          <ul class="nav__list">
            <li class="nav__item nav__item--has-dropdown">
              <span class="nav__link nav__link--label" tabindex="0" role="button" aria-haspopup="true" aria-label="Company menu">
                Company
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
              <div class="dropdown-menu">
                <ul class="dropdown-menu__list">
                  <li>
                    <a href="${companyUrl}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">About Us</span>
                      <span class="dropdown-menu__item-desc">Our mission, leadership, and story.</span>
                    </a>
                  </li>
                  <li>
                    <a href="${blogUrl}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Blog</span>
                      <span class="dropdown-menu__item-desc">Latest insights on technology and design.</span>
                    </a>
                  </li>
                </ul>
              </div>
            </li>
 
            <li class="nav__item nav__item--has-dropdown">
              <a href="${devUrl}" class="nav__link" tabindex="0">
                Development Solutions
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </a>
              <div class="dropdown-menu">
                <ul class="dropdown-menu__list">
                  <li>
                    <a href="${resolvePath('software-solution.html')}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Software Development</span>
                      <span class="dropdown-menu__item-desc">Enterprise database and custom scripting builds.</span>
                    </a>
                  </li>
                  <li>
                    <a href="${resolvePath('web-development.html')}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Web Development</span>
                      <span class="dropdown-menu__item-desc">High-performance reactive interfaces and SPAs.</span>
                    </a>
                  </li>
                  <li>
                    <a href="${resolvePath('application-development.html')}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Application Development</span>
                      <span class="dropdown-menu__item-desc">Modern iOS, Android, and cross-platform builds.</span>
                    </a>
                  </li>
                </ul>
              </div>
            </li>
 
            <li class="nav__item nav__item--has-dropdown">
              <a href="${mktUrl}" class="nav__link" tabindex="0">
                Digital Marketing
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </a>
              <div class="mega-menu">
                
                <div>
                  <h3 class="mega-menu__column-title">Organic Growth</h3>
                  <ul class="mega-menu__list">
                  <li>
                      <a href="${resolvePath('social-media-marketing.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Social Media Marketing</span>
                        <span class="mega-menu__item-desc">Content and channel strategies that convert.</span>
                      </a>
                    </li>  
                  
                  <li>
                      <a href="${resolvePath('personal-branding.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Personal Branding</span>
                        <span class="mega-menu__item-desc">Authority design for executives and founders.</span>
                      </a>
                    </li>
                    <li>
                      <a href="${resolvePath('influencer-marketing.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Influencer Marketing</span>
                        <span class="mega-menu__item-desc">Strategic partnerships with target creators.</span>
                      </a>
                    </li>
                    
                  </ul>
                </div>
 
                <div>
                  <h3 class="mega-menu__column-title">Performance</h3>
                  <ul class="mega-menu__list">
                    <li>
                      <a href="${resolvePath('search-engine-optimization.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">SEO (Google Ranking)</span>
                        <span class="mega-menu__item-desc">Technical search rankings & audit pipelines.</span>
                      </a>
                    </li>
                    <li>
                      <a href="${resolvePath('lead-generation.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Lead Generation System</span>
                        <span class="mega-menu__item-desc">Qualified pipelines for sales outreach.</span>
                      </a>
                    </li>
                    <li>
                      <a href="${resolvePath('google-and-meta-ads.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Paid Ads (Meta & Google)</span>
                        <span class="mega-menu__item-desc">ROI campaigns across Search and Social.</span>
                      </a>
                    </li>
                    
                  </ul>
                </div>
 
                <div>
                  <h3 class="mega-menu__column-title">Creatives</h3>
                  <ul class="mega-menu__list">
                    <li>
                      <a href="${resolvePath('video-production-services.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Video Production</span>
                        <span class="mega-menu__item-desc">High-quality editing and corporate media.</span>
                      </a>
                    </li>
                    <li>
                      <a href="${resolvePath('graphic-design-services.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Graphic Design</span>
                        <span class="mega-menu__item-desc">Professional branding and high-end vectors.</span>
                      </a>
                    </li>
                    
                    <li>
                      <a href="${resolvePath('branding-services.html')}" class="mega-menu__link">
                        <span class="mega-menu__item-title">Brand Identity</span>
                        <span class="mega-menu__item-desc">Logo, typography, and voice manuals.</span>
                      </a>
                    </li>
                    
                  </ul>
                </div>
              </div>
            </li>
 
            <li class="nav__item nav__item--has-dropdown">
              <a href="${staffingUrl}" class="nav__link" tabindex="0">
                Staffing Solutions
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </a>
              <div class="dropdown-menu">
                <ul class="dropdown-menu__list">
                  <li>
                    <a href="${resolvePath('talent-management.html')}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Talent Management</span>
                      <span class="dropdown-menu__item-desc">Corporate HR growth scorecards.</span>
                    </a>
                  </li>
                  <li>
                    <a href="${resolvePath('hire-talent.html')}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Hire Talents</span>
                      <span class="dropdown-menu__item-desc">Vetted engineering and UI specialists.</span>
                    </a>
                  </li>
                  <li>
                    <a href="${resolvePath('hr-services.html')}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">HR Solutions</span>
                      <span class="dropdown-menu__item-desc">High volume operations staffing pools.</span>
                    </a>
                  </li>
                </ul>
              </div>
            </li>
             
            <li class="nav__item nav__item--has-dropdown">
              <a href="${productUrl}" class="nav__link" tabindex="0">
                Product
                <svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </a>
              <div class="dropdown-menu">
                <ul class="dropdown-menu__list">
                  <li>
                    <a href="${productUrl}" class="dropdown-menu__link">
                      <span class="dropdown-menu__item-title">Fashyfi (Quick Commerce)</span>
                      <span class="dropdown-menu__item-desc">Our ultra-fast quick commerce platform.</span>
                    </a>
                  </li>
                </ul>
              </div>
            </li>
 
            <li class="nav__item">
              <a href="${careersUrl}" class="nav__link">Careers</a>
            </li>

            <li class="nav__item">
              <a href="${contactUrl}" class="nav__link">Contact</a>
            </li>
          </ul>
        </nav>

        <div class="header__actions">
          <a href="${contactUrl}" class="btn btn--primary btn--sm magnetic-btn" data-nav="contact">Get in Touch</a>
          
          <div class="mobile-toggle" id="mobile-toggle-btn" role="button" aria-label="Toggle menu" tabindex="0">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>
      </div>
    </header>

    <div class="mobile-menu" id="mobile-menu-drawer">
      <nav class="mobile-menu__nav">
        <div>
          <div class="mobile-menu__link mobile-menu__submenu-toggle" data-toggle="company" role="button" tabindex="0">
            Company
            <svg width="12" height="8" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="mobile-menu__submenu" data-submenu="company">
            <a href="${companyUrl}" class="mobile-menu__sublink">About Us</a>
            <a href="${blogUrl}" class="mobile-menu__sublink">Blog</a>
          </div>
        </div>

        <div>
          <div class="mobile-menu__link mobile-menu__submenu-toggle" data-toggle="dev" role="button" tabindex="0">
            Development Solutions
            <svg width="12" height="8" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="mobile-menu__submenu" data-submenu="dev">
            <a href="${resolvePath('software-solution.html')}" class="mobile-menu__sublink">Software Development</a>
            <a href="${resolvePath('web-development.html')}" class="mobile-menu__sublink">Web Development</a>
            <a href="${resolvePath('application-development.html')}" class="mobile-menu__sublink">Application Development</a>
          </div>
        </div>

        <div>
          <div class="mobile-menu__link mobile-menu__submenu-toggle" data-toggle="marketing" role="button" tabindex="0">
            Digital Marketing
            <svg width="12" height="8" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="mobile-menu__submenu" data-submenu="marketing">
            <a href="${resolvePath('social-media-marketing.html')}" class="mobile-menu__sublink">Social Media Marketing</a>
            <a href="${resolvePath('personal-branding.html')}" class="mobile-menu__sublink">Personal Branding</a>
            <a href="${resolvePath('influencer-marketing.html')}" class="mobile-menu__sublink">Influencer Marketing</a>
            <a href="${resolvePath('search-engine-optimization.html')}" class="mobile-menu__sublink">SEO (Google Ranking)</a>
            <a href="${resolvePath('lead-generation.html')}" class="mobile-menu__sublink">Lead Generation System</a>
            <a href="${resolvePath('google-and-meta-ads.html')}" class="mobile-menu__sublink">Paid Ads (Meta & Google)</a>
            <a href="${resolvePath('video-production-services.html')}" class="mobile-menu__sublink">Video Production</a>
            <a href="${resolvePath('graphic-design-services.html')}" class="mobile-menu__sublink">Graphic Design</a>
            <a href="${resolvePath('branding-services.html')}" class="mobile-menu__sublink">Brand Identity</a>
            
          </div>
        </div>

        <div>
          <div class="mobile-menu__link mobile-menu__submenu-toggle" data-toggle="staffing" role="button" tabindex="0">
            Staffing Solutions
            <svg width="12" height="8" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="mobile-menu__submenu" data-submenu="staffing">
            <a href="${resolvePath('talent-management.html')}" class="mobile-menu__sublink">Talent Management</a>
            <a href="${resolvePath('hire-talent.html')}" class="mobile-menu__sublink">Hire Talents</a>
            <a href="${resolvePath('hr-services.html')}" class="mobile-menu__sublink">HR Solutions</a>
          </div>
        </div>

        <div>
          <div class="mobile-menu__link mobile-menu__submenu-toggle" data-toggle="product" role="button" tabindex="0">
            Product
            <svg width="12" height="8" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div class="mobile-menu__submenu" data-submenu="product">
            <a href="${productUrl}" class="mobile-menu__sublink">Fashyfi (Quick Commerce)</a>
          </div>
        </div>

        <a href="${careersUrl}" class="mobile-menu__link">Careers</a>

        <a href="${contactUrl}" class="mobile-menu__link">Contact</a>
      </nav>
    </div>
  `;
}

function getFooterHTML() {
  const bookingUrl = resolvePath('booking.html');
  const homeUrl = resolvePath('index.html');
  const companyUrl = resolvePath('about-us.html');
  const blogUrl = resolvePath('blog.html');
  const devUrl = resolvePath('development-solution.html');
  const mktUrl = resolvePath('digital-marketing.html');
  const staffingUrl = resolvePath('staffing-solutions.html');
  const careersUrl = resolvePath('careers.html');
  const contactUrl = resolvePath('contact.html');

  return `
    <footer class="footer py-2xl">
      <div class="container">
        
        <div class="footer__grid">
          
          <div class="footer__col footer__col--brand">
            <a href="${homeUrl}" class="footer__logo">
              <img src="${resolvePath('assets/img/Logo-with-Text-copy.png')}" alt="RiverBird Logo" />
            </a>
            <div id="google-review-widget-mount" class="footer-google-reviews" aria-label="Google reviews rating"></div>
            <p class="footer__address">${RIVERBIRD_CONTACT.addressHtml}</p>
            <p class="footer__gstin">GSTIN: 33AAPCR8973F1ZT</p>
            <p class="footer__social-label">Social links</p>
            <div class="footer__socials">
              <a href="${RIVERBIRD_SOCIAL.instagram}" class="footer__social-link" target="_blank" rel="noopener noreferrer" aria-label="Instagram"> 
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
	              <path d="M0 0h24v24H0z" fill="none" />
	              <path fill="currentColor" d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3" />
              </svg>

              </a>
              <a href="${RIVERBIRD_SOCIAL.linkedin}" class="footer__social-link" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                
                <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
	                <path d="M0 0h24v24H0z" fill="none" />
                	<path fill="currentColor" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z" />
                </svg>
              </a>
              <a href="${getFacebookUrl()}" class="footer__social-link" target="_blank" rel="noopener noreferrer" aria-label="Facebook">

                <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24">
	                <path d="M0 0h24v24H0z" fill="none" />
	                <path fill="currentColor" d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4z" />
                </svg>

              </a>
              <a href="${RIVERBIRD_SOCIAL.youtube}" class="footer__social-link" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <svg xmlns="http://www.w3.org/2000/svg" width="1.5em" height="1.5em" viewBox="0 0 24 24">
	                <path d="M0 0h24v24H0z" fill="none" />
	                <path fill="none" stroke="currentColor" stroke-dasharray="60" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5c9 0 9 0 9 7c0 7 0 7 -9 7c-9 0 -9 0 -9 -7c0 -7 0 -7 9 -7Z">
		              <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.6s" values="60;0" />
	              </path>
	              <path fill="currentColor" d="M10 8.5l6 3.5l-6 3.5Z" opacity="0">
	              	<set fill="freeze" attributeName="opacity" begin="0.6s" to="1" />
	              	<animate fill="freeze" attributeName="d" begin="0.6s" dur="0.2s" values="M12 11l0 1l0 1Z;M10 8.5l6 3.5l-6 3.5Z" />
	              </path>
              </svg>
              </a>
            </div>
          </div>

          <div class="footer__col footer__col--stack">
            <div class="footer__block">
              <h4 class="footer__section-title"><a href="${devUrl}">Development Solutions</a></h4>
              <ul class="footer__list">
                <li><a href="${resolvePath('software-solution.html')}" class="footer__link">Software development</a></li>
                <li><a href="${resolvePath('web-development.html')}" class="footer__link">Web development</a></li>
                <li><a href="${resolvePath('application-development.html')}" class="footer__link">Application Development</a></li>
              </ul>
            </div>
            <div class="footer__block">
              <h4 class="footer__section-title"><a href="${mktUrl}">Marketing Solutions</a></h4>
              <ul class="footer__list">
                <li><a href="${resolvePath('social-media-marketing.html')}" class="footer__link">Social media marketing</a></li>
                <li><a href="${resolvePath('personal-branding.html')}" class="footer__link">Personal branding</a></li>
                <li><a href="${resolvePath('search-engine-optimization.html')}" class="footer__link">SEO (Search engine optimization)</a></li>
                <li><a href="${resolvePath('google-and-meta-ads.html')}" class="footer__link">Paid Ads (Meta &amp; Google)</a></li>
                <li><a href="${resolvePath('lead-generation.html')}" class="footer__link">Lead Generation</a></li>
              </ul>
            </div>
          </div>

          <div class="footer__col footer__col--stack">
            <div class="footer__block">
              <h4 class="footer__section-title"><a href="${resolvePath('branding-services.html')}">Branding</a></h4>
              <ul class="footer__list">
                <li><a href="${resolvePath('branding-services.html')}" class="footer__link">Brand identity</a></li>
                <li><a href="${resolvePath('influencer-marketing.html')}" class="footer__link">Influencer marketing</a></li>
                <li><a href="${resolvePath('graphic-design-services.html')}" class="footer__link">Graphic design</a></li>
                <li><a href="${resolvePath('video-production-services.html')}" class="footer__link">Video production</a></li>
              </ul>
            </div>
            <div class="footer__block">
              <h4 class="footer__section-title"><a href="${staffingUrl}">Staffing Solutions</a></h4>
              <ul class="footer__list">
                <li><a href="${resolvePath('talent-management.html')}" class="footer__link">Talent Management</a></li>
                <li><a href="${resolvePath('hire-talent.html')}" class="footer__link">Hire Talents</a></li>
                <li><a href="${resolvePath('hr-services.html')}" class="footer__link">HR Solutions</a></li>
              </ul>
            </div>
          </div>

          <div class="footer__col footer__col--meta">
            <div class="footer__block">
              <h4 class="footer__section-title">Company</h4>
              <ul class="footer__list">
                <li><a href="${companyUrl}" class="footer__link">About</a></li>
                <li><a href="${careersUrl}" class="footer__link">Career</a></li>
                <li><a href="${bookingUrl}" class="footer__link">Book a Consultation</a></li>
                <li><a href="${blogUrl}" class="footer__link">Blog</a></li>
                <li><a href="${resolvePath('testimonials.html')}" class="footer__link">Testimonials</a></li>
              </ul>
            </div>
            <div class="footer__block">
              <h4 class="footer__section-title">Contact Us</h4>
              <ul class="footer__list footer__list--plain">
                <li><a href="tel:${RIVERBIRD_CONTACT.phoneTel}" class="footer__link">${RIVERBIRD_CONTACT.phoneDisplay}</a></li>
                <li><a href="mailto:${RIVERBIRD_CONTACT.email}" class="footer__link">${RIVERBIRD_CONTACT.email}</a></li>
              </ul>
            </div>
            <div class="footer__block">
              <h4 class="footer__section-title">News</h4>
              <div class="footer__newsletter">
                <p class="footer__newsletter-desc">Industry insights and Riverbird updates.</p>
                <form class="footer__newsletter-form" id="newsletter-form">
                  <input type="email" placeholder="Enter your email" class="footer__newsletter-input" required aria-label="Email Address" />
                  <button type="submit" class="footer__newsletter-btn">Submit</button>
                </form>
              </div>
            </div>
          </div>
        </div>
        
        <div class="footer__bottom">
          <p class="footer__copyright">&copy; ${new Date().getFullYear()} Riverbird. All rights reserved.</p>
          <div class="footer__legal">
            <a href="${resolvePath('privacy-policy.html')}" class="footer__legal-link">Privacy Policy</a>
            <a href="${resolvePath('terms-of-service.html')}" class="footer__legal-link">Terms of Service</a>
            <a href="${resolvePath('refund-policy.html')}" class="footer__legal-link">Refund and Cancellation Policy</a>
          </div>
        </div>
      </div>
    </footer>
  `;
}

function bindNavbarEvents() {
  const header = document.getElementById('main-header');
  const toggleBtn = document.getElementById('mobile-toggle-btn');
  const drawer = document.getElementById('mobile-menu-drawer');

  if (!header) return;

  const logoImg = header.querySelector('.header__logo img');
  document.querySelector('main > section:first-of-type');

  const setLogo = (state) => {
    if (!logoImg) return;
    // Always use the logo with text, no switching needed
    logoImg.src = resolvePath('assets/img/Logo-with-Text-copy.png');
  };

  {
    setLogo();
  }

  let headerScrollRaf = 0;
  const updateHeaderScrollState = () => {
    headerScrollRaf = 0;
    header.classList.toggle('header--scrolled', window.scrollY > 16);
  };

  updateHeaderScrollState();

  window.addEventListener(
    'scroll',
    () => {
      if (headerScrollRaf) return;
      headerScrollRaf = requestAnimationFrame(updateHeaderScrollState);
    },
    { passive: true }
  );

  // Keep desktop dropdowns open while the cursor moves from the label or arrow into the submenu.
  const navItems = header.querySelectorAll('.nav__item--has-dropdown');

  navItems.forEach(item => {
    const menu = item.querySelector('.dropdown-menu, .mega-menu');
    if (!menu) return;
    let closeTimeout;

    item.addEventListener('mouseenter', () => {
      clearTimeout(closeTimeout);
      item.classList.add('is-menu-open');
    });

    item.addEventListener('mouseleave', () => {
      closeTimeout = setTimeout(() => {
        item.classList.remove('is-menu-open');
      }, 220);
    });
  });

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener('click', () => {
      toggleBtn.classList.toggle('mobile-toggle--active');
      drawer.classList.toggle('mobile-menu--open');
      document.body.classList.toggle('no-scroll');
    });

    drawer.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        toggleBtn.classList.remove('mobile-toggle--active');
        drawer.classList.remove('mobile-menu--open');
        document.body.classList.remove('no-scroll');
      });
    });
  }

  if (drawer) {
    drawer.querySelectorAll('.mobile-menu__submenu-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const submenuName = btn.getAttribute('data-toggle');
        const submenu = drawer.querySelector(`[data-submenu="${submenuName}"]`);
        if (submenu) {
          btn.classList.toggle('mobile-menu__submenu-toggle--active');
          submenu.classList.toggle('mobile-menu__submenu--open');
        }
      });
    });
  }
}

function bindFooterEvents() {
  const form = document.getElementById('newsletter-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('.footer__newsletter-input');
      const email = input.value.trim();
      if (email) {
        const originalPlaceholder = input.placeholder;
        input.value = '';
        input.placeholder = 'Subscribed successfully!';
        input.disabled = true;
        input.classList.add('footer__newsletter-input--success');
        setTimeout(() => {
          input.placeholder = originalPlaceholder;
          input.disabled = false;
          input.classList.remove('footer__newsletter-input--success');
        }, 4000);
      }
    });
  }

  // 3D Parallax Tilt Effect for Footer Avatars
  const avatarCards = document.querySelectorAll('.avatar-card');
  avatarCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const xc = x / rect.width - 0.5;
      const yc = y / rect.height - 0.5;

      const rotateX = -yc * 22; // 22 degrees max rotation
      const rotateY = xc * 22;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;

      // Dynamic shift of internal element layers to highlight 3D parallax depth
      const tagTop = card.querySelector('.avatar-tag--top');
      const tagBottom = card.querySelector('.avatar-tag--bottom');
      const icon = card.querySelector('.avatar-sphere__icon');

      if (tagTop) tagTop.style.transform = `translateZ(45px) translate(${-xc * 12}px, ${-yc * 12}px)`;
      if (tagBottom) tagBottom.style.transform = `translateZ(45px) translate(${-xc * 12}px, ${-yc * 12}px)`;
      if (icon) icon.style.transform = `translateZ(35px) translate(${xc * 8}px, ${yc * 8}px) scale(1.1)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';

      const tagTop = card.querySelector('.avatar-tag--top');
      const tagBottom = card.querySelector('.avatar-tag--bottom');
      const icon = card.querySelector('.avatar-sphere__icon');

      if (tagTop) tagTop.style.transform = 'translateZ(30px) translate(0, 0)';
      if (tagBottom) tagBottom.style.transform = 'translateZ(30px) translate(0, 0)';
      if (icon) icon.style.transform = 'translateZ(20px) translate(0, 0) scale(1)';
    });
  });
}

function highlightActiveNav() {
  const pageName = document.body.getAttribute('data-page');
  if (!pageName) return;

  document.querySelectorAll('[data-nav]').forEach(el => {
    if (el.getAttribute('data-nav') === pageName) {
      if (el.classList.contains('nav__link')) {
        el.classList.add('nav__link--active');
      }
    } else {
      el.classList.remove('nav__link--active');
    }
  });
}

/* === Adobe After Effects HUD Injector & Controller === */
function initHUDOverlay() {
  // Disabled square box corners and grid HUD overlay elements for clean UI
  return;
}

function initTimecodeCounter() {
  const tcElement = document.querySelector('.ae-hud-timecode');
  if (!tcElement) return;
  let frame = 0;
  let sec = 15;
  let min = 3;
  let hr = 0;
  setInterval(() => {
    frame++;
    if (frame >= 24) {
      frame = 0;
      sec++;
      if (sec >= 60) {
        sec = 0;
        min++;
        if (min >= 60) {
          min = 0;
          hr++;
        }
      }
    }
    const pad = (n) => String(n).padStart(2, '0');
    tcElement.textContent = `TC: ${pad(hr)}:${pad(min)}:${pad(sec)}:${pad(frame)}`;
  }, 1000 / 24);
}

function initMouseCoordinatesHUD() {
  const coords = document.querySelector('.ae-mouse-coords');
  const xText = document.querySelector('.ae-mouse-coords__x');
  const yText = document.querySelector('.ae-mouse-coords__y');
  if (!coords) return;

  let mouseX = 0, mouseY = 0;
  let curX = 0, curY = 0;
  let isMouseActive = false;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    isMouseActive = true;
    coords.style.opacity = '0.6';
  });

  document.addEventListener('mouseleave', () => {
    coords.style.opacity = '0';
    isMouseActive = false;
  });

  function update() {
    if (isMouseActive) {
      curX += (mouseX - curX) * 0.12;
      curY += (mouseY - curY) * 0.12;

      coords.style.left = `${curX + 18}px`;
      coords.style.top = `${curY + 18}px`;

      if (xText && yText) {
        xText.textContent = `X: ${Math.round(mouseX)}`;
        yText.textContent = `Y: ${Math.round(mouseY)}`;
      }
    }
    requestAnimationFrame(update);
  }
  update();
}

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('reveal--visible');

      if (shouldRunHeavyEffects() && document.body.getAttribute('data-page') !== 'digital-marketing') {
        const headings = entry.target.querySelectorAll('h1, h2, .h1, .h2');
        headings.forEach(h => scrambleText(h));
      }

      revealObserver.unobserve(entry.target);
    }
  });
}, {
  root: null,
  rootMargin: '0px',
  threshold: 0.1
});

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const target = entry.target;
      const targetNum = parseInt(target.getAttribute('data-target'), 10);
      if (isNaN(targetNum)) return;

      const duration = 1500;
      let start = 0;
      const stepTime = Math.max(Math.floor(duration / targetNum), 15);

      const timer = setInterval(() => {
        start += 1;
        target.textContent = start;
        if (start >= targetNum) {
          target.textContent = targetNum;
          clearInterval(timer);
        }
      }, stepTime);

      counterObserver.unobserve(target);
    }
  });
}, { threshold: 0.2 });

function isLightPerformancePage() {
  const page = document.body.getAttribute('data-page');
  return page === 'contact' || page === 'legal' || page === 'error';
}

function initApplicationEcosystem() {
  document.querySelectorAll('.application-ecosystem-stage').forEach((stage) => {
    const cards = stage.querySelectorAll('[data-application-card]');

    const activateCard = (card) => {
      const applicationType = card.getAttribute('data-application-card');
      if (applicationType) stage.setAttribute('data-active', applicationType);
    };

    const clearActiveCard = () => {
      stage.removeAttribute('data-active');
    };

    cards.forEach((card) => {
      card.addEventListener('mouseenter', () => activateCard(card));
      card.addEventListener('focus', () => activateCard(card));
    });

    stage.addEventListener('mouseleave', clearActiveCard);
    stage.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!stage.contains(document.activeElement)) clearActiveCard();
      });
    });
  });
}

function initApplicationComparison() {
  document.querySelectorAll('[data-compare-side]').forEach((side) => {
    const features = side.querySelectorAll('[data-compare-feature]');

    const activateFeature = (feature) => {
      const featureIndex = feature.getAttribute('data-compare-feature');
      if (!featureIndex) return;
      side.setAttribute('data-feature-active', 'true');
      side.setAttribute('data-highlight', featureIndex);
    };

    const clearFeature = () => {
      side.removeAttribute('data-feature-active');
      side.removeAttribute('data-highlight');
    };

    features.forEach((feature) => {
      feature.addEventListener('mouseenter', () => activateFeature(feature));
      feature.addEventListener('focus', () => activateFeature(feature));
    });

    side.addEventListener('mouseleave', clearFeature);
    side.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!side.contains(document.activeElement)) clearFeature();
      });
    });
  });
}

function initApplicationResponsiveShowcase() {
  const sections = Array.from(document.querySelectorAll('.application-responsive-section'));
  if (!sections.length) return;

  const stateNames = ['desktop', 'laptop', 'tablet', 'mobile'];
  const frames = [
    { width: 94, height: 390, radius: 14, offsetY: -27, desktop: 1, laptop: 0 },
    { width: 86, height: 350, radius: 14, offsetY: -8, desktop: 0, laptop: 1 },
    { width: 58, height: 425, radius: 25, offsetY: 0, desktop: 0, laptop: 0 },
    { width: 36, height: 450, radius: 38, offsetY: 0, desktop: 0, laptop: 0 }
  ];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mobileLayout = window.matchMedia('(max-width: 767px)');
  const transitionEnd = 0.82;
  let frameRequested = false;

  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const lerp = (start, end, amount) => start + (end - start) * amount;
  const ease = (value) => value * value * (3 - (2 * value));

  const setActiveState = (section, stateIndex) => {
    if (section.dataset.responsiveState !== stateNames[stateIndex]) {
      section.dataset.responsiveState = stateNames[stateIndex];
    }

    section.querySelectorAll('[data-responsive-index]').forEach((item, index) => {
      const isActive = index === stateIndex;
      item.classList.toggle('is-active', isActive);
      if (isActive) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
  };

  const applyExactState = (section, stateIndex) => {
    const frame = frames[stateIndex];
    section.style.setProperty('--responsive-device-width', `${frame.width.toFixed(2)}%`);
    section.style.setProperty('--responsive-device-height', `${frame.height.toFixed(2)}px`);
    section.style.setProperty('--responsive-device-radius', `${frame.radius.toFixed(2)}px`);
    section.style.setProperty('--responsive-device-offset-y', `${frame.offsetY.toFixed(2)}px`);
    section.style.setProperty('--responsive-desktop-opacity', frame.desktop.toFixed(2));
    section.style.setProperty('--responsive-laptop-opacity', frame.laptop.toFixed(2));
    setActiveState(section, stateIndex);
  };

  const render = () => {
    frameRequested = false;

    sections.forEach((section) => {
      if (reducedMotion.matches || mobileLayout.matches) return;

      const container = section.querySelector('.application-responsive-container');
      const stage = section.querySelector('.application-responsive-stage');
      if (!container || !stage) return;

      const containerRect = container.getBoundingClientRect();
      const stickyTop = Number.parseFloat(window.getComputedStyle(stage).top) || 0;
      const travel = Math.max(container.offsetHeight - stage.offsetHeight, 1);
      const scrollProgress = clamp((stickyTop - containerRect.top) / travel, 0, 1);
      // Finish the reflow before the sticky range ends, leaving the mobile view visible.
      const progress = clamp(scrollProgress / transitionEnd, 0, 1);
      const scaled = progress * (frames.length - 1);
      const fromIndex = Math.min(Math.floor(scaled), frames.length - 2);
      const toIndex = Math.min(fromIndex + 1, frames.length - 1);
      const localProgress = ease(scaled - fromIndex);
      const from = frames[fromIndex];
      const to = frames[toIndex];

      section.style.setProperty('--responsive-device-width', `${lerp(from.width, to.width, localProgress).toFixed(2)}%`);
      section.style.setProperty('--responsive-device-height', `${lerp(from.height, to.height, localProgress).toFixed(2)}px`);
      section.style.setProperty('--responsive-device-radius', `${lerp(from.radius, to.radius, localProgress).toFixed(2)}px`);
      section.style.setProperty('--responsive-device-offset-y', `${lerp(from.offsetY, to.offsetY, localProgress).toFixed(2)}px`);
      section.style.setProperty('--responsive-desktop-opacity', lerp(from.desktop, to.desktop, localProgress).toFixed(2));
      section.style.setProperty('--responsive-laptop-opacity', lerp(from.laptop, to.laptop, localProgress).toFixed(2));
      setActiveState(section, Math.round(scaled));
    });
  };

  const requestRender = () => {
    if (frameRequested) return;
    frameRequested = true;
    requestAnimationFrame(render);
  };

  sections.forEach((section) => {
    applyExactState(section, mobileLayout.matches ? 3 : 0);
    section.querySelectorAll('[data-responsive-index]').forEach((item) => {
      item.addEventListener('click', () => {
        const stateIndex = Number.parseInt(item.dataset.responsiveIndex, 10);
        if (!Number.isInteger(stateIndex)) return;

        if (reducedMotion.matches || mobileLayout.matches) {
          applyExactState(section, stateIndex);
          return;
        }

        const container = section.querySelector('.application-responsive-container');
        const stage = section.querySelector('.application-responsive-stage');
        if (!container || !stage) return;

        const containerTop = window.scrollY + container.getBoundingClientRect().top;
        const stickyTop = Number.parseFloat(window.getComputedStyle(stage).top) || 0;
        const travel = Math.max(container.offsetHeight - stage.offsetHeight, 1);
        const targetProgress = (stateIndex / (frames.length - 1)) * transitionEnd;
        window.scrollTo({ top: containerTop - stickyTop + (targetProgress * travel), behavior: 'smooth' });
      });
    });
  });

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  reducedMotion.addEventListener('change', () => {
    sections.forEach((section) => applyExactState(section, mobileLayout.matches ? 3 : 0));
    requestRender();
  });
  mobileLayout.addEventListener('change', () => {
    sections.forEach((section) => applyExactState(section, mobileLayout.matches ? 3 : 0));
    requestRender();
  });
  requestRender();
}

function initAppReadMore() {
  document.querySelectorAll('.app-readmore-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const isExpanded = btn.getAttribute('aria-expanded') === 'true';
      const card = btn.closest('.app-lifecycle-card');
      const desc = card ? card.querySelector('.app-lifecycle-card__desc') : btn.previousElementSibling;
      if (!desc) return;
      if (isExpanded) {
        desc.classList.add('is-collapsed');
        btn.setAttribute('aria-expanded', 'false');
        const label = btn.querySelector('.app-readmore-label');
        if (label) label.textContent = 'Read more';
      } else {
        desc.classList.remove('is-collapsed');
        btn.setAttribute('aria-expanded', 'true');
        const label = btn.querySelector('.app-readmore-label');
        if (label) label.textContent = 'Read less';
      }
    });
  });
}

function initDigitalMarketingTestimonials() {
  const wall = document.querySelector('.digital-marketing-page #testimonials .testimonials-masonry');
  if (!wall || wall.dataset.verticalLoop === 'true') return;

  const cards = Array.from(wall.querySelectorAll(':scope > .testimonial-card'));
  if (cards.length < 3) return;

  const groups = [cards.slice(0, 3), cards.slice(3, 6), cards.slice(6)];
  const fragment = document.createDocumentFragment();

  groups.forEach((group, index) => {
    if (!group.length) return;

    const column = document.createElement('div');
    column.className = 'dm-testimonial-column';

    const track = document.createElement('div');
    track.className = `dm-testimonial-track dm-testimonial-track--${index + 1}`;

    const set = document.createElement('div');
    set.className = 'dm-testimonial-set';
    group.forEach((card) => set.appendChild(card));

    const duplicate = set.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    duplicate.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach((element) => {
      element.setAttribute('tabindex', '-1');
    });

    track.append(set, duplicate);
    column.appendChild(track);
    fragment.appendChild(column);
  });

  wall.replaceChildren(fragment);
  wall.classList.add('dm-testimonial-wall');
  wall.dataset.verticalLoop = 'true';
}

function initAnimations() {
  if (!isLightPerformancePage() && shouldRunHeavyEffects()) {
    initCursorGlow();
    initCardTilt();
    initParallax();
    initMouseTrail();
  }

  initScrollProgress();
  if (!isLightPerformancePage()) {
    initSectionIndicators();
  }
  initStaggerAnimations();

  initTechStackScrollReveal();
  initInteractiveWorkflow();
  initHeroScrollAnimation();
  initSoftwareBuildBento();
  initSoftwareScaleStack();
  initSmmChallengesStack();
  initSmmPlatformReadMore();
  initSmmHeroReadMore();
  initSmmHeroVisualHeight();
  initPersonalBrandingHeroReadMore();
  initInfluencerHeroReadMore();
  initSeoHeroReadMore();
  initLeadJourneySlider();
  initLeadInfrastructure();
  bindHeroReadMoreToggle('.lead-hero__more-toggle', '.lead-hero__more-label', 'lead-hero-intro', 'lead-hero-conclusion');
  bindHeroReadMoreToggle('.paid-ads-hero__more-toggle', '.paid-ads-hero__more-label', 'paid-ads-hero-intro', 'paid-ads-hero-conclusion');
  initSeoServiceReadMore();
  initPersonalBrandingServiceReadMore();
  initPersonalBrandingRecognitionScroll();
  initApplicationEcosystem();
  initApplicationComparison();
  initApplicationResponsiveShowcase();
  initAppReadMore();
  scanAndObserve(document.body);
  initMutationObserver();
}

function initCursorGlow() {
  const glow = document.querySelector('.cursor-glow');
  if (!glow) return;
  if (getComputedStyle(glow).display === 'none') return;

  let targetX = -1000, targetY = -1000;
  let currentX = -1000, currentY = -1000;
  let isTicking = false;

  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX;
    targetY = e.clientY;
    if (!isTicking) {
      isTicking = true;
      requestAnimationFrame(updateGlowPosition);
    }
  }, { passive: true });

  function updateGlowPosition() {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;

    glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

    if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
      requestAnimationFrame(updateGlowPosition);
    } else {
      isTicking = false;
    }
  }
}



/* Scrambles only text nodes recursively to avoid breaking nested HTML elements */
function scrambleText(element) {
  if (element.dataset.scrambled === 'true') return;
  element.dataset.scrambled = 'true';

  const textNodes = [];
  function findTextNodes(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.nodeValue.trim().length > 0) {
        textNodes.push(node);
      }
    } else {
      for (let child of node.childNodes) {
        findTextNodes(child);
      }
    }
  }
  findTextNodes(element);

  const originalValues = textNodes.map(node => node.nodeValue);
  const chars = 'XYZ-+$#@&0123456789%[]{}*?!=';
  let progress = 0;
  const maxLen = Math.max(...originalValues.map(val => val.length), 0);

  const interval = setInterval(() => {
    textNodes.forEach((node, nodeIdx) => {
      const orig = originalValues[nodeIdx];
      node.nodeValue = orig
        .split('')
        .map((char, charIdx) => {
          if (/\s/.test(char)) return char; // Skip white space
          if (charIdx < progress) return orig[charIdx];
          return chars[Math.floor(Math.random() * chars.length)];
        })
        .join('');
    });

    progress += Math.ceil(maxLen / 12);
    if (progress > maxLen) {
      textNodes.forEach((node, nodeIdx) => {
        node.nodeValue = originalValues[nodeIdx];
      });
      clearInterval(interval);
    }
  }, 45);
}

function initCardTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (document.body.getAttribute('data-page') === 'contact') return;

  document.body.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.card, .value-card, .stat-card');
    if (!card) return;

    if (
      card.classList.contains('card-showcase') ||
      card.classList.contains('contact-enquiry-form') ||
      card.classList.contains('careers-apply-form') ||
      card.classList.contains('booking-form')
    ) {
      return;
    }

    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xc = x / rect.width - 0.5;
    const yc = y / rect.height - 0.5;

    const rotateX = -yc * 8;
    const rotateY = xc * 8;

    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px) translateZ(0)`;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  });

  document.body.addEventListener('mouseleave', (e) => {
    const card = e.target.closest('.card, .value-card, .stat-card');
    if (!card) return;

    card.style.transform = '';
    card.style.removeProperty('--mouse-x');
    card.style.removeProperty('--mouse-y');
  }, true);
}

function scanAndObserve(root) {
  if (!root) return;

  if (root.classList && root.classList.contains('reveal')) {
    revealObserver.observe(root);
  }
  root.querySelectorAll('.reveal').forEach(el => {
    revealObserver.observe(el);
  });

  if (root.classList && root.classList.contains('counter-val')) {
    counterObserver.observe(root);
  }
  root.querySelectorAll('.counter-val').forEach(el => {
    counterObserver.observe(el);
  });
}

function initMutationObserver() {
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mutation => {
      mutation.addedNodes.forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          scanAndObserve(node);
        }
      });
    });
  });

  observer.observe(document.body, { childList: true, subtree: true });
}


function initScrollProgress() {
  let progressBar = document.querySelector('.scroll-progress');
  if (!progressBar) {
    progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);
  }

  let scrollProgressTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollProgressTicking) return;
      scrollProgressTicking = true;
      requestAnimationFrame(() => {
        const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = windowHeight > 0 ? window.scrollY / windowHeight : 0;
        progressBar.style.transform = `scaleX(${scrolled})`;
        scrollProgressTicking = false;
      });
    },
    { passive: true }
  );
}

function initSectionIndicators() {
  const sections = document.querySelectorAll('main > section[id]');
  if (sections.length === 0) return;

  let indicator = document.querySelector('.section-indicator');
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = 'section-indicator';
    document.body.appendChild(indicator);
  }

  sections.forEach((section, index) => {
    const dot = document.createElement('div');
    dot.className = 'section-indicator__dot';
    dot.setAttribute('data-label', section.id.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
    dot.addEventListener('click', () => {
      section.scrollIntoView({ behavior: 'smooth' });
    });
    indicator.appendChild(dot);
  });

  let sectionIndicatorTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (sectionIndicatorTicking) return;
      sectionIndicatorTicking = true;
      requestAnimationFrame(() => {
        let current = '';
        sections.forEach(section => {
          const sectionTop = section.offsetTop;
          if (window.scrollY >= sectionTop - 200) {
            current = section.getAttribute('id');
          }
        });

        const dots = indicator.querySelectorAll('.section-indicator__dot');
        dots.forEach((dot, index) => {
          dot.classList.remove('active');
          if (sections[index] && sections[index].getAttribute('id') === current) {
            dot.classList.add('active');
          }
        });
        sectionIndicatorTicking = false;
      });
    },
    { passive: true }
  );
}

function initParallax() {
  const parallaxElements = document.querySelectorAll('.parallax-layer');
  if (parallaxElements.length === 0) return;

  let parallaxTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (parallaxTicking) return;
      parallaxTicking = true;
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        parallaxElements.forEach((el, index) => {
          const speed = el.dataset.speed || (index + 1) * 0.5;
          const yPos = -(scrolled * speed);
          el.style.transform = `translate3d(0, ${yPos}px, 0)`;
        });
        parallaxTicking = false;
      });
    },
    { passive: true }
  );
}

function initStaggerAnimations() {
  const staggerGroups = document.querySelectorAll('[data-stagger]');

  const staggerObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const items = entry.target.querySelectorAll('.stagger-item');
        items.forEach((item, index) => {
          setTimeout(() => {
            item.classList.add('animated');
          }, index * 100);
        });
        staggerObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  staggerGroups.forEach(group => {
    staggerObserver.observe(group);
  });
}

function initStoryTimeline() {
  const timeline = document.querySelector('.story-timeline');
  if (!timeline) return;

  const nodes = Array.from(timeline.querySelectorAll('.story-node'));

  const updateProgress = () => {
    const timelineRect = timeline.getBoundingClientRect();
    const progressPoint = window.innerHeight * 0.68;
    const progress = Math.min(1, Math.max(0, (progressPoint - timelineRect.top) / timelineRect.height));

    timeline.style.setProperty('--story-progress', progress);
    nodes.forEach((node) => {
      node.classList.toggle('story-node--active', node.getBoundingClientRect().top <= progressPoint);
    });
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', updateProgress);
  updateProgress();
}



function initMouseTrail() {
  // Create trail elements
  const trailCount = 8;
  const trails = [];

  for (let i = 0; i < trailCount; i++) {
    const trail = document.createElement('div');
    trail.className = 'mouse-trail';
    document.body.appendChild(trail);
    trails.push({
      element: trail,
      x: 0,
      y: 0,
      currentX: 0,
      currentY: 0
    });
  }

  let mouseX = 0;
  let mouseY = 0;
  let isMoving = false;
  let movingTimeout;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    isMoving = true;
    trails.forEach(trail => trail.element.classList.add('active'));

    clearTimeout(movingTimeout);
    movingTimeout = setTimeout(() => {
      isMoving = false;
      trails.forEach(trail => trail.element.classList.remove('active'));
    }, 150);
  });

  function animateTrail() {
    trails.forEach((trail, index) => {
      const delay = index * 0.05;

      trail.x += (mouseX - trail.x) * (0.1 - delay);
      trail.y += (mouseY - trail.y) * (0.1 - delay);

      trail.element.style.transform = `translate(${trail.x}px, ${trail.y}px) scale(${1 - (index * 0.1)})`;
      trail.element.style.opacity = isMoving ? (0.6 - (index * 0.07)) : 0;
    });

    requestAnimationFrame(animateTrail);
  }

  animateTrail();
}

function initLiquidBackground() {
  const canvas = document.querySelector('.liquid-canvas');
  if (!canvas) return;
  if (getComputedStyle(canvas).display === 'none') return;

  if (isLightPerformancePage()) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  /* Touch devices: skip continuous canvas animation (saves battery and scroll jank). */
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId;

  let targetMouseX = -1e3;
  let targetMouseY = -1e3;
  let currentMouseX = -1e3;
  let currentMouseY = -1e3;

  function resize() {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    targetMouseX = e.clientX - rect.left;
    targetMouseY = e.clientY - rect.top;
  }, { passive: true });

  document.addEventListener('mouseleave', () => {
    targetMouseX = -1e3;
    targetMouseY = -1e3;
  });

  class Blob {
    constructor(width, height, isMouse = false) {
      this.isMouse = isMouse;
      this.radius = isMouse ? 170 : Math.random() * 160 + 130;
      this.x = Math.random() * (width - this.radius * 2) + this.radius;
      this.y = Math.random() * (height - this.radius * 2) + this.radius;
      this.vx = isMouse ? 0 : (Math.random() - 0.5) * 0.4;
      this.vy = isMouse ? 0 : (Math.random() - 0.5) * 0.4;

      if (isMouse) {
        this.colorInner = 'rgba(245, 93, 45, 0.22)';
        this.colorMid = 'rgba(245, 93, 45, 0.07)';
      } else {
        const type = Math.floor(Math.random() * 3);
        if (type === 0) {
          this.colorInner = 'rgba(245, 93, 45, 0.12)';
          this.colorMid = 'rgba(245, 93, 45, 0.04)';
        } else if (type === 1) {
          this.colorInner = 'rgba(255, 140, 56, 0.10)';
          this.colorMid = 'rgba(255, 140, 56, 0.03)';
        } else {
          this.colorInner = 'rgba(245, 93, 45, 0.08)';
          this.colorMid = 'rgba(245, 93, 45, 0.02)';
        }
      }
    }

    update(width, height) {
      if (this.isMouse) {
        if (targetMouseX > -500) {
          currentMouseX += (targetMouseX - currentMouseX) * 0.08;
          currentMouseY += (targetMouseY - currentMouseY) * 0.08;
          this.x = currentMouseX;
          this.y = currentMouseY;
        } else {
          this.x = -1e3;
          this.y = -1e3;
        }
        return;
      }

      this.x += this.vx;
      this.y += this.vy;

      if (this.x - this.radius < 0 && this.vx < 0) this.vx *= -1;
      if (this.x + this.radius > width && this.vx > 0) this.vx *= -1;
      if (this.y - this.radius < 0 && this.vy < 0) this.vy *= -1;
      if (this.y + this.radius > height && this.vy > 0) this.vy *= -1;
    }

    draw(context) {
      if (this.isMouse && this.x < -500) return;

      const grad = context.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
      grad.addColorStop(0, this.colorInner);
      grad.addColorStop(0.5, this.colorMid);
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      context.beginPath();
      context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      context.fillStyle = grad;
      context.fill();
    }
  }

  class EnergyNode {
    constructor(width, height) {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.radius = Math.random() * 45 + 30;
      this.speed = Math.random() * 0.15 + 0.05;
      this.angle = Math.random() * Math.PI * 2;
      this.spin = (Math.random() - 0.5) * 0.006;
    }

    update(width, height) {
      this.angle += this.spin;
      this.x += Math.cos(this.angle) * this.speed;
      this.y += Math.sin(this.angle) * this.speed;

      if (this.x < -50) this.x = width + 50;
      if (this.x > width + 50) this.x = -50;
      if (this.y < -50) this.y = height + 50;
      if (this.y > height + 50) this.y = -50;
    }

    draw(context) {
      const grad = context.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
      grad.addColorStop(0, 'rgba(245, 93, 45, 0.07)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.beginPath();
      context.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      context.fillStyle = grad;
      context.fill();
    }
  }

  const isLightCanvas =
    window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
  const blobs = [];
  const blobCount = isLightCanvas ? 2 : 5;
  for (let i = 0; i < blobCount; i++) {
    blobs.push(new Blob(canvas.width, canvas.height));
  }

  const mouseBlob = new Blob(canvas.width, canvas.height, true);
  if (!isLightCanvas) {
    blobs.push(mouseBlob);
  }

  const energyNodes = [];
  const nodeCount = isLightCanvas ? 2 : 6;
  for (let i = 0; i < nodeCount; i++) {
    energyNodes.push(new EnergyNode(canvas.width, canvas.height));
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    blobs.forEach(blob => {
      blob.update(canvas.width, canvas.height);
      blob.draw(ctx);
    });

    energyNodes.forEach(node => {
      node.update(canvas.width, canvas.height);
      node.draw(ctx);
    });

    animationFrameId = requestAnimationFrame(animate);
  }

  animate();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(animationFrameId);
    } else {
      animate();
    }
  });

  return () => {
    cancelAnimationFrame(animationFrameId);
    window.removeEventListener('resize', resize);
  };
}


function initProductionSafety() {
  if (!document.querySelector('meta[name="referrer"]')) {
    const referrer = document.createElement('meta');
    referrer.name = 'referrer';
    referrer.content = 'strict-origin-when-cross-origin';
    document.head.appendChild(referrer);
  }

  attachFormHoneypots();
}

function getRiverbirdSiteConfig() {
  return window.RIVERBIRD_SITE || {};
}

function getFacebookUrl() {
  const cfg = getRiverbirdSiteConfig();
  return (cfg.facebookUrl || RIVERBIRD_SOCIAL.facebook).trim();
}

let riverbirdSiteConfigPromise = null;

function ensureRiverbirdSiteConfig() {
  if (window.RIVERBIRD_SITE) {
    return Promise.resolve(window.RIVERBIRD_SITE);
  }
  if (riverbirdSiteConfigPromise) {
    return riverbirdSiteConfigPromise;
  }
  riverbirdSiteConfigPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = resolvePath('assets/js/config.site.js');
    script.async = true;
    script.onload = () => resolve(window.RIVERBIRD_SITE || {});
    script.onerror = () => resolve({});
    document.head.appendChild(script);
  });
  return riverbirdSiteConfigPromise;
}

function initAnalyticsAndVerification() {
  const cfg = getRiverbirdSiteConfig();
  const gaId = (cfg.ga4MeasurementId || '').trim();
  if (gaId && !document.querySelector('script[data-rb-ga4]')) {
    const gtagScript = document.createElement('script');
    gtagScript.async = true;
    gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    gtagScript.dataset.rbGa4 = 'true';
    document.head.appendChild(gtagScript);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, { anonymize_ip: true });
  }

  const gsc = (cfg.googleSiteVerification || '').trim();
  if (gsc && !document.querySelector('meta[name="google-site-verification"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-site-verification';
    meta.content = gsc;
    document.head.appendChild(meta);
  }
}

const PAGE_KEYWORDS = {
  home: 'software development Trichy, digital marketing Tiruchirappalli, staffing agency Tamil Nadu, Riverbird',
  contact: 'contact Riverbird Trichy, software company Tiruchirappalli phone, digital marketing agency contact',
  blog: 'Riverbird blog, SEO tips Trichy, software engineering insights India',
  careers: 'IT jobs Trichy, digital marketing jobs Tiruchirappalli, internships Riverbird',
  development: 'custom software development Trichy, web development Tiruchirappalli, app development Tamil Nadu',
  'development-sub': 'software engineers Trichy, web developers India, mobile app development services',
  'digital-marketing': 'digital marketing agency Trichy, SEO services Tiruchirappalli, paid ads Meta Google',
  'digital-marketing-sub': 'SEO company Trichy, social media marketing Tamil Nadu, brand identity design',
  staffing: 'staffing solutions Trichy, hire developers India, manpower services Tiruchirappalli',
  'staffing-sub': 'talent management Trichy, RPO staffing Tamil Nadu, hire IT talent India',
  product: 'Fashyfi quick commerce, Riverbird product studio',
  company: 'about Riverbird, technology company Trichy',
  legal: 'Riverbird privacy terms refund policy'
};

function initPageKeywords() {
  const page = document.body.getAttribute('data-page') || 'home';
  const cfg = getRiverbirdSiteConfig();
  const keywords = PAGE_KEYWORDS[page] || cfg.primaryKeywords || '';
  if (!keywords || document.querySelector('meta[name="keywords"]')) return;
  const meta = document.createElement('meta');
  meta.name = 'keywords';
  meta.content = keywords;
  document.head.appendChild(meta);
}

const FAQ_CHEVRON_ICON =
  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

let rbFaqAccordionDelegated = false;

function toggleFaqButtonItem(btn) {
  const item = btn.closest('.faq-item');
  if (!item || item.tagName === 'DETAILS') return;

  const isOpen = item.classList.contains('is-open');
  const list = item.closest('.faq-list');

  if (list) {
    list.querySelectorAll('.faq-item.is-open, .faq-item.faq-item--open').forEach((openItem) => {
      if (openItem !== item) {
        openItem.classList.remove('is-open', 'faq-item--open');
        const openBtn = openItem.querySelector('button.faq-question');
        if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  if (isOpen) {
    item.classList.remove('is-open', 'faq-item--open');
    btn.setAttribute('aria-expanded', 'false');
  } else {
    item.classList.add('is-open');
    item.classList.remove('faq-item--open');
    btn.setAttribute('aria-expanded', 'true');
  }
}

function initFaqAccordions() {
  if (rbFaqAccordionDelegated) return;
  rbFaqAccordionDelegated = true;

  document.addEventListener('click', (event) => {
    const btn = event.target.closest('button.faq-question');
    if (!btn) return;
    toggleFaqButtonItem(btn);
  });
}

function buildFaqItem(question, answer, delayClass = '') {
  return `
    <div class="faq-item reveal ${delayClass}">
      <button class="faq-question" type="button" aria-expanded="false">
        <span class="faq-question__text">${question}</span>
        <span class="faq-icon" aria-hidden="true">${FAQ_CHEVRON_ICON}</span>
      </button>
      <div class="faq-answer"><p class="body-text">${answer}</p></div>
    </div>
  `;
}

function getAutoFaqsForPage(pageName) {
  const base = [
    {
      q: 'Where is Riverbird located?',
      a: `${RIVERBIRD_CONTACT.legalName} is based in Tiruchirappalli (Trichy), Tamil Nadu. We serve clients across India and internationally with software, marketing, and staffing services.`
    },
    {
      q: 'How do I request a quote?',
      a: 'Use our <a href="' + resolvePath('contact.html') + '">contact form</a> or call <a href="tel:' + RIVERBIRD_CONTACT.phoneTel + '">' + RIVERBIRD_CONTACT.phoneDisplay + '</a>. We respond within one business day with scope and timelines. Estimates are provided in <strong>Indian Rupees (INR)</strong> unless agreed otherwise in writing.'
    },
    {
      q: 'What industries do you work with?',
      a: 'We partner with startups, retail, hospitality, manufacturing, education, and professional services â€” especially brands that need reliable delivery across development, growth marketing, and hiring.'
    },
    {
      q: 'Do you offer monthly retainers and project-based work?',
      a: 'Yes. Marketing and staffing are often retainer-based; software projects may be fixed-scope or dedicated-team models. We align commercials to your goals and budget in INR.'
    },
    {
      q: 'How do I verify your Google reviews?',
      a: 'Our live Google Business Profile rating appears in the website footer. You can also read client stories on our <a href="' + resolvePath('testimonials.html') + '">testimonials</a> section.'
    }
  ];

  const byPage = {
    careers: [
      { q: 'How do I apply for IT vs digital marketing roles?', a: 'Open <a href="' + resolvePath('careers.html') + '">Careers</a> and use the Engineering (IT), Digital Marketing, or Internships filters â€” or apply directly from the job card.' },
      { q: 'Are roles based in Trichy or remote?', a: 'Each posting lists location (on-site, hybrid, or remote India). Filter jobs by department to see current openings.' },
      { q: 'Can I submit a general application?', a: 'Yes. Scroll to Apply Now on the careers page, choose your target role, and upload your CV in PDF or DOCX format.' },
      { q: 'What is the interview process?', a: 'Typically a screening call, skills assessment, and final conversation with the hiring lead. Marketing roles may include a practical review.' },
      { q: 'Do you hire freshers?', a: 'We run internship tracks and select entry-level roles â€” watch the Internships filter for active programs.' }
    ],
    contact: [
      { q: 'What is the best number to reach Riverbird?', a: 'Call <a href="tel:' + RIVERBIRD_CONTACT.phoneTel + '">' + RIVERBIRD_CONTACT.phoneDisplay + '</a> or email <a href="mailto:' + RIVERBIRD_CONTACT.email + '">' + RIVERBIRD_CONTACT.email + '</a>.' },
      { q: 'Can I visit your office?', a: 'Yes, by appointment. Our address and map are on this page: ' + RIVERBIRD_CONTACT.addressLine },
      { q: 'Do you quote in rupees?', a: 'All standard proposals and retainers are quoted in <strong>INR (â‚¹)</strong> for Indian clients, including GST details where applicable.' },
      { q: 'How fast do you respond?', a: 'We aim to reply within 24 hours on business days. Urgent staffing requests can be escalated via phone or WhatsApp.' },
      { q: 'What should I include in a project brief?', a: 'Share goals, timeline, budget range in INR, and any existing assets (brand kit, codebase, ad accounts) so we can route you to the right team.' }
    ],
    blog: [
      { q: 'How often do you publish articles?', a: 'We add practical guides on engineering, SEO, and staffing as our delivery teams publish learnings from client work.' },
      { q: 'Can I suggest a topic?', a: 'Email ' + RIVERBIRD_CONTACT.email + ' with your idea â€” we welcome questions from founders and marketing leads.' },
      { q: 'Are blog posts written by practitioners?', a: 'Yes. Content is produced by engineers, marketers, and recruiters who implement the strategies described.' },
      { q: 'Do you cover local SEO for Trichy businesses?', a: 'Several articles address local search, Google Business Profile, and performance marketing for Tamil Nadu markets.' },
      { q: 'Where do I read case studies?', a: 'Visit our <a href="' + resolvePath('digital-marketing.html') + '#testimonials">testimonials</a> and service pages for outcomes and client feedback.' }
    ]
  };

  return byPage[pageName] || base;
}

function ensurePageFaqCoverage() {
  const page = document.body.getAttribute('data-page');
  if (page === 'error' || document.body.hasAttribute('data-rb-no-auto-faq')) {
    document
      .querySelectorAll('#main-content .rb-auto-faq, #main-content section.faq-section.rb-auto-faq')
      .forEach((el) => el.remove());
    return;
  }

  if (document.getElementById('error-404-faq')) return;

  if (!page || page === 'home' || page === 'legal' || page === 'blog-article') return;
  if (document.getElementById('company-faq') || document.querySelector('.home-faq .faq-item')) {
    return;
  }

  const existingCount = document.querySelectorAll('.faq-section .faq-item').length;
  const main = document.getElementById('main-content');
  const pool = getAutoFaqsForPage(page);

  if (existingCount === 0 && main && !main.querySelector('.rb-auto-faq')) {
    const listHtml = pool
      .slice(0, 5)
      .map((item, i) => buildFaqItem(item.q, item.a, i > 0 ? `delay-${Math.min(i, 3)}` : ''))
      .join('');

    const section = document.createElement('section');
    section.className = 'faq-section section-padding bg-light rb-auto-faq';
    section.id = 'faq';
    section.innerHTML = `
      <div class="container">
        <div class="section-header center reveal">
          <span class="label-text">FAQ</span>
          <h2 class="h2">Common questions</h2>
          <p class="body-text">Quick answers about working with ${RIVERBIRD_CONTACT.businessName}.</p>
        </div>
        <div class="faq-list">${listHtml}</div>
      </div>
    `;
    main.appendChild(section);
    return;
  }

  const list = document.querySelector('.faq-section .faq-list');
  if (!list) return;

  let added = 0;
  pool.forEach((item) => {
    if (list.querySelectorAll('.faq-item').length >= 5) return;
    const key = item.q.slice(0, 24).toLowerCase();
    if ((list.textContent || '').toLowerCase().includes(key)) return;
    list.insertAdjacentHTML('beforeend', buildFaqItem(item.q, item.a));
    added += 1;
  });

}

function initDetailsFaqs() {
  document.querySelectorAll('details.faq-item').forEach((item) => {
    const summary = item.querySelector('summary.faq-question');
    if (!summary || summary.dataset.rbDetailsFaqBound) return;
    summary.dataset.rbDetailsFaqBound = 'true';

    const sync = () => {
      summary.setAttribute('aria-expanded', item.open ? 'true' : 'false');
    };
    item.addEventListener('toggle', sync);
    sync();
  });
}

function initContactPageDetails() {
  if (document.body.getAttribute('data-page') !== 'contact') return;

  document.querySelectorAll('[data-rb-contact="email"]').forEach((el) => {
    if (el.tagName === 'A') {
      el.href = `mailto:${RIVERBIRD_CONTACT.email}`;
      el.textContent = RIVERBIRD_CONTACT.email;
    }
  });
  document.querySelectorAll('[data-rb-contact="phone"]').forEach((el) => {
    if (el.tagName === 'A') {
      el.href = `tel:${RIVERBIRD_CONTACT.phoneTel}`;
      el.textContent = RIVERBIRD_CONTACT.phoneDisplay;
    }
  });
  document.querySelectorAll('[data-rb-contact="address"]').forEach((el) => {
    el.innerHTML = `${RIVERBIRD_CONTACT.legalName},<br />${RIVERBIRD_CONTACT.addressHtml}`;
  });

  const mapFrame = document.getElementById('rb-contact-map');
  if (mapFrame) {
    mapFrame.src = RIVERBIRD_CONTACT.mapsEmbedUrl;
    mapFrame.setAttribute('title', `${RIVERBIRD_CONTACT.legalName} â€” Tiruchirappalli office map`);
  }

  const mapOpenLink = document.getElementById('rb-contact-map-link');
  if (mapOpenLink) {
    mapOpenLink.href = RIVERBIRD_CONTACT.mapsUrl;
  }

  initContactEnquiryServiceSelect();
}

function initContactEnquiryServiceSelect() {
  const wrap = document.querySelector('.contact-enquiry-select-wrap');
  if (!wrap) return;

  const native = wrap.querySelector('.contact-enquiry-select-native');
  const trigger = wrap.querySelector('.contact-enquiry-select');
  const valueEl = wrap.querySelector('.contact-enquiry-select__value');
  const menu = wrap.querySelector('.contact-enquiry-select__menu');
  const options = [...wrap.querySelectorAll('.contact-enquiry-select__option[role="option"]')];
  const formGroup = wrap.closest('.form-group');
  if (!native || !trigger || !valueEl || !menu || !options.length) return;

  let focusIndex = -1;

  function closeMenu() {
    menu.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    formGroup?.classList.remove('is-dropdown-open');
    focusIndex = -1;
    options.forEach((opt) => opt.classList.remove('is-focused'));
  }

  function openMenu() {
    menu.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    formGroup?.classList.add('is-dropdown-open');
  }

  function setValue(value, label) {
    native.value = value;
    native.dispatchEvent(new Event('change', { bubbles: true }));
    valueEl.textContent = label;
    valueEl.classList.remove('is-placeholder');
    options.forEach((opt) => {
      const selected = opt.dataset.value === value;
      opt.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    closeMenu();
    trigger.focus();
  }

  trigger.addEventListener('click', () => {
    if (menu.hidden) openMenu();
    else closeMenu();
  });

  options.forEach((opt, index) => {
    opt.addEventListener('click', () => {
      setValue(opt.dataset.value, opt.textContent.trim());
    });
    opt.addEventListener('mouseenter', () => {
      focusIndex = index;
      options.forEach((o, i) => o.classList.toggle('is-focused', i === index));
    });
  });

  trigger.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (menu.hidden) openMenu();
      if (e.key === 'ArrowDown' && options[0]) {
        focusIndex = 0;
        options[0].classList.add('is-focused');
      }
    } else if (e.key === 'Escape') {
      closeMenu();
    }
  });

  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeMenu();
      trigger.focus();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusIndex = Math.min(focusIndex + 1, options.length - 1);
      options.forEach((o, i) => o.classList.toggle('is-focused', i === focusIndex));
      options[focusIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusIndex = Math.max(focusIndex - 1, 0);
      options.forEach((o, i) => o.classList.toggle('is-focused', i === focusIndex));
      options[focusIndex]?.focus();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const opt = options[focusIndex];
      if (opt) setValue(opt.dataset.value, opt.textContent.trim());
    }
  });

  document.addEventListener('click', (e) => {
    if (!wrap.contains(e.target)) closeMenu();
  });
}

function applyCareersDepartment(dept) {
  const filterDept = dept === 'all' || !RIVERBIRD_CAREER_DEPTS.includes(dept) ? 'all' : dept;
  renderJobs('careers-jobs-grid', filterDept);
  updateFilterButtons(filterDept);
  const section = document.getElementById('jobs-section');
  if (section && filterDept !== 'all') {
    window.setTimeout(() => {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }
}

function readCareersHashDept() {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  return RIVERBIRD_CAREER_DEPTS.includes(hash) ? hash : 'all';
}

function attachFormHoneypots() {
  document.querySelectorAll('form').forEach((form) => {
    if (form.querySelector('[data-rb-honeypot]')) return;

    const honeypot = document.createElement('input');
    honeypot.type = 'text';
    honeypot.name = 'rb_hp_field';
    honeypot.setAttribute('data-rb-honeypot', 'true');
    honeypot.setAttribute('autocomplete', 'off');
    honeypot.setAttribute('tabindex', '-1');
    honeypot.setAttribute('aria-hidden', 'true');
    honeypot.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;';
    honeypot.placeholder = 'Leave blank';
    form.appendChild(honeypot);
  });
}

function isHoneypotTripped(form) {
  const honeypot = form.querySelector('[data-rb-honeypot]');
  return honeypot && honeypot.value.trim().length > 0;
}

function syncBookingPickerOverlay() {
  const calendar = document.getElementById('booking-calendar');
  const timePanel = document.getElementById('booking-time-panel');
  const hasOpenPicker = Boolean(
    (calendar && !calendar.hidden) ||
    (timePanel && !timePanel.hidden)
  );
  document.body.classList.toggle('booking-picker-open', hasOpenPicker);
}

function positionBookingPickerAbove(panel, trigger) {
  if (!panel || !trigger) return;

  panel.style.removeProperty('top');
  panel.style.removeProperty('left');
  panel.style.removeProperty('transform');

  if (!window.matchMedia('(max-width: 560px)').matches) return;

  window.requestAnimationFrame(() => {
    const panelRect = panel.getBoundingClientRect();
    if (panelRect.top < 12) {
      window.scrollBy(0, panelRect.top - 12);
    }
  });
}

function initBookingDateField() {
  const dateInput = document.getElementById('booking-date');
  const trigger = document.getElementById('booking-date-trigger');
  const display = document.getElementById('booking-date-display');
  const calendar = document.getElementById('booking-calendar');
  const monthLabel = document.getElementById('booking-calendar-month');
  const grid = document.getElementById('booking-calendar-grid');
  const prevButton = document.getElementById('booking-calendar-prev');
  const nextButton = document.getElementById('booking-calendar-next');
  const todayButton = document.getElementById('booking-calendar-today');
  const picker = trigger?.closest('.booking-date-picker');
  if (!dateInput || !trigger || !display || !calendar || !monthLabel || !grid) return;
  if (trigger.dataset.calendarBound === 'true') return;
  trigger.dataset.calendarBound = 'true';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let selectedDate = null;
  let viewDate = new Date(today.getFullYear(), today.getMonth(), 1);

  const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const isSameDay = (a, b) => Boolean(
    a && b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );

  const closeCalendar = () => {
    calendar.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    picker?.classList.remove('is-open');
    syncBookingPickerOverlay();
  };

  const renderCalendar = () => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    monthLabel.textContent = viewDate.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric'
    });

    const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
    grid.innerHTML = '';

    for (let index = 0; index < 42; index += 1) {
      const dayDate = new Date(year, month, index - firstDayOffset + 1);
      dayDate.setHours(0, 0, 0, 0);
      const button = document.createElement('button');
      const isOutside = dayDate.getMonth() !== month;
      const isPast = dayDate < today;

      button.type = 'button';
      button.className = 'booking-calendar__day';
      button.textContent = String(dayDate.getDate());
      button.dataset.date = toDateKey(dayDate);
      button.setAttribute('aria-label', dayDate.toLocaleDateString('en-IN', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }));
      button.classList.toggle('is-outside', isOutside);
      button.classList.toggle('is-today', isSameDay(dayDate, today));
      button.classList.toggle('is-selected', isSameDay(dayDate, selectedDate));
      button.disabled = isPast;
      grid.appendChild(button);
    }

    const currentMonthIndex = today.getFullYear() * 12 + today.getMonth();
    const viewMonthIndex = year * 12 + month;
    if (prevButton) prevButton.disabled = viewMonthIndex <= currentMonthIndex;
  };

  const selectDate = (date) => {
    selectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    viewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    dateInput.value = toDateKey(selectedDate);
    display.textContent = selectedDate.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
    display.classList.remove('is-placeholder');
    trigger.classList.remove('form-input--error');
    trigger.closest('.form-group')?.querySelector('.form-error-msg')?.remove();
    renderCalendar();
    closeCalendar();
  };

  trigger.addEventListener('click', () => {
    const willOpen = calendar.hidden;
    const timePanel = document.getElementById('booking-time-panel');
    if (willOpen && timePanel && !timePanel.hidden) {
      timePanel.hidden = true;
      document.getElementById('booking-time-trigger')?.setAttribute('aria-expanded', 'false');
      timePanel.closest('.booking-time-picker')?.classList.remove('is-open');
    }
    calendar.hidden = !willOpen;
    trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    picker?.classList.toggle('is-open', willOpen);
    if (willOpen) renderCalendar();
    syncBookingPickerOverlay();
    if (willOpen) positionBookingPickerAbove(calendar, trigger);
  });

  grid.addEventListener('click', (event) => {
    const button = event.target.closest('.booking-calendar__day[data-date]');
    if (!button || button.disabled) return;
    const [year, month, day] = button.dataset.date.split('-').map(Number);
    selectDate(new Date(year, month - 1, day));
  });

  prevButton?.addEventListener('click', () => {
    if (prevButton.disabled) return;
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    renderCalendar();
  });

  nextButton?.addEventListener('click', () => {
    viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    renderCalendar();
  });

  todayButton?.addEventListener('click', () => selectDate(today));

  document.addEventListener('click', (event) => {
    if (!calendar.hidden && !calendar.contains(event.target) && !trigger.contains(event.target)) {
      closeCalendar();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !calendar.hidden) {
      closeCalendar();
      trigger.focus();
    }
  });

  trigger.closest('form')?.addEventListener('reset', () => {
    window.setTimeout(() => {
      selectedDate = null;
      viewDate = new Date(today.getFullYear(), today.getMonth(), 1);
      display.textContent = 'Select a date';
      display.classList.add('is-placeholder');
      closeCalendar();
      renderCalendar();
    }, 0);
  });

  renderCalendar();
}

function initBookingTimeField() {
  const timeInput = document.getElementById('booking-time');
  const trigger = document.getElementById('booking-time-trigger');
  const display = document.getElementById('booking-time-display');
  const panel = document.getElementById('booking-time-panel');
  const slots = document.getElementById('booking-time-slots');
  const periodGroup = document.getElementById('booking-time-period');
  const applyButton = document.getElementById('booking-time-apply');
  const closeButton = document.getElementById('booking-time-close');
  const picker = trigger?.closest('.booking-time-picker');
  if (!timeInput || !trigger || !display || !panel || !slots || !periodGroup || !applyButton) return;
  if (trigger.dataset.timeBound === 'true') return;
  trigger.dataset.timeBound = 'true';

  let selectedSlot = '1:00';
  let selectedPeriod = 'AM';
  let wheelFrame = 0;
  let wheelSettleTimer = 0;

  const closePanel = () => {
    panel.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    picker?.classList.remove('is-open');
    syncBookingPickerOverlay();
  };

  const syncSelection = () => {
    slots.querySelectorAll('[data-time]').forEach((button) => {
      const isSelected = button.dataset.time === selectedSlot;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
    periodGroup.querySelectorAll('[data-period]').forEach((button) => {
      const isSelected = button.dataset.period === selectedPeriod;
      button.classList.toggle('is-selected', isSelected);
      button.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
    applyButton.disabled = !selectedSlot;
  };

  const buildOptions = () => {
    slots.innerHTML = '';

    for (let hour = 1; hour <= 12; hour += 1) {
      ['00', '30'].forEach((minute) => {
        const value = `${hour}:${minute}`;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'booking-time-panel__slot';
        button.dataset.time = value;
        button.textContent = value;
        slots.appendChild(button);
      });
    }
  };

  const centerSlot = (button, smooth = false) => {
    if (!button) return;
    const slotsRect = slots.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const centerDelta = buttonRect.top + buttonRect.height / 2 - (slotsRect.top + slotsRect.height / 2);
    if (Math.abs(centerDelta) < 0.5) return;
    slots.scrollTo({
      top: slots.scrollTop + centerDelta,
      behavior: smooth ? 'smooth' : 'auto'
    });
  };

  const updateWheel = () => {
    wheelFrame = 0;
    const slotButtons = [...slots.querySelectorAll('[data-time]')];
    if (!slotButtons.length || panel.hidden) return;

    const slotsRect = slots.getBoundingClientRect();
    const centerY = slotsRect.top + slotsRect.height / 2;
    let closestButton = null;
    let closestDistance = Infinity;

    slotButtons.forEach((button) => {
      const rect = button.getBoundingClientRect();
      const distance = Math.abs((rect.top + rect.height / 2 - centerY) / 40);
      const clampedDistance = Math.min(distance, 3.5);
      const scale = Math.max(0.84, 1 - clampedDistance * 0.06);
      const opacity = Math.max(0.12, 1 - clampedDistance * 0.3);
      const blur = Math.min(1.5, clampedDistance * 0.45);

      button.style.opacity = String(opacity);
      button.style.filter = `blur(${blur}px)`;
      button.style.transform = `scale(${scale})`;

      if (distance < closestDistance) {
        closestDistance = distance;
        closestButton = button;
      }
    });

    if (closestButton && closestButton.dataset.time !== selectedSlot) {
      selectedSlot = closestButton.dataset.time;
      syncSelection();
    }
  };

  const requestWheelUpdate = () => {
    if (wheelFrame) return;
    wheelFrame = window.requestAnimationFrame(updateWheel);
  };

  trigger.addEventListener('click', () => {
    const willOpen = panel.hidden;
    const calendar = document.getElementById('booking-calendar');
    if (willOpen && calendar && !calendar.hidden) {
      calendar.hidden = true;
      document.getElementById('booking-date-trigger')?.setAttribute('aria-expanded', 'false');
      calendar.closest('.booking-date-picker')?.classList.remove('is-open');
    }
    panel.hidden = !willOpen;
    trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    picker?.classList.toggle('is-open', willOpen);
    syncBookingPickerOverlay();
    if (willOpen) positionBookingPickerAbove(panel, trigger);
    if (willOpen) {
      syncSelection();
      window.requestAnimationFrame(() => {
        centerSlot(slots.querySelector('.is-selected'));
        updateWheel();
      });
    }
  });

  slots.addEventListener('click', (event) => {
    const button = event.target.closest('[data-time]');
    if (!button) return;
    selectedSlot = button.dataset.time;
    syncSelection();
    centerSlot(button, true);
  });

  slots.addEventListener('scroll', () => {
    requestWheelUpdate();
    window.clearTimeout(wheelSettleTimer);
    wheelSettleTimer = window.setTimeout(() => {
      centerSlot(slots.querySelector('.is-selected'), true);
    }, 120);
  }, { passive: true });

  periodGroup.addEventListener('click', (event) => {
    const button = event.target.closest('[data-period]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    selectedPeriod = button.dataset.period;
    syncSelection();
  });

  applyButton.addEventListener('click', () => {
    if (!selectedSlot) return;
    const value = `${selectedSlot} ${selectedPeriod}`;
    timeInput.value = value;
    display.textContent = value;
    display.classList.remove('is-placeholder');
    trigger.classList.remove('form-input--error');
    trigger.closest('.form-group')?.querySelector('.form-error-msg')?.remove();
    closePanel();
  });

  closeButton?.addEventListener('click', closePanel);

  document.addEventListener('click', (event) => {
    if (!panel.hidden && !panel.contains(event.target) && !trigger.contains(event.target)) {
      closePanel();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      closePanel();
      trigger.focus();
    }
  });

  trigger.closest('form')?.addEventListener('reset', () => {
    window.setTimeout(() => {
      selectedSlot = '1:00';
      selectedPeriod = 'AM';
      display.textContent = 'Select a time';
      display.classList.add('is-placeholder');
      closePanel();
      syncSelection();
    }, 0);
  });

  buildOptions();
  syncSelection();
}

function sendBookingToWhatsApp(form) {
  const data = new FormData(form);
  const rawDate = String(data.get('date') || '');
  const dateParts = rawDate.split('-');
  const displayDate = dateParts.length === 3
    ? `${dateParts[2]}/${dateParts[1]}/${dateParts[0]}`
    : rawDate;
  const displayTime = String(data.get('time') || '').trim();

  const message = [
    'Hello Riverbird, I would like to book a consultation.',
    '',
    `Name: ${String(data.get('name') || '').trim()}`,
    `Phone: ${String(data.get('phone') || '').trim()}`,
    `Brand Name: ${String(data.get('brand') || '').trim()}`,
    `City: ${String(data.get('city') || '').trim()}`,
    `Preferred Date: ${displayDate}`,
    `Preferred Time: ${displayTime}`
  ].join('\n');

  const whatsappNumber = RIVERBIRD_CONTACT.phoneTel.replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  return true;
}

function initForms() {
  initProductionSafety();
  initBookingDateField();
  initBookingTimeField();
  bindFormSubmit('enquiry-form', 'Thank you â€” your enquiry was received. We will contact you within one business day.');
  bindFormSubmit(
    'booking-form',
    'WhatsApp opened with your booking details. Press Send there to complete your request.',
    sendBookingToWhatsApp
  );
  bindFormSubmit('apply-form', 'Your application was successfully uploaded. Our recruitment cell will review it.');
  bindFormSubmit('web-quote-form', 'Thank you — your website requirements were received. Our development team will contact you within one business day.');
  initWebQuoteModal();
}

function showFormSuccess(form, successMsg) {
  form.reset();

  const successDiv = document.createElement('div');
  successDiv.className = 'form-success-msg fade-in';
  successDiv.textContent = successMsg;
  form.insertBefore(successDiv, form.firstChild);

  setTimeout(() => {
    successDiv.remove();
  }, 8000);
}

function bindFormSubmit(formId, successMsg, onValidSubmit = null) {
  const form = document.getElementById(formId);
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (isHoneypotTripped(form)) {
      return;
    }

    let hasError = false;

    form.querySelectorAll('.form-error-msg').forEach(el => el.remove());
    form.querySelectorAll('.form-input--error').forEach(el => el.classList.remove('form-input--error'));

    form.querySelectorAll('[required]').forEach(input => {
      if (!input.value.trim()) {
        hasError = true;
        const customTriggerId = input.type === 'hidden'
          ? { 'booking-date': 'booking-date-trigger', 'booking-time': 'booking-time-trigger' }[input.id]
          : null;
        const visibleControl = customTriggerId ? document.getElementById(customTriggerId) : input;
        visibleControl?.classList.add('form-input--error');

        const err = document.createElement('span');
        err.className = 'form-error-msg';
        err.textContent = 'This field is required.';
        input.parentElement.appendChild(err);
      }
    });

    const emailInput = form.querySelector('input[type="email"]');
    if (emailInput && emailInput.value.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailInput.value.trim())) {
        hasError = true;
        emailInput.classList.add('form-input--error');

        const err = document.createElement('span');
        err.className = 'form-error-msg';
        err.textContent = 'Please enter a valid email address.';
        emailInput.parentElement.appendChild(err);
      }
    }

    const phoneInput = form.querySelector('input[type="tel"]');
    if (phoneInput && phoneInput.hasAttribute('required')) {
      const digits = phoneInput.value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        hasError = true;
        phoneInput.classList.add('form-input--error');

        const err = document.createElement('span');
        err.className = 'form-error-msg';
        err.textContent = 'Please enter a valid phone number (10â€“15 digits).';
        phoneInput.parentElement.appendChild(err);
      }
    }

    if (hasError) return;

    if (onValidSubmit) {
      const submitted = onValidSubmit(form);
      if (submitted !== false) {
        showFormSuccess(form, successMsg);
      }
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';

    setTimeout(() => {

      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = originalText;

      const successDiv = document.createElement('div');
      successDiv.className = 'form-success-msg fade-in';
      successDiv.textContent = successMsg;
      form.insertBefore(successDiv, form.firstChild);

      setTimeout(() => {
        successDiv.remove();
      }, 8000);

    }, 1500);
  });
}

const TECH_DATA = {
  html5: {
    name: 'HTML5',
    category: 'Frontend',
    description: 'Semantic markup standard for web documents, providing structure, accessibility, and SEO foundations.',
    experience: 'Expert',
    usecases: 'Semantic Web, SPA Structure, SEO Schema Markup',
    related: ['css3', 'javascript'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L2 5l1.8 14.2L12 22l8.2-2.8L22 5zM17.8 8.8h-7.2l-.3 1.8h7.2l-.5 4.8-5 1.7-5-1.7-.3-2.6h1.8l.2 1.4 3.3 1.1 3.3-1.1.3-2.8H7.3l.7-5.4h10.2z"/></svg>`
  },
  css3: {
    name: 'CSS3',
    category: 'Frontend',
    description: 'Advanced responsive presentation sheets, utilizing CSS grid, flexbox, custom variables, and keyframe animations.',
    experience: 'Expert',
    usecases: 'User Interface Design, Animations, Responsive Layouts',
    related: ['html5', 'javascript'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L2 5l1.8 14.2L12 22l8.2-2.8L22 5zM17.3 9.3h-6.7l-.3 1.8h6.7l-.4 3.7-4.6 1.5-4.6-1.5-.2-1.8h1.8l.1.9 3 1 3-1 .2-2.2H7.6l.5-4.4h9.7z"/></svg>`
  },
  javascript: {
    name: 'JavaScript ES6+',
    category: 'Frontend',
    description: 'High-performance scripting language, using modern async/await patterns, ES Modules, and native DOM APIs.',
    experience: 'Expert',
    usecases: 'Interactive Logic, State Management, API Communication',
    related: ['html5', 'css3', 'react', 'typescript'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 3h18v18H3zm13.3 12.3c-.2-1-.8-1.5-1.8-1.5-1.1 0-1.6.6-1.6 1.5 0 .9.5 1.3 1.6 1.8l1 .4c1.6.6 2.5 1.4 2.5 3.1 0 2-1.6 3.2-3.8 3.2-2.2 0-3.6-1.1-3.9-2.9h2c.2 1 .9 1.4 1.8 1.4 1 0 1.6-.4 1.6-1.2 0-.8-.4-1.1-1.4-1.5l-1-.4c-1.6-.6-2.5-1.4-2.5-3.1 0-1.8 1.4-3.1 3.6-3.1 2 0 3.3 1 3.7 2.7zm-6.2-2.1v9h-2v-9z"/></svg>`
  },
  react: {
    name: 'React',
    category: 'Frontend',
    description: 'Component-driven UI library for building dynamic, single-page client applications with fast virtual rendering.',
    experience: 'Expert',
    usecases: 'SaaS Dashboards, Dynamic Web Applications, Component Systems',
    related: ['typescript', 'graphql', 'javascript'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(90 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(150 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>`
  },
  vue: {
    name: 'Vue.js',
    category: 'Frontend',
    description: 'Progressive, lightweight user interface framework featuring two-way reactive binding and modular composition APIs.',
    experience: 'Intermediate',
    usecases: 'Frontends, Interactive Page Sections, SPAs',
    related: ['javascript', 'typescript'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M22 3.5h-3.8L12 13.7 5.8 3.5H2l10 17z"/><path d="M18.2 3.5H15l-3 5-3-5H5.8L12 14z"/></svg>`
  },
  typescript: {
    name: 'TypeScript',
    category: 'Frontend',
    description: 'Strictly typed superset of JavaScript, preventing compiler errors and ensuring type safety on large-scale builds.',
    experience: 'Expert',
    usecases: 'Enterprise Codebases, Scalable Core Libraries, API Contracts',
    related: ['javascript', 'react', 'node'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M3 3h18v18H3zm13.8 9H11.5v9h-2v-9H4.6v-2h12.2zM21 16.5c0-1.8-1.5-3-3.6-3-2.1 0-3.6 1.2-3.6 3v4.5h2V16.5c0-.8.6-1.2 1.6-1.2s1.6.4 1.6 1.2v4.5h2z"/></svg>`
  },
  node: {
    name: 'Node.js',
    category: 'Backend',
    description: 'Asynchronous event-driven JavaScript runtime built on Chrome\'s V8 engine, powering scalable network apps.',
    experience: 'Expert',
    usecases: 'REST & GraphQL APIs, Microservices, Real-time Servers',
    related: ['typescript', 'postgresql', 'mongodb', 'redis'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 2L3.5 7v10L12 22l8.5-5V7zm-1.5 15.3l-4.5-2.6v-5.2l4.5 2.6zm6-3.4l-4.5 2.6V11.3l4.5-2.6z"/></svg>`
  },
  python: {
    name: 'Python',
    category: 'Backend',
    description: 'High-level general purpose language popular for scripting, automated pipelines, data science, and web APIs.',
    experience: 'Expert',
    usecases: 'Data Analysis, Automation Scripts, AI Integrations, APIs',
    related: ['postgresql', 'mongodb'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2A10 10 0 0 0 2 12c0 2 .5 3.9 1.5 5.5l1.5-1.5A8 8 0 0 1 4 12c0-4.4 3.6-8 8-8s8 3.6 8 8-3.6 8-8 8c-2 0-3.9-.7-5.5-2l-1.5 1.5c2 1.6 4.6 2.5 7 2.5a10 10 0 0 0 10-10A10 10 0 0 0 12 2z"/></svg>`
  },
  postgresql: {
    name: 'PostgreSQL',
    category: 'Backend',
    description: 'Powerful, open source object-relational database system with strong reliability, SQL compliance, and JSON support.',
    experience: 'Expert',
    usecases: 'Relational Data Storage, User Analytics, Structured Inventories',
    related: ['node', 'python'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><circle cx="12" cy="11" r="3"/></svg>`
  },
  mongodb: {
    name: 'MongoDB',
    category: 'Backend',
    description: 'NoSQL document-oriented database designed for developer agility, flexible BSON schemas, and seamless scaling.',
    experience: 'Expert',
    usecases: 'Content Inventories, Document Storage, Flexible Schemas',
    related: ['node', 'python'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2C8.7 5.3 7 9.3 7 12c0 3 1.3 6 5 10 3.7-4 5-7 5-10 0-2.7-1.7-6.7-5-10z"/></svg>`
  },
  redis: {
    name: 'Redis',
    category: 'Backend',
    description: 'In-memory data structure store used as a distributed, ultra-fast cache, session manager, and message broker.',
    experience: 'Expert',
    usecases: 'Data Caching, Session Management, Real-time Queueing',
    related: ['node'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5zm-10 10l10 5 10-5-10-3zm0 5l10 5 10-5-10-3z"/></svg>`
  },
  graphql: {
    name: 'GraphQL',
    category: 'Backend',
    description: 'Query language and server runtime for APIs, letting clients request exactly the data they need and nothing more.',
    experience: 'Expert',
    usecases: 'Federated APIs, Client Fetching Optimization, High-speed APIs',
    related: ['react', 'node'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5"/><polygon points="12 6.5 17.5 10 17.5 14 12 17.5 6.5 14 6.5 10"/></svg>`
  },
  aws: {
    name: 'AWS',
    category: 'Cloud & DevOps',
    description: 'Comprehensive global cloud services suite, hosting scalable virtual instances, databases, and serverless compute.',
    experience: 'Expert',
    usecases: 'Infrastructure Hosting, Serverless Functions, S3 Storage',
    related: ['docker', 'kubernetes', 'terraform'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19.4 13c0-2-1.3-3-3-3-1.6 0-3 1-3 3s1.4 3 3 3c1.7 0 3-1 3-3zm-6-6.5a8.5 8.5 0 0 0-8.5 8.5c0 4.7 3.8 8.5 8.5 8.5a8.4 8.4 0 0 0 7.8-5.3h-2.2a6.2 6.2 0 1 1-5.6-7.4c2.6 0 4.8 1.6 5.6 3.9h2.2A8.4 8.4 0 0 0 13.4 6.5z"/></svg>`
  },
  gcp: {
    name: 'Google Cloud',
    category: 'Cloud & DevOps',
    description: 'Highly secure cloud computing platform popular for container native management, analytical engines, and global scale.',
    experience: 'Intermediate',
    usecases: 'Container Clusters, Big Data Compute, Analytics Pipeline',
    related: ['kubernetes', 'docker'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`
  },
  docker: {
    name: 'Docker',
    category: 'Cloud & DevOps',
    description: 'Industry standard OS virtualization platform packaging software services inside isolated, portable container boxes.',
    experience: 'Expert',
    usecases: 'Service Containerization, Consistent Dev Environments',
    related: ['aws', 'kubernetes', 'gcp', 'cicd'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="2" y1="10" x2="22" y2="10"/><line x1="12" y1="3" x2="12" y2="17"/></svg>`
  },
  kubernetes: {
    name: 'Kubernetes',
    category: 'Cloud & DevOps',
    description: 'Open source container orchestration engine automating deployment, cloud scaling, and load-balancing of clusters.',
    experience: 'Expert',
    usecases: 'Cluster Management, High Availability APIs, Cloud Scale',
    related: ['docker', 'aws', 'gcp'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2v20M2 12h20M5.6 5.6l12.8 12.8M5.6 18.4L18.4 5.6"/></svg>`
  },
  cicd: {
    name: 'CI/CD',
    category: 'Cloud & DevOps',
    description: 'Continuous Integration and Deployment pipelines automating unit tests, package builds, and instant cloud releases.',
    experience: 'Expert',
    usecases: 'Automated Testing, Production Releases, Code Quality Audits',
    related: ['docker', 'aws'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12s4.48 10 10 10c2.37 0 4.55-.83 6.27-2.22l-1.42-1.42C15.58 19.34 13.88 20 12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8c0 1.88-.66 3.58-1.76 4.93l1.42 1.42C21.17 16.55 22 14.37 22 12z"/><polyline points="12 8 12 12 15 15"/></svg>`
  },
  terraform: {
    name: 'Terraform',
    category: 'Cloud & DevOps',
    description: 'Infrastructure as Code deployment engine creating cloud resources automatically using standard declaration models.',
    experience: 'Expert',
    usecases: 'Infrastructure Automation, Multi-cloud Provisioning',
    related: ['aws'],
    icon: `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10h10V4H7zM7 20h10v-6H7z"/><rect x="2" y="2" width="20" height="20" rx="2" ry="2"/></svg>`
  }
};

function initOrbitalSystem() {
  const container = document.querySelector('.orbital-system-container');
  if (!container) return;

  const nodesContainer = container.querySelector('.orbital-nodes-container');
  const svg = container.querySelector('.orbital-connections-svg');
  const infoPanel = container.querySelector('.orbital-info-panel');
  const placeholder = infoPanel.querySelector('.orbital-info-placeholder');
  const content = infoPanel.querySelector('.orbital-info-content');

  const keys = Object.keys(TECH_DATA);
  const totalNodes = keys.length;

  // Dimensions and layout variables matching the SVG viewBox (540x540)
  const center = 270;
  const radius = 210;

  let currentAngle = 0;
  let isPaused = false;
  let selectedNodeKey = null;

  // Build the node elements
  const nodeElements = keys.map((key, i) => {
    const data = TECH_DATA[key];
    const baseAngle = (i * 360) / totalNodes;

    const el = document.createElement('div');
    el.className = 'orbital-node';
    el.setAttribute('data-tech', key);
    el.innerHTML = `
      <div class="orbital-node-icon">${data.icon}</div>
      <div class="orbital-node-label">${data.name}</div>
    `;

    nodesContainer.appendChild(el);

    el.addEventListener('click', () => {
      if (selectedNodeKey === key) {
        // Deselect
        selectedNodeKey = null;
        placeholder.style.display = 'block';
        content.style.display = 'none';
        drawConnections();
      } else {
        selectedNodeKey = key;
        showInfo(key);
        drawConnections();
      }
      updateActiveStates();
    });

    el.addEventListener('mouseenter', () => {
      isPaused = true;
    });

    el.addEventListener('mouseleave', () => {
      if (!selectedNodeKey) {
        isPaused = false;
      }
    });

    return {
      el,
      key,
      baseAngle: (baseAngle * Math.PI) / 180
    };
  });

  // Pause rotation on orbital system hover
  const sys = container.querySelector('.orbital-system');
  sys.addEventListener('mouseenter', () => { isPaused = true; });
  sys.addEventListener('mouseleave', () => { if (!selectedNodeKey) isPaused = false; });

  // Soft click anchor
  const core = container.querySelector('.orbital-core');
  core.addEventListener('click', () => {
    selectedNodeKey = null;
    isPaused = false;
    placeholder.style.display = 'block';
    content.style.display = 'none';
    updateActiveStates();
    drawConnections();
  });

  function updateActiveStates() {
    nodeElements.forEach(item => {
      item.el.classList.remove('active', 'related');
      if (item.key === selectedNodeKey) {
        item.el.classList.add('active');
      } else if (selectedNodeKey) {
        const activeData = TECH_DATA[selectedNodeKey];
        if (activeData.related.includes(item.key)) {
          item.el.classList.add('related');
        }
      }
    });
  }

  function showInfo(key) {
    const data = TECH_DATA[key];
    placeholder.style.display = 'none';
    content.style.display = 'block';

    content.querySelector('.info-title').textContent = data.name;
    content.querySelector('.info-category').textContent = data.category;
    content.querySelector('.info-desc').textContent = data.description;
    content.querySelector('.info-exp').textContent = data.experience;
    content.querySelector('.info-usecases').textContent = data.usecases;

    const relatedTags = content.querySelector('.info-related-tags');
    relatedTags.innerHTML = data.related.map(rKey => {
      const relData = TECH_DATA[rKey];
      return `<span class="related-tag" data-tech="${rKey}">${relData ? relData.name : rKey}</span>`;
    }).join('');

    relatedTags.querySelectorAll('.related-tag').forEach(tag => {
      tag.addEventListener('click', () => {
        const k = tag.getAttribute('data-tech');
        selectedNodeKey = k;
        showInfo(k);
        drawConnections();
        updateActiveStates();
      });
    });
  }

  // Draw SVG lines between the selected node and its related nodes
  function drawConnections() {
    svg.innerHTML = '';
    if (!selectedNodeKey) return;

    const activeNode = nodeElements.find(n => n.key === selectedNodeKey);
    if (!activeNode) return;

    const activeData = TECH_DATA[selectedNodeKey];

    // Core center coords
    const activeX = center + radius * Math.cos(activeNode.baseAngle + currentAngle);
    const activeY = center + radius * Math.sin(activeNode.baseAngle + currentAngle);

    // Draw connection to the central core first
    const coreLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    coreLine.setAttribute('x1', activeX);
    coreLine.setAttribute('y1', activeY);
    coreLine.setAttribute('x2', center);
    coreLine.setAttribute('y2', center);
    coreLine.setAttribute('class', 'connection-line connection-line-core');
    svg.appendChild(coreLine);

    // Draw connections to related nodes
    activeData.related.forEach(relKey => {
      const relNode = nodeElements.find(n => n.key === relKey);
      if (!relNode) return;

      const relX = center + radius * Math.cos(relNode.baseAngle + currentAngle);
      const relY = center + radius * Math.sin(relNode.baseAngle + currentAngle);

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', activeX);
      line.setAttribute('y1', activeY);
      line.setAttribute('x2', relX);
      line.setAttribute('y2', relY);
      line.setAttribute('class', 'connection-line');
      svg.appendChild(line);
    });
  }

  // Main animation frame loop
  function tick() {
    if (!isPaused) {
      currentAngle += 0.002; // Very slow rotation: ~20-30 seconds per revolution

      // Update node DOM positions
      nodeElements.forEach(item => {
        const angle = item.baseAngle + currentAngle;
        const x = center + radius * Math.cos(angle);
        const y = center + radius * Math.sin(angle);

        // Express position in percentages of the 540x540 canvas to support scale responsiveness
        const pctX = (x / 540) * 100;
        const pctY = (y / 540) * 100;

        item.el.style.left = `${pctX}%`;
        item.el.style.top = `${pctY}%`;
      });

      // Update lines dynamically if rotation is moving (usually paused when clicked, but safe to update)
      if (selectedNodeKey) {
        drawConnections();
      }
    }
    requestAnimationFrame(tick);
  }

  // Kick off the loop
  tick();
}

/**
 * Client Testimonials for Riverbird.
 */

const testimonials = [
  {
    quote: "Riverbird delivered a highly secure, high-performance software system that integrated seamlessly into our manufacturing sites. Their engineering expertise is world-class.",
    author: "Rajesh Kumar",
    role: "Chief Technology Officer",
    company: "Meridian Industries",
    avatar: "assets/images/avatar_rajesh.jpg"
  },
  {
    quote: "The digital marketing campaigns run by Riverbird transformed our acquisition loops. Their technical SEO audits and paid ads models exceeded our growth metrics.",
    author: "Priya Sharma",
    role: "VP of Growth & Marketing",
    company: "TechVenture Solutions",
    avatar: "assets/images/avatar_priya.jpg"
  },
  {
    quote: "Sourcing talent is a major bottleneck in our operations. Riverbird's staffing cell deployed pre-vetted engineers who were productive on day one.",
    author: "Arun Menon",
    role: "Director of Operations",
    company: "Coastal Summit Group",
    avatar: "assets/images/avatar_arun.jpg"
  }
];

/**
 * Corporate Case Studies for Riverbird.
 */

const caseStudies = [
  {
    id: "fashyfi-launch",
    title: "Launching Fashyfi â€” E-Commerce Scaling",
    client: "Fashyfi Inc.",
    category: "Product Development & Marketing",
    tagline: "Building and marketing a global social e-commerce solution.",
    description: "Riverbird engineered Fashyfi from a simple wireframe into a high-performance web platform, followed by a data-driven digital marketing campaign that acquired 100k+ active users within 90 days.",
    results: [
      { metric: "100K+", label: "Active Users" },
      { metric: "185ms", label: "Page Load Speed" },
      { metric: "4.2x", label: "Marketing ROI" }
    ],
    image: "assets/images/case_fashyfi.jpg"
  },
  {
    id: "meridian-erp",
    title: "Meridian Industrial Systems â€” Enterprise ERP",
    client: "Meridian Systems",
    category: "Software Development",
    tagline: "Modernizing manufacturing workflows for enterprise operations.",
    description: "We replaced Meridian's legacy manufacturing database with a secure, real-time microservices dashboard, tracking materials, shipping logs, and employee schedules across five factories.",
    results: [
      { metric: "35%", label: "Operational Speedup" },
      { metric: "99.99%", label: "System Uptime" },
      { metric: "$1.2M", label: "Yearly Savings" }
    ],
    image: "assets/images/case_meridian.jpg"
  },
  {
    id: "techventure-staffing",
    title: "TechVenture Inc. â€” Dedicated Engineering Cell",
    client: "TechVenture Solutions",
    category: "Staffing Solutions",
    tagline: "Deploying a pre-vetted team of 15 senior developers.",
    description: "TechVenture needed to scale their database team to meet client launch schedules. Riverbird sourced, screened, and deployed 15 senior developers within two weeks, completing the project on schedule.",
    results: [
      { metric: "14 Days", label: "Deployment Time" },
      { metric: "100%", label: "SLA Compliance" },
      { metric: "15", label: "Senior Engineers Placed" }
    ],
    image: "assets/images/case_techventure.jpg"
  }
];

/**
 * Open job positions at Riverbird.
 */

const jobListings = [
  {
    id: "snr-backend-eng",
    title: "Senior Backend Engineer (Python/Django)",
    department: "it",
    location: "Chennai, India (Hybrid)",
    type: "Full-Time",
    experience: "5+ Years",
    description: "Lead the development of custom enterprise backend solutions, microservice endpoints, and schema design for manufacturing scale operations."
  },
  {
    id: "frontend-dev",
    title: "Frontend Architect (Vanilla JS/CSS3)",
    department: "it",
    location: "Chennai, India (On-Site)",
    type: "Full-Time",
    experience: "3+ Years",
    description: "Build premium, performant, and responsive web pages and digital interfaces with pure vanilla technologies. Focus on Lighthouse scores."
  },
  {
    id: "digital-marketing-lead",
    title: "Digital Marketing Specialist (Paid Ads)",
    department: "marketing",
    location: "Remote (India)",
    type: "Full-Time",
    experience: "4+ Years",
    description: "Design, launch, and optimize paid advertising campaigns, lead generation forms, and ROI dashboards for startup and corporate clients."
  },
  {
    id: "video-animator",
    title: "Motion Graphic Designer & Video Editor",
    department: "marketing",
    location: "Chennai, India (Hybrid)",
    type: "Contract",
    experience: "2+ Years",
    description: "Produce premium explainer videos, brand trailers, and motion graphic assets for digital launch channels."
  },
  {
    id: "intern-dev",
    title: "Web Engineering Intern",
    department: "internship",
    location: "Chennai, India (On-Site)",
    type: "Internship (6 Months)",
    experience: "Freshers Welcome",
    description: "Learn and construct semantic web components, CSS layouts, and simple ES modules. Potential for conversion to full-time."
  }
];

/**
 * Editorial Blog Posts for Riverbird.
 */

const blogs = [
  {
    id: "vanilla-js-performance",
    title: "Why We Choose Vanilla JS for Enterprise Scaling",
    category: "Engineering",
    excerpt: "Exploring the latency, asset size, and long-term maintenance advantages of building core systems without heavy framework dependencies.",
    date: "June 10, 2026",
    readTime: "5 Min Read",
    image: "assets/images/blog_vanilla.jpg",
    body: [
      "Enterprise teams often default to large JavaScript frameworks. At Riverbird, we evaluate whether that complexity is truly required for the business outcome.",
      "Vanilla ES modules keep payloads small, reduce build overhead, and make long-term maintenance predictable â€” especially for marketing sites and internal dashboards that must stay fast on mobile networks.",
      "When we do adopt frameworks, it is because the product roadmap genuinely needs them â€” not because it is the default template."
    ]
  },
  {
    id: "seo-lighthouse-metrics",
    title: "Cracking the Google PageRank: A 100/100 Lighthouse Story",
    category: "Marketing",
    excerpt: "How we structured our HTML tags, lazyloaded assets, and streamlined script payloads to achieve maximum SEO search indexing.",
    date: "June 05, 2026",
    readTime: "7 Min Read",
    image: "assets/images/blog_seo.jpg",
    body: [
      "Technical SEO starts with crawlable HTML, semantic headings, and metadata that matches what users search for.",
      "We pair on-page structure with performance work: compressed images, deferred scripts, and layout-stable hero sections so Lighthouse and real users both see fast first paints.",
      "Local businesses benefit when NAP data, schema, and Google Business Profile align with the live website â€” we treat that as one system, not three separate tasks."
    ]
  },
  {
    id: "talent-acquisition-pipeline",
    title: "RPO Blueprint: Sourcing Senior Engineers in Under 14 Days",
    category: "Staffing",
    excerpt: "Vetting developers requires speed and technical accuracy. Here is the operational checklist our recruitment cell uses to find the top 2% talent.",
    date: "May 28, 2026",
    readTime: "6 Min Read",
    image: "assets/images/blog_talent.jpg",
    body: [
      "Hiring velocity only works when screening is technical enough to protect your team from mis-hires.",
      "Our pipeline combines structured interviews, practical assessments, and reference checks tuned to the stack you run in production.",
      "For digital marketing and operations roles, we apply the same discipline â€” clear scorecards, accountable timelines, and transparent feedback to candidates."
    ]
  }
];

/**
 * Brand services and process details for Riverbird.
 */

const developmentSolutions = {
  process: [
    {
      step: "01",
      title: "Discovery & Blueprint",
      description: "Analyzing infrastructure requirements, designing layout wireframes, and writing technical blueprints."
    },
    {
      step: "02",
      title: "Architect & Build",
      description: "Setting up design tokens, coding modular files, and implementing server/database integrations."
    },
    {
      step: "03",
      title: "Integrate & Secure",
      description: "Performing strict unit testing, setting up SSL, encryption protocols, and performance profiling."
    },
    {
      step: "04",
      title: "Deploy & Scale",
      description: "Releasing to production environments via continuous integration pipelines with active monitoring."
    },
    {
      step: "05",
      title: "Monitor & Support",
      description: "24/7 uptime checks, error tracking, and SLA-backed response so production stays healthy after launch."
    },
    {
      step: "06",
      title: "Optimize & Iterate",
      description: "Performance tuning, A/B feedback loops, and incremental releases across web, mobile, and backend surfaces."
    },
    {
      step: "07",
      title: "Handoff & Grow",
      description: "Documentation, team training, and a roadmap for new features so your platform keeps scaling with the business."
    }
  ]
};

const ICONS = {
  software: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>`,

  web: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`,

  app: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`,

  marketing: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`,

  design: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.7255 3.09032 17.1962 4.85857 19C5.03345 19.1749 5.099 19.426 5.02194 19.6601C4.78604 20.377 4.66136 21.1402 4.66136 21.9333C4.66136 21.9702 4.69123 22 4.72808 22C6.18342 22 7.52044 21.4646 8.54807 20.58C8.75168 20.4047 9.04354 20.3853 9.26786 20.5099C10.1264 20.9868 11.0331 21.2599 12 21.2599V22Z"></path><circle cx="7.5" cy="10.5" r="1.5"></circle><circle cx="11.5" cy="7.5" r="1.5"></circle><circle cx="16.5" cy="9.5" r="1.5"></circle></svg>`,

  video: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M23 7l-7 5 7 5V7z"></path><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`,

  tag: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>`,

  user: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,

  megaphone: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,

  search: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,

  dollar: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`,

  target: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>`,

  handshake: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,

  userPlus: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>`,

  manpower: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,

  settings: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`,

  building: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><rect x="2" y="2" width="20" height="20" rx="2" ry="2"></rect><path d="M9 22V12h6v10"></path><path d="M8 7h.01"></path><path d="M16 7h.01"></path><path d="M8 12h.01"></path><path d="M16 12h.01"></path></svg>`,

  zap: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,

  bag: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>`,

  upload: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>`,

  arrowRight: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>`,

  chevronDown: `<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg" class="rb-icon"><path d="M1 1L5 5L9 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

  location: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,

  mail: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" class="rb-icon"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`
};

function getIcon(key) {
  return ICONS[key] || '';
}

function renderTestimonials(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = testimonials.map(item => `
    <div class="card-testimonial reveal stagger-item">
      <p class="card-testimonial__quote">"${item.quote}"</p>
      <div class="card-testimonial__author">
        <div class="card-testimonial__avatar scale-pulse" style="background-color: var(--color-primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700; font-family: var(--font-primary);">
          ${item.author.charAt(0)}
        </div>
        <div class="card-testimonial__info">
          <h4>${item.author}</h4>
          <p>${item.role}, ${item.company}</p>
        </div>
      </div>
    </div>
  `).join('');
}

function renderCaseStudies(containerId, limit = 3) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const items = caseStudies.slice(0, limit);

  container.innerHTML = items.map((study, index) => `
    <div class="card card-showcase reveal stagger-item parallax-layer" data-speed="${0.2 + (index * 0.1)}">

      <div class="card-showcase__bg morph-shape" style="background: linear-gradient(135deg, var(--color-bg-alt) 0%, rgba(245,93,45,0.15) 100%); position:absolute; width:100%; height:100%; top:0; left:0; z-index:1;"></div>
      <div class="card-showcase__content">
        <span class="label-text wipe-in" style="color: var(--color-primary); margin-bottom: var(--space-8);">${study.category}</span>
        <h3 class="card-showcase__title h3">${study.title}</h3>
        <p class="card-showcase__desc">${study.tagline}</p>
        <div style="display: flex; gap: var(--space-24); margin-top: var(--space-16); border-top: 1px solid var(--color-border); padding-top: var(--space-16);">
          ${study.results.map(res => `
            <div class="reveal">
              <div class="counter-num" style="font-family: var(--font-primary); font-size: 1.25rem; font-weight: 700; color: var(--color-primary);">${res.metric}</div>
              <div style="font-size: 0.75rem; color: var(--color-text-muted);">${res.label}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `).join('');
}

function getJobIllustration(job) {
  const byId = {
    'snr-backend-eng': `
      <svg class="job-card__art" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="38" y="28" width="124" height="78" rx="8" stroke="#1a1a1a" stroke-width="2.2"/>
        <path d="M52 98h96" stroke="#1a1a1a" stroke-width="2.2"/>
        <rect x="88" y="98" width="24" height="8" fill="#F55D2D"/>
        <path d="M58 48h48M58 58h72M58 68h56" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
        <circle cx="148" cy="52" r="10" fill="#F55D2D" opacity="0.9"/>
        <path d="M30 118h140" stroke="#d1d5db" stroke-width="2" stroke-linecap="round"/>
      </svg>`,
    'frontend-dev': `
      <svg class="job-card__art" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="34" y="22" width="132" height="88" rx="10" stroke="#1a1a1a" stroke-width="2.2"/>
        <rect x="44" y="34" width="48" height="36" rx="4" stroke="#F55D2D" stroke-width="2"/>
        <path d="M104 40h44M104 52h36M104 64h28" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
        <path d="M56 86l10 8 18-22" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="158" cy="108" r="14" stroke="#1a1a1a" stroke-width="2"/>
        <path d="M152 108h12M158 102v12" stroke="#F55D2D" stroke-width="2"/>
      </svg>`,
    'digital-marketing-lead': `
      <svg class="job-card__art" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="28" y="88" width="24" height="40" rx="3" stroke="#1a1a1a" stroke-width="2"/>
        <rect x="58" y="72" width="24" height="56" rx="3" stroke="#1a1a1a" stroke-width="2"/>
        <rect x="88" y="56" width="24" height="72" rx="3" fill="#F55D2D" opacity="0.85"/>
        <rect x="118" y="68" width="24" height="60" rx="3" stroke="#1a1a1a" stroke-width="2"/>
        <path d="M36 44h92l16 20H36V44z" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="152" cy="42" r="12" stroke="#F55D2D" stroke-width="2.2"/>
        <path d="M146 42h12M152 36v12" stroke="#F55D2D" stroke-width="2"/>
      </svg>`,
    'video-animator': `
      <svg class="job-card__art" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="40" y="36" width="120" height="72" rx="8" stroke="#1a1a1a" stroke-width="2.2"/>
        <path d="M88 58l28 16-28 16V58z" fill="#F55D2D"/>
        <circle cx="56" cy="118" r="10" stroke="#1a1a1a" stroke-width="2"/>
        <path d="M120 118h52" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
        <rect x="132" y="28" width="36" height="8" rx="2" fill="#F55D2D" opacity="0.7"/>
      </svg>`,
    'intern-dev': `
      <svg class="job-card__art" viewBox="0 0 200 150" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M100 24l40 72H60L100 24z" stroke="#1a1a1a" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="100" cy="78" r="10" fill="#F55D2D"/>
        <path d="M72 118c8-12 48-12 56 0" stroke="#1a1a1a" stroke-width="2.2" stroke-linecap="round"/>
        <rect x="46" y="104" width="108" height="22" rx="6" stroke="#1a1a1a" stroke-width="2"/>
        <path d="M58 115h24M118 115h24" stroke="#9ca3af" stroke-width="2" stroke-linecap="round"/>
      </svg>`
  };

  if (byId[job.id]) return byId[job.id];

  const fallback = {
    it: byId['snr-backend-eng'],
    marketing: byId['digital-marketing-lead'],
    internship: byId['intern-dev']
  };
  return fallback[job.department] || byId['snr-backend-eng'];
}

function renderJobs(containerId, filterDept = 'all') {
  const container = document.getElementById(containerId);
  if (!container) return;

  const filteredJobs = filterDept === 'all'
    ? jobListings
    : jobListings.filter(job => job.department === filterDept);

  if (filteredJobs.length === 0) {
    container.innerHTML = `<p class="text-center body-text careers-jobs-grid__empty">No positions open in this department at this time.</p>`;
    return;
  }

  container.innerHTML = filteredJobs.map(job => `
    <article class="job-card job-card--grid reveal">
      <div class="job-card__visual">
        ${getJobIllustration(job)}
      </div>
      <div class="job-card__body">
        <h3 class="job-card__title">${job.title}</h3>
        <p class="job-card__desc">${job.description}</p>
        <a href="#apply-section" class="btn btn--outline btn--sm job-card__apply apply-job-trigger" data-job="${job.title}">Apply Now</a>
      </div>
    </article>
  `).join('');

  container.querySelectorAll('.apply-job-trigger').forEach(trigger => {
    trigger.addEventListener('click', (e) => {
      const link = e.currentTarget;
      const jobTitle = link.getAttribute('data-job');
      const formInput = document.getElementById('apply-job-input');
      if (formInput && jobTitle) {
        formInput.value = jobTitle;
      }
    });
  });

  scanAndObserve(container);
}

function getBlogBySlug(slug) {
  return blogs.find(post => post.id === slug);
}

function renderBlogListing(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = blogs.map((post, index) => {
    const articleUrl = resolvePath(`blog_article.html?slug=${encodeURIComponent(post.id)}`);
    const delay = index < 6 ? `delay-${index % 3 + 1}` : '';
    return `
      <div class="card reveal ${delay} stagger-item">
        <div style="height: 180px; width: 100%; border-radius: var(--radius-sm); background: linear-gradient(135deg, rgba(7,0,255,0.1) 0%, rgba(245,93,45,0.1) 100%); margin-bottom: var(--space-20); display: flex; align-items: center; justify-content: center; font-family: var(--font-primary); font-weight: 700; color: var(--color-primary);">
          ${post.category}
        </div>
        <span class="label-text">${post.category}</span>
        <h3 class="card__title h4">${post.title}</h3>
        <p class="card__desc">${post.excerpt}</p>
        <div class="flex-between" style="border-top: 1px solid var(--color-border); padding-top: var(--space-12); font-size: 0.8125rem; color: var(--color-text-muted); margin-bottom: var(--space-16);">
          <span>${post.date}</span>
          <span>${post.readTime}</span>
        </div>
        <a href="${articleUrl}" class="btn btn--text magnetic-btn">Read More &rarr;</a>
      </div>
    `;
  }).join('');
}

function renderBlogArticle() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get('slug');
  const post = slug ? getBlogBySlug(slug) : null;

  const titleEl = document.getElementById('blog-article-title');
  const metaEl = document.getElementById('blog-article-meta');
  const bodyEl = document.getElementById('blog-article-body');
  const categoryEl = document.getElementById('blog-article-category');

  if (!post || !titleEl || !bodyEl) {
    if (titleEl) titleEl.textContent = 'Article not found';
    if (bodyEl) {
      bodyEl.innerHTML = '<p class="body-text">This article may have been moved. <a href="' + resolvePath('blog.html') + '">Return to the blog</a>.</p>';
    }
    return;
  }

  document.title = `${post.title} | Riverbird Blog`;
  if (categoryEl) categoryEl.textContent = post.category;
  titleEl.textContent = post.title;
  if (metaEl) metaEl.textContent = `${post.date} Â· ${post.readTime}`;
  bodyEl.innerHTML = (post.body || []).map(paragraph => `<p class="body-text">${paragraph}</p>`).join('');
}

function renderBlogs(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = blogs.map(post => `
    <div class="card reveal">
      <div style="height: 180px; width: 100%; border-radius: var(--radius-sm); background: linear-gradient(135deg, rgba(7,0,255,0.1) 0%, rgba(245,93,45,0.1) 100%); margin-bottom: var(--space-20); display: flex; align-items: center; justify-content: center; font-family: var(--font-primary); font-weight: 700; color: var(--color-primary);">
        ${post.category} Focus
      </div>
      <span class="label-text">${post.category}</span>
      <h3 class="card__title h4">${post.title}</h3>
      <p class="card__desc">${post.excerpt}</p>
      <div class="flex-between" style="border-top: 1px solid var(--color-border); padding-top: var(--space-12); font-size: 0.8125rem; color: var(--color-text-muted);">
        <span>${post.date}</span>
        <span>${post.readTime}</span>
      </div>
    </div>
  `).join('');
}

function renderProcessSteps(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const stepIcons = [
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`,
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>`,
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>`,
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="20" x2="12" y2="10"></line><line x1="18" y1="20" x2="18" y2="4"></line><line x1="6" y1="20" x2="6" y2="16"></line></svg>`,
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"></path><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"></path><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"></path><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"></path></svg>`
  ];

  container.innerHTML = developmentSolutions.process
    .map((step, index) => `
    <article class="dev-process-flow__item reveal${index > 0 ? ` delay-${index}` : ''}" role="listitem">
      <div class="dev-process-flow__node">
        <span class="dev-process-flow__step">${step.step}</span>
        <div class="dev-process-flow__icon">${stepIcons[index] || stepIcons[0]}</div>
      </div>
      <div class="dev-process-flow__card">
        <h3 class="dev-process-flow__title">${step.title}</h3>
        <p class="dev-process-flow__desc">${step.description}</p>
      </div>
    </article>`)
    .join('');

  container.scrollLeft = 0;
}

function initDevStackShowcase() {
  const root = document.getElementById('dev-stack-showcase');
  if (!root) return;

  const tabs = root.querySelectorAll('[data-dev-stack-tab]');
  const panels = root.querySelectorAll('[data-dev-stack-panel]');

  const activate = (id) => {
    tabs.forEach((tab) => {
      const isActive = tab.getAttribute('data-dev-stack-tab') === id;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
      tab.tabIndex = isActive ? 0 : -1;
    });
    panels.forEach((panel) => {
      const isActive = panel.getAttribute('data-dev-stack-panel') === id;
      panel.classList.toggle('is-active', isActive);
      panel.hidden = !isActive;
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activate(tab.getAttribute('data-dev-stack-tab'));
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const order = Array.from(tabs);
      const index = order.indexOf(tab);
      const next = e.key === 'ArrowRight'
        ? order[(index + 1) % order.length]
        : order[(index - 1 + order.length) % order.length];
      next.focus();
      activate(next.getAttribute('data-dev-stack-tab'));
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  document.documentElement.classList.add('js-enabled');

  // No loader - instant page load
  document.body.classList.add('page-loaded');

  ensureRiverbirdSiteConfig().then(() => {
    initAnalyticsAndVerification();
    initPageKeywords();
  });

  initLayout();

  initDigitalMarketingTestimonials();

  initAnimations();

  initLiquidBackground();

  initForms();

  initFaqAccordions();
  initDetailsFaqs();
  ensurePageFaqCoverage();
  initContactPageDetails();

  const pageName = document.body.getAttribute('data-page');

  if (pageName === 'home') {
    renderCaseStudies('home-case-studies', 3);
    renderTestimonials('home-testimonials');
    initOrbitalSystem();
  }
  else if (pageName === 'development') {
    initDevStackShowcase();
  }
  else if (pageName === 'company') {
    renderBlogs('company-blog-grid');
    initStoryTimeline();
  }
  else if (pageName === 'careers') {
    const initialDept = readCareersHashDept();
    applyCareersDepartment(initialDept);
    setupCareersFilter(initialDept);
    initCareersIdCard();
    window.addEventListener('hashchange', () => {
      applyCareersDepartment(readCareersHashDept());
    });
  }
  else if (pageName === 'blog') {
    renderBlogListing('blog-posts-grid');
  }
  else if (pageName === 'blog-article') {
    renderBlogArticle();
  }
});

function initCareersIdCard() {
  const scene = document.getElementById('careers-id-scene');
  const pendulum = document.getElementById('careers-id-pendulum');
  const card = document.getElementById('careers-id-card');
  if (!scene || !pendulum || !card) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let targetRX = 0;
  let targetRY = 0;
  let targetRZ = 0;
  let currentRX = 0;
  let currentRY = 0;
  let currentRZ = 0;
  let rafId = 0;
  let pointerInside = false;
  let activePointerId = null;

  const isFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function applyTargets(clientX, clientY) {
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (clientX - rect.left) / rect.width - 0.5;
    const ny = (clientY - rect.top) / rect.height - 0.5;
    const tiltScale = isFinePointer() ? 1 : 1.15;
    targetRY = nx * 16 * tiltScale;
    targetRX = -ny * 12 * tiltScale;
    targetRZ = nx * 5 * tiltScale;
  }

  function resetTargets() {
    targetRX = 0;
    targetRY = 0;
    targetRZ = 0;
  }

  function tick() {
    const ease = pointerInside ? 0.14 : 0.08;
    currentRX = lerp(currentRX, targetRX, ease);
    currentRY = lerp(currentRY, targetRY, ease);
    currentRZ = lerp(currentRZ, targetRZ, ease);
    pendulum.style.transform = `rotateZ(${currentRZ}deg)`;
    card.style.transform = `rotateX(${currentRX}deg) rotateY(${currentRY}deg)`;
    rafId = window.requestAnimationFrame(tick);
  }

  rafId = window.requestAnimationFrame(tick);

  scene.addEventListener('pointerenter', () => {
    pointerInside = true;
  });

  scene.addEventListener('pointerleave', () => {
    pointerInside = false;
    activePointerId = null;
    if (!isFinePointer()) return;
    resetTargets();
  });

  scene.addEventListener('pointermove', (e) => {
    if (isFinePointer() && e.pointerType === 'mouse') {
      applyTargets(e.clientX, e.clientY);
      return;
    }
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    applyTargets(e.clientX, e.clientY);
  });

  scene.addEventListener('pointerdown', (e) => {
    if (isFinePointer() && e.pointerType === 'mouse') return;
    activePointerId = e.pointerId;
    pointerInside = true;
    scene.setPointerCapture(e.pointerId);
    applyTargets(e.clientX, e.clientY);
  });

  scene.addEventListener('pointerup', (e) => {
    if (activePointerId === e.pointerId) {
      activePointerId = null;
      pointerInside = false;
      try {
        scene.releasePointerCapture(e.pointerId);
      } catch (_) {
        /* ignore */
      }
      resetTargets();
    }
  });

  scene.addEventListener('pointercancel', () => {
    activePointerId = null;
    pointerInside = false;
    resetTargets();
  });

  if (typeof window.DeviceOrientationEvent !== 'undefined' && !isFinePointer()) {
    window.addEventListener(
      'deviceorientation',
      (e) => {
        if (pointerInside) return;
        const beta = typeof e.beta === 'number' ? e.beta : 45;
        const gamma = typeof e.gamma === 'number' ? e.gamma : 0;
        targetRX = Math.max(-10, Math.min(10, (beta - 48) * 0.22));
        targetRY = Math.max(-12, Math.min(12, gamma * 0.32));
        targetRZ = Math.max(-4, Math.min(4, gamma * 0.12));
      },
      { passive: true }
    );
  }

  window.addEventListener('pagehide', () => {
    if (rafId) window.cancelAnimationFrame(rafId);
  });
}

function setupCareersFilter(activeDept = 'all') {
  const filterContainer = document.querySelector('.careers-filter');
  if (!filterContainer) return;

  updateFilterButtons(activeDept);

  filterContainer.querySelectorAll('.careers-filter__btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const dept = btn.getAttribute('data-filter');
      const nextDept = dept === 'all' ? 'all' : dept;
      if (nextDept === 'all') {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      } else {
        history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${nextDept}`);
      }
      applyCareersDepartment(nextDept);
    });
  });
}

function updateFilterButtons(activeDept) {
  const filterContainer = document.querySelector('.careers-filter');
  if (!filterContainer) return;
  filterContainer.querySelectorAll('.careers-filter__btn').forEach(btn => {
    const dept = btn.getAttribute('data-filter');
    if (dept === activeDept) {
      btn.classList.add('careers-filter__btn--active');
    } else {
      btn.classList.remove('careers-filter__btn--active');
    }
  });
}


/* Preserved current-site modules during parallel app.js merge. */
function initHeroScrollAnimation() {
  const scrollArea = document.getElementById('web-hero-scroll-area');
  const screenWrapper = document.getElementById('web-hero-screen-wrapper');
  const screen     = document.getElementById('web-hero-screen');

  if (!scrollArea || !screenWrapper || !screen) return;

  // Respect system reduced-motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ Config Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const ROTX_START   = 12;    // degrees
  const ROTX_END     = 0;
  const SCALE_START  = 0.84;
  const SCALE_END    = 1;
  const TRANSY_START = 48;    // px
  const TRANSY_END   = 0;
  const PERSP        = 1400;  // px
  const LERP_SPEED   = 0.085; // [0Ã¢â‚¬â€œ1] Ã¢â‚¬â€ lower = smoother / laggier

  // Mobile uses a softer effect
  function getConfig() {
    if (window.innerWidth < 768) {
      return {
        rotXStart: 4, rotXEnd: 0,
        scaleStart: 0.95, scaleEnd: 1,
        transYStart: 18, transYEnd: 0,
        persp: 800
      };
    }
    return {
      rotXStart: ROTX_START, rotXEnd: ROTX_END,
      scaleStart: SCALE_START, scaleEnd: SCALE_END,
      transYStart: TRANSY_START, transYEnd: TRANSY_END,
      persp: PERSP
    };
  }

  // Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬ State Ã¢â€â‚¬Ã¢â€â‚¬Ã¢â€â‚¬
  const initialConfig = getConfig();
  let targetRotX   = initialConfig.rotXStart;
  let targetScale  = initialConfig.scaleStart;
  let targetTransY = initialConfig.transYStart;

  let currentRotX   = initialConfig.rotXStart;
  let currentScale  = initialConfig.scaleStart;
  let currentTransY = initialConfig.transYStart;

  let rafId    = null;
  let needsTick = false;

  function lerp(a, b, t) { return a + (b - a) * t; }

  function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

  function getScrollProgress() {
    const areaRect = scrollArea.getBoundingClientRect();
    const areaTop = window.scrollY + areaRect.top;
    const stickyTop = parseFloat(window.getComputedStyle(screenWrapper).top) || 0;

    // Begin only when the screen reaches its sticky resting point. End at the
    // moment the runway releases it, so the next section follows immediately.
    const start = areaTop + screenWrapper.offsetTop - stickyTop;
    const end = areaTop + scrollArea.offsetHeight - stickyTop - screenWrapper.offsetHeight;
    const range = Math.max(end - start, window.innerHeight * 0.35);

    return clamp((window.scrollY - start) / range, 0, 1);
  }

  function tick() {
    rafId = null;

    const cfg      = getConfig();
    const progress = getScrollProgress();

    // Map progress to target values
    // Ease-out keeps the physical approach pronounced at the beginning and
    // lets the frame settle gently into its fully flat final state.
    const p = 1 - Math.pow(1 - progress, 3);
    targetRotX   = lerp(cfg.rotXStart,   cfg.rotXEnd,   p);
    targetScale  = lerp(cfg.scaleStart,  cfg.scaleEnd,  p);
    targetTransY = lerp(cfg.transYStart, cfg.transYEnd, p);

    // Smooth interpolation
    currentRotX   = lerp(currentRotX,   targetRotX,   LERP_SPEED);
    currentScale  = lerp(currentScale,  targetScale,  LERP_SPEED);
    currentTransY = lerp(currentTransY, targetTransY, LERP_SPEED);

    screenWrapper.style.perspective = `${cfg.persp}px`;
    screen.style.transform =
      `translate3d(0, ${currentTransY.toFixed(2)}px, 0) rotateX(${currentRotX.toFixed(3)}deg) scale(${currentScale.toFixed(4)})`;

    // Keep ticking while there's visible movement
    const stillMoving =
      Math.abs(currentRotX   - targetRotX)   > 0.005 ||
      Math.abs(currentScale  - targetScale)  > 0.0002 ||
      Math.abs(currentTransY - targetTransY) > 0.05;

    if (needsTick || stillMoving) {
      needsTick = false;
      rafId = requestAnimationFrame(tick);
    }
  }

  function onScroll() {
    needsTick = true;
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Kick off an initial tick on page load
  rafId = requestAnimationFrame(tick);
}


/**
 * Scroll-driven text reveal for the "Integrate with your fav tech stack" section.
 * Ã¢â‚¬â€œ Progress is based on section position in viewport (0Ã¢â€ â€™1 as it scrolls through).
 * Ã¢â‚¬â€œ Each word reveals sequentially with slight stagger.
 * Ã¢â‚¬â€œ Uses requestAnimationFrame Ã¢â‚¬â€ NO direct DOM writes in the scroll handler.
 * Ã¢â‚¬â€œ Fully bidirectional: scrolling back reverses the animation.
 * Ã¢â‚¬â€œ Respects prefers-reduced-motion.
 */

function initTechStackScrollReveal() {
  const section = document.querySelector('.web-tech-stack-scroll');
  if (!section) return;

  // Respect reduced-motion preference Ã¢â‚¬â€ CSS already handles static reveal
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const words = Array.from(section.querySelectorAll('.web-tech-stack-scroll__word'));
  const badges = Array.from(section.querySelectorAll('.web-tech-stack-scroll__badge'));
  if (words.length === 0 && badges.length === 0) return;

  const WORD_COUNT = words.length;
  const BADGE_COUNT = badges.length;

  // Muted opacity baselines
  const MUTED_WORD_OPACITY = 0.12;
  const MUTED_BADGE_OPACITY = 0.28;

  // Overall viewport intersection animation window
  const REVEAL_START_RATIO = 0.02;
  const REVEAL_END_RATIO   = 0.62;

  // Smoothly interpolated progress arrays
  const wordProgress  = new Float32Array(WORD_COUNT).fill(0);
  const badgeProgress = new Float32Array(BADGE_COUNT).fill(0);
  const LERP_SPEED    = 0.18;

  let rafId = null;
  let dirty = false;

  /** Overall section progress (0Ã¢â€ â€™1) through viewport */
  function getSectionProgress() {
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    const totalTravel = vh + rect.height;
    const travelled   = vh - rect.top;
    const raw = travelled / totalTravel;
    const remapped = (raw - REVEAL_START_RATIO) / (REVEAL_END_RATIO - REVEAL_START_RATIO);
    return Math.min(1, Math.max(0, remapped));
  }

  /** Phase 1: Words reveal quickly as the section enters the viewport */
  function getWordTargetProgress(sectionProgress, wordIdx) {
    if (WORD_COUNT === 0) return 1;
    const windowStart = 0.00;
    const windowEnd   = 0.30;
    const slice = (windowEnd - windowStart) / WORD_COUNT;
    const wordStart = windowStart + wordIdx * slice * 0.7;
    const wordEnd   = wordStart + slice * 1.25;
    const local = (sectionProgress - wordStart) / (wordEnd - wordStart);
    return Math.min(1, Math.max(0, local));
  }

  /** Phase 2: Badges follow in a short, responsive stagger */
  function getBadgeTargetProgress(sectionProgress, badgeIdx) {
    if (BADGE_COUNT === 0) return 1;
    const windowStart = 0.10;
    const windowEnd   = 0.52;
    const slice = (windowEnd - windowStart) / BADGE_COUNT;
    const badgeStart = windowStart + badgeIdx * slice * 0.55;
    const badgeEnd   = badgeStart + slice * 1.5;
    const local = (sectionProgress - badgeStart) / (badgeEnd - badgeStart);
    return Math.min(1, Math.max(0, local));
  }

  /** Linear interpolation */
  function lerp(a, b, t) { return a + (b - a) * t; }

  /** Apply current interpolated values to DOM */
  function applyStyles() {
    const sectionProg = getSectionProgress();

    // 1. Text Words
    for (let i = 0; i < WORD_COUNT; i++) {
      const target = getWordTargetProgress(sectionProg, i);
      wordProgress[i] = lerp(wordProgress[i], target, LERP_SPEED);
      const p = wordProgress[i];
      const opacity = MUTED_WORD_OPACITY + (1 - MUTED_WORD_OPACITY) * p;
      words[i].style.setProperty('--word-progress', p.toFixed(4));
      words[i].style.setProperty('--word-opacity',  opacity.toFixed(4));
    }

    // 2. Tech Stack Logo Badges
    for (let j = 0; j < BADGE_COUNT; j++) {
      const target = getBadgeTargetProgress(sectionProg, j);
      badgeProgress[j] = lerp(badgeProgress[j], target, LERP_SPEED);
      const p = badgeProgress[j];
      const opacity = MUTED_BADGE_OPACITY + (1 - MUTED_BADGE_OPACITY) * p;
      badges[j].style.setProperty('--badge-progress', p.toFixed(4));
      badges[j].style.setProperty('--badge-opacity',  opacity.toFixed(4));
    }
  }

  /** Animation tick */
  function tick() {
    applyStyles();

    const sectionProg = getSectionProgress();
    let stillMoving = false;

    // Check if any word is still animating
    for (let i = 0; i < WORD_COUNT; i++) {
      const target = getWordTargetProgress(sectionProg, i);
      if (Math.abs(wordProgress[i] - target) > 0.001) {
        stillMoving = true;
        break;
      }
    }

    // Check if any badge is still animating
    if (!stillMoving) {
      for (let j = 0; j < BADGE_COUNT; j++) {
        const target = getBadgeTargetProgress(sectionProg, j);
        if (Math.abs(badgeProgress[j] - target) > 0.001) {
          stillMoving = true;
          break;
        }
      }
    }

    dirty = false;
    if (stillMoving) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  function onScroll() {
    if (!dirty) {
      dirty = true;
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  // Initial call on load
  applyStyles();
}

/**
 * Interactive Draggable Workflow Canvas (n8n / automation style)
 * - 6 sequentially connected nodes (Discover -> Strategy -> Design -> Development -> Testing -> Launch)
 * - Independent dragging via Pointer Events (pointerdown, pointermove, pointerup)
 * - Dynamic SVG cubic BÃƒÂ©zier connections with flowing dashed stroke animation
 * - Smart 4-way anchor routing (top, right, bottom, left) based on relative node positions
 * - Canvas boundary constraint
 * - Persistent dropped state (no auto snap-back)
 * - Reset layout button
 * - Sequential entrance animation via IntersectionObserver
 * - Reduced motion support
 */

function initInteractiveWorkflow() {
  const section = document.querySelector('.workflow-section');
  if (!section) return;

  const canvas = section.querySelector('.workflow-canvas');
  const svgConnections = section.querySelector('.workflow-connections');
  const nodes = Array.from(section.querySelectorAll('.workflow-node'));
  const resetBtn = section.querySelector('#workflow-reset-btn');

  if (!canvas || !svgConnections || nodes.length === 0) return;

  // We connect nodes in sequential order: 0->1, 1->2, 2->3, 3->4, 4->5
  const connections = [];
  for (let i = 0; i < nodes.length - 1; i++) {
    connections.push({ from: i, to: i + 1 });
  }

  // Pre-create SVG paths for each connection (1 track path + 1 animated flow path)
  svgConnections.innerHTML = '';
  const pathElements = connections.map(() => {
    const track = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    track.setAttribute('class', 'workflow-connection-track');

    const flow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    flow.setAttribute('class', 'workflow-connection-flow');

    svgConnections.appendChild(track);
    svgConnections.appendChild(flow);

    return { track, flow };
  });

  // Calculate default positions
  function getDefaultPositions() {
    const rect = canvas.getBoundingClientRect();
    const cw = rect.width || canvas.clientWidth || 1000;
    const ch = rect.height || canvas.clientHeight || 680;

    // Node dimensions estimate (or measured if already rendered)
    const nw = nodes[0].offsetWidth || 260;
    const nh = nodes[0].offsetHeight || 150;

    if (cw >= 1000) {
      // Desktop: S-curve pipeline layout (0 -> 1 -> 2 -> 3 -> 4 -> 5)
      // Top row flows right: 0 (left), 1 (center), 2 (right)
      // Bottom row flows left: 3 (right), 4 (center), 5 (left)
      const topY = Math.max(40, ch * 0.1);
      const bottomY = Math.min(ch - nh - 40, ch * 0.58);

      const colLeft = Math.max(30, cw * 0.05);
      const colCenter = Math.max(colLeft + nw + 20, (cw - nw) * 0.5);
      const colRight = Math.min(cw - nw - 30, cw * 0.95 - nw);

      return [
        { x: colLeft, y: topY },
        { x: colCenter, y: topY + 45 },
        { x: colRight, y: topY },
        { x: colRight, y: bottomY },
        { x: colCenter, y: bottomY - 35 },
        { x: colLeft, y: bottomY }
      ];
    } else if (cw >= 640) {
      // Tablet: 2-column zigzag
      const col1 = Math.max(20, cw * 0.08);
      const col2 = Math.min(cw - nw - 20, cw * 0.92 - nw);
      const stepY = (ch - nh - 50) / 5;

      return [
        { x: col1, y: 30 },
        { x: col2, y: 30 + stepY * 1 },
        { x: col1, y: 30 + stepY * 2 },
        { x: col2, y: 30 + stepY * 3 },
        { x: col1, y: 30 + stepY * 4 },
        { x: col2, y: 30 + stepY * 5 }
      ];
    } else {
      // Mobile: Vertical flow with subtle alternating indent
      const availableW = Math.max(0, cw - nw);
      const indent1 = Math.min(availableW, 16);
      const indent2 = Math.max(0, availableW - 16);
      const stepY = (ch - nh - 40) / 5;

      return [
        { x: indent1, y: 20 },
        { x: indent2, y: 20 + stepY * 1 },
        { x: indent1, y: 20 + stepY * 2 },
        { x: indent2, y: 20 + stepY * 3 },
        { x: indent1, y: 20 + stepY * 4 },
        { x: indent2, y: 20 + stepY * 5 }
      ];
    }
  }

  // Node position state { x, y }
  const nodePositions = [];

  function setInitialPositions(animate = false) {
    const defaults = getDefaultPositions();
    const cw = canvas.clientWidth || 1000;
    const ch = canvas.clientHeight || 680;

    defaults.forEach((pos, idx) => {
      const node = nodes[idx];
      if (!node) return;

      const nw = node.offsetWidth || 260;
      const nh = node.offsetHeight || 150;

      const clampedX = Math.max(10, Math.min(pos.x, cw - nw - 10));
      const clampedY = Math.max(10, Math.min(pos.y, ch - nh - 10));

      nodePositions[idx] = { x: clampedX, y: clampedY };

      if (animate) {
        node.style.transition = 'left 0.45s cubic-bezier(0.16, 1, 0.3, 1), top 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
        setTimeout(() => {
          node.style.transition = '';
        }, 460);
      }

      node.style.left = `${clampedX}px`;
      node.style.top = `${clampedY}px`;
    });

    updateConnections();
  }

  // Smart Anchor calculation between two nodes
  function getSmartConnectionPath(nodeA, posA, nodeB, posB) {
    const wA = nodeA.offsetWidth || 260;
    const hA = nodeA.offsetHeight || 150;
    const wB = nodeB.offsetWidth || 260;
    const hB = nodeB.offsetHeight || 150;

    const centerAx = posA.x + wA / 2;
    const centerAy = posA.y + hA / 2;
    const centerBx = posB.x + wB / 2;
    const centerBy = posB.y + hB / 2;

    const dx = centerBx - centerAx;
    const dy = centerBy - centerAy;

    let x1, y1, x2, y2, c1x, c1y, c2x, c2y;

    if (Math.abs(dx) >= Math.abs(dy)) {
      // Horizontal dominant connection
      if (dx >= 0) {
        // Node B is to the right of Node A: Exit Right of A, Enter Left of B
        x1 = posA.x + wA;
        y1 = centerAy;
        x2 = posB.x;
        y2 = centerBy;
        const curveOffset = Math.max(40, Math.abs(x2 - x1) * 0.45);
        c1x = x1 + curveOffset;
        c1y = y1;
        c2x = x2 - curveOffset;
        c2y = y2;
      } else {
        // Node B is to the left of Node A: Exit Left of A, Enter Right of B
        x1 = posA.x;
        y1 = centerAy;
        x2 = posB.x + wB;
        y2 = centerBy;
        const curveOffset = Math.max(40, Math.abs(x1 - x2) * 0.45);
        c1x = x1 - curveOffset;
        c1y = y1;
        c2x = x2 + curveOffset;
        c2y = y2;
      }
    } else {
      // Vertical dominant connection
      if (dy >= 0) {
        // Node B is below Node A: Exit Bottom of A, Enter Top of B
        x1 = centerAx;
        y1 = posA.y + hA;
        x2 = centerBx;
        y2 = posB.y;
        const curveOffset = Math.max(40, Math.abs(y2 - y1) * 0.45);
        c1x = x1;
        c1y = y1 + curveOffset;
        c2x = x2;
        c2y = y2 - curveOffset;
      } else {
        // Node B is above Node A: Exit Top of A, Enter Bottom of B
        x1 = centerAx;
        y1 = posA.y;
        x2 = centerBx;
        y2 = posB.y + hB;
        const curveOffset = Math.max(40, Math.abs(y1 - y2) * 0.45);
        c1x = x1;
        c1y = y1 - curveOffset;
        c2x = x2;
        c2y = y2 + curveOffset;
      }
    }

    return `M ${x1} ${y1} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${x2} ${y2}`;
  }

  function updateConnections() {
    connections.forEach((conn, idx) => {
      const nodeA = nodes[conn.from];
      const nodeB = nodes[conn.to];
      const posA = nodePositions[conn.from];
      const posB = nodePositions[conn.to];

      if (!nodeA || !nodeB || !posA || !posB) return;

      const d = getSmartConnectionPath(nodeA, posA, nodeB, posB);
      const elems = pathElements[idx];
      if (elems) {
        elems.track.setAttribute('d', d);
        elems.flow.setAttribute('d', d);
      }
    });
  }

  // Pointer dragging system
  let activeDrag = null;
  let rafPending = false;

  nodes.forEach((node, index) => {
    node.addEventListener('pointerdown', (e) => {
      // Primary button only
      if (e.button !== 0) return;

      e.preventDefault();
      node.setPointerCapture(e.pointerId);

      const canvasRect = canvas.getBoundingClientRect();
      const nodeRect = node.getBoundingClientRect();

      activeDrag = {
        index,
        node,
        pointerId: e.pointerId,
        offsetX: e.clientX - nodeRect.left,
        offsetY: e.clientY - nodeRect.top,
        canvasRect
      };

      node.classList.add('is-dragging');
    });

    node.addEventListener('pointermove', (e) => {
      if (!activeDrag || activeDrag.index !== index) return;
      e.preventDefault();

      // Refresh canvas rect in case of dynamic scroll
      const canvasRect = canvas.getBoundingClientRect();
      const nw = node.offsetWidth;
      const nh = node.offsetHeight;

      const rawX = e.clientX - canvasRect.left - activeDrag.offsetX;
      const rawY = e.clientY - canvasRect.top - activeDrag.offsetY;

      // Clamp within canvas boundaries
      const clampedX = Math.max(10, Math.min(rawX, canvas.clientWidth - nw - 10));
      const clampedY = Math.max(10, Math.min(rawY, canvas.clientHeight - nh - 10));

      nodePositions[index] = { x: clampedX, y: clampedY };
      node.style.left = `${clampedX}px`;
      node.style.top = `${clampedY}px`;

      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(() => {
          updateConnections();
          rafPending = false;
        });
      }
    });

    const stopDrag = (e) => {
      if (!activeDrag || activeDrag.index !== index) return;
      try {
        node.releasePointerCapture(e.pointerId);
      } catch (err) {
        // Safe fallback if pointer capture already released
      }
      node.classList.remove('is-dragging');
      activeDrag = null;
      updateConnections();
    };

    node.addEventListener('pointerup', stopDrag);
    node.addEventListener('pointercancel', stopDrag);
  });

  // Reset Button
  if (resetBtn) {
    resetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setInitialPositions(true);
    });
  }

  // Window Resize
  let resizeTimeout = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      setInitialPositions(false);
    }, 150);
  });

  // IntersectionObserver for staggered entrance animation
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        section.classList.add('workflow-revealed');

        // Stagger appearance of nodes
        nodes.forEach((node, i) => {
          node.style.transitionDelay = `${i * 90}ms`;
        });

        // Trigger connections recalculation once positioned
        requestAnimationFrame(() => {
          updateConnections();
        });

        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  observer.observe(section);

  // Initial positioning setup
  setInitialPositions(false);
}


function initWebQuoteModal() {
  const dialog = document.getElementById('web-quote-dialog');
  const openButtons = document.querySelectorAll('#web-quote-open, [data-web-quote-trigger]');
  const closeButton = document.getElementById('web-quote-close');
  if (!dialog || openButtons.length === 0 || !closeButton) return;

  let returnFocusTo = null;

  const openDialog = () => {
    returnFocusTo = document.activeElement;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('web-quote-modal-open');
    window.requestAnimationFrame(() => {
      const firstInput = dialog.querySelector('input, select, textarea');
      if (firstInput) firstInput.focus();
    });
  };

  const closeDialog = () => {
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      dialog.dispatchEvent(new Event('close'));
    }
  };

  openButtons.forEach((button) => button.addEventListener('click', openDialog));
  closeButton.addEventListener('click', closeDialog);

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) closeDialog();
  });

  dialog.addEventListener('cancel', () => {
    document.body.classList.remove('web-quote-modal-open');
  });

  dialog.addEventListener('close', () => {
    document.body.classList.remove('web-quote-modal-open');
    if (returnFocusTo && typeof returnFocusTo.focus === 'function') returnFocusTo.focus();
  });
}
