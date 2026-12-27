// Drive → PDF — script injecté dans drive.google.com
// Ajoute « Télécharger en PDF » et « Télécharger en Markdown » au menu contextuel de Google Drive.

(() => {
  const ITEM_CLASS = 'dpdf-item';
  const SEP_CLASS = 'dpdf-sep';
  const GOOGLE_DOC = 'application/vnd.google-apps.document';
  const FORMATS = {
    pdf: {
      label: 'PDF',
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M20 2H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-8.5 7.5c0 .83-.67 1.5-1.5 1.5H9v2H7.5V7H10c.83 0 1.5.67 1.5 1.5v1zm5 2c0 .83-.67 1.5-1.5 1.5h-2.5V7H15c.83 0 1.5.67 1.5 1.5v3zm4-3H19v1h1.5V11H19v2h-1.5V7h3v1.5zM9 9.5h1v-1H9v1zM4 6H2v14a2 2 0 0 0 2 2h14v-2H4V6zm10 5.5h1v-3h-1v3z"/></svg>',
    },
    md: {
      label: 'Markdown',
      icon: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm1.500 11h2v-4.600l2.250 2.800L11 11.400V16h2V8h-2l-2.250 2.900L6.500 8h-2v8zM18.500 8h-2v4H14l3.500 4 3.500-4h-2.500V8z"/></svg>',
    },
  };
  let targets = [];

  // --- Lecture des fichiers dans la page --------------------------------------

  function authuser() {
    const m = location.pathname.match(/\/u\/(\d+)(\/|$)/);
    return m ? m[1] : null;
  }

  // Drive affiche le type en clair dans les libellés de la ligne
  // (« … Google Docs », « … PDF », « … Microsoft Word »…). L'ordre compte.
  const TYPE_LABELS = [
    [/Google\sDocs\b/i, GOOGLE_DOC],
    [/Google\s(Sheets|Tableur)\b/i, 'application/vnd.google-apps.spreadsheet'],
    [/Google\s(Slides|Présentations?)\b/i, 'application/vnd.google-apps.presentation'],
    [/Google\s(Drawings|Dessins?)\b/i, 'application/vnd.google-apps.drawing'],
    [/Microsoft\sWord\b/i, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    [/Microsoft\sExcel\b/i, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
    [/Microsoft\sPowerPoint\b/i, 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
    [/\b(Dossier|Folder)\b/, 'application/vnd.google-apps.folder'],
    [/\bPDF\b/, 'application/pdf'],
    [/\b(Image|Vidéo|Video|Audio|Archive|Compressed|ZIP)\b/i, 'other/unsupported'],
  ];

  function mimeOf(el) {
    // Ancienne interface : icônes <img …/type/<mime>>
    const img = el.querySelector('img[src*="/type/"]');
    if (img) {
      const m = img.src.match(/\/type\/([^?#]+)/);
      if (m) return decodeURIComponent(m[1]);
    }
    // Interface actuelle : libellés textuels
    const labels = [el, ...el.querySelectorAll('[aria-label], [data-tooltip]')]
      .map((n) => n.getAttribute('aria-label') || n.getAttribute('data-tooltip') || '')
      .filter(Boolean);
    for (const label of labels) {
      for (const [re, mime] of TYPE_LABELS) if (re.test(label)) return mime;
    }
    return null;
  }

  // Remonte jusqu'à l'élément le plus haut portant le même data-id (la ligne entière).
  function rowOf(el) {
    let row = el && el.closest && el.closest('[data-id]');
    if (!row) return null;
    const id = row.getAttribute('data-id');
    let up = row.parentElement && row.parentElement.closest('[data-id]');
    while (up && up.getAttribute('data-id') === id) {
      row = up;
      up = row.parentElement && row.parentElement.closest('[data-id]');
    }
    return row;
  }

  function fileOf(el) {
    const id = el && el.getAttribute('data-id');
    if (!id || !/^[\w-]{15,}$/.test(id)) return null;
    return { id, mime: mimeOf(el) };
  }

  function selectedFiles() {
    const seen = new Set();
    const out = [];
    document.querySelectorAll('[data-id][aria-selected="true"]').forEach((el) => {
      const f = fileOf(el);
      if (f && !seen.has(f.id)) {
        seen.add(f.id);
        out.push(f);
      }
    });
    return out;
  }

  function computeTargets(eventTarget) {
    const f = fileOf(rowOf(eventTarget));
    if (!f) return [];
    const sel = selectedFiles();
    // Si on clique sur un fichier déjà sélectionné, on prend toute la sélection.
    return sel.some((s) => s.id === f.id) ? sel : [f];
  }

  // --- Téléchargement ---------------------------------------------------------

  async function download(files, format = 'pdf') {
    if (!files.length) {
      toast('Aucun fichier sélectionné.');
      return;
    }
    const { label } = FORMATS[format];
    toast(files.length > 1 ? `Préparation de ${files.length} fichiers ${label}…` : `Préparation du ${label}…`);
    let results;
    try {
      results = await chrome.runtime.sendMessage({
        type: 'download',
        format,
        files,
        authuser: authuser(),
      });
    } catch (e) {
      toast("Erreur de l'extension : rechargez la page Drive.", true);
      return;
    }
    const ok = results.filter((r) => r.ok).length;
    const ko = results.length - ok;
    if (ko === 0) {
      toast(ok > 1 ? `${ok} téléchargements lancés.` : 'Téléchargement lancé.');
    } else if (ok === 0) {
      toast(
        results.length > 1
          ? `Aucun de ces fichiers ne peut être converti en ${label}.`
          : `Ce type de fichier ne peut pas être converti en ${label}.`,
        true
      );
    } else {
      toast(`${ok} téléchargement(s) lancé(s), ${ko} fichier(s) non convertible(s).`, true);
    }
  }

  // --- Injection dans le menu de Drive ----------------------------------------

  function isVisible(el) {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  }

  function cleanup(menu) {
    menu.querySelectorAll(`.${ITEM_CLASS}, .${SEP_CLASS}`).forEach((n) => n.remove());
  }

  function closeMenu() {
    const opts = { key: 'Escape', code: 'Escape', keyCode: 27, which: 27, bubbles: true };
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent('keydown', opts));
    document.dispatchEvent(new KeyboardEvent('keydown', opts));
  }

  function createItem(format, files) {
    const item = document.createElement('div');
    item.className = `${ITEM_CLASS} dpdf-${format}`;
    item.setAttribute('role', 'menuitem');
    item.tabIndex = -1;
    item.innerHTML = FORMATS[format].icon;
    const label = document.createElement('span');
    const count = files.length > 1 ? ` (${files.length} fichiers)` : '';
    label.textContent = `Télécharger en ${FORMATS[format].label}${count}`;
    item.appendChild(label);
    // Couleur du texte reprise de la page (thème clair ou sombre)
    item.style.setProperty('--dpdf-fg', getComputedStyle(document.body).color);

    const stop = (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };
    item.addEventListener('mousedown', stop, true);
    item.addEventListener('mouseup', stop, true);
    item.addEventListener(
      'click',
      (e) => {
        stop(e);
        closeMenu();
        download(files, format);
      },
      true
    );
    return item;
  }

  // Ajoute les options en haut du menu et renvoie les éléments insérés.
  function inject(menu, files) {
    cleanup(menu);
    const nodes = [createItem('pdf', files)];
    // Le Markdown n'est proposé que pour les Google Docs, seuls à permettre cet export.
    const docs = files.filter((f) => f.mime === GOOGLE_DOC);
    if (docs.length) nodes.push(createItem('md', docs));

    const sep = document.createElement('div');
    sep.className = SEP_CLASS;
    sep.setAttribute('role', 'separator');
    nodes.push(sep);
    menu.prepend(...nodes);
    return nodes;
  }

  function findMenu() {
    const count = (m) => m.querySelectorAll('[role="menuitem"]').length;
    // Le menu principal est celui qui contient le plus d'éléments.
    return [...document.querySelectorAll('[role="menu"]')]
      .filter(isVisible)
      .sort((a, b) => count(b) - count(a))[0];
  }

  // Drive redessine son menu juste après l'ouverture et efface les éléments ajoutés :
  // on surveille donc le menu à chaque image, et on remet l'option tant qu'il est ouvert.
  let watchId = 0;
  function waitForMenuAndInject() {
    const id = ++watchId;
    const files = targets;
    if (!files.length) return;
    let deadline = performance.now() + 2000; // délai max d'apparition du menu
    let menu = null;
    let nodes = null;
    let injections = 0;
    const tick = () => {
      if (id !== watchId) return; // un autre menu a été ouvert
      if (!menu || !menu.isConnected || !isVisible(menu)) {
        if (menu) cleanup(menu);
        menu = findMenu() || null;
        nodes = null;
      }
      if (menu) {
        deadline = performance.now() + 300; // une fois le menu fermé, on s'arrête vite
        if (!nodes || !nodes.every((n) => menu.contains(n))) {
          if (++injections > 50) return; // garde-fou
          nodes = inject(menu, files);
        }
      } else if (performance.now() > deadline) {
        return; // menu fermé, ou jamais apparu
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // Clic droit sur un fichier
  document.addEventListener(
    'contextmenu',
    (e) => {
      targets = computeTargets(e.target);
      document.querySelectorAll('[role="menu"]').forEach(cleanup);
      waitForMenuAndInject();
    },
    true
  );

  // Bouton « ⋮ » (Plus d'actions) sur une ligne de fichier
  document.addEventListener(
    'click',
    (e) => {
      const btn = e.target.closest && e.target.closest('[aria-haspopup="true"], [aria-haspopup="menu"]');
      if (!btn || btn.closest(`.${ITEM_CLASS}`)) return;
      const t = computeTargets(btn);
      if (!t.length) return;
      targets = t;
      document.querySelectorAll('[role="menu"]').forEach(cleanup);
      waitForMenuAndInject();
    },
    true
  );

  // Raccourci clavier (Alt+Maj+P par défaut)
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.type === 'download-selection') download(selectedFiles());
  });

  // --- Notification -----------------------------------------------------------

  let toastTimer;
  function toast(text, isError = false) {
    let el = document.querySelector('.dpdf-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'dpdf-toast';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.toggle('dpdf-error', isError);
    el.classList.add('dpdf-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('dpdf-show'), 4000);
  }
})();
