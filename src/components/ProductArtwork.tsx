import {useState} from 'react';

interface ProductArtworkProps {
  imageUrl: string | null;
  name: string;
  cat: string;
  bg: string;
  className?: string;
}

const BG_MAP: Record<string, string> = {
  'bg-rose': 'from-[#FFF1F5] to-[#FCE2EB]',
  'bg-mint': 'from-[#EFF8F4] to-[#D9EFE6]',
  'bg-peach': 'from-[#FFF6EF] to-[#FCE4D2]',
  'bg-lav': 'from-[#F4F1FF] to-[#E3DCFA]',
  'bg-sky': 'from-[#EFF6FF] to-[#DCEBFE]',
};

function MotifIllustration({cat}: {cat: string}) {
  if (cat === 'jhabla') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-[#8B4D61]" fill="none">
        <path
          d="M36 26 L48 22 C53 28 67 28 72 22 L84 26 L98 44 L84 54 L78 46 L78 92 C66 96 54 96 42 92 L42 46 L36 54 L22 44 Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <line x1="60" y1="30" x2="60" y2="56" stroke="currentColor" strokeWidth="2" />
        <circle cx="60" cy="37" r="2" fill="currentColor" />
        <circle cx="60" cy="46" r="2" fill="currentColor" />
        <circle cx="60" cy="55" r="2" fill="currentColor" />
      </svg>
    );
  }
  if (cat === 'ghaghra' || cat === 'sharara') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-[#9A4261]" fill="none">
        <path
          d="M42 22 L78 22 L86 44 L34 44 Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M38 52 L82 52 L100 96 C75 102 45 102 20 96 Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M26 86 Q60 92 94 86" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4" />
      </svg>
    );
  }
  if (cat === 'shalwar' || cat === 'kurta') {
    return (
      <svg viewBox="0 0 120 120" className="w-24 h-24 text-[#2E7460]" fill="none">
        <path
          d="M38 22 L50 18 C55 24 65 24 70 18 L82 22 L94 42 L82 50 L76 42 L76 74 L44 74 L44 42 L38 50 L26 42 Z"
          fill="currentColor"
          fillOpacity="0.1"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M45 78 L75 78 L80 102 L64 102 L60 88 L56 102 L40 102 Z"
          fill="currentColor"
          fillOpacity="0.12"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 120" className="w-24 h-24 text-[#B8325E]" fill="none">
      <path
        d="M42 22 L50 18 C55 24 65 24 70 18 L78 22 L92 38 L80 48 L74 42 L96 94 C72 100 48 100 24 94 L46 42 L40 48 L28 38 Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M44 50 Q60 56 76 50" stroke="currentColor" strokeWidth="2" />
      <path d="M30 84 Q60 90 90 84" stroke="currentColor" strokeWidth="1.8" strokeDasharray="4 4" />
    </svg>
  );
}

export function ProductArtwork({
  imageUrl,
  name,
  cat,
  bg,
  className = '',
}: ProductArtworkProps) {
  const [imgError, setImgError] = useState(false);
  const gradient = BG_MAP[bg] || BG_MAP['bg-rose'];

  if (imageUrl && !imgError) {
    return (
      <div className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${gradient} ${className}`}>
        <img
          src={imageUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center bg-gradient-to-br ${gradient} ${className}`}
    >
      <MotifIllustration cat={cat} />
      <span className="mt-2 text-xs font-medium tracking-wide text-[#5E4747] px-3 text-center">
        Hand-Stitched Cotton
      </span>
    </div>
  );
}
