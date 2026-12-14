import type { LanguageCode } from '../i18n/types';
import type { AacCategoryId, AacTile } from '../utils/aacLogic';

export interface AacCategoryMeta {
  id: AacCategoryId;
  labels: Record<LanguageCode, string>;
  shortLabels: Record<LanguageCode, string>;
  iconKey: string;
  toneClass: string;
  boardTileClass: string;
  dotColorClass: string;
}

export const AAC_CATEGORIES: AacCategoryMeta[] = [
  {
    id: 'basic-needs',
    labels: { en: 'Basic needs', si: 'මූලික අවශ්‍යතා', ta: 'அடிப்படைத் தேவைகள்' },
    shortLabels: { en: 'Needs', si: 'අවශ්‍යතා', ta: 'தேவைகள்' },
    iconKey: 'rest',
    toneClass:
      'border-sky-300 bg-sky-50/80 text-sky-950 dark:border-sky-800 dark:bg-sky-950/45 dark:text-sky-100',
    boardTileClass: 'bg-[#7CE3A6] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-red-700',
  },
  {
    id: 'food-drink',
    labels: { en: 'Food and drink', si: 'ආහාර සහ පාන', ta: 'உணவு & பானம்' },
    shortLabels: { en: 'Food', si: 'ආහාර', ta: 'உணவு' },
    iconKey: 'food',
    toneClass:
      'border-emerald-300 bg-emerald-50/80 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/45 dark:text-emerald-100',
    boardTileClass: 'bg-[#8CF09E] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-red-700',
  },
  {
    id: 'pain',
    labels: { en: 'Pain and discomfort', si: 'වේදනා සහ අපහසුතා', ta: 'வலி & அசௌகரியம்' },
    shortLabels: { en: 'Pain', si: 'වේදනා', ta: 'வலி' },
    iconKey: 'pain',
    toneClass:
      'border-amber-300 bg-amber-50/80 text-amber-950 dark:border-amber-800 dark:bg-amber-950/45 dark:text-amber-100',
    boardTileClass: 'bg-[#93C5FD] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-sky-600',
  },
  {
    id: 'emotions',
    labels: { en: 'Emotions', si: 'හැඟීම්', ta: 'உணர்வுகள்' },
    shortLabels: { en: 'Feelings', si: 'හැඟීම්', ta: 'உணர்வு' },
    iconKey: 'smile',
    toneClass:
      'border-indigo-300 bg-indigo-50/80 text-indigo-950 dark:border-indigo-800 dark:bg-indigo-950/45 dark:text-indigo-100',
    boardTileClass: 'bg-[#D8B4FE] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-purple-600',
  },
  {
    id: 'medical-needs',
    labels: { en: 'Medical assistance', si: 'වෛද්‍ය සහාය', ta: 'மருத்துவ உதவி' },
    shortLabels: { en: 'Medical', si: 'වෛද්‍ය', ta: 'மருத்துவம்' },
    iconKey: 'doctor',
    toneClass:
      'border-teal-300 bg-teal-50/80 text-teal-950 dark:border-teal-800 dark:bg-teal-950/45 dark:text-teal-100',
    boardTileClass: 'bg-[#FBC48C] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-orange-500',
  },
  {
    id: 'family',
    labels: { en: 'Family', si: 'පවුල', ta: 'குடும்பம்' },
    shortLabels: { en: 'Family', si: 'පවුල', ta: 'குடும்பம்' },
    iconKey: 'family',
    toneClass:
      'border-cyan-300 bg-cyan-50/80 text-cyan-950 dark:border-cyan-800 dark:bg-cyan-950/45 dark:text-cyan-100',
    boardTileClass: 'bg-[#FDE68A] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-amber-500',
  },
  {
    id: 'social',
    labels: { en: 'Social communication', si: 'සමාජ සන්නිවේදනය', ta: 'சமூகத் தொடர்பு' },
    shortLabels: { en: 'Social', si: 'සමාජ', ta: 'சமூகம்' },
    iconKey: 'wave',
    toneClass:
      'border-slate-300 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100',
    boardTileClass: 'bg-[#F7B2CA] border-[#1F2937] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-pink-500',
  },
  {
    id: 'emergency',
    labels: { en: 'Emergency', si: 'හදිසි', ta: 'அவசரம்' },
    shortLabels: { en: 'Urgent', si: 'හදිසි', ta: 'அவசரம்' },
    iconKey: 'siren',
    toneClass:
      'border-rose-300 bg-rose-50/85 text-rose-950 dark:border-rose-800 dark:bg-rose-950/45 dark:text-rose-100',
    boardTileClass: 'bg-[#FCA5A5] border-[#7F1D1D] text-[#111827] hover:brightness-95',
    dotColorClass: 'bg-rose-600',
  },
  {
    id: 'custom',
    labels: { en: 'Custom boards', si: 'පෞද්ගලික පුවරු', ta: 'தனிப்பயன் பலகைகள்' },
    shortLabels: { en: 'Custom', si: 'පෞද්ගලික', ta: 'தனிப்பயன்' },
    iconKey: 'message',
    toneClass:
      'border-[#d62828ff]/50 bg-[#eae2b7ff] text-[#003049ff] dark:border-[#5C1A1A] dark:bg-[#3A1515] dark:text-[#E6F5F3]',
    boardTileClass: 'bg-white border-[#1F2937] text-[#111827] hover:bg-slate-50',
    dotColorClass: 'bg-[#d62828ff]',
  },
];

export const CUSTOM_ICON_CHOICES: Array<{ key: string; label: string }> = [
  { key: 'message', label: 'Message' },
  { key: 'water', label: 'Water' },
  { key: 'food', label: 'Meal' },
  { key: 'pill', label: 'Medicine' },
  { key: 'doctor', label: 'Doctor' },
  { key: 'pain', label: 'Pain' },
  { key: 'family', label: 'Family' },
  { key: 'heart', label: 'Care' },
  { key: 'rest', label: 'Rest' },
  { key: 'siren', label: 'Urgent' },
];

