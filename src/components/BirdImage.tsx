import { useState } from 'react';
import { Bird } from 'lucide-react';
import { PhotoFocalCrop } from '../types/bird';

interface BirdImageProps {
  src?: string;
  alt: string;
  focalCrop?: PhotoFocalCrop;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
  showFocalCrop?: boolean;
}

export function BirdImage({
  src,
  alt,
  focalCrop,
  className = '',
  imgClassName = '',
  loading = 'lazy',
  showFocalCrop = true,
}: BirdImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFECE4] to-[#E3DDD0] text-[#55625C] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Bird className="w-8 h-8 mb-2 opacity-50" strokeWidth={1.5} />
        <span className="font-serif text-sm text-[#1C2420]/70">{alt}</span>
      </div>
    );
  }

  const cropStyle =
    showFocalCrop && focalCrop
      ? {
          objectPosition: focalCrop.objectPosition,
          transform: focalCrop.scale ? `scale(${focalCrop.scale})` : undefined,
          transformOrigin: focalCrop.objectPosition,
        }
      : undefined;

  return (
    <div className={`relative overflow-hidden bg-[#18201C] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={cropStyle}
        className={`w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${imgClassName}`}
      />
    </div>
  );
}
