import React from 'react';

export type SpecimenThumbnailVariant = 'callout' | 'in-situ' | 'isolated' | 'section' | 'exploded';

interface OrganThumbnailPreviewProps {
  structureId: string;
  variant?: SpecimenThumbnailVariant;
  className?: string;
}

const SYSTEM_ACCENTS: Record<string, { primary: string; secondary: string; highlight: string }> = {
  heart: { primary: '#9E2A2B', secondary: '#541215', highlight: '#E05A5A' },
  lungs: { primary: '#C47C84', secondary: '#7B424B', highlight: '#E8A5AC' },
  liver: { primary: '#7A2724', secondary: '#451211', highlight: '#B2473E' },
  stomach: { primary: '#C67B67', secondary: '#7D4234', highlight: '#E5A38E' },
  brain: { primary: '#CFA096', secondary: '#7F544C', highlight: '#ECC3B9' },
  cranium: { primary: '#DFD5C3', secondary: '#8E826E', highlight: '#F7F1E5' },
  'thoracic-cage': { primary: '#DFD5C3', secondary: '#8E826E', highlight: '#F7F1E5' },
  'vertebral-column': { primary: '#DDD2BF', secondary: '#8A7E6A', highlight: '#F6EFE2' },
  'trachea-bronchi': { primary: '#8CB8C9', secondary: '#436979', highlight: '#C4E4F0' },
  pancreas: { primary: '#D8A24A', secondary: '#855C1D', highlight: '#F1C978' },
  spleen: { primary: '#6B2A4A', secondary: '#3E142A', highlight: '#9D4D73' },
  kidneys: { primary: '#8C3535', secondary: '#511919', highlight: '#C25B5B' },
  'pelvic-girdle': { primary: '#DFD5C3', secondary: '#8E826E', highlight: '#F7F1E5' },
  'urinary-bladder': { primary: '#C97B72', secondary: '#7A403A', highlight: '#E8A49B' },
  'upper-limb-skeleton': { primary: '#DFD5C3', secondary: '#8E826E', highlight: '#F7F1E5' },
  'lower-limb-skeleton': { primary: '#DFD5C3', secondary: '#8E826E', highlight: '#F7F1E5' },
  'skeletal-musculature': { primary: '#A83834', secondary: '#591615', highlight: '#DF746A' },
  diaphragm: { primary: '#963D3B', secondary: '#4E1A19', highlight: '#D8817A' },
  intestines: { primary: '#C98374', secondary: '#7D473D', highlight: '#EBB0A3' },
};

