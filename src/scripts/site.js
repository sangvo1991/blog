const documentRoot = document.documentElement;

function updateLanguage(lang) {
  documentRoot.dataset.lang = lang;
  documentRoot.lang = lang;
  document.title = lang === 'vi' ? documentRoot.dataset.titleVi : documentRoot.dataset.titleEn;
  document.querySelector('meta[name="description"]').content = lang === 'vi' ? documentRoot.dataset.descriptionVi : documentRoot.dataset.descriptionEn;
  for (const button of document.querySelectorAll('[data-set-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
  }
  for (const link of document.querySelectorAll('a[data-preserve-lang]')) {
    const url = new URL(link.href, location.origin);
    if (documentRoot.dataset.langSource === 'url' || documentRoot.dataset.langSource === 'manual') {
      url.searchParams.set('lang', lang);
    } else {
      url.searchParams.delete('lang');
    }
    link.href = url.pathname + url.search + url.hash;
  }
  window.dispatchEvent(new CustomEvent('blog:language-changed', { detail: { lang } }));
}

for (const button of document.querySelectorAll('[data-set-lang]')) {
  button.addEventListener('click', () => {
    const lang = button.dataset.setLang;
    documentRoot.dataset.langSource = 'manual';
    try {
      localStorage.setItem('blog:language', lang);
    } catch {
      // The choice still applies to this page when storage is unavailable.
    }
    const url = new URL(location.href);
    url.searchParams.set('lang', lang);
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    updateLanguage(lang);
  });
}
updateLanguage(documentRoot.dataset.lang === 'vi' ? 'vi' : 'en');

if (documentRoot.dataset.langSource === 'fallback') {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  fetch('https://api.country.is/', { signal: controller.signal })
    .then((response) => {
      if (!response.ok) throw new Error('Country lookup failed');
      return response.json();
    })
    .then(({ country }) => {
      if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country)) return;
      try {
        localStorage.setItem('blog:country', JSON.stringify({ country, expiresAt: Date.now() + 24 * 60 * 60 * 1000 }));
      } catch {
        // Continue without a cache when storage is unavailable.
      }
      if (documentRoot.dataset.langSource !== 'fallback') return;
      documentRoot.dataset.langSource = 'geo';
      updateLanguage(country === 'VN' ? 'vi' : 'en');
    })
    .catch(() => {
      // English remains the default if the country service is unavailable.
    })
    .finally(() => clearTimeout(timeout));
}
