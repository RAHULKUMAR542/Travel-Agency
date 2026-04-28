// ── NAVBAR SCROLL EFFECT ──
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    if (window.scrollY > 60) {
      navbar.style.background = 'rgba(10,61,98,1)';
      navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
    } else {
      navbar.style.background = 'rgba(10,61,98,0.97)';
      navbar.style.boxShadow = 'none';
    }
  }
});

// ── ACTIVE NAV LINK ──
document.addEventListener('DOMContentLoaded', () => {
  const currentPage = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
});

// ── SMOOTH SCROLL ──
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  });
});

// ── SHARED CATEGORY FILTER ──
function initFilter() {
  // Destination page uses a combined filter/search flow.
  if (document.getElementById('destinationsGrid')) return;

  const btns = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.filterable-card');
  if (!btns.length) return;
  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.parentElement.style.display = show ? '' : 'none';
        if (show) {
          card.parentElement.style.animation = 'fadeInUp 0.4s ease';
        }
      });
    });
  });
}

// ── DESTINATIONS: COMBINED SEARCH + FILTER ──
function initDestinationSearchAndFilter() {
  const grid = document.getElementById('destinationsGrid');
  const searchInput = document.getElementById('destSearch');
  const noResults = document.getElementById('noResults');
  const cards = document.querySelectorAll('#destinationsGrid .filterable-card');
  const filterBtns = document.querySelectorAll('.filter-btn');
  if (!grid || !cards.length) return;

  let activeCategory = 'all';
  let debounceTimer;

  const applyFilters = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let found = 0;

    cards.forEach(card => {
      const category = card.dataset.category || '';
      const name = (card.dataset.name || '').toLowerCase();
      const matchesCategory = activeCategory === 'all' || category === activeCategory;
      const matchesQuery = !query || name.includes(query);
      const show = matchesCategory && matchesQuery;

      card.parentElement.style.display = show ? '' : 'none';
      if (show) found += 1;
    });

    if (noResults) {
      noResults.style.display = found === 0 ? 'block' : 'none';
    }
  };

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.dataset.filter || 'all';
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(applyFilters, 120);
    });
  }

  applyFilters();
}

