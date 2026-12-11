(() => {
  'use strict';

  const THEME_KEY = 'ethicbnb_theme';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- 1. Sticky Navbar Scroll State ----------
  const navbar = document.getElementById('ebNavbar');
  if (navbar) {
    const syncNavbarScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncNavbarScroll();
    window.addEventListener('scroll', syncNavbarScroll, { passive: true });
  }

  // ---------- 2. Dark Mode Toggle + OS Sync ----------
  const themeBtn = document.getElementById('themeToggleBtn');
  const mediaDark = window.matchMedia('(prefers-color-scheme: dark)');

  const syncThemeUI = (theme) => {
    document.documentElement.dataset.theme = theme;
    if (!themeBtn) return;
    const isDark = theme === 'dark';
    themeBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    themeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    const icon = themeBtn.querySelector('i');
    if (icon) {
      icon.classList.toggle('fa-sun', isDark);
      icon.classList.toggle('fa-moon', !isDark);
    }
  };

  const getActiveTheme = () => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {}
    return mediaDark.matches ? 'dark' : 'light';
  };

  syncThemeUI(getActiveTheme());

  themeBtn?.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    syncThemeUI(next);
  });

  mediaDark.addEventListener?.('change', (e) => {
    try {
      if (!localStorage.getItem(THEME_KEY)) {
        syncThemeUI(e.matches ? 'dark' : 'light');
      }
    } catch {}
  });

  // ---------- 3. Toast Notifications ----------
  window.ebShowToast = (message, variant = 'info') => {
    const region = document.getElementById('ebToastRegion');
    if (!region || !message) return;

    const item = document.createElement('div');
    item.className = `eb-toast-item eb-toast-item--${variant}`;
    item.setAttribute('role', variant === 'error' ? 'alert' : 'status');

    const iconClass =
      variant === 'success' ? 'fa-circle-check' :
      variant === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info';

    const icon = document.createElement('i');
    icon.className = `fa-solid ${iconClass}`;
    icon.setAttribute('aria-hidden', 'true');

    const text = document.createElement('span');
    text.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'eb-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.innerHTML = '<i class="fa-solid fa-xmark" aria-hidden="true"></i>';

    item.append(icon, text, closeBtn);
    region.appendChild(item);

    requestAnimationFrame(() => item.classList.add('is-visible'));

    const dismiss = () => {
      item.classList.remove('is-visible');
      setTimeout(() => item.remove(), prefersReducedMotion ? 0 : 220);
    };

    const timer = setTimeout(dismiss, variant === 'error' ? 4500 : 3000);
    closeBtn.addEventListener('click', () => {
      clearTimeout(timer);
      dismiss();
    });
  };

  const flashNode = document.getElementById('ebFlashData');
  if (flashNode) {
    const okMsg = flashNode.dataset.success;
    const errMsg = flashNode.dataset.error;
    if (okMsg) window.ebShowToast(okMsg, 'success');
    if (errMsg) window.ebShowToast(errMsg, 'error');
  }

  // ---------- 4. Inline Form Validation & Submit Loading State ----------
  const setButtonLoading = (form, loading) => {
    if (!form.classList.contains('js-loading-form')) return;
    form.querySelectorAll('button[type="submit"]').forEach(btn => {
      const label = btn.querySelector('.eb-btn-label');
      if (loading) {
        if (label && !btn.dataset.originalText) {
          btn.dataset.originalText = label.textContent;
        }
        if (label && btn.dataset.loadingText) {
          label.textContent = btn.dataset.loadingText;
        }
        btn.classList.add('is-loading');
        btn.disabled = true;
      } else {
        if (label && btn.dataset.originalText) {
          label.textContent = btn.dataset.originalText;
        }
        btn.classList.remove('is-loading');
        btn.disabled = false;
      }
    });
  };

  document.querySelectorAll('.needs-validation').forEach(form => {
    form.querySelectorAll('input, textarea, select').forEach(field => {
      const syncField = () => {
        const wrap = field.closest('.eb-float-field');
        if (!wrap) return;
        if (field.validity.valid) {
          wrap.classList.remove('has-error');
        } else if (field.dataset.touched === 'true') {
          wrap.classList.add('has-error');
        }
      };
      field.addEventListener('blur', () => {
        field.dataset.touched = 'true';
        syncField();
      });
      field.addEventListener('input', syncField);
    });

    form.addEventListener('submit', event => {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
        form.classList.add('was-validated');
        const firstInvalid = form.querySelector(':invalid');
        firstInvalid?.focus();
        return;
      }
      form.classList.add('was-validated');
      setButtonLoading(form, true);
    }, false);
  });

  // ---------- 5. Password Visibility Toggle ----------
  document.querySelectorAll('[data-toggle-pass]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.togglePass;
      const inp = document.getElementById(targetId);
      const icon = btn.querySelector('i');
      if (!inp || !icon) return;
      const isHidden = inp.type === 'password';
      inp.type = isHidden ? 'text' : 'password';
      icon.classList.toggle('fa-eye', !isHidden);
      icon.classList.toggle('fa-eye-slash', isHidden);
    });
  });

  // ---------- 6. Drag-and-Drop Image Preview ----------
  document.querySelectorAll('[data-dropzone]').forEach(zone => {
    const input = zone.querySelector('.eb-dropzone-input');
    const preview = zone.querySelector('.eb-dropzone-preview');
    const meta = zone.querySelector('[data-dropzone-meta]');
    const nameEl = zone.querySelector('[data-dropzone-name]');
    const clearBtn = zone.querySelector('[data-dropzone-clear]');
    const defaultPreview = zone.dataset.defaultPreview || '';

    const formatBytes = (bytes) => {
      if (!bytes) return '';
      if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
      return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    const showFile = (file) => {
      if (!file || !file.type.startsWith('image/')) {
        window.ebShowToast('Please choose an image file (PNG or JPG)', 'error');
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (preview) {
          preview.src = ev.target.result;
          preview.classList.remove('d-none');
        }
        if (nameEl) nameEl.textContent = `${file.name} (${formatBytes(file.size)})`;
        meta?.classList.remove('d-none');
      };
      reader.readAsDataURL(file);
    };

    input?.addEventListener('change', () => {
      if (input.files?.[0]) showFile(input.files[0]);
    });

    ['dragenter', 'dragover'].forEach(evt => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach(evt => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.remove('is-dragover');
      });
    });

    zone.addEventListener('drop', (e) => {
      const file = e.dataTransfer?.files?.[0];
      if (!file || !input) return;
      try {
        const dt = new DataTransfer();
        dt.items.add(file);
        input.files = dt.files;
      } catch {}
      showFile(file);
    });

    clearBtn?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (input) input.value = '';
      if (defaultPreview && preview) {
        preview.src = defaultPreview;
      } else if (preview) {
        preview.src = '';
        preview.classList.add('d-none');
      }
      meta?.classList.add('d-none');
    });
  });

  // ---------- 7. Subtle Route Fade & bfcache Reset ----------
  if (!prefersReducedMotion) {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      if (link.target === '_blank' || link.hasAttribute('download')) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
      if (link.origin !== window.location.origin) return;
      document.body.classList.add('is-navigating');
    });
  }

  window.addEventListener('pageshow', () => {
    document.body.classList.remove('is-navigating');
    document.querySelectorAll('.js-loading-form').forEach(form => setButtonLoading(form, false));
  });
})();
