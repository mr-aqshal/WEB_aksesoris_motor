import React from 'react';
import type { CategoryIconKey } from '../types/store';

interface ProductVisualProps {
  visualKey: CategoryIconKey;
  accentColor?: string;
  customUrl?: string;
  alt: string;
  className?: string;
  badgeText?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  visualKey,
  accentColor = '#EA580C',
  customUrl,
  alt,
  className = 'w-full h-full',
  badgeText,
}) => {
  if (customUrl) {
    return (
      <div className={`relative overflow-hidden bg-zinc-100 ${className}`}>
        <img
          src={customUrl}
          alt={alt}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        {badgeText && (
          <span className="absolute bottom-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
            {badgeText}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#161920] via-[#1F2430] to-[#111318] flex items-center justify-center ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle technical grid */}
      <svg
        className="absolute inset-0 w-full h-full opacity-20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id={`grid-${visualKey}`} width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#9CA3AF" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#grid-${visualKey})`} />
      </svg>

      {/* Accent glow */}
      <div
        className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full opacity-25 blur-2xl"
        style={{ backgroundColor: accentColor }}
      />

      {/* Category technical illustration */}
      <svg
        viewBox="0 0 140 140"
        className="relative z-10 w-[68%] h-[68%] drop-shadow-[0_8px_16px_rgba(0,0,0,0.45)]"
        fill="none"
      >
        {visualKey === 'oil' && (
          <g>
            <rect x="44" y="22" width="22" height="10" rx="2" fill={accentColor} />
            <path
              d="M42 32H68L82 48L94 56V112C94 116.4 90.4 120 86 120H40C35.6 120 32 116.4 32 112V48L42 32Z"
              fill="#F3F4F6"
              stroke="#D1D5DB"
              strokeWidth="2"
            />
            <path d="M72 44H86V68H76L72 44Z" fill="#1F2430" />
            <rect x="40" y="64" width="46" height="40" rx="4" fill="#111318" />
            <rect x="44" y="69" width="38" height="8" rx="2" fill={accentColor} />
            <circle cx="63" cy="91" r="9" stroke={accentColor} strokeWidth="2.5" />
            <path d="M63 85C63 85 67 90 67 92.5C67 94.7 65.2 96.5 63 96.5C60.8 96.5 59 94.7 59 92.5C59 90 63 85 63 85Z" fill="#FFFFFF" />
          </g>
        )}

        {visualKey === 'battery' && (
          <g>
            <rect x="24" y="42" width="92" height="72" rx="6" fill="#272C37" stroke="#4B5563" strokeWidth="2" />
            <rect x="20" y="34" width="100" height="14" rx="3" fill="#111318" stroke="#6B7280" strokeWidth="1.5" />
            <rect x="34" y="24" width="16" height="10" rx="2" fill="#EF4444" />
            <rect x="90" y="24" width="16" height="10" rx="2" fill="#9CA3AF" />
            <rect x="34" y="58" width="72" height="42" rx="4" fill={accentColor} />
            <path d="M73 64L59 80H70L66 94L81 77H70L73 64Z" fill="#FFFFFF" />
          </g>
        )}

        {visualKey === 'brake' && (
          <g>
            <circle cx="70" cy="70" r="46" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="3" />
            <circle cx="70" cy="70" r="24" fill="#1F2430" stroke={accentColor} strokeWidth="4" />
            <circle cx="70" cy="70" r="10" fill="#111318" />
            {[0, 60, 120, 180, 240, 300].map((deg) => (
              <g key={deg} transform={`rotate(${deg} 70 70)`}>
                <circle cx="70" cy="34" r="3" fill="#1F2430" />
                <circle cx="80" cy="40" r="2.2" fill="#1F2430" />
                <circle cx="70" cy="52" r="2.5" fill={accentColor} />
              </g>
            ))}
            <path
              d="M92 26C108 36 118 54 118 72L98 76C98 63 92 52 82 46L92 26Z"
              fill={accentColor}
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          </g>
        )}

        {visualKey === 'chain' && (
          <g>
            <circle cx="52" cy="74" r="34" stroke="#D1D5DB" strokeWidth="8" strokeDasharray="7 5" />
            <circle cx="52" cy="74" r="25" fill="#1B1F27" stroke="#9CA3AF" strokeWidth="2.5" />
            <circle cx="52" cy="74" r="8" fill="#111318" stroke={accentColor} strokeWidth="3" />
            <circle cx="104" cy="54" r="17" stroke={accentColor} strokeWidth="6" strokeDasharray="6 4" />
            <circle cx="104" cy="54" r="7" fill="#111318" />
            <path d="M44 41L100 37M60 107L112 69" stroke={accentColor} strokeWidth="5" strokeLinecap="round" strokeDasharray="4 6" />
          </g>
        )}

        {visualKey === 'tire' && (
          <g>
            <circle cx="70" cy="70" r="46" fill="#111318" stroke="#374151" strokeWidth="4" />
            <circle cx="70" cy="70" r="35" stroke="#4B5563" strokeWidth="2" strokeDasharray="10 6" />
            <circle cx="70" cy="70" r="24" fill="#1F2430" stroke={accentColor} strokeWidth="3" />
            <circle cx="70" cy="70" r="7" fill="#E5E7EB" />
            {[0, 72, 144, 216, 288].map((deg) => (
              <line
                key={deg}
                x1="70"
                y1="70"
                x2="70"
                y2="46"
                stroke="#9CA3AF"
                strokeWidth="3.5"
                strokeLinecap="round"
                transform={`rotate(${deg} 70 70)`}
              />
            ))}
          </g>
        )}

        {visualKey === 'light' && (
          <g>
            <circle cx="70" cy="70" r="42" fill="#111318" stroke="#6B7280" strokeWidth="4" />
            <circle cx="70" cy="70" r="32" fill="#1E293B" stroke={accentColor} strokeWidth="2.5" />
            <circle cx="70" cy="64" r="15" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="3" />
            <circle cx="70" cy="64" r="7" fill="#FFFFFF" />
            <path d="M48 90H92" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
            <path d="M55 98H85" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {visualKey === 'mirror' && (
          <g>
            <path d="M34 108L56 76L88 66" stroke="#9CA3AF" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <path
              d="M52 38C52 30 60 26 74 26H104C112 26 116 32 114 42L108 62C105 70 97 74 84 74H58C50 74 47 68 49 58L52 38Z"
              fill="#1E293B"
              stroke={accentColor}
              strokeWidth="3"
            />
            <path d="M62 36L98 36L88 64H58L62 36Z" fill="#38BDF8" fillOpacity="0.35" />
            <circle cx="34" cy="108" r="8" fill={accentColor} />
          </g>
        )}

        {visualKey === 'body' && (
          <g>
            <path
              d="M36 96C36 62 50 32 70 24C90 32 104 62 104 96L88 112H52L36 96Z"
              fill="#272C37"
              stroke="#9CA3AF"
              strokeWidth="2.5"
            />
            <path d="M52 38C60 32 80 32 88 38L94 86H46L52 38Z" fill="#111318" stroke={accentColor} strokeWidth="2.5" />
            <path d="M56 50L78 44M54 64L84 56" stroke="#6B7280" strokeWidth="2" strokeLinecap="round" />
            <circle cx="52" cy="98" r="3" fill={accentColor} />
            <circle cx="88" cy="98" r="3" fill={accentColor} />
          </g>
        )}

        {visualKey === 'touring' && (
          <g>
            <rect x="26" y="42" width="88" height="68" rx="12" fill="#272C37" stroke="#9CA3AF" strokeWidth="2.5" />
            <path d="M26 68H114" stroke={accentColor} strokeWidth="4" />
            <rect x="54" y="60" width="32" height="16" rx="3" fill="#111318" stroke="#E5E7EB" strokeWidth="2" />
            <path d="M52 42V34C52 30 56 26 60 26H80C84 26 88 30 88 34V42" stroke="#D1D5DB" strokeWidth="4" />
            <rect x="36" y="84" width="18" height="6" rx="2" fill="#EF4444" />
            <rect x="86" y="84" width="18" height="6" rx="2" fill="#EF4444" />
          </g>
        )}

        {visualKey === 'tools' && (
          <g>
            <path
              d="M38 106L84 60C80 49 84 36 94 28C101 23 110 23 116 28L102 42L108 48L122 34C127 40 127 49 122 56C114 66 101 70 90 66L44 112C40 116 34 116 30 112C26 108 26 102 30 98L38 106Z"
              fill="#E5E7EB"
              stroke="#9CA3AF"
              strokeWidth="2"
            />
            <rect x="26" y="30" width="52" height="14" rx="4" transform="rotate(45 26 30)" fill={accentColor} />
            <circle cx="38" cy="104" r="3" fill="#111318" />
          </g>
        )}
      </svg>

      {badgeText && (
        <span className="absolute bottom-2 left-2 rounded-md bg-black/70 backdrop-blur-xs px-2 py-0.5 text-[10px] font-medium tracking-wide text-zinc-200 border border-white/10">
          {badgeText}
        </span>
      )}
    </div>
  );
};
