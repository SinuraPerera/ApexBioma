import {
  CURATED_KNOWLEDGE_ENTRIES,
  CURATED_SOURCES,
  getCuratedSourceById,
  type CuratedDiagramSuggestion,
  type CuratedKnowledgeEntry,
  type CuratedSourceRecord,
  type CuratedSourceReviewStatus,
  type TutorModeId,
} from '../data/knowledgeRepository';
import { ANATOMICAL_STRUCTURES } from '../data/anatomyStructures';
import { BIOLOGY_LESSONS, BIOLOGY_TOPICS } from '../data/biologyData';
import {
  ACADEMY_MODULES,
  ACADEMY_QUESTIONS,
  ACADEMY_SRS_CARDS,
  ANATOMY_LABELLING_CHALLENGES,
} from '../data/academyData';
import type { AnatomicalStructureRecord } from './anatomyLogic';

export type JeevaMindLanguage = 'en' | 'si' | 'ta';
export type JeevaMindLevel = 'beginner' | 'undergraduate' | 'medical-student';
export type PedagogicalStyleId =
  | 'balanced'
  | 'step-by-step'
  | 'compare-contrast'
  | 'terminology-roots'
  | 'exam-prep';

export interface PedagogicalStyleDefinition {
  id: PedagogicalStyleId;
  labels: Record<JeevaMindLanguage, string>;
  directive: string;
}

export const PEDAGOGICAL_STYLES: PedagogicalStyleDefinition[] = [
  {
    id: 'balanced',
    labels: { en: 'Balanced Tutor', si: 'සමබර ගුරු', ta: 'சமநிலை வழிகாட்டி' },
    directive: 'Provide a clear synthesis balancing concept overview, mechanism steps, terminology, and self-check practice.',
  },
  {
    id: 'step-by-step',
    labels: { en: 'Step-by-Step', si: 'පියවරෙන් පියවර', ta: 'படிப்படியாக' },
    directive: 'Prioritize sequential physiological, anatomical, or biochemical cascades in numbered cause-and-effect steps.',
  },
  {
    id: 'compare-contrast',
    labels: { en: 'Compare & Contrast', si: 'සංසන්දනය', ta: 'ஒப்பீடு' },
    directive: 'Contrast key structures, pathways, or tissue/organism differences systematically, highlighting distinguishing criteria.',
  },
  {
    id: 'terminology-roots',
    labels: { en: 'Roots & Terms', si: 'පාරිභාෂික පද', ta: 'கலைச்சொற்கள்' },
    directive: 'Emphasize Greek/Latin anatomical roots, Terminologia Anatomica / FMA nomenclature, and accurate Sinhala/Tamil equivalents.',
  },
  {
    id: 'exam-prep',
    labels: { en: 'Exam & Quiz Prep', si: 'විභාග සූදානම', ta: 'தேர்வுப் பயிற்சி' },
    directive: 'Highlight high-yield conceptual distinctions, common misconceptions, and a rigorous diagnostic practice check.',
  },
];

export interface TutorModeDefinition {
  id: TutorModeId;
  categoryGroup: 'Human & Medical Sciences' | 'Cellular & Molecular' | 'Organismal & Environmental' | 'Cross-System';
  labels: Record<JeevaMindLanguage, string>;
  shortDesc: string;
  relatedModulePath: string;
  starterPrompts: Record<JeevaMindLanguage, string[]>;
}

