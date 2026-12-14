'use strict';

if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const targets = document.querySelectorAll(
    '[data-reveal], .timeline li, .exhibit, .level-roadmap li, .contact-inner'
  );
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.style.setProperty('--reveal-delay', Math.min(order++, 3) * 55 + 'ms');
      entry.target.classList.add('reveal-now');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.13 });

  targets.forEach(target => observer.observe(target));
}
