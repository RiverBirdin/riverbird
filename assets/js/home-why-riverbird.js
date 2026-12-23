(() => {
  const section = document.querySelector('.home-why-riverbird');
  if (!section) return;

  const track = section.querySelector('.home-why-riverbird__grid');
  const slides = [...track.children];
  const pagination = section.querySelector('.home-why-riverbird__pagination');
  const previous = section.querySelector('[data-direction="-1"]');
  const next = section.querySelector('[data-direction="1"]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeIndex = 0;
  let scrollFrame = 0;

  const dots = slides.map((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Show reason ${index + 1} of ${slides.length}`);
    dot.addEventListener('click', () => showSlide(index));
    pagination.append(dot);
    return dot;
  });

  function updateControls(index) {
    activeIndex = index;
    dots.forEach((dot, dotIndex) => {
      dot.setAttribute('aria-current', String(dotIndex === index));
    });
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  }

  function showSlide(index, behavior = reducedMotion.matches ? 'auto' : 'smooth') {
    const boundedIndex = Math.max(0, Math.min(index, slides.length - 1));
    updateControls(boundedIndex);
    track.scrollTo({ left: slides[boundedIndex].offsetLeft - slides[0].offsetLeft, behavior });
  }

  section.querySelectorAll('.home-why-riverbird__arrow').forEach((button) => {
    button.addEventListener('click', () => {
      showSlide(activeIndex + Number(button.dataset.direction));
    });
  });

  track.addEventListener('scroll', () => {
    cancelAnimationFrame(scrollFrame);
    scrollFrame = requestAnimationFrame(() => {
      const slideStep = slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : track.clientWidth;
      updateControls(Math.min(slides.length - 1, Math.round(track.scrollLeft / slideStep)));
    });
  }, { passive: true });

  window.addEventListener('resize', () => showSlide(activeIndex, 'auto'));
  updateControls(0);
})();
