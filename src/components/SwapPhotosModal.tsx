import { useRef, useState } from 'react';
import { Check, FolderPlus, Loader2, Star, Trash2, X } from 'lucide-react';
import { BirdPhoto, BirdSpecies } from '../types/bird';
import {
  compressImageFile,
  extractYearAndTimestamp,
} from '../lib/folderScanner';
import { BirdImage } from './BirdImage';

interface SwapPhotosModalProps {
  species: BirdSpecies;
  onClose: () => void;
  onSave: (updated: BirdSpecies) => Promise<void>;
}

const VALID_WEB_RE = /\.(jpe?g|png|webp)$/i;

export function SwapPhotosModal({ species, onClose, onSave }: SwapPhotosModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<BirdPhoto[]>(() => species.photos.map((p) => ({ ...p })));
  const [coverId, setCoverId] = useState<string>(species.coverPhotoId);
  const [isAdding, setIsAdding] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const featuredCount = photos.filter((p) => p.isFeatured).length;

  const toggleFeatured = (photoId: string) => {
    setStatusMessage(null);
    setPhotos((prev) => {
      const target = prev.find((p) => p.id === photoId);
      if (!target) return prev;
      const currentFeatured = prev.filter((p) => p.isFeatured).length;

      if (!target.isFeatured && currentFeatured >= 10) {
        setStatusMessage('You can feature up to 10 photos per species. Uncheck one first to swap.');
        return prev;
      }
      if (target.isFeatured && currentFeatured <= 1) {
        setStatusMessage('Keep at least 1 featured photo for this species.');
        return prev;
      }

      const next = prev.map((p) =>
        p.id === photoId ? { ...p, isFeatured: !p.isFeatured } : p
      );

      // If we unfeatured the current cover photo, move cover to the first remaining featured photo
      if (target.isFeatured && coverId === photoId) {
        const firstRemaining = next.find((p) => p.isFeatured);
        if (firstRemaining) setCoverId(firstRemaining.id);
      }

      return next;
    });
  };

  const handleSetCover = (photoId: string) => {
    setCoverId(photoId);
    setPhotos((prev) =>
      prev.map((p) => (p.id === photoId ? { ...p, isFeatured: true } : p))
    );
  };

  const handleRemovePhoto = (photoId: string) => {
    if (photos.length <= 1) return;
    const next = photos.filter((p) => p.id !== photoId);
    if (!next.some((p) => p.isFeatured) && next[0]) {
      next[0].isFeatured = true;
    }
    if (coverId === photoId) {
      const firstFeat = next.find((p) => p.isFeatured) || next[0];
      if (firstFeat) setCoverId(firstFeat.id);
    }
    setPhotos(next);
  };

  const handleAddMoreFromDisk = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setIsAdding(true);
    setStatusMessage(null);

    try {
      const webFiles = Array.from(fileList).filter((f) => VALID_WEB_RE.test(f.name));
      const skippedCount = fileList.length - webFiles.length;

      if (webFiles.length === 0) {
        setStatusMessage('No web images (.jpg, .jpeg, .png, .webp) found in selection.');
        setIsAdding(false);
        return;
      }

      // Limit single batch add to 16 photos so UI stays snappy
      const batch = webFiles.slice(0, 16);
      const newPhotos: BirdPhoto[] = [];
      let currentFeat = photos.filter((p) => p.isFeatured).length;

      for (let i = 0; i < batch.length; i++) {
        const file = batch[i];
        const meta = await extractYearAndTimestamp(file);
        const dataUrl = await compressImageFile(file, 1000, 0.85);
        const shouldFeature = currentFeat < 10;
        if (shouldFeature) currentFeat++;

        newPhotos.push({
          id: `added-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
          dataUrl,
          year: meta.year,
          dateTaken: meta.dateTaken,
          location: 'Field Sighting',
          plumageTag: 'Adult',
          originalFileName: file.name,
          isFeatured: shouldFeature,
        });
      }

      setPhotos((prev) => [...newPhotos, ...prev]);
      setStatusMessage(
        `Added ${newPhotos.length} compressed ${newPhotos.length === 1 ? 'photo' : 'photos'}${
          skippedCount > 0 ? ` (${skippedCount} RAW/other files skipped)` : ''
        }.`
      );
    } catch {
      setStatusMessage('Could not read one or more selected images.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    const yearsSet = new Set<number>(species.yearsSeen);
    photos.forEach((p) => {
      if (p.year > 1900) yearsSet.add(p.year);
    });
    const featured = photos.filter((p) => p.isFeatured);
    const resolvedCover = featured.some((p) => p.id === coverId)
      ? coverId
      : featured[0]?.id || photos[0]?.id || '';

    await onSave({
      ...species,
      photos,
      coverPhotoId: resolvedCover,
      yearsSeen: Array.from(yearsSet).sort((a, b) => a - b),
      updatedAt: new Date().toISOString(),
    });
    setIsSaving(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="swap-photos-title"
      className="fixed inset-0 z-50 bg-[#0F1713]/65 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#FBF9F5] border border-[#DED7C8] rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden shadow-xl">
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 id="swap-photos-title" className="font-serif text-xl sm:text-2xl text-[#142D22]">
              Swap Featured Photos — {species.commonName}
            </h2>
            <p className="text-xs sm:text-sm text-[#55625C] mt-0.5">
              Choose up to 10 featured photos for the gallery and pick your Cover Photo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo curator"
            className="p-2 rounded-lg text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="px-6 py-3.5 bg-[#F3EFE7] border-b border-[#E5DFD3] flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs text-[#142D22] tabular-nums">
            {featuredCount} of 10 featured selected
            <span className="mx-2 text-[#B8AF9B]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#55625C]">{photos.length} total in pool</span>
          </div>

          <div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAdding}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white border border-[#DED7C8] hover:border-[#1E3F31] text-xs sm:text-sm font-medium text-[#1C2420] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isAdding ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#1E3F31]" />
              ) : (
                <FolderPlus className="w-4 h-4 text-[#1E3F31]" />
              )}
              <span>{isAdding ? 'Compressing…' : 'Add Photos from Disk'}</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={(e) => {
                handleAddMoreFromDisk(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
          </div>
        </div>

        {/* Grid */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {statusMessage && (
            <p className="text-xs sm:text-sm text-[#1E3F31] bg-[#EBF1EE] border border-[#CFE0D7] rounded-xl px-4 py-2.5">
              {statusMessage}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {photos.map((photo) => {
              const isCover = photo.id === coverId;
              return (
                <div
                  key={photo.id}
                  className={`bg-white rounded-xl overflow-hidden border transition-all ${
                    photo.isFeatured
                      ? 'border-[#1E3F31] shadow-xs'
                      : 'border-[#E5DFD3] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="relative aspect-[4/3]">
                    <BirdImage
                      src={photo.dataUrl}
                      alt={photo.plumageTag}
                      focalCrop={photo.focalCrop}
                      className="w-full h-full"
                    />
                    <button
                      type="button"
                      onClick={() => toggleFeatured(photo.id)}
                      className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium backdrop-blur-xs cursor-pointer ${
                        photo.isFeatured
                          ? 'bg-[#1E3F31] text-white'
                          : 'bg-black/55 text-white/90 hover:bg-black/75'
                      }`}
                    >
                      {photo.isFeatured && <Check className="w-3.5 h-3.5" />}
                      <span>{photo.isFeatured ? 'Featured' : 'Select'}</span>
                    </button>

                    {photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(photo.id)}
                        aria-label="Remove photo"
                        className="absolute top-2.5 right-2.5 w-7 h-7 rounded-md bg-black/55 hover:bg-[#991B1B] text-white flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="p-3 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-[#1C2420] truncate">{photo.plumageTag}</p>
                      <p className="font-mono text-[#616E68] truncate tabular-nums">
                        {photo.year} · {photo.location}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSetCover(photo.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium shrink-0 cursor-pointer ${
                        isCover
                          ? 'bg-[#F3EFE7] text-[#142D22]'
                          : 'text-[#6B7872] hover:text-[#142D22] hover:bg-[#F3EFE7]'
                      }`}
                      title="Set as Cover Photo"
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${isCover ? 'fill-[#1E3F31] text-[#1E3F31]' : ''}`}
                      />
                      <span>{isCover ? 'Cover' : 'Set cover'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-white border-t border-[#E5DFD3] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-[#55625C] hover:bg-[#F3EFE7] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveChanges}
            disabled={isSaving}
            className="px-5 py-2 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-sm font-medium cursor-pointer disabled:opacity-50"
          >
            {isSaving ? 'Saving…' : 'Save Gallery Selection'}
          </button>
        </div>
      </div>
    </div>
  );
}
