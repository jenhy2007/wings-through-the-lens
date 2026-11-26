export const BIRD_CATEGORIES = [
  'Warblers & Songbirds',
  'Waterfowl, Herons & Shorebirds',
  'Birds of Prey & Owls',
  'Woodpeckers & Bark Foragers',
  'Backyard Finches, Cardinals & Sparrows',
  'Hummingbirds & Flycatchers',
] as const;

export type BirdCategory = (typeof BIRD_CATEGORIES)[number];

export type CategoryFilter = 'All Species' | BirdCategory;

export interface PhotoFocalCrop {
  objectPosition: string;
  scale?: number;
}

export interface BirdPhoto {
  id: string;
  dataUrl: string;
  year: number;
  dateTaken?: string;
  location: string;
  plumageTag: string;
  caption?: string;
  originalFileName?: string;
  focalCrop?: PhotoFocalCrop;
  isFeatured: boolean;
}

export interface PlumageVariations {
  adultMale: string;
  adultFemale: string;
  immature: string;
  nonBreeding: string;
}

export interface CallsAndSongs {
  mnemonic: string;
  earIdTips: string;
  customMediaUrl?: string;
  customMediaLabel?: string;
}

export interface LookAlike {
  species: string;
  howToDistinguish: string;
}

export interface FieldNote {
  id: string;
  date: string;
  location?: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
}

export interface BirdSpecies {
  id: string;
  commonName: string;
  scientificName: string;
  category: BirdCategory;
  sizeSilhouette: string;
  yearsSeen: number[];
  coverPhotoId: string;
  photos: BirdPhoto[];
  plumageVariations: PlumageVariations;
  callsAndSongs: CallsAndSongs;
  fieldMarks: string[];
  lookAlikes: LookAlike[];
  habitatAndFeeder: string;
  funFacts: string[];
  fieldNotes: FieldNote[];
  createdAt: string;
  updatedAt: string;
  isSample?: boolean;
}

export function getAllAboutBirdsSoundsUrl(commonName: string): string {
  const formatted = commonName
    .trim()
    .replace(/['’]/g, '')
    .replace(/\s+/g, '_');
  return `https://www.allaboutbirds.org/guide/${encodeURIComponent(formatted)}/sounds`;
}

export function formatYearsRange(years: number[]): string {
  const valid = Array.from(new Set(years.filter((y) => Number.isFinite(y) && y > 1900))).sort(
    (a, b) => a - b
  );
  if (valid.length === 0) return 'Year unrecorded';
  if (valid.length === 1) return `${valid[0]}`;
  return `${valid[0]}–${valid[valid.length - 1]}`;
}

export function getFeaturedPhotos(species: BirdSpecies): BirdPhoto[] {
  const featured = species.photos.filter((p) => p.isFeatured);
  return featured.length > 0 ? featured : species.photos;
}

export function getCoverPhoto(species: BirdSpecies): BirdPhoto | undefined {
  const featured = getFeaturedPhotos(species);
  return (
    featured.find((p) => p.id === species.coverPhotoId) ||
    species.photos.find((p) => p.id === species.coverPhotoId) ||
    featured[0] ||
    species.photos[0]
  );
}
