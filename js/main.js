/* Navigation toggle (mobile) */
document.addEventListener('click', (e) => {
  const toggle = e.target.closest('.nav-toggle');
  if (toggle) {
    const nav = toggle.closest('.site-nav');
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    if (nav) nav.dataset.open = String(!expanded);
  }
});

/* Accessible Modal system with focus trap */
(() => {
  const openers = document.querySelectorAll('[aria-haspopup="dialog"][aria-controls]');
  const modals = new Map();
  document.querySelectorAll('.modal[id]').forEach(m => modals.set(m.id, m));
  const previouslyFocused = new Map();

  function getFocusable(container) {
    return Array.from(container.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    )).filter(el => !el.hasAttribute('disabled') && !el.getAttribute('aria-hidden'));
  }

  function trapFocus(modal, e) {
    const focusables = getFocusable(modal);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.key === 'Tab') {
      if (e.shiftKey && document.activeElement === first) { last.focus(); e.preventDefault(); }
      else if (!e.shiftKey && document.activeElement === last) { first.focus(); e.preventDefault(); }
    }
  }

  function openModal(modal) {
    if (!modal) return;
    previouslyFocused.set(modal.id, document.activeElement);
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    const focusables = getFocusable(modal);
    (focusables[0] || modal).focus();
    const onKeydown = (e) => {
      if (e.key === 'Escape') { closeModal(modal); }
      else { trapFocus(modal, e); }
    };
    modal.__onKeydown = onKeydown;
    document.addEventListener('keydown', onKeydown);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', modal.__onKeydown);
    const prev = previouslyFocused.get(modal.id);
    if (prev && typeof prev.focus === 'function') prev.focus();
  }

  document.addEventListener('click', (e) => {
    const opener = e.target.closest('[aria-haspopup="dialog"][aria-controls]');
    if (opener) {
      const id = opener.getAttribute('aria-controls');
      const modal = modals.get(id);
      if (!modal) return;
      // Inject project details demo
      if (id === 'project-modal') {
        const card = e.target.closest('.project-card');
        if (card) {
          const title = card.querySelector('h3, .card-title')?.textContent?.trim() || 'Проект';
          const desc = card.querySelector('p, .card-desc')?.textContent?.trim() || '';
          const modalTitle = modal.querySelector('#modal-title');
          const modalDesc = modal.querySelector('#modal-desc');
          if (modalTitle) modalTitle.textContent = title;
          if (modalDesc) modalDesc.innerHTML = `<p>${desc}</p>`;
        }
      }
      e.preventDefault();
      openModal(modal);
      return;
    }

    const closer = e.target.closest('[data-close]');
    if (closer) {
      const modal = e.target.closest('.modal');
      closeModal(modal);
    }
  });

  // Click outside dialog content closes modal
  document.addEventListener('click', (e) => {
    const dialog = e.target.closest('.modal-dialog');
    const modal = e.target.closest('.modal');
    if (modal && !dialog) { closeModal(modal); }
  });

  // Diary: open image in modal
  document.addEventListener('click', (e) => {
    const img = e.target.closest('.gallery-item img, .entry-media');
    if (!img) return;
    const modal = document.getElementById('image-modal');
    if (!modal) return;
    const modalImg = modal.querySelector('#modal-image');
    const caption = modal.querySelector('#modal-caption');
    let src = img.getAttribute('data-image-src');
    if (!src) src = img.currentSrc || img.src;
    if (modalImg && src) {
      modalImg.src = src;
      modalImg.width = 1200; modalImg.height = 800; // avoid CLS
    }
    if (caption) caption.textContent = img.closest('figure')?.querySelector('figcaption')?.textContent || '';
    openModal(modal);
  });

  // Contacts: fake submit -> thanks modal
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errors = validateForm(form);
      const errorBox = form.querySelector('#form-errors');
      if (errorBox) errorBox.textContent = errors.length ? errors.join(' ') : '';
      if (errors.length === 0) {
        const modal = document.getElementById('thanks-modal');
        openModal(modal);
        form.reset();
      }
    });
    form.addEventListener('input', () => validateForm(form));
  }

  function validateForm(form) {
    const errors = [];
    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const message = form.querySelector('#message');
    setValidity(name, name?.value.trim().length >= 2, 'name-error', 'Введите имя (мин. 2 символа)');
    setValidity(email, /.+@.+\..+/.test(email?.value || ''), 'email-error', 'Введите корректный email');
    setValidity(message, (message?.value.trim().length || 0) >= 10, 'message-error', 'Минимум 10 символов');
    if (name?.getAttribute('aria-invalid') === 'true') errors.push('Имя некорректно.');
    if (email?.getAttribute('aria-invalid') === 'true') errors.push('Email некорректен.');
    if (message?.getAttribute('aria-invalid') === 'true') errors.push('Сообщение слишком короткое.');
    return errors;
  }

  function setValidity(input, isValid, errorId, message) {
    if (!input) return;
    const err = document.getElementById(errorId);
    input.setAttribute('aria-invalid', String(!isValid));
    if (err) err.textContent = isValid ? '' : message;
  }
})();


