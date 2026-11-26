import exifr from 'exifr';
import {
  BIRD_CATEGORIES,
  BirdCategory,
  BirdPhoto,
  BirdSpecies,
  CallsAndSongs,
  LookAlike,
  PlumageVariations,
} from '../types/bird';

const RAW_EXTENSIONS = new Set([
  'nef',
  'cr2',
  'cr3',
  'arw',
  'dng',
  'orf',
  'rw2',
  'raf',
  'pef',
  'srw',
  'raw',
  'nrw',
  '3fr',
  'iiq',
]);

const WEB_IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp']);

export interface ScannedSpeciesFolder {
  folderKey: string;
  displayName: string;
  files: File[];
  rawSkipped: number;
  otherSkipped: number;
}

export interface FolderScanSummary {
  groups: ScannedSpeciesFolder[];
  totalFiles: number;
  totalWebImages: number;
  totalRawSkipped: number;
  totalOtherSkipped: number;
}

function getExtension(fileName: string): string {
  const idx = fileName.lastIndexOf('.');
  if (idx === -1) return '';
  return fileName.slice(idx + 1).toLowerCase();
}

export function cleanSpeciesFolderName(rawFolder: string): string {
  const cleaned = rawFolder
    .replace(/^\d+[\s._-]+/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) return 'Unknown Bird';

  return cleaned
    .split(' ')
    .map((word) => {
      const lower = word.toLowerCase();
      if (['of', 'and', 'in', 'the'].includes(lower)) return lower;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ')
    .replace(/^./, (c) => c.toUpperCase());
}

/**
 * Groups selected files into species folders.
 * Supports either:
 *  - A single bird folder: `Yellow Warbler/IMG_001.jpg` -> 1 group ("Yellow Warbler")
 *  - A parent folder with subfolders: `MyBirds/Cedar Waxwing/IMG_001.jpg` -> multiple groups ("Cedar Waxwing", ...)
 *  - Nested year subfolders inside a species: `MyBirds/Cedar Waxwing/2023/IMG_001.jpg` -> groups under "Cedar Waxwing"
 */
export function scanFilesIntoSpeciesGroups(
  fileList: FileList | File[],
  fallbackSpeciesName?: string
): FolderScanSummary {
  const files = Array.from(fileList);
  const pathSegments = files.map((file) => {
    const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
    return rel.split('/').filter(Boolean);
  });

  // Determine whether the user picked a single species folder or a parent folder of species subfolders.
  const secondLevelDirs = new Set<string>();
  let hasRootLevelImages = false;

  pathSegments.forEach((segs, idx) => {
    const ext = getExtension(files[idx].name);
    if (!WEB_IMAGE_EXTENSIONS.has(ext) && !RAW_EXTENSIONS.has(ext)) return;
    if (segs.length === 2) {
      hasRootLevelImages = true;
    } else if (segs.length >= 3) {
      // Check if segs[1] is just a year folder like "2023" under a single species folder
      if (!/^(19\d{2}|20[0-3]\d)$/.test(segs[1])) {
        secondLevelDirs.add(segs[1]);
      } else {
        hasRootLevelImages = true;
      }
    }
  });

  const isMultiSpeciesParent = secondLevelDirs.size > 0 && !hasRootLevelImages;

  const groupMap = new Map<string, ScannedSpeciesFolder>();
  let totalWebImages = 0;
  let totalRawSkipped = 0;
  let totalOtherSkipped = 0;

  files.forEach((file, idx) => {
    // Ignore hidden/system files like .DS_Store or Thumbs.db
    if (file.name.startsWith('.') || file.name.toLowerCase() === 'thumbs.db') {
      totalOtherSkipped++;
      return;
    }

    const segs = pathSegments[idx];
    let folderName = fallbackSpeciesName || 'Imported Bird';

    if (segs.length >= 3 && isMultiSpeciesParent) {
      folderName = segs[1];
    } else if (segs.length >= 2) {
      folderName = segs[0];
    }

    const displayName = cleanSpeciesFolderName(folderName);
    const folderKey = displayName.toLowerCase();

    const ext = getExtension(file.name);
    if (RAW_EXTENSIONS.has(ext)) {
      totalRawSkipped++;
      const existing = groupMap.get(folderKey);
      if (existing) existing.rawSkipped++;
      return;
    }

    if (!WEB_IMAGE_EXTENSIONS.has(ext)) {
      totalOtherSkipped++;
      const existing = groupMap.get(folderKey);
      if (existing) existing.otherSkipped++;
      return;
    }

    totalWebImages++;
    let group = groupMap.get(folderKey);
    if (!group) {
      group = {
        folderKey,
        displayName,
        files: [],
        rawSkipped: 0,
        otherSkipped: 0,
      };
      groupMap.set(folderKey, group);
    }
    group.files.push(file);
  });

  const groups = Array.from(groupMap.values())
    .filter((g) => g.files.length > 0)
    .sort((a, b) => a.displayName.localeCompare(b.displayName));

  return {
    groups,
    totalFiles: files.length,
    totalWebImages,
    totalRawSkipped,
    totalOtherSkipped,
  };
}

interface PhotoCandidate {
  file: File;
  year: number;
  timestampMs: number;
  dateTaken?: string;
  fingerprint: number[];
  aspectScore: number;
}

export async function extractYearAndTimestamp(file: File): Promise<{
  year: number;
  timestampMs: number;
  dateTaken?: string;
}> {
  const currentYear = new Date().getFullYear();

  try {
    const exif = await exifr.parse(file, {
      pick: ['DateTimeOriginal', 'CreateDate', 'ModifyDate'],
    });
    const rawDate: Date | undefined = exif?.DateTimeOriginal || exif?.CreateDate || exif?.ModifyDate;
    if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
      const yr = rawDate.getFullYear();
      if (yr >= 1980 && yr <= currentYear + 1) {
        return {
          year: yr,
          timestampMs: rawDate.getTime(),
          dateTaken: rawDate.toISOString().slice(0, 10),
        };
      }
    }
  } catch {
    // EXIF not present or unreadable — gracefully fall through to filename/path check
  }

  const relPath = (file as File & { webkitRelativePath?: string }).webkitRelativePath || file.name;
  const yearMatches = relPath.match(/(?:^|[^\d])(19[89]\d|20[0-3]\d)(?:[^\d]|$)/g);
  if (yearMatches && yearMatches.length > 0) {
    const extracted = Number(yearMatches[yearMatches.length - 1].replace(/\D/g, ''));
    if (extracted >= 1980 && extracted <= currentYear + 1) {
      return {
        year: extracted,
        timestampMs: file.lastModified || new Date(extracted, 5, 15).getTime(),
        dateTaken: `${extracted}`,
      };
    }
  }

  const fallbackDate = new Date(file.lastModified || Date.now());
  return {
    year: fallbackDate.getFullYear(),
    timestampMs: fallbackDate.getTime(),
    dateTaken: fallbackDate.toISOString().slice(0, 10),
  };
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

async function computeVisualFingerprint(
  file: File
): Promise<{ fingerprint: number[]; aspectScore: number }> {
  try {
    const img = await loadImageElement(file);
    const size = 12;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { fingerprint: new Array(size * size * 3).fill(0), aspectScore: 1 };

    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    const vec: number[] = [];
    for (let i = 0; i < data.length; i += 4) {
      vec.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
    }

    const ratio = img.naturalWidth / Math.max(1, img.naturalHeight);
    // Favor standard photographic orientations (4:3, 3:2, 16:9, 3:4) over extreme slivers
    const aspectScore = ratio >= 0.65 && ratio <= 2.1 ? 1.0 : 0.7;
    return { fingerprint: vec, aspectScore };
  } catch {
    return { fingerprint: [], aspectScore: 0.5 };
  }
}

function fingerprintDistance(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 1;
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum / a.length);
}

export async function compressImageFile(
  file: File,
  maxDimension = 1000,
  quality = 0.85
): Promise<string> {
  const img = await loadImageElement(file);
  const { naturalWidth: w, naturalHeight: h } = img;

  let targetW = w;
  let targetH = h;
  if (w > maxDimension || h > maxDimension) {
    if (w >= h) {
      targetW = maxDimension;
      targetH = Math.round((h * maxDimension) / w);
    } else {
      targetH = maxDimension;
      targetW = Math.round((w * maxDimension) / h);
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetW);
  canvas.height = Math.max(1, targetH);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', quality);
}

/**
 * Selects the Top N (5–10) most distinct photos across different years & poses,
 * collapsing burst duplicates, and compresses ONLY those selected photos at max 1000px JPEG 85%.
 * Also keeps up to 12 additional runner-up distinct candidates (compressed lightly) so the
 * "Swap Featured Photos" selector inside each species view works immediately.
 */
export async function curateAndCompressSpeciesPhotos(
  files: File[],
  targetCount = 8,
  defaultLocation = 'Field Sighting'
): Promise<{ photos: BirdPhoto[]; yearsSeen: number[]; totalScanned: number }> {
  const clampedTarget = Math.max(5, Math.min(10, targetCount));

  // 1. Extract years & timestamps for ALL web images in the folder
  const metaResults = await Promise.all(
    files.map(async (file) => ({
      file,
      ...(await extractYearAndTimestamp(file)),
    }))
  );

  const allYearsSet = new Set<number>();
  metaResults.forEach((m) => allYearsSet.add(m.year));
  const yearsSeen = Array.from(allYearsSet).sort((a, b) => a - b);

  // 2. Pre-collapse ultra-large folders (> 80 files) by timestamp burst clusters so fingerprinting stays snappy
  const sortedByTime = metaResults.slice().sort((a, b) => a.timestampMs - b.timestampMs);
  let pool = sortedByTime;
  if (sortedByTime.length > 80) {
    const preFiltered: typeof sortedByTime = [];
    for (const item of sortedByTime) {
      const prev = preFiltered[preFiltered.length - 1];
      if (!prev || item.year !== prev.year || Math.abs(item.timestampMs - prev.timestampMs) > 6000) {
        preFiltered.push(item);
      }
    }
    pool = preFiltered.length >= clampedTarget ? preFiltered : sortedByTime.slice(0, 80);
  }

  // 3. Compute lightweight visual fingerprints for candidate pool
  const candidates: PhotoCandidate[] = [];
  for (const item of pool) {
    const fp = await computeVisualFingerprint(item.file);
    candidates.push({
      file: item.file,
      year: item.year,
      timestampMs: item.timestampMs,
      dateTaken: item.dateTaken,
      fingerprint: fp.fingerprint,
      aspectScore: fp.aspectScore,
    });
  }

  // 4. Deduplicate near-identical burst shots (< 10 seconds apart AND perceptual distance < 0.085)
  const deduped: PhotoCandidate[] = [];
  for (const cand of candidates) {
    const isBurstDup = deduped.some(
      (kept) =>
        Math.abs(kept.timestampMs - cand.timestampMs) < 10000 &&
        fingerprintDistance(kept.fingerprint, cand.fingerprint) < 0.085
    );
    if (!isBurstDup) {
      deduped.push(cand);
    }
  }
  const workingPool = deduped.length >= clampedTarget ? deduped : candidates;

  // 5. Select Top N spread across different years AND maximizing visual pose/scene diversity
  const byYear = new Map<number, PhotoCandidate[]>();
  for (const c of workingPool) {
    const list = byYear.get(c.year) || [];
    list.push(c);
    byYear.set(c.year, list);
  }

  // Sort years descending so recent standout years lead, while still rotating across all years
  const orderedYears = Array.from(byYear.keys()).sort((a, b) => b - a);
  const selected: PhotoCandidate[] = [];
  const selectedSet = new Set<PhotoCandidate>();

  const pickBestFromList = (list: PhotoCandidate[]): PhotoCandidate | null => {
    const remaining = list.filter((c) => !selectedSet.has(c));
    if (remaining.length === 0) return null;
    if (selected.length === 0) {
      // Pick first crisp high-resolution landscape/portrait shot
      return remaining.sort((a, b) => b.file.size * b.aspectScore - a.file.size * a.aspectScore)[0];
    }

    let best: PhotoCandidate = remaining[0];
    let bestScore = -1;
    for (const cand of remaining) {
      let minDist = Infinity;
      for (const s of selected) {
        const dist = fingerprintDistance(cand.fingerprint, s.fingerprint);
        if (dist < minDist) minDist = dist;
      }
      const score = minDist * cand.aspectScore;
      if (score > bestScore) {
        bestScore = score;
        best = cand;
      }
    }
    return best;
  };

  // Round-robin across distinct years until reaching target count
  let progress = true;
  while (selected.length < clampedTarget && progress) {
    progress = false;
    for (const yr of orderedYears) {
      if (selected.length >= clampedTarget) break;
      const pick = pickBestFromList(byYear.get(yr) || []);
      if (pick) {
        selected.push(pick);
        selectedSet.add(pick);
        progress = true;
      }
    }
  }

  // Pick up to 10 extra distinct runner-up candidates for the "Swap Featured Photos" selector
  const runnerUps: PhotoCandidate[] = [];
  const maxRunnerUps = Math.min(10, workingPool.length - selected.length);
  for (let i = 0; i < maxRunnerUps; i++) {
    const pick = pickBestFromList(workingPool);
    if (!pick) break;
    runnerUps.push(pick);
    selectedSet.add(pick);
  }

  // 6. Compress ONLY the selected Top N at max 1000px JPEG 85%
  const featuredPhotos: BirdPhoto[] = [];
  for (let i = 0; i < selected.length; i++) {
    const cand = selected[i];
    const dataUrl = await compressImageFile(cand.file, 1000, 0.85);
    featuredPhotos.push({
      id: `photo-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      year: cand.year,
      dateTaken: cand.dateTaken,
      location: defaultLocation,
      plumageTag: 'Adult',
      originalFileName: cand.file.name,
      isFeatured: true,
    });
  }

  // Compress runner-up pool lightly (720px, 0.72) so user can swap featured photos anytime
  const candidatePhotos: BirdPhoto[] = [];
  for (let i = 0; i < runnerUps.length; i++) {
    const cand = runnerUps[i];
    const dataUrl = await compressImageFile(cand.file, 720, 0.72);
    candidatePhotos.push({
      id: `cand-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
      dataUrl,
      year: cand.year,
      dateTaken: cand.dateTaken,
      location: defaultLocation,
      plumageTag: 'Adult',
      originalFileName: cand.file.name,
      isFeatured: false,
    });
  }

  return {
    photos: [...featuredPhotos, ...candidatePhotos],
    yearsSeen,
    totalScanned: files.length,
  };
}

export interface GeneratedBirdGuide {
  commonName: string;
  scientificName: string;
  category: BirdCategory;
  sizeSilhouette: string;
  plumageVariations: PlumageVariations;
  callsAndSongs: CallsAndSongs;
  fieldMarks: string[];
  lookAlikes: LookAlike[];
  habitatAndFeeder: string;
  funFacts: string[];
}

export async function fetchGeneratedBirdGuide(commonName: string): Promise<GeneratedBirdGuide> {
  const res = await fetch('/api/generate-bird-guide', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ commonName }),
  });

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(payload?.error || `Failed to generate field guide (${res.status}).`);
  }

  const guide = payload.guide as GeneratedBirdGuide;
  const validCategory = BIRD_CATEGORIES.includes(guide.category)
    ? guide.category
    : 'Warblers & Songbirds';

  return {
    ...guide,
    category: validCategory,
  };
}

export function buildNewBirdSpecies(
  guide: GeneratedBirdGuide,
  photos: BirdPhoto[],
  yearsSeen: number[]
): BirdSpecies {
  const now = new Date().toISOString();
  const featured = photos.filter((p) => p.isFeatured);
  return {
    id: `bird-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    commonName: guide.commonName,
    scientificName: guide.scientificName,
    category: guide.category,
    sizeSilhouette: guide.sizeSilhouette,
    yearsSeen,
    coverPhotoId: featured[0]?.id || photos[0]?.id || '',
    photos,
    plumageVariations: guide.plumageVariations,
    callsAndSongs: guide.callsAndSongs,
    fieldMarks: guide.fieldMarks,
    lookAlikes: guide.lookAlikes,
    habitatAndFeeder: guide.habitatAndFeeder,
    funFacts: guide.funFacts,
    fieldNotes: [],
    createdAt: now,
    updatedAt: now,
    isSample: false,
  };
}
