const qualifierCopy = {
  china: {
    title: 'China market entry, without the guesswork.',
    text: 'We can map the decision in front of you, test the assumptions behind it and identify the few moves that deserve attention first.'
  },
  global: {
    title: 'A clearer route from interest to momentum.',
    text: 'We can look at the market, partner or operating model around the opportunity and turn broad international intent into a practical next step.'
  },
  counsel: {
    title: 'An independent view before the decision hardens.',
    text: 'We can create a focused space to challenge the narrative, surface the trade-offs and make the recommendation easier to stand behind.'
  },
  desk: {
    title: 'A senior China Desk, without the overhead.',
    text: 'We can shape the level of ongoing support you need: context, relationships, market intelligence and a trusted bridge for the moments that matter.'
  }
};

const track = (eventName, detail = {}) => {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...detail });
  document.dispatchEvent(new CustomEvent('yuri:track', { detail: { eventName, ...detail } }));
};

document.querySelectorAll('[data-track]').forEach((el) => {
  el.addEventListener('click', () => track(el.dataset.track));
});

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  });
  mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mainNav.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open navigation menu');
  }));
}

document.querySelectorAll('.qualifier-option').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.qualifier-option').forEach((option) => {
      option.classList.remove('active');
      option.setAttribute('aria-pressed', 'false');
    });
    button.classList.add('active');
    button.setAttribute('aria-pressed', 'true');
    const copy = qualifierCopy[button.dataset.qualifier];
    if (copy) {
      document.querySelector('#qualifier-title').textContent = copy.title;
      document.querySelector('#qualifier-text').textContent = copy.text;
      track('service_interest_selected', { interest: button.dataset.qualifier });
    }
  });
});

const INQUIRY_ENDPOINT = 'https://script.google.com/macros/s/AKfycbxkJulZpSSapTyQFynE-itFE7PIsXCAmwngstxQM0YQ-_CGvtZ2qrkgFba_tMoFZpC15g/exec';

const form = document.querySelector('#inquiry-form');
if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      company: String(data.get('company') || '').trim(),
      location: String(data.get('location') || '').trim(),
      interest: String(data.get('interest') || '').trim(),
      message: String(data.get('message') || '').trim(),
      gotcha: String(data.get('gotcha') || '').trim()
    };
    track('inquiry_submitted', { interest: payload.interest });
    const note = document.querySelector('#form-note');
    const button = form.querySelector('[type="submit"]');
    if (note) note.textContent = 'Sending…';
    if (button) button.disabled = true;
    try {
      const res = await fetch(INQUIRY_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const result = await res.json().catch(() => null);
      if (result && result.ok) {
        form.reset();
        if (note) note.textContent = 'Thank you. I have the briefing and will come back with a useful next step.';
      } else if (note) {
        note.textContent = 'Something went wrong and the briefing was not sent. Please try again.';
      }
    } catch (err) {
      if (note) note.textContent = 'Something went wrong and the briefing was not sent. Please try again.';
    } finally {
      if (button) button.disabled = false;
    }
  });
}

document.querySelectorAll('[data-year]').forEach((year) => { year.textContent = new Date().getFullYear(); });

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealItems.length) {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

const shopFilters = document.querySelectorAll('.shop-filter');
const productCards = document.querySelectorAll('.product-card');
if (shopFilters.length && productCards.length) {
  shopFilters.forEach((filter) => {
    filter.addEventListener('click', () => {
      shopFilters.forEach((item) => {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });
      filter.classList.add('active');
      filter.setAttribute('aria-pressed', 'true');
      const selected = filter.dataset.filter;
      productCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.product === selected || card.dataset.product === 'all';
        card.classList.toggle('is-hidden', !matches);
      });
      track('shop_filter_selected', { filter: selected });
    });
  });
}

document.querySelectorAll('.product-link').forEach((link) => {
  link.addEventListener('click', () => {
    track('product_interest_selected', { product: link.closest('.product-card')?.querySelector('h3')?.textContent.trim() || 'unknown' });
  });
});
