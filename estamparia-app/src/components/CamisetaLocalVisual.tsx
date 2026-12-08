import type { LocalEstampa } from '../types/estamparia';

interface CamisetaLocalVisualProps {
  local: LocalEstampa;
  size?: 'sm' | 'md';
}

export function CamisetaLocalVisual({ local, size = 'sm' }: CamisetaLocalVisualProps) {
  const showFrente = local === 'Frente' || local === 'Frente e Costa';
  const showCosta = local === 'Costa' || local === 'Frente e Costa';
  const showManga = local === 'Manga';

  const dim = size === 'sm' ? 'w-14 h-12' : 'w-20 h-16';

  return (
    <div className="inline-flex items-center gap-2">
      {/* Frente */}
      <div className="flex flex-col items-center gap-0.5">
        <svg viewBox="0 0 64 56" className={dim} aria-label="Frente da camiseta">
          <path
            d="M18 8 L24 6 C26 11 38 11 40 6 L46 8 L58 18 L51 26 L45 21 L45 50 L19 50 L19 21 L13 26 L6 18 Z"
            fill={showFrente || showManga ? '#E0F2FE' : '#F8FAFC'}
            stroke="#082F49"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {showFrente && (
            <rect
              x="25"
              y="18"
              width="14"
              height="16"
              rx="2"
              fill="#0284C7"
              opacity="0.85"
            />
          )}
          {showManga && (
            <rect
              x="9"
              y="14"
              width="8"
              height="7"
              rx="1.5"
              transform="rotate(-35 13 17)"
              fill="#0284C7"
            />
          )}
        </svg>
        <span className="text-[10px] font-semibold text-slate-500">Frente</span>
      </div>

      {/* Costa */}
      <div className="flex flex-col items-center gap-0.5">
        <svg viewBox="0 0 64 56" className={dim} aria-label="Costas da camiseta">
          <path
            d="M18 8 L24 7 C27 9 37 9 40 7 L46 8 L58 18 L51 26 L45 21 L45 50 L19 50 L19 21 L13 26 L6 18 Z"
            fill={showCosta ? '#E0F2FE' : '#F8FAFC'}
            stroke="#082F49"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {showCosta && (
            <rect
              x="23"
              y="15"
              width="18"
              height="20"
              rx="2"
              fill="#0284C7"
              opacity="0.85"
            />
          )}
        </svg>
        <span className="text-[10px] font-semibold text-slate-500">Costa</span>
      </div>
    </div>
  );
}
