import {
  BIRD_CATEGORIES,
  BirdSpecies,
  formatYearsRange,
  getAllAboutBirdsSoundsUrl,
  getFeaturedPhotos,
} from '../types/bird';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Converts a local asset URL (like /src/assets/images/...) into an embedded JPEG data URL
 * so backups and standalone HTML books work 100% offline.
 */
async function ensureEmbeddedDataUrl(src: string): Promise<string> {
  if (!src || src.startsWith('data:')) return src;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const maxDim = 1000;
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (w > maxDim || h > maxDim) {
          if (w >= h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, w);
        canvas.height = Math.max(1, h);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export async function exportBackupJson(speciesList: BirdSpecies[]): Promise<void> {
  const payload = {
    app: 'Wings Through the Lens',
    version: 1,
    exportedAt: new Date().toISOString(),
    photographer: 'John Mok',
    fieldGuideBy: 'Jen',
    speciesCount: speciesList.length,
    species: speciesList,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `wings-through-the-lens-backup-${dateStr}.json`);
}

export async function parseBackupJsonFile(file: File): Promise<BirdSpecies[]> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  const rawList = Array.isArray(parsed) ? parsed : parsed?.species;

  if (!Array.isArray(rawList)) {
    throw new Error('This file does not look like a valid Wings Through the Lens backup.');
  }

  const validList: BirdSpecies[] = rawList
    .filter((item) => item && typeof item.commonName === 'string' && Array.isArray(item.photos))
    .map((item) => ({
      ...item,
      id: typeof item.id === 'string' ? item.id : `imported-${Math.random().toString(36).slice(2)}`,
      category: BIRD_CATEGORIES.includes(item.category) ? item.category : 'Warblers & Songbirds',
      yearsSeen: Array.isArray(item.yearsSeen) ? item.yearsSeen : [],
      fieldMarks: Array.isArray(item.fieldMarks) ? item.fieldMarks : [],
      lookAlikes: Array.isArray(item.lookAlikes) ? item.lookAlikes : [],
      funFacts: Array.isArray(item.funFacts) ? item.funFacts : [],
      fieldNotes: Array.isArray(item.fieldNotes) ? item.fieldNotes : [],
    }));

  if (validList.length === 0) {
    throw new Error('No valid bird species entries were found in the backup file.');
  }

  return validList;
}

/**
 * Generates a standalone, read-only, completely offline shareable HTML Web Book
 * with all curated featured photos embedded, category shelves, search,
 * interactive species detail views, plumage tabs, Cornell All About Birds links,
 * Jen's field notes, and a full-screen keyboard-navigable lightbox.
 */
export async function exportShareableWebBook(speciesList: BirdSpecies[]): Promise<void> {
  // Embed all featured photos as data URLs so the .html file works offline anywhere
  const embeddedSpecies = await Promise.all(
    speciesList.map(async (bird) => {
      const featured = getFeaturedPhotos(bird);
      const uniqueSources = new Map<string, string>();
      const embeddedPhotos = [];
      for (const photo of featured) {
        let dataUrl = uniqueSources.get(photo.dataUrl);
        if (!dataUrl) {
          dataUrl = await ensureEmbeddedDataUrl(photo.dataUrl);
          uniqueSources.set(photo.dataUrl, dataUrl);
        }
        embeddedPhotos.push({
          ...photo,
          dataUrl,
        });
      }
      return {
        ...bird,
        photos: embeddedPhotos,
        yearsLabel: formatYearsRange(bird.yearsSeen),
        allAboutBirdsUrl: getAllAboutBirdsSoundsUrl(bird.commonName),
      };
    })
  );

  // Safely serialize JSON so </script> can never break out of script tag
  const safeJson = JSON.stringify({
    categories: ['All Species', ...BIRD_CATEGORIES],
    species: embeddedSpecies,
    exportedDate: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  }).replace(/</g, '\\u003c');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Wings Through the Lens — Wildlife Photography by John Mok & Field Guide by Jen</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=IBM+Plex+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
  :root {
    --paper: #FBF9F5;
    --surface: #FFFFFF;
    --subtle: #F3EFE7;
    --border: #E5DFD3;
    --forest: #1E3F31;
    --forest-dark: #142D22;
    --ink: #1C2420;
    --muted: #55625C;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
    background: var(--paper);
    color: var(--ink);
    line-height: 1.6;
  }
  h1, h2, h3, .serif { font-family: "Fraunces", Georgia, serif; }
  .mono { font-family: "IBM Plex Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
  header {
    position: sticky; top: 0; z-index: 30;
    background: rgba(251, 249, 245, 0.94);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--border);
  }
  .header-inner {
    max-width: 1240px; margin: 0 auto; padding: 14px 24px;
    display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
  }
  .brand { font-family: "Fraunces", Georgia, serif; font-size: 1.25rem; font-weight: 600; color: var(--forest-dark); cursor: pointer; border: none; background: none; }
  .search-input {
    width: 100%; max-width: 340px; padding: 9px 14px;
    border: 1px solid var(--border); border-radius: 10px;
    background: var(--surface); color: var(--ink); font-size: 0.875rem;
  }
  .search-input:focus { outline: 2px solid var(--forest); outline-offset: 1px; }
  main { max-width: 1240px; margin: 0 auto; padding: 28px 24px 72px; }
  .hero {
    display: grid; grid-template-columns: 1.2fr 1fr; gap: 32px; align-items: stretch;
    background: var(--surface); border: 1px solid var(--border); border-radius: 20px; overflow: hidden;
    margin-bottom: 36px;
  }
  @media (max-width: 860px) { .hero { grid-template-columns: 1fr; } }
  .hero-img-wrap { position: relative; min-height: 320px; background: #161C19; overflow: hidden; cursor: pointer; }
  .hero-img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.5s ease; }
  .hero-img-wrap:hover img { transform: scale(1.02); }
  .hero-copy { padding: 36px 32px; display: flex; flex-direction: column; justify-content: space-between; gap: 20px; }
  .kicker { font-size: 0.8rem; color: var(--muted); letter-spacing: 0.01em; }
  .hero-title { font-size: clamp(1.9rem, 3.2vw, 2.75rem); line-height: 1.12; color: var(--forest-dark); margin: 8px 0 4px; }
  .sci { font-family: "Fraunces", Georgia, serif; font-style: italic; color: var(--muted); font-size: 1.05rem; }
  .btn-row { display: flex; gap: 12px; flex-wrap: wrap; }
  .btn-primary {
    background: var(--forest); color: #fff; border: none; border-radius: 10px;
    padding: 10px 18px; font-size: 0.875rem; font-weight: 500; cursor: pointer;
  }
  .btn-primary:hover { background: var(--forest-dark); }
  .btn-secondary {
    background: var(--subtle); color: var(--ink); border: 1px solid var(--border); border-radius: 10px;
    padding: 10px 16px; font-size: 0.875rem; font-weight: 500; cursor: pointer;
  }
  .btn-secondary:hover { background: #E9E3D7; }
  .tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 12px; margin-bottom: 28px; border-bottom: 1px solid var(--border); }
  .tab {
    white-space: nowrap; border: none; background: transparent; color: var(--muted);
    padding: 8px 14px; border-radius: 8px; font-size: 0.875rem; font-weight: 500; cursor: pointer;
  }
  .tab.active { background: var(--forest); color: #fff; }
  .tab:hover:not(.active) { background: var(--subtle); color: var(--ink); }
  .shelf { margin-bottom: 44px; }
  .shelf-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 18px; border-bottom: 1px solid var(--border); padding-bottom: 10px; }
  .shelf-title { font-size: 1.45rem; color: var(--forest-dark); }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); gap: 24px; }
  .card {
    background: var(--surface); border: 1px solid var(--border); border-radius: 16px;
    overflow: hidden; cursor: pointer; transition: transform 0.2s ease, border-color 0.2s ease;
  }
  .card:hover { transform: translateY(-2px); border-color: #C7BFA9; }
  .card-img { aspect-ratio: 4 / 3; overflow: hidden; background: #1A201D; }
  .card-img img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.4s ease; }
  .card:hover .card-img img { transform: scale(1.03); }
  .card-body { padding: 16px 18px 18px; }
  .card-name { font-family: "Fraunces", Georgia, serif; font-size: 1.2rem; color: var(--ink); }
  .card-meta { margin-top: 8px; font-size: 0.8rem; color: var(--muted); display: flex; gap: 8px; flex-wrap: wrap; }
  .detail-back { margin-bottom: 20px; display: inline-flex; align-items: center; gap: 6px; }
  .gallery-main {
    position: relative; aspect-ratio: 16 / 10; background: #141916; border-radius: 16px; overflow: hidden; cursor: zoom-in;
  }
  .gallery-main img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .gallery-caption {
    display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px;
    padding: 12px 4px; font-size: 0.85rem; color: var(--muted); border-bottom: 1px solid var(--border);
  }
  .thumbs { display: flex; gap: 10px; overflow-x: auto; padding: 14px 0 24px; }
  .thumb {
    width: 96px; height: 68px; flex-shrink: 0; border-radius: 10px; overflow: hidden;
    border: 2px solid transparent; cursor: pointer; opacity: 0.72; padding: 0; background: #141916;
  }
  .thumb.active { border-color: var(--forest); opacity: 1; }
  .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .detail-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 36px; margin-top: 24px; }
  @media (max-width: 900px) { .detail-grid { grid-template-columns: 1fr; } }
  .section-box { margin-bottom: 32px; }
  .section-box h3 { font-size: 1.25rem; color: var(--forest-dark); margin-bottom: 12px; }
  .plumage-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 12px; }
  .plumage-tab {
    border: 1px solid var(--border); background: var(--subtle); color: var(--ink);
    padding: 6px 12px; border-radius: 8px; font-size: 0.8rem; cursor: pointer;
  }
  .plumage-tab.active { background: var(--forest); color: #fff; border-color: var(--forest); }
  .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px 20px; }
  ul.clean { padding-left: 18px; display: grid; gap: 8px; }
  .note-item { padding: 14px 0; border-bottom: 1px solid var(--border); }
  .note-item:last-child { border-bottom: none; }
  .lightbox {
    position: fixed; inset: 0; z-index: 60; background: rgba(12, 16, 14, 0.96); color: #F5F2EB;
    display: none; flex-direction: column; justify-content: space-between; padding: 20px 28px;
  }
  .lightbox.open { display: flex; }
  .lb-stage { flex: 1; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative; min-height: 0; }
  .lb-stage img { max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 6px; }
  .lb-nav {
    position: absolute; top: 50%; transform: translateY(-50%);
    background: rgba(255,255,255,0.12); color: #fff; border: 1px solid rgba(255,255,255,0.2);
    width: 44px; height: 44px; border-radius: 999px; font-size: 1.25rem; cursor: pointer;
  }
  .lb-prev { left: 8px; } .lb-next { right: 8px; }
  footer { border-top: 1px solid var(--border); padding: 28px 24px; text-align: center; color: var(--muted); font-size: 0.85rem; }
