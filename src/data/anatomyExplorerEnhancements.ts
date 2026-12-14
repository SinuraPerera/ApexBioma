export interface OrganSubPartSpec {
  id: string;
  label: string;
  fmaTerm?: string;
  note: string;
  isInternal?: boolean;
}

export interface StructureExplorerSupplement {
  vertebralOrLandmarks: string;
  typicalMeasurements: string;
  recommendedSectionPlane: 'sagittal' | 'coronal' | 'transverse';
  recommendedSectionOffset: number;
  neighborIds: string[];
  subParts: OrganSubPartSpec[];
}

/**
 * Curated anatomical sub-part annotations, topographical neighbor links, and
 * morphometric reference facts aligned with OpenStax Anatomy & Physiology 2e and
 * the UW Foundational Model of Anatomy (FMA).
 */
export const ANATOMY_EXPLORER_SUPPLEMENTS: Record<string, StructureExplorerSupplement> = {
  cranium: {
    vertebralOrLandmarks: 'Cranial base (anterior, middle, posterior fossae); articulates at C1',
    typicalMeasurements: 'Adult endocranial volume ~1,300–1,500 cm³; 22 bones (8 cranial + 14 facial)',
    recommendedSectionPlane: 'sagittal',
    recommendedSectionOffset: 0,
    neighborIds: ['brain', 'vertebral-column', 'skeletal-musculature'],
    subParts: [
      {
        id: 'neurocranium',
        label: 'Calvaria & Neurocranium',
        fmaTerm: 'Neurocranium (FMA:53672)',
        note: 'Protective cranial vault composed of frontal, parietal, temporal, occipital, sphenoid, and ethmoid bones joined by fibrous sutures.',
      },
      {
        id: 'facial-maxilla',
        label: 'Maxilla & Orbital Rims',
        fmaTerm: 'Viscerocranium (FMA:53673)',
        note: 'Forms the upper jaw, hard palate, nasal aperture, and inferior orbital floor housing sensory cranial openings.',
      },
      {
        id: 'mandible',
        label: 'Mandible & Dental Arcade',
        fmaTerm: 'Mandibula (FMA:52748)',
        note: 'Only freely mobile skull bone, articulating bilaterally at the temporomandibular joints (TMJ) and anchoring the lower teeth.',
      },
      {
        id: 'zygomatic-arch',
        label: 'Zygomatic Arches',
        fmaTerm: 'Arcus zygomaticus (FMA:53139)',
        note: 'Lateral cheek bridges serving as the origin for the masseter muscle and protecting the temporal fossa.',
      },
    ],
  },
  brain: {
    vertebralOrLandmarks: 'Intracranial cavity superior to tentorium cerebelli & foramen magnum',
    typicalMeasurements: 'Adult mass ~1,300–1,400 g (~2% body weight); ~86 billion neurons',
    recommendedSectionPlane: 'sagittal',
    recommendedSectionOffset: 0,
    neighborIds: ['cranium', 'vertebral-column'],
    subParts: [
      {
        id: 'cerebral-cortex',
        label: 'Cerebral Hemispheres',
        fmaTerm: 'Hemispherium cerebri (FMA:61817)',
        note: 'Folded neocortical gyri and sulci divided into frontal, parietal, temporal, and occipital lobes across the longitudinal fissure.',
      },
      {
        id: 'corpus-callosum',
        label: 'Corpus Callosum & Ventricles',
        fmaTerm: 'Corpus callosum (FMA:86464)',
        note: 'Dense commissural white-matter arch bridging left and right hemispheres superior to the CSF-filled lateral and third ventricles.',
        isInternal: true,
      },
      {
        id: 'cerebellum',
        label: 'Cerebellum',
        fmaTerm: 'Cerebellum (FMA:67944)',
        note: 'Posterior fossa coordinator of motor timing, balance, posture, and fine movement calibration via Purkinje-cell circuits.',
      },
      {
        id: 'brainstem',
        label: 'Pons & Medulla Brainstem',
        fmaTerm: 'Truncus encephali (FMA:79876)',
        note: 'Houses cranial nerve nuclei (III–XII) and autonomic centers regulating respiration, heart rate, and vasomotor tone.',
      },
    ],
  },
  'vertebral-column': {
    vertebralOrLandmarks: 'C1 (Atlas) through S1–S5 Sacrum & Coccyx; conus ends L1–L2',
    typicalMeasurements: 'Adult length ~70 cm (male) / ~60 cm (female); 33 embryonic segments',
    recommendedSectionPlane: 'sagittal',
    recommendedSectionOffset: 0,
    neighborIds: ['cranium', 'brain', 'thoracic-cage', 'pelvic-girdle', 'kidneys'],
    subParts: [
      {
        id: 'vertebral-bodies',
        label: 'Vertebral Bodies & Arches',
        fmaTerm: 'Corpus vertebrae (FMA:11949)',
        note: 'Load-bearing trabecular centra increasing in cross-section from cervical to lumbar levels, with posterior spinous and transverse levers.',
      },
      {
        id: 'intervertebral-discs',
        label: 'Intervertebral Discs',
        fmaTerm: 'Discus intervertebralis (FMA:10446)',
        note: 'Concentric fibrocartilaginous annulus fibrosus rings cushioning a hydrated nucleus pulposus between adjacent centra.',
      },
      {
        id: 'spinal-cord-canal',
        label: 'Spinal Cord & Canal Core',
        fmaTerm: 'Medulla spinalis (FMA:7647)',
        note: 'Central neural axis protected inside aligned vertebral foramina, terminating near L1–L2 as the conus medullaris and cauda equina.',
        isInternal: true,
      },
      {
        id: 'sacrum',
        label: 'Sacrum & Coccyx',
        fmaTerm: 'Os sacrum (FMA:16202)',
        note: 'Five fused sacral vertebrae forming the posterior pelvic wall and transferring axial weight across sacroiliac joints.',
      },
    ],
  },
  'thoracic-cage': {
    vertebralOrLandmarks: 'T1–T12 posteriorly; Sternal Angle (Manubriosternal) marks T4/T5 & Rib 2',
    typicalMeasurements: '12 paired ribs (1–7 true, 8–10 false, 11–12 floating) + sternum',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.02,
    neighborIds: ['heart', 'lungs', 'trachea-bronchi', 'diaphragm', 'vertebral-column'],
    subParts: [
      {
        id: 'sternum',
        label: 'Sternum (Manubrium, Body, Xiphoid)',
        fmaTerm: 'Sternum (FMA:7485)',
        note: 'Anterior midline flat bone anchoring clavicles and costal cartilages 1–7; sternal angle at T4/T5 locates the second rib.',
      },
      {
        id: 'ribs-cartilage',
        label: 'Ribs & Costal Cartilages',
        fmaTerm: 'Costae et cartilagines costales (FMA:7574)',
        note: 'Curved osseous rib blades transitioning anteriorly into flexible hyaline costal cartilage that enables thoracic chest expansion.',
      },
      {
        id: 'clavicles',
        label: 'Clavicles',
        fmaTerm: 'Clavicula (FMA:13321)',
        note: 'S-shaped struts bracing the shoulder girdle from the manubrium to the acromion and shielding the subclavian vessels.',
      },
      {
        id: 'scapulae',
        label: 'Scapulae (Posterior Shoulder Blades)',
        fmaTerm: 'Scapula (FMA:13394)',
        note: 'Paired triangular posterior bones gliding over ribs 2–7 and anchoring rotator cuff and trapezius musculature.',
      },
    ],
  },
  heart: {
    vertebralOrLandmarks: 'Middle mediastinum (T5–T8); apex at left 5th intercostal space, midclavicular line',
    typicalMeasurements: 'Adult mass ~250–350 g (~12 × 8.5 × 6 cm); stroke volume ~70 mL/beat',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.04,
    neighborIds: ['lungs', 'trachea-bronchi', 'thoracic-cage', 'diaphragm'],
    subParts: [
      {
        id: 'ventricles',
        label: 'Ventricular Myocardium & Apex',
        fmaTerm: 'Ventriculus cordis (FMA:7101)',
        note: 'Thick-walled left ventricle generates systemic arterial pressure; crescentic right ventricle pumps venous blood to the lungs.',
      },
      {
        id: 'internal-chambers',
        label: 'Interventricular Septum & Chambers',
        fmaTerm: 'Septum interventriculare (FMA:7133)',
        note: 'Muscular and membranous partition separating oxygenated left chambers from deoxygenated right chambers alongside atrioventricular valve rings.',
        isInternal: true,
      },
      {
        id: 'atria',
        label: 'Right & Left Atria + Auricles',
        fmaTerm: 'Atrium cordis (FMA:7096)',
        note: 'Thin-walled receiving chambers housing the sinoatrial (SA) pacemaker node near the SVC junction and four pulmonary vein inlets.',
      },
      {
        id: 'aorta',
        label: 'Ascending Aorta & Aortic Arch',
        fmaTerm: 'Arcus aortae (FMA:3768)',
        note: 'Gives rise to brachiocephalic, left common carotid, and left subclavian trunks before descending posterior to the left hilum.',
      },
      {
        id: 'pulmonary-trunk',
        label: 'Pulmonary Trunk & Bifurcation',
        fmaTerm: 'Truncus pulmonalis (FMA:8615)',
        note: 'Arises anteriorly from the right ventricular conus arteriosus and divides beneath the aortic arch into left and right pulmonary arteries.',
      },
      {
        id: 'venae-cavae',
        label: 'Superior & Inferior Venae Cavae',
        fmaTerm: 'Vena cava superior / inferior (FMA:4720)',
        note: 'Return systemic venous blood from upper and lower body compartments directly into the smooth-walled sinus venarum of the right atrium.',
      },
      {
        id: 'coronary-vessels',
        label: 'Coronary Arteries & Cardiac Veins',
        fmaTerm: 'Arteriae coronariae (FMA:50039)',
        note: 'LAD, circumflex, and right coronary arteries course through epicardial adipose sulci to perfuse the myocardium during diastole.',
      },
    ],
  },
  lungs: {
    vertebralOrLandmarks: 'Pleural cavities from 1st rib apex down to 6th rib (midclavicular) / T10 posteriorly',
    typicalMeasurements: 'Total lung capacity ~5.8–6.0 L; ~300–480 million alveoli (~70 m² exchange surface)',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.0,
    neighborIds: ['trachea-bronchi', 'heart', 'diaphragm', 'thoracic-cage'],
    subParts: [
      {
        id: 'right-lung',
        label: 'Right Lung (3 Lobes)',
        fmaTerm: 'Pulmo dexter (FMA:7309)',
        note: 'Superior, middle, and inferior lobes separated by horizontal and oblique fissures; slightly shorter and wider due to the liver below.',
      },
      {
        id: 'left-lung',
        label: 'Left Lung (2 Lobes & Cardiac Notch)',
        fmaTerm: 'Pulmo sinister (FMA:7310)',
        note: 'Superior and inferior lobes divided by a single oblique fissure, indented medially by the cardiac notch and lingula.',
      },
      {
        id: 'intrapulmonary-bronchi',
        label: 'Intrapulmonary Bronchial Tree',
        fmaTerm: 'Arbor bronchialis (FMA:7393)',
        note: 'Lobar and segmental bronchi branching deep inside each lung parenchyma alongside pulmonary arterial tributaries.',
        isInternal: true,
      },
    ],
  },
  'trachea-bronchi': {
    vertebralOrLandmarks: 'C6 (cricoid) down to T4–T5 carina bifurcation',
    typicalMeasurements: 'Tracheal length ~10–12 cm; internal diameter ~1.8–2.2 cm; 16–20 C-shaped rings',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.02,
    neighborIds: ['lungs', 'heart', 'thoracic-cage', 'vertebral-column'],
    subParts: [
      {
        id: 'tracheal-wall',
        label: 'Tracheal Tube & Fibromuscular Wall',
        fmaTerm: 'Trachea (FMA:7394)',
        note: 'Conduit lined by pseudostratified ciliated columnar epithelium with posteriorly located trachealis smooth muscle.',
      },
      {
        id: 'cartilage-rings',
        label: 'Hyaline C-Rings & Carina',
        fmaTerm: 'Cartilagines tracheales (FMA:7448)',
        note: 'Incomplete hyaline cartilage rings prevent inspiratory collapse while the carina ridge triggers strong cough reflexes.',
      },
      {
        id: 'main-bronchi',
        label: 'Right & Left Main Bronchi',
        fmaTerm: 'Bronchi principales (FMA:7395)',
        note: 'The right main bronchus is wider, shorter, and more vertical than the left, entering the pulmonary hilum at T5.',
      },
    ],
  },
  liver: {
    vertebralOrLandmarks: 'Right upper quadrant & epigastrium beneath ribs 7–11 and right hemidiaphragm',
    typicalMeasurements: 'Adult mass ~1.4–1.6 kg (largest internal visceral gland); 8 Couinaud segments',
    recommendedSectionPlane: 'transverse',
    recommendedSectionOffset: 0.87,
    neighborIds: ['diaphragm', 'stomach', 'pancreas', 'kidneys', 'intestines'],
    subParts: [
      {
        id: 'right-lobe',
        label: 'Right Hepatic Lobe',
        fmaTerm: 'Lobus hepatis dexter (FMA:13364)',
        note: 'Bulk of hepatic parenchyma resting beneath the right dome of the diaphragm and impressing the right kidney posteriorly.',
      },
      {
        id: 'left-lobe',
        label: 'Left Hepatic Lobe',
        fmaTerm: 'Lobus hepatis sinister (FMA:13365)',
        note: 'Tapered wedge extending across the midline over the lesser curvature of the stomach.',
      },
      {
        id: 'ligaments',
        label: 'Falciform & Round Ligaments',
        fmaTerm: 'Ligamentum falciforme hepatis (FMA:14056)',
        note: 'Peritoneal fold attaching the liver to the anterior abdominal wall, enclosing the obliterated umbilical vein (ligamentum teres).',
      },
      {
        id: 'gallbladder-biliary',
        label: 'Gallbladder & Biliary Ducts',
        fmaTerm: 'Vesica biliaris (FMA:7202)',
        note: 'Pear-shaped sac beneath the right lobe concentrating hepatic bile and draining via the cystic and common bile ducts.',
      },
      {
        id: 'hepatic-vasculature',
        label: 'Portal Triad & Hepatic Vessels',
        fmaTerm: 'Vena portae hepatis (FMA:14330)',
        note: 'Dual hepatic perfusion combining nutrient-rich portal venous inflow (~75%) with oxygenated hepatic arterial flow (~25%).',
        isInternal: true,
      },
    ],
  },
  stomach: {
    vertebralOrLandmarks: 'Left upper quadrant & epigastrium (T10 cardia to L1 pylorus)',
    typicalMeasurements: 'Empty volume ~50 mL; distensible to ~1.5–2.0 L postprandially',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.04,
    neighborIds: ['liver', 'spleen', 'pancreas', 'diaphragm', 'intestines'],
    subParts: [
      {
        id: 'fundus-body',
        label: 'Gastric Fundus & Body',
        fmaTerm: 'Fundus et corpus gastricum (FMA:14559)',
        note: 'Dome-shaped upper storage region and central secretory body containing parietal (HCl) and chief (pepsinogen) cells.',
      },
      {
        id: 'pylorus',
        label: 'Pyloric Antrum & Sphincter',
        fmaTerm: 'Pylorus (FMA:14585)',
        note: 'Muscular grinding region and thickened circular sphincter metering chyme into the superior duodenum.',
      },
      {
        id: 'gastric-rugae',
        label: 'Internal Mucosal Rugae',
        fmaTerm: 'Plicae gastricae (FMA:14910)',
        note: 'Longitudinal submucosal folds inside the lumen that flatten as the stomach distends during a meal.',
        isInternal: true,
      },
    ],
  },
  pancreas: {
    vertebralOrLandmarks: 'Retroperitoneal at L1–L2 transpyloric plane, posterior to stomach',
    typicalMeasurements: 'Length ~12–15 cm; mass ~70–100 g',
    recommendedSectionPlane: 'transverse',
    recommendedSectionOffset: 0.8,
    neighborIds: ['stomach', 'liver', 'spleen', 'kidneys', 'intestines'],
    subParts: [
      {
        id: 'pancreatic-head',
        label: 'Head & Uncinate Process',
        fmaTerm: 'Caput pancreatis (FMA:14516)',
        note: 'Nested in the C-loop of the duodenum anteriorly to the inferior vena cava and traversed by the distal common bile duct.',
      },
      {
        id: 'pancreatic-body-tail',
        label: 'Neck, Body & Tail',
        fmaTerm: 'Corpus et cauda pancreatis (FMA:14518)',
        note: 'Crosses midline anterior to the aorta and SMA; the tail enters the splenorenal ligament toward the splenic hilum.',
      },
      {
        id: 'pancreatic-duct',
        label: 'Main Pancreatic Duct (Wirsung)',
        fmaTerm: 'Ductus pancreaticus (FMA:14541)',
        note: 'Central exocrine collecting duct delivering bicarbonate and digestive zymogens to the hepatopancreatic ampulla.',
        isInternal: true,
      },
    ],
  },
  spleen: {
    vertebralOrLandmarks: 'Left hypochondriac region beneath ribs 9–11 along the 10th rib axis',
    typicalMeasurements: 'Classic clinical rule: ~1 × 3 × 5 inches (~12 × 7 × 4 cm); mass ~150 g',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: -0.04,
    neighborIds: ['stomach', 'pancreas', 'kidneys', 'diaphragm', 'thoracic-cage'],
    subParts: [
      {
        id: 'splenic-parenchyma',
        label: 'Diaphragmatic Surface & Notched Border',
        fmaTerm: 'Splen (FMA:7196)',
        note: 'Smooth convex lateral surface resting against ribs 9–11 with characteristic anterior notches reflecting embryonic lobulation.',
      },
      {
        id: 'splenic-hilum',
        label: 'Splenic Hilum & Vessels',
        fmaTerm: 'Hilum splenicum (FMA:15830)',
        note: 'Medial entry point for the tortuous splenic artery and splenic vein adjacent to the pancreatic tail.',
      },
    ],
  },
  kidneys: {
    vertebralOrLandmarks: 'Retroperitoneal T12–L3 (right kidney ~1–2 cm lower due to liver)',
    typicalMeasurements: 'Each ~11 × 6 × 3 cm; mass ~125–170 g; ~1 million nephrons per kidney',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: -0.08,
    neighborIds: ['vertebral-column', 'liver', 'pancreas', 'spleen', 'urinary-bladder'],
    subParts: [
      {
        id: 'renal-cortex',
        label: 'Renal Cortex & Capsule',
        fmaTerm: 'Cortex renalis (FMA:15581)',
        note: 'Outer filtering zone housing renal corpuscles (glomeruli) and convoluted tubules.',
      },
      {
        id: 'renal-medulla',
        label: 'Medullary Pyramids & Renal Pelvis',
        fmaTerm: 'Pelvis renalis (FMA:15575)',
        note: 'Conical medullary pyramids draining urine across minor and major calyces into the funnel-shaped renal pelvis.',
        isInternal: true,
      },
      {
        id: 'adrenal-glands',
        label: 'Suprarenal (Adrenal) Glands',
        fmaTerm: 'Glandula suprarenalis (FMA:9604)',
        note: 'Endocrine caps perched on the superomedial renal poles, secreting cortisol, aldosterone, and catecholamines.',
      },
      {
        id: 'renal-vessels',
        label: 'Renal Arteries & Veins',
        fmaTerm: 'Arteria et vena renalis (FMA:14751)',
        note: 'Short high-flow vascular pedicles receiving ~20–25% of resting cardiac output directly from the abdominal aorta.',
      },
      {
        id: 'ureters',
        label: 'Ureters',
        fmaTerm: 'Ureter (FMA:9704)',
        note: 'Retroperitoneal muscular tubes descending along psoas major to enter the posterior urinary bladder.',
      },
    ],
  },
  'pelvic-girdle': {
    vertebralOrLandmarks: 'L5–S1 lumbosacral junction down to pubic symphysis & ischial tuberosities',
    typicalMeasurements: 'Transverse pelvic inlet ~13 cm; acetabular socket diameter ~5 cm',
    recommendedSectionPlane: 'transverse',
    recommendedSectionOffset: 0.48,
    neighborIds: ['vertebral-column', 'urinary-bladder', 'lower-limb-skeleton', 'intestines'],
    subParts: [
      {
        id: 'ilium-wings',
        label: 'Iliac Wings & Crests',
        fmaTerm: 'Os ilium (FMA:16589)',
        note: 'Flared superior hip plates cradling abdominal viscera and anchoring gluteal and abdominal muscles.',
      },
      {
        id: 'pubic-symphysis',
        label: 'Pubic Rami & Symphysis',
        fmaTerm: 'Symphysis pubica (FMA:16950)',
        note: 'Anterior fibrocartilaginous midline joint bridging the paired pubic bones just anterior to the urinary bladder.',
      },
    ],
  },
  'urinary-bladder': {
    vertebralOrLandmarks: 'Subperitoneal anterior pelvis directly posterior to pubic symphysis',
    typicalMeasurements: 'Typical functional capacity ~350–500 mL; urothelial detrusor wall',
    recommendedSectionPlane: 'sagittal',
    recommendedSectionOffset: 0,
    neighborIds: ['pelvic-girdle', 'kidneys', 'intestines'],
    subParts: [
      {
        id: 'detrusor-dome',
        label: 'Detrusor Dome & Apex',
        fmaTerm: 'Vesica urinaria (FMA:15900)',
        note: 'Three-layered smooth muscle reservoir distending superiorly into the lower abdomen when filled.',
      },
      {
        id: 'trigone-ureteral',
        label: 'Vesical Trigone & Neck',
        fmaTerm: 'Trigonum vesicae (FMA:15912)',
        note: 'Smooth triangular base receiving paired ureteric orifices superiorly and funneling into the internal urethral orifice.',
        isInternal: true,
      },
    ],
  },
  'upper-limb-skeleton': {
    vertebralOrLandmarks: 'Glenohumeral joint across humerus, elbow, radius & ulna',
    typicalMeasurements: 'Humerus ~30–33 cm; forearm pronation/supination arc ~150°',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0,
    neighborIds: ['thoracic-cage', 'skeletal-musculature'],
    subParts: [
      {
        id: 'humerus',
        label: 'Humeral Head & Shaft',
        fmaTerm: 'Humerus (FMA:13303)',
        note: 'Long proximal arm bone articulating at the shallow glenoid fossa and distal trochlea/capitulum.',
      },
      {
        id: 'radius-ulna',
        label: 'Radius & Ulna',
        fmaTerm: 'Radius et ulna (FMA:23463)',
        note: 'Parallel forearm bones connected by an interosseous membrane; the radius pivots around the ulna during pronation.',
      },
    ],
  },
  'lower-limb-skeleton': {
    vertebralOrLandmarks: 'Acetabular hip joint down through femur, patella, tibia & fibula',
    typicalMeasurements: 'Femur ~43–47 cm (longest & strongest human bone)',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0,
    neighborIds: ['pelvic-girdle', 'skeletal-musculature'],
    subParts: [
      {
        id: 'femur',
        label: 'Femoral Head, Neck & Shaft',
        fmaTerm: 'Femur (FMA:9611)',
        note: 'Angled femoral neck transfers trunk weight from the pelvic acetabulum to the medial knee condyles.',
      },
      {
        id: 'patella',
        label: 'Patella (Sesamoid Kneecap)',
        fmaTerm: 'Patella (FMA:24485)',
        note: 'Increases the mechanical lever arm of the quadriceps tendon across the anterior knee joint.',
      },
      {
        id: 'tibia-fibula',
        label: 'Tibia & Fibula',
        fmaTerm: 'Tibia et fibula (FMA:24476)',
        note: 'Weight-bearing medial tibia paired with the slender lateral fibula stabilizing the ankle mortise.',
      },
    ],
  },
  'skeletal-musculature': {
    vertebralOrLandmarks: 'Superficial & deep somatic envelope spanning neck, trunk, and limbs',
    typicalMeasurements: '~640–650 named skeletal muscles (~35–45% of adult body mass)',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.05,
    neighborIds: ['thoracic-cage', 'vertebral-column', 'upper-limb-skeleton', 'lower-limb-skeleton'],
    subParts: [
      {
        id: 'pectoralis-deltoid',
        label: 'Pectoralis Major & Deltoid',
        fmaTerm: 'Musculus pectoralis major (FMA:9627)',
        note: 'Convergent anterior chest fan and three-headed shoulder cap driving humeral adduction, flexion, and abduction.',
      },
      {
        id: 'rectus-obliques',
        label: 'Rectus Abdominis & Obliques',
        fmaTerm: 'Musculus rectus abdominis (FMA:9628)',
        note: 'Segmented strap muscles divided by tendinous intersections along the linea alba to flex the trunk and compress viscera.',
      },
      {
        id: 'limb-flexors-quads',
        label: 'Brachial & Quadriceps Sleeves',
        fmaTerm: 'Musculus quadriceps femoris (FMA:22428)',
        note: 'Major appendicular flexor and extensor compartments acting across elbow, knee, and ankle joints.',
      },
    ],
  },
  diaphragm: {
    vertebralOrLandmarks: 'Thoracoabdominal partition; Caval T8, Esophageal T10, Aortic T12 hiatuses',
    typicalMeasurements: 'Right dome ~1–2 cm higher than left; excursion ~1.5–7 cm during breathing',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0,
    neighborIds: ['lungs', 'heart', 'liver', 'stomach', 'thoracic-cage'],
    subParts: [
      {
        id: 'muscular-domes',
        label: 'Right & Left Muscular Hemidomes',
        fmaTerm: 'Diaphragma (FMA:13295)',
        note: 'Radially arranged skeletal muscle fibers originating from xiphoid, lower six ribs, and lumbar crura.',
      },
      {
        id: 'central-tendon',
        label: 'Trefoil Central Tendon',
        fmaTerm: 'Centrum tendineum (FMA:58268)',
        note: 'Aponeurotic collagen sheet fused superiorly to the fibrous pericardium and pierced at T8 by the inferior vena cava.',
      },
    ],
  },
  intestines: {
    vertebralOrLandmarks: 'Infracolic abdomen & pelvic brim from pylorus/ileocecal valve to rectum',
    typicalMeasurements: 'Small intestine ~6 m; Large intestine ~1.5 m; villi + microvilli ~250 m²',
    recommendedSectionPlane: 'coronal',
    recommendedSectionOffset: 0.02,
    neighborIds: ['stomach', 'liver', 'pancreas', 'urinary-bladder', 'pelvic-girdle'],
    subParts: [
      {
        id: 'small-intestine',
        label: 'Jejunum & Ileum Coils',
        fmaTerm: 'Intestinum tenue (FMA:7200)',
        note: 'Mesentery-suspended loops lined by plicae circulares and villi responsible for >90% of nutrient and water absorption.',
      },
      {
        id: 'large-intestine',
        label: 'Haustrated Colon Frame',
        fmaTerm: 'Intestinum crassum (FMA:7201)',
        note: 'Ascending, transverse, descending, and sigmoid colon segments marked by taeniae coli and saccular haustra.',
      },
      {
        id: 'cecum-appendix',
        label: 'Cecum & Vermiform Appendix',
        fmaTerm: 'Appendix vermiformis (FMA:14542)',
        note: 'Right lower quadrant ileocecal pouch with mucosa-associated lymphoid tissue (MALT) at the convergence of taeniae coli.',
      },
    ],
  },
};
