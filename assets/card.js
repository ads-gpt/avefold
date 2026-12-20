// A classic deferred script works from file:// without a module server.
(() => {
  'use strict';
  // The visible card is the source for email, sharing and vCard export.
  const find = (selector) => document.querySelector(selector);
  const email = find('#email').textContent.trim();
  const name = find('#name').textContent.trim();
  const role = find('.role').textContent.trim();
  const links = [];
  for (const link of document.querySelectorAll('.actions a')) {
    if (link.protocol === 'https:' && !link.username && !link.password) {
      links.push(link.href);
    } else {
      link.hidden = true;
      link.removeAttribute('href');
    }
  }
  document.title = name + ' · ' + role;
  find('#email').href = 'mailto:' + encodeURIComponent(email).replace('%40', '@');

  const photo = find('#portrait');
  find('#initial').textContent = Array.from(name)[0] || '';
  photo.addEventListener('error', () => (photo.hidden = true));
  if (photo.complete && !photo.naturalWidth) photo.hidden = true;

  const status = find('#status');
  let timeout;
  function notify(message, source) {
    clearTimeout(timeout);
    // Keep the message clear of the control that triggered it.
    status.classList.toggle('top', source.getBoundingClientRect().top > innerHeight / 2);
    status.textContent = message;
    timeout = setTimeout(() => (status.textContent = ''), 3500);
  }

  const themes = find('fieldset');
  const root = document.documentElement;
  function syncTheme() {
    const mode = root.dataset.theme || 'system';
    for (const radio of themes.elements) radio.checked = radio.value === mode;
  }
  syncTheme();
  window.addEventListener('pageshow', syncTheme);
  themes.addEventListener('change', ({ target }) => {
    root.dataset.theme = target.value;
    try {
      localStorage.setItem('card-theme', target.value);
    } catch {
      notify('Theme applied. Storage unavailable for future visits.', themes);
    }
  });
  themes.hidden = false;

  function escapeText(value) {
    return value
      .replaceAll('\\', '\\\\')
      .replace(/\r\n?|\n/g, '\\n')
      .replace(/[,;]/g, '\\$&');
  }

  // RFC 6350: fold at 75 UTF-8 bytes, including the continuation space.
  function fold(line) {
    const encoder = new TextEncoder();
    let size = 0,
      result = '';
    for (const char of line) {
      const bytes = encoder.encode(char).length;
      if (size + bytes > 75) {
        result += '\r\n ';
        size = 1;
      }
      result += char;
      size += bytes;
    }
    return result;
  }

  const save = find('.save');
  if (typeof TextEncoder === 'function') {
    const card = [
      'BEGIN:VCARD',
      'VERSION:4.0',
      'FN:' + escapeText(name),
      'TITLE:' + escapeText(role),
      'EMAIL:' + escapeText(email),
      ...links.map((link) => 'URL:' + link),
      'END:VCARD',
      '',
    ]
      .map(fold)
      .join('\r\n');
    save.href = 'data:text/vcard;charset=utf-8,' + encodeURIComponent(card);
    save.download = name + '.vcf';
  }
  save.addEventListener('click', () => notify('Opening contact file…', save));

  const dialog = find('dialog');
  const field = find('textarea');
  function manualCopy(value, source) {
    if (typeof dialog.showModal !== 'function') {
      window.prompt('Clipboard unavailable. Copy this text:', value.replaceAll('\n', ' · '));
      return;
    }
    field.value = value;
    dialog.addEventListener('close', () => source.focus({ preventScroll: true }), {
      once: true,
    });
    dialog.showModal();
    field.select();
  }

  const hosted = ['http:', 'https:'].includes(location.protocol);
  const shareData = hosted
    ? { title: document.title, url: location.origin + location.pathname }
    : { title: document.title, text: [document.title, email, ...links].join('\n') };

  // Avoid competing clipboard writes and a second share while a sheet is open.
  let pending = false;
  async function contactAction({ currentTarget: source }) {
    if (pending) return;
    pending = true;
    status.textContent = '';
    const sharing = source.id === 'share';
    try {
      if (sharing && typeof navigator.share === 'function') {
        try {
          await navigator.share(shareData);
          notify('Profile shared', source);
          return;
        } catch (error) {
          if (error?.name === 'AbortError') return;
          // Unsupported payload or denied permission: try copying instead.
        }
      }
      const value = sharing ? (shareData.url ?? shareData.text) : email;
      try {
        await navigator.clipboard.writeText(value);
        const message = hosted ? 'Profile link copied' : 'Contact details copied';
        notify(sharing ? message : 'Email address copied', source);
      } catch {
        manualCopy(value, source);
      }
    } finally {
      pending = false;
    }
  }
  for (const button of document.querySelectorAll('#share,#copy')) {
    button.addEventListener('click', contactAction);
    button.hidden = false;
  }
})();