</style>
</head>
<body>
<header>
  <div class="header-inner">
    <button class="brand" id="homeBtn">Wings Through the Lens</button>
    <input type="search" id="searchInput" class="search-input" placeholder="Search species, scientific name, location, or year…" />
  </div>
</header>
<main id="app"></main>
<footer>
  Wings Through the Lens · Wildlife Photography © John Mok · Field Notes & Guide by Jen · Offline Web Book
</footer>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true">
  <div style="display:flex;justify-content:space-between;align-items:center;">
    <span class="mono" id="lbCounter" style="font-size:0.85rem;color:#CBD5CE;"></span>
    <button id="lbClose" class="btn-secondary" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.2);">Close (Esc)</button>
  </div>
  <div class="lb-stage">
    <button class="lb-nav lb-prev" id="lbPrev" aria-label="Previous photo">‹</button>
    <img id="lbImg" alt="" />
    <button class="lb-nav lb-next" id="lbNext" aria-label="Next photo">›</button>
  </div>
  <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;font-size:0.875rem;color:#DCE2DE;padding-top:12px;">
    <span id="lbMeta"></span>
    <span>Photo © John Mok</span>
  </div>
</div>
<script>
const BOOK_DATA = ${safeJson};
let activeCategory = 'All Species';
let searchQuery = '';
let spotlightIdx = 0;
let selectedBirdId = null;
let activePhotoIdx = 0;
let activePlumage = 'adultMale';
let lightboxOpen = false;