export const TUTOR_MODES: TutorModeDefinition[] = [
  {
    id: 'human-anatomy',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Human Anatomy Tutor',
      si: 'මානව ව්‍යුහ විද්‍යා ගුරු',
      ta: 'மனித உடற்கூற்றியல் வழிகாட்டி',
    },
    shortDesc: 'Regional & systemic relationships, FMA nomenclature, vasculature, and innervation.',
    relatedModulePath: '/anatomy/explorer',
    starterPrompts: {
      en: [
        'Explain the anatomical relations, blood supply, and pericardial layers of the heart.',
        'How are the cranial fossae organized inside the skull?',
      ],
      si: [
        'හෘදයේ ව්‍යුහ විද්‍යාත්මක පිහිටීම, රුධිර සැපයුම සහ පෙරිකාඩියල් ස්ථර පැහැදිලි කරන්න.',
        'හිස්කබලේ අභ්‍යන්තර කුහර (cranial fossae) සකස් වී ඇති ආකාරය කුමක්ද?',
      ],
      ta: [
        'இதயத்தின் உடற்கூற்றியல் அமைவிடம், இரத்த ஓட்டம் மற்றும் பெரிகார்டியம் அடுக்குகளை விளக்கவும்.',
        'மண்டையோட்டின் உள் குழிகள் (cranial fossae) எவ்வாறு அமைந்துள்ளன?',
      ],
    },
  },
  {
    id: 'human-physiology',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Human Physiology Tutor',
      si: 'මානව භෞතවේද ගුරු',
      ta: 'மனித உடலியல் வழிகாட்டி',
    },
    shortDesc: 'Homeostasis, cardiac cycle, Bohr effect, renal filtration, and membrane excitability.',
    relatedModulePath: '/biology/physiology',
    starterPrompts: {
      en: [
        'Explain the Bohr effect and why active muscles receive more oxygen.',
        'How does glomerular filtration differ from tubular reabsorption in a nephron?',
      ],
      si: [
        'බෝර් ආචරණය (Bohr effect) සහ ක්‍රියාකාරී පේශිවලට වැඩි ඔක්සිජන් ලැබෙන ආකාරය පැහැදිලි කරන්න.',
        'වකුගඩු නෙෆ්‍රෝනයක ග්ලෝමෙරුලර් පෙරීම සහ නාලිකා නැවත අවශෝෂණය වෙනස් වන්නේ කෙසේද?',
      ],
      ta: [
        'போர் விளைவு (Bohr effect) மற்றும் சுறுசுறுப்பான தசைகளுக்கு அதிக ஆக்ஸிஜன் எவ்வாறு கிடைக்கிறது என்பதை விளக்கவும்.',
        'நெஃப்ரானில் குளோமருலர் வடிகட்டுதல் மற்றும் குழாய் மீள்உறிஞ்சுதல் எவ்வாறு வேறுபடுகின்றன?',
      ],
    },
  },
  {
    id: 'cell-biology',
    categoryGroup: 'Cellular & Molecular',
    labels: {
      en: 'Cell Biology Tutor',
      si: 'සෛල ජීව විද්‍යා ගුරු',
      ta: 'செல் உயிரியல் வழிகாட்டி',
    },
    shortDesc: 'Eukaryotic organelles, phospholipid bilayers, vesicular trafficking, and cell division.',
    relatedModulePath: '/biology/cell-biology',
    starterPrompts: {
      en: [
        'Trace how a secreted protein moves from the rough ER through the Golgi apparatus.',
        'Why do mitochondrial cristae increase ATP synthesis capacity?',
      ],
      si: [
        'රළු අන්තර්ප්ලාස්මීය ජාලිකාවේ සිට ගොල්ගි උපකරණය හරහා ප්‍රෝටීනයක් පිටතට යවන පියවර පැහැදිලි කරන්න.',
        'මයිටොකොන්ඩ්‍රියා ක්‍රිස්ටේ මගින් ATP නිෂ්පාදනය වැඩි කරන්නේ ඇයි?',
      ],
      ta: [
        'கரடுமுரடான எண்டோபிளாஸ்மிக் ரெட்டிகுலத்திலிருந்து கோல்கை உறுப்பு வழியாக புரதம் எவ்வாறு கடத்தப்படுகிறது?',
        'மைட்டோகாண்ட்ரியா கிறிஸ்டே மடிப்புகள் ATP உற்பத்தியை ஏன் அதிகரிக்கின்றன?',
      ],
    },
  },
  {
    id: 'genetics',
    categoryGroup: 'Cellular & Molecular',
    labels: {
      en: 'Genetics Tutor',
      si: 'ජාන විද්‍යා ගුරු',
      ta: 'மரபியல் வழிகாட்டி',
    },
    shortDesc: 'DNA replication, central dogma, Chargaff ratios, and Mendelian inheritance.',
    relatedModulePath: '/biology/genetics',
    starterPrompts: {
      en: [
        'Explain why DNA strands are antiparallel and how G-C pairs differ from A-T pairs.',
        'How does an X-linked recessive trait inherit differently from autosomal recessive traits?',
      ],
      si: [
        'DNA දාම ප්‍රති-සමාන්තර (antiparallel) වන්නේ ඇයි සහ G-C හා A-T යුගල අතර වෙනස කුමක්ද?',
        'X-බද්ධ නිලීන (X-linked recessive) ලක්ෂණයක් උරුම වීම අලිංග නිලීන උරුමයෙන් වෙනස් වන්නේ කෙසේද?',
      ],
      ta: [
        'DNA இழைகள் ஏன் எதிர்-இணையாக (antiparallel) உள்ளன மற்றும் G-C இணை A-T இணையிலிருந்து எவ்வாறு வேறுபடுகிறது?',
        'X-குரோமோசோம் ஒடுங்கு பண்பு எவ்வாறு ஆட்டோசோமல் ஒடுங்கு பண்பிலிருந்து வேறுபட்டு மரபுரிமையாகிறது?',
      ],
    },
  },
  {
    id: 'molecular-biology',
    categoryGroup: 'Cellular & Molecular',
    labels: {
      en: 'Molecular Biology Tutor',
      si: 'අණුක ජීව විද්‍යා ගුරු',
      ta: 'மூலக்கூறு உயிரியல் வழிகாட்டி',
    },
    shortDesc: 'RNA polymerase II transcription, spliceosome exon splicing, and ribosomal translation.',
    relatedModulePath: '/biology/molecular-biology',
    starterPrompts: {
      en: [
        'How do 5′ capping, intron splicing, and poly-A tailing prepare eukaryotic mRNA for translation?',
        'Explain how alternative splicing produces multiple protein isoforms from one gene.',
      ],
      si: [
        '5′ cap, intron splicing සහ poly-A tail මගින් eukaryotic mRNA පරිවර්තනයට සූදානම් කරන්නේ කෙසේද?',
        'විකල්ප ස්ප්ලයිසින් (alternative splicing) මගින් එක් ජානයකින් ප්‍රෝටීන් වර්ග කිහිපයක් සාදන්නේ කෙසේද?',
      ],
      ta: [
        '5′ கேப், இன்ட்ரான் நீக்கம் மற்றும் பாலி-A வால் ஆகியவை எவ்வாறு mRNA-ஐ மொழிபெயர்ப்பிற்கு தயார்படுத்துகின்றன?',
        'மாற்று இணைப்பு (alternative splicing) எவ்வாறு ஒரு மரபணுவிலிருந்து பல புரதங்களை உருவாக்குகிறது?',
      ],
    },
  },
  {
    id: 'microbiology',
    categoryGroup: 'Cellular & Molecular',
    labels: {
      en: 'Microbiology Tutor',
      si: 'ක්ෂුද්‍ර ජීව විද්‍යා ගුරු',
      ta: 'நுண்ணுயிரியல் வழிகாட்டி',
    },
    shortDesc: 'Gram-positive vs. Gram-negative envelopes, viral cycles, and antimicrobial stewardship.',
    relatedModulePath: '/biology/microbiology',
    starterPrompts: {
      en: [
        'Compare Gram-positive peptidoglycan walls with Gram-negative outer membranes.',
        'Why are antibacterial antibiotics ineffective against viral replication?',
      ],
      si: [
        'ග්‍රෑම්-ධන බැක්ටීරියා පෙප්ටිඩොග්ලයිකෑන් බිත්තිය සහ ග්‍රෑම්-ඍණ බාහිර පටලය සසඳන්න.',
        'වෛරස් ආසාදන සඳහා ප්‍රතිජීවක (antibiotics) ක්‍රියා නොකරන්නේ ඇයි?',
      ],
      ta: [
        'கிராம்-நேர்மறை பெப்டிடோகிளைக்கான் சுவரை கிராம்-எதிர்மறை வெளிப்புற சவ்வுடன் ஒப்பிடவும்.',
        'வைரஸ் பெருக்கத்திற்கு எதிராக பாக்டீரியா நுண்ணுயிர் எதிர்ப்பிகள் ஏன் செயல்படுவதில்லை?',
      ],
    },
  },
  {
    id: 'biochemistry',
    categoryGroup: 'Cellular & Molecular',
    labels: {
      en: 'Biochemistry Tutor',
      si: 'ජෛව රසායන විද්‍යා ගුරු',
      ta: 'உயிர்வேதியியல் வழிகாட்டி',
    },
    shortDesc: 'Enzyme kinetics (Km/Vmax), metabolic pathways, glycolysis, and allosteric control.',
    relatedModulePath: '/biology/biochemistry',
    starterPrompts: {
      en: [
        'Contrast how competitive and noncompetitive inhibitors change Km and Vmax.',
        'Summarize the regulatory role of PFK-1 in glycolysis.',
      ],
      si: [
        'තරඟකාරී සහ තරඟකාරී නොවන එන්සයිම නිෂේධක Km සහ Vmax වෙනස් කරන ආකාරය පැහැදිලි කරන්න.',
        'ග්ලයිකොලිසියේදී PFK-1 එන්සයිමයේ නියාමන කාර්යභාරය සාරාංශ කරන්න.',
      ],
      ta: [
        'போட்டி மற்றும் போட்டி அல்லாத நொதித் தடுப்பான்கள் Km மற்றும் Vmax-ஐ எவ்வாறு மாற்றுகின்றன என்பதை ஒப்பிடவும்.',
        'கிளைகோலிசிஸில் PFK-1 நொதியின் ஒழுங்குமுறைப் பங்கை விளக்கவும்.',
      ],
    },
  },
  {
    id: 'histology',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Histology Tutor',
      si: 'පටක විද්‍යා ගුරු',
      ta: 'திசுவியல் வழிகாட்டி',
    },
    shortDesc: 'Epithelial, connective, muscular, and nervous tissue microanatomy and staining.',
    relatedModulePath: '/biology/histology',
    starterPrompts: {
      en: [
        'How do cardiomyocytes differ histologically from skeletal and smooth muscle cells?',
        'Explain why pseudostratified columnar epithelium looks layered under a microscope.',
      ],
      si: [
        'හෘද පේශි සෛල (cardiomyocytes) කංකාල හා සිනිඳු පේශි සෛලවලින් පටක විද්‍යාත්මකව වෙනස් වන්නේ කෙසේද?',
        'ව්‍යාජ-ස්ථරීභූත ස්ථම්භාකාර අපිච්ඡදය අන්වීක්ෂයෙන් ස්ථර කිහිපයක් සේ පෙනෙන්නේ ඇයි?',
      ],
      ta: [
        'இதய தசை செல்கள் எலும்பு மற்றும் மென்மையான தசை செல்களிலிருந்து திசுவியல் ரீதியாக எவ்வாறு வேறுபடுகின்றன?',
        'போலி-அடுக்கு தூண் எபீதீலியம் நுண்ணோக்கியில் பல அடுக்குகளாகத் தோன்றுவது ஏன்?',
      ],
    },
  },
  {
    id: 'immunology',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Immunology Tutor',
      si: 'ප්‍රතිශක්ති විද්‍යා ගුරු',
      ta: 'நோயெதிர்ப்பியல் வழிகாட்டி',
    },
    shortDesc: 'Innate vs. adaptive immunity, MHC I/II presentation, and immunoglobulin classes.',
    relatedModulePath: '/biology/immunology',
    starterPrompts: {
      en: [
        'Contrast MHC Class I and MHC Class II antigen presentation pathways.',
        'Explain the difference between IgM primary responses and IgG memory responses.',
      ],
      si: [
        'MHC පන්ති I සහ MHC පන්ති II ප්‍රතිදේහජනක ඉදිරිපත් කිරීමේ මාර්ග සසඳන්න.',
        'ප්‍රාථමික IgM ප්‍රතිචාරය සහ ද්විතීයික IgG මතක ප්‍රතිචාරය අතර වෙනස පැහැදිලි කරන්න.',
      ],
      ta: [
        'MHC வகை I மற்றும் MHC வகை II ஆன்டிஜென் வழங்கல் பாதைகளை ஒப்பிடவும்.',
        'முதன்மை IgM எதிர்வினைக்கும் IgG நினைவக எதிர்வினைக்கும் உள்ள வேறுபாட்டை விளக்கவும்.',
      ],
    },
  },
  {
    id: 'pathology',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Pathology Education Tutor',
      si: 'ව්‍යාධිවේද අධ්‍යාපන ගුරු',
      ta: 'நோயியல் கல்வி வழிகாட்டி',
    },
    shortDesc: 'Cellular adaptation, acute inflammation cascade, apoptosis vs. necrosis.',
    relatedModulePath: '/biology/pathology',
    starterPrompts: {
      en: [
        'Compare cellular hypertrophy, hyperplasia, and metaplasia with educational examples.',
        'Contrast programmed apoptosis against accidental cell necrosis.',
      ],
      si: [
        'සෛලීය අතිවර්ධනය (hypertrophy), බහුගුණනය (hyperplasia) සහ metaplasia උදාහරණ සහිතව සසඳන්න.',
        'ක්‍රමලේඛිත ඇපොප්ටෝසිස් සහ නෙක්‍රෝසිස් අතර වෙනස පැහැදිලි කරන්න.',
      ],
      ta: [
        'செல் மிகைவளர்ச்சி (hypertrophy), எண்ணிக்கை பெருக்கம் (hyperplasia) மற்றும் மெட்டாபிளாசியாவை எடுத்துக்காட்டுகளுடன் ஒப்பிடவும்.',
        'திட்டமிடப்பட்ட அப்போப்டோசிஸ் மற்றும் நெக்ரோசிஸ் ஆகியவற்றை வேறுபடுத்திக் காட்டவும்.',
      ],
    },
  },
  {
    id: 'embryology',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Embryology Tutor',
      si: 'කලල විද්‍යා ගුරු',
      ta: 'கருவியல் வழிகாட்டி',
    },
    shortDesc: 'Gastrulation, ectoderm/mesoderm/endoderm derivatives, and neurulation.',
    relatedModulePath: '/biology/embryology',
    starterPrompts: {
      en: [
        'Summarize the major organ derivatives of ectoderm, mesoderm, and endoderm.',
        'What is the developmental role of neural crest cells during Week 3–4?',
      ],
      si: [
        'බාහිර චර්මය (ectoderm), මධ්‍ය චර්මය (mesoderm) සහ අන්තර් චර්මය (endoderm) වලින් සෑදෙන ප්‍රධාන අවයව සාරාංශ කරන්න.',
        'සති 3–4 කාලයේදී neural crest සෛලවල කලල විද්‍යාත්මක කාර්යභාරය කුමක්ද?',
      ],
      ta: [
        'எக்டோடெர்ம், மீசோடெர்ம் மற்றும் எண்டோடெர்ம் அடுக்குகளிலிருந்து உருவாகும் முக்கிய உறுப்புகளைச் சுருக்கவும்.',
        'கரு வளர்ச்சியின் 3–4வது வாரங்களில் நியூரல் க்ரெஸ்ட் செல்களின் பங்கு என்ன?',
      ],
    },
  },
  {
    id: 'pharmacology',
    categoryGroup: 'Human & Medical Sciences',
    labels: {
      en: 'Pharmacology Education Tutor',
      si: 'ඖෂධවේද අධ්‍යාපන ගුරු',
      ta: 'மருந்தியல் கல்வி வழிகாட்டி',
    },
    shortDesc: 'ADME pharmacokinetics, hepatic first-pass metabolism, and agonist/antagonist receptor concepts.',
    relatedModulePath: '/biology/pharmacology',
    starterPrompts: {
      en: [
        'Explain the four ADME pharmacokinetic phases and why hepatic first-pass metabolism alters oral bioavailability.',
        'Compare competitive and noncompetitive receptor antagonists using dose-response concepts.',
      ],
      si: [
        'ADME අදියර හතර සහ අක්මා ප්‍රථම-පාස් පරිවෘත්තීය ක්‍රියාවලිය මුඛ ජෛව උපයෝගීතාව වෙනස් කරන ආකාරය පැහැදිලි කරන්න.',
        'තරඟකාරී සහ තරඟකාරී නොවන ප්‍රතිග්‍රාහක ප්‍රතිවිරෝධක (antagonists) අතර වෙනස පැහැදිලි කරන්න.',
      ],
      ta: [
        'ADME மருந்தியக்கவியலின் நான்கு நிலைகளையும் முதல்-கட்ட வளர்சிதை மாற்றத்தையும் விளக்கவும்.',
        'போட்டி மற்றும் போட்டி அல்லாத ஏற்பி எதிர்ப்பிகளின் (antagonists) செயல்பாட்டை ஒப்பிடவும்.',
      ],
    },
  },
  {
    id: 'botany',
    categoryGroup: 'Organismal & Environmental',
    labels: {
      en: 'Botany Tutor',
      si: 'උද්භිද විද්‍යා ගුරු',
      ta: 'தாவரவியல் வழிகாட்டி',
    },
    shortDesc: 'Photosynthesis, RuBisCO Calvin cycle, xylem cohesion-tension, and phloem translocation.',
    relatedModulePath: '/biology/botany',
    starterPrompts: {
      en: [
        'Compare the light-dependent thylakoid reactions with the Calvin cycle in chloroplasts.',
        'How does water movement in xylem differ from sugar transport in phloem?',
      ],
      si: [
        'හරිතලව තයිලකොයිඩ් ආලෝක ප්‍රතික්‍රියා සහ කැල්වින් චක්‍රය සසඳන්න.',
        'ශෛලම (xylem) තුළ ජල ප්‍රවාහනය සහ ප්ලෝයම (phloem) තුළ සීනි ප්‍රවාහනය වෙනස් වන්නේ කෙසේද?',
      ],
      ta: [
        'பசுங்கணிகத்தின் ஒளிச் சார்ந்த வினைகளையும் கால்வின் சுழற்சியையும் ஒப்பிடவும்.',
        'சைலத்தில் நீர் கடத்தப்படுவதும் ஃபுளோயத்தில் சர்க்கரை கடத்தப்படுவதும் எவ்வாறு வேறுபடுகின்றன?',
      ],
    },
  },
  {
    id: 'zoology',
    categoryGroup: 'Organismal & Environmental',
    labels: {
      en: 'Zoology Tutor',
      si: 'සත්ව විද්‍යා ගුරු',
      ta: 'விலங்கியல் வழிகாட்டி',
    },
    shortDesc: 'Comparative vertebrate circulation, countercurrent gill exchange, and animal adaptations.',
    relatedModulePath: '/biology/zoology',
    starterPrompts: {
      en: [
        'Compare two-, three-, and four-chambered heart circuits across fish, amphibians, and mammals.',
        'Why is countercurrent exchange in fish gills more efficient than concurrent flow?',
      ],
      si: [
        'මත්ස්‍ය, උභයජීවී සහ ක්ෂීරපායී හෘද කුටීර ව්‍යුහයන් සහ රුධිර සංසරණ පථ සසඳන්න.',
        'මත්ස්‍ය කරමල්වල ප්‍රති-ප්‍රවාහ හුවමාරුව (countercurrent exchange) වඩා කාර්යක්ෂම වන්නේ ඇයි?',
      ],
      ta: [
        'மீன், இருவாழ்விகள் மற்றும் பாலூட்டிகளின் இதய அறைகளையும் இரத்த ஓட்டத்தையும் ஒப்பிடவும்.',
        'மீன் செவுள்களில் எதிர்-ஓட்ட வாயுப் பரிமாற்றம் ஏன் அதிக திறன் கொண்டது?',
      ],
    },
  },
  {
    id: 'ecology',
    categoryGroup: 'Organismal & Environmental',
    labels: {
      en: 'Ecology Tutor',
      si: 'පරිසර විද්‍යා ගුරු',
      ta: 'சூழலியல் வழிகாட்டி',
    },
    shortDesc: 'Trophic energy pyramids, nitrogen/carbon cycles, carrying capacity, and conservation.',
    relatedModulePath: '/biology/ecology',
    starterPrompts: {
      en: [
        'Why does only ~10% of energy pass between trophic levels while chemical nutrients cycle continuously?',
        'Explain the role of nitrogen-fixing bacteria in ecosystems and agricultural soils.',
      ],
      si: [
        'පෝෂක මට්ටම් අතර ශක්තියෙන් ~10%ක් පමණක් සම්ප්‍රේෂණය වී පෝෂක ද්‍රව්‍ය චක්‍රීකරණය වන්නේ ඇයි?',
        'පරිසර පද්ධතිවල නයිට්‍රජන් තිරකරන බැක්ටීරියාවල කාර්යභාරය පැහැදිලි කරන්න.',
      ],
      ta: [
        'உணவு நிலைகளுக்கு இடையே ஏன் ~10% ஆற்றல் மட்டுமே கடத்தப்படுகிறது மற்றும் ஊட்டச்சத்துக்கள் சுழற்சி அடைகின்றன?',
        'சூழலமைப்புகளில் நைட்ரஜன் நிலைநிறுத்தும் பாக்டீரியாவின் பங்கை விளக்கவும்.',
      ],
    },
  },
  {
    id: 'evolution',
    categoryGroup: 'Organismal & Environmental',
    labels: {
      en: 'Evolution Tutor',
      si: 'පරිණාම ජීව විද්‍යා ගුරු',
      ta: 'பரிணாம வழிகாட்டி',
    },
    shortDesc: 'Natural selection, Hardy-Weinberg equilibrium, genetic drift, and speciation.',
    relatedModulePath: '/biology/evolution',
    starterPrompts: {
      en: [
        'List the five assumptions of Hardy-Weinberg equilibrium and explain how genetic drift violates them.',
        'Contrast allopatric speciation against sympatric speciation with biological examples.',
      ],
      si: [
        'හාඩි-වයින්බර්ග් සමතුලිතතාවයේ උපකල්පන පහ සහ ජාන ප්ලාවිතය (genetic drift) එයට බලපාන ආකාරය පැහැදිලි කරන්න.',
        'Allopatric සහ sympatric විශේෂණය (speciation) උදාහරණ සහිතව සසඳන්න.',
      ],
      ta: [
        'ஹார்டி-வெயின்பர்க் சமநிலையின் ஐந்து அனுமானங்களையும் மரபணு நகர்வின் தாக்கத்தையும் விளக்கவும்.',
        'அல்லோபேட்ரிக் மற்றும் சிம்பேட்ரிக் இன உருவாக்கத்தை எடுத்துக்காட்டுகளுடன் ஒப்பிடவும்.',
      ],
    },
  },
  {
    id: 'general-biology',
    categoryGroup: 'Cross-System',
    labels: {
      en: 'General Biology Tutor',
      si: 'සාමාන්‍ය ජීව විද්‍යා ගුරු',
      ta: 'பொது உயிரியல் வழிகாட்டி',
    },
    shortDesc: 'Foundational biology concepts, scientific vocabulary, and cross-system literacy.',
    relatedModulePath: '/biology',
    starterPrompts: {
      en: [
        'Explain how cellular respiration connects breathing in the lungs to ATP in muscle cells.',
        'Break down the medical term "cardiomyopathy" into its Greek/Latin roots.',
      ],
      si: [
        'පෙනහළු වලින් ලබාගන්නා ඔක්සිජන් පේශි සෛලවල ATP නිපදවීමට සම්බන්ධ වන්නේ කෙසේද?',
        '"Cardiomyopathy" යන වෛද්‍ය පදයේ මූල කොටස් සහ තේරුම පැහැදිලි කරන්න.',
      ],
      ta: [
        'நுரையீரலில் சுவாசம் தசை செல்களில் உள்ள ATP உற்பத்தியுடன் எவ்வாறு இணைக்கப்பட்டுள்ளது?',
        '"Cardiomyopathy" என்ற மருத்துவச் சொல்லின் வேர் சொற்கள் மற்றும் பொருளை விளக்கவும்.',
      ],
    },
  },
];

