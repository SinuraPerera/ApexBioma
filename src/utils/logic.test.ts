import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceScanIndex,
  appendTilesToSentence,
  appendTileToSentence,
  buildBodyMapPhrase,
  buildSwitchScanTargets,
  clearSentence,
  CORE_AAC_CATEGORY_IDS,
  createBodyMapLogEntry,
  createCustomBoard,
  createCustomTile,
  createSavedSentence,
  formatBodyMapLogSummary,
  formatSentenceText,
  getPainSeverityBand,
  moveTokenInSentence,
  removeTokenAtIndex,
  shouldAcceptMotorTap,
  togglePinnedTile,
  undoSentenceChange,
  updateCustomBoardInList,
  updateCustomTileInList,
  type AacSentenceState,
  type AacTile,
} from './aacLogic';
import { DEFAULT_PREFERENCES, loadPreferences } from '../services/preferencesService';
import {
  AAC_CATEGORIES,
  BODY_MAP_ONSET_OPTIONS,
  CORE_AAC_TILES,
  QUICK_MODIFIER_TILES,
} from '../data/aacData';
import {
  ANATOMICAL_SECTION_PRESETS,
  computeExplodedOffset,
  computeSectionClipPlaneParams,
  computeVisibilityState,
  DISSECTION_LAYER_PRESETS,
  filterMappingsBySystemOrRegion,
  getCameraPresetPose,
  getSectionPlaneNormal,
  resolveMeshMapping,
  resolveStructureForMesh,
  searchAnatomyStructures,
  validateGltfFilename,
  type AnatomicalAssetPackage,
} from './anatomyLogic';
import { ANATOMICAL_STRUCTURES } from '../data/anatomyStructures';
import { ANATOMY_EXPLORER_SUPPLEMENTS } from '../data/anatomyExplorerEnhancements';
import { ANATOMICAL_ASSET_PACKAGES } from '../data/anatomyData';
import {
  computeBohrDissociationCurve,
  computeCardiacHemodynamics,
  computeHardyWeinberg,
  computeMichaelisMentenCurve,
  computePharmacologyDecayCurve,
  computePunnettSquare,
  computeTrophicPyramid,
  DISCIPLINE_TO_ACADEMY_SUBJECT,
  filterBiologyTopics,
  INTERACTIVE_LAB_LABELS,
  scoreQuizAnswers,
  transcribeTranslateDna,
  updateFlashcardMastery,
} from './biologyLogic';

const sampleTile1: AacTile = {
  id: 'need-help',
  categoryId: 'emergency',
  iconKey: 'siren',
  labels: { en: 'I need help', si: 'මට උදව් අවශ්‍යයි', ta: 'எனக்கு உதவி தேவை' },
  spokenPhrase: { en: 'I need help', si: 'මට උදව් අවශ්‍යයි', ta: 'எனக்கு உதவி தேவை' },
};

const sampleTile2: AacTile = {
  id: 'doctor',
  categoryId: 'medical-needs',
  iconKey: 'doctor',
  labels: { en: 'Doctor', si: 'වෛද්‍යවරයා', ta: 'மருத்துவர்' },
  spokenPhrase: { en: 'please call a doctor', si: 'කරුණාකර වෛද්‍යවරයෙකු කැඳවන්න', ta: 'தயவுசெய்து மருத்துவரை அழைக்கவும்' },
};

test('All 8 required AAC core categories exist and have trilingual pictogram tiles', () => {
  for (const catId of CORE_AAC_CATEGORY_IDS) {
    assert.ok(AAC_CATEGORIES.some((c) => c.id === catId), `Missing category ${catId}`);
    const tilesInCat = CORE_AAC_TILES.filter((t) => t.categoryId === catId);
    assert.ok(tilesInCat.length >= 4, `Expected tiles in ${catId}`);
    for (const tile of tilesInCat) {
      assert.ok(tile.labels.en && tile.labels.si && tile.labels.ta);
      assert.ok(tile.accessibleLabels?.en && tile.accessibleLabels?.si && tile.accessibleLabels?.ta);
    }
  }
});

test('AAC sentence builder appends, rearranges, removes, undoes, clears, and formats multilingual text', () => {
  let state: AacSentenceState = { tokens: [], history: [] };
  state = appendTileToSentence(state, sampleTile1);
  state = appendTileToSentence(state, sampleTile2);

  assert.equal(state.tokens.length, 2);
  assert.equal(formatSentenceText(state.tokens, 'en'), 'I need help please call a doctor');
  assert.equal(
    formatSentenceText(state.tokens, 'si'),
    'මට උදව් අවශ්‍යයි කරුණාකර වෛද්‍යවරයෙකු කැඳවන්න'
  );

  // Rearrange token 0 -> 1
  state = moveTokenInSentence(state, 0, 1);
  assert.equal(state.tokens[0].id, 'doctor');
  assert.equal(state.tokens[1].id, 'need-help');

  state = removeTokenAtIndex(state, 0);
  assert.equal(state.tokens.length, 1);
  assert.equal(state.tokens[0].id, 'need-help');

  state = undoSentenceChange(state);
  assert.equal(state.tokens.length, 2);

  state = clearSentence(state);
  assert.equal(state.tokens.length, 0);
});

test('Custom AAC board and tile creation validates input and supports trilingual + speakable flags', () => {
  const badBoard = createCustomBoard({ name: 'A' });
  assert.equal(badBoard.ok, false);
  const goodBoard = createCustomBoard({ name: 'Hospital Ward' });
  assert.equal(goodBoard.ok, true);

  const invalid = createCustomTile({ phrase: 'a', language: 'en' });
  assert.equal(invalid.ok, false);

  const valid = createCustomTile({
    phrase: 'Please bring warm water',
    phraseSi: 'උණු වතුර ගෙනෙන්න',
    categoryName: 'Hospital Ward',
    speakable: false,
    language: 'en',
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.tile.labels.en, 'Please bring warm water');
    assert.equal(valid.tile.labels.si, 'උණු වතුර ගෙනෙන්න');
    assert.equal(valid.tile.speakable, false);
  }
});