const appEl = document.getElementById('app');
const searchEl = document.getElementById('searchInput');
const homeBtn = document.getElementById('homeBtn');
const lb = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbMeta = document.getElementById('lbMeta');
const lbCounter = document.getElementById('lbCounter');

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    });
  }
  if (children) {
    (Array.isArray(children) ? children : [children]).forEach((c) => {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
  }
  return node;
}

function getFilteredSpecies() {
  const q = searchQuery.trim().toLowerCase();
  return BOOK_DATA.species.filter((b) => {
    if (activeCategory !== 'All Species' && b.category !== activeCategory) return false;
    if (!q) return true;
    const hay = [
      b.commonName, b.scientificName, b.category, b.yearsLabel,
      ...(b.photos || []).map((p) => p.location + ' ' + p.year),
    ].join(' ').toLowerCase();
    return hay.includes(q);
  });
}

function imgStyle(photo) {
  if (!photo || !photo.focalCrop) return '';
  const scale = photo.focalCrop.scale || 1;
  return 'object-position:' + photo.focalCrop.objectPosition + ';transform:scale(' + scale + ');transform-origin:' + photo.focalCrop.objectPosition + ';';
}

function openBird(id) {
  selectedBirdId = id;
  activePhotoIdx = 0;
  activePlumage = 'adultMale';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  render();
}

function openLightbox(idx) {
  const bird = BOOK_DATA.species.find((b) => b.id === selectedBirdId);
  if (!bird || !bird.photos.length) return;
  activePhotoIdx = (idx + bird.photos.length) % bird.photos.length;
  const photo = bird.photos[activePhotoIdx];
  lbImg.src = photo.dataUrl;
  lbImg.alt = bird.commonName + ' — ' + photo.plumageTag;
  lbCounter.textContent = (activePhotoIdx + 1) + ' / ' + bird.photos.length + ' · ' + bird.commonName;
  lbMeta.textContent = [photo.year, photo.location, photo.plumageTag].filter(Boolean).join(' · ');
  lightboxOpen = true;
  lb.classList.add('open');
}

function closeLightbox() {
  lightboxOpen = false;
  lb.classList.remove('open');
}

document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => openLightbox(activePhotoIdx - 1));
document.getElementById('lbNext').addEventListener('click', () => openLightbox(activePhotoIdx + 1));
document.addEventListener('keydown', (e) => {
  if (!lightboxOpen) return;
  if (e.key === 'Escape') closeLightbox();
  if (e.key === 'ArrowLeft') openLightbox(activePhotoIdx - 1);
  if (e.key === 'ArrowRight') openLightbox(activePhotoIdx + 1);
});