// ── DESTINATION TRIP MATCHER ──
function initDestinationTripMatcher() {
  const budgetEl = document.getElementById('plannerBudget');
  const styleEl = document.getElementById('plannerStyle');
  const durationEl = document.getElementById('plannerDuration');
  const runBtn = document.getElementById('runMatcher');
  const resetBtn = document.getElementById('resetMatcher');
  const resultsEl = document.getElementById('plannerResults');
  if (!budgetEl || !styleEl || !durationEl || !runBtn || !resetBtn || !resultsEl) return;

  const options = [
    { title: 'Bali, Indonesia', budget: 'budget', style: 'relax', duration: 'medium', price: '$1,299', fit: 'Great for beach downtime with culture and wellness.' },
    { title: 'Santorini, Greece', budget: 'mid', style: 'romance', duration: 'short', price: '$2,199', fit: 'Perfect for sunsets, boutique stays, and scenic dining.' },
    { title: 'Maldives', budget: 'luxury', style: 'romance', duration: 'medium', price: '$3,499', fit: 'Best for private luxury escapes and premium resorts.' },
    { title: 'Kyoto, Japan', budget: 'mid', style: 'culture', duration: 'medium', price: '$2,699', fit: 'Ideal for temples, heritage districts, and seasonal beauty.' },
    { title: 'Kenya Safari', budget: 'mid', style: 'adventure', duration: 'medium', price: '$2,999', fit: 'Strong fit for wildlife experiences and active itineraries.' },
    { title: 'Patagonia, Chile', budget: 'luxury', style: 'adventure', duration: 'long', price: '$3,199', fit: 'Excellent for trekkers who want dramatic wilderness.' },
    { title: 'Paris, France', budget: 'budget', style: 'culture', duration: 'short', price: '$1,899', fit: 'Great for museums, food, and classic city exploration.' },
    { title: 'Machu Picchu, Peru', budget: 'mid', style: 'adventure', duration: 'long', price: '$2,799', fit: 'Recommended for history lovers who enjoy moderate hiking.' }
  ];

  const renderResults = (matches) => {
    if (!matches.length) {
      resultsEl.innerHTML = '<p class="planner-result-text mb-0">No exact match yet. Try widening one filter for better suggestions.</p>';
      return;
    }

    resultsEl.innerHTML = matches.map(item => `
      <article class="planner-result-card">
        <h4 class="planner-result-title">${item.title}</h4>
        <div class="planner-result-meta">From ${item.price} / person</div>
        <p class="planner-result-text mb-0">${item.fit}</p>
      </article>
    `).join('');
  };

  const runMatcher = () => {
    const budget = budgetEl.value;
    const style = styleEl.value;
    const duration = durationEl.value;
    const ranked = options
      .map(item => {
        let score = 0;
        if (budget === 'all' || item.budget === budget) score += 1;
        if (style === 'all' || item.style === style) score += 1;
        if (duration === 'all' || item.duration === duration) score += 1;
        return { ...item, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    renderResults(ranked);
  };

  runBtn.addEventListener('click', runMatcher);
  resetBtn.addEventListener('click', () => {
    budgetEl.value = 'all';
    styleEl.value = 'all';
    durationEl.value = 'all';
    resultsEl.innerHTML = '';
  });
}

// ── CONTACT FORM VALIDATION ──
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form || form.dataset.customValidation === 'true') return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    let firstInvalidField = null;
    form.querySelectorAll('[required]').forEach(field => {
      field.classList.remove('is-invalid', 'is-valid');
      field.setAttribute('aria-invalid', 'false');
      if (!field.value.trim()) {
        field.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        if (!firstInvalidField) firstInvalidField = field;
        valid = false;
      } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
        field.classList.add('is-invalid');
        field.setAttribute('aria-invalid', 'true');
        if (!firstInvalidField) firstInvalidField = field;
        valid = false;
      } else {
        field.classList.add('is-valid');
      }
    });
    if (!valid && firstInvalidField) firstInvalidField.focus();
    if (valid) {
      const btn = form.querySelector('[type="submit"]');
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Sending...';
      btn.disabled = true;
      setTimeout(() => {
        form.innerHTML = `
          <div class="text-center py-5">
            <div style="width:80px;height:80px;background:linear-gradient(135deg,#0a3d62,#1a6091);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 24px;font-size:2rem;color:#fff;">✓</div>
            <h4 style="font-family:'Playfair Display',serif;color:var(--primary);font-size:1.6rem;margin-bottom:10px;">Message Sent!</h4>
            <p style="color:var(--text-muted);">Thank you for reaching out. Our team will get back to you within 24 hours.</p>
          </div>`;
      }, 1800);
    }
  });
}

// ── COUNTER ANIMATION ──
function animateCounters() {
  const counters = document.querySelectorAll('.counter-num');
  counters.forEach(counter => {
    const target = parseInt(counter.dataset.target);
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;
    const timer = setInterval(() => {
      current += step;
      if (current >= target) { current = target; clearInterval(timer); }
      counter.textContent = Math.floor(current).toLocaleString() + (counter.dataset.suffix || '');
    }, 16);
  });
}

// ── INTERSECTION OBSERVER ──
const observerOptions = { threshold: 0.15 };
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      if (entry.target.classList.contains('counter-section')) animateCounters();
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.animate-on-scroll').forEach(el => {
  if (prefersReducedMotion) {
    el.style.opacity = '1';
    el.style.transform = 'none';
    return;
  }
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
  observer.observe(el);
});

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  initFilter();
  initDestinationSearchAndFilter();
  initDestinationTripMatcher();
  initContactForm();
});

// ── BACK TO TOP ──
const backToTopBtn = document.getElementById('backToTop');
if (backToTopBtn) {
  backToTopBtn.setAttribute('aria-label', 'Back to top');
  window.addEventListener('scroll', () => {
    backToTopBtn.style.display = window.scrollY > 400 ? 'flex' : 'none';
  });
  backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' }));
}

// ── LIGHTBOX (Gallery) ──
function initLightbox() {
  const items = document.querySelectorAll('.gallery-item');
  items.forEach(item => {
    item.addEventListener('click', () => {
      const src = item.querySelector('img').src;
      const modal = document.createElement('div');
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999;display:flex;align-items:center;justify-content:center;cursor:zoom-out;';
      modal.innerHTML = `<img src="${src}" style="max-width:90vw;max-height:90vh;border-radius:12px;object-fit:contain;">`;
      modal.addEventListener('click', () => document.body.removeChild(modal));
      document.body.appendChild(modal);
    });
  });
}
document.addEventListener('DOMContentLoaded', initLightbox);