export interface RetrievedKnowledgeChunk {
  entryId: string;
  title: string;
  score: number;
  reviewedSummary: string;
  verifiedKeyFacts: string[];
  scientificTerms: Array<{ term: string; definition: string }>;
  recommendedDiagrams: CuratedDiagramSuggestion[];
  sectionReference: string;
  reviewStatus: CuratedSourceReviewStatus;
  lastReviewedAt: string;
  source: CuratedSourceRecord;
  retrievalMethod: 'curated-bm25-hybrid' | 'structure-id-match' | 'biology-curriculum-match';
  matchedTerms?: string[];
  relatedModuleLink?: string;
}

export interface RetrievalResult {
  chunks: RetrievedKnowledgeChunk[];
  matchedSources: CuratedSourceRecord[];
  repositoryCoverage: 'grounded' | 'partial' | 'none';
  repositoryStats: {
    totalCuratedEntries: number;
    totalVerifiedSources: number;
    totalAnatomicalRecords: number;
    totalBiologyTopics: number;
  };
  structureRecord?: AnatomicalStructureRecord;
  topicSlug?: string;
}

export interface TerminologyBreakdownItem {
  term: string;
  rootBreakdown: string;
  nativeTranslation: string;
  definition: string;
}

export interface BreakdownStepItem {
  stepTitle: string;
  explanation: string;
}