homeBtn.addEventListener('click', () => { selectedBirdId = null; render(); });
searchEl.addEventListener('input', (e) => { searchQuery = e.target.value; selectedBirdId = null; render(); });

function renderCard(bird) {
  const cover = bird.photos.find((p) => p.id === bird.coverPhotoId) || bird.photos[0];
  return el('article', { className: 'card', onClick: () => openBird(bird.id) }, [
    el('div', { className: 'card-img' }, cover ? el('img', { src: cover.dataUrl, alt: bird.commonName, style: imgStyle(cover) }) : null),
    el('div', { className: 'card-body' }, [
      el('div', { className: 'card-name', textContent: bird.commonName }),
      el('div', { className: 'sci', textContent: bird.scientificName }),
      el('div', { className: 'card-meta mono' }, [
        el('span', { textContent: bird.yearsLabel }),
        el('span', { textContent: '·' }),
        el('span', { textContent: bird.photos.length + (bird.photos.length === 1 ? ' photo' : ' photos') }),
      ]),
    ]),
  ]);
}

function renderDetail(bird) {
  const photo = bird.photos[activePhotoIdx] || bird.photos[0];
  const container = el('div', null, []);

  container.appendChild(
    el('button', { className: 'btn-secondary detail-back', onClick: () => { selectedBirdId = null; render(); }, textContent: '← Back to Collection' })
  );

  container.appendChild(el('div', { style: 'margin-bottom:20px;' }, [
    el('div', { className: 'kicker', textContent: bird.category + ' · ' + bird.yearsLabel }),
    el('h1', { className: 'hero-title', textContent: bird.commonName }),
    el('div', { className: 'sci', textContent: bird.scientificName }),
    el('p', { style: 'margin-top:8px;color:var(--muted);max-width:68ch;', textContent: bird.sizeSilhouette }),
  ]));

  if (photo) {
    const mainFrame = el('div', { className: 'gallery-main', onClick: () => openLightbox(activePhotoIdx) }, [
      el('img', { src: photo.dataUrl, alt: bird.commonName, style: imgStyle(photo) }),
    ]);
    container.appendChild(mainFrame);
    container.appendChild(el('div', { className: 'gallery-caption' }, [
      el('span', { textContent: [photo.year, photo.location, photo.plumageTag, photo.caption].filter(Boolean).join(' · ') }),
      el('span', { textContent: 'Photo © John Mok (Click image for Lightbox)' }),
    ]));
    const strip = el('div', { className: 'thumbs' }, bird.photos.map((p, idx) =>
      el('button', {
        className: 'thumb' + (idx === activePhotoIdx ? ' active' : ''),
        onClick: () => { activePhotoIdx = idx; render(); },
      }, el('img', { src: p.dataUrl, alt: p.plumageTag, style: imgStyle(p) }))
    ));
    container.appendChild(strip);
  }

  const leftCol = el('div', null, []);
  const rightCol = el('div', null, []);

  // Plumage Variations
  const plumageKeys = [
    ['adultMale', 'Adult Male'],
    ['adultFemale', 'Adult Female'],
    ['immature', '1st-Year / Immature'],
    ['nonBreeding', 'Non-Breeding / Fall'],
  ];
  leftCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: 'Plumage Variations — Family Looks Like' }),
    el('div', { className: 'plumage-tabs' }, plumageKeys.map(([key, label]) =>
      el('button', {
        className: 'plumage-tab' + (activePlumage === key ? ' active' : ''),
        textContent: label,
        onClick: () => { activePlumage = key; render(); },
      })
    )),
    el('div', { className: 'panel', textContent: (bird.plumageVariations && bird.plumageVariations[activePlumage]) || 'No notes recorded.' }),
  ]));

  // Field Marks & Fun Facts
  leftCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: 'Key Field Marks' }),
    el('div', { className: 'panel' }, el('ul', { className: 'clean' }, (bird.fieldMarks || []).map((fm) => el('li', { textContent: fm })))),
  ]));

  leftCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: "Don't Confuse With" }),
    el('div', { className: 'panel', style: 'display:grid;gap:14px;' }, (bird.lookAlikes || []).map((la) =>
      el('div', null, [
        el('strong', { textContent: la.species }),
        el('p', { style: 'color:var(--muted);font-size:0.92rem;margin-top:2px;', textContent: la.howToDistinguish }),
      ])
    )),
  ]));

  // Calls & Songs
  const callsChildren = [
    el('p', { className: 'serif', style: 'font-size:1.15rem;color:var(--forest-dark);margin-bottom:8px;', textContent: bird.callsAndSongs?.mnemonic || '' }),
    el('p', { style: 'color:var(--muted);font-size:0.92rem;margin-bottom:14px;', textContent: bird.callsAndSongs?.earIdTips || '' }),
    el('a', {
      href: bird.allAboutBirdsUrl, target: '_blank', rel: 'noopener noreferrer',
      className: 'btn-primary', style: 'display:inline-block;text-decoration:none;',
      textContent: 'Listen on Cornell All About Birds ↗',
    }),
  ];
  if (bird.callsAndSongs?.customMediaUrl) {
    callsChildren.push(el('div', { style: 'margin-top:12px;' },
      el('a', {
        href: bird.callsAndSongs.customMediaUrl, target: '_blank', rel: 'noopener noreferrer',
        style: 'color:var(--forest);font-size:0.875rem;font-weight:600;',
        textContent: (bird.callsAndSongs.customMediaLabel || 'Field Audio / Video Clip') + ' ↗',
      })
    ));
  }
  rightCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: 'Calls & Songs — Birding by Ear' }),
    el('div', { className: 'panel' }, callsChildren),
  ]));

  rightCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: 'Habitat & Feeder Notes' }),
    el('div', { className: 'panel', textContent: bird.habitatAndFeeder || '' }),
  ]));

  rightCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: 'Fun Facts' }),
    el('div', { className: 'panel' }, el('ul', { className: 'clean' }, (bird.funFacts || []).map((f) => el('li', { textContent: f })))),
  ]));

  // Jen's Field Notes
  rightCol.appendChild(el('section', { className: 'section-box' }, [
    el('h3', { textContent: "Jen's Field Notes" }),
    el('div', { className: 'panel' }, (bird.fieldNotes && bird.fieldNotes.length)
      ? bird.fieldNotes.map((n) => el('div', { className: 'note-item' }, [
          el('div', { className: 'mono', style: 'font-size:0.78rem;color:var(--muted);margin-bottom:4px;', textContent: [n.date, n.location].filter(Boolean).join(' · ') }),
          el('p', { textContent: n.text }),
        ]))
      : el('p', { style: 'color:var(--muted);', textContent: 'No field notes recorded yet.' })
    ),
  ]));

  container.appendChild(el('div', { className: 'detail-grid' }, [leftCol, rightCol]));
  return container;
}

