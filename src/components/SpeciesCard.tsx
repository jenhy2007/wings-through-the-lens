import { BirdSpecies, formatYearsRange, getCoverPhoto, getFeaturedPhotos } from '../types/bird';
import { BirdImage } from './BirdImage';

interface SpeciesCardProps {
  species: BirdSpecies;
  onSelect: (species: BirdSpecies) => void;
  showCategory?: boolean;
}

export function SpeciesCard({ species, onSelect, showCategory = false }: SpeciesCardProps) {
  const cover = getCoverPhoto(species);
  const featuredCount = getFeaturedPhotos(species).length;
  const yearsLabel = formatYearsRange(species.yearsSeen);

  return (
    <article className="group bg-white border border-[#E5DFD3] hover:border-[#C7BFA9] rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5">
      <button
        type="button"
        onClick={() => onSelect(species)}
        className="w-full text-left block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3F31]"
      >
        <div className="p-2.5 pb-0">
          <div className="aspect-[4/3] rounded-xl overflow-hidden">
            <BirdImage
              src={cover?.dataUrl}
              alt={`${species.commonName} (${species.scientificName})`}
              focalCrop={cover?.focalCrop}
              className="w-full h-full"
              imgClassName="group-hover:scale-[1.03]"
            />
          </div>
        </div>

        <div className="px-4 pt-4 pb-5">
          {showCategory && (
            <p className="text-xs text-[#55625C] mb-1 truncate">{species.category}</p>
          )}

          <h3 className="font-serif text-[1.2rem] leading-snug font-medium text-[#142D22] group-hover:text-[#1E3F31] transition-colors">
            {species.commonName}
          </h3>

          <p className="font-serif italic text-sm text-[#616E68] mt-0.5 truncate">
            {species.scientificName}
          </p>

          <div className="mt-3 pt-3 border-t border-[#F0ECE3] flex items-center justify-between gap-2 font-mono text-xs text-[#55625C] tabular-nums">
            <span>{yearsLabel}</span>
            <span className="text-[#78847E]">
              {featuredCount} {featuredCount === 1 ? 'photo' : 'photos'}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