export interface RelatedConceptItem {
  concept: string;
  connection: string;
}

export interface KnowledgeCheckQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface DiagramRecommendationItem {
  title: string;
  focusPoints: string;
  moduleHint: string;
}

export interface JeevaMindGeneratedExplanation {
  directAnswer: string;
  scientificTerminology: TerminologyBreakdownItem[];
  stepByStepBreakdown: BreakdownStepItem[];
  structuredLearningNotes: string[];
  relatedConcepts: RelatedConceptItem[];
  followUpQuestions: string[];
  knowledgeCheck: KnowledgeCheckQuestion;
  diagramRecommendations: DiagramRecommendationItem[];
  matchedSourceIds: string[];
  uncertaintyAndLimitations: string;
}

export interface CitationVerificationAudit {
  status: 'verified-curated-match' | 'partial-curated-match' | 'ungrounded-ai-synthesis';
  matchedSourceCount: number;
  unverifiedCitationsStripped: string[];
}

export interface JeevaMindApiResponse {
  model: string;
  language: JeevaMindLanguage;
  tutorMode: TutorModeId;
  level: JeevaMindLevel;
  pedagogicalStyle?: PedagogicalStyleId;
  topicSlug?: string | null;
  disclaimerApplied: boolean;
  clinicalBoundaryTriggered: boolean;
  citationVerification?: CitationVerificationAudit;
  groundedKnowledge: {
    coverage: 'grounded' | 'partial' | 'none';
    notice: string;
    chunks: RetrievedKnowledgeChunk[];
    verifiedSources: CuratedSourceRecord[];
  };
  generatedExplanation: JeevaMindGeneratedExplanation;
}