function renderLanding() {
  const frag = document.createDocumentFragment();
  const spotlight = BOOK_DATA.species[spotlightIdx % Math.max(1, BOOK_DATA.species.length)];

  if (spotlight && !searchQuery.trim()) {
    const cover = spotlight.photos.find((p) => p.id === spotlight.coverPhotoId) || spotlight.photos[0];
    frag.appendChild(el('section', { className: 'hero' }, [
      el('div', { className: 'hero-img-wrap', onClick: () => openBird(spotlight.id) },
        cover ? el('img', { src: cover.dataUrl, alt: spotlight.commonName, style: imgStyle(cover) }) : null
      ),
      el('div', { className: 'hero-copy' }, [
        el('div', null, [
          el('div', { className: 'kicker', textContent: 'Photography by John Mok · Field Guide by Jen' }),
          el('h1', { className: 'hero-title', textContent: spotlight.commonName }),
          el('div', { className: 'sci', textContent: spotlight.scientificName }),
          el('p', { style: 'margin-top:12px;color:var(--muted);font-size:0.95rem;', textContent: spotlight.sizeSilhouette }),
          cover ? el('div', { className: 'mono', style: 'margin-top:14px;font-size:0.82rem;color:var(--muted);', textContent: [cover.location, cover.year].filter(Boolean).join(' · ') }) : null,
        ]),
        el('div', { className: 'btn-row' }, [
          el('button', { className: 'btn-primary', textContent: 'Explore Species Guide', onClick: () => openBird(spotlight.id) }),
          el('button', { className: 'btn-secondary', textContent: 'Surprise Me (Random Bird)', onClick: () => {
            if (BOOK_DATA.species.length > 1) {
              let next = spotlightIdx;
              while (next === spotlightIdx) next = Math.floor(Math.random() * BOOK_DATA.species.length);
              spotlightIdx = next;
              render();
            }
          }}),
        ]),
      ]),
    ]));
  }

  // Category Tabs
  frag.appendChild(el('nav', { className: 'tabs' }, BOOK_DATA.categories.map((cat) =>
    el('button', {
      className: 'tab' + (activeCategory === cat ? ' active' : ''),
      textContent: cat,
      onClick: () => { activeCategory = cat; render(); },
    })
  )));

  const filtered = getFilteredSpecies();
  if (filtered.length === 0) {
    frag.appendChild(el('p', { style: 'color:var(--muted);padding:40px 0;text-align:center;', textContent: 'No birds match your current filter.' }));
    return frag;
  }

  if (activeCategory === 'All Species' && !searchQuery.trim()) {
    BOOK_DATA.categories.slice(1).forEach((cat) => {
      const items = filtered.filter((b) => b.category === cat);
      if (!items.length) return;
      frag.appendChild(el('section', { className: 'shelf' }, [
        el('div', { className: 'shelf-head' }, [
          el('h2', { className: 'shelf-title', textContent: cat }),
          el('span', { className: 'mono', style: 'font-size:0.82rem;color:var(--muted);', textContent: items.length + ' species' }),
        ]),
        el('div', { className: 'grid' }, items.map(renderCard)),
      ]));
    });
  } else {
    frag.appendChild(el('div', { className: 'grid' }, filtered.map(renderCard)));
  }

  return frag;
}

function render() {
  appEl.innerHTML = '';
  if (selectedBirdId) {
    const bird = BOOK_DATA.species.find((b) => b.id === selectedBirdId);
    if (bird) { appEl.appendChild(renderDetail(bird)); return; }
  }
  appEl.appendChild(renderLanding());
}

render();
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const dateStr = new Date().toISOString().slice(0, 10);
  triggerDownload(blob, `wings-through-the-lens-web-book-${dateStr}.html`);
}
