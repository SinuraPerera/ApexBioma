import React from 'react';
import type { AnatomyLabellingPin, ScientificPlateId } from '../../utils/academyLogic';

interface PlateProps {
  plateId: ScientificPlateId;
  caption?: string;
}

const renderSvgPlate = (plateId: ScientificPlateId) => {
  switch (plateId) {
    case 'plate-mitochondrion-tem':
      return (
        <svg
          viewBox="0 0 420 220"
          className="w-full h-auto max-h-64 rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff]"
          role="img"
          aria-label="Schematic mitochondrion cross-section showing outer membrane, inner cristae folds, intermembrane space, and matrix"
        >
          <rect width="420" height="220" rx="8" fill="transparent" />
          {/* Outer Membrane */}
          <ellipse
            cx="210"
            cy="110"
            rx="168"
            ry="76"
            className="fill-[#eae2b7ff] dark:fill-[#3A1515] stroke-[#d62828ff] dark:stroke-[#f77f00ff]"
            strokeWidth="4"
          />
          {/* Inner Membrane & Cristae folds */}
          <path
            d="M 65 110 C 65 72, 102 54, 130 56 C 142 57, 138 92, 148 92 C 158 92, 152 52, 168 52 C 184 52, 178 102, 190 102 C 202 102, 196 50, 214 50 C 232 50, 224 98, 236 98 C 248 98, 244 54, 262 54 C 278 54, 272 92, 284 92 C 296 92, 294 60, 315 62 C 344 66, 355 88, 355 110 C 355 135, 336 160, 304 162 C 288 163, 290 128, 278 128 C 266 128, 270 166, 252 166 C 234 166, 240 120, 228 120 C 216 120, 222 168, 202 168 C 184 168, 190 124, 178 124 C 166 124, 170 164, 150 164 C 132 164, 138 128, 126 128 C 114 128, 118 160, 96 154 C 75 147, 65 130, 65 110 Z"
            className="fill-[#BBE5E0] dark:fill-[#184852] stroke-[#003049ff] dark:stroke-[#A8EAE2]"
            strokeWidth="3"
          />
          {/* ATP synthase & matrix granules */}
          <circle cx="164" cy="112" r="4" className="fill-[#003049ff] dark:fill-white" />
          <circle cx="238" cy="112" r="4" className="fill-[#003049ff] dark:fill-white" />
          <circle cx="295" cy="110" r="3.5" className="fill-[#003049ff] dark:fill-white" />
          {/* Callout lines */}
          <line x1="92" y1="54" x2="62" y2="26" className="stroke-[#64748B] dark:stroke-[#9FB1C5]" strokeWidth="1.5" />
          <text x="16" y="24" className="fill-[#003049ff] dark:fill-white text-[11px] font-semibold">Outer Membrane</text>

          <line x1="190" y1="88" x2="210" y2="24" className="stroke-[#64748B] dark:stroke-[#9FB1C5]" strokeWidth="1.5" />
          <text x="215" y="24" className="fill-[#d62828ff] dark:fill-[#f77f00ff] text-[11px] font-semibold">Folded Cristae (Inner Membrane)</text>

          <line x1="255" y1="122" x2="292" y2="196" className="stroke-[#64748B] dark:stroke-[#9FB1C5]" strokeWidth="1.5" />
          <text x="296" y="200" className="fill-[#003049ff] dark:fill-white text-[11px] font-semibold">Mitochondrial Matrix</text>
        </svg>
      );

    case 'plate-gram-envelope':
      return (
        <svg
          viewBox="0 0 420 220"
          className="w-full h-auto max-h-64 rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff]"
          role="img"
          aria-label="Comparison between Specimen A thick peptidoglycan wall and Specimen B thin peptidoglycan with outer LPS membrane"
        >
          {/* Specimen A */}
          <text x="24" y="26" className="fill-[#003049ff] dark:fill-white text-[12px] font-bold">Specimen A</text>
          <rect x="24" y="42" width="166" height="58" rx="4" fill="#7C3AED" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="2" />
          <text x="34" y="75" className="fill-[#4C1D95] dark:fill-[#DDD6FE] text-[11px] font-semibold">Thick Peptidoglycan</text>
          <rect x="24" y="108" width="166" height="22" rx="3" fill="#d62828ff" fillOpacity="0.3" stroke="#d62828ff" strokeWidth="1.5" />
          <text x="34" y="123" className="fill-[#003049ff] dark:fill-white text-[10px]">Plasma Membrane</text>
          <rect x="24" y="138" width="166" height="44" rx="4" className="fill-[#EFF4F9] dark:fill-[#162B43]" />
          <text x="72" y="164" className="fill-[#64748B] dark:fill-[#9FB1C5] text-[11px]">Cytoplasm</text>

          {/* Specimen B */}
          <text x="228" y="26" className="fill-[#003049ff] dark:fill-white text-[12px] font-bold">Specimen B</text>
          {/* LPS spikes */}
          <path d="M236 42 L236 33 M258 42 L258 33 M280 42 L280 33 M302 42 L302 33 M324 42 L324 33 M346 42 L346 33 M368 42 L368 33" stroke="#E11D48" strokeWidth="2" />
          <rect x="228" y="42" width="166" height="24" rx="4" fill="#E11D48" fillOpacity="0.25" stroke="#E11D48" strokeWidth="2" />
          <text x="236" y="58" className="fill-[#9F1239] dark:fill-[#FECDD3] text-[10px] font-semibold">Outer Membrane (LPS)</text>
          <rect x="228" y="74" width="166" height="16" rx="3" fill="#7C3AED" fillOpacity="0.28" stroke="#7C3AED" strokeWidth="1.5" />
          <text x="236" y="86" className="fill-[#4C1D95] dark:fill-[#DDD6FE] text-[9.5px] font-semibold">Thin Peptidoglycan (Periplasm)</text>
          <rect x="228" y="98" width="166" height="22" rx="3" fill="#d62828ff" fillOpacity="0.3" stroke="#d62828ff" strokeWidth="1.5" />
          <text x="236" y="113" className="fill-[#003049ff] dark:fill-white text-[10px]">Inner Plasma Membrane</text>
          <rect x="228" y="128" width="166" height="54" rx="4" className="fill-[#EFF4F9] dark:fill-[#162B43]" />
          <text x="276" y="158" className="fill-[#64748B] dark:fill-[#9FB1C5] text-[11px]">Cytoplasm</text>
        </svg>
      );

    case 'plate-dna-replication':
      return (
        <svg
          viewBox="0 0 420 210"
          className="w-full h-auto max-h-64 rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff]"
          role="img"
          aria-label="DNA replication fork showing helicase unwinding antiparallel 3-prime and 5-prime template strands"
        >
          {/* Parental duplex */}
          <line x1="250" y1="82" x2="395" y2="82" stroke="#003049ff" className="dark:stroke-[#9FB1C5]" strokeWidth="3.5" />
          <line x1="250" y1="126" x2="395" y2="126" stroke="#003049ff" className="dark:stroke-[#9FB1C5]" strokeWidth="3.5" />
          {[268, 290, 312, 334, 356, 378].map((x) => (
            <line key={x} x1={x} y1="82" x2={x} y2="126" stroke="#64748B" strokeWidth="2" />
          ))}
          {/* Unwound arms */}
          <path d="M 250 82 C 200 80, 175 44, 32 44" fill="none" stroke="#003049ff" className="dark:stroke-[#9FB1C5]" strokeWidth="3.5" />
          <path d="M 250 126 C 200 128, 175 166, 32 166" fill="none" stroke="#003049ff" className="dark:stroke-[#9FB1C5]" strokeWidth="3.5" />
          {/* Helicase */}
          <polygon points="240,104 268,84 268,124" fill="#d62828ff" fillOpacity="0.85" />
          <text x="274" y="108" className="fill-[#d62828ff] dark:fill-[#f77f00ff] text-[11px] font-bold">Helicase</text>
          {/* Leading strand */}
          <line x1="36" y1="58" x2="215" y2="58" stroke="#d62828ff" strokeWidth="3" />
          <polygon points="215,53 226,58 215,63" fill="#d62828ff" />
          <text x="34" y="34" className="fill-[#003049ff] dark:fill-white text-[11px] font-semibold">3′ Template → 5′ (Continuous Leading 5′→3′)</text>
          {/* Lagging Okazaki fragments */}
          <line x1="205" y1="152" x2="150" y2="152" stroke="#D97706" strokeWidth="3" />
          <polygon points="150,147 140,152 150,157" fill="#D97706" />
          <line x1="128" y1="152" x2="72" y2="152" stroke="#D97706" strokeWidth="3" />
          <polygon points="72,147 62,152 72,157" fill="#D97706" />
          <text x="34" y="190" className="fill-[#B45309] dark:fill-[#FCD34D] text-[11px] font-semibold">5′ Template → 3′ (Discontinuous Okazaki Fragments)</text>
        </svg>
      );

    case 'plate-histo-cardiac':
      return (
        <svg
          viewBox="0 0 420 220"
          className="w-full h-auto max-h-64 rounded-lg bg-[#FDF2F8] dark:bg-[#241322] border border-rose-200 dark:border-rose-900/50"
          role="img"
          aria-label="Simulated H and E histology plate at 400x showing branching striated muscle fibers, central oval nuclei, and dark intercalated discs"
        >
          <text x="14" y="20" className="fill-[#831843] dark:fill-[#FBCFE8] text-[11px] font-bold">H&amp;E Stain · 400× Objective</text>
          {/* Branching eosinophilic muscle fibers */}
          <path d="M 15 62 Q 120 48, 210 68 T 405 56" fill="none" stroke="#F472B6" strokeWidth="24" strokeOpacity="0.6" />
          <path d="M 15 118 Q 130 132, 225 112 T 405 124" fill="none" stroke="#F472B6" strokeWidth="24" strokeOpacity="0.6" />
          <path d="M 120 62 L 175 118" fill="none" stroke="#F472B6" strokeWidth="18" strokeOpacity="0.6" />
          <path d="M 270 116 L 315 62" fill="none" stroke="#F472B6" strokeWidth="18" strokeOpacity="0.6" />
          <path d="M 15 176 Q 160 162, 260 176 T 405 170" fill="none" stroke="#F472B6" strokeWidth="22" strokeOpacity="0.6" />
          {/* Striations */}
          {[40, 56, 72, 88, 104, 152, 168, 184, 240, 256, 324, 340, 356].map((x) => (
            <g key={x} stroke="#DB2777" strokeOpacity="0.35" strokeWidth="1.5">
              <line x1={x} y1="48" x2={x} y2="76" />
              <line x1={x} y1="106" x2={x} y2="132" />
              <line x1={x} y1="162" x2={x} y2="186" />
            </g>
          ))}
          {/* Central Oval Hematoxylin Nuclei */}
          <ellipse cx="96" cy="61" rx="11" ry="5.5" fill="#4C1D95" />
          <ellipse cx="262" cy="64" rx="11" ry="5.5" fill="#4C1D95" />
          <ellipse cx="145" cy="121" rx="11" ry="5.5" fill="#4C1D95" />
          <ellipse cx="348" cy="120" rx="11" ry="5.5" fill="#4C1D95" />
          <ellipse cx="210" cy="173" rx="11" ry="5.5" fill="#4C1D95" />
          {/* Intercalated Discs (dark transverse junction lines) */}
          <path d="M 192 52 L 192 78" stroke="#3B0764" strokeWidth="4" />
          <path d="M 232 104 L 232 130" stroke="#3B0764" strokeWidth="4" />
          <path d="M 304 159 L 304 185" stroke="#3B0764" strokeWidth="4" />
          <text x="196" y="42" className="fill-[#3B0764] dark:fill-[#F5D0FE] text-[10px] font-bold">Intercalated Discs</text>
          <text x="16" y="208" className="fill-[#831843] dark:fill-[#FBCFE8] text-[10px]">Branched striated fibers · Single central nuclei</text>
        </svg>
      );

    case 'plate-histo-respiratory':
      return (
        <svg
          viewBox="0 0 420 220"
          className="w-full h-auto max-h-64 rounded-lg bg-[#FAF5FF] dark:bg-[#1E1529] border border-purple-200 dark:border-purple-900/50"
          role="img"
          aria-label="Simulated trachea epithelium showing apical cilia, pale goblet cells, staggered nuclei, and single basement membrane"
        >
          <text x="14" y="20" className="fill-[#581C87] dark:fill-[#E9D5FF] text-[11px] font-bold">Trachea Mucosa · H&amp;E 400×</text>
          {/* Lamina propria */}
          <rect x="18" y="168" width="384" height="36" fill="#FCE7F3" fillOpacity="0.7" />
          {/* Basement Membrane */}
          <line x1="18" y1="168" x2="402" y2="168" stroke="#7E22CE" strokeWidth="3.5" />
          {/* Columnar cells + Goblet cells */}
          {[30, 62, 94, 152, 184, 216, 274, 306, 338, 370].map((x, idx) => (
            <g key={x}>
              <rect x={x} y="66" width="28" height="101" fill="#F3E8FF" stroke="#A855F7" strokeWidth="1.2" />
              {/* Apical Cilia */}
              <path
                d={`M ${x + 4} 66 L ${x + 4} 50 M ${x + 10} 66 L ${x + 10} 49 M ${x + 16} 66 L ${x + 16} 50 M ${x + 22} 66 L ${x + 22} 49`}
                stroke="#6B21A8"
                strokeWidth="1.5"
              />
              {/* Staggered nuclei */}
              <ellipse
                cx={x + 14}
                cy={idx % 3 === 0 ? 148 : idx % 3 === 1 ? 124 : 104}
                rx="5.5"
                ry="8.5"
                fill="#4C1D95"
              />
            </g>
          ))}
          {/* Goblet Cells */}
          {[124, 246].map((x) => (
            <g key={x}>
              <path d={`M ${x + 4} 166 L ${x + 8} 122 Q ${x + 14} 68, ${x + 24} 122 L ${x + 24} 166 Z`} fill="#FFFFFF" stroke="#9333EA" strokeWidth="1.5" />
              <ellipse cx={x + 14} cy="152" rx="4.5" ry="6" fill="#4C1D95" />
            </g>
          ))}
          <text x="115" y="40" className="fill-[#581C87] dark:fill-[#E9D5FF] text-[10px] font-semibold">Apical Cilia + Mucin Goblet Cells</text>
          <text x="20" y="190" className="fill-[#581C87] dark:fill-[#3B0764] text-[10px] font-semibold">Basement Membrane (All cells attach here)</text>
        </svg>
      );

    case 'plate-histo-glomerulus':
      return (
        <svg
          viewBox="0 0 420 220"
          className="w-full h-auto max-h-64 rounded-lg bg-[#FFF1F2] dark:bg-[#251319] border border-rose-200 dark:border-rose-900/50"
          role="img"
          aria-label="Simulated renal cortex histology showing spherical capillary tuft inside Bowman capsule urinary space"
        >
          <text x="14" y="20" className="fill-[#881337] dark:fill-[#FECDD3] text-[11px] font-bold">Renal Cortex · H&amp;E 200×</text>
          {/* Surrounding tubules */}
          <circle cx="62" cy="70" r="24" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          <circle cx="62" cy="70" r="8" fill="#FFF1F2" />
          <circle cx="358" cy="78" r="26" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          <circle cx="358" cy="78" r="9" fill="#FFF1F2" />
          <circle cx="68" cy="156" r="22" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          <circle cx="68" cy="156" r="7" fill="#FFF1F2" />
          <circle cx="354" cy="158" r="24" fill="#FBCFE8" stroke="#BE185D" strokeWidth="2" />
          <circle cx="354" cy="158" r="8" fill="#FFF1F2" />
          {/* Bowman's Capsule + Urinary Space */}
          <circle cx="210" cy="112" r="72" fill="#FFFFFF" stroke="#6B21A8" strokeWidth="3.5" />
          {/* Capillary tuft */}
          <circle cx="210" cy="112" r="52" fill="#F472B6" fillOpacity="0.6" stroke="#BE185D" strokeWidth="2" />
          <path d="M174 106 Q195 76 218 106 T244 108 M180 128 Q208 144 236 122" fill="none" stroke="#9D174D" strokeWidth="3" />
          {/* Podocyte & endothelial nuclei */}
          {[
            [188, 92],
            [225, 90],
            [205, 114],
            [190, 130],
            [230, 128],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill="#4C1D95" />
          ))}
          <text x="158" y="204" className="fill-[#881337] dark:fill-[#FECDD3] text-[10.5px] font-semibold">Capillary Tuft + Crescentic Urinary Space</text>
        </svg>
      );

    case 'plate-histo-hepatic':
      return (
        <svg
          viewBox="0 0 420 220"
          className="w-full h-auto max-h-64 rounded-lg bg-[#FDF2F8] dark:bg-[#241322] border border-pink-200 dark:border-pink-900/50"
          role="img"
          aria-label="Simulated liver lobule histology showing hexagonal arrangement of radiating hepatocyte plates around a central vein"
        >
          <text x="14" y="20" className="fill-[#831843] dark:fill-[#FBCFE8] text-[11px] font-bold">Liver Parenchyma · H&amp;E 200×</text>
          {/* Hexagonal lobule */}
          <polygon
            points="210,30 302,68 302,154 210,192 118,154 118,68"
            fill="#FCE7F3"
            stroke="#9D174D"
            strokeWidth="2.5"
          />
          {/* Radiating hepatocyte cords / sinusoids */}
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x2 = 210 + Math.cos(rad) * 74;
            const y2 = 111 + Math.sin(rad) * 66;
            return <line key={deg} x1="210" y1="111" x2={x2} y2={y2} stroke="#F472B6" strokeWidth="5" strokeOpacity="0.65" />;
          })}
          {/* Central Vein */}
          <circle cx="210" cy="111" r="16" fill="#FFFFFF" stroke="#6B21A8" strokeWidth="2.5" />
          <text x="232" y="114" className="fill-[#4C1D95] text-[10px] font-bold">Central Vein</text>
          {/* Portal Triads at corners */}
          {[
            [118, 68],
            [302, 68],
            [302, 154],
            [118, 154],
          ].map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r="9" fill="#DDD6FE" stroke="#4C1D95" strokeWidth="1.8" />
              <circle cx={cx - 3} cy={cy - 2} r="2.2" fill="#DC2626" />
              <circle cx={cx + 3} cy={cy - 2} r="2.2" fill="#2563EB" />
              <circle cx={cx} cy={cy + 3.5} r="2.2" fill="#059669" />
            </g>
          ))}
          <text x="18" y="206" className="fill-[#831843] dark:fill-[#FBCFE8] text-[10px] font-semibold">Corner Portal Triads → Sinusoids → Central Vein</text>
        </svg>
      );

    case 'plate-anatomy-heart':
      return (
        <svg
          viewBox="0 0 400 320"
          className="w-full h-auto rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff]"
          role="img"
          aria-label="Coronal cross-section of the human heart chambers, valves, and great vessels"
        >
          {/* Superior Vena Cava */}
          <rect x="108" y="34" width="32" height="68" rx="8" fill="#60A5FA" fillOpacity="0.5" stroke="#1D4ED8" strokeWidth="2.5" />
          {/* Aortic Arch */}
          <path
            d="M 188 118 L 188 52 C 188 26, 250 26, 250 66 L 250 112"
            fill="none"
            stroke="#DC2626"
            strokeWidth="22"
            strokeLinecap="round"
            strokeOpacity="0.72"
          />
          {/* Pulmonary Trunk */}
          <path
            d="M 182 160 C 182 110, 212 96, 258 96"
            fill="none"
            stroke="#3B82F6"
            strokeWidth="18"
            strokeLinecap="round"
            strokeOpacity="0.75"
          />
          {/* Outer myocardium silhouette */}
          <path
            d="M 96 120 C 78 168, 98 258, 210 288 C 296 266, 320 176, 296 122 C 276 86, 118 82, 96 120 Z"
            fill="#F43F5E"
            fillOpacity="0.18"
            stroke="#BE123C"
            strokeWidth="3"
          />
          {/* Right Atrium */}
          <ellipse cx="126" cy="134" rx="34" ry="30" fill="#93C5FD" fillOpacity="0.55" stroke="#1D4ED8" strokeWidth="2" />
          {/* Left Atrium */}
          <ellipse cx="268" cy="138" rx="32" ry="26" fill="#FCA5A5" fillOpacity="0.6" stroke="#B91C1C" strokeWidth="2" />
          {/* Right Ventricle */}
          <path d="M 118 172 C 118 228, 152 258, 194 266 L 194 172 Z" fill="#60A5FA" fillOpacity="0.55" stroke="#1D4ED8" strokeWidth="2" />
          {/* Left Ventricle (thicker wall) */}
          <path d="M 212 172 L 212 268 C 266 254, 286 218, 282 172 Z" fill="#EF4444" fillOpacity="0.55" stroke="#B91C1C" strokeWidth="4" />
          {/* Septum */}
          <rect x="195" y="170" width="14" height="98" rx="5" fill="#FB7185" stroke="#9F1239" strokeWidth="1.5" />
          {/* Valve indicators */}
          <line x1="126" y1="168" x2="160" y2="168" stroke="#003049ff" className="dark:stroke-white" strokeWidth="3" strokeDasharray="4 2" />
          <line x1="238" y1="168" x2="274" y2="168" stroke="#003049ff" className="dark:stroke-white" strokeWidth="3" strokeDasharray="4 2" />
        </svg>
      );

    case 'plate-anatomy-nephron':
      return (
        <svg
          viewBox="0 0 400 320"
          className="w-full h-auto rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff]"
          role="img"
          aria-label="Schematic of the renal nephron showing glomerulus, Bowman capsule, proximal tubule, Loop of Henle, and collecting duct"
        >
          {/* Cortex / Medulla boundary */}
          <line x1="16" y1="176" x2="384" y2="176" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 4" />
          <text x="22" y="168" className="fill-[#64748B] dark:fill-[#9FB1C5] text-[10px]">Renal Cortex</text>
          <text x="22" y="194" className="fill-[#64748B] dark:fill-[#9FB1C5] text-[10px]">Renal Medulla</text>
          {/* Bowman's capsule */}
          <path d="M 52 104 C 34 104, 34 156, 78 156 C 102 156, 118 140, 122 122" fill="none" stroke="#D97706" strokeWidth="10" strokeLinecap="round" />
          {/* Glomerulus capillary tuft */}
          <circle cx="92" cy="100" r="24" fill="#EF4444" fillOpacity="0.65" stroke="#B91C1C" strokeWidth="2.5" />
          {/* PCT */}
          <path d="M 118 122 C 138 78, 178 70, 190 108 C 202 146, 168 148, 178 176" fill="none" stroke="#F59E0B" strokeWidth="12" strokeLinecap="round" />
          {/* Loop of Henle */}
          <path d="M 178 176 L 178 256 C 178 278, 224 278, 224 256 L 224 148" fill="none" stroke="#d62828ff" strokeWidth="10" strokeLinecap="round" />
          {/* Distal tubule to Collecting Duct */}
          <path d="M 224 148 C 236 106, 276 96, 326 104" fill="none" stroke="#F59E0B" strokeWidth="10" strokeLinecap="round" />
          {/* Collecting Duct */}
          <line x1="328" y1="74" x2="328" y2="282" stroke="#D97706" strokeWidth="16" strokeLinecap="round" />
        </svg>
      );

    case 'plate-anatomy-brain':
      return (
        <svg
          viewBox="0 0 400 320"
          className="w-full h-auto rounded-lg bg-[#eae2b7ff] dark:bg-[#003049ff]"
          role="img"
          aria-label="Lateral view of the human brain highlighting frontal, parietal, temporal, and occipital lobes, cerebellum, and brainstem"
        >
          {/* Frontal Lobe */}
          <path d="M 60 154 C 54 90, 108 50, 184 52 L 184 148 C 142 150, 96 168, 60 154 Z" fill="#f77f00ff" fillOpacity="0.55" stroke="#d62828ff" strokeWidth="2.5" />
          {/* Parietal Lobe */}
          <path d="M 184 52 C 254 52, 304 82, 316 126 L 240 148 L 184 148 Z" fill="#60A5FA" fillOpacity="0.5" stroke="#2563EB" strokeWidth="2.5" />
          {/* Occipital Lobe */}
          <path d="M 316 126 C 344 150, 344 188, 308 198 L 254 188 L 240 148 Z" fill="#A78BFA" fillOpacity="0.55" stroke="#7C3AED" strokeWidth="2.5" />
          {/* Temporal Lobe */}
          <path d="M 120 158 C 165 142, 232 142, 254 188 C 216 212, 134 210, 120 158 Z" fill="#FBBF24" fillOpacity="0.5" stroke="#D97706" strokeWidth="2.5" />
          {/* Cerebellum */}
          <ellipse cx="282" cy="226" rx="46" ry="30" fill="#F472B6" fillOpacity="0.5" stroke="#DB2777" strokeWidth="2.5" />
          {/* Brainstem (Pons & Medulla) */}
          <path d="M 192 200 C 212 204, 230 220, 234 282 L 200 282 C 198 242, 184 220, 192 200 Z" fill="#94A3B8" fillOpacity="0.6" stroke="#475569" strokeWidth="2.5" />
        </svg>
      );
  }
};