export interface StudyNoteRecord {
  id: string;
  createdAt: string;
  title: string;
  tutorMode: TutorModeId;
  level: JeevaMindLevel;
  language: JeevaMindLanguage;
  structureId?: string;
  notes: string[];
  sources: Array<{ title: string; publisher: string; url: string }>;
}

const STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'that',
  'this',
  'from',
  'what',
  'how',
  'why',
  'when',
  'where',
  'which',
  'about',
  'into',
  'explain',
  'describe',
  'compare',
  'contrast',
  'tell',
  'does',
  'are',
  'between',
  'give',
  'step',
  'summarize',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9\u0d80-\u0dff\u0b80-\u0bff]+/i)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOPWORDS.has(t));
}

function getSourceById(sourceId: string): CuratedSourceRecord | undefined {
  return CURATED_SOURCES.find((s) => s.id === sourceId);
}

/**
 * Converts a reviewed JeevaAtlas AnatomicalStructureRecord into a curated retrieval chunk
 * anchored to OpenStax A&P 2e and the UW Foundational Model of Anatomy (FMA).
 */
function buildStructureCuratedChunk(
  structure: AnatomicalStructureRecord,
  level: JeevaMindLevel = 'medical-student',
  score = 100,
  matchedTerms?: string[]
): RetrievedKnowledgeChunk | null {
  const primaryCitation = structure.provenance.citations[0];
  const primarySource =
    (primaryCitation && getSourceById(primaryCitation.sourceId)) ??
    getSourceById('uw-fma-ontology') ??
    CURATED_SOURCES[0];
  const depth = level === 'beginner' ? structure.beginner : structure.medical;
  return {
    entryId: `atlas-structure-${structure.id}`,
    title: `${structure.commonName} (${structure.latinName}) — ${structure.fmaId}`,
    score,
    reviewedSummary: `${depth.summary} Location: ${structure.location} Classification: ${structure.classification}`,
    verifiedKeyFacts: [
      ...depth.mainFunctions,
      `Blood supply: ${depth.bloodSupply}`,
      `Venous drainage: ${depth.venousDrainage}`,
      `Nerve supply: ${depth.nerveSupply}`,
      `Clinical anatomy: ${depth.clinicalAnatomy}`,
    ],
    scientificTerms: [
      {
        term: `${structure.latinName} (${structure.fmaId})`,
        definition: `Sinhala: ${structure.sinhalaName} · Tamil: ${structure.tamilName}. ${structure.classification}`,
      },
      {
        term: 'Histological Profile',
        definition: depth.histology,
      },
      {
        term: 'Embryological Origin',
        definition: depth.embryology,
      },
    ],
    recommendedDiagrams: [
      {
        title: `3D Interactive Inspection: ${structure.commonName}`,
        description: `Isolate, section (sagittal/coronal/transverse), and inspect anatomical relations in JeevaAtlas.`,
        moduleLink: `/anatomy/explorer?structure=${structure.id}`,
      },
    ],
    sectionReference: primaryCitation?.section ?? `${structure.fmaId} · ${structure.systemId} (${structure.regionId})`,
    reviewStatus: structure.provenance.review.status,
    lastReviewedAt: structure.provenance.review.lastReviewedAt,
    source: primarySource,
    retrievalMethod: 'structure-id-match',
    matchedTerms,
    relatedModuleLink: `/anatomy/explorer?structure=${structure.id}`,
  };
}

function buildBiologyLessonCuratedChunk(
  slug: string,
  level: JeevaMindLevel,
  score = 72,
  matchedTerms?: string[]
): RetrievedKnowledgeChunk | null {
  const lesson = BIOLOGY_LESSONS[slug];
  if (!lesson) return null;
  const citation = lesson.provenance.citations[0];
  const source = (citation && getCuratedSourceById(citation.sourceId)) ?? CURATED_SOURCES[0];
  const depthParagraphs =
    level === 'beginner' ? lesson.studentExplanation : lesson.advancedExplanation;

  return {
    entryId: `biocurriculum-${lesson.slug}`,
    title: `${lesson.title} (JeevaBio Curriculum)`,
    score,
    reviewedSummary: depthParagraphs.join(' '),
    verifiedKeyFacts: [
      ...lesson.objectives,
      ...lesson.glossary.slice(0, 2).map((g) => `${g.term}: ${g.definition}`),
    ],
    scientificTerms: lesson.glossary.slice(0, 4),
    recommendedDiagrams: [
      {
        title: `Open JeevaBio Lesson: ${lesson.title}`,
        description: 'Inspect interactive diagrams, dual-depth notes, and source-cited quiz questions.',
        moduleLink: `/biology/${lesson.slug}`,
      },
    ],
    sectionReference: citation?.section ?? lesson.references[0] ?? 'JeevaBio Verified Curriculum',
    reviewStatus: lesson.provenance.review.status,
    lastReviewedAt: lesson.provenance.review.lastReviewedAt,
    source,
    retrievalMethod: 'biology-curriculum-match',
    matchedTerms,
    relatedModuleLink: `/biology/${lesson.slug}`,
  };
}

function matchesPhraseOrToken(queryLower: string, tokenSet: Set<string>, term: string): boolean {
  const clean = term.trim().toLowerCase();
  if (!clean) return false;
  if (clean.includes(' ')) {
    return queryLower.includes(clean);
  }
  if (tokenSet.has(clean)) return true;
  // Support basic plural/singular morphological match for longer English words
  if (clean.length >= 5) {
    if (tokenSet.has(`${clean}s`) || (clean.endsWith('s') && tokenSet.has(clean.slice(0, -1)))) {
      return true;
    }
  }
  return false;
}

/**
 * Computes inverse-document-like rarity boost for scientific tokens across CURATED_KNOWLEDGE_ENTRIES.
 */
const TOKEN_DOC_FREQ: Map<string, number> = (() => {
  const counts = new Map<string, number>();
  for (const entry of CURATED_KNOWLEDGE_ENTRIES) {
    const unique = new Set(
      tokenize(`${entry.title} ${entry.keywords.join(' ')} ${entry.reviewedSummary}`)
    );
    for (const tok of unique) {
      counts.set(tok, (counts.get(tok) ?? 0) + 1);
    }
  }
  return counts;
})();

function tokenWeight(tok: string): number {
  const df = TOKEN_DOC_FREQ.get(tok) ?? 1;
  const totalDocs = Math.max(CURATED_KNOWLEDGE_ENTRIES.length, 1);
  // Higher weight for rarer scientific keywords (e.g. spliceosome, rubisco, diapedesis)
  const idf = Math.log(1 + totalDocs / df);
  return Math.round(6 + idf * 5);
}

/**
 * Hybrid curated knowledge retriever.
 * Ranks curated entries, multi-organ JeevaAtlas structures, and JeevaBio curriculum lessons;
 * returns empty chunks ('none') when nothing genuinely matches.
 */
