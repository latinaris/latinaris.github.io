document.addEventListener('DOMContentLoaded', () => {
  // --- Side Menu Logic ---
  const toggleBtn = document.getElementById('menu-toggle');
  const closeBtn = document.getElementById('menu-close');
  const sideMenu = document.getElementById('side-menu');
  const backdrop = document.getElementById('menu-backdrop');
  const menuLinks = sideMenu ? sideMenu.querySelectorAll('a') : [];

  function openMenu() {
    sideMenu.classList.add('open');
    backdrop.classList.add('open');
    toggleBtn.setAttribute('aria-expanded', 'true');
    sideMenu.setAttribute('aria-hidden', 'false');
  }

  function closeMenu() {
    sideMenu.classList.remove('open');
    backdrop.classList.remove('open');
    toggleBtn.setAttribute('aria-expanded', 'false');
    sideMenu.setAttribute('aria-hidden', 'true');
  }

  if (toggleBtn && closeBtn && sideMenu && backdrop) {
    toggleBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', closeMenu);
    backdrop.addEventListener('click', closeMenu);

    menuLinks.forEach(link => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sideMenu.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  // --- Clipboard & Citation Logic ---
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const citeBtn = document.getElementById('cite-btn');

  function flashIcon(button, successIconClass) {
    const icon = button.querySelector('i');
    if (!icon) return;
    const originalClass = icon.className;

    icon.className = `bi ${successIconClass}`;
    button.classList.add('copied');

    setTimeout(() => {
      icon.className = originalClass;
      button.classList.remove('copied');
    }, 1500);
  }

  async function copyToClipboard(text) {
    // 1. Modern Clipboard API (works on HTTPS & desktop)
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (err) {
        // Fall through to legacy iOS fallback if Safari blocks it
      }
    }

    // 2. Mobile Safari / HTTP fallback
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.setAttribute('readonly', '');
    textArea.style.position = 'fixed';
    textArea.style.top = '0';
    textArea.style.left = '0';
    textArea.style.opacity = '0';

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    textArea.setSelectionRange(0, text.length); // Crucial for iOS Safari

    let succeeded = false;
    try {
      succeeded = document.execCommand('copy');
    } catch (err) {
      console.error('Fallback copy failed:', err);
    }

    document.body.removeChild(textArea);
    return succeeded;
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      const copied = await copyToClipboard(window.location.href);
      if (copied) {
        flashIcon(copyLinkBtn, 'bi-check-lg');
      }
    });
  }

  if (citeBtn) {
    citeBtn.addEventListener('click', async () => {
      const titleText = document.querySelector('.main-content .title')?.innerText.trim() || document.title;
      const authorText = document.querySelector('.main-content .author')?.innerText.trim() || '';
      const citation = `${authorText ? authorText + '. ' : ''}"${titleText}." Latinaris. ${window.location.href}`;

      const copied = await copyToClipboard(citation);
      if (copied) {
        flashIcon(citeBtn, 'bi-check-lg');
      }
    });
  }
});