export const ScientificPlateViewer: React.FC<PlateProps> = ({ plateId, caption }) => (
  <figure className="rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-3 space-y-2">
    {renderSvgPlate(plateId)}
    {caption && (
      <figcaption className="text-xs text-[#64748B] dark:text-[#9FB1C5] px-1">
        {caption}
      </figcaption>
    )}
  </figure>
);

export const AnatomyLabellingPlate: React.FC<{
  plateId: ScientificPlateId;
  pins: AnatomyLabellingPin[];
  activePinId: string;
  selections: Record<string, string>;
  submitted: boolean;
  onSelectPin: (pinId: string) => void;
}> = ({ plateId, pins, activePinId, selections, submitted, onSelectPin }) => (
  <div className="relative rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff] p-3 overflow-hidden">
    <div className="relative w-full max-w-[460px] mx-auto">
      {renderSvgPlate(plateId)}
      {pins.map((pin) => {
        const isActive = pin.id === activePinId;
        const assigned = selections[pin.id];
        const isCorrect = submitted && assigned === pin.correctLabel;
        const isWrong = submitted && assigned !== pin.correctLabel;

        let pinStyle =
          'bg-[#003049ff] text-white border-white dark:bg-[#d62828ff] dark:border-[#003049ff]';
        if (submitted) {
          pinStyle = isCorrect
            ? 'bg-red-700 text-white border-white'
            : isWrong
            ? 'bg-rose-600 text-white border-white'
            : pinStyle;
        } else if (isActive) {
          pinStyle = 'bg-[#d62828ff] text-white border-white ring-4 ring-[#d62828ff]/35 scale-110';
        } else if (assigned) {
          pinStyle = 'bg-[#003049ff] text-[#f77f00ff] border-[#f77f00ff]';
        }

        return (
          <button
            key={pin.id}
            type="button"
            onClick={() => onSelectPin(pin.id)}
            aria-label={`Select anatomical pin ${pin.pinNumber}${assigned ? `, assigned ${assigned}` : ''}`}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full border-2 font-mono text-xs font-bold flex items-center justify-center shadow-md transition-transform cursor-pointer ${pinStyle}`}
          >
            {pin.pinNumber}
          </button>
        );
      })}
    </div>
  </div>
);
