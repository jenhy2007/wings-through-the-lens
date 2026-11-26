import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Images,
  Link2,
  Maximize2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import {
  BirdPhoto,
  BirdSpecies,
  FieldNote,
  PlumageVariations,
  formatYearsRange,
  getAllAboutBirdsSoundsUrl,
  getFeaturedPhotos,
} from '../types/bird';
import { BirdImage } from './BirdImage';
import { LightboxModal } from './LightboxModal';

interface SpeciesDetailViewProps {
  species: BirdSpecies;
  onBack: () => void;
  onUpdateSpecies: (updated: BirdSpecies) => Promise<void>;
  onDeleteSpecies: (id: string) => Promise<void>;
  onOpenSwapPhotos: () => void;
  onRefreshGuide: (species: BirdSpecies) => Promise<void>;
  isRefreshingGuide: boolean;
}

const PLUMAGE_TABS: { key: keyof PlumageVariations; label: string }[] = [
  { key: 'adultMale', label: 'Adult Male' },
  { key: 'adultFemale', label: 'Adult Female' },
  { key: 'immature', label: '1st-Year / Immature' },
  { key: 'nonBreeding', label: 'Non-Breeding / Fall' },
];

function isDirectAudioUrl(url: string): boolean {
  return /\.(mp3|wav|ogg|m4a|aac)(\?.*)?$/i.test(url.trim());
}

function isSafeExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function SpeciesDetailView({
  species,
  onBack,
  onUpdateSpecies,
  onDeleteSpecies,
  onOpenSwapPhotos,
  onRefreshGuide,
  isRefreshingGuide,
}: SpeciesDetailViewProps) {
  const featuredPhotos = getFeaturedPhotos(species);
  const initialIdx = Math.max(
    0,
    featuredPhotos.findIndex((p) => p.id === species.coverPhotoId)
  );

  const [activePhotoIdx, setActivePhotoIdx] = useState(initialIdx);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activePlumage, setActivePlumage] = useState<keyof PlumageVariations>('adultMale');

  // Inline photo metadata editor state
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [photoDraft, setPhotoDraft] = useState({
    year: '',
    location: '',
    plumageTag: '',
    caption: '',
  });

  // Custom field audio/video clip URL state
  const [editingMedia, setEditingMedia] = useState(false);
  const [mediaUrlDraft, setMediaUrlDraft] = useState(species.callsAndSongs.customMediaUrl || '');
  const [mediaLabelDraft, setMediaLabelDraft] = useState(
    species.callsAndSongs.customMediaLabel || ''
  );

  // Field Notes state
  const [addingNote, setAddingNote] = useState(false);
  const [newNoteDate, setNewNoteDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [newNoteLocation, setNewNoteLocation] = useState('');
  const [newNoteText, setNewNoteText] = useState('');

  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editNoteDate, setEditNoteDate] = useState('');
  const [editNoteLocation, setEditNoteLocation] = useState('');
  const [editNoteText, setEditNoteText] = useState('');

  // Inline delete confirmation
  const [confirmDelete, setConfirmDelete] = useState(false);

  const safeIdx = featuredPhotos.length > 0 ? Math.min(activePhotoIdx, featuredPhotos.length - 1) : 0;
  const currentPhoto: BirdPhoto | undefined = featuredPhotos[safeIdx];
  const yearsLabel = formatYearsRange(species.yearsSeen);
  const allAboutBirdsUrl = getAllAboutBirdsSoundsUrl(species.commonName);

  const startEditingPhoto = (photo: BirdPhoto) => {
    setEditingPhotoId(photo.id);
    setPhotoDraft({
      year: String(photo.year),
      location: photo.location,
      plumageTag: photo.plumageTag,
      caption: photo.caption || '',
    });
  };

  const savePhotoEdit = async () => {
    if (!editingPhotoId) return;
    const parsedYear = Number(photoDraft.year) || currentPhoto?.year || new Date().getFullYear();
    const updatedPhotos = species.photos.map((p) =>
      p.id === editingPhotoId
        ? {
            ...p,
            year: parsedYear,
            location: photoDraft.location.trim() || 'Field Sighting',
            plumageTag: photoDraft.plumageTag.trim() || 'Adult',
            caption: photoDraft.caption.trim() || undefined,
          }
        : p
    );
    const mergedYears = Array.from(
      new Set([...species.yearsSeen, ...updatedPhotos.map((p) => p.year)])
    ).sort((a, b) => a - b);

    await onUpdateSpecies({
      ...species,
      photos: updatedPhotos,
      yearsSeen: mergedYears,
      updatedAt: new Date().toISOString(),
    });
    setEditingPhotoId(null);
  };

  const handleSaveCustomMedia = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = mediaUrlDraft.trim();
    if (trimmedUrl && !isSafeExternalUrl(trimmedUrl)) {
      return;
    }
    await onUpdateSpecies({
      ...species,
      callsAndSongs: {
        ...species.callsAndSongs,
        customMediaUrl: trimmedUrl || undefined,
        customMediaLabel: mediaLabelDraft.trim() || undefined,
      },
      updatedAt: new Date().toISOString(),
    });
    setEditingMedia(false);
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = newNoteText.trim();
    if (!text) return;

    const note: FieldNote = {
      id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      date: newNoteDate || new Date().toISOString().slice(0, 10),
      location: newNoteLocation.trim() || undefined,
      text,
      createdAt: new Date().toISOString(),
    };

    await onUpdateSpecies({
      ...species,
      fieldNotes: [note, ...species.fieldNotes],
      updatedAt: new Date().toISOString(),
    });
    setNewNoteText('');
    setNewNoteLocation('');
    setAddingNote(false);
  };

  const startEditNote = (note: FieldNote) => {
    setEditingNoteId(note.id);
    setEditNoteDate(note.date);
    setEditNoteLocation(note.location || '');
    setEditNoteText(note.text);
  };

  const handleSaveEditNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNoteId || !editNoteText.trim()) return;
    const updatedNotes = species.fieldNotes.map((n) =>
      n.id === editingNoteId
        ? {
            ...n,
            date: editNoteDate || n.date,
            location: editNoteLocation.trim() || undefined,
            text: editNoteText.trim(),
            updatedAt: new Date().toISOString(),
          }
        : n
    );
    await onUpdateSpecies({
      ...species,
      fieldNotes: updatedNotes,
      updatedAt: new Date().toISOString(),
    });
    setEditingNoteId(null);
  };

  const handleDeleteNote = async (noteId: string) => {
    const updatedNotes = species.fieldNotes.filter((n) => n.id !== noteId);
    await onUpdateSpecies({
      ...species,
      fieldNotes: updatedNotes,
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="pb-16">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#46544E] hover:text-[#142D22] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.8} />
          <span>Back to All Species</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenSwapPhotos}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#DED7C8] hover:border-[#B8AF9B] text-xs sm:text-sm font-medium text-[#1C2420] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Images className="w-4 h-4 text-[#1E3F31]" strokeWidth={1.8} />
            <span>Swap Featured Photos</span>
          </button>

          <button
            type="button"
            onClick={() => onRefreshGuide(species)}
            disabled={isRefreshingGuide}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#DED7C8] hover:border-[#B8AF9B] text-xs sm:text-sm font-medium text-[#1C2420] transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#1E3F31] ${isRefreshingGuide ? 'animate-spin' : ''}`}
              strokeWidth={1.8}
            />
            <span>{isRefreshingGuide ? 'Updating Guide…' : 'Refresh AI Guide'}</span>
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-[#6B7872] hover:text-[#991B1B] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.8} />
              <span className="hidden sm:inline">Delete</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
              <span>Delete species?</span>
              <button
                type="button"
                onClick={() => onDeleteSpecies(species.id)}
                className="px-2 py-0.5 rounded bg-[#991B1B] text-white hover:bg-[#7F1D1D] cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-1.5 py-0.5 text-[#7F1D1D] hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Identity Header */}
      <header className="mb-8 pb-7 border-b border-[#E5DFD3]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#55625C] mb-2.5">
          <span className="font-medium text-[#1E3F31]">{species.category}</span>
          <span className="text-[#C2B9A7]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono tabular-nums">{yearsLabel}</span>
          <span className="text-[#C2B9A7]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono tabular-nums">
            {featuredPhotos.length} featured {featuredPhotos.length === 1 ? 'photo' : 'photos'}
          </span>
        </div>

        <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#142D22] leading-[1.1]">
          {species.commonName}
        </h1>
        <p className="font-serif italic text-lg sm:text-xl text-[#5A6761] mt-1.5">
          {species.scientificName}
        </p>
        <p className="mt-4 text-sm sm:text-base text-[#3D4B44] max-w-3xl leading-relaxed">
          {species.sizeSilhouette}
        </p>
      </header>

      {/* John's Photo Gallery (5–10 Photos) */}
      <section aria-label="John Mok Photography Gallery" className="mb-12">
        <div className="bg-white border border-[#E5DFD3] rounded-2xl p-3 sm:p-4">
          {/* Main Gallery Stage */}
          <div className="relative aspect-[16/10] sm:aspect-[16/9] max-h-[620px] w-full rounded-xl overflow-hidden bg-[#141916] group">
            {currentPhoto ? (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-white"
                aria-label="Open full-screen lightbox"
              >
                <BirdImage
                  src={currentPhoto.dataUrl}
                  alt={`${species.commonName} — ${currentPhoto.plumageTag}`}
                  focalCrop={currentPhoto.focalCrop}
                  loading="eager"
                  className="w-full h-full"
                />
              </button>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/60 text-sm">
                No featured photos selected yet.
              </div>
            )}

            {featuredPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActivePhotoIdx((safeIdx - 1 + featuredPhotos.length) % featuredPhotos.length)
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIdx((safeIdx + 1) % featuredPhotos.length)}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            {currentPhoto && (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black/55 hover:bg-black/80 text-white text-xs font-medium backdrop-blur-sm transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Lightbox</span>
              </button>
            )}
          </div>

          {/* Caption & Metadata Bar */}
          {currentPhoto && (
            <div className="pt-3.5 pb-1 px-1">
              {editingPhotoId === currentPhoto.id ? (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 p-3 rounded-xl bg-[#FBF9F5] border border-[#E5DFD3]">
                  <input
                    type="number"
                    value={photoDraft.year}
                    onChange={(e) => setPhotoDraft((d) => ({ ...d, year: e.target.value }))}
                    placeholder="Year"
                    aria-label="Photo year"
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-sm font-mono"
                  />
                  <input
                    type="text"
                    value={photoDraft.location}
                    onChange={(e) => setPhotoDraft((d) => ({ ...d, location: e.target.value }))}
                    placeholder="Location (e.g., Magee Marsh, OH)"
                    aria-label="Photo location"
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-sm"
                  />
                  <input
                    type="text"
                    value={photoDraft.plumageTag}
                    onChange={(e) => setPhotoDraft((d) => ({ ...d, plumageTag: e.target.value }))}
                    placeholder="Plumage tag (e.g., Adult Male)"
                    aria-label="Photo plumage tag"
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-sm"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={savePhotoEdit}
                      className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E3F31] text-white text-xs font-medium hover:bg-[#142D22] cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPhotoId(null)}
                      className="px-2.5 py-1.5 rounded-lg border border-[#DED7C8] text-xs text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <input
                    type="text"
                    value={photoDraft.caption}
                    onChange={(e) => setPhotoDraft((d) => ({ ...d, caption: e.target.value }))}
                    placeholder="Optional caption"
                    aria-label="Photo caption"
                    className="sm:col-span-4 px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-sm"
                  />
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[#425049]">
                    <span className="font-mono font-medium text-[#142D22] tabular-nums">
                      {currentPhoto.year}
                    </span>
                    <span className="text-[#C2B9A7]" aria-hidden="true">
                      ·
                    </span>
                    <span>{currentPhoto.location}</span>
                    <span className="text-[#C2B9A7]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#1E3F31] font-medium">{currentPhoto.plumageTag}</span>
                    {currentPhoto.caption && (
                      <>
                        <span className="text-[#C2B9A7] hidden md:inline" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#616E68] hidden md:inline">
                          {currentPhoto.caption}
                        </span>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => startEditingPhoto(currentPhoto)}
                      className="inline-flex items-center gap-1 text-xs text-[#6B7872] hover:text-[#142D22] ml-1 cursor-pointer"
                      title="Edit year, location, or plumage tag"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit caption</span>
                    </button>
                  </div>

                  <p className="text-xs text-[#616E68] shrink-0">
                    Photo © John Mok
                    <span className="mx-2 text-[#C2B9A7]" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      {safeIdx + 1} / {featuredPhotos.length}
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Clickable Thumbnail Strip */}
          {featuredPhotos.length > 1 && (
            <div className="mt-3 pt-3 border-t border-[#EFEAE0] flex items-center gap-2.5 overflow-x-auto scrollbar-subtle pb-1">
              {featuredPhotos.map((photo, idx) => {
                const isActive = idx === safeIdx;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    className={`relative w-24 sm:w-28 aspect-[4/3] rounded-lg overflow-hidden shrink-0 transition-all cursor-pointer ${
                      isActive
                        ? 'ring-2 ring-[#1E3F31] ring-offset-2 ring-offset-white opacity-100'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View photo ${idx + 1}: ${photo.plumageTag} (${photo.year})`}
                  >
                    <BirdImage
                      src={photo.dataUrl}
                      alt={photo.plumageTag}
                      focalCrop={photo.focalCrop}
                      className="w-full h-full"
                    />
                    <span className="absolute bottom-1 right-1.5 font-mono text-[10px] text-white/95 bg-black/55 px-1.5 py-0.5 rounded tabular-nums">
                      {photo.year}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Main Editorial Field-Guide Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        {/* Left Column: Visual Identification & Plumage */}
        <div className="lg:col-span-7 space-y-10">
          {/* Plumage Variations ("Family Looks Like") */}
          <section aria-labelledby="plumage-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2
                id="plumage-heading"
                className="font-serif text-2xl font-medium text-[#142D22]"
              >
                Plumage Variations
              </h2>
              <span className="text-xs text-[#616E68]">Family Looks Like</span>
            </div>

            <div
              role="tablist"
              aria-label="Plumage stages"
              className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F3EFE7] rounded-xl mb-4"
            >
              {PLUMAGE_TABS.map((tab) => {
                const active = activePlumage === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActivePlumage(tab.key)}
                    className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#142D22] shadow-xs'
                        : 'text-[#55625C] hover:text-[#1C2420]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              className="bg-white border border-[#E5DFD3] rounded-2xl p-6 text-[15px] leading-relaxed text-[#2C3832]"
            >
              {species.plumageVariations?.[activePlumage] ||
                'No plumage notes recorded for this stage yet.'}
            </div>
          </section>

          {/* Field Marks */}
          <section aria-labelledby="field-marks-heading">
            <h2
              id="field-marks-heading"
              className="font-serif text-2xl font-medium text-[#142D22] mb-4"
            >
              Key Field Marks
            </h2>
            <div className="bg-white border border-[#E5DFD3] rounded-2xl p-6">
              <ul className="space-y-3.5">
                {species.fieldMarks.map((mark, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3.5 text-[15px] leading-relaxed text-[#2C3832]"
                  >
                    <span className="font-mono text-xs text-[#1E3F31] mt-1 shrink-0 tabular-nums">
                      0{idx + 1}.
                    </span>
                    <span>{mark}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Don't Confuse With (Look-Alikes) */}
          <section aria-labelledby="lookalikes-heading">
            <h2
              id="lookalikes-heading"
              className="font-serif text-2xl font-medium text-[#142D22] mb-4"
            >
              Don’t Confuse With
            </h2>
            <div className="bg-white border border-[#E5DFD3] rounded-2xl divide-y divide-[#EFEAE0]">
              {species.lookAlikes.map((la, idx) => (
                <div key={idx} className="p-5 sm:p-6">
                  <h3 className="font-serif text-lg font-medium text-[#142D22] mb-1">
                    {la.species}
                  </h3>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-[#46544E]">
                    {la.howToDistinguish}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Fun Facts */}
          <section aria-labelledby="fun-facts-heading">
            <h2
              id="fun-facts-heading"
              className="font-serif text-2xl font-medium text-[#142D22] mb-4"
            >
              Field Lore &amp; Fun Facts
            </h2>
            <div className="bg-white border border-[#E5DFD3] rounded-2xl p-6 space-y-4">
              {species.funFacts.map((fact, idx) => (
                <p
                  key={idx}
                  className="text-[15px] leading-relaxed text-[#2C3832] pb-4 last:pb-0 border-b last:border-b-0 border-[#F0ECE3]"
                >
                  {fact}
                </p>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Calls & Songs, Habitat, and Jen's Field Notes */}
        <div className="lg:col-span-5 space-y-10">
          {/* Calls & Songs (Birding by Ear) */}
          <section aria-labelledby="calls-heading">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <h2 id="calls-heading" className="font-serif text-2xl font-medium text-[#142D22]">
                Calls &amp; Songs
              </h2>
              <span className="text-xs text-[#616E68]">Birding by Ear</span>
            </div>

            <div className="bg-white border border-[#E5DFD3] rounded-2xl p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#616E68] mb-1.5">Phonetic Mnemonic</p>
                <p className="font-serif text-xl text-[#142D22] leading-snug">
                  {species.callsAndSongs.mnemonic}
                </p>
              </div>

              <div className="pt-4 border-t border-[#F0ECE3]">
                <p className="text-xs font-medium text-[#616E68] mb-1.5">Ear-ID Tips</p>
                <p className="text-sm sm:text-[15px] leading-relaxed text-[#3D4B44]">
                  {species.callsAndSongs.earIdTips}
                </p>
              </div>

              <div className="pt-2">
                <a
                  href={allAboutBirdsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-sm font-medium transition-colors"
                >
                  <Volume2 className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                  <span>Listen on Cornell All About Birds</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80 shrink-0" />
                </a>
              </div>

              {/* Optional Personal Field Audio/Video Clip */}
              <div className="pt-4 border-t border-[#F0ECE3]">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-[#55625C]">
                    Personal Field Audio / Video Clip
                  </span>
                  {!editingMedia && (
                    <button
                      type="button"
                      onClick={() => {
                        setMediaUrlDraft(species.callsAndSongs.customMediaUrl || '');
                        setMediaLabelDraft(species.callsAndSongs.customMediaLabel || '');
                        setEditingMedia(true);
                      }}
                      className="text-xs font-medium text-[#1E3F31] hover:underline cursor-pointer"
                    >
                      {species.callsAndSongs.customMediaUrl ? 'Edit link' : '+ Add clip link'}
                    </button>
                  )}
                </div>

                {editingMedia ? (
                  <form onSubmit={handleSaveCustomMedia} className="space-y-2.5">
                    <input
                      type="url"
                      value={mediaUrlDraft}
                      onChange={(e) => setMediaUrlDraft(e.target.value)}
                      placeholder="https://... (audio file, YouTube, or Merlin link)"
                      className="w-full px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#DED7C8] text-sm focus:outline-none focus:border-[#1E3F31]"
                    />
                    <input
                      type="text"
                      value={mediaLabelDraft}
                      onChange={(e) => setMediaLabelDraft(e.target.value)}
                      placeholder="Optional label (e.g., Dawn chorus recording, May 2026)"
                      className="w-full px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#DED7C8] text-sm focus:outline-none focus:border-[#1E3F31]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-[#1E3F31] text-white text-xs font-medium hover:bg-[#142D22] cursor-pointer"
                      >
                        Save Clip Link
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMedia(false)}
                        className="px-3 py-1.5 rounded-lg text-xs text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : species.callsAndSongs.customMediaUrl ? (
                  <div className="space-y-2">
                    <a
                      href={species.callsAndSongs.customMediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium text-[#1E3F31] hover:underline break-all"
                    >
                      <Link2 className="w-4 h-4 shrink-0" />
                      <span>
                        {species.callsAndSongs.customMediaLabel ||
                          species.callsAndSongs.customMediaUrl}
                      </span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                    {isDirectAudioUrl(species.callsAndSongs.customMediaUrl) && (
                      <audio
                        controls
                        src={species.callsAndSongs.customMediaUrl}
                        className="w-full h-9 mt-2"
                      />
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-[#78847E]">
                    Attach a link to your own field recording or video clip for quick playback.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Habitat & Feeder Preferences */}
          <section aria-labelledby="habitat-heading">
            <h2 id="habitat-heading" className="font-serif text-2xl font-medium text-[#142D22] mb-4">
              Habitat &amp; Feeders
            </h2>
            <div className="bg-white border border-[#E5DFD3] rounded-2xl p-6 text-sm sm:text-[15px] leading-relaxed text-[#3D4B44]">
              {species.habitatAndFeeder}
            </div>
          </section>

          {/* My Field Notes (by Jen) */}
          <section aria-labelledby="notes-heading">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 id="notes-heading" className="font-serif text-2xl font-medium text-[#142D22]">
                  My Field Notes
                </h2>
                <p className="text-xs text-[#616E68] mt-0.5">Personal sighting memories by Jen</p>
              </div>
              {!addingNote && (
                <button
                  type="button"
                  onClick={() => setAddingNote(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F3EFE7] hover:bg-[#E7E0D3] text-xs sm:text-sm font-medium text-[#142D22] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-[#1E3F31]" strokeWidth={1.8} />
                  <span>Add Note</span>
                </button>
              )}
            </div>

            <div className="bg-white border border-[#E5DFD3] rounded-2xl p-6 space-y-5">
              {addingNote && (
                <form
                  onSubmit={handleAddNote}
                  className="p-4 rounded-xl bg-[#FBF9F5] border border-[#E5DFD3] space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs text-[#55625C] mb-1">Sighting Date</label>
                      <input
                        type="date"
                        value={newNoteDate}
                        onChange={(e) => setNewNoteDate(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-sm font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#55625C] mb-1">Location (optional)</label>
                      <input
                        type="text"
                        value={newNoteLocation}
                        onChange={(e) => setNewNoteLocation(e.target.value)}
                        placeholder="e.g., Magee Marsh, OH"
                        className="w-full px-3 py-1.5 rounded-lg bg-white border border-[#DED7C8] text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#55625C] mb-1">Field Observation</label>
                    <textarea
                      rows={3}
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      placeholder="Write down weather, behavior, song heard, or story behind John's shot…"
                      required
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#DED7C8] text-sm leading-relaxed focus:outline-none focus:border-[#1E3F31]"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-xs sm:text-sm font-medium cursor-pointer"
                    >
                      Save Field Note
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingNote(false)}
                      className="px-3.5 py-2 rounded-lg text-xs sm:text-sm text-[#55625C] hover:bg-[#EFEAE0] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              {species.fieldNotes.length === 0 ? (
                <p className="text-sm text-[#6B7872] py-2">
                  No field observations saved for {species.commonName} yet. Add your first sighting
                  memory above.
                </p>
              ) : (
                <div className="divide-y divide-[#EFEAE0]">
                  {species.fieldNotes.map((note) => (
                    <article key={note.id} className="py-4 first:pt-0 last:pb-0">
                      {editingNoteId === note.id ? (
                        <form onSubmit={handleSaveEditNote} className="space-y-2.5">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="date"
                              value={editNoteDate}
                              onChange={(e) => setEditNoteDate(e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#FBF9F5] border border-[#DED7C8] text-xs font-mono"
                            />
                            <input
                              type="text"
                              value={editNoteLocation}
                              onChange={(e) => setEditNoteLocation(e.target.value)}
                              placeholder="Location"
                              className="px-2.5 py-1.5 rounded-lg bg-[#FBF9F5] border border-[#DED7C8] text-xs"
                            />
                          </div>
                          <textarea
                            rows={3}
                            value={editNoteText}
                            onChange={(e) => setEditNoteText(e.target.value)}
                            required
                            className="w-full px-3 py-2 rounded-lg bg-[#FBF9F5] border border-[#DED7C8] text-sm"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="submit"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E3F31] text-white text-xs font-medium cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" /> Update
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingNoteId(null)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> Cancel
                            </button>
                          </div>
                        </form>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#616E68]">
                              <time className="font-mono tabular-nums text-[#142D22] font-medium">
                                {note.date}
                              </time>
                              {note.location && (
                                <>
                                  <span className="text-[#C2B9A7]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>{note.location}</span>
                                </>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => startEditNote(note)}
                                aria-label="Edit field note"
                                className="p-1 text-[#78847E] hover:text-[#142D22] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteNote(note.id)}
                                aria-label="Delete field note"
                                className="p-1 text-[#78847E] hover:text-[#991B1B] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm sm:text-[15px] leading-relaxed text-[#2C3832] whitespace-pre-line">
                            {note.text}
                          </p>
                        </>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Full-Screen Lightbox */}
      {lightboxOpen && featuredPhotos.length > 0 && (
        <LightboxModal
          speciesName={species.commonName}
          scientificName={species.scientificName}
          photos={featuredPhotos}
          currentIndex={safeIdx}
          onClose={() => setLightboxOpen(false)}
          onNavigate={(idx) => setActivePhotoIdx(idx)}
        />
      )}
    </div>
  );
}