export function retrieveCuratedKnowledge(params: {
  query: string;
  tutorMode: TutorModeId;
  structureId?: string | null;
  topicSlug?: string | null;
  level?: JeevaMindLevel;
  maxChunks?: number;
}): RetrievalResult {
  const {
    query,
    tutorMode,
    structureId,
    topicSlug,
    level = 'medical-student',
    maxChunks = 4,
  } = params;
  const queryLower = query.trim().toLowerCase();
  const tokens = tokenize(query);
  const tokenSet = new Set(tokens);

  const structureRecord = structureId
    ? ANATOMICAL_STRUCTURES.find((s) => s.id === structureId)
    : undefined;

  const chunks: RetrievedKnowledgeChunk[] = [];
  const usedEntryIds = new Set<string>();

  if (structureRecord) {
    const structChunk = buildStructureCuratedChunk(structureRecord, level, 125, [structureRecord.commonName]);
    if (structChunk) {
      chunks.push(structChunk);
      usedEntryIds.add(structChunk.entryId);
    }
  } else if (queryLower.length >= 3) {
    // Score ALL anatomical structures rather than stopping on the first match, enabling multi-organ comparison
    const matchedStructures: Array<{ struct: AnatomicalStructureRecord; score: number; terms: string[] }> = [];
    for (const s of ANATOMICAL_STRUCTURES) {
      const commonShort = s.commonName.toLowerCase().split('(')[0].trim();
      const matchedTerms: string[] = [];
      let sScore = 0;

      if (matchesPhraseOrToken(queryLower, tokenSet, commonShort)) {
        sScore += 45;
        matchedTerms.push(commonShort);
      }
      if (matchesPhraseOrToken(queryLower, tokenSet, s.latinName)) {
        sScore += 40;
        matchedTerms.push(s.latinName);
      }
      if (queryLower.includes(s.sinhalaName.toLowerCase())) {
        sScore += 45;
        matchedTerms.push(s.sinhalaName);
      }
      if (queryLower.includes(s.tamilName.toLowerCase())) {
        sScore += 45;
        matchedTerms.push(s.tamilName);
      }
      if (queryLower.includes(s.fmaId.toLowerCase())) {
        sScore += 55;
        matchedTerms.push(s.fmaId);
      }
      for (const alias of s.meshAliases) {
        if (alias.length >= 4 && matchesPhraseOrToken(queryLower, tokenSet, alias)) {
          sScore += 22;
          if (!matchedTerms.includes(alias)) matchedTerms.push(alias);
        }
      }

      if (sScore > 0) {
        matchedStructures.push({ struct: s, score: sScore, terms: matchedTerms });
      }
    }

    matchedStructures.sort((a, b) => b.score - a.score);
    for (const item of matchedStructures.slice(0, 2)) {
      const sc = buildStructureCuratedChunk(item.struct, level, 80 + Math.min(item.score, 35), item.terms);
      if (sc && !usedEntryIds.has(sc.entryId)) {
        chunks.push(sc);
        usedEntryIds.add(sc.entryId);
      }
    }
  }

  // Score curated entries with BM25-inspired rarity weighting
  const scoredEntries: Array<{
    entry: CuratedKnowledgeEntry;
    score: number;
    matchedTerms: string[];
  }> = [];

  for (const entry of CURATED_KNOWLEDGE_ENTRIES) {
    let score = 0;
    const matchedTerms: string[] = [];

    if (structureRecord && entry.relatedStructureIds?.includes(structureRecord.id)) {
      score += 55;
      matchedTerms.push(structureRecord.commonName);
    }

    const titleTokens = new Set(tokenize(entry.title));
    const bodyTokens = new Set(tokenize(`${entry.reviewedSummary} ${entry.verifiedKeyFacts.join(' ')}`));

    let keywordMatches = 0;
    for (const kw of entry.keywords) {
      const kwLow = kw.toLowerCase();
      if (matchesPhraseOrToken(queryLower, tokenSet, kwLow)) {
        const phraseBonus = kwLow.includes(' ') ? 32 : kwLow.length >= 6 ? 26 : 20;
        score += phraseBonus;
        keywordMatches += 1;
        if (!matchedTerms.includes(kw)) matchedTerms.push(kw);
      }
    }

    let titleHits = 0;
    let bodyHits = 0;
    for (const tok of tokens) {
      const w = tokenWeight(tok);
      if (titleTokens.has(tok)) {
        score += w + 6;
        titleHits += 1;
        if (!matchedTerms.includes(tok)) matchedTerms.push(tok);
      } else if (bodyTokens.has(tok)) {
        score += Math.max(4, Math.floor(w * 0.55));
        bodyHits += 1;
      }
    }

    const hasGenuineOverlap =
      keywordMatches > 0 || titleHits > 0 || bodyHits >= 2 || Boolean(structureRecord && score > 0);
    if (hasGenuineOverlap && entry.modes.includes(tutorMode)) {
      score += 14;
    }

    if (hasGenuineOverlap && score >= 20) {
      scoredEntries.push({ entry, score, matchedTerms: matchedTerms.slice(0, 5) });
    }
  }

  scoredEntries.sort((a, b) => b.score - a.score);

  for (const { entry, score, matchedTerms } of scoredEntries) {
    if (chunks.length >= maxChunks) break;
    const source = getSourceById(entry.sourceId);
    if (!source || usedEntryIds.has(entry.id)) continue;
    usedEntryIds.add(entry.id);
    chunks.push({
      entryId: entry.id,
      title: entry.title,
      score,
      reviewedSummary: entry.reviewedSummary,
      verifiedKeyFacts: entry.verifiedKeyFacts,
      scientificTerms: entry.scientificTerms,
      recommendedDiagrams: entry.recommendedDiagrams,
      sectionReference: entry.sectionReference,
      reviewStatus: entry.reviewStatus,
      lastReviewedAt: entry.lastReviewedAt,
      source,
      retrievalMethod: 'curated-bm25-hybrid',
      matchedTerms,
      relatedModuleLink: entry.recommendedDiagrams[0]?.moduleLink,
    });
  }

  // Attach explicit JeevaBio lesson context or matching biology lesson if room remains
  const resolvedTopicSlug =
    topicSlug && BIOLOGY_LESSONS[topicSlug]
      ? topicSlug
      : tutorMode !== 'general-biology' && tutorMode !== 'human-physiology' && BIOLOGY_LESSONS[tutorMode]
      ? tutorMode
      : tutorMode === 'human-physiology'
      ? 'physiology'
      : null;

  if (chunks.length < maxChunks && resolvedTopicSlug) {
    const lesson = BIOLOGY_LESSONS[resolvedTopicSlug];
    const lessonTextTokens = new Set(
      tokenize(`${lesson.title} ${lesson.objectives.join(' ')} ${lesson.glossary.map((g) => g.term).join(' ')}`)
    );
    const hasTopicTokenOverlap =
      Boolean(topicSlug) ||
      tokens.some((tok) => lessonTextTokens.has(tok));

    if (hasTopicTokenOverlap) {
      const lessonChunk = buildBiologyLessonCuratedChunk(
        resolvedTopicSlug,
        level,
        topicSlug ? 95 : 52,
        topicSlug ? [lesson.title] : tokens.filter((tok) => lessonTextTokens.has(tok)).slice(0, 4)
      );
      if (lessonChunk && !usedEntryIds.has(lessonChunk.entryId)) {
        chunks.push(lessonChunk);
        usedEntryIds.add(lessonChunk.entryId);
      }
    }
  }

  chunks.sort((a, b) => b.score - a.score);

  const sourceMap = new Map<string, CuratedSourceRecord>();
  for (const ch of chunks) {
    sourceMap.set(ch.source.id, ch.source);
  }
  const matchedSources = Array.from(sourceMap.values());

  const repositoryCoverage: RetrievalResult['repositoryCoverage'] =
    chunks.length >= 2 || (chunks[0]?.score ?? 0) >= 40
      ? 'grounded'
      : chunks.length === 1
      ? 'partial'
      : 'none';

  return {
    chunks: chunks.slice(0, maxChunks),
    matchedSources,
    repositoryCoverage,
    repositoryStats: {
      totalCuratedEntries: CURATED_KNOWLEDGE_ENTRIES.length,
      totalVerifiedSources: CURATED_SOURCES.length,
      totalAnatomicalRecords: ANATOMICAL_STRUCTURES.length,
      totalBiologyTopics: BIOLOGY_TOPICS.length,
    },
    structureRecord,
    topicSlug: resolvedTopicSlug ?? undefined,
  };
}