export const CORE_AAC_TILES: AacTile[] = [
  // 1. Basic needs
  {
    id: 'basic-restroom',
    categoryId: 'basic-needs',
    iconKey: 'toilet',
    speakable: true,
    labels: { en: 'Restroom', si: 'වැසිකිළිය', ta: 'கழிப்பறை' },
    accessibleLabels: {
      en: 'Basic need: I need to use the restroom',
      si: 'මූලික අවශ්‍යතාව: මට වැසිකිළියට යාමට අවශ්‍යයි',
      ta: 'அடிப்படைத் தேவை: நான் கழிப்பறைக்குச் செல்ல வேண்டும்',
    },
    spokenPhrase: {
      en: 'I need to use the restroom.',
      si: 'මට වැසිකිළියට යාමට අවශ්‍යයි.',
      ta: 'நான் கழிப்பறைக்குச் செல்ல வேண்டும்.',
    },
  },
  {
    id: 'basic-rest',
    categoryId: 'basic-needs',
    iconKey: 'rest',
    speakable: true,
    labels: { en: 'Rest / Lie down', si: 'විවේක ගැනීමට', ta: 'ஓய்வெடுக்க' },
    accessibleLabels: {
      en: 'Basic need: I need to rest or lie down',
      si: 'මූලික අවශ්‍යතාව: මට විවේක ගැනීමට අවශ්‍යයි',
      ta: 'அடிப்படைத் தேவை: நான் ஓய்வெடுக்க வேண்டும்',
    },
    spokenPhrase: {
      en: 'I need to sit or lie down and rest.',
      si: 'මට වාඩි වී හෝ ඇල වී විවේක ගැනීමට අවශ්‍යයි.',
      ta: 'நான் உட்கார்ந்து அல்லது படுத்து ஓய்வெடுக்க வேண்டும்.',
    },
  },
  {
    id: 'basic-sleep',
    categoryId: 'basic-needs',
    iconKey: 'sleep',
    speakable: true,
    labels: { en: 'Sleepy / Tired', si: 'නිදිමතයි / වෙහෙසයි', ta: 'தூக்கம் / சோர்வாக உள்ளது' },
    accessibleLabels: {
      en: 'Basic need: I feel tired and want to sleep',
      si: 'මූලික අවශ්‍යතාව: මට වෙහෙසයි, නිදා ගැනීමට අවශ්‍යයි',
      ta: 'அடிப்படைத் தேவை: எனக்குத் தூக்கமாக உள்ளது',
    },
    spokenPhrase: {
      en: 'I feel tired and would like to sleep.',
      si: 'මට වෙහෙසයි, නිදා ගැනීමට අවශ්‍යයි.',
      ta: 'நான் சோர்வாக உணர்கிறேன், தூங்க வேண்டும்.',
    },
  },
  {
    id: 'basic-cold',
    categoryId: 'basic-needs',
    iconKey: 'cold',
    speakable: true,
    labels: { en: 'Too cold', si: 'සීතලයි', ta: 'குளிராக உள்ளது' },
    accessibleLabels: {
      en: 'Basic need: I feel too cold, please bring a blanket',
      si: 'මූලික අවශ්‍යතාව: මට සීතලයි, පොරෝනයක් දෙන්න',
      ta: 'அடிப்படைத் தேவை: எனக்கு மிகவும் குளிர்கிறது',
    },
    spokenPhrase: {
      en: 'I feel cold. Please bring a blanket.',
      si: 'මට සීතලයි. කරුණාකර පොරෝනයක් දෙන්න.',
      ta: 'எனக்கு குளிராக உள்ளது. ஒரு போர்வை கொடுங்கள்.',
    },
  },
  {
    id: 'basic-hot',
    categoryId: 'basic-needs',
    iconKey: 'hot',
    speakable: true,
    labels: { en: 'Too warm', si: 'රස්නෙයි', ta: 'வெப்பமாக உள்ளது' },
    accessibleLabels: {
      en: 'Basic need: I feel too warm',
      si: 'මූලික අවශ්‍යතාව: මට රස්නෙයි',
      ta: 'அடிப்படைத் தேவை: எனக்கு மிகவும் வெப்பமாக உள்ளது',
    },
    spokenPhrase: {
      en: 'I feel too warm. Please open a window or turn on the fan.',
      si: 'මට රස්නෙයි. කරුණාකර ජනේලය අරින්න හෝ විදුලි පංකාව දමන්න.',
      ta: 'எனக்கு வெப்பமாக உள்ளது. மின்விசிறியை இயக்கவும்.',
    },
  },
  {
    id: 'basic-glasses',
    categoryId: 'basic-needs',
    iconKey: 'glasses',
    speakable: true,
    labels: { en: 'Glasses / Hearing aid', si: 'කණ්ණාඩි / ශ්‍රවණ උපකරණ', ta: 'கண்ணாடி / செவித்திறன் கருவி' },
    accessibleLabels: {
      en: 'Basic need: I need my glasses or hearing aid',
      si: 'මූලික අවශ්‍යතාව: මට මගේ කණ්ණාඩි හෝ ශ්‍රවණ උපකරණය අවශ්‍යයි',
      ta: 'அடிப்படைத் தேவை: எனக்கு என் கண்ணாடி அல்லது செவித்திறன் கருவி தேவை',
    },
    spokenPhrase: {
      en: 'I need my glasses or hearing aid.',
      si: 'මට මගේ කණ්ණාඩි හෝ ශ්‍රවණ උපකරණය අවශ්‍යයි.',
      ta: 'எனக்கு என் கண்ணாடி அல்லது செவித்திறன் கருவி தேவை.',
    },
  },

  // 2. Food and drink
  {
    id: 'food-water',
    categoryId: 'food-drink',
    iconKey: 'water',
    speakable: true,
    labels: { en: 'Water', si: 'වතුර', ta: 'தண்ணீர்' },
    accessibleLabels: {
      en: 'Food and drink: Please give me water',
      si: 'ආහාර සහ පාන: කරුණාකර මට වතුර දෙන්න',
      ta: 'உணவு & பானம்: தயவுசெய்து தண்ணீர் கொடுங்கள்',
    },
    spokenPhrase: {
      en: 'Please give me some water.',
      si: 'කරුණාකර මට වතුර ටිකක් දෙන්න.',
      ta: 'தயவுசெய்து எனக்கு கொஞ்சம் தண்ணீர் கொடுங்கள்.',
    },
  },
  {
    id: 'food-hungry',
    categoryId: 'food-drink',
    iconKey: 'food',
    speakable: true,
    labels: { en: 'I want food', si: 'මට කෑම අවශ්‍යයි', ta: 'எனக்கு உணவு வேண்டும்' },
    accessibleLabels: {
      en: 'Food and drink: I am hungry and would like food',
      si: 'ආහාර සහ පාන: මට බඩගිනියි, කෑම අවශ්‍යයි',
      ta: 'உணவு & பானம்: எனக்கு பசிக்கிறது, உணவு வேண்டும்',
    },
    spokenPhrase: {
      en: 'I am hungry and would like something to eat.',
      si: 'මට බඩගිනියි, ආහාර ටිකක් අවශ්‍යයි.',
      ta: 'எனக்கு பசிக்கிறது, சாப்பிட உணவு வேண்டும்.',
    },
  },
  {
    id: 'food-tea',
    categoryId: 'food-drink',
    iconKey: 'cup',
    speakable: true,
    labels: { en: 'Warm tea / Drink', si: 'උණු තේ / පානයක්', ta: 'சூடான தேநீர் / பானம்' },
    accessibleLabels: {
      en: 'Food and drink: I would like warm tea or a drink',
      si: 'ආහාර සහ පාන: මට උණු තේ හෝ පානයක් අවශ්‍යයි',
      ta: 'உணவு & பானம்: எனக்கு சூடான தேநீர் வேண்டும்',
    },
    spokenPhrase: {
      en: 'I would like a warm cup of tea or drink.',
      si: 'මට උණුසුම් තේ කෝප්පයක් හෝ පානයක් අවශ්‍යයි.',
      ta: 'எனக்கு சூடான தேநீர் அல்லது பானம் வேண்டும்.',
    },
  },
  {
    id: 'food-soft',
    categoryId: 'food-drink',
    iconKey: 'spoon',
    speakable: true,
    labels: { en: 'Soft food only', si: 'මෘදු ආහාර පමණයි', ta: 'மென்மையான உணவு மட்டும்' },
    accessibleLabels: {
      en: 'Food and drink: I need soft or liquid food only',
      si: 'ආහාර සහ පාන: මට මෘදු ආහාර පමණක් අවශ්‍යයි',
      ta: 'உணவு & பானம்: எனக்கு மென்மையான உணவு மட்டுமே தேவை',
    },
    spokenPhrase: {
      en: 'I need soft or easy-to-swallow food only.',
      si: 'මට ගිලීමට පහසු මෘදු ආහාර පමණක් අවශ්‍යයි.',
      ta: 'எனக்கு விழுங்க எளிதான மென்மையான உணவு மட்டுமே தேவை.',
    },
  },
  {
    id: 'food-full',
    categoryId: 'food-drink',
    iconKey: 'check',
    speakable: true,
    labels: { en: 'I am full / Enough', si: 'මට ඇති', ta: 'போதும் / வயிறு நிரம்பியது' },
    accessibleLabels: {
      en: 'Food and drink: I have had enough food and drink',
      si: 'ආහාර සහ පාන: මට දැන් ඇති',
      ta: 'உணவு & பானம்: எனக்கு இப்போது போதும்',
    },
    spokenPhrase: {
      en: 'Thank you, I have had enough.',
      si: 'ස්තූතියි, මට දැන් ඇති.',
      ta: 'நன்றி, எனக்கு இப்போது போதும்.',
    },
  },
  {
    id: 'food-nausea',
    categoryId: 'food-drink',
    iconKey: 'no-food',
    speakable: true,
    labels: { en: 'Cannot eat right now', si: 'දැන් කෑමට බැහැ', ta: 'இப்போது சாப்பிட முடியாது' },
    accessibleLabels: {
      en: 'Food and drink: I do not feel well enough to eat',
      si: 'ආහාර සහ පාන: මට දැන් ආහාර ගැනීමට අපහසුයි',
      ta: 'உணவு & பானம்: என்னால் இப்போது சாப்பிட முடியாது',
    },
    spokenPhrase: {
      en: 'I cannot eat or drink right now.',
      si: 'මට මේ මොහොතේ කෑම හෝ බීම ගැනීමට අපහසුයි.',
      ta: 'என்னால் இப்போது சாப்பிடவோ குடிக்கவோ முடியாது.',
    },
  },

  // 3. Pain and discomfort
  {
    id: 'pain-i-have',
    categoryId: 'pain',
    iconKey: 'pain',
    speakable: true,
    labels: { en: 'I feel pain', si: 'මට වේදනාවක් දැනේ', ta: 'எனக்கு வலி உள்ளது' },
    accessibleLabels: {
      en: 'Pain and discomfort: I am feeling pain',
      si: 'වේදනා: මට වේදනාවක් දැනේ',
      ta: 'வலி: எனக்கு வலி உணர்கிறது',
    },
    spokenPhrase: {
      en: 'I am feeling pain',
      si: 'මට වේදනාවක් දැනේ',
      ta: 'எனக்கு வலி உணர்கிறது',
    },
  },
  {
    id: 'pain-head',
    categoryId: 'pain',
    iconKey: 'brain',
    speakable: true,
    labels: { en: 'Headache', si: 'හිසරදය', ta: 'தலைவலி' },
    accessibleLabels: {
      en: 'Pain and discomfort: Pain in my head',
      si: 'වේදනා: මගේ හිසේ වේදනාව',
      ta: 'வலி: என் தலையில் வலி',
    },
    spokenPhrase: {
      en: 'in my head.',
      si: 'මගේ හිසේ.',
      ta: 'என் தலையில்.',
    },
  },
  {
    id: 'pain-stomach',
    categoryId: 'pain',
    iconKey: 'stomach',
    speakable: true,
    labels: { en: 'Stomach ache', si: 'බඩේ වේදනාව', ta: 'வயிற்று வலி' },
    accessibleLabels: {
      en: 'Pain and discomfort: Pain in my stomach',
      si: 'වේදනා: මගේ බඩේ වේදනාව',
      ta: 'வலி: என் வயிற்றில் வலி',
    },
    spokenPhrase: {
      en: 'in my stomach.',
      si: 'මගේ බඩේ.',
      ta: 'என் வயிற்றில்.',
    },
  },
  {
    id: 'pain-dizzy',
    categoryId: 'pain',
    iconKey: 'dizzy',
    speakable: true,
    labels: { en: 'Dizzy / Lightheaded', si: 'කරකැවිල්ල', ta: 'தலைச்சுற்றல்' },
    accessibleLabels: {
      en: 'Pain and discomfort: I feel dizzy or lightheaded',
      si: 'වේදනා: මට කරකැවිල්ල දැනේ',
      ta: 'வலி: எனக்கு தலைச்சுற்றலாக உள்ளது',
    },
    spokenPhrase: {
      en: 'I feel dizzy and lightheaded.',
      si: 'මට කරකැවිල්ල දැනේ.',
      ta: 'எனக்கு தலைச்சுற்றலாக உள்ளது.',
    },
  },
  {
    id: 'pain-nausea',
    categoryId: 'pain',
    iconKey: 'nausea',
    speakable: true,
    labels: { en: 'Nausea / Feel sick', si: 'ඔක්කාරය', ta: 'குமட்டல்' },
    accessibleLabels: {
      en: 'Pain and discomfort: I feel nauseous',
      si: 'වේදනා: මට ඔක්කාරය දැනේ',
      ta: 'வலி: எனக்கு குமட்டலாக உள்ளது',
    },
    spokenPhrase: {
      en: 'I feel nauseous and sick to my stomach.',
      si: 'මට ඔක්කාරය දැනේ.',
      ta: 'எனக்கு குமட்டலாக உள்ளது.',
    },
  },
  {
    id: 'pain-worse',
    categoryId: 'pain',
    iconKey: 'trending-up',
    speakable: true,
    labels: { en: 'Getting worse', si: 'වැඩි වෙනවා', ta: 'அதிகரிக்கிறது' },
    accessibleLabels: {
      en: 'Pain and discomfort: My discomfort is getting worse',
      si: 'වේදනා: මගේ අපහසුතාව වැඩි වෙනවා',
      ta: 'வலி: என் அசௌகரியம் அதிகரிக்கிறது',
    },
    spokenPhrase: {
      en: 'My discomfort is getting worse.',
      si: 'මගේ වේදනාව වැඩි වෙමින් පවතී.',
      ta: 'என் வலி அதிகரித்துக் கொண்டிருக்கிறது.',
    },
  },

  // 4. Emotions
  {
    id: 'emo-okay',
    categoryId: 'emotions',
    iconKey: 'smile',
    speakable: true,
    labels: { en: 'I am okay', si: 'මට හොඳයි', ta: 'நான் நலமாக இருக்கிறேன்' },
    accessibleLabels: {
      en: 'Emotion: I am feeling okay',
      si: 'හැඟීම්: මට දැන් හොඳයි',
      ta: 'உணர்வு: நான் நலமாக உணர்கிறேன்',
    },
    spokenPhrase: {
      en: 'I am feeling okay.',
      si: 'මට දැන් හොඳයි.',
      ta: 'நான் நலமாக உணர்கிறேன்.',
    },
  },
  {
    id: 'emo-anxious',
    categoryId: 'emotions',
    iconKey: 'anxious',
    speakable: true,
    labels: { en: 'Anxious / Scared', si: 'බියක් / කනස්සල්ල', ta: 'பதட்டம் / பயம்' },
    accessibleLabels: {
      en: 'Emotion: I feel anxious or scared',
      si: 'හැඟීම්: මට බියක් හෝ කනස්සල්ලක් දැනේ',
      ta: 'உணர்வு: எனக்கு பதட்டமாக அல்லது பயமாக உள்ளது',
    },
    spokenPhrase: {
      en: 'I feel anxious and need calm support.',
      si: 'මට කනස්සල්ලක් දැනේ, කරුණාකර මා සමඟ රැඳෙන්න.',
      ta: 'எனக்கு பதட்டமாக உள்ளது, தயவுசெய்து அமைதியாக உதவுங்கள்.',
    },
  },
  {
    id: 'emo-sad',
    categoryId: 'emotions',
    iconKey: 'sad',
    speakable: true,
    labels: { en: 'Sad / Overwhelmed', si: 'දුකයි / පීඩාවයි', ta: 'சோகம் / மனம் பாரம்' },
    accessibleLabels: {
      en: 'Emotion: I feel sad or overwhelmed',
      si: 'හැඟීම්: මට දුකක් හෝ පීඩනයක් දැනේ',
      ta: 'உணர்வு: நான் சோகமாக உணர்கிறேன்',
    },
    spokenPhrase: {
      en: 'I feel sad and overwhelmed right now.',
      si: 'මට මේ මොහොතේ දුකක් සහ පීඩනයක් දැනේ.',
      ta: 'நான் இப்போது சோகமாக உணர்கிறேன்.',
    },
  },
  {
    id: 'emo-frustrated',
    categoryId: 'emotions',
    iconKey: 'frustrated',
    speakable: true,
    labels: { en: 'Frustrated', si: 'කලකිරීමෙන්', ta: 'விரக்தியாக உள்ளது' },
    accessibleLabels: {
      en: 'Emotion: I am frustrated trying to communicate',
      si: 'හැඟීම්: අදහස් ප්‍රකාශ කිරීමට අපහසු නිසා කලකිරීමක් දැනේ',
      ta: 'உணர்வு: என்னால் சரியாகத் தெரிவிக்க முடியாததால் விரக்தியாக உள்ளது',
    },
    spokenPhrase: {
      en: 'I am feeling frustrated. Please be patient with me.',
      si: 'මට අපහසුයි, කරුණාකර ඉවසීමෙන් සවන් දෙන්න.',
      ta: 'எனக்கு சிரமமாக உள்ளது, தயவுசெய்து பொறுமையாக இருங்கள்.',
    },
  },
  {
    id: 'emo-calm',
    categoryId: 'emotions',
    iconKey: 'calm',
    speakable: true,
    labels: { en: 'Better now', si: 'දැන් සුවයි', ta: 'இப்போது பரவாயில்லை' },
    accessibleLabels: {
      en: 'Emotion: I am feeling calmer and better now',
      si: 'හැඟීම්: මට දැන් සුවයක් දැනේ',
      ta: 'உணர்வு: இப்போது எனக்கு பரவாயில்லை',
    },
    spokenPhrase: {
      en: 'I am feeling calmer and better now.',
      si: 'මට දැන් සුවයක් සහ සැහැල්ලුවක් දැනේ.',
      ta: 'இப்போது எனக்கு அமைதியாகவும் நலமாகவும் உள்ளது.',
    },
  },
  {
    id: 'emo-quiet',
    categoryId: 'emotions',
    iconKey: 'quiet',
    speakable: true,
    labels: { en: 'Too noisy / Quiet please', si: 'ශබ්දය වැඩියි', ta: 'சத்தம் அதிகம் / அமைதி தேவை' },
    accessibleLabels: {
      en: 'Emotion: It is too noisy, I need quiet',
      si: 'හැඟීම්: ශබ්දය වැඩියි, කරුණාකර නිශ්ශබ්දතාව අවශ්‍යයි',
      ta: 'உணர்வு: சத்தம் அதிகமாக உள்ளது, அமைதி தேவை',
    },
    spokenPhrase: {
      en: 'It feels too noisy here. Please keep it quiet.',
      si: 'මෙතන ශබ්දය වැඩියි. කරුණාකර නිශ්ශබ්ද වන්න.',
      ta: 'இங்கே சத்தம் அதிகமாக உள்ளது. தயவுசெய்து அமைதியாக இருங்கள்.',
    },
  },

  // 5. Medical assistance
  {
    id: 'med-doctor',
    categoryId: 'medical-needs',
    iconKey: 'doctor',
    speakable: true,
    labels: { en: 'See a doctor', si: 'වෛද්‍යවරයා හමුවන්න', ta: 'மருத்துவரைப் பார்க்க' },
    accessibleLabels: {
      en: 'Medical assistance: I need to see a doctor',
      si: 'වෛද්‍ය සහාය: මට වෛද්‍යවරයෙකු හමුවීමට අවශ්‍යයි',
      ta: 'மருத்துவ உதவி: நான் மருத்துவரைப் பார்க்க வேண்டும்',
    },
    spokenPhrase: {
      en: 'I need to see a doctor.',
      si: 'මට වෛද්‍යවරයෙකු හමුවීමට අවශ්‍යයි.',
      ta: 'நான் மருத்துவரைப் பார்க்க வேண்டும்.',
    },
  },
  {
    id: 'med-nurse',
    categoryId: 'medical-needs',
    iconKey: 'nurse',
    speakable: true,
    labels: { en: 'Call the nurse', si: 'හෙදිය කැඳවන්න', ta: 'செவிலியரை அழைக்கவும்' },
    accessibleLabels: {
      en: 'Medical assistance: Please call the nurse',
      si: 'වෛද්‍ය සහාය: කරුණාකර හෙදිය කැඳවන්න',
      ta: 'மருத்துவ உதவி: தயவுசெய்து செவிலியரை அழைக்கவும்',
    },
    spokenPhrase: {
      en: 'Please call the nurse.',
      si: 'කරුණාකර හෙදිය කැඳවන්න.',
      ta: 'தயவுசெய்து செவிலியரை அழைக்கவும்.',
    },
  },
  {
    id: 'med-medicine',
    categoryId: 'medical-needs',
    iconKey: 'pill',
    speakable: true,
    labels: { en: 'My medication', si: 'මගේ ඖෂධ', ta: 'என் மருந்து' },
    accessibleLabels: {
      en: 'Medical assistance: I need my prescribed medication',
      si: 'වෛද්‍ය සහාය: මට මගේ ඖෂධ අවශ්‍යයි',
      ta: 'மருத்துவ உதவி: எனக்கு என் மருந்து தேவை',
    },
    spokenPhrase: {
      en: 'I need my prescribed medication.',
      si: 'මට මගේ ඖෂධ අවශ්‍යයි.',
      ta: 'எனக்கு என் மருந்து தேவை.',
    },
  },
  {
    id: 'med-allergy',
    categoryId: 'medical-needs',
    iconKey: 'allergy',
    speakable: true,
    labels: { en: 'I have an allergy', si: 'මට අසාත්මිකතාවයක් ඇත', ta: 'எனக்கு ஒவ்வாமை உள்ளது' },
    accessibleLabels: {
      en: 'Medical assistance: I have an allergy you should know about',
      si: 'වෛද්‍ය සහාය: මට අසාත්මිකතාවයක් ඇත',
      ta: 'மருத்துவ உதவி: எனக்கு ஒவ்வாமை உள்ளது',
    },
    spokenPhrase: {
      en: 'I have an allergy that I need to tell you about.',
      si: 'මට අසාත්මිකතාවයක් ඇති බව දැන්විය යුතුයි.',
      ta: 'எனக்கு ஒவ்வாமை உள்ளது என்பதைத் தெரிவிக்க வேண்டும்.',
    },
  },
  {
    id: 'med-oxygen',
    categoryId: 'medical-needs',
    iconKey: 'inhaler',
    speakable: true,
    labels: { en: 'Inhaler / Oxygen', si: 'ඉන්හේලරය / ඔක්සිජන්', ta: 'இன்ஹேலர் / ஆக்ஸிஜன்' },
    accessibleLabels: {
      en: 'Medical assistance: I need my inhaler or breathing support',
      si: 'වෛද්‍ය සහාය: මට මගේ ඉන්හේලරය හෝ ඔක්සිජන් අවශ්‍යයි',
      ta: 'மருத்துவ உதவி: எனக்கு இன்ஹேலர் அல்லது சுவாச உதவி தேவை',
    },
    spokenPhrase: {
      en: 'I need my inhaler or breathing support.',
      si: 'මට මගේ ඉන්හේලරය හෝ හුස්ම ගැනීමේ සහාය අවශ්‍යයි.',
      ta: 'எனக்கு என் இன்ஹேலர் அல்லது சுவாச உதவி தேவை.',
    },
  },
  {
    id: 'med-records',
    categoryId: 'medical-needs',
    iconKey: 'clipboard',
    speakable: true,
    labels: { en: 'Clinic book / Records', si: 'සායන පොත / වාර්තා', ta: 'மருத்துவக் குறிப்பேடு' },
    accessibleLabels: {
      en: 'Medical assistance: Please check my clinic book or medical records',
      si: 'වෛද්‍ය සහාය: කරුණාකර මගේ සායන පොත පරීක්ෂා කරන්න',
      ta: 'மருத்துவ உதவி: என் மருத்துவ அறிக்கைகளைப் பார்க்கவும்',
    },
    spokenPhrase: {
      en: 'Please look at my clinic book or medical notes.',
      si: 'කරුණාකර මගේ සායන පොත හෝ වෛද්‍ය වාර්තා බලන්න.',
      ta: 'தயவுசெய்து என் மருத்துவக் குறிப்பேட்டைப் பாருங்கள்.',
    },
  },

  // 6. Family
  {
    id: 'fam-call',
    categoryId: 'family',
    iconKey: 'family',
    speakable: true,
    labels: { en: 'Contact my family', si: 'පවුලේ අයට දන්වන්න', ta: 'குடும்பத்தைத் தொடர்பு கொள்ள' },
    accessibleLabels: {
      en: 'Family: Please contact my family member',
      si: 'පවුල: කරුණාකර මගේ පවුලේ අයට දන්වන්න',
      ta: 'குடும்பம்: தயவுசெய்து என் குடும்பத்தினருக்குத் தெரிவிக்கவும்',
    },
    spokenPhrase: {
      en: 'Please contact my family member.',
      si: 'කරුණාකර මගේ පවුලේ අයට දන්වන්න.',
      ta: 'தயவுசெய்து என் குடும்பத்தினருக்குத் தெரிவிக்கவும்.',
    },
  },
  {
    id: 'fam-mother',
    categoryId: 'family',
    iconKey: 'parent',
    speakable: true,
    labels: { en: 'Mother / Father', si: 'අම්මා / තාත්තා', ta: 'அம்மா / அப்பா' },
    accessibleLabels: {
      en: 'Family: I want my mother or father',
      si: 'පවුල: මට අම්මා හෝ තාත්තා අවශ්‍යයි',
      ta: 'குடும்பம்: எனக்கு அம்மா அல்லது அப்பா வேண்டும்',
    },
    spokenPhrase: {
      en: 'Please call my mother or father.',
      si: 'කරුණාකර මගේ අම්මාට හෝ තාත්තාට කතා කරන්න.',
      ta: 'தயவுசெய்து என் அம்மா அல்லது அப்பாவை அழைக்கவும்.',
    },
  },
  {
    id: 'fam-spouse',
    categoryId: 'family',
    iconKey: 'heart',
    speakable: true,
    labels: { en: 'Partner / Spouse', si: 'සැමියා / බිරිඳ', ta: 'துணைவர்' },
    accessibleLabels: {
      en: 'Family: Please bring my partner or spouse',
      si: 'පවුල: කරුණාකර මගේ සැමියා හෝ බිරිඳ කැඳවන්න',
      ta: 'குடும்பம்: என் துணைவரை அழைத்து வாருங்கள்',
    },
    spokenPhrase: {
      en: 'Please bring my partner or spouse.',
      si: 'කරුණාකර මගේ සැමියා හෝ බිරිඳ කැඳවන්න.',
      ta: 'தயவுசெய்து என் துணைவரை அழைக்கவும்.',
    },
  },
  {
    id: 'fam-caregiver',
    categoryId: 'family',
    iconKey: 'caregiver',
    speakable: true,
    labels: { en: 'My caregiver', si: 'මගේ රැකබලා ගන්නා', ta: 'என் பராமரிப்பாளர்' },
    accessibleLabels: {
      en: 'Family: My caregiver knows my routine',
      si: 'පවුල: මගේ රැකබලා ගන්නා අයට දන්වන්න',
      ta: 'குடும்பம்: என் பராமரிப்பாளரை அழைக்கவும்',
    },
    spokenPhrase: {
      en: 'Please speak with my caregiver.',
      si: 'කරුණාකර මගේ රැකබලා ගන්නා සමඟ කතා කරන්න.',
      ta: 'தயவுசெய்து என் பராமரிப்பாளருடன் பேசவும்.',
    },
  },
  {
    id: 'fam-stay',
    categoryId: 'family',
    iconKey: 'stay',
    speakable: true,
    labels: { en: 'Stay with me', si: 'මා සමඟ රැඳෙන්න', ta: 'என்னுடன் இருங்கள்' },
    accessibleLabels: {
      en: 'Family: Please stay here with me',
      si: 'පවුල: කරුණාකර මා සමඟ රැඳී සිටින්න',
      ta: 'குடும்பம்: தயவுசெய்து என்னுடன் இங்கே இருங்கள்',
    },
    spokenPhrase: {
      en: 'Please stay here with me.',
      si: 'කරුණාකර මා සමඟ මෙහි රැඳී සිටින්න.',
      ta: 'தயவுசெய்து என்னுடன் இங்கே இருங்கள்.',
    },
  },
  {
    id: 'fam-home',
    categoryId: 'family',
    iconKey: 'home',
    speakable: true,
    labels: { en: 'Want to go home', si: 'ගෙදර යාමට අවශ්‍යයි', ta: 'வீட்டிற்குச் செல்ல வேண்டும்' },
    accessibleLabels: {
      en: 'Family: I want to go home',
      si: 'පවුල: මට ගෙදර යාමට අවශ්‍යයි',
      ta: 'குடும்பம்: நான் வீட்டிற்குச் செல்ல விரும்புகிறேன்',
    },
    spokenPhrase: {
      en: 'When can I go home?',
      si: 'මට කවදා ගෙදර යා හැකිද?',
      ta: 'நான் எப்போது வீட்டிற்குச் செல்லலாம்?',
    },
  },

  // 7. Social communication
  {
    id: 'soc-hello',
    categoryId: 'social',
    iconKey: 'wave',
    speakable: true,
    labels: { en: 'Hello / Ayubowan', si: 'ආයුබෝවන්', ta: 'வணக்கம்' },
    accessibleLabels: {
      en: 'Social: Hello greeting',
      si: 'සමාජ: ආයුබෝවන්',
      ta: 'சமூக: வணக்கம்',
    },
    spokenPhrase: {
      en: 'Hello, nice to meet you.',
      si: 'ආයුබෝවන්.',
      ta: 'வணக்கம்.',
    },
  },
  {
    id: 'soc-yes',
    categoryId: 'social',
    iconKey: 'yes',
    speakable: true,
    labels: { en: 'Yes', si: 'ඔව්', ta: 'ஆம்' },
    accessibleLabels: {
      en: 'Social: Yes',
      si: 'සමාජ: ඔව්',
      ta: 'சமூக: ஆம்',
    },
    spokenPhrase: {
      en: 'Yes.',
      si: 'ඔව්.',
      ta: 'ஆம்.',
    },
  },
  {
    id: 'soc-no',
    categoryId: 'social',
    iconKey: 'no',
    speakable: true,
    labels: { en: 'No', si: 'නැත', ta: 'இல்லை' },
    accessibleLabels: {
      en: 'Social: No',
      si: 'සමාජ: නැත',
      ta: 'சமூக: இல்லை',
    },
    spokenPhrase: {
      en: 'No.',
      si: 'නැත.',
      ta: 'இல்லை.',
    },
  },
  {
    id: 'soc-thanks',
    categoryId: 'social',
    iconKey: 'thankyou',
    speakable: true,
    labels: { en: 'Thank you', si: 'ස්තූතියි', ta: 'நன்றி' },
    accessibleLabels: {
      en: 'Social: Thank you very much',
      si: 'සමාජ: බොහොම ස්තූතියි',
      ta: 'சமூக: மிக்க நன்றி',
    },
    spokenPhrase: {
      en: 'Thank you very much.',
      si: 'බොහොම ස්තූතියි.',
      ta: 'மிக்க நன்றி.',
    },
  },
  {
    id: 'soc-slowly',
    categoryId: 'social',
    iconKey: 'help',
    speakable: true,
    labels: { en: 'Speak slowly please', si: 'සෙමින් කතා කරන්න', ta: 'மெதுவாகப் பேசுங்கள்' },
    accessibleLabels: {
      en: 'Social: Please speak slowly and clearly',
      si: 'සමාජ: කරුණාකර සෙමින් පැහැදිලිව කතා කරන්න',
      ta: 'சமூக: தயவுசெய்து மெதுவாகவும் தெளிவாகவும் பேசுங்கள்',
    },
    spokenPhrase: {
      en: 'Please speak slowly and repeat that.',
      si: 'කරුණාකර සෙමින් නැවත පැහැදිලි කරන්න.',
      ta: 'தயவுசெய்து மெதுவாக மீண்டும் சொல்லுங்கள்.',
    },
  },
  {
    id: 'soc-wait',
    categoryId: 'social',
    iconKey: 'clock',
    speakable: true,
    labels: { en: 'Please wait', si: 'මොහොතක් රැඳෙන්න', ta: 'காத்திருக்கவும்' },
    accessibleLabels: {
      en: 'Social: Please wait a moment while I type or select',
      si: 'සමාජ: මම පණිවිඩය සකසන තුරු මොහොතක් රැඳෙන්න',
      ta: 'சமூக: நான் செய்தியைத் தயார் செய்யும் வரை சிறிது காத்திருக்கவும்',
    },
    spokenPhrase: {
      en: 'Please wait a moment while I prepare my message.',
      si: 'මම පණිවිඩය සකසන තුරු මොහොතක් රැඳෙන්න.',
      ta: 'நான் செய்தியைத் தயார் செய்யும் வரை சிறிது காத்திருக்கவும்.',
    },
  },

  // 8. Emergency
  {
    id: 'em-help-now',
    categoryId: 'emergency',
    iconKey: 'siren',
    urgent: true,
    speakable: true,
    labels: { en: 'Urgent help', si: 'හදිසි උදව් අවශ්‍යයි', ta: 'அவசர உதவி தேவை' },
    accessibleLabels: {
      en: 'Emergency: I need urgent help right now',
      si: 'හදිසි: මට දැන්ම හදිසි උදව් අවශ්‍යයි',
      ta: 'அவசரம்: எனக்கு உடனடியாக அவசர உதவி தேவை',
    },
    spokenPhrase: {
      en: 'I need urgent help right now.',
      si: 'මට දැන්ම හදිසි උදව් අවශ්‍යයි.',
      ta: 'எனக்கு உடனடியாக அவசர உதவி தேவை.',
    },
  },
  {
    id: 'em-cant-breathe',
    categoryId: 'emergency',
    iconKey: 'wind',
    urgent: true,
    speakable: true,
    labels: { en: 'Hard to breathe', si: 'හුස්ම ගැනීමට අපහසුයි', ta: 'மூச்சு விட சிரமம்' },
    accessibleLabels: {
      en: 'Emergency: I am having difficulty breathing',
      si: 'හදිසි: මට හුස්ම ගැනීමට අපහසුයි',
      ta: 'அவசரம்: எனக்கு மூச்சு விடுவதில் சிரமம் உள்ளது',
    },
    spokenPhrase: {
      en: 'I am having difficulty breathing.',
      si: 'මට හුස්ම ගැනීමට අපහසුයි.',
      ta: 'எனக்கு மூச்சு விடுவதில் சிரமம் உள்ளது.',
    },
  },
  {
    id: 'em-call-1990',
    categoryId: 'emergency',
    iconKey: 'phone',
    urgent: true,
    speakable: true,
    labels: { en: 'Call 1990 Ambulance', si: '1990 ගිලන් රථය අමතන්න', ta: '1990 ஆம்புலன்ஸ் அழைக்கவும்' },
    accessibleLabels: {
      en: 'Emergency: Please call 1990 emergency ambulance immediately',
      si: 'හදිසි: කරුණාකර වහාම 1990 ගිලන් රථය අමතන්න',
      ta: 'அவசரம்: தயவுசெய்து உடனடியாக 1990 ஆம்புலன்ஸை அழைக்கவும்',
    },
    spokenPhrase: {
      en: 'Please call an ambulance immediately.',
      si: 'කරුණාකර වහාම ගිලන් රථයක් අමතන්න.',
      ta: 'தயவுசெய்து உடனடியாக ஆம்புலன்ஸை அழைக்கவும்.',
    },
  },
  {
    id: 'em-chest-tight',
    categoryId: 'emergency',
    iconKey: 'heart-pulse',
    urgent: true,
    speakable: true,
    labels: { en: 'Chest tightness', si: 'පපුවේ තද ගතිය', ta: 'மார்பு இறுக்கம்' },
    accessibleLabels: {
      en: 'Emergency: I feel tightness or pressure in my chest',
      si: 'හදිසි: මගේ පපුවේ තද ගතියක් දැනේ',
      ta: 'அவசரம்: என் மார்பில் இறுக்கம் உணர்கிறேன்',
    },
    spokenPhrase: {
      en: 'I feel tightness in my chest.',
      si: 'මගේ පපුවේ තද ගතියක් දැනේ.',
      ta: 'என் மார்பில் இறுக்கம் உணர்கிறேன்.',
    },
  },
  {
    id: 'em-falling',
    categoryId: 'emergency',
    iconKey: 'fall',
    urgent: true,
    speakable: true,
    labels: { en: 'About to faint / Fall', si: 'ක්ලාන්ත ගතියක් දැනේ', ta: 'மயக்கம் வருகிறது' },
    accessibleLabels: {
      en: 'Emergency: I feel like I might faint or fall',
      si: 'හදිසි: මට ක්ලාන්ත ගතියක් දැනේ',
      ta: 'அவசரம்: எனக்கு மயக்கம் வருவது போல் உள்ளது',
    },
    spokenPhrase: {
      en: 'I feel faint. Please help support me.',
      si: 'මට ක්ලාන්ත ගතියක් දැනේ. කරුණාකර මට අල්ලා ගැනීමට උදව් කරන්න.',
      ta: 'எனக்கு மயக்கமாக உள்ளது. தயவுசெய்து என்னைப் பிடித்துக் கொள்ளுங்கள்.',
    },
  },
  {
    id: 'em-bleeding',
    categoryId: 'emergency',
    iconKey: 'bleeding',
    urgent: true,
    speakable: true,
    labels: { en: 'Bleeding / Injury', si: 'ලේ ගැලීමක් / තුවාලයක්', ta: 'இரத்தப்போக்கு / காயம்' },
    accessibleLabels: {
      en: 'Emergency: I have bleeding or an injury that needs care',
      si: 'හදිසි: මට ලේ ගැලීමක් හෝ තුවාලයක් ඇත',
      ta: 'அவசரம்: எனக்கு இரத்தப்போக்கு அல்லது காயம் உள்ளது',
    },
    spokenPhrase: {
      en: 'I have bleeding or an injury and need immediate help.',
      si: 'මට ලේ ගැලීමක් හෝ තුවාලයක් ඇත, වහාම උදව් අවශ්‍යයි.',
      ta: 'எனக்கு இரத்தப்போக்கு அல்லது காயம் உள்ளது, உடனடி உதவி தேவை.',
    },
  },
];

