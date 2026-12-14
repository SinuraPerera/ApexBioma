import React from 'react';
import {
  Activity,
  AlertTriangle,
  Brain,
  Clock,
  Eye,
  Heart,
  HeartPulse,
  HelpCircle,
  Home,
  MessageSquare,
  PhoneCall,
  Pill,
  ShieldAlert,
  Siren,
  Stethoscope,
  TrendingUp,
  UserCheck,
  Users,
  Volume2,
  Wind,
} from 'lucide-react';

interface AacPictogramProps {
  iconKey: string;
  className?: string;
  highContrast?: boolean;
}

const FALLBACK_LUCIDE: Record<
  string,
  React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>
> = {
  pain: Activity,
  brain: Brain,
  stomach: AlertTriangle,
  dizzy: HelpCircle,
  'trending-up': TrendingUp,
  doctor: Stethoscope,
  nurse: UserCheck,
  pill: Pill,
  allergy: ShieldAlert,
  inhaler: Wind,
  family: Users,
  parent: Users,
  heart: Heart,
  caregiver: UserCheck,
  home: Home,
  help: HelpCircle,
  clock: Clock,
  siren: Siren,
  wind: Wind,
  phone: PhoneCall,
  'heart-pulse': HeartPulse,
  fall: AlertTriangle,
  bleeding: ShieldAlert,
  quiet: Volume2,
  glasses: Eye,
  message: MessageSquare,
};