/**
 * Searches and filters the full curated knowledge repository for the Knowledge Explorer UI & API.
 */
export function searchCuratedRepository(params: {
  query?: string;
  sourceId?: string;
  mode?: TutorModeId | 'all';
}): Array<CuratedKnowledgeEntry & { source: CuratedSourceRecord }> {
  const q = (params.query ?? '').trim().toLowerCase();
  const sourceId = params.sourceId && params.sourceId !== 'all' ? params.sourceId : null;
  const mode = params.mode && params.mode !== 'all' ? params.mode : null;

  return CURATED_KNOWLEDGE_ENTRIES.filter((entry) => {
    if (sourceId && entry.sourceId !== sourceId) return false;
    if (mode && !entry.modes.includes(mode)) return false;
    if (!q) return true;
    const haystack = [
      entry.title,
      entry.reviewedSummary,
      entry.sectionReference,
      entry.keywords.join(' '),
      entry.verifiedKeyFacts.join(' '),
      entry.scientificTerms.map((t) => `${t.term} ${t.definition}`).join(' '),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  })
    .map((entry) => ({
      ...entry,
      source: getCuratedSourceById(entry.sourceId) ?? CURATED_SOURCES[0],
    }));
}

/**
 * Enforces anti-hallucination citation filtering: Gemini can only cite curated source IDs
 * that actually exist in our verified repository and were part of retrieval.
 */
export function filterVerifiedSources(
  candidateSourceIds: string[],
  retrievedSources: CuratedSourceRecord[]
): CuratedSourceRecord[] {
  return auditCitationAlignment(candidateSourceIds, retrievedSources).verifiedSources;
}

export function auditCitationAlignment(
  candidateSourceIds: string[],
  retrievedSources: CuratedSourceRecord[]
): {
  verifiedSources: CuratedSourceRecord[];
  unverifiedIdsStripped: string[];
  audit: CitationVerificationAudit;
} {
  const allowed = new Map(retrievedSources.map((s) => [s.id, s]));
  const result: CuratedSourceRecord[] = [];
  const seen = new Set<string>();
  const unverifiedIdsStripped: string[] = [];

  for (const id of candidateSourceIds) {
    const clean = id.trim();
    if (!clean) continue;
    if (allowed.has(clean)) {
      if (!seen.has(clean)) {
        seen.add(clean);
        result.push(allowed.get(clean)!);
      }
    } else {
      unverifiedIdsStripped.push(clean);
    }
  }

  if (result.length === 0 && retrievedSources.length > 0) {
    result.push(...retrievedSources);
  }

  const status: CitationVerificationAudit['status'] =
    result.length >= 1 && retrievedSources.length >= 1
      ? result.length === retrievedSources.length
        ? 'verified-curated-match'
        : 'partial-curated-match'
      : 'ungrounded-ai-synthesis';

  return {
    verifiedSources: result,
    unverifiedIdsStripped,
    audit: {
      status,
      matchedSourceCount: result.length,
      unverifiedCitationsStripped: unverifiedIdsStripped,
    },
  };
}

export interface KnowledgeProvenanceAuditSummary {
  healthy: boolean;
  totalVerifiedSources: number;
  domains: Array<{
    id: string;
    label: string;
    verified: number;
    total: number;
    anchor: string;
  }>;
  brokenSourceRefs: string[];
  missingReviewDates: string[];
}

/**
 * Pure cross-platform audit verifying that every anatomical record, biology lesson,
 * curated RAG chunk, and academy module/question/flashcard resolves to curated sources and review metadata.
 */
export function auditKnowledgeProvenance(): KnowledgeProvenanceAuditSummary {
  const isoDateRx = /^\d{4}-\d{2}-\d{2}$/;
  const brokenSourceRefs: string[] = [];
  const missingReviewDates: string[] = [];

  let anatomyVerified = 0;
  for (const s of ANATOMICAL_STRUCTURES) {
    const allResolved =
      s.provenance.citations.length > 0 &&
      s.provenance.citations.every((c) => {
        const ok = Boolean(getCuratedSourceById(c.sourceId));
        if (!ok) brokenSourceRefs.push(`anatomy:${s.id}:${c.sourceId}`);
        return ok;
      });
    const dateOk = isoDateRx.test(s.provenance.review.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`anatomy:${s.id}`);
    if (allResolved && dateOk) anatomyVerified += 1;
  }

  let biologyVerified = 0;
  for (const t of BIOLOGY_TOPICS) {
    const lesson = BIOLOGY_LESSONS[t.slug];
    if (!lesson) {
      brokenSourceRefs.push(`biology:${t.slug}:missing-lesson`);
      continue;
    }
    const citOk =
      lesson.provenance.citations.length > 0 &&
      lesson.provenance.citations.every((c) => {
        const ok = Boolean(getCuratedSourceById(c.sourceId));
        if (!ok) brokenSourceRefs.push(`biology:${t.slug}:${c.sourceId}`);
        return ok;
      });
    const quizOk = lesson.quiz.every((q) => {
      const ok = Boolean(getCuratedSourceById(q.sourceId));
      if (!ok) brokenSourceRefs.push(`biology-quiz:${q.id}:${q.sourceId}`);
      return ok;
    });
    const dateOk = isoDateRx.test(lesson.provenance.review.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`biology:${t.slug}`);
    if (citOk && quizOk && dateOk) biologyVerified += 1;
  }

  let curatedVerified = 0;
  for (const e of CURATED_KNOWLEDGE_ENTRIES) {
    const srcOk = Boolean(getCuratedSourceById(e.sourceId));
    if (!srcOk) brokenSourceRefs.push(`curated:${e.id}:${e.sourceId}`);
    const dateOk = isoDateRx.test(e.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`curated:${e.id}`);
    if (srcOk && dateOk) curatedVerified += 1;
  }

  let academyModulesVerified = 0;
  for (const m of ACADEMY_MODULES) {
    const srcOk = Boolean(getCuratedSourceById(m.sourceId));
    if (!srcOk) brokenSourceRefs.push(`academy-module:${m.id}:${m.sourceId}`);
    const dateOk = isoDateRx.test(m.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`academy-module:${m.id}`);
    if (srcOk && dateOk) academyModulesVerified += 1;
  }

  let academyAssessmentsVerified = 0;
  for (const q of ACADEMY_QUESTIONS) {
    const srcOk = Boolean(getCuratedSourceById(q.sourceId));
    if (!srcOk) brokenSourceRefs.push(`academy-question:${q.id}:${q.sourceId}`);
    const dateOk = isoDateRx.test(q.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`academy-question:${q.id}`);
    if (srcOk && dateOk) academyAssessmentsVerified += 1;
  }
  for (const ch of ANATOMY_LABELLING_CHALLENGES) {
    const srcOk = Boolean(getCuratedSourceById(ch.sourceId));
    if (!srcOk) brokenSourceRefs.push(`academy-labelling:${ch.id}:${ch.sourceId}`);
    const dateOk = isoDateRx.test(ch.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`academy-labelling:${ch.id}`);
    if (srcOk && dateOk) academyAssessmentsVerified += 1;
  }

  let academyFlashcardsVerified = 0;
  for (const fc of ACADEMY_SRS_CARDS) {
    const srcOk = Boolean(getCuratedSourceById(fc.sourceId));
    if (!srcOk) brokenSourceRefs.push(`academy-flashcard:${fc.id}:${fc.sourceId}`);
    const dateOk = isoDateRx.test(fc.lastReviewedAt);
    if (!dateOk) missingReviewDates.push(`academy-flashcard:${fc.id}`);
    if (srcOk && dateOk) academyFlashcardsVerified += 1;
  }

  const domains = [
    {
      id: 'anatomy',
      label: 'Anatomical Records (JeevaAtlas)',
      verified: anatomyVerified,
      total: ANATOMICAL_STRUCTURES.length,
      anchor: 'UW FMA Ontology & OpenStax A&P 2e',
    },
    {
      id: 'biology',
      label: 'Biology Disciplines & Quizzes (JeevaBio)',
      verified: biologyVerified,
      total: BIOLOGY_TOPICS.length,
      anchor: 'OpenStax, NCBI Bookshelf, StatPearls, NHGRI, WHO',
    },
    {
      id: 'curated',
      label: 'Curated RAG Knowledge Entries',
      verified: curatedVerified,
      total: CURATED_KNOWLEDGE_ENTRIES.length,
      anchor: `${CURATED_SOURCES.length} Verified Open References`,
    },
    {
      id: 'academy-modules',
      label: 'Academy Curriculum Modules',
      verified: academyModulesVerified,
      total: ACADEMY_MODULES.length,
      anchor: 'Resolved Source IDs & Editorial Dates',
    },
    {
      id: 'academy-assessments',
      label: 'Academy Assessment Items & Labelling Plates',
      verified: academyAssessmentsVerified,
      total: ACADEMY_QUESTIONS.length + ANATOMY_LABELLING_CHALLENGES.length,
      anchor: 'Per-Item Source Traceability',
    },
    {
      id: 'academy-flashcards',
      label: 'Spaced Repetition Flashcards',
      verified: academyFlashcardsVerified,
      total: ACADEMY_SRS_CARDS.length,
      anchor: 'Resolved Textbook & FMA Anchors',
    },
  ];

  return {
    healthy: brokenSourceRefs.length === 0 && missingReviewDates.length === 0,
    totalVerifiedSources: CURATED_SOURCES.length,
    domains,
    brokenSourceRefs,
    missingReviewDates,
  };
}

/**
 * Detects if a user prompt asks for personal medical diagnosis, prescription, or urgent clinical triage
 * in English, Sinhala, or Tamil.
 */
export function detectClinicalBoundaryPrompt(prompt: string): boolean {
  const p = prompt.toLowerCase();
  const patterns = [
    /\bdiagnos(e|is|ing)\b/,
    /\bprescrib(e|ed|ing)\b/,
    /\bdosage\b/,
    /\bwhat medicine\b/,
    /\bwhich pill\b/,
    /\bshould i take\b/,
    /\bdo i have\b/,
    /\bmy symptoms\b/,
    /\bchest pain\b/,
    /\bshortness of breath\b/,
    /\bbleeding\b/,
    /\bmy blood test\b/,
    /\btreat my\b/,
    /\bcure my\b/,
    // Sinhala clinical/personal symptom markers
    /රෝග විනිශ්චය/,
    /පපුවේ වේදනාව/,
    /මට බෙහෙත්/,
    /මාත්‍රාව/,
    // Tamil clinical/personal symptom markers
    /நோயறிதல்/,
    /நெஞ்சு வலி/,
    /என்ன மருந்து/,
    /மருந்து அளவு/,
  ];
  return patterns.some((rx) => rx.test(p));
}

export function getTutorModeDefinition(mode: TutorModeId): TutorModeDefinition {
  return TUTOR_MODES.find((m) => m.id === mode) ?? TUTOR_MODES[0];
}

export function getPedagogicalStyleDefinition(style: PedagogicalStyleId): PedagogicalStyleDefinition {
  return PEDAGOGICAL_STYLES.find((s) => s.id === style) ?? PEDAGOGICAL_STYLES[0];
}

export function buildStudyNoteMarkdown(note: StudyNoteRecord): string {
  const lines: string[] = [
    `# ${note.title}`,
    `- Date: ${note.createdAt}`,
    `- Level: ${note.level}`,
    `- Language: ${note.language.toUpperCase()}`,
    '',
    '## Structured Learning Notes',
    ...note.notes.map((n) => `- ${n}`),
  ];
  if (note.sources.length > 0) {
    lines.push('', '## Verified Curated Sources');
    for (const src of note.sources) {
      lines.push(`- ${src.title} (${src.publisher}) — ${src.url}`);
    }
  }
  lines.push(
    '',
    '> Educational Note: AI-assisted notes are supplementary study aids and must be verified against the cited primary sources.'
  );
  return lines.join('\n');
}

export function buildApiResponseMarkdown(
  res: JeevaMindApiResponse,
  questionText?: string
): string {
  const modeDef = getTutorModeDefinition(res.tutorMode);
  const lines: string[] = [
    `# JeevaMind Study Sheet — ${modeDef.labels[res.language]}`,
    questionText ? `**Question:** ${questionText}` : '',
    `**Level:** ${res.level} | **Language:** ${res.language.toUpperCase()} | **Model:** ${res.model}`,
    '',
    '## Direct Educational Summary',
    res.generatedExplanation.directAnswer,
  ].filter(Boolean);

  if (res.generatedExplanation.stepByStepBreakdown.length > 0) {
    lines.push('', '## Step-by-Step Breakdown');
    res.generatedExplanation.stepByStepBreakdown.forEach((step, idx) => {
      lines.push(`${idx + 1}. **${step.stepTitle}:** ${step.explanation}`);
    });
  }

  if (res.generatedExplanation.scientificTerminology.length > 0) {
    lines.push('', '## Key Scientific Terminology');
    for (const term of res.generatedExplanation.scientificTerminology) {
      lines.push(`- **${term.term}** (${term.rootBreakdown} · ${term.nativeTranslation}): ${term.definition}`);
    }
  }

  if (res.generatedExplanation.structuredLearningNotes.length > 0) {
    lines.push('', '## Key Revision Notes');
    for (const n of res.generatedExplanation.structuredLearningNotes) {
      lines.push(`- ${n}`);
    }
  }

  if (res.groundedKnowledge.verifiedSources.length > 0) {
    lines.push('', '## Verified Curated Sources');
    for (const src of res.groundedKnowledge.verifiedSources) {
      lines.push(`- ${src.title} — ${src.publisher} (${src.publicationDate}): ${src.url}`);
    }
  }

  lines.push('', `> ${res.generatedExplanation.uncertaintyAndLimitations}`);
  return lines.join('\n');
}

const STUDY_NOTES_STORAGE_KEY = 'jeevalink.jeevamind.studyNotes.v1';

export function loadStudyNotes(): StudyNoteRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STUDY_NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StudyNoteRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveStudyNote(note: StudyNoteRecord): StudyNoteRecord[] {
  const existing = loadStudyNotes().filter((n) => n.id !== note.id);
  const next = [note, ...existing].slice(0, 40);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STUDY_NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  return next;
}

export function deleteStudyNote(noteId: string): StudyNoteRecord[] {
  const next = loadStudyNotes().filter((n) => n.id !== noteId);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STUDY_NOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function clearStudyNotes(): StudyNoteRecord[] {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(STUDY_NOTES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  return [];
}