export interface BodyMapRegion {
  id: string;
  view: 'both' | 'front' | 'back';
  labels: Record<LanguageCode, string>;
  clinicalArea: string;
}

export const BODY_MAP_REGIONS: BodyMapRegion[] = [
  {
    id: 'head-forehead',
    view: 'front',
    labels: { en: 'Head & Forehead', si: 'හිස සහ නළල', ta: 'தலை & நெற்றி' },
    clinicalArea: 'Frontal / Cranial',
  },
  {
    id: 'face-throat',
    view: 'front',
    labels: { en: 'Face, Eyes & Throat', si: 'මුහුණ, ඇස් සහ උගුර', ta: 'முகம், கண்கள் & தொண்டை' },
    clinicalArea: 'Facial / Pharyngeal',
  },
  {
    id: 'neck-front',
    view: 'front',
    labels: { en: 'Front Neck', si: 'බෙල්ල ඉදිරිපස', ta: 'முன் கழுத்து' },
    clinicalArea: 'Anterior Cervical',
  },
  {
    id: 'thorax',
    view: 'front',
    labels: { en: 'Chest / Thorax', si: 'පපුව', ta: 'மார்பு' },
    clinicalArea: 'Thoracic Cavity',
  },
  {
    id: 'upper-abdomen',
    view: 'front',
    labels: { en: 'Upper Abdomen / Stomach', si: 'උඩු උදරය / ආමාශය', ta: 'மேல் வயிறு' },
    clinicalArea: 'Epigastric / Upper Quadrants',
  },
  {
    id: 'pelvis',
    view: 'front',
    labels: { en: 'Lower Abdomen / Pelvis', si: 'යටි උදරය / ශ්‍රෝණිය', ta: 'கீழ் வயிறு / இடுப்பு' },
    clinicalArea: 'Pelvic / Suprapubic',
  },
  {
    id: 'upper-left',
    view: 'both',
    labels: { en: 'Left Shoulder & Arm', si: 'වම් උරහිස සහ අත', ta: 'இடது தோள் & கை' },
    clinicalArea: 'Left Upper Limb',
  },
  {
    id: 'upper-right',
    view: 'both',
    labels: { en: 'Right Shoulder & Arm', si: 'දකුණු උරහිස සහ අත', ta: 'வலது தோள் & கை' },
    clinicalArea: 'Right Upper Limb',
  },
  {
    id: 'hand-left',
    view: 'both',
    labels: { en: 'Left Hand & Wrist', si: 'වම් අත සහ මැණික් කටුව', ta: 'இடது கை & மணிக்கட்டு' },
    clinicalArea: 'Left Wrist / Hand',
  },
  {
    id: 'hand-right',
    view: 'both',
    labels: { en: 'Right Hand & Wrist', si: 'දකුණු අත සහ මැණික් කටුව', ta: 'வலது கை & மணிக்கட்டு' },
    clinicalArea: 'Right Wrist / Hand',
  },
  {
    id: 'lower-left',
    view: 'both',
    labels: { en: 'Left Leg & Knee', si: 'වම් කකුල සහ දණහිස', ta: 'இடது கால் & முழங்கால்' },
    clinicalArea: 'Left Lower Limb',
  },
  {
    id: 'lower-right',
    view: 'both',
    labels: { en: 'Right Leg & Knee', si: 'දකුණු කකුල සහ දණහිස', ta: 'வலது கால் & முழங்கால்' },
    clinicalArea: 'Right Lower Limb',
  },
  {
    id: 'feet-ankles',
    view: 'both',
    labels: { en: 'Ankles & Feet', si: 'වළලුකර සහ පාද', ta: 'கணுக்கால் & பாதம்' },
    clinicalArea: 'Ankle / Pedal Region',
  },
  {
    id: 'back-head-neck',
    view: 'back',
    labels: { en: 'Back of Head & Neck', si: 'හිස පිටුපස සහ බෙල්ල', ta: 'பின் தலை & கழுத்து' },
    clinicalArea: 'Occipital / Posterior Cervical',
  },
  {
    id: 'upper-back',
    view: 'back',
    labels: { en: 'Upper Back & Shoulders', si: 'උඩු පිටුපස සහ උරහිස්', ta: 'மேல் முதுகு & தோள்பட்டை' },
    clinicalArea: 'Scapular / Thoracic Spine',
  },
  {
    id: 'lower-back',
    view: 'back',
    labels: { en: 'Lower Back / Spine', si: 'යටි පිටුපස / කොඳු ඇට පෙළ', ta: 'கீழ் முதுகு / முதுகெலும்பு' },
    clinicalArea: 'Lumbar Region',
  },
  {
    id: 'hips-glutes',
    view: 'back',
    labels: { en: 'Hips / Posterior Pelvis', si: 'උකුල පිටුපස', ta: 'பின்புற இடுப்பு' },
    clinicalArea: 'Gluteal / Sacral Region',
  },
];

