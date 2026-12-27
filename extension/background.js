// Drive → PDF — script de fond (service worker MV3)
// Reçoit une liste de fichiers {id, mime} et lance le téléchargement de chacun, en PDF ou en Markdown,
// via les URL d'export de Google (les cookies de session de l'utilisateur sont utilisés).

const GOOGLE_KIND = {
  'application/vnd.google-apps.document': 'document',
  'application/vnd.google-apps.spreadsheet': 'spreadsheets',
  'application/vnd.google-apps.presentation': 'presentation',
  'application/vnd.google-apps.drawing': 'drawings',
  'application/pdf': 'pdf',
};

// Fichiers Office / OpenDocument : on tente la conversion via l'éditeur Google correspondant.
const OFFICE_KIND = {
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'document',
  'application/msword': 'document',
  'application/vnd.oasis.opendocument.text': 'document',
  'application/rtf': 'document',
  'text/plain': 'document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'spreadsheets',
  'application/vnd.ms-excel': 'spreadsheets',
  'application/vnd.oasis.opendocument.spreadsheet': 'spreadsheets',
  'text/csv': 'spreadsheets',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'presentation',
  'application/vnd.ms-powerpoint': 'presentation',
  'application/vnd.oasis.opendocument.presentation': 'presentation',
};

const GOOGLE_DOC = 'application/vnd.google-apps.document';

const PROBE_ORDER = ['document', 'spreadsheets', 'presentation', 'drawings', 'pdf'];

function exportUrl(kind, id, authuser) {
  const au = authuser != null ? `authuser=${encodeURIComponent(authuser)}` : '';
  const sep = (url) => (au ? `${url}${url.includes('?') ? '&' : '?'}${au}` : url);
  const enc = encodeURIComponent(id);
  switch (kind) {
    case 'document':
      return sep(`https://docs.google.com/document/d/${enc}/export?format=pdf`);
    case 'markdown':
      return sep(`https://docs.google.com/document/d/${enc}/export?format=md`);
    case 'spreadsheets':
      return sep(`https://docs.google.com/spreadsheets/d/${enc}/export?format=pdf&size=A4&portrait=true&fitw=true&gridlines=false`);
    case 'presentation':
      return sep(`https://docs.google.com/presentation/d/${enc}/export/pdf`);
    case 'drawings':
      return sep(`https://docs.google.com/drawings/d/${enc}/export/pdf`);
    case 'pdf':
      return sep(`https://drive.google.com/uc?export=download&id=${enc}`);
    default:
      return null;
  }
}

// Vérifie qu'une URL renvoie bien un PDF (on s'arrête dès les en-têtes reçus).
async function isPdf(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 60000);
  try {
    const r = await fetch(url, { credentials: 'include', signal: ctrl.signal });
    const type = (r.headers.get('content-type') || '').toLowerCase();
    return r.ok && type.includes('pdf');
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
    ctrl.abort();
  }
}

async function resolveUrl({ id, mime }, authuser, format) {
  // Seul Google Docs propose l'export Markdown.
  if (format === 'md') return mime === GOOGLE_DOC ? exportUrl('markdown', id, authuser) : null;

  // Fichier Google natif ou PDF : URL connue, pas besoin de vérifier.
  if (mime && GOOGLE_KIND[mime]) return exportUrl(GOOGLE_KIND[mime], id, authuser);

  // Type Office connu : on tente la conversion correspondante.
  if (mime && OFFICE_KIND[mime]) {
    const url = exportUrl(OFFICE_KIND[mime], id, authuser);
    return (await isPdf(url)) ? url : null;
  }

  // Type connu mais non convertible (image, vidéo, zip…).
  if (mime) return null;

  // Type inconnu : on essaie chaque format.
  for (const kind of PROBE_ORDER) {
    const url = exportUrl(kind, id, authuser);
    if (await isPdf(url)) return url;
  }
  return null;
}

async function downloadAll(files, authuser, format) {
  const results = await Promise.all(
    files.map(async (f) => {
      try {
        const url = await resolveUrl(f, authuser, format);
        if (!url) return { id: f.id, ok: false, reason: 'unsupported' };
        await chrome.downloads.download({ url, conflictAction: 'uniquify' });
        return { id: f.id, ok: true };
      } catch (e) {
        return { id: f.id, ok: false, reason: String(e && e.message ? e.message : e) };
      }
    })
  );
  return results;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg && msg.type === 'download' && Array.isArray(msg.files)) {
    downloadAll(msg.files, msg.authuser, msg.format).then(sendResponse);
    return true; // réponse asynchrone
  }
  return false;
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'download-pdf') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab && tab.id != null && tab.url && tab.url.startsWith('https://drive.google.com/')) {
    chrome.tabs.sendMessage(tab.id, { type: 'download-selection' }).catch(() => {});
  }
});
