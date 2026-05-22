
const navToggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.site-nav');
if (navToggle && nav) {
  navToggle.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
}

const grid = document.querySelector('[data-portfolio-grid]');
const modal = document.querySelector('[data-company-modal]');
const modalClose = document.querySelector('[data-modal-close]');
let lastFocus = null;

function truncate(html) {
  const text = html.replace(/<[^>]*>/g, '').trim();
  return text.length > 190 ? text.slice(0, 190).trim() + '...' : text;
}

function renderPortfolio(filter = 'all') {
  if (!grid || !window.portfolioCompanies) return;
  const items = window.portfolioCompanies.filter((item) => filter === 'all' || item.filter === filter);
  grid.innerHTML = items.map((item) => `
    <article class="portfolio-card" data-filter="${item.filter}">
      <img src="${item.image}" alt="${item.name}" loading="lazy">
      <div>
        <p class="eyebrow">${item.category}</p>
        <h3>${item.name}</h3>
        <p>${truncate(item.paragraphs[0])}</p>
        <button type="button" data-company="${item.name}">Find out more</button>
      </div>
    </article>`).join('');
}

function openCompany(name) {
  const item = window.portfolioCompanies.find((company) => company.name === name);
  if (!item || !modal) return;
  lastFocus = document.activeElement;
  modal.querySelector('[data-modal-image]').src = item.popupImage;
  modal.querySelector('[data-modal-image]').alt = item.modalTitle || item.name;
  modal.querySelector('[data-modal-category]').textContent = item.category;
  modal.querySelector('[data-modal-title]').textContent = item.modalTitle || item.name;
  modal.querySelector('[data-modal-body]').innerHTML = item.paragraphs.join('');
  const link = modal.querySelector('[data-modal-link]');
  if (item.website) {
    link.href = item.website;
    link.hidden = false;
  } else {
    link.hidden = true;
  }
  modal.showModal();
  document.body.classList.add('modal-open');
  modalClose?.focus();
}

function closeCompany() {
  if (!modal?.open) return;
  modal.close();
  document.body.classList.remove('modal-open');
  lastFocus?.focus();
}

renderPortfolio();
document.querySelectorAll('.filter-button').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter-button').forEach((item) => item.classList.remove('is-active'));
    button.classList.add('is-active');
    renderPortfolio(button.dataset.filter);
  });
});
grid?.addEventListener('click', (event) => {
  const button = event.target.closest('[data-company]');
  if (button) openCompany(button.dataset.company);
});
modalClose?.addEventListener('click', closeCompany);
modal?.addEventListener('click', (event) => {
  const rect = modal.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closeCompany();
});
modal?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeCompany();
  if (event.key !== 'Tab') return;
  const focusable = [...modal.querySelectorAll('a[href], button:not([disabled])')].filter((item) => !item.hidden);
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, { threshold: 0.12 });
document.querySelectorAll('.section, .reveal').forEach((item) => observer.observe(item));