export interface SymptomDescriptor {
  id: string;
  labels: Record<LanguageCode, string>;
}

export const SYMPTOM_DESCRIPTORS: SymptomDescriptor[] = [
  { id: 'sharp', labels: { en: 'Sharp', si: 'තියුණු', ta: 'கூர்மையான' } },
  { id: 'dull', labels: { en: 'Dull ache', si: 'මඳ වේදනාව', ta: 'மந்தமான' } },
  { id: 'throbbing', labels: { en: 'Throbbing', si: 'ගැහෙන වේදනාව', ta: 'துடிக்கும் வலி' } },
  { id: 'burning', labels: { en: 'Burning', si: 'දැවිල්ල', ta: 'எரிச்சல்' } },
  { id: 'tightness', labels: { en: 'Tightness / Pressure', si: 'තද ගතිය / පීඩනය', ta: 'இறுக்கம் / அழுத்தம்' } },
  { id: 'cramping', labels: { en: 'Cramping', si: 'පේශි ඇදීම', ta: 'பிடிப்பு' } },
  { id: 'numbness', labels: { en: 'Numbness / Tingling', si: 'හිරිවැටීම', ta: 'மரத்துப்போதல்' } },
  { id: 'swelling', labels: { en: 'Swelling / Tenderness', si: 'ඉදිමීම', ta: 'வீக்கம்' } },
];