function renderOrganGlyph(structureId: string, variant: SpecimenThumbnailVariant, idPrefix: string) {
  const palette = SYSTEM_ACCENTS[structureId] ?? SYSTEM_ACCENTS.heart;
  const isSection = variant === 'section';
  const isExploded = variant === 'exploded';

  switch (structureId) {
    case 'heart':
      return (
        <g transform={isExploded ? 'translate(-2, 1)' : undefined}>
          {/* Superior Vena Cava & Aortic Arch */}
          <path
            d="M44 16 C44 10, 56 8, 60 18 L60 32"
            fill="none"
            stroke="#3B79A8"
            strokeWidth="5.5"
            strokeLinecap="round"
            transform={isExploded ? 'translate(-5,-3)' : undefined}
          />
          <path
            d="M52 28 C52 12, 70 12, 72 28"
            fill="none"
            stroke="#C73E3A"
            strokeWidth="6.5"
            strokeLinecap="round"
            transform={isExploded ? 'translate(3,-4)' : undefined}
          />
          <path d="M57 14 L57 8 M63 13 L63 7 M68 16 L70 10" stroke="#C73E3A" strokeWidth="2.4" strokeLinecap="round" />
          {/* Ventricular body */}
          <path
            d="M39 36 C36 52, 46 69, 64 73 C73 70, 77 52, 71 35 C66 26, 44 26, 39 36 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
          />
          {isSection ? (
            <>
              {/* Four internal chambers in section mode */}
              <ellipse cx="49" cy="41" rx="5.5" ry="6.5" fill="#3B0D10" stroke="#E06D6D" strokeWidth="0.8" />
              <ellipse cx="62" cy="40" rx="5" ry="6" fill="#4D1014" stroke="#E06D6D" strokeWidth="0.8" />
              <path d="M47 50 C47 60, 54 64, 56 64 L54 49 Z" fill="#2A090B" stroke="#D96B6B" strokeWidth="0.8" />
              <path d="M60 49 L62 66 C67 63, 69 55, 67 49 Z" fill="#3C0D10" stroke="#E88888" strokeWidth="1.2" />
            </>
          ) : (
            <>
              {/* Epicardial fat & LAD coronary vessels */}
              <path d="M51 32 C53 45, 57 57, 63 68" fill="none" stroke="#E7C26E" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
              <path d="M52 34 C54 46, 58 58, 63 67 M56 47 L66 51 M53 51 L46 56" fill="none" stroke="#EF4444" strokeWidth="1.3" strokeLinecap="round" />
            </>
          )}
        </g>
      );

    case 'lungs':
      return (
        <g>
          {/* Trachea */}
          <path d="M56 10 L56 29 M56 29 L44 37 M56 29 L68 37" stroke="#99C2D1" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Right lung */}
          <path
            d="M50 26 C35 28, 25 46, 26 65 C28 70, 44 68, 49 62 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.8"
            transform={isExploded ? 'translate(-5,0)' : undefined}
          />
          {/* Left lung */}
          <path
            d="M62 26 C77 28, 87 46, 86 65 C84 70, 68 68, 63 62 C61 55, 66 49, 62 44 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.8"
            transform={isExploded ? 'translate(5,0)' : undefined}
          />
          {isSection && (
            <>
              <path d="M44 37 L34 49 M44 37 L39 58 M68 37 L78 49 M68 37 L73 58" stroke="#F4D7DA" strokeWidth="1.4" strokeLinecap="round" />
            </>
          )}
        </g>
      );

    case 'liver':
      return (
        <g>
          <path
            d="M24 44 C24 27, 45 23, 66 27 C80 30, 89 35, 86 43 C77 48, 66 52, 57 59 C43 69, 25 65, 24 44 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
          />
          {/* Falciform ligament */}
          <path d="M59 27 C59 38, 58 49, 57 58" stroke="#E5C8B8" strokeWidth="1.5" opacity="0.7" />
          {/* Gallbladder */}
          <ellipse
            cx="47"
            cy="59"
            rx="6.5"
            ry="4"
            transform={isExploded ? 'translate(0,5) rotate(-18 47 59)' : 'rotate(-18 47 59)'}
            fill="#3B8258"
            stroke="#6BD196"
            strokeWidth="0.8"
          />
        </g>
      );

    case 'brain':
      return (
        <g>
          <path
            d="M28 48 C24 30, 38 16, 58 17 C76 17, 86 29, 84 44 C82 54, 71 58, 56 57 C45 57, 32 58, 28 48 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
          />
          {/* Cortical sulci */}
          <path
            d="M36 33 C44 28, 51 35, 58 30 M44 43 C52 38, 61 45, 70 39 M63 26 C69 31, 75 28, 79 34"
            fill="none"
            stroke="#6C3E38"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Cerebellum + Brainstem */}
          <ellipse
            cx="68"
            cy="61"
            rx="11"
            ry="7"
            fill="#B77D76"
            stroke="#DFB0AA"
            strokeWidth="0.8"
            transform={isExploded ? 'translate(3,4)' : undefined}
          />
          <path d="M55 56 L53 74" stroke="#E2C3BC" strokeWidth="5" strokeLinecap="round" />
        </g>
      );

    case 'stomach':
      return (
        <g>
          <path
            d="M47 16 L47 28 C33 28, 28 45, 34 57 C41 69, 64 70, 74 58 C78 52, 74 44, 67 45 C59 47, 57 38, 54 27"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="1"
          />
          {isSection && (
            <path d="M40 42 C41 54, 54 61, 65 55" fill="none" stroke="#F4D3C8" strokeWidth="1.5" strokeDasharray="3 2" />
          )}
        </g>
      );

    case 'kidneys':
      return (
        <g>
          <path
            d="M32 28 C22 30, 22 57, 34 59 C41 60, 44 50, 41 44 C44 37, 40 27, 32 28 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
            transform={isExploded ? 'translate(-4,0)' : undefined}
          />
          <path
            d="M80 28 C90 30, 90 57, 78 59 C71 60, 68 50, 71 44 C68 37, 72 27, 80 28 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
            transform={isExploded ? 'translate(4,0)' : undefined}
          />
          <path d="M56 18 L56 68 M41 44 L56 44 M71 44 L56 44" stroke="#D1495B" strokeWidth="2.5" />
          <path d="M41 46 L45 73 M71 46 L67 73" stroke="#E5C89B" strokeWidth="1.6" fill="none" />
        </g>
      );

    case 'skeletal-musculature':
      return (
        <g>
          {/* Pectoralis & Deltoid striated silhouette */}
          <path
            d="M28 24 C36 20, 50 22, 54 34 L54 54 C42 54, 32 48, 28 38 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
          />
          <path
            d="M84 24 C76 20, 62 22, 58 34 L58 54 C70 54, 80 48, 84 38 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
            transform={isExploded ? 'translate(4,0)' : undefined}
          />
          <path d="M56 18 L56 68" stroke="#E5D5CE" strokeWidth="2.2" />
          <path d="M33 32 L51 35 M34 40 L51 42 M79 32 L61 35 M78 40 L61 42" stroke="#F6CBC4" strokeWidth="1" opacity="0.65" />
        </g>
      );

    case 'diaphragm':
      return (
        <g>
          <path
            d="M20 56 C24 30, 44 24, 56 30 C68 24, 88 30, 92 56 C80 46, 68 44, 56 46 C44 44, 32 46, 20 56 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="1"
          />
          <ellipse cx="56" cy="36" rx="14" ry="5" fill="#E8D8CF" opacity="0.82" />
          {isSection && (
            <path d="M48 36 L48 54 M64 36 L64 54" stroke="#E2B4AE" strokeWidth="1.5" strokeDasharray="2 2" />
          )}
        </g>
      );

    case 'intestines':
      return (
        <g>
          {/* Colonic frame */}
          <path
            d="M32 62 L32 30 C32 23, 80 23, 80 30 L80 62 C80 68, 66 68, 62 63"
            fill="none"
            stroke={palette.secondary}
            strokeWidth="9.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M32 62 L32 30 C32 23, 80 23, 80 30 L80 62 C80 68, 66 68, 62 63"
            fill="none"
            stroke={palette.primary}
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="6 3"
          />
          {/* Small intestinal coils */}
          <path
            d="M42 36 C56 32, 66 40, 44 44 C66 46, 66 53, 44 55 C60 58, 66 62, 52 65"
            fill="none"
            stroke={palette.highlight}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      );

    case 'cranium':
      return (
        <g>
          <path
            d="M36 42 C33 22, 46 13, 56 13 C66 13, 79 22, 76 42 L72 58 C69 66, 63 70, 56 70 C49 70, 43 66, 40 58 Z"
            fill={`url(#${idPrefix}-grad)`}
            stroke={palette.highlight}
            strokeWidth="0.9"
          />
          <ellipse cx="47" cy="40" rx="5.5" ry="4.5" fill="#181D24" />
          <ellipse cx="65" cy="40" rx="5.5" ry="4.5" fill="#181D24" />
          <path d="M56 43 L53 51 L59 51 Z" fill="#181D24" />
          <path d="M46 58 L66 58" stroke="#FAF6ED" strokeWidth="2.5" strokeDasharray="2 1" />
        </g>
      );

    default:
      // Thoracic cage / skeletal / viscera silhouette
      return (
        <g>
          <path d="M56 14 L56 64" stroke="#ECE3D2" strokeWidth="5" strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((row) => {
            const y = 24 + row * 8;
            const spread = 18 + Math.sin((row / 4) * Math.PI * 0.8) * 11;
            const offset = isExploded ? row * 0.7 : 0;
            return (
              <g key={row} transform={`translate(0, ${offset})`}>
                <path
                  d={`M54 ${y} C${54 - spread} ${y - 2}, ${54 - spread} ${y + 6}, 54 ${y + 5}`}
                  fill="none"
                  stroke={palette.highlight}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d={`M58 ${y} C${58 + spread} ${y - 2}, ${58 + spread} ${y + 6}, 58 ${y + 5}`}
                  fill="none"
                  stroke={palette.highlight}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </g>
            );
          })}
          <ellipse cx="56" cy="44" rx="8" ry="10" fill={palette.primary} opacity="0.55" />
        </g>
      );
  }
}

