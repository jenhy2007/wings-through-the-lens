import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { BirdPhoto } from '../types/bird';

interface LightboxModalProps {
  speciesName: string;
  scientificName: string;
  photos: BirdPhoto[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export function LightboxModal({
  speciesName,
  scientificName,
  photos,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxModalProps) {
  const total = photos.length;
  const safeIdx = ((currentIndex % total) + total) % total;
  const photo = photos[safeIdx];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate((safeIdx - 1 + total) % total);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate((safeIdx + 1) % total);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [safeIdx, total, onClose, onNavigate]);

  if (!photo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${speciesName} full-screen photo gallery`}
      className="fixed inset-0 z-50 bg-[#0B0F0D]/96 text-[#F5F2EB] flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 py-4 border-b border-white/10">
        <div className="min-w-0">
          <p className="font-serif text-base sm:text-lg text-white truncate">
            {speciesName}{' '}
            <span className="italic text-white/60 text-sm sm:text-base ml-1.5">
              {scientificName}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <span className="font-mono text-xs sm:text-sm text-white/70 tabular-nums">
            {safeIdx + 1} / {total}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="relative flex-1 min-h-0 flex items-center justify-center px-4 sm:px-16 py-6">
        {total > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((safeIdx - 1 + total) % total)}
            aria-label="Previous photograph"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-black/50 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div className="max-w-full max-h-full flex items-center justify-center overflow-hidden rounded-lg">
          <img
            src={photo.dataUrl}
            alt={`${speciesName} — ${photo.plumageTag}`}
            referrerPolicy="no-referrer"
            className="max-w-full max-h-[74vh] w-auto h-auto object-contain select-none"
          />
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={() => onNavigate((safeIdx + 1) % total)}
            aria-label="Next photograph"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-black/50 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Footer Metadata & Credit Bar */}
      <div className="px-5 sm:px-8 py-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-white/85">
          <span className="font-mono tabular-nums text-white">{photo.year}</span>
          {photo.location && (
            <>
              <span className="text-white/35" aria-hidden="true">
                ·
              </span>
              <span>{photo.location}</span>
            </>
          )}
          {photo.plumageTag && (
            <>
              <span className="text-white/35" aria-hidden="true">
                ·
              </span>
              <span className="text-white/75">{photo.plumageTag}</span>
            </>
          )}
          {photo.caption && (
            <>
              <span className="text-white/35 hidden md:inline" aria-hidden="true">
                ·
              </span>
              <span className="text-white/65 hidden md:inline">{photo.caption}</span>
            </>
          )}
        </div>

        <p className="text-white/75 font-medium tracking-wide shrink-0">Photo © John Mok</p>
      </div>
    </div>
  );
}
