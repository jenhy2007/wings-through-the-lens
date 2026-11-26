import { ArrowRight, Shuffle } from 'lucide-react';
import { BirdSpecies, formatYearsRange, getCoverPhoto, getFeaturedPhotos } from '../types/bird';
import { BirdImage } from './BirdImage';

interface HeroSpotlightProps {
  species: BirdSpecies;
  totalSpeciesCount: number;
  totalPhotosCount: number;
  onOpenSpecies: (species: BirdSpecies) => void;
  onSurpriseMe: () => void;
}

export function HeroSpotlight({
  species,
  totalSpeciesCount,
  totalPhotosCount,
  onOpenSpecies,
  onSurpriseMe,
}: HeroSpotlightProps) {
  const cover = getCoverPhoto(species);
  const featuredCount = getFeaturedPhotos(species).length;
  const yearsLabel = formatYearsRange(species.yearsSeen);

  return (
    <section aria-label="Featured Bird Spotlight" className="mb-12">
      {/* Subtle editorial monograph attribution strip */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
        <p className="text-xs sm:text-sm text-[#55625C]">
          Wildlife Photography by <span className="text-[#1C2420] font-medium">John Mok</span>
          <span className="mx-2 text-[#C2B9A7]" aria-hidden="true">
            ·
          </span>
          Field Notes &amp; Guide by <span className="text-[#1C2420] font-medium">Jen</span>
        </p>
        <p className="font-mono text-xs text-[#66736D] tabular-nums">
          {totalSpeciesCount} {totalSpeciesCount === 1 ? 'species' : 'species'}
          <span className="mx-2 text-[#C2B9A7]" aria-hidden="true">
            ·
          </span>
          {totalPhotosCount} curated {totalPhotosCount === 1 ? 'photograph' : 'photographs'}
        </p>
      </div>

      {/* Wide-format Hero Spotlight Card (2-column stretched split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-white border border-[#E5DFD3] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(20,45,34,0.04)]">
        {/* Dominant Wildlife Photograph */}
        <button
          type="button"
          onClick={() => onOpenSpecies(species)}
          className="lg:col-span-7 relative group text-left min-h-[280px] sm:min-h-[380px] lg:min-h-[450px] overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#1E3F31]"
        >
          <BirdImage
            src={cover?.dataUrl}
            alt={`${species.commonName} photographed by John Mok`}
            focalCrop={cover?.focalCrop}
            loading="eager"
            className="w-full h-full lg:absolute lg:inset-0"
            imgClassName="group-hover:scale-[1.025]"
          />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent pointer-events-none" />
          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white/95 pointer-events-none">
            <span className="text-xs sm:text-sm font-medium tracking-wide drop-shadow-sm">
              {cover?.location || 'Field Photograph'}
              {cover?.year ? ` · ${cover.year}` : ''}
            </span>
            <span className="text-xs text-white/80 shrink-0">Photography by John Mok</span>
          </div>
        </button>

        {/* Editorial Field-Guide Card */}
        <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div>
            <div className="text-xs font-medium text-[#1E3F31] mb-3">
              <span>Spotlight</span>
              <span className="mx-2 text-[#C2B9A7]" aria-hidden="true">
                ·
              </span>
              <span className="text-[#55625C]">{species.category}</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.1] font-medium tracking-tight text-[#142D22]">
              {species.commonName}
            </h1>

            <p className="font-serif italic text-lg text-[#5A6761] mt-1.5">
              {species.scientificName}
            </p>

            <p className="text-sm sm:text-[15px] leading-relaxed text-[#425049] mt-5">
              {species.sizeSilhouette}
            </p>

            {cover?.caption && (
              <p className="text-sm text-[#5A6761] mt-4 pt-4 border-t border-[#EFEAE0] leading-relaxed">
                “{cover.caption}”
              </p>
            )}
          </div>

          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-[#5A6761] tabular-nums">
              <span>{yearsLabel}</span>
              <span className="text-[#C2B9A7]" aria-hidden="true">
                ·
              </span>
              <span>
                {featuredCount} {featuredCount === 1 ? 'photo' : 'photos'}
              </span>
              {cover?.location && (
                <>
                  <span className="text-[#C2B9A7]" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-sans">{cover.location}</span>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onOpenSpecies(species)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1E3F31] hover:bg-[#142D22] text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3F31]"
              >
                <span>Open Species Guide</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.8} />
              </button>

              <button
                type="button"
                onClick={onSurpriseMe}
                disabled={totalSpeciesCount <= 1}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#F3EFE7] hover:bg-[#E7E0D3] text-[#1C2420] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <Shuffle className="w-4 h-4 text-[#1E3F31]" strokeWidth={1.8} />
                <span>Surprise Me</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
