(() => {
  const icons = {
    "WhatsApp": "<path fill=\"#128c49\" d=\"M12 1a11 11 0 0 0-9.5 16.5L1 23l5.7-1.5A11 11 0 1 0 12 1z\"/><path fill=\"none\" stroke=\"white\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"m8 6-1 2c0 4 3 7 7 8l3-2-3-2-1 1c-2-1-3-2-4-4l1-1z\"/>",
    "Telegram": "<circle fill=\"#229ed9\" cx=\"12\" cy=\"12\" r=\"11\"/><path fill=\"white\" d=\"m5 11 14-6-3 14-5-4-3 3 1-5 8-6-10 5z\"/>",
    "Gmail": "<path fill=\"#e9ecef\" d=\"M2 5h20v15H2z\"/><path fill=\"none\" stroke=\"#ea4335\" stroke-width=\"3\" d=\"m2 5 10 8L22 5\"/><path stroke=\"#4285f4\" stroke-width=\"3\" d=\"M2 6v14\"/><path stroke=\"#34a853\" stroke-width=\"3\" d=\"M22 6v14\"/>",
    "LinkedIn": "<rect x=\"1\" y=\"1\" width=\"22\" height=\"22\" rx=\"3\" fill=\"#0a66c2\"/><g fill=\"white\"><circle cx=\"6.5\" cy=\"6\" r=\"1.5\"/><path d=\"M5 9h3v10H5zm5 0h3v1.4c2-3 7-2 7 2.6v6h-3v-5c0-3-4-3-4 0v5h-3z\"/></g>",
    "X": "<path fill=\"currentColor\" d=\"M18.9 2H22l-6.8 7.8L23 22h-6.3l-4.9-7.4L5.3 22H2.1l8.2-9.4L1.8 2h6.4l4.4 6.7zm-1.1 18h1.8L7.2 3.8H5.3z\"/>",
    "Reddit": "<circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"#ff4500\"/><g stroke=\"white\" stroke-width=\"1.5\" fill=\"none\"><ellipse cx=\"12\" cy=\"14\" rx=\"7\" ry=\"5\"/><path d=\"m12 9 2-5 4 1m-9 12q3 2 6 0\"/></g><g fill=\"white\"><circle cx=\"18.5\" cy=\"5.5\" r=\"1.5\"/><circle cx=\"9\" cy=\"13\" r=\"1\"/><circle cx=\"15\" cy=\"13\" r=\"1\"/></g>",
    "Instagram": "<g fill=\"none\" stroke=\"#a32659\" stroke-width=\"2\"><rect x=\"2.5\" y=\"2.5\" width=\"19\" height=\"19\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4.3\"/></g><circle cx=\"17.3\" cy=\"6.8\" r=\"1.25\" fill=\"#a32659\"/>",
    "Copiar enlace": "<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\"><rect x=\"8\" y=\"8\" width=\"12\" height=\"12\" rx=\"2\"/><path d=\"M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3\"/></g>"
  };
  const triggers = [...document.querySelectorAll('[data-share-panel]')];
  if (triggers.length) {
    const dialog = document.createElement('dialog');
    dialog.id = 'compartir';
    dialog.className = 'ficha-share';
    dialog.setAttribute('aria-labelledby', 'ficha-share-heading');
    dialog.setAttribute('aria-describedby', 'ficha-share-help');
    dialog.innerHTML = `
      <h2 id="ficha-share-heading" tabindex="-1">Compartir el experimento</h2>
      <div class="ficha-share-qr">
        <button type="button" class="qr-zoom" data-qr-zoom aria-label="Cambiar tamaño del código QR" aria-pressed="false">
          <img width="94" height="94" alt="">
          <span data-qr-zoom-label>Ampliar para escanear</span>
        </button>
        <div>
          <strong data-current-panel></strong>
          <p>Escanea el QR para abrir la ficha pública.</p>
          <a data-qr-png target="_blank" rel="noopener noreferrer">Abrir PNG</a> ·
          <a data-qr-svg target="_blank" rel="noopener noreferrer">Abrir SVG</a>
          <p class="ficha-share-inline-note qr-save-note">Se abre en otra pestaña. Allí puedes guardar la imagen.</p>
          <button type="button" class="qr-device" data-qr-device hidden>Compartir QR</button>
        </div>
      </div>
      <div class="ficha-share-options">
        <div class="ficha-share-grid" aria-label="Opciones de compartir"></div>
        <label for="ficha-share-url">Enlace público</label>
        <input id="ficha-share-url" type="url" readonly>
        <p class="ficha-share-inline-note">En Instagram, copia y pega el enlace en un mensaje.</p>
      </div>
      <p class="ficha-share-inline-note" id="ficha-share-help">Pulsa fuera de la ventana o Esc para cerrar.</p>
      <p class="ficha-share-inline-note" role="status"></p>`;
    document.body.append(dialog);
    const input = dialog.querySelector('input');
    const status = dialog.querySelector('[role="status"]');
    const qrDevice = dialog.querySelector('[data-qr-device]');
    const qrZoom = dialog.querySelector('[data-qr-zoom]');
    const qrZoomLabel = dialog.querySelector('[data-qr-zoom-label]');
    const grid = dialog.querySelector('.ficha-share-grid');
    let activeTrigger;
    let fileToShare;
    let openVersion = 0;
    function setQrExpanded(expanded) {
      dialog.classList.toggle('qr-expanded', expanded);
      qrZoom.setAttribute('aria-pressed', String(expanded));
      qrZoomLabel.textContent = expanded ? 'Reducir QR' : 'Ampliar para escanear';
    }
    qrZoom.addEventListener('click', () => setQrExpanded(!dialog.classList.contains('qr-expanded')));
    function tile(label, href) {
      const el = document.createElement(href ? 'a' : 'button');
      if (href) {
        el.href = href;
        el.target = '_blank';
        el.rel = 'noopener noreferrer';
      } else {
        el.type = 'button';
      }
      el.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
        + icons[label] + '</svg><span>' + label + '</span>';
      grid.append(el);
      return el;
    }
    async function copyLink() {
      try {
        await navigator.clipboard.writeText(input.value);
        status.textContent = 'Enlace copiado.';
      } catch {
        input.focus();
        input.select();
        status.textContent = 'Enlace seleccionado. Usa la opción Copiar de tu navegador.';
      }
    }
    function setServices(title, url) {
      const enc = encodeURIComponent;
      const address = enc(url);
      const text = enc(title + ' · ' + url);
      grid.replaceChildren();
      tile('WhatsApp', 'https://wa.me/?text=' + text);
      tile('Telegram', 'https://t.me/share/url?url=' + address + '&text=' + enc(title));
      tile('Gmail', 'https://mail.google.com/mail/?view=cm&fs=1&su=' + enc(title) + '&body=' + address);
      tile('LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + address);
      tile('X', 'https://twitter.com/intent/tweet?text=' + enc(title) + '&url=' + address);
      tile('Reddit', 'https://www.reddit.com/submit?url=' + address + '&title=' + enc(title));
      tile('Instagram', 'https://www.instagram.com/direct/inbox/');
      tile('Copiar enlace').addEventListener('click', copyLink);
    }
    async function prepareQr(path, version) {
      if (location.protocol !== 'https:' || !navigator.share || !navigator.canShare) return;
      try {
        const response = await fetch(path);
        if (!response.ok) return;
        const file = new File([await response.blob()], path.split('/').pop(), { type: 'image/png' });
        if (dialog.open && version === openVersion && navigator.canShare({ files: [file] })) {
          fileToShare = file;
          qrDevice.hidden = false;
        }
      } catch { /* Guardar el PNG sigue disponible. */ }
    }
    function open(trigger) {
      if (dialog.open) return;
      activeTrigger = trigger;
      const { shareTitle, shareUrl, shareQr } = trigger.dataset;
      dialog.querySelector('[data-current-panel]').textContent = shareTitle;
      const image = dialog.querySelector('img');
      image.alt = 'QR para abrir la ficha de ' + shareTitle;
      image.src = shareQr + '.png';
      dialog.querySelector('[data-qr-png]').href = shareQr + '.png';
      dialog.querySelector('[data-qr-svg]').href = shareQr + '.svg';
      input.value = shareUrl;
      status.textContent = '';
      setQrExpanded(false);
      fileToShare = null;
      qrDevice.hidden = true;
      setServices(shareTitle, shareUrl);
      dialog.showModal();
      dialog.querySelector('h2').focus({ preventScroll: true });
      prepareQr(shareQr + '.png', ++openVersion);
    }
    for (const trigger of triggers) trigger.addEventListener('click', () => open(trigger));
    qrDevice.addEventListener('click', async () => {
      if (!fileToShare) return;
      try {
        await navigator.share({ files: [fileToShare], title: dialog.querySelector('[data-current-panel]').textContent });
      } catch (error) {
        if (error.name !== 'AbortError') status.textContent = 'Guarda el QR en PNG y adjúntalo desde tu aplicación.';
      }
    });
    const outside = event => {
      const bounds = dialog.getBoundingClientRect();
      return event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom);
    };
    let startedOutside = false;
    dialog.addEventListener('pointerdown', event => { startedOutside = outside(event); });
    dialog.addEventListener('click', event => {
      if (startedOutside && outside(event)) dialog.close();
      startedOutside = false;
    });
    dialog.addEventListener('close', () => {
      if (location.hash === '#compartir') {
        const url = new URL(location.href);
        url.hash = '';
        try { history.replaceState(null, '', url.href); } catch { /* La copia local puede restringir el historial. */ }
      }
      activeTrigger?.focus({ preventScroll: true });
    });
    function openFromHash() {
      if (triggers.length === 1 && location.hash === '#compartir') open(triggers[0]);
    }
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }

  const comments = document.querySelector('[data-panel-discussion]');
  if (comments && location.hostname === 'dlopezjurado.github.io') {
    const script = document.createElement('script');
    const attributes = {
      src: 'https://giscus.app/client.js',
      'data-repo': 'dlopezjurado/dlopezjurado.github.io',
      'data-repo-id': 'R_kgDOVD6jgg',
      'data-mapping': 'number',
      'data-term': comments.dataset.panelDiscussion,
      'data-reactions-enabled': '1',
      'data-emit-metadata': '0',
      'data-input-position': 'top',
      'data-theme': 'light',
      'data-lang': 'es',
      'data-loading': 'lazy',
      crossorigin: 'anonymous',
    };
    for (const [name, value] of Object.entries(attributes)) script.setAttribute(name, value);
    script.async = true;
    comments.append(script);
  }
})();