test('Body map phrase builder, pain severity bands, and switch scan index progression work accurately', () => {
  assert.equal(getPainSeverityBand(2).band, 'mild');
  assert.equal(getPainSeverityBand(5).band, 'moderate');
  assert.equal(getPainSeverityBand(8).band, 'severe');
  assert.equal(getPainSeverityBand(10).band, 'unbearable');

  const enMsg = buildBodyMapPhrase({
    regionName: { en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
    intensity: 14,
    symptom: { en: 'Sharp', si: 'තියුණු', ta: 'கூர்மையான' },
    language: 'en',
  });
  assert.match(enMsg, /chest/);
  assert.match(enMsg, /10 out of 10/);

  const siMsg = buildBodyMapPhrase({
    regionName: { en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
    intensity: 7,
    symptom: { en: 'Sharp', si: 'තියුණු', ta: 'கூர்மையான' },
    language: 'si',
  });
  assert.match(siMsg, /පපුව/);
  assert.match(siMsg, /7\/10/);

  assert.equal(advanceScanIndex(0, 5), 1);
  assert.equal(advanceScanIndex(4, 5), 0);
  assert.equal(advanceScanIndex(2, 0), 0);
});

test('JeevaAtlas registry resolves FMA/alias/manual meshes, searches trilingual structures, and computes camera/explode/visibility', () => {
  const pkg: AnatomicalAssetPackage = ANATOMICAL_ASSET_PACKAGES[1]; // BodyParts3D FMA slot
  assert.ok(pkg.license.length > 0 && pkg.attribution.length > 0);

  const resolvedHeart = resolveStructureForMesh('FMA7088_Heart', pkg, ANATOMICAL_STRUCTURES);
  assert.equal(resolvedHeart?.id, 'heart');

  const manualBound = resolveStructureForMesh(
    'custom_node_42',
    pkg,
    ANATOMICAL_STRUCTURES,
    { custom_node_42: 'liver' }
  );
  assert.equal(manualBound?.id, 'liver');

  // Verify every anatomical record contains all required trilingual and dual-depth fields
  assert.ok(ANATOMICAL_STRUCTURES.length >= 12);
  for (const s of ANATOMICAL_STRUCTURES) {
    assert.ok(s.commonName && s.latinName && s.sinhalaName && s.tamilName);
    assert.ok(s.location && s.classification);
    for (const depth of [s.beginner, s.medical]) {
      assert.ok(depth.summary && depth.mainFunctions.length >= 2);
      assert.ok(depth.externalFeatures && depth.internalFeatures && depth.anatomicalRelations);
      assert.ok(depth.bloodSupply && depth.venousDrainage && depth.nerveSupply);
      assert.ok(depth.clinicalAnatomy && depth.histology && depth.embryology);
    }
  }

  // Search works across Latin, Sinhala, Tamil, and FMA IDs
  assert.equal(searchAnatomyStructures(ANATOMICAL_STRUCTURES, 'Cor').some((s) => s.id === 'heart'), true);
  assert.equal(searchAnatomyStructures(ANATOMICAL_STRUCTURES, 'හෘදය').some((s) => s.id === 'heart'), true);
  assert.equal(searchAnatomyStructures(ANATOMICAL_STRUCTURES, 'இதயம்').some((s) => s.id === 'heart'), true);

  const mapped = resolveMeshMapping(ANATOMICAL_ASSET_PACKAGES[0], 'calibration_heart');
  assert.equal(mapped?.structureId, 'heart');

  assert.equal(
    resolveStructureForMesh('calibration_musculature', ANATOMICAL_ASSET_PACKAGES[0], ANATOMICAL_STRUCTURES)?.id,
    'skeletal-musculature'
  );
  assert.equal(
    resolveStructureForMesh('calibration_diaphragm', ANATOMICAL_ASSET_PACKAGES[0], ANATOMICAL_STRUCTURES)?.id,
    'diaphragm'
  );
  assert.equal(
    resolveStructureForMesh('calibration_intestines', ANATOMICAL_ASSET_PACKAGES[0], ANATOMICAL_STRUCTURES)?.id,
    'intestines'
  );

  const filtered = filterMappingsBySystemOrRegion(
    ANATOMICAL_ASSET_PACKAGES[0].meshMappings,
    'cardiovascular',
    'all'
  );
  assert.equal(filtered.length, 1);

  assert.deepEqual(getSectionPlaneNormal('sagittal'), [-1, 0, 0]);
  assert.equal(getSectionPlaneNormal('none'), null);

  const front = getCameraPresetPose('front');
  const back = getCameraPresetPose('back');
  assert.ok(front.position[2] > 0 && back.position[2] < 0);

  const offsetZero = computeExplodedOffset([0.2, 1.0, 0.2], [0, 0.8, 0], 0);
  assert.deepEqual(offsetZero, [0, 0, 0]);
  const offsetHalf = computeExplodedOffset([0.2, 1.0, 0.2], [0, 0.8, 0], 0.5, [1, 0, 0]);
  assert.ok(offsetHalf[0] > 0);

  const vis = computeVisibilityState(
    ['heart', 'cranium'],
    new Set(['cranium']),
    null,
    new Set(['skeletal']),
    { heart: 'cardiovascular', cranium: 'skeletal' }
  );
  assert.deepEqual(vis, { heart: true, cranium: false });

  assert.equal(validateGltfFilename('specimen.glb'), true);
  assert.equal(validateGltfFilename('specimen.GLTF'), true);
  assert.equal(validateGltfFilename('specimen.obj'), false);
});

test('Biology topic filtering, quiz scoring, flashcards, and Bohr curve work accurately', () => {
  const topics = [
    {
      slug: 'cell-biology' as const,
      title: 'Cell Biology',
      categoryGroup: 'Cellular & Molecular' as const,
      summary: 'Organelles and membrane transport',
      difficulty: 'Foundational' as const,
      estimatedMinutes: 20,
    },
    {
      slug: 'genetics' as const,
      title: 'Genetics',
      categoryGroup: 'Cellular & Molecular' as const,
      summary: 'Mendelian inheritance and DNA replication',
      difficulty: 'Intermediate' as const,
      estimatedMinutes: 25,
    },
  ];

  assert.equal(filterBiologyTopics(topics, 'membrane', 'all').length, 1);
  assert.equal(filterBiologyTopics(topics, '', 'Human & Medical Sciences').length, 0);

  const score = scoreQuizAnswers(
    [
      {
        id: 'q1',
        question: 'Q1',
        options: ['A', 'B'],
        correctIndex: 1,
        explanation: 'Exp',
        sourceId: 'openstax-bio2e',
        sourceRef: 'Ref',
      },
      {
        id: 'q2',
        question: 'Q2',
        options: ['A', 'B'],
        correctIndex: 0,
        explanation: 'Exp',
        sourceId: 'openstax-bio2e',
        sourceRef: 'Ref',
      },
    ],
    { q1: 1, q2: 1 }
  );
  assert.equal(score.correct, 1);
  assert.equal(score.percentage, 50);

  const mastery = updateFlashcardMastery({}, 'fc-1', 'mastered');
  assert.equal(mastery['fc-1'], 'mastered');

  // Bohr effect: lower pH (7.2) should produce lower saturation at 40 mmHg pO2 than pH 7.6
  const acidotic = computeBohrDissociationCurve(7.2, 50);
  const alkalotic = computeBohrDissociationCurve(7.6, 30);
  const satAcid = acidotic.find((p) => p.pO2 === 40)?.saturation ?? 0;
  const satAlk = alkalotic.find((p) => p.pO2 === 40)?.saturation ?? 0;
  assert.ok(satAcid < satAlk);
});

import {
  AI_NON_AUTHORITY_POLICY,
  CURATED_KNOWLEDGE_ENTRIES,
  CURATED_SOURCES,
  EDITORIAL_REVIEW_WORKFLOW,
  getCuratedSourceById,
} from '../data/knowledgeRepository';
import {
  auditCitationAlignment,
  auditKnowledgeProvenance,
  buildApiResponseMarkdown,
  buildStudyNoteMarkdown,
  detectClinicalBoundaryPrompt,
  filterVerifiedSources,
  PEDAGOGICAL_STYLES,
  retrieveCuratedKnowledge,
  searchCuratedRepository,
  TUTOR_MODES,
} from './knowledgeRetrieval';

test('JeevaMind defines all 17 trilingual tutor modes, curated source metadata, multi-organ & lesson RAG retrieval, and citation/safety checks', () => {
  assert.equal(TUTOR_MODES.length, 17);
  assert.equal(PEDAGOGICAL_STYLES.length, 5);
  for (const mode of TUTOR_MODES) {
    assert.ok(mode.categoryGroup);
    assert.ok(mode.labels.en && mode.labels.si && mode.labels.ta);
    assert.ok(mode.starterPrompts.en.length >= 2);
    assert.ok(mode.starterPrompts.si.length >= 2);
    assert.ok(mode.starterPrompts.ta.length >= 2);
  }

  assert.equal(CURATED_KNOWLEDGE_ENTRIES.length, 19);
  for (const src of CURATED_SOURCES) {
    assert.ok(src.title && src.publisher && src.url.startsWith('https://'));
    assert.ok(src.publicationDate && src.reviewStatus);
  }

  // Structure-bound retrieval matches JeevaAtlas structure & curated entries
  const heartRes = retrieveCuratedKnowledge({
    query: 'Explain blood supply and valves',
    tutorMode: 'human-anatomy',
    structureId: 'heart',
    level: 'medical-student',
  });
  assert.equal(heartRes.repositoryCoverage, 'grounded');
  assert.ok(heartRes.chunks.length >= 2);
  assert.equal(heartRes.structureRecord?.id, 'heart');

  // Multi-organ query matches BOTH heart and lungs rather than stopping early
  const multiOrgan = retrieveCuratedKnowledge({
    query: 'Compare blood flow in the heart and gas exchange in the lungs',
    tutorMode: 'human-physiology',
    level: 'undergraduate',
    maxChunks: 4,
  });
  assert.equal(multiOrgan.chunks.some((c) => c.entryId === 'atlas-structure-heart'), true);
  assert.equal(multiOrgan.chunks.some((c) => c.entryId === 'atlas-structure-lungs'), true);

  // Explicit topicSlug binds JeevaBio lesson curriculum context
  const evolutionLessonRes = retrieveCuratedKnowledge({
    query: 'Hardy-Weinberg equilibrium and genetic drift',
    tutorMode: 'evolution',
    topicSlug: 'evolution',
    level: 'undergraduate',
  });
  assert.equal(evolutionLessonRes.repositoryCoverage, 'grounded');
  assert.equal(
    evolutionLessonRes.chunks.some((c) => c.entryId === 'biocurriculum-evolution'),
    true
  );

  // Unmatched out-of-scope query must honestly report 'none' rather than inventing citations
  const unknownRes = retrieveCuratedKnowledge({
    query: 'quantum chromodynamics gluons in deep space astrophysics',
    tutorMode: 'general-biology',
  });
  assert.equal(unknownRes.repositoryCoverage, 'none');
  assert.equal(unknownRes.chunks.length, 0);

  // Anti-hallucination citation filter & audit strips unknown IDs and records them
  const filtered = filterVerifiedSources(
    ['invented-journal-2026', 'openstax-ap2e'],
    heartRes.matchedSources
  );
  assert.equal(filtered.some((s) => s.id === 'invented-journal-2026'), false);
  assert.equal(filtered.some((s) => s.id === 'openstax-ap2e'), true);

  const citAudit = auditCitationAlignment(
    ['invented-journal-2026', 'openstax-ap2e'],
    heartRes.matchedSources
  );
  assert.deepEqual(citAudit.unverifiedIdsStripped, ['invented-journal-2026']);
  assert.ok(citAudit.verifiedSources.some((s) => s.id === 'openstax-ap2e'));

  // Multilingual clinical boundary detection (English, Sinhala, Tamil)
  assert.equal(detectClinicalBoundaryPrompt('Can you diagnose my chest pain and prescribe pills?'), true);
  assert.equal(detectClinicalBoundaryPrompt('මට පපුවේ වේදනාව තියෙනවා බෙහෙත් මොනවද?'), true);
  assert.equal(detectClinicalBoundaryPrompt('எனக்கு நெஞ்சு வலி என்ன மருந்து எடுக்க வேண்டும்?'), true);
  assert.equal(detectClinicalBoundaryPrompt('Explain the Bohr effect in skeletal muscle'), false);

  // Cross-platform provenance audit passes across all records and all 16 full biology lessons
  const fullAudit = auditKnowledgeProvenance();
  assert.equal(fullAudit.healthy, true);
  assert.deepEqual(fullAudit.brokenSourceRefs, []);
  assert.deepEqual(fullAudit.missingReviewDates, []);

  // Repository search & Markdown export formatting
  const spliceSearch = searchCuratedRepository({ query: 'spliceosome' });
  assert.ok(spliceSearch.some((e) => e.id === 'curated-molecular-biology-central-dogma'));

  const noteMd = buildStudyNoteMarkdown({
    id: 'n1',
    createdAt: '2026-12-08T00:00:00Z',
    title: 'Calvin Cycle Summary',
    tutorMode: 'botany',
    level: 'undergraduate',
    language: 'en',
    notes: ['RuBisCO fixes CO2 into 3-PGA in the chloroplast stroma.'],
    sources: [{ title: 'OpenStax Biology 2e', publisher: 'OpenStax', url: 'https://openstax.org/details/books/biology-2e' }],
  });
  assert.ok(noteMd.includes('# Calvin Cycle Summary'));
  assert.ok(noteMd.includes('RuBisCO fixes CO2'));
  assert.ok(noteMd.includes('OpenStax Biology 2e'));

  const responseMd = buildApiResponseMarkdown(
    {
      model: 'gemini-4-hydrogen',
      language: 'en',
      tutorMode: 'botany',
      level: 'undergraduate',
      disclaimerApplied: true,
      clinicalBoundaryTriggered: false,
      groundedKnowledge: {
        coverage: 'grounded',
        notice: 'Grounded',
        chunks: [],
        verifiedSources: [],
      },
      generatedExplanation: {
        directAnswer: 'RuBisCO catalyzes carbon fixation in the Calvin cycle.',
        scientificTerminology: [],
        stepByStepBreakdown: [{ stepTitle: 'Carbon Fixation', explanation: 'CO2 attaches to RuBP.' }],
        structuredLearningNotes: ['Occurs in chloroplast stroma'],
        relatedConcepts: [],
        followUpQuestions: [],
        knowledgeCheck: {
          question: 'Where does the Calvin cycle occur?',
          options: ['Stroma', 'Matrix'],
          correctIndex: 0,
          explanation: 'In the chloroplast stroma.',
        },
        diagramRecommendations: [],
        matchedSourceIds: [],
        uncertaintyAndLimitations: 'Educational use only.',
      },
    },
    'Explain carbon fixation'
  );
  assert.ok(responseMd.includes('Explain carbon fixation'));
  assert.ok(responseMd.includes('Carbon Fixation'));
});

import {
  ACADEMY_MODULES,
  ACADEMY_QUESTIONS,
  ACADEMY_SRS_CARDS,
  ANATOMY_LABELLING_CHALLENGES,
  LEARNER_TRACKS,
} from '../data/academyData';
import {
  buildAcademyProgressMarkdown,
  buildAssessmentSession,
  buildTrackLearningStages,
  buildWeeklyRevisionPlan,
  classifyFlashcardMaturity,
  computeAttemptBreakdown,
  computeFlashcardDeckStats,
  computeLearningProgressSummary,
  computeSubjectAnalytics,
  createCustomFlashcard,
  evaluateAchievements,
  getDueFlashcards,
  identifyWeakTopics,
  previewSrsIntervals,
  scheduleSpacedRepetitionCard,
  scoreAcademyQuestions,
  scoreLabellingChallenge,
  type AcademyProgressSnapshot,
} from './academyLogic';

test('JeevaAcademy provides all 5 learner tracks, verified sourced questions across all modes, and labelling challenges', () => {
  const requiredTracks = [
    'school-biology',
    'advanced-biology',
    'medical',
    'nursing',
    'general-science',
  ];
  for (const tid of requiredTracks) {
    assert.ok(LEARNER_TRACKS.some((t) => t.id === tid), `Missing track ${tid}`);
    assert.ok(
      ACADEMY_MODULES.some((m) => m.tracks.includes(tid as (typeof LEARNER_TRACKS)[number]['id'])),
      `Missing modules for track ${tid}`
    );
  }

  // Every single question must have valid correctIndex, explanation, and educational sourceRef
  assert.ok(ACADEMY_QUESTIONS.length >= 20);
  const modesPresent = new Set(ACADEMY_QUESTIONS.map((q) => q.type));
  for (const requiredMode of ['mcq', 'anatomy-id', 'image-id', 'histology-id', 'case-based']) {
    assert.ok(modesPresent.has(requiredMode as (typeof ACADEMY_QUESTIONS)[number]['type']));
  }

  for (const q of ACADEMY_QUESTIONS) {
    assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length, `Invalid correctIndex on ${q.id}`);
    assert.ok(q.explanation.trim().length > 10, `Missing explanation on ${q.id}`);
    assert.ok(q.sourceRef.trim().length > 5, `Missing sourceRef on ${q.id}`);
  }

  // Interactive anatomy labelling challenges score cleanly
  assert.ok(ANATOMY_LABELLING_CHALLENGES.length >= 3);
  const heartChallenge = ANATOMY_LABELLING_CHALLENGES[0];
  const perfectSelections: Record<string, string> = {};
  for (const pin of heartChallenge.pins) {
    perfectSelections[pin.id] = pin.correctLabel;
  }
  const perfectScore = scoreLabellingChallenge(heartChallenge, perfectSelections);
  assert.equal(perfectScore.percentage, 100);
  assert.equal(perfectScore.correctPins, heartChallenge.pins.length);
});

test('JeevaAcademy SM-2 spaced repetition scheduler, weak-topic analyzer, revision schedule, and achievements work deterministically', () => {
  const fixedToday = new Date('2026-12-01T10:00:00Z');
  const firstGood = scheduleSpacedRepetitionCard(undefined, 'srs-atp-synthase', 'good', fixedToday);
  assert.equal(firstGood.intervalDays, 1);
  assert.equal(firstGood.dueDate, '2026-12-02');

  const secondGood = scheduleSpacedRepetitionCard(firstGood, 'srs-atp-synthase', 'good', new Date('2026-12-02T10:00:00Z'));
  assert.equal(secondGood.intervalDays, 6);
  assert.equal(secondGood.dueDate, '2026-12-08');

  const resetAgain = scheduleSpacedRepetitionCard(secondGood, 'srs-atp-synthase', 'again', new Date('2026-12-08T10:00:00Z'));
  assert.equal(resetAgain.intervalDays, 0);
  assert.equal(resetAgain.repetitions, 0);

  const preview = previewSrsIntervals(undefined, 'srs-atp-synthase', fixedToday);
  assert.equal(preview.again, 'Today');
  assert.equal(preview.good, '1d');
  assert.equal(preview.easy, '4d');

  // Due queue filters out future-dated card
  const dueList = getDueFlashcards(
    ACADEMY_SRS_CARDS.slice(0, 2),
    { [ACADEMY_SRS_CARDS[0].id]: secondGood },
    '2026-12-03'
  );
  assert.equal(dueList.some((c) => c.id === ACADEMY_SRS_CARDS[0].id), false);
  assert.equal(dueList.some((c) => c.id === ACADEMY_SRS_CARDS[1].id), true);

  // Analytics & weak-topic detection
  const scored = scoreAcademyQuestions(ACADEMY_QUESTIONS.slice(0, 2), {
    [ACADEMY_QUESTIONS[0].id]: ACADEMY_QUESTIONS[0].correctIndex,
    [ACADEMY_QUESTIONS[1].id]: (ACADEMY_QUESTIONS[1].correctIndex + 1) % ACADEMY_QUESTIONS[1].options.length,
  });
  const analytics = computeSubjectAnalytics(
    [
      {
        id: 'att-1',
        title: 'Mixed Test',
        mode: 'mixed',
        subject: 'Multi-Subject',
        totalQuestions: scored.total,
        correctCount: scored.correct,
        percentage: scored.percentage,
        durationSeconds: 45,
        completedAt: '2026-12-01T10:00:00Z',
        perQuestionResults: scored.perQuestionResults,
      },
    ],
    ['mod-cell-organelles'],
    ACADEMY_MODULES
  );
  const weak = identifyWeakTopics(analytics, 70);
  assert.equal(weak.some((w) => w.subject === ACADEMY_QUESTIONS[1].subject), true);

  const plan = buildWeeklyRevisionPlan({
    trackId: 'medical',
    modules: ACADEMY_MODULES,
    completedModuleIds: ['mod-cell-organelles'],
    weakTopics: weak,
    dueCardCount: 4,
    completedScheduleIds: [],
    startDate: fixedToday,
  });
  assert.equal(plan.length, 7);
  assert.equal(plan[0].taskType, 'srs-review');

  // Empty progress unlocks zero achievements (no fake progress)
  const emptySnap: AcademyProgressSnapshot = {
    selectedTrack: 'medical',
    completedModuleIds: [],
    attempts: [],
    srsMap: {},
    notes: [],
    bookmarks: [],
    customScheduleSlots: [],
    completedScheduleIds: [],
  };
  assert.equal(evaluateAchievements(emptySnap).filter((a) => a.unlocked).length, 0);

  // Earning histology 100% & first module unlocks strictly those earned achievements
  const earnedSnap: AcademyProgressSnapshot = {
    ...emptySnap,
    completedModuleIds: ['mod-cardiac-anatomy'],
    attempts: [
      {
        id: 'att-histo',
        title: 'Histology',
        mode: 'histology-id',
        subject: 'Histology',
        totalQuestions: 4,
        correctCount: 4,
        percentage: 100,
        durationSeconds: 90,
        completedAt: '2026-12-01T10:05:00Z',
        perQuestionResults: [],
      },
    ],
  };
  const unlockedIds = evaluateAchievements(earnedSnap)
    .filter((a) => a.unlocked)
    .map((a) => a.id);
  assert.ok(unlockedIds.includes('first-module'));
  assert.ok(unlockedIds.includes('quiz-starter'));
  assert.ok(unlockedIds.includes('histology-spotter'));
  assert.equal(unlockedIds.includes('exam-master'), false);
});

import { getDictionary } from '../i18n';
import { BIOLOGY_LESSONS, BIOLOGY_TOPICS, getLessonDetail } from '../data/biologyData';
import { clearStudyNotes } from './knowledgeRetrieval';

function flattenLeaves(obj: unknown, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (typeof obj !== 'object' || obj === null) {
    out[prefix] = obj;
    return out;
  }
  for (const [key, val] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${key}` : key;
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      Object.assign(out, flattenLeaves(val, nextKey));
    } else {
      out[nextKey] = val;
    }
  }
  return out;
}

test('Audit regression: i18n dictionaries (en, si, ta) maintain full key parity and non-empty strings', () => {
  const enLeaves = flattenLeaves(getDictionary('en'));
  const siLeaves = flattenLeaves(getDictionary('si'));
  const taLeaves = flattenLeaves(getDictionary('ta'));

  const enKeys = Object.keys(enLeaves).sort();
  const siKeys = Object.keys(siLeaves).sort();
  const taKeys = Object.keys(taLeaves).sort();

  assert.deepEqual(siKeys, enKeys, 'Sinhala dictionary keys must match English keys');
  assert.deepEqual(taKeys, enKeys, 'Tamil dictionary keys must match English keys');

  for (const key of enKeys) {
    for (const [lang, leaves] of [
      ['en', enLeaves],
      ['si', siLeaves],
      ['ta', taLeaves],
    ] as const) {
      const value = leaves[key];
      assert.equal(typeof value, 'string', `Expected string leaf at ${lang}.${key}`);
      assert.ok((value as string).trim().length > 0, `Empty translation string at ${lang}.${key}`);
    }
  }
});

test('Audit regression: all 16 JeevaBio topics and lessons have valid quiz answers, explanations, sources, and related slugs', () => {
  assert.equal(BIOLOGY_TOPICS.length, 16);
  const validSlugs = new Set(BIOLOGY_TOPICS.map((t) => t.slug));

  for (const topic of BIOLOGY_TOPICS) {
    const detail = getLessonDetail(topic.slug);
    assert.equal(detail.slug, topic.slug);
    assert.ok(detail.quiz.length >= 1, `Missing quiz questions for ${topic.slug}`);
    assert.ok(detail.references.length >= 1, `Missing references for ${topic.slug}`);

    for (const rel of detail.relatedSlugs) {
      assert.ok(validSlugs.has(rel), `Invalid related slug ${rel} in ${topic.slug}`);
    }
    for (const q of detail.quiz) {
      assert.ok(
        q.correctIndex >= 0 && q.correctIndex < q.options.length,
        `Invalid quiz correctIndex in ${topic.slug}:${q.id}`
      );
      assert.ok(q.explanation.trim().length > 5, `Empty quiz explanation in ${topic.slug}:${q.id}`);
      assert.ok(q.sourceRef.trim().length > 3, `Empty quiz sourceRef in ${topic.slug}:${q.id}`);
    }
  }

  for (const [slug, lesson] of Object.entries(BIOLOGY_LESSONS)) {
    assert.equal(lesson.slug, slug);
    assert.ok(lesson.quiz.length >= 1);
  }
});

test('Audit regression: anatomical registry has unique IDs, valid FMA format, and valid package mesh references', () => {
  const ids = new Set<string>();
  const fmaPattern = /^FMA:\d+$/;

  for (const structure of ANATOMICAL_STRUCTURES) {
    assert.equal(ids.has(structure.id), false, `Duplicate structure ID: ${structure.id}`);
    ids.add(structure.id);
    if (structure.fmaId) {
      assert.match(structure.fmaId, fmaPattern, `Invalid FMA format on ${structure.id}`);
    }
    assert.ok(structure.commonName.trim().length > 0);
    assert.ok(structure.latinName.trim().length > 0);
    assert.ok(structure.sinhalaName.trim().length > 0);
    assert.ok(structure.tamilName.trim().length > 0);
  }

  const pkgIds = new Set<string>();
  for (const pkg of ANATOMICAL_ASSET_PACKAGES) {
    assert.equal(pkgIds.has(pkg.id), false, `Duplicate package ID: ${pkg.id}`);
    pkgIds.add(pkg.id);
    assert.ok(pkg.license.trim().length > 0);
    assert.ok(pkg.attribution.trim().length > 0);
    for (const mapping of pkg.meshMappings) {
      assert.ok(
        ids.has(mapping.structureId),
        `Package ${pkg.id} references unknown structureId ${mapping.structureId}`
      );
    }
  }
});

test('Audit regression: clearStudyNotes safely handles non-browser Node environment', () => {
  assert.doesNotThrow(() => clearStudyNotes());
});

import { filterAcademyModules, summarizeTrackModules } from './academyLogic';

test('JeevaAcademy learning plan filtering and track summary metrics calculate deterministically', () => {
  const medicalSummary = summarizeTrackModules(ACADEMY_MODULES, 'medical', ['mod-cardiac-anatomy']);
  assert.ok(medicalSummary.total >= 8);
  assert.equal(medicalSummary.completed, 1);
  assert.equal(medicalSummary.upcoming, medicalSummary.total - 1);

  const searchRes = filterAcademyModules(ACADEMY_MODULES, {
    trackId: 'medical',
    searchQuery: 'coronary',
    statusFilter: 'all',
    completedModuleIds: ['mod-cardiac-anatomy'],
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].id, 'mod-cardiac-anatomy');

  const upcomingRes = filterAcademyModules(ACADEMY_MODULES, {
    trackId: 'medical',
    statusFilter: 'upcoming',
    completedModuleIds: ['mod-cardiac-anatomy'],
  });
  assert.equal(upcomingRes.some((m) => m.id === 'mod-cardiac-anatomy'), false);
});

test('Provenance governance: every anatomical structure, biology topic, and academy item has traceable curated source & review metadata', () => {
  const isoDateRx = /^\d{4}-\d{2}-\d{2}$/;

  assert.ok(AI_NON_AUTHORITY_POLICY.toLowerCase().includes('never be treated as the ultimate'));
  assert.equal(EDITORIAL_REVIEW_WORKFLOW.length, 4);

  // 1. All 19 anatomical structures
  assert.equal(ANATOMICAL_STRUCTURES.length, 19);
  for (const structure of ANATOMICAL_STRUCTURES) {
    assert.ok(structure.provenance.citations.length >= 1, `Missing citations on ${structure.id}`);
    for (const cit of structure.provenance.citations) {
      const resolved = getCuratedSourceById(cit.sourceId);
      assert.ok(resolved, `Unresolved sourceId ${cit.sourceId} on structure ${structure.id}`);
      assert.ok(cit.section.trim().length > 3, `Empty section on ${structure.id}`);
    }
    assert.match(structure.provenance.review.lastReviewedAt, isoDateRx);
    assert.match(structure.provenance.review.nextReviewDue, isoDateRx);
    assert.ok(structure.provenance.review.reviewedByRole.trim().length > 5);
    assert.ok(structure.provenance.review.reviewProcess.trim().length > 10);
  }

  // 2. All 16 biology disciplines & quizzes
  assert.equal(BIOLOGY_TOPICS.length, 16);
  for (const topic of BIOLOGY_TOPICS) {
    const lesson = getLessonDetail(topic.slug);
    assert.ok(lesson.provenance.citations.length >= 1, `Missing provenance citations on ${topic.slug}`);
    for (const cit of lesson.provenance.citations) {
      assert.ok(getCuratedSourceById(cit.sourceId), `Unresolved sourceId ${cit.sourceId} on ${topic.slug}`);
    }
    assert.match(lesson.provenance.review.lastReviewedAt, isoDateRx);
    assert.ok(lesson.provenance.review.reviewedByRole.trim().length > 5);
    assert.ok(lesson.provenance.review.reviewProcess.trim().length > 10);
    assert.equal(
      lesson.references.some((r) => r.includes('JeevaBio Modular Curriculum Architecture')),
      false,
      `Untraceable placeholder reference remained on ${topic.slug}`
    );
    for (const q of lesson.quiz) {
      assert.ok(getCuratedSourceById(q.sourceId), `Unresolved quiz sourceId ${q.sourceId} on ${q.id}`);
      assert.notEqual(q.sourceRef, 'JeevaBio Curriculum Taxonomy');
    }
  }

  // 3. All JeevaAcademy modules, questions, labelling challenges, and flashcards
  for (const mod of ACADEMY_MODULES) {
    assert.ok(getCuratedSourceById(mod.sourceId), `Unresolved sourceId on module ${mod.id}`);
    assert.match(mod.lastReviewedAt, isoDateRx);
  }
  for (const q of ACADEMY_QUESTIONS) {
    assert.ok(getCuratedSourceById(q.sourceId), `Unresolved sourceId on question ${q.id}`);
    assert.match(q.lastReviewedAt, isoDateRx);
  }
  for (const ch of ANATOMY_LABELLING_CHALLENGES) {
    assert.ok(getCuratedSourceById(ch.sourceId), `Unresolved sourceId on challenge ${ch.id}`);
    assert.match(ch.lastReviewedAt, isoDateRx);
  }
  for (const card of ACADEMY_SRS_CARDS) {
    assert.ok(getCuratedSourceById(card.sourceId), `Unresolved sourceId on flashcard ${card.id}`);
    assert.match(card.lastReviewedAt, isoDateRx);
  }
});

import {
  isDynamicImportError,
  loadWithRetry,
  shouldAttemptSingleReload,
} from './lazyWithRetry';

test('Dynamic module loader retries transient fetch failures and guards reload cooldown', async () => {
  assert.equal(
    isDynamicImportError(new TypeError('Failed to fetch dynamically imported module: /src/pages/AnatomyExplorerPage.tsx')),
    true
  );
  assert.equal(isDynamicImportError(new Error('Normal validation error')), false);

  let attempts = 0;
  const loaded = await loadWithRetry(
    async () => {
      attempts += 1;
      if (attempts === 1) {
        throw new TypeError('Failed to fetch dynamically imported module: /src/pages/AnatomyExplorerPage.tsx');
      }
      return { ok: true };
    },
    { retries: 1, delayMs: 5 }
  );
  assert.deepEqual(loaded, { ok: true });
  assert.equal(attempts, 2);

  const memStore = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => memStore.get(k) ?? null,
    setItem: (k: string, v: string) => {
      memStore.set(k, v);
    },
  };
  assert.equal(shouldAttemptSingleReload('/anatomy/explorer', 1000, mockStorage), true);
  assert.equal(shouldAttemptSingleReload('/anatomy/explorer', 5000, mockStorage), false);
  assert.equal(shouldAttemptSingleReload('/anatomy/explorer', 20000, mockStorage), true);
});

test('Motor-access helpers: tremor tap guard debounces rapid/brush repeats and switch scan targets include board actions', () => {
  // Off allows rapid clicks immediately
  assert.equal(
    shouldAcceptMotorTap({
      lastTapAtMs: 1000,
      lastTileId: 'need-help',
      currentTileId: 'need-help',
      nowMs: 1050,
      debounceMs: 0,
    }),
    true
  );

  // Tremor guard rejects rapid repeat on same tile within 800ms
  assert.equal(
    shouldAcceptMotorTap({
      lastTapAtMs: 1000,
      lastTileId: 'need-help',
      currentTileId: 'need-help',
      nowMs: 1450,
      debounceMs: 800,
    }),
    false
  );

  // Tremor guard rejects multi-finger accidental brush on adjacent tile within 350ms
  assert.equal(
    shouldAcceptMotorTap({
      lastTapAtMs: 1000,
      lastTileId: 'need-help',
      currentTileId: 'doctor',
      nowMs: 1150,
      debounceMs: 800,
    }),
    false
  );

  // Accepts same tile once cooldown elapsed
  assert.equal(
    shouldAcceptMotorTap({
      lastTapAtMs: 1000,
      lastTileId: 'need-help',
      currentTileId: 'need-help',
      nowMs: 1850,
      debounceMs: 800,
    }),
    true
  );

  // Switch scanning targets include tiles only on empty home board
  const emptyHomeTargets = buildSwitchScanTargets(
    [sampleTile1, sampleTile2],
    (t) => t.labels.en,
    { hasMessage: false, isHomeCategory: true }
  );
  assert.equal(emptyHomeTargets.length, 2);
  assert.equal(emptyHomeTargets.every((t) => t.kind === 'tile'), true);

  // With constructed message and sub-category, switch targets include speak, undo, clear, and home
  const fullTargets = buildSwitchScanTargets(
    [sampleTile1, sampleTile2],
    (t) => t.labels.en,
    { hasMessage: true, isHomeCategory: false }
  );
  assert.deepEqual(
    fullTargets.filter((t) => t.kind === 'action').map((t) => (t.kind === 'action' ? t.actionId : '')),
    ['speak', 'undo', 'clear', 'home']
  );

  // Preferences defaults & non-browser fallback
  const loaded = loadPreferences();
  assert.equal(loaded.switchScanMode, DEFAULT_PREFERENCES.switchScanMode);
  assert.equal(loaded.tapDebounceMs, 0);
  assert.equal(loaded.dwellSelectEnabled, false);
  assert.equal(loaded.dwellDelayMs, 1200);
});

import {
  PRODUCT_SCOPE_BOUNDARY,
  WHO_AI_GOVERNANCE_PRINCIPLES,
} from '../data/knowledgeRepository';
import {
  SRI_LANKA_EMERGENCY_PROVENANCE,
  SRI_LANKA_EMERGENCY_RESOURCES,
} from '../data/sriLankaEmergency';

test('WHO AI governance, 2026 research ethics oversight, educational scope boundary, and Sri Lankan Ministry of Health emergency directory are enforced', () => {
  assert.ok(PRODUCT_SCOPE_BOUNDARY.toLowerCase().includes('educational'));
  assert.ok(PRODUCT_SCOPE_BOUNDARY.toLowerCase().includes('communication-support'));
  assert.ok(PRODUCT_SCOPE_BOUNDARY.toLowerCase().includes('not an unvalidated clinical decision system'));

  assert.ok(AI_NON_AUTHORITY_POLICY.toLowerCase().includes('human rights'));
  assert.ok(AI_NON_AUTHORITY_POLICY.toLowerCase().includes('human oversight'));

  assert.equal(WHO_AI_GOVERNANCE_PRINCIPLES.length, 4);
  assert.ok(WHO_AI_GOVERNANCE_PRINCIPLES.some((p) => p.whoReference.includes('2026')));

  const who2021 = getCuratedSourceById('who-ai-ethics-governance');
  const who2026 = getCuratedSourceById('who-ai-research-oversight-2026');
  assert.ok(who2021 && who2021.url.startsWith('https://www.who.int/'));
  assert.ok(who2026 && who2026.url.startsWith('https://www.who.int/') && who2026.publicationDate.startsWith('2026'));

  const suwaSeriya = SRI_LANKA_EMERGENCY_RESOURCES.find((r) => r.number === '1990');
  assert.ok(suwaSeriya);
  assert.equal(suwaSeriya.primaryMedicalEmergency, true);
  assert.ok(suwaSeriya.serviceName.includes('Suwa Seriya'));
  assert.ok(SRI_LANKA_EMERGENCY_PROVENANCE.authority.includes('Ministry of Health'));
  assert.ok(SRI_LANKA_EMERGENCY_PROVENANCE.ministryUrl.startsWith('https://www.health.gov.lk'));
  assert.ok(SRI_LANKA_EMERGENCY_PROVENANCE.suwaSeriyaUrl.startsWith('https://www.1990.lk'));
  assert.ok(SRI_LANKA_EMERGENCY_RESOURCES.every((r) => r.officialUrl.startsWith('https://')));
});

test('AAC sentence upgrades: batch append, pinning, saved sentences, and custom board/tile updates', () => {
  const initial: AacSentenceState = { tokens: [], history: [] };
  const batch = appendTilesToSentence(initial, [sampleTile1, sampleTile2]);
  assert.equal(batch.tokens.length, 2);
  assert.equal(batch.history.length, 1);
  assert.equal(appendTilesToSentence(initial, []), initial);

  const pinned1 = togglePinnedTile(['soc-yes', 'soc-no'], 'food-water');
  assert.deepEqual(pinned1, ['food-water', 'soc-yes', 'soc-no']);
  const pinned2 = togglePinnedTile(pinned1, 'soc-no');
  assert.deepEqual(pinned2, ['food-water', 'soc-yes']);

  const emptySaved = createSavedSentence({ tokens: [], language: 'en' });
  assert.equal(emptySaved.ok, false);
  const validSaved = createSavedSentence({ tokens: [sampleTile1, sampleTile2], language: 'en' });
  assert.equal(validSaved.ok, true);
  if (validSaved.ok) {
    assert.equal(validSaved.sentence.tokens.length, 2);
    assert.ok(validSaved.sentence.label.includes('I need help'));
  }

  const boardRes = createCustomBoard({ name: 'Ward Kit' });
  assert.equal(boardRes.ok, true);
  if (boardRes.ok) {
    const renameFail = updateCustomBoardInList([boardRes.board], boardRes.board.id, { name: 'A' });
    assert.equal(renameFail.ok, false);
    const renameOk = updateCustomBoardInList([boardRes.board], boardRes.board.id, {
      name: 'Morning Care',
      description: 'Daily routine tiles',
    });
    assert.equal(renameOk.ok, true);
    if (renameOk.ok) {
      assert.equal(renameOk.boards[0].name, 'Morning Care');
      assert.equal(renameOk.boards[0].description, 'Daily routine tiles');
    }
  }

  const tileRes = createCustomTile({ phrase: 'Cold water', language: 'en' });
  assert.equal(tileRes.ok, true);
  if (tileRes.ok) {
    const badUpdate = updateCustomTileInList([tileRes.tile], tileRes.tile.id, { phrase: 'x' });
    assert.equal(badUpdate.ok, false);
    const goodUpdate = updateCustomTileInList([tileRes.tile], tileRes.tile.id, {
      phrase: 'Warm tea',
      phraseSi: 'උණුසුම් තේ',
      phraseTa: 'சூடான தேநீர்',
    });
    assert.equal(goodUpdate.ok, true);
    if (goodUpdate.ok) {
      assert.equal(goodUpdate.tiles[0].labels.en, 'Warm tea');
      assert.equal(goodUpdate.tiles[0].labels.si, 'උණුසුම් තේ');
      assert.equal(goodUpdate.tiles[0].labels.ta, 'சூடான தேநீர்');
    }
  }

  assert.ok(QUICK_MODIFIER_TILES.length >= 5);
  assert.ok(
    QUICK_MODIFIER_TILES.every((t) => t.labels.en && t.labels.si && t.labels.ta && t.spokenPhrase.en)
  );
  const pleaseTile = QUICK_MODIFIER_TILES[0];
  const waterLikeTile = CORE_AAC_TILES.find((t) => t.id === 'food-water');
  assert.ok(waterLikeTile);
  assert.equal(formatSentenceText([pleaseTile, waterLikeTile], 'en'), 'Please give me some water.');
});

test('Body Map upgrades: multi-region trilingual phrase composition, onset options, and offline visit logs', () => {
  assert.equal(BODY_MAP_ONSET_OPTIONS.length, 4);
  const daysOnset = BODY_MAP_ONSET_OPTIONS.find((o) => o.id === 'days');
  assert.ok(daysOnset);

  const singlePhrase = buildBodyMapPhrase({
    regionName: { en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
    intensity: 6,
    symptom: { en: 'Tightness', si: 'තද ගතිය', ta: 'இறுக்கம்' },
    language: 'en',
  });
  assert.ok(singlePhrase.includes('chest') && singlePhrase.includes('6 out of 10'));

  const multiEn = buildBodyMapPhrase({
    regionNames: [
      { en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
      { en: 'Upper Abdomen', si: 'ඉහළ උදරය', ta: 'மேல் வயிறு' },
    ],
    intensity: 7,
    symptom: { en: 'Ache', si: 'කැක්කුම', ta: 'வலி' },
    onset: daysOnset?.labels,
    language: 'en',
  });
  assert.ok(multiEn.includes('chest and upper abdomen'));
  assert.ok(multiEn.includes('1–3 days'));

  const multiSi = buildBodyMapPhrase({
    regionNames: [
      { en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
      { en: 'Upper Abdomen', si: 'ඉහළ උදරය', ta: 'மேல் வயிறு' },
    ],
    intensity: 7,
    symptom: { en: 'Ache', si: 'කැක්කුම', ta: 'வலி' },
    onset: daysOnset?.labels,
    language: 'si',
  });
  assert.ok(multiSi.includes('පපුව සහ ඉහළ උදරය'));

  const multiTa = buildBodyMapPhrase({
    regionNames: [
      { en: 'Chest', si: 'පපුව', ta: 'மார்பு' },
      { en: 'Upper Abdomen', si: 'ඉහළ උදරය', ta: 'மேல் வயிறு' },
    ],
    intensity: 7,
    symptom: { en: 'Ache', si: 'කැක්කුම', ta: 'வலி' },
    onset: daysOnset?.labels,
    language: 'ta',
  });
  assert.ok(multiTa.includes('மார்பு மற்றும் மேல் வயிறு'));

  const entry = createBodyMapLogEntry({
    regionIds: ['chest', 'abdomen'],
    regionLabel: 'Chest + Upper Abdomen',
    intensity: 7,
    symptomId: 'ache',
    symptomLabel: 'Ache',
    onsetId: 'days',
    onsetLabel: '1–3 days',
    phrase: multiEn,
  });
  assert.equal(entry.intensity, 7);
  assert.equal(entry.regionIds.length, 2);

  const summary = formatBodyMapLogSummary([entry]);
  assert.ok(summary.includes('Non-Diagnostic Communication Aid'));
  assert.ok(summary.includes('Chest + Upper Abdomen'));
  assert.ok(summary.includes('7/10'));
  assert.equal(formatBodyMapLogSummary([]), '');

  assert.equal(DEFAULT_PREFERENCES.speechPitch, 1.0);
  assert.ok(DEFAULT_PREFERENCES.pinnedTileIds.length > 0);
  assert.deepEqual(DEFAULT_PREFERENCES.savedSentences, []);
  assert.deepEqual(DEFAULT_PREFERENCES.bodyMapLogs, []);
});

test('Anatomy 3D explorer upgrades: flipped section planes, presets, and anatomical supplements integrity', () => {
  // Normal inversion & clipping plane params stay anchored at same anatomical coordinate
  assert.deepEqual(getSectionPlaneNormal('sagittal', false), [-1, 0, 0]);
  assert.deepEqual(getSectionPlaneNormal('sagittal', true), [1, 0, 0]);
  assert.deepEqual(getSectionPlaneNormal('coronal', true), [0, 0, 1]);
  assert.deepEqual(getSectionPlaneNormal('transverse', true), [0, 1, 0]);
  assert.equal(getSectionPlaneNormal('none', true), null);

  const stdSlice = computeSectionClipPlaneParams('transverse', 1.15, false);
  const flippedSlice = computeSectionClipPlaneParams('transverse', 1.15, true);
  assert.ok(stdSlice && flippedSlice);
  assert.deepEqual(stdSlice.normal, [0, -1, 0]);
  assert.equal(stdSlice.constant, 1.15);
  assert.deepEqual(flippedSlice.normal, [0, 1, 0]);
  assert.equal(flippedSlice.constant, -1.15);

  const noneSlice = computeSectionClipPlaneParams('none', 0.5, true);
  assert.equal(noneSlice, null);

  // Layer presets & anatomical section presets are valid
  assert.equal(DISSECTION_LAYER_PRESETS.length, 6);
  assert.ok(DISSECTION_LAYER_PRESETS.some((p) => p.id === 'skeletal-xray' && p.skeletalMode === 'xray'));
  assert.ok(
    DISSECTION_LAYER_PRESETS.some(
      (p) => p.id === 'cardiorespiratory' && !p.hiddenSystems.includes('cardiovascular')
    )
  );

  assert.equal(ANATOMICAL_SECTION_PRESETS.length, 5);
  assert.ok(
    ANATOMICAL_SECTION_PRESETS.every(
      (p) => ['sagittal', 'coronal', 'transverse'].includes(p.plane) && Number.isFinite(p.offset) && p.landmark.length > 3
    )
  );

  // Every anatomical structure has reviewed sub-parts, landmarks, and valid neighbor references
  const allStructureIds = new Set(ANATOMICAL_STRUCTURES.map((s) => s.id));
  for (const structure of ANATOMICAL_STRUCTURES) {
    const sup = ANATOMY_EXPLORER_SUPPLEMENTS[structure.id];
    assert.ok(sup, `Missing ANATOMY_EXPLORER_SUPPLEMENTS entry for ${structure.id}`);
    assert.ok(sup.vertebralOrLandmarks.length > 5);
    assert.ok(sup.typicalMeasurements.length > 5);
    assert.ok(sup.subParts.length >= 2, `Expected >=2 subParts for ${structure.id}`);
    for (const sp of sup.subParts) {
      assert.ok(sp.id && sp.label && sp.fmaTerm && sp.note);
    }
    for (const neighborId of sup.neighborIds) {
      assert.ok(allStructureIds.has(neighborId), `Invalid neighborId ${neighborId} on ${structure.id}`);
    }
  }
});

test('JeevaAcademy upgrades: expanded banks, session builder, breakdown analytics, flashcard maturity/custom cards, stages, streaks, and Markdown report', () => {
  // Expanded curriculum coverage across Botany, Zoology, Ecology, Evolution
  assert.ok(ACADEMY_MODULES.length >= 19);
  for (const subj of ['Botany', 'Zoology', 'Ecology', 'Evolution']) {
    assert.ok(ACADEMY_MODULES.some((m) => m.subject === subj), `Missing module for ${subj}`);
    assert.ok(ACADEMY_QUESTIONS.some((q) => q.subject === subj), `Missing question for ${subj}`);
    assert.ok(ACADEMY_SRS_CARDS.some((c) => c.subject === subj), `Missing flashcard for ${subj}`);
  }
  assert.ok(ACADEMY_QUESTIONS.length >= 30);
  assert.ok(ACADEMY_SRS_CARDS.length >= 24);

  // Assessment session builder filters by difficulty, weak-topic prioritization, and maxCount
  const weakFocused = buildAssessmentSession(ACADEMY_QUESTIONS, {
    mode: 'timed-exam',
    weakSubjects: ['Botany'],
    maxCount: 10,
  });
  assert.equal(weakFocused.length, 10);
  assert.equal(weakFocused[0].subject, 'Botany');

  const clinicalOnly = buildAssessmentSession(ACADEMY_QUESTIONS, {
    difficulty: 'Clinical',
  });
  assert.ok(clinicalOnly.length > 0 && clinicalOnly.every((q) => q.difficulty === 'Clinical'));

  // Attempt breakdown analytics & missed-question extraction
  const sampleQs = ACADEMY_QUESTIONS.slice(0, 4);
  const sampleAnswers: Record<string, number> = {
    [sampleQs[0].id]: sampleQs[0].correctIndex,
    [sampleQs[1].id]: sampleQs[1].correctIndex,
    [sampleQs[2].id]: sampleQs[2].correctIndex,
    [sampleQs[3].id]: (sampleQs[3].correctIndex + 1) % sampleQs[3].options.length,
  };
  const breakdown = computeAttemptBreakdown(sampleQs, sampleAnswers, 120);
  assert.equal(breakdown.correct, 3);
  assert.equal(breakdown.percentage, 75);
  assert.equal(breakdown.band, 'Proficient');
  assert.deepEqual(breakdown.missedQuestionIds, [sampleQs[3].id]);
  assert.equal(breakdown.averageSecondsPerQuestion, 30);
  assert.ok(breakdown.bySubject.length >= 1);

  // Flashcard maturity classification & deck telemetry
  const day1 = scheduleSpacedRepetitionCard(undefined, ACADEMY_SRS_CARDS[0].id, 'good', new Date('2026-12-01T08:00:00Z'));
  const day2 = scheduleSpacedRepetitionCard(day1, ACADEMY_SRS_CARDS[0].id, 'good', new Date('2026-12-02T08:00:00Z'));
  assert.equal(classifyFlashcardMaturity(undefined), 'new');
  assert.equal(classifyFlashcardMaturity(day1), 'learning');
  assert.equal(classifyFlashcardMaturity(day2), 'mastered');

  const deckStats = computeFlashcardDeckStats(
    ACADEMY_SRS_CARDS.slice(0, 3),
    {
      [ACADEMY_SRS_CARDS[0].id]: day2,
      [ACADEMY_SRS_CARDS[1].id]: day1,
    },
    '2026-12-02'
  );
  assert.equal(deckStats.masteredCount, 1);
  assert.equal(deckStats.learningCount, 1);
  assert.equal(deckStats.newCount, 1);
  assert.equal(deckStats.retentionPercent, 100);

  // Custom flashcard creation validation
  assert.equal(createCustomFlashcard({ front: 'ab', back: 'ok', subject: 'Botany' }).ok, false);
  const customCardRes = createCustomFlashcard({
    front: 'Which enzyme catalyzes carbon fixation in the Calvin cycle?',
    back: 'RuBisCO',
    subject: 'Botany',
    todayIso: '2026-12-08',
  });
  assert.equal(customCardRes.ok, true);

  // Track learning stages grouping
  const stages = buildTrackLearningStages(ACADEMY_MODULES, 'medical', ['mod-cardiac-anatomy']);
  assert.equal(stages.length, 3);
  assert.equal(stages[0].level, 'Foundational');
  assert.ok(stages[0].completedCount >= 1);

  // Streak calculation, progress summary, and Markdown export
  const snap: AcademyProgressSnapshot = {
    selectedTrack: 'medical',
    completedModuleIds: ['mod-cardiac-anatomy'],
    attempts: [
      {
        id: 'att-latest',
        title: 'Mock Exam',
        mode: 'timed-exam',
        subject: 'Multi-Subject',
        totalQuestions: 4,
        correctCount: 3,
        percentage: 75,
        durationSeconds: 120,
        completedAt: '2026-12-08T10:00:00Z',
        perQuestionResults: [],
      },
      {
        id: 'att-prev',
        title: 'Baseline',
        mode: 'mcq',
        subject: 'Cell Biology',
        totalQuestions: 4,
        correctCount: 2,
        percentage: 50,
        durationSeconds: 60,
        completedAt: '2026-12-07T10:00:00Z',
        perQuestionResults: [],
      },
    ],
    srsMap: { [ACADEMY_SRS_CARDS[0].id]: day2 },
    notes: [],
    bookmarks: [],
    customScheduleSlots: [],
    completedScheduleIds: [],
  };

  const summary = computeLearningProgressSummary(snap, ACADEMY_MODULES, '2026-12-08');
  assert.equal(summary.streakDays, 2);
  assert.equal(summary.scoreTrendDelta, 25);
  assert.equal(summary.bestScorePercent, 75);
  assert.equal(summary.totalStudyMinutes, 28); // 25m module + 3m quizzes

  const md = buildAcademyProgressMarkdown({
    snapshot: snap,
    trackTitle: 'Medical Students',
    modules: ACADEMY_MODULES,
    flashcards: ACADEMY_SRS_CARDS,
    exportedAtIso: '2026-12-08T12:00:00Z',
  });
  assert.ok(md.includes('# JeevaAcademy Learning & Progress Report'));
  assert.ok(md.includes('Study Streak: 2 day(s)'));
  assert.ok(md.includes('Mock Exam'));
});

test('All 16 biology disciplines: dedicated interactive labs, domain calculators, difficulty filtering, and expanded quiz banks', () => {
  // 1. All 16 topics & lessons have interactiveType !== 'none' and >= 3 verified quiz questions
  assert.equal(BIOLOGY_TOPICS.length, 16);
  const sourceIds = new Set(CURATED_SOURCES.map((s) => s.id));
  const coveredTypes = new Set<string>();

  for (const topic of BIOLOGY_TOPICS) {
    assert.ok(topic.interactiveType && topic.interactiveType !== 'none', `Missing interactiveType on topic ${topic.slug}`);
    assert.ok(INTERACTIVE_LAB_LABELS[topic.interactiveType], `Missing lab label for ${topic.interactiveType}`);
    assert.ok(DISCIPLINE_TO_ACADEMY_SUBJECT[topic.slug], `Missing Academy subject mapping for ${topic.slug}`);

    const lesson = getLessonDetail(topic.slug);
    assert.ok(lesson, `Missing lesson for ${topic.slug}`);
    assert.notEqual(lesson.interactiveType, 'none', `Expected active lab for ${topic.slug}`);
    coveredTypes.add(lesson.interactiveType);
    assert.ok(lesson.quiz.length >= 3, `Expected >= 3 quiz questions for ${topic.slug}, got ${lesson.quiz.length}`);
    for (const q of lesson.quiz) {
      assert.ok(sourceIds.has(q.sourceId), `Invalid sourceId ${q.sourceId} on ${topic.slug}/${q.id}`);
      assert.ok(q.options.length >= 3);
      assert.ok(q.correctIndex >= 0 && q.correctIndex < q.options.length);
    }
  }
  assert.equal(coveredTypes.size, 16);

  // 2. Difficulty filtering in filterBiologyTopics preserves 3-arg compatibility and supports 4-arg difficulty filter
  assert.equal(filterBiologyTopics(BIOLOGY_TOPICS, '', 'all').length, 16);
  const clinicalTopics = filterBiologyTopics(BIOLOGY_TOPICS, '', 'all', 'Clinical');
  assert.ok(clinicalTopics.length >= 3 && clinicalTopics.every((t) => t.difficulty === 'Clinical'));

  // 3. Genetics Punnett square & DNA transcription/translation
  const mono = computePunnettSquare('Aa', 'Aa');
  assert.deepEqual(mono.genotypeCounts, { AA: 1, Aa: 2, aa: 1 });
  assert.equal(mono.dominantPhenotypePercent, 75);
  assert.equal(mono.recessivePhenotypePercent, 25);

  const testCross = computePunnettSquare('AA', 'aa');
  assert.deepEqual(testCross.genotypeCounts, { AA: 0, Aa: 4, aa: 0 });
  assert.equal(testCross.dominantPhenotypePercent, 100);

  const dna = transcribeTranslateDna('TACGAAAGTTCAATT');
  assert.equal(dna.mrnaStrand, 'AUGCUUUCAAGUUAA');
  assert.equal(dna.codons[0].codon, 'AUG');
  assert.equal(dna.codons[0].aminoAcid, 'Met (Start)');
  assert.equal(dna.codons[dna.codons.length - 1].aminoAcid, 'Stop');
  assert.equal(dna.gcPercent, Math.round((4 / 15) * 100));

  // 4. Biochemistry Michaelis-Menten kinetics & inhibition modes
  const baseMm = computeMichaelisMentenCurve(100, 10, 'none', 2.0);
  const compMm = computeMichaelisMentenCurve(100, 10, 'competitive', 2.0);
  const noncompMm = computeMichaelisMentenCurve(100, 10, 'noncompetitive', 2.0);
  assert.equal(baseMm.effectiveVmax, 100);
  assert.equal(baseMm.effectiveKm, 10);
  assert.equal(compMm.effectiveVmax, 100);
  assert.equal(compMm.effectiveKm, 20);
  assert.equal(noncompMm.effectiveVmax, 50);
  assert.equal(noncompMm.effectiveKm, 10);
  assert.ok(compMm.rateAt20mM < baseMm.rateAt20mM);
  assert.ok(noncompMm.rateAt20mM < baseMm.rateAt20mM);

  // 5. Physiology Cardiac Output & Oxygen Delivery (DO2)
  const restHemo = computeCardiacHemodynamics(70, 70, 15, 98);
  assert.equal(restHemo.cardiacOutputLMin, 4.9);
  assert.equal(restHemo.regimeLabel, 'Normal Resting Cardiac Output');
  assert.ok(restHemo.oxygenDeliveryMlMin > 900);

  const exerciseHemo = computeCardiacHemodynamics(150, 100, 15, 98);
  assert.equal(exerciseHemo.cardiacOutputLMin, 15);
  assert.equal(exerciseHemo.regimeLabel, 'Exercise / Hyperdynamic Output');

  // 6. Pharmacology ADME first-order elimination curve
  const adme = computePharmacologyDecayCurve(500, 6, 80, 40);
  assert.equal(adme.peakPlasmaMgL, 10);
  assert.equal(adme.concentrationAt12h, 2.5); // 2 half-lives -> 25% of 10
  assert.equal(adme.percentClearedAt24h, 94); // 1 - (1/16) = 93.75% -> 94%

  // 7. Ecology 10% trophic pyramid & Evolution Hardy-Weinberg equilibrium
  const pyramid = computeTrophicPyramid(10000, 10);
  assert.equal(pyramid.length, 4);
  assert.equal(pyramid[0].energyKcal, 10000);
  assert.equal(pyramid[1].energyKcal, 1000);
  assert.equal(pyramid[2].energyKcal, 100);
  assert.equal(pyramid[3].energyKcal, 10);

  const hw = computeHardyWeinberg(0.2);
  assert.equal(hw.p, 0.8);
  assert.equal(hw.pSquared, 0.64);
  assert.equal(hw.twoPq, 0.32);
  assert.equal(hw.qSquared, 0.04);
  assert.equal(hw.countsPer1000.heterozygousCarriers, 320);
});