export const BODY_MAP_ONSET_OPTIONS: Array<{
  id: 'just-started' | 'hours' | 'days' | 'ongoing';
  labels: Record<LanguageCode, string>;
}> = [
  { id: 'just-started', labels: { en: 'Just started', si: 'දැන් ආරම්භ විය', ta: 'இப்போது தொடங்கியது' } },
  { id: 'hours', labels: { en: 'Today (hours)', si: 'අද පැය කිහිපයක සිට', ta: 'இன்று சில மணிநேரமாக' } },
  { id: 'days', labels: { en: '1–3 days', si: 'දින 1–3 ක සිට', ta: '1–3 நாட்களாக' } },
  { id: 'ongoing', labels: { en: 'Ongoing / Chronic', si: 'දිගු කාලීනව', ta: 'தொடர்ச்சியாக' } },
];

export const QUICK_MODIFIER_TILES: AacTile[] = [
  {
    id: 'mod-please',
    categoryId: 'social',
    iconKey: 'heart',
    speakable: true,
    labels: { en: 'Please', si: 'කරුණාකර', ta: 'தயவுசெய்து' },
    spokenPhrase: { en: 'Please', si: 'කරුණාකර', ta: 'தயவுசெய்து' },
  },
  {
    id: 'mod-i-need',
    categoryId: 'basic-needs',
    iconKey: 'help',
    speakable: true,
    labels: { en: 'I need', si: 'මට අවශ්‍යයි', ta: 'எனக்கு தேவை' },
    spokenPhrase: { en: 'I need', si: 'මට අවශ්‍යයි', ta: 'எனக்கு தேவை' },
  },
  {
    id: 'mod-not',
    categoryId: 'social',
    iconKey: 'no',
    speakable: true,
    labels: { en: 'Not', si: 'නැත', ta: 'இல்லை' },
    spokenPhrase: { en: 'not', si: 'නොවේ', ta: 'இல்லை' },
  },
  {
    id: 'mod-more',
    categoryId: 'basic-needs',
    iconKey: 'check',
    speakable: true,
    labels: { en: 'More', si: 'තව', ta: 'மேலும்' },
    spokenPhrase: { en: 'more', si: 'තව ටිකක්', ta: 'மேலும்' },
  },
  {
    id: 'mod-now',
    categoryId: 'emergency',
    iconKey: 'clock',
    speakable: true,
    labels: { en: 'Now', si: 'දැන්', ta: 'இப்போது' },
    spokenPhrase: { en: 'right now', si: 'දැන්ම', ta: 'இப்போதே' },
  },
  {
    id: 'mod-where',
    categoryId: 'social',
    iconKey: 'message',
    speakable: true,
    labels: { en: 'When / How long?', si: 'කවදාද / කොපමණ වේලාවක්ද?', ta: 'எப்போது / எவ்வளவு நேரம்?' },
    spokenPhrase: { en: 'When?', si: 'කවදාද?', ta: 'எப்போது?' },
  },
];