export const AacPictogram: React.FC<AacPictogramProps> = ({
  iconKey,
  className = 'w-12 h-12',
  highContrast = false,
}) => {
  const ink = highContrast ? '#fcbf49ff' : '#111827';
  const fillBg = (lightColor: string) => (highContrast ? '#111827' : lightColor);
  const accent = (lightColor: string) => (highContrast ? '#fcbf49ff' : lightColor);

  switch (iconKey) {
    case 'yes':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="19" fill={fillBg('#22C55E')} stroke={ink} strokeWidth="2.8" />
          <path
            d="M14.5 24.5l6.2 6.3L33.5 17"
            stroke={highContrast ? '#fcbf49ff' : '#FFFFFF'}
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'no':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="19" fill={fillBg('#EF4444')} stroke={ink} strokeWidth="2.8" />
          <path
            d="M16.5 16.5l15 15M31.5 16.5l-15 15"
            stroke={highContrast ? '#fcbf49ff' : '#FFFFFF'}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'wave':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M18 26V12a2.5 2.5 0 0 1 5 0v10V9a2.5 2.5 0 0 1 5 0v13V11a2.5 2.5 0 0 1 5 0v13l3.2-3.2a2.5 2.5 0 0 1 3.6 3.5l-7.2 9.4A11 11 0 0 1 24 38c-5.5 0-9-3.8-9-9.5V16a2.5 2.5 0 0 1 5 0v10"
            fill={fillBg('#FBBF24')}
            stroke={ink}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <path d="M9 13c1-2.5 2.5-4 4.5-5M36 9c2 1 3.5 2.5 4.5 5" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'thankyou':
    case 'heart':
    case 'calm':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M24 41s-14-8.8-16.5-18.5C5.4 14.5 11.2 9 17.5 11c2.8.9 5 3 6.5 5.4C25.5 14 27.7 11.9 30.5 11c6.3-2 12.1 3.5 10 11.5C38 32.2 24 41 24 41z"
            fill={fillBg(iconKey === 'calm' ? '#38BDF8' : '#FB7185')}
            stroke={ink}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M15 17c-1.5 1.8-2 4-1.3 6.2" stroke={highContrast ? '#fcbf49ff' : '#FFFFFF'} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );

    case 'water':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M13 10h22l-3 28a2.5 2.5 0 0 1-2.5 2.2h-11A2.5 2.5 0 0 1 16 38L13 10z"
            fill={fillBg('#E0F2FE')}
            stroke={ink}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M14.7 23c3-2 6 2 9.3 0s6.3 2 9.3 0l-1.4 14.2a1.5 1.5 0 0 1-1.5 1.3H17.6a1.5 1.5 0 0 1-1.5-1.3L14.7 23z"
            fill={accent('#0EA5E9')}
            stroke={ink}
            strokeWidth="2"
          />
          <ellipse cx="24" cy="10" rx="11" ry="2.5" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.4" />
        </svg>
      );

    case 'food':
    case 'spoon':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="25" r="14" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.6" />
          <circle cx="24" cy="25" r="9.5" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2" />
          <path d="M20 25c1.5-3 6.5-3 8 0" stroke={accent('#DC2626')} strokeWidth="3" strokeLinecap="round" />
          <path d="M7 11v12c0 2 1.5 3.5 3 3.5V39M10 11v8M13 11v12c0 2-1.5 3.5-3 3.5" stroke={ink} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M40 11c2 0 3 2.5 3 6s-1 5.5-3 5.5v16.5" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'cup':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path d="M18 11c0-2 2-3 2-5M24 11c0-2 2-3 2-5M30 11c0-2 2-3 2-5" stroke={ink} strokeWidth="2.3" strokeLinecap="round" />
          <path
            d="M11 17h22v14a8 8 0 0 1-8 8h-6a8 8 0 0 1-8-8V17z"
            fill={fillBg('#F59E0B')}
            stroke={ink}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M33 20h4a4.5 4.5 0 0 1 0 9h-4" stroke={ink} strokeWidth="2.6" />
          <path d="M9 41h28" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'check':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <rect x="8" y="8" width="32" height="32" rx="8" fill={fillBg('#86EFAC')} stroke={ink} strokeWidth="2.6" />
          <path d="M16 24.5l5.5 5.5L33 17.5" stroke={ink} strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'no-food':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="15" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.6" />
          <circle cx="24" cy="24" r="9.5" stroke={ink} strokeWidth="2" />
          <path d="M11 11l26 26" stroke={accent('#DC2626')} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'toilet':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <rect x="13" y="8" width="14" height="17" rx="2.5" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.6" />
          <path d="M15 25h21v2.5a10 10 0 0 1-10 10h-2a9 9 0 0 1-9-9V25z" fill={fillBg('#E0F2FE')} stroke={ink} strokeWidth="2.6" />
          <path d="M20 37.5V42h12v-4.5" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M15 25h22" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );

    case 'rest':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path d="M6 34V18M42 34V24" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
          <rect x="7" y="25" width="34" height="8" rx="2" fill={fillBg('#93C5FD')} stroke={ink} strokeWidth="2.5" />
          <circle cx="14" cy="20" r="4" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.3" />
          <path d="M19 25c1-4 5-5 10-5h11v5" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      );

    case 'sleep':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M31 10a15 15 0 1 0 9 24.5A12.5 12.5 0 0 1 31 10z"
            fill={fillBg('#fcbf49ff')}
            stroke={ink}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M31 13h7l-7 7h7M25 22h5l-5 5h5" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'cold':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path d="M24 7v34M9.5 15.5l29 17M38.5 15.5l-29 17" stroke={accent('#0284C7')} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M19 11l5 4 5-4M19 37l5-4 5 4M11 21l4-2-1-5M37 27l-4 2 1 5" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'hot':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="9.5" fill={fillBg('#F97316')} stroke={ink} strokeWidth="2.6" />
          <path
            d="M24 6v5M24 37v5M6 24h5M37 24h5M11.3 11.3l3.6 3.6M33.1 33.1l3.6 3.6M36.7 11.3l-3.6 3.6M14.9 33.1l-3.6 3.6"
            stroke={ink}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'glasses':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="15" cy="26" r="8" fill={fillBg('#BAE6FD')} stroke={ink} strokeWidth="2.6" />
          <circle cx="33" cy="26" r="8" fill={fillBg('#BAE6FD')} stroke={ink} strokeWidth="2.6" />
          <path d="M23 26c1-1.5 1-1.5 2 0M7 25l4-10h4M41 25l-4-10h-4" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'pain':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M24 5l4.2 9.5L39 11l-4.5 9.2L44 26l-10 3.2L37.5 40l-10.2-4.4L23 44l-3.3-9.8L10 37.5l4.4-9.8L5 21l10-2.4L12.5 8.5l11.5 4.2z"
            fill={fillBg('#F97316')}
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M24 16v10M24 31v1" stroke={highContrast ? '#fcbf49ff' : '#FFFFFF'} strokeWidth="3.4" strokeLinecap="round" />
        </svg>
      );

    case 'brain':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="14" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.6" />
          <circle cx="19" cy="22" r="2" fill={ink} />
          <circle cx="29" cy="22" r="2" fill={ink} />
          <path d="M18 30c2-2 10-2 12 0" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M11 10l4 5-6 1M37 10l-4 5 6 1" stroke={accent('#DC2626')} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'stomach':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M20 9v6c0 3.5-8 5-8 14.5C12 36 18.5 40 26 39c6.5-.8 11-5.5 11-12 0-6.8-4.5-11-9.5-11-3.2 0-4.5-1-4.5-4V9"
            fill={fillBg('#FCA5A5')}
            stroke={ink}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M22 23l3 4-4 3 3 4" stroke={ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'dizzy':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path
            d="M24 24c0-2.5 2.5-4 4.5-3 3 1.5 2.8 6-.5 8-5 3-11-.5-11-6.5 0-8 7.5-13 15-10.5 8 2.8 11 12.5 6.5 20"
            stroke={ink}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="24" cy="24" r="2.5" fill={accent('#DC2626')} />
        </svg>
      );

    case 'nausea':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="16" fill={fillBg('#A7F3D0')} stroke={ink} strokeWidth="2.6" />
          <path d="M16 19l4 2-4 2M32 19l-4 2 4 2" stroke={ink} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 30c2.5-2.5 5 2.5 8 0s5.5-2.5 8 0" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );

    case 'smile':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="17" fill={fillBg('#fcbf49ff')} stroke={ink} strokeWidth="2.6" />
          <circle cx="18" cy="20" r="2.4" fill={ink} />
          <circle cx="30" cy="20" r="2.4" fill={ink} />
          <path d="M16 28c2.2 4 13.8 4 16 0" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'anxious':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="17" fill={fillBg('#FDBA74')} stroke={ink} strokeWidth="2.6" />
          <circle cx="18" cy="20" r="2.5" fill={ink} />
          <circle cx="30" cy="20" r="2.5" fill={ink} />
          <path d="M16 30c2-2 4 2 6 0s4-2 6 0 4 2 4 0" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'sad':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="17" fill={fillBg('#BFDBFE')} stroke={ink} strokeWidth="2.6" />
          <circle cx="18" cy="20" r="2.3" fill={ink} />
          <circle cx="30" cy="20" r="2.3" fill={ink} />
          <path d="M16 32c2.5-4 13.5-4 16 0" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
          <path d="M16 25c-1.5 2-1.5 4 0 4.5s1.5-2.5 0-4.5z" fill={accent('#2563EB')} />
        </svg>
      );

    case 'frustrated':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="17" fill={fillBg('#FCA5A5')} stroke={ink} strokeWidth="2.6" />
          <path d="M14 16l7 3M34 16l-7 3" stroke={ink} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="18" cy="22" r="2.2" fill={ink} />
          <circle cx="30" cy="22" r="2.2" fill={ink} />
          <path d="M17 32h14" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'doctor':
    case 'nurse':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="14" r="7" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.5" />
          <path d="M11 40c0-7.5 5.8-12 13-12s13 4.5 13 12" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M19 28v6a5 5 0 0 0 10 0v-6" stroke={accent('#d62828ff')} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="29" cy="34" r="2.2" fill={accent('#DC2626')} stroke={ink} strokeWidth="1.5" />
          <path d="M22 7h4v4h-4z" fill={accent('#EF4444')} />
        </svg>
      );

    case 'pill':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <rect x="13" y="13" width="22" height="27" rx="4" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.6" />
          <rect x="11" y="7" width="26" height="7" rx="2" fill={fillBg('#FDBA74')} stroke={ink} strokeWidth="2.5" />
          <path d="M24 20v12M18 26h12" stroke={accent('#DC2626')} strokeWidth="3.8" strokeLinecap="round" />
        </svg>
      );

    case 'clipboard':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <rect x="11" y="10" width="26" height="31" rx="3" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.6" />
          <rect x="18" y="6" width="12" height="6" rx="2" fill={fillBg('#94A3B8')} stroke={ink} strokeWidth="2.2" />
          <path d="M17 20h14M17 27h14M17 34h9" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'family':
    case 'parent':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="15" cy="15" r="5.5" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.4" />
          <circle cx="33" cy="15" r="5.5" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.4" />
          <circle cx="24" cy="24" r="4.5" fill={fillBg('#FDBA74')} stroke={ink} strokeWidth="2.2" />
          <path d="M6 39c0-6 4-9.5 9-9.5s9 3.5 9 9.5" fill={fillBg('#93C5FD')} stroke={ink} strokeWidth="2.4" />
          <path d="M24 39c0-6 4-9.5 9-9.5s9 3.5 9 9.5" fill={fillBg('#F9A8D4')} stroke={ink} strokeWidth="2.4" />
          <path d="M17 41c0-4.5 3-7 7-7s7 2.5 7 7" fill={fillBg('#86EFAC')} stroke={ink} strokeWidth="2.4" />
        </svg>
      );

    case 'stay':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="18" cy="15" r="5.5" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.4" />
          <circle cx="31" cy="17" r="5" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.4" />
          <path d="M9 39c0-6.5 4-10 9-10s9 3.5 9 10" fill={fillBg('#6EE7B7')} stroke={ink} strokeWidth="2.4" />
          <path d="M23 39c0-5.5 3.5-8.5 8-8.5s8 3 8 8.5" fill={fillBg('#93C5FD')} stroke={ink} strokeWidth="2.4" />
        </svg>
      );

    case 'home':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path d="M7 23L24 8l17 15" stroke={ink} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M11 21v18h26V21L24 10 11 21z" fill={fillBg('#FEF3C7')} stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="20" y="27" width="8" height="12" fill={fillBg('#F97316')} stroke={ink} strokeWidth="2.2" />
        </svg>
      );

    case 'siren':
    case 'phone':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <path d="M14 34v-8a10 10 0 0 1 20 0v8" fill={fillBg('#EF4444')} stroke={ink} strokeWidth="2.6" />
          <rect x="10" y="34" width="28" height="6" rx="2" fill={fillBg('#FCA5A5')} stroke={ink} strokeWidth="2.6" />
          <path d="M24 6v5M10 12l4 3.5M38 12l-4 3.5M7 24h4M37 24h4" stroke={accent('#DC2626')} strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'clock':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="24" r="17" fill={fillBg('#FFFFFF')} stroke={ink} strokeWidth="2.6" />
          <path d="M24 13v11l7.5 4.5" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'body-map':
      return (
        <svg viewBox="0 0 48 48" className={className} aria-hidden="true" fill="none">
          <circle cx="24" cy="11" r="5" fill={fillBg('#FDE68A')} stroke={ink} strokeWidth="2.4" />
          <path
            d="M15 20h18l3 10-4 1-2-7v17h-4.5V30h-3v11H18V24l-2 7-4-1 3-10z"
            fill={fillBg('#93C5FD')}
            stroke={ink}
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    default: {
      const IconComp = FALLBACK_LUCIDE[iconKey] ?? MessageSquare;
      return <IconComp className={className} aria-hidden={true} />;
    }
  }
};