export const OrganThumbnailPreview: React.FC<OrganThumbnailPreviewProps> = ({
  structureId,
  variant = 'isolated',
  className = '',
}) => {
  const palette = SYSTEM_ACCENTS[structureId] ?? SYSTEM_ACCENTS.heart;
  const uid = `thumb-${structureId}-${variant}`.replace(/[^a-zA-Z0-9-]/g, '');
  const showInSituFrame = variant === 'callout' || variant === 'in-situ';

  return (
    <svg
      viewBox="0 0 112 80"
      aria-hidden="true"
      className={`block w-full h-full select-none ${className}`}
    >
      <defs>
        <radialGradient id={`${uid}-bg`} cx="50%" cy="46%" r="65%">
          <stop offset="0%" stopColor="#1B2A33" />
          <stop offset="100%" stopColor="#080B0F" />
        </radialGradient>
        <linearGradient id={`${uid}-grad`} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor={palette.highlight} />
          <stop offset="48%" stopColor={palette.primary} />
          <stop offset="100%" stopColor={palette.secondary} />
        </linearGradient>
      </defs>

      <rect width="112" height="80" fill={`url(#${uid}-bg)`} />

      {/* Subtle striated muscle + ribcage surround for In-Situ & Callout views (like reference thumbnail) */}
      {showInSituFrame && (
        <g opacity="0.88">
          <path
            d="M12 10 C22 14, 34 26, 36 44 C34 62, 22 72, 12 74 Z"
            fill="#6E2823"
            opacity="0.7"
          />
          <path
            d="M100 10 C90 14, 78 26, 76 44 C78 62, 90 72, 100 74 Z"
            fill="#6E2823"
            opacity="0.7"
          />
          {/* Subtle rib arches */}
          {[22, 32, 42, 52, 62].map((y) => (
            <g key={y} stroke="#DCD1BE" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.75">
              <path d={`M50 ${y} C35 ${y + 2}, 25 ${y + 6}, 20 ${y + 10}`} />
              <path d={`M62 ${y} C77 ${y + 2}, 87 ${y + 6}, 92 ${y + 10}`} />
            </g>
          ))}
          <path d="M56 12 L56 54" stroke="#E8DFCF" strokeWidth="5.5" strokeLinecap="round" opacity="0.85" />
        </g>
      )}

      {/* Section plane grid accent */}
      {variant === 'section' && (
        <line x1="56" y1="6" x2="56" y2="74" stroke="#d62828ff" strokeWidth="1" strokeDasharray="3 3" opacity="0.75" />
      )}

      {/* Exploded radial guide */}
      {variant === 'exploded' && (
        <circle cx="56" cy="40" r="28" fill="none" stroke="#d62828ff" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.45" />
      )}

      {renderOrganGlyph(structureId, variant, uid)}
    </svg>
  );
};
