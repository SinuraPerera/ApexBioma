import type { AnatomicalStructureRecord } from '../utils/anatomyLogic';

export const ANATOMICAL_STRUCTURES: AnatomicalStructureRecord[] = [
  {
    id: 'cranium',
    commonName: 'Cranium (Skull)',
    latinName: 'Cranium',
    sinhalaName: 'හිස්කබල',
    tamilName: 'மண்டையோடு',
    fmaId: 'FMA:46565',
    systemId: 'skeletal',
    regionId: 'head-neck',
    location:
      'Superior end of the axial skeleton, resting atop the atlas (C1 vertebra) at the atlanto-occipital joint.',
    classification:
      'Axial skeleton; composite of 22 cranial and facial bones joined predominantly by fibrous sutures (plus paired temporomandibular synovial joints).',
    meshAliases: ['cranium', 'skull', 'calvaria', 'neurocranium', 'fma46565', 'calibration_cranium'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:46565 — Cranium (Osteological Taxonomy)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 7, Section 7.2: The Skull (Axial Skeleton)' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified FMA identifier, cranial sutures/fossae, vasculature, and dual-depth clinical correlates against OpenStax A&P 2e.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The bony framework of the head that houses and shields the brain, eyes, inner ears, and upper breathing and feeding passages.',
      mainFunctions: [
        'Protects the delicate brain from external mechanical impact.',
        'Provides rigid bony sockets (orbits) and cavities for sight, hearing, smell, and taste organs.',
        'Supports the jaw and teeth for chewing and speech articulation.',
      ],
      externalFeatures:
        'Consists of a smooth rounded dome (neurocranium) above and the contoured facial skeleton (viscerocranium) in front, including eye sockets, nasal opening, and cheekbones.',
      internalFeatures:
        'Inner cranial base is divided into three stepped basins (anterior, middle, and posterior cranial fossae) lined by tough dura mater.',
      anatomicalRelations:
        'Surrounds the brain and meninges internally; articulates inferiorly with the cervical spine (C1); covered externally by the scalp and facial muscles.',
      bloodSupply:
        'External branches of the external carotid artery (superficial temporal, occipital, maxillary arteries) and internal meningeal branches.',
      venousDrainage:
        'Diploic veins within spongy bone drain into dural venous sinuses and scalp veins via emissary veins.',
      nerveSupply:
        'Periosteum and overlying scalp innervated by branches of the trigeminal nerve (CN V) anteriorly and upper cervical nerves (C2–C3) posteriorly.',
      clinicalAnatomy:
        'The pterion—where frontal, parietal, sphenoid, and temporal bones meet—is relatively thin and overlies the anterior branch of the middle meningeal artery.',
      histology:
        'Flat cranial bones show a trilaminar sandwich structure: outer and inner tables of compact cortical bone enclosing spongy trabecular diploë.',
      embryology:
        'Cranial vault bones form via intramembranous ossification from neural crest and paraxial mesoderm, leaving soft fontanelles at birth that later fuse.',
    },
    medical: {
      summary:
        'Subdivided into the neurocranium (8 bones: frontal, occipital, sphenoid, ethmoid, paired parietal, paired temporal) and viscerocranium (14 bones).',
      mainFunctions: [
        'Rigid neuroprotective vault maintaining intracranial volume constraints (Monro–Kellie doctrine).',
        'Transmits cranial nerves I–XII and major neurovascular bundles through defined basal foramina.',
        'Provides attachment ridges (nuchal lines, temporal lines, mastoid process) for masticatory and cervical musculature.',
      ],
      externalFeatures:
        'Norma verticalis shows coronal, sagittal, and lambdoid sutures; norma basalis exhibits the foramen magnum, occipital condyles, styloid/mastoid processes, and hard palate.',
      internalFeatures:
        'Anterior, middle, and posterior cranial fossae separated by lesser wings of sphenoid and petrous temporal ridges; grooved internally by middle meningeal vessels.',
      anatomicalRelations:
        'Internal periosteal dura adheres firmly to sutures; inferiorly articulates at the atlanto-occipital condylar joints; anteriorly houses paranasal air sinuses.',
      bloodSupply:
        'Middle meningeal artery (from maxillary artery via foramen spinosum), diploic vessels, and periosteal twigs from superficial temporal, occipital, and supraorbital arteries.',
      venousDrainage:
        'Frontal, anterior temporal, posterior temporal, and occipital diploic veins communicating with superior sagittal, transverse, and cavernous dural sinuses.',
      nerveSupply:
        'Sensory periosteal innervation via ophthalmic (CN V1), maxillary (CN V2), and mandibular (CN V3) divisions anteriorly; greater/lesser occipital nerves (C2–C3) posteriorly.',
      clinicalAnatomy:
        'Basilar skull fractures across the anterior or middle cranial fossae can produce CSF rhinorrhea/otorrhea, periorbital ecchymosis, or Battle sign over the mastoid.',
      histology:
        'Compact lamellar Haversian osteons in outer/inner cortical tables flanking trabecular diploic bone containing red bone marrow.',
      embryology:
        'Chondrocranium (cranial base) develops via endochondral ossification, whereas the calvarial desmocranium ossifies intramembranously around the expanding cerebral vesicles.',
    },
  },
  {
    id: 'brain',
    commonName: 'Brain (Encephalon)',
    latinName: 'Encephalon',
    sinhalaName: 'මොළය',
    tamilName: 'மூளை',
    fmaId: 'FMA:50801',
    systemId: 'nervous',
    regionId: 'head-neck',
    location:
      'Intracranial cavity of the neurocranium, suspended in cerebrospinal fluid and enveloped by the three cranial meninges.',
    classification:
      'Central nervous system organ comprising the forebrain (cerebrum and diencephalon), cerebellum, and brainstem (midbrain, pons, medulla oblongata).',
    meshAliases: ['brain', 'encephalon', 'cerebrum', 'cerebellum', 'brainstem', 'fma50801', 'calibration_brain'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:50801 — Encephalon (Brain)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 13, Section 13.2: The Central Nervous System' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified FMA ontology mapping, ventricular system, Circle of Willis perfusion, and histology/embryology notes.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The body’s primary control centre responsible for thought, memory, emotion, voluntary movement, sensation, and automatic vital rhythms such as breathing.',
      mainFunctions: [
        'Processes sensory information from vision, hearing, touch, taste, smell, and balance.',
        'Plans and initiates voluntary muscle movements and coordinates posture.',
        'Regulates breathing, heart rate, blood pressure, and body temperature.',
      ],
      externalFeatures:
        'Folded outer cerebral hemispheres with ridges (gyri) and grooves (sulci), paired cerebellar hemispheres below, and a central stalk-like brainstem.',
      internalFeatures:
        'Outer grey matter cortex (neuron cell bodies), deeper white matter tracts (myelinated axons), deep relay nuclei, and four fluid-filled ventricles.',
      anatomicalRelations:
        'Enclosed by pia, arachnoid, and dura mater inside the skull; continuous inferiorly with the spinal cord at the foramen magnum.',
      bloodSupply:
        'Paired internal carotid arteries and paired vertebral arteries joining at the arterial Circle of Willis.',
      venousDrainage:
        'Superficial and deep cerebral veins empty into dural venous sinuses, converging into the internal jugular veins.',
      nerveSupply:
        'Originates cranial nerves I–XII; intrinsic neural tissue lacks pain receptors, whereas the surrounding dura mater is pain-sensitive via CN V and CN X.',
      clinicalAnatomy:
        'Interruption of blood flow in a cerebral artery produces focal neurological deficits corresponding to the vascular territory affected.',
      histology:
        'Six-layered cerebral neocortex of pyramidal and stellate neurons supported by astrocytes, oligodendrocytes, microglia, and ependymal cells.',
      embryology:
        'Develops from the rostral neural tube (ectoderm), forming prosencephalon, mesencephalon, and rhombencephalon by week 4 of gestation.',
    },
    medical: {
      summary:
        'Integrative supraspinal organ divided into telencephalon, diencephalon, mesencephalon, metencephalon (pons/cerebellum), and myelencephalon (medulla).',
      mainFunctions: [
        'Executive cognition, language lateralization (Broca/Wernicke areas), and declarative memory consolidation.',
        'Somatotopic sensorimotor processing across precentral and postcentral gyri modulated by basal ganglia and cerebellum.',
        'Autonomic, respiratory, and cardiovascular reflex integration within medullary and pontine nuclei.',
      ],
      externalFeatures:
        'Longitudinal fissure separating hemispheres; central sulcus (Rolando) and lateral sulcus (Sylvius) delineating frontal, parietal, temporal, and occipital lobes.',
      internalFeatures:
        'Corpus callosum commissure, internal capsule projection fibers, thalamus, hypothalamus, basal ganglia, and CSF-secreting choroid plexus within lateral, third, and fourth ventricles.',
      anatomicalRelations:
        'Rested in anterior, middle, and posterior cranial fossae; tentorium cerebelli separates occipital lobes from the cerebellum; exits via medulla at foramen magnum.',
      bloodSupply:
        'Anterior, middle, and posterior cerebral arteries (from internal carotid and vertebrobasilar systems) interconnected by the circulus arteriosus cerebri (Circle of Willis).',
      venousDrainage:
        'Superior/inferior sagittal, straight, transverse, and sigmoid dural venous sinuses draining through the jugular foramen into the internal jugular veins.',
      nerveSupply:
        'Intrinsic parenchymal autonomic vasomotor innervation; meningeal nociception mediated by trigeminal (CN V1–V3), vagal (CN X), and C1–C3 branches.',
      clinicalAnatomy:
        'Uncal herniation compresses the oculomotor nerve (CN III) and posterior cerebral artery against the tentorial notch; MCA occlusion affects contralateral face/arm motor control.',
      histology:
        'Laminar neocortex (molecular to multiform layers I–VI), cerebellar Purkinje-cell trilaminar cortex, and endothelial tight-junction blood–brain barrier.',
      embryology:
        'Neural plate folds into the neural tube (neurulation, weeks 3–4); three primary brain vesicles subdivide into five secondary vesicles by week 5.',
    },
  },
  {
    id: 'vertebral-column',
    commonName: 'Vertebral Column (Spine)',
    latinName: 'Columna vertebralis',
    sinhalaName: 'කශේරුකා තීරුව',
    tamilName: 'முள்ளந்தண்டு நிரல்',
    fmaId: 'FMA:13478',
    systemId: 'skeletal',
    regionId: 'back-spine',
    location:
      'Posterior midline of the neck and trunk, extending from the base of the skull to the apex of the coccyx.',
    classification:
      'Axial skeleton; segmented column typically comprising 33 vertebrae (7 cervical, 12 thoracic, 5 lumbar, 5 fused sacral, 4 fused coccygeal) and intervertebral discs.',
    meshAliases: ['spine', 'vertebra', 'vertebral', 'columna_vertebralis', 'fma13478', 'calibration_spine'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:13478 — Columna vertebralis' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 7, Section 7.3: The Vertebral Column' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified vertebral segments, spinal canal landmarks, Batson venous plexus, and somite embryology.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The flexible central backbone that supports upright posture, absorbs walking shocks, and forms a protective bony tunnel around the spinal cord.',
      mainFunctions: [
        'Protects the spinal cord and emerging spinal nerve roots inside the vertebral canal.',
        'Transfers body weight from the head and trunk to the pelvic girdle and legs.',
        'Permits controlled bending, twisting, and shock absorption via fibrocartilage discs.',
      ],
      externalFeatures:
        'Presents four natural curves (cervical and lumbar forward curves; thoracic and sacral backward curves) with palpable spinous processes down the back.',
      internalFeatures:
        'Sequential vertebral foramina align to form the spinal canal, separated by cushion-like intervertebral discs with a gel-like core.',
      anatomicalRelations:
        'Articulates superiorly with the cranium, laterally with the ribs in the thorax, and inferiorly with the hip bones at the sacroiliac joints.',
      bloodSupply:
        'Segmental spinal branches from vertebral, deep cervical, posterior intercostal, lumbar, and lateral sacral arteries.',
      venousDrainage:
        'Internal and external vertebral venous plexuses (Batson plexus) draining into segmental and azygos veins.',
      nerveSupply:
        'Recurrent meningeal (sinuvertebral) nerves supply discs and ligaments; medial branches of posterior rami innervate facet joints.',
      clinicalAnatomy:
        'Posterolateral herniation of the lumbar nucleus pulposus can impinge on descending spinal nerve roots exiting adjacent intervertebral foramina.',
      histology:
        'Vertebral bodies contain spongy trabecular bone and hematopoietic red marrow; intervertebral discs feature concentric fibrocartilage lamellae (annulus fibrosus).',
      embryology:
        'Derived from paraxial mesoderm somites (sclerotomes); resegmentation allows myotomes to bridge across intervertebral joints.',
    },
    medical: {
      summary:
        'Segmented osteoligamentous column of 24 presacral mobile vertebrae plus sacrum and coccyx, stabilized by anterior/posterior longitudinal, flaval, and interspinous ligaments.',
      mainFunctions: [
        'Axial load transmission across weight-bearing vertebral bodies and zygapophyseal (facet) joints.',
        'Houses spinal cord (terminating around L1–L2 conus medullaris in adults), cauda equina, and spinal meninges.',
        'Provides lever arms (transverse and spinous processes) for deep erector spinae and transversospinalis musculature.',
      ],
      externalFeatures:
        'Region-specific morphology: bifid spinous processes and transverse foramina (cervical), costal facets (thoracic), massive kidney-shaped bodies (lumbar).',
      internalFeatures:
        'Vertebral canal containing epidural fat, internal venous plexus, dural sac (terminating at S2), and intervertebral discs (annulus fibrosus + notochord-derived nucleus pulposus).',
      anatomicalRelations:
        'Anterior to posterior thoracic/abdominal walls (aorta, esophagus, IVC lie anterior); flanked by psoas major and paraspinal muscles; sacroiliac articulation bilaterally.',
      bloodSupply:
        'Segmental radicular and nutrient arteries from vertebral, ascending cervical, posterior intercostal, subcostal, lumbar, and iliolumbar vessels.',
      venousDrainage:
        'Valveless internal and external vertebral venous plexuses (Batson plexus) communicating with azygos, hemiazygos, and pelvic venous systems.',
      nerveSupply:
        'Sinuvertebral nerves (Luschka) innervating posterior annulus fibrosus and PLL; medial branches of dorsal rami innervating zygapophyseal joints.',
      clinicalAnatomy:
        'Lumbar puncture is safely performed at L3–L4 or L4–L5 interspaces below the conus medullaris; ligamentum flavum gives characteristic tactile resistance.',
      histology:
        'Trabecular cancellous centrum with cortical shell, hyaline cartilage vertebral endplates, and concentric type I/II collagen fibrocartilage in the annulus.',
      embryology:
        'Sclerotome cells migrate around the notochord and neural tube during week 4; the notochord persists as the nucleus pulposus while sclerotome resegments into vertebrae.',
    },
  },
  {
    id: 'thoracic-cage',
    commonName: 'Thoracic Cage (Ribs & Sternum)',
    latinName: 'Cavea thoracis',
    sinhalaName: 'උරස් කූඩුව',
    tamilName: 'மார்புக் கூடு',
    fmaId: 'FMA:7480',
    systemId: 'skeletal',
    regionId: 'thorax',
    location:
      'Osteocartilaginous framework enclosing the thoracic cavity between the root of the neck and the diaphragm.',
    classification:
      'Axial skeleton; osteocartilaginous cage comprising 12 thoracic vertebrae, 12 pairs of ribs with costal cartilages, and the sternum.',
    meshAliases: ['ribcage', 'thoracic_cage', 'ribs', 'sternum', 'fma7480', 'calibration_ribcage'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7480 — Cavea thoracis (Thoracic Cage)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 7, Section 7.4: The Thoracic Cage' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified costal classification, sternal angle landmarks, and intercostal VAN neurovascular plane.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A protective, flexible bony basket made of the breastbone, ribs, and thoracic spine that shields the heart and lungs while expanding during breathing.',
      mainFunctions: [
        'Protects the heart, lungs, great blood vessels, and upper abdominal organs (liver and spleen).',
        'Expands upward and outward ("pump-handle" and "bucket-handle" motions) to draw air into the lungs.',
        'Anchors chest, shoulder, and abdominal muscles.',
      ],
      externalFeatures:
        'Conical cage narrower at the top (superior thoracic aperture) and wider below; ribs 1–7 attach directly to the sternum, 8–10 indirectly, and 11–12 are floating.',
      internalFeatures:
        'Curved costal grooves along the inferior inner margin of each rib shelter the intercostal vein, artery, and nerve.',
      anatomicalRelations:
        'Encloses pleural cavities and mediastinum; separated inferiorly from the abdomen by the muscular diaphragm.',
      bloodSupply:
        'Internal thoracic arteries anteriorly and posterior intercostal arteries arising from the thoracic aorta.',
      venousDrainage:
        'Anterior intercostal veins drain to internal thoracic veins; posterior intercostal veins drain to the azygos and hemiazygos systems.',
      nerveSupply:
        'Intercostal nerves (anterior rami of T1–T11) and subcostal nerve (T12) running within the costal grooves.',
      clinicalAnatomy:
        'During needle thoracentesis or chest tube insertion, instruments are introduced just above the superior border of a rib to avoid the neurovascular bundle underneath.',
      histology:
        'Ribs contain periosteum, cortical bone, and marrow-rich trabeculae; costal cartilages consist of avascular hyaline cartilage.',
      embryology:
        'Sternum forms from paired mesenchymal sternal bars fusing cranio-caudally; ribs derive from costal processes of thoracic sclerotomes.',
    },
    medical: {
      summary:
        'Dynamic osteocartilaginous vault formed by sternum (manubrium, body, xiphoid), 12 pairs of ribs/costal cartilages, and T1–T12 vertebrae.',
      mainFunctions: [
        'Generates negative intrathoracic pressure via coordinated pump-handle (upper ribs) and bucket-handle (lower ribs) elevation.',
        'Protects mediastinal viscera, pleuropulmonary compartments, and subdiaphragmatic liver/spleen.',
        'Serves as origin for pectoralis major/minor, serratus anterior, intercostals, and diaphragm.',
      ],
      externalFeatures:
        'Sternal angle (Angle of Louis) at T4–T5 marks second costal cartilage articulation; subcostal angle formed by 7th–10th costal cartilages.',
      internalFeatures:
        'Eleven intercostal spaces housing external, internal, and innermost intercostal muscles with VAN (vein, artery, nerve) neurovascular plane between internal and innermost layers.',
      anatomicalRelations:
        'Superior aperture transmits trachea, esophagus, and apex of lungs; inferior aperture closed by diaphragm; externally supports pectoral girdle via sternoclavicular joints.',
      bloodSupply:
        'Posterior intercostal arteries (1–2 from supreme intercostal; 3–11 from descending thoracic aorta) anastomosing with anterior intercostal branches of internal thoracic and musculophrenic arteries.',
      venousDrainage:
        'Anterior intercostal veins to internal thoracic/brachiocephalic veins; posterior intercostal veins to azygos (right) and hemiazygos/accessory hemiazygos (left) veins.',
      nerveSupply:
        'Anterior rami of T1–T11 (intercostal nerves) and T12 (subcostal nerve), supplying intercostal muscles and overlying parietal pleura/skin.',
      clinicalAnatomy:
        'Sternal angle (T4–T5 plane) is the key clinical landmark for tracheal bifurcation, aortic arch start/end, and second rib counting.',
      histology:
        'Sponge-rich red marrow inside sternum and rib bodies (used clinically for bone marrow aspiration); costal hyaline cartilage shows isogenous chondrocyte groups.',
      embryology:
        'Paired lateral mesodermal sternal bars fuse in the ventral midline by week 8; thoracic sclerotomes form costal processes articulating with vertebrae.',
    },
  },
  {
    id: 'heart',
    commonName: 'Heart',
    latinName: 'Cor',
    sinhalaName: 'හෘදය',
    tamilName: 'இதயம்',
    fmaId: 'FMA:7088',
    systemId: 'cardiovascular',
    regionId: 'thorax',
    location:
      'Middle mediastinum within the pericardial sac, posterior to the sternum and costal cartilages II–VI, tilted leftward with its apex at the left 5th intercostal space.',
    classification:
      'Cardiovascular muscular pump; hollow four-chambered fibromuscular organ.',
    meshAliases: ['heart', 'cor', 'cardiac', 'fma7088', 'calibration_heart'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7088 — Cor (Heart)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 19: The Cardiovascular System — Heart Anatomy' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified cardiac chambers, coronary perfusion, cardiac conduction system, and pericardial relations.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A tireless four-chambered muscular pump roughly the size of a clenched fist that circulates blood continuously through the lungs and the entire body.',
      mainFunctions: [
        'Right side pumps oxygen-poor blood to the lungs for gas exchange.',
        'Left side pumps oxygen-rich blood through the aorta to all body tissues.',
        'One-way valves ensure blood moves forward without backflow.',
      ],
      externalFeatures:
        'Cone-shaped organ with a broad upper base (where great vessels enter/leave), pointed lower-left apex, and coronary grooves carrying heart vessels.',
      internalFeatures:
        'Four chambers (right/left atria and right/left ventricles), central muscular septum, and four valves (tricuspid, pulmonary, mitral, aortic).',
      anatomicalRelations:
        'Flanked laterally by the right and left lungs; rests inferiorly on the diaphragm; lies anterior to the esophagus and descending aorta.',
      bloodSupply:
        'Right and left coronary arteries branching immediately from the base of the ascending aorta.',
      venousDrainage:
        'Cardiac veins collect into the coronary sinus on the back of the heart, emptying into the right atrium.',
      nerveSupply:
        'Intrinsic pacemaker (SA node) generates the beat, modulated by sympathetic (accelerating) and vagal parasympathetic (slowing) nerves.',
      clinicalAnatomy:
        'Narrowing or blockage of a coronary artery deprives myocardium of oxygen (ischemia); apical beat is normally felt in the left 5th intercostal space.',
      histology:
        'Three layers: smooth inner endocardium, thick striated cardiac muscle myocardium linked by intercalated discs, and outer epicardium.',
      embryology:
        'Develops early from splanchnic mesoderm into a primitive heart tube that begins beating around day 22 and loops into four chambers.',
    },
    medical: {
      summary:
        'Dual-circuit fibromuscular pump enclosed within serous/fibrous pericardium, structured around a dense fibrous cardiac skeleton.',
      mainFunctions: [
        'Maintains pulmonary (low-pressure) and systemic (high-resistance) cardiac output (~5 L/min at rest).',
        'Coordinates electromechanical excitation–contraction coupling via SA node, AV node, Bundle of His, bundle branches, and Purkinje fibers.',
        'Secretes atrial natriuretic peptide (ANP) from atrial myocytes in response to stretch.',
      ],
      externalFeatures:
        'Sternocostal (anterior), diaphragmatic (inferior), and left/right pulmonary surfaces; coronary (atrioventricular) sulcus and anterior/posterior interventricular sulci.',
      internalFeatures:
        'Right atrium (pectinate muscles, crista terminalis, fossa ovalis), right ventricle (trabeculae carneae, moderator band), left atrium (smooth posterior wall), thick-walled left ventricle, papillary muscles, chordae tendineae.',
      anatomicalRelations:
        'Anterior: sternum, costal cartilages, thymus remnant; Posterior: esophagus, descending thoracic aorta (T5–T8); Lateral: mediastinal pleura and phrenic nerves; Inferior: central tendon of diaphragm.',
      bloodSupply:
        'Left coronary artery (LAD + circumflex) and right coronary artery (marginal + posterior descending in right-dominant ~85% anatomy) arising from aortic sinuses of Valsalva.',
      venousDrainage:
        'Great, middle, and small cardiac veins draining via the coronary sinus into the right atrium; anterior cardiac veins and smallest (Thebesian) veins.',
      nerveSupply:
        'Cardiac plexus (superficial and deep): sympathetic postganglionic fibers (T1–T4/T5, positive chronotropy/inotropy) and parasympathetic vagal fibers (CN X, negative chronotropy).',
      clinicalAnatomy:
        'Surface valve auscultation areas differ from anatomical valve positions due to blood flow projection; pericardial tamponade restricts ventricular diastolic filling.',
      histology:
        'Endocardium (endothelium + subendothelial CT), myocardium (branched striated cardiomyocytes with central nuclei and intercalated discs containing desmosomes and gap junctions), epicardium (mesothelium + subepicardial adipose).',
      embryology:
        'Primary and secondary heart fields (splanchnic lateral plate mesoderm) fuse into an endocardial tube by day 21, undergo rightward D-looping (days 23–28), and septate via endocardial cushions and neural crest-derived aorticopulmonary septum.',
    },
  },
  {
    id: 'lungs',
    commonName: 'Lungs',
    latinName: 'Pulmones',
    sinhalaName: 'පෙණහලු',
    tamilName: 'நுரையீரல்கள்',
    fmaId: 'FMA:7195',
    systemId: 'respiratory',
    regionId: 'thorax',
    location:
      'Bilateral pleural cavities within the thorax, flanking the middle mediastinum and resting on the domes of the diaphragm.',
    classification:
      'Paired spongy respiratory organs; primary sites of alveolar-capillary external respiration.',
    meshAliases: ['lungs', 'lung', 'pulmo', 'pulmones', 'fma7195', 'calibration_lungs'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7195 — Pulmones (Lungs)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 22, Section 22.2: The Lungs' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified lobar fissures, bronchopulmonary segments, dual pulmonary/bronchial perfusion, and pneumocyte histology.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'Paired spongy, elastic organs filling most of the chest cavity that bring inhaled oxygen into the bloodstream and remove carbon dioxide.',
      mainFunctions: [
        'Absorb oxygen from inhaled air across millions of microscopic air sacs (alveoli).',
        'Release carbon dioxide waste from blood during exhalation.',
        'Help regulate blood acidity (pH) through breathing rate.',
      ],
      externalFeatures:
        'The right lung is slightly wider and has three lobes (superior, middle, inferior); the left lung has two lobes and a cardiac notch accommodating the heart.',
      internalFeatures:
        'Branching bronchial airways divide into bronchioles and end in clusters of thin-walled alveoli surrounded by tiny blood capillaries.',
      anatomicalRelations:
        'Wrapped in double-layered pleural membranes; flanked externally by the rib cage, medially by the heart and great vessels, and inferiorly by the diaphragm.',
      bloodSupply:
        'Pulmonary arteries bring deoxygenated blood for gas exchange; bronchial arteries nourish the lung airway walls themselves.',
      venousDrainage:
        'Four pulmonary veins carry oxygenated blood back to the left atrium of the heart.',
      nerveSupply:
        'Pulmonary plexus (parasympathetic vagus and sympathetic branches) regulates airway smooth muscle tone and mucus secretion.',
      clinicalAnatomy:
        'Fluid or air entering the pleural space around the lung can compress lung tissue and impair expansion during inhalation.',
      histology:
        'Alveolar walls consist of ultra-thin Type I pneumocytes for gas diffusion and surfactant-producing Type II pneumocytes.',
      embryology:
        'Grow as a ventral laryngotracheal bud from the foregut endoderm around week 4, maturing surfactant production in late gestation.',
    },
    medical: {
      summary:
        'Asymmetric paired visceral organs invested by visceral pleura, organized into 10 bronchopulmonary segments per lung (typically 8–10 on left).',
      mainFunctions: [
        'Alveolar–capillary gas diffusion across the ~0.5 μm blood–air barrier (Fick’s law).',
        'Metabolic activation of angiotensin I to angiotensin II via pulmonary capillary endothelial ACE.',
        'Secretion of dipalmitoylphosphatidylcholine (DPPC) pulmonary surfactant reducing alveolar surface tension.',
      ],
      externalFeatures:
        'Apex extending ~2.5 cm above first rib into cervical root; costal, mediastinal, and diaphragmatic surfaces; right lung oblique + horizontal fissures; left lung oblique fissure, cardiac notch, and lingula.',
      internalFeatures:
        'Hilum transmits primary bronchus, pulmonary artery, two pulmonary veins, bronchial vessels, lymphatics, and nerves; dichotomous branching across ~23 generations to alveolar sacs.',
      anatomicalRelations:
        'Medial mediastinal impressions: right lung contacts SVC, azygos arch, esophagus; left lung contacts aortic arch, descending aorta, left ventricle; inferiorly rests on diaphragmatic domes.',
      bloodSupply:
        'Dual circulation: pulmonary trunk/arteries (functional low-pressure deoxygenated perfusion to alveolar capillaries) and bronchial arteries (from thoracic aorta/3rd posterior intercostal for conducting airways and stroma).',
      venousDrainage:
        'Superior and inferior pulmonary veins (oxygenated blood) into left atrium; bronchial veins drain into azygos (right) and accessory hemiazygos (left) veins.',
      nerveSupply:
        'Anterior and posterior pulmonary plexuses: vagal parasympathetic (CN X: bronchoconstriction, secretomotor) and sympathetic T2–T5 (bronchodilation).',
      clinicalAnatomy:
        'Right main bronchus is wider, shorter, and more vertical than the left, predisposing aspirated foreign bodies toward the right lower lobe; bronchopulmonary segments allow surgical segmentectomy.',
      histology:
        'Conducting bronchioles transition from pseudostratified ciliated columnar epithelium to simple cuboidal club cells; alveoli feature squamous Type I pneumocytes, lamellar-body Type II pneumocytes, and alveolar macrophages.',
      embryology:
        'Respiratory diverticulum buds from foregut endoderm at week 4 surrounded by splanchnic mesoderm; progresses through embryonic, pseudoglandular, canalicular, saccular, and alveolar stages.',
    },
  },
  {
    id: 'trachea-bronchi',
    commonName: 'Trachea & Main Bronchi',
    latinName: 'Trachea et bronchi principales',
    sinhalaName: 'ශ්වාසනාලය හා ශ්වාසනාලිකා',
    tamilName: 'மூச்சுக்குழாய் மற்றும் மூச்சுக்கிளைகள்',
    fmaId: 'FMA:7394',
    systemId: 'respiratory',
    regionId: 'thorax',
    location:
      'Midline anterior neck and superior mediastinum, extending from the cricoid cartilage (C6) to the carina (T4–T5), dividing into right and left main bronchi.',
    classification:
      'Conducting respiratory airway; fibrocartilaginous tubular conduit.',
    meshAliases: ['trachea', 'bronchi', 'windpipe', 'carina', 'fma7394'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7394 — Trachea et bronchi principales' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 22, Section 22.1: Organs and Structures of the Respiratory System' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified tracheal cartilage rings, carina vertebral level (T4–T5), mucociliary histology, and innervation.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The windpipe and its two main branches that carry warmed, filtered air between the voice box (larynx) and the lungs.',
      mainFunctions: [
        'Maintains an open air passage using C-shaped cartilage rings so the airway never collapses.',
        'Traps dust and microbes in mucus swept upward by microscopic cilia ("mucociliary escalator").',
        'Splits at the carina to direct airflow into both lungs.',
      ],
      externalFeatures:
        'Flexible tube reinforced by 16–20 C-shaped hyaline cartilage rings anteriorly and laterally, with a flat muscular wall at the back.',
      internalFeatures:
        'Lined by moist respiratory mucosa; ends internally at a sensitive midline ridge called the carina.',
      anatomicalRelations:
        'Lies directly in front of the esophagus; crossed by the thyroid gland isthmus in the neck and the aortic arch in the chest.',
      bloodSupply:
        'Inferior thyroid arteries in the neck and bronchial arteries within the chest.',
      venousDrainage:
        'Inferior thyroid venous plexus and bronchial veins.',
      nerveSupply:
        'Vagus nerve (including recurrent laryngeal nerves) and sympathetic trunks trigger cough reflexes and muscle tone.',
      clinicalAnatomy:
        'The posterior flat wall allows the esophagus behind it to expand smoothly when swallowing food.',
      histology:
        'Pseudostratified ciliated columnar epithelium with goblet cells overlying hyaline cartilage rings and trachealis smooth muscle.',
      embryology:
        'Develops from the laryngotracheal groove of the foregut around week 4, separating from the esophagus via the tracheoesophageal septum.',
    },
    medical: {
      summary:
        'Fibroelastic cylindrical conduit (~10–12 cm long, ~2 cm diameter) extending C6 to T4/T5 sternal angle plane, bifurcating at the carina.',
      mainFunctions: [
        'Low-resistance bulk airflow conduction and anatomical dead-space conditioning (warming, humidification).',
        'Cough reflex initiation via rapidly adapting irritant receptors concentrated at the carina.',
        'Mucociliary clearance of inhaled particulate matter.',
      ],
      externalFeatures:
        '16–20 incomplete C-shaped hyaline cartilages joined by annular ligaments; posterior fibromuscular membrane containing transverse trachealis smooth muscle.',
      internalFeatures:
        'Carina (keel-like sagittal ridge at bifurcation); right main bronchus (~2.5 cm, steeper ~25° angle) and left main bronchus (~5 cm, ~45° angle).',
      anatomicalRelations:
        'Posterior: esophagus and left recurrent laryngeal nerve in tracheoesophageal groove; Anterior (cervical): thyroid isthmus (rings 2–4), infrahyoid strap muscles; Anterior (thoracic): brachiocephalic trunk, left brachiocephalic vein, aortic arch.',
      bloodSupply:
        'Segmental lateral pedicles from inferior thyroid arteries (cervical trachea) and bronchial arteries (thoracic trachea and bronchi).',
      venousDrainage:
        'Inferior thyroid veins into brachiocephalic veins; bronchial veins into azygos/hemiazygos system.',
      nerveSupply:
        'Vagus nerve (CN X) and recurrent laryngeal nerves (afferent cough reflex + parasympathetic secretomotor/constriction); sympathetic fibers from T1–T5.',
      clinicalAnatomy:
        'Carina widening/distortion on bronchoscopy or chest imaging suggests subcarinal lymphadenopathy; emergency tracheostomy is commonly performed below the cricoid cartilage.',
      histology:
        'Respiratory mucosa (pseudostratified ciliated columnar epithelium with goblet and basal cells), elastic lamina propria, seromucinous submucosal glands, C-shaped hyaline cartilage, and adventitia.',
      embryology:
        'Foregut endodermal respiratory diverticulum elongates caudally while lateral tracheoesophageal folds fuse to form the tracheoesophageal septum (weeks 4–5).',
    },
  },
  {
    id: 'liver',
    commonName: 'Liver',
    latinName: 'Hepar',
    sinhalaName: 'අක්මාව',
    tamilName: 'கல்லீரல்',
    fmaId: 'FMA:7197',
    systemId: 'digestive',
    regionId: 'abdomen',
    location:
      'Right upper quadrant (right hypochondrium and epigastrium) immediately beneath the right dome of the diaphragm.',
    classification:
      'Largest internal solid organ and accessory digestive gland; exocrine and metabolic organ.',
    meshAliases: ['liver', 'hepar', 'hepatic', 'fma7197', 'calibration_liver'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7197 — Hepar (Liver)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 23, Section 23.6: Accessory Organs in Digestion — Liver' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified Couinaud segmentation, dual hepatic artery/portal vein inflow, portal triad microanatomy, and embryology.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The body’s largest internal metabolic factory, weighing about 1.4–1.6 kg, which processes nutrients from digested food, detoxifies substances, and makes bile.',
      mainFunctions: [
        'Processes carbohydrates, fats, and proteins absorbed from the intestines.',
        'Produces bile to break down dietary fats and stores glycogen and vitamins.',
        'Detoxifies medications, alcohol, and metabolic byproducts like ammonia.',
      ],
      externalFeatures:
        'Reddish-brown wedge-shaped organ divided on its front surface by the falciform ligament into a larger right lobe and smaller left lobe.',
      internalFeatures:
        'Organized into thousands of hexagonal hepatic lobules containing plates of liver cells (hepatocytes) and wide blood sinusoids.',
      anatomicalRelations:
        'Lies directly beneath the diaphragm and lower right ribs; sits above the gallbladder, stomach, duodenum, and right kidney.',
      bloodSupply:
        'Unique dual inflow: oxygen-rich blood from the hepatic artery proper and nutrient-rich venous blood from the hepatic portal vein.',
      venousDrainage:
        'Right, middle, and left hepatic veins empty directly into the inferior vena cava just below the diaphragm.',
      nerveSupply:
        'Hepatic plexus containing sympathetic and vagal parasympathetic fibers along the portal vessels.',
      clinicalAnatomy:
        'Protected largely by the lower right rib cage; liver tissue has a remarkable capacity to regenerate after partial surgical resection.',
      histology:
        'Hexagonal lobules centered around a central vein, with portal triads (bile ductule, portal venule, hepatic arteriole) at the corners.',
      embryology:
        'Arises in week 4 as an endodermal hepatic diverticulum from the ventral foregut growing into the septum transversum.',
    },
    medical: {
      summary:
        'Intraperitoneal gland (except bare area) organized functionally into 8 independent Couinaud vascular/biliary segments (I–VIII).',
      mainFunctions: [
        'Metabolic homeostasis: glycogenesis/glycogenolysis, gluconeogenesis, urea cycle, ketogenesis, and plasma protein synthesis (albumin, clotting factors).',
        'Exocrine bile synthesis (~600–1000 mL/day) via canalicular secretion of bile salts, bilirubin, and cholesterol.',
        'Immune filtration by sinusoidal Kupffer macrophages and detoxification via cytochrome P450 enzymes.',
      ],
      externalFeatures:
        'Diaphragmatic and visceral surfaces; anatomical right, left, caudate (segment I), and quadrate lobes; porta hepatis transmitting portal triad.',
      internalFeatures:
        'Glisson capsule; Couinaud functional segments I–VIII defined by hepatic vein planes and portal triad branching; perisinusoidal space of Disse.',
      anatomicalRelations:
        'Superior: diaphragm and right/left pleural bases; Posterior: IVC, bare area, esophagus, right adrenal; Inferior/Visceral: gallbladder, stomach, superior duodenum, hepatic flexure, right kidney.',
      bloodSupply:
        'Dual supply (~25% hepatic artery proper from celiac trunk for O₂; ~75% hepatic portal vein draining GI tract and spleen for nutrients).',
      venousDrainage:
        'Three main hepatic veins (right, middle, left) plus short caudate veins draining directly into the retrohepatic inferior vena cava.',
      nerveSupply:
        'Hepatic plexus (derived from celiac plexus and vagal trunks): sympathetic (T7–T10) and parasympathetic vagal fibers; Glisson capsule stretch transmits visceral pain.',
      clinicalAnatomy:
        'Portal hypertension opens portosystemic anastomoses (esophageal, rectal, paraumbilical); Pringle maneuver temporarily compresses hepatoduodenal ligament vessels.',
      histology:
        'Hepatocyte plates separated by fenestrated sinusoids (Kupffer cells + Ito stellate cells in space of Disse); portal triads and functional Rappaport acinar zones 1–3.',
      embryology:
        'Endodermal hepatic diverticulum (week 4) proliferates into mesoderm of septum transversum, forming hepatoblasts and intrahepatic sinusoids via vitelline/umbilical veins.',
    },
  },
  {
    id: 'stomach',
    commonName: 'Stomach',
    latinName: 'Gaster (Ventriculus)',
    sinhalaName: 'ආමාශය',
    tamilName: 'இரைப்பை',
    fmaId: 'FMA:7148',
    systemId: 'digestive',
    regionId: 'abdomen',
    location:
      'Left upper quadrant (epigastric and left hypochondriac regions) between the abdominal esophagus and the duodenum.',
    classification:
      'Intraperitoneal J-shaped muscular hollow organ of the upper gastrointestinal tract.',
    meshAliases: ['stomach', 'gaster', 'gastric', 'fma7148', 'calibration_stomach'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7148 — Gaster (Stomach)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 23, Section 23.4: The Stomach' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified gastric regions, celiac arterial arcades, gastric mucosal cell types, and foregut rotation.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A muscular, expandable J-shaped pouch that temporarily stores swallowed food, mixes it with acidic digestive juices, and releases chyme steadily into the small intestine.',
      mainFunctions: [
        'Stores swallowed meals and mixes them through churning smooth muscle contractions.',
        'Secretes hydrochloric acid to kill microbes and pepsin enzyme to begin protein digestion.',
        'Regulates gradual release of semi-liquid food (chyme) into the duodenum.',
      ],
      externalFeatures:
        'Divided into cardia, dome-shaped fundus, main body, and narrowing pyloric region; bounded by a shorter lesser curvature and wider greater curvature.',
      internalFeatures:
        'Longitudinal mucosal folds called rugae flatten as the stomach fills; a muscular pyloric sphincter ring guards the exit.',
      anatomicalRelations:
        'Lies behind the left lobe of the liver and anterior abdominal wall, in front of the pancreas and left kidney, and medial to the spleen.',
      bloodSupply:
        'Arterial arcades along both curvatures arising from the celiac trunk (left/right gastric and gastro-omental arteries).',
      venousDrainage:
        'Corresponding gastric and gastro-omental veins empty into the hepatic portal venous system.',
      nerveSupply:
        'Vagus nerves stimulate acid secretion and motility; sympathetic celiac fibers inhibit motility and carry pain signals.',
      clinicalAnatomy:
        'A protective bicarbonate-rich mucus barrier prevents gastric acid from digesting the stomach’s own lining.',
      histology:
        'Four GI wall layers featuring an extra inner oblique muscle layer and deep gastric pits with parietal (acid) and chief (enzyme) cells.',
      embryology:
        'Forms as a fusiform dilation of the foregut in week 4 that rotates 90° clockwise around its longitudinal axis.',
    },
    medical: {
      summary:
        'Intraperitoneal foregut derivative extending from gastroesophageal junction (T11) to pyloric orifice (L1 transpyloric plane).',
      mainFunctions: [
        'Mechanical trituration via three smooth muscle layers (oblique, circular, longitudinal) and slow-wave pacing from interstitial cells of Cajal.',
        'Exocrine secretion of HCl, intrinsic factor (vital for vitamin B12 absorption), pepsinogen, and protective mucus/HCO₃⁻.',
        'Endocrine/paracrine regulation via G-cell gastrin, D-cell somatostatin, ECL histamine, and fundus ghrelin.',
      ],
      externalFeatures:
        'Cardia, fundus, corpus (body), pyloric antrum, pyloric canal; lesser curvature (lesser omentum), greater curvature (greater omentum/gastrosplenic ligament), angular incisure.',
      internalFeatures:
        'Gastric rugae, magenstrasse (gastric canal) along lesser curvature, thickened circular smooth muscle of pyloric sphincter.',
      anatomicalRelations:
        'Anterior: left hepatic lobe, diaphragm, anterior abdominal wall; Posterior ("stomach bed"): pancreas, spleen, left kidney/adrenal, splenic artery, transverse mesocolon (separated by lesser sac).',
      bloodSupply:
        'All branches of celiac trunk: left gastric (celiac), right gastric (proper hepatic), right gastro-omental (gastroduodenal), left gastro-omental and short gastric arteries (splenic).',
      venousDrainage:
        'Left and right gastric veins directly into portal vein; short gastric and left gastro-omental into splenic vein; right gastro-omental into SMV.',
      nerveSupply:
        'Anterior and posterior vagal trunks (CN X: secretomotor/motility); celiac plexus sympathetic fibers (T6–T9 via greater splanchnic nerve: vasoconstriction, visceral nociception).',
      clinicalAnatomy:
        'Posterior gastric ulcer perforation erodes into the lesser sac and can injure the splenic artery or pancreas; Virchow left supraclavicular node receives thoracic duct lymph.',
      histology:
        'Simple columnar surface mucous epithelium; gastric glands with parietal cells (HCl/IF), chief cells (pepsinogen), mucous neck cells, and enteroendocrine cells; three muscularis externa layers.',
      embryology:
        'Foregut dilation (week 4) undergoes 90° clockwise rotation along craniocaudal axis (placing left vagus anteriorly, right posteriorly, and forming the omental bursa/lesser sac).',
    },
  },
  {
    id: 'pancreas',
    commonName: 'Pancreas',
    latinName: 'Pancreas',
    sinhalaName: 'අග්න්‍යාශය',
    tamilName: 'கணையம்',
    fmaId: 'FMA:7198',
    systemId: 'endocrine',
    regionId: 'abdomen',
    location:
      'Retroperitoneal across the posterior abdominal wall (L1–L2 level), nestled from the C-loop of the duodenum on the right to the splenic hilum on the left.',
    classification:
      'Dual exocrine digestive gland and endocrine hormonal organ; secondarily retroperitoneal (except tail).',
    meshAliases: ['pancreas', 'pancreatic', 'fma7198'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7198 — Pancreas' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 17, Section 17.9 & Chapter 23, Section 23.6: Pancreas' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified retroperitoneal relations, ductal anatomy, dual celiac/SMA supply, and Islets of Langerhans.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A leaf-shaped gland tucked behind the stomach with two vital roles: making digestive enzymes for the intestine and hormones like insulin to control blood sugar.',
      mainFunctions: [
        'Produces digestive enzymes (amylase, lipase, proteases) and bicarbonate to neutralize stomach acid in the duodenum.',
        'Secretes insulin and glucagon directly into the bloodstream to regulate blood glucose.',
      ],
      externalFeatures:
        'Elongated lobulated gland divided into head, neck, body, and a narrow tail reaching the spleen.',
      internalFeatures:
        'A main pancreatic duct runs along its length to join the common bile duct entering the duodenum.',
      anatomicalRelations:
        'Head is cradled by the duodenum; body crosses over the aorta and spine behind the stomach; tail touches the spleen.',
      bloodSupply:
        'Supplied by branches of both the celiac trunk (splenic and gastroduodenal arteries) and superior mesenteric artery.',
      venousDrainage:
        'Drains via pancreatic veins into the splenic and superior mesenteric veins toward the portal vein.',
      nerveSupply:
        'Autonomic sympathetic and vagal parasympathetic fibers via the celiac and superior mesenteric plexuses.',
      clinicalAnatomy:
        'Because it lies deep behind the stomach and crosses the spine, upper abdominal pain from pancreatic inflammation often radiates toward the back.',
      histology:
        '98% exocrine acinar clusters producing enzymes, interspersed with endocrine Islets of Langerhans.',
      embryology:
        'Forms from ventral and dorsal pancreatic buds of the foregut/duodenum that fuse as the duodenum rotates.',
    },
    medical: {
      summary:
        'Secondarily retroperitoneal mixed gland spanning transpyloric plane (L1); tail lies within the splenorenal ligament.',
      mainFunctions: [
        'Exocrine acinar secretion of zymogens (trypsinogen, chymotrypsinogen, lipase, amylase) and ductal HCO₃⁻.',
        'Endocrine Islets of Langerhans: α-cells (glucagon), β-cells (insulin), δ-cells (somatostatin), PP-cells.',
      ],
      externalFeatures:
        'Head (with uncinate process wrapping posterior to SMA/SMV), neck (anterior to portal vein confluence), body, and intraperitoneal tail.',
      internalFeatures:
        'Main pancreatic duct (of Wirsung) joins common bile duct at hepatopancreatic ampulla of Vater (major duodenal papilla); accessory duct (of Santorini).',
      anatomicalRelations:
        'Posterior to stomach and lesser sac; head framed by duodenal C-loop; neck anterior to SMV–splenic vein confluence forming portal vein; splenic artery grooves superior border.',
      bloodSupply:
        'Head: anterior/posterior superior pancreaticoduodenal arteries (gastroduodenal) and inferior pancreaticoduodenal arteries (SMA); Body/Tail: dorsal, great, and caudal pancreatic branches of splenic artery.',
      venousDrainage:
        'Pancreaticoduodenal arcades to SMV/portal vein; body and tail drain directly into splenic vein.',
      nerveSupply:
        'Celiac and superior mesenteric plexuses: vagal parasympathetic (acinar secretion) and splanchnic T5–T9 sympathetic (vasomotor, visceral pain).',
      clinicalAnatomy:
        'Masses in the pancreatic head can compress the intrapancreatic common bile duct causing painless obstructive jaundice; uncinate process borders SMA.',
      histology:
        'Serous acini with centroacinar cells and intercalated ducts; vascularized endocrine islets (1–2% of volume) lacking excretory ducts.',
      embryology:
        'Dorsal bud (forming neck, body, tail, superior head) and ventral bud (uncinate process, inferior head) fuse around week 7; failure of duct fusion yields pancreas divisum.',
    },
  },
  {
    id: 'spleen',
    commonName: 'Spleen',
    latinName: 'Splen (Lien)',
    sinhalaName: 'ප්ලීහාව',
    tamilName: 'மண்ணீரல்',
    fmaId: 'FMA:7196',
    systemId: 'lymphatic',
    regionId: 'abdomen',
    location:
      'Left upper quadrant (left hypochondrium) nestled beneath the left hemidiaphragm opposite ribs IX–XI.',
    classification:
      'Largest secondary lymphoid organ; intraperitoneal hemolymphatic organ.',
    meshAliases: ['spleen', 'splen', 'lien', 'fma7196'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7196 — Splen (Spleen)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 21, Section 21.1: Lymphoid Organs — Spleen' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified costal relations (ribs IX–XI), red/white pulp histology, and dorsal mesogastrium origin.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A fist-sized purple organ tucked under the left lower ribs that filters blood, recycles old red blood cells, and mounts immune defenses against blood-borne microbes.',
      mainFunctions: [
        'Filters aged or damaged red blood cells and recycles iron.',
        'Houses white blood cells (lymphocytes) to fight encapsulated bacteria in the bloodstream.',
        'Stores platelets and acts as a blood filter.',
      ],
      externalFeatures:
        'Smooth convex outer diaphragmatic surface and contoured inner visceral surface bearing a notched anterior border.',
      internalFeatures:
        'Divided into red pulp (blood filtration cords and sinusoids) and white pulp (immune lymphocyte follicles).',
      anatomicalRelations:
        'Protected laterally by ribs IX–XI; contacts the stomach anteriorly, left kidney posteriorly, and tail of the pancreas medially.',
      bloodSupply:
        'Tortuous splenic artery arising from the celiac trunk.',
      venousDrainage:
        'Splenic vein joins the superior mesenteric vein behind the pancreas to form the hepatic portal vein.',
      nerveSupply:
        'Sympathetic fibers from the celiac plexus travel along the splenic artery.',
      clinicalAnatomy:
        'Because of its thin capsule and rich blood supply, blunt trauma to the left lower ribs can injure the spleen.',
      histology:
        'Fibroelastic capsule with trabeculae enclosing immune white pulp (PALS and B-cell follicles) and blood-filtering red pulp.',
      embryology:
        'Unlike GI organs from endoderm, the spleen develops from mesodermal cells inside the dorsal mesogastrium around week 5.',
    },
    medical: {
      summary:
        'Intraperitoneal secondary lymphoid organ suspended by gastrosplenic and splenorenal ligaments along the long axis of the 10th left rib.',
      mainFunctions: [
        'Phagocytic clearance of senescent erythrocytes, Howell–Jolly bodies, and opsonized bacteria.',
        'Adaptive T- and B-cell immune activation against blood-borne antigens (especially encapsulated organisms).',
        'Extramedullary hematopoiesis in fetal life and platelet/monocyte reservoir.',
      ],
      externalFeatures:
        'Diaphragmatic surface; visceral surface with gastric, renal, and colic impressions; characteristic notched superior/anterior border.',
      internalFeatures:
        'Fibromuscular capsule and trabeculae; white pulp (periarteriolar lymphoid sheaths [PALS] and germinal centers) and red pulp (cords of Billroth + venous sinusoids).',
      anatomicalRelations:
        'Superior/Lateral: diaphragm and ribs IX–XI (separated by costodiaphragmatic recess); Anterior: stomach; Posterior: left kidney/adrenal; Medial: pancreatic tail in splenorenal ligament.',
      bloodSupply:
        'Splenic artery (largest branch of celiac trunk), dividing at hilum into superior and inferior polar/segmental end-arteries.',
      venousDrainage:
        'Splenic vein (running posterior to pancreatic body) uniting with SMV posterior to pancreatic neck to form the hepatic portal vein.',
      nerveSupply:
        'Celiac plexus sympathetic fibers (vasomotor and capsular smooth muscle contraction); minimal parasympathetic supply.',
      clinicalAnatomy:
        'Splenomegaly enlarges inferomedially toward the right iliac fossa with palpable splenic notches; Kehr sign refers diaphragmatic irritation pain to left shoulder (C3–C5 phrenic).',
      histology:
        'Mesothelium-covered dense CT capsule; central arterioles surrounded by T-cell PALS and marginal zone B-cells; open/closed splenic cord circulation.',
      embryology:
        'Mesenchymal condensation within the dorsal mesogastrium during week 5; fetal hematopoiesis peaks in second trimester.',
    },
  },
  {
    id: 'kidneys',
    commonName: 'Kidneys',
    latinName: 'Renes',
    sinhalaName: 'වෘක්ක',
    tamilName: 'சிறுநீரகங்கள்',
    fmaId: 'FMA:7203',
    systemId: 'urinary',
    regionId: 'abdomen',
    location:
      'Retroperitoneal on the posterior abdominal wall flanking the T12–L3 vertebral bodies; the right kidney sits slightly lower due to the liver.',
    classification:
      'Paired retroperitoneal excretory and homeostatic urinary organs containing ~1 million nephrons each.',
    meshAliases: ['kidneys', 'kidney', 'ren', 'renes', 'renal', 'fma7203', 'calibration_kidneys'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7203 — Renes (Kidneys)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 25, Sections 25.3–25.4: Gross & Microscopic Anatomy of the Kidney' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified retroperitoneal relations, V-A-P hilar orientation, nephron histology, and metanephric embryology.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A pair of bean-shaped organs near the middle-lower back that filter blood continuously to remove metabolic wastes, balance water and salts, and help regulate blood pressure.',
      mainFunctions: [
        'Filter waste products (such as urea and creatinine) from blood to form urine.',
        'Maintain precise water, sodium, potassium, and acid-base balance.',
        'Release renin (blood pressure control) and erythropoietin (red blood cell stimulation).',
      ],
      externalFeatures:
        'Bean-shaped reddish-brown organs with a medial indentation (renal hilum) where vessels and the ureter enter and exit.',
      internalFeatures:
        'Outer granular cortex, inner striped pyramid-shaped medulla, and funnel-like calyces collecting urine into the renal pelvis.',
      anatomicalRelations:
        'Surrounded by protective fat cushions; right kidney sits beneath the liver, left kidney sits near the spleen and pancreas.',
      bloodSupply:
        'Direct right and left renal arteries branching laterally from the abdominal aorta (~20–25% of resting cardiac output).',
      venousDrainage:
        'Left and right renal veins drain directly into the inferior vena cava.',
      nerveSupply:
        'Renal autonomic plexus (T10–L1 sympathetic and vagal fibers) regulating renal blood flow and renin release.',
      clinicalAnatomy:
        'Because the kidneys lie against the posterior abdominal muscles and 12th ribs, renal tenderness can be elicited at the costovertebral angle.',
      histology:
        'Functional nephron units: renal corpuscle (glomerulus + Bowman capsule) and sequential convoluted/looping tubules.',
      embryology:
        'Develops sequentially through pronephros, mesonephros, and definitive metanephros from intermediate mesoderm.',
    },
    medical: {
      summary:
        'Paired retroperitoneal viscera (T12–L3) encased sequentially in fibrous capsule, perirenal fat, Gerota renal fascia, and pararenal fat.',
      mainFunctions: [
        'Glomerular ultrafiltration (~180 L/day filtrate) coupled with selective tubular reabsorption and secretion.',
        'Extracellular fluid osmolality regulation via countercurrent multiplier in the loop of Henle.',
        'Endocrine roles: RAAS (juxtaglomerular renin), erythropoietin (peritubular interstitial cells), and calcitriol 1α-hydroxylation.',
      ],
      externalFeatures:
        'Superior pole crowned by adrenal gland; medial hilum transmitting V–A–P (renal vein anterior, renal artery middle, renal pelvis posterior).',
      internalFeatures:
        'Renal cortex (glomeruli, cortical labyrinth, medullary rays) and renal medulla (8–18 renal pyramids terminating at papillae into minor/major calyces and renal pelvis).',
      anatomicalRelations:
        'Posterior (both): diaphragm, 12th rib (11th on left), psoas major, quadratus lumborum, transversus abdominis, subcostal/iliohypogastric/ilioinguinal nerves. Anterior Right: liver, descending duodenum, hepatic flexure; Anterior Left: stomach, spleen, pancreas, splenic flexure.',
      bloodSupply:
        'Renal arteries (L1–L2 aorta) divide into five segmental end-arteries -> interlobar -> arcuate -> cortical radiate -> afferent arterioles.',
      venousDrainage:
        'Left renal vein (~7.5 cm, passes between SMA and aorta, receives left gonadal and left adrenal veins) and shorter right renal vein into IVC.',
      nerveSupply:
        'Renal plexus (T10–L1 sympathetic splanchnic + aorticorenal ganglion); afferent pain fibers follow sympathetic path to T10–L1 dermatomes.',
      clinicalAnatomy:
        'Nutcracker phenomenon can compress the left renal vein between SMA and aorta; ureteral stones commonly lodge at UPJ, pelvic brim, or UVJ.',
      histology:
        'Fenestrated glomerular endothelium, fused trilaminar GBM, podocyte foot processes; PCT brush-border cuboidal cells, thin Henle loops, DCT/macula densa, and collecting ducts.',
      embryology:
        'Reciprocal induction between ureteric bud (mesonephric duct outgrowth forming collecting system) and metanephric blastema (intermediate mesoderm forming nephrons) beginning week 5, ascending from pelvis to lumbar position.',
    },
  },
  {
    id: 'pelvic-girdle',
    commonName: 'Pelvic Girdle (Bony Pelvis)',
    latinName: 'Cingulum pelvicum',
    sinhalaName: 'ශ්‍රෝණි මේඛලාව',
    tamilName: 'இடுப்பு வளையம்',
    fmaId: 'FMA:16578',
    systemId: 'skeletal',
    regionId: 'pelvis',
    location:
      'Inferior base of the trunk connecting the lumbar spine and sacrum to the bilateral hip joints.',
    classification:
      'Appendicular–axial junction ring; composed of paired hip bones (os coxae: ilium, ischium, pubis), sacrum, and coccyx.',
    meshAliases: ['pelvis', 'pelvic_girdle', 'os_coxae', 'sacrum', 'fma16578', 'calibration_pelvis'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:16578 — Cingulum pelvicum (Pelvic Girdle)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 8, Section 8.3: The Pelvic Girdle and Pelvis' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified os coxae fusion (ilium, ischium, pubis), pelvic inlet landmarks, and biomechanical load paths.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A sturdy basin-shaped ring of bone at the base of the trunk that supports upper body weight, anchors leg muscles, and protects pelvic organs.',
      mainFunctions: [
        'Transfers upper-body weight smoothly onto both femurs when standing or walking.',
        'Protects the urinary bladder, lower digestive tract, and internal reproductive organs.',
        'Forms deep ball-and-socket hip joints (acetabula) for leg movement.',
      ],
      externalFeatures:
        'Flared iliac crests on the sides, front pubic symphysis joint, sitting bones (ischial tuberosities) below, and deep hip sockets laterally.',
      internalFeatures:
        'Divided by the pelvic brim into a broader upper false pelvis and a deeper ring-like true pelvic cavity.',
      anatomicalRelations:
        'Articulates posteriorly with the sacrum at the sacroiliac joints and laterally with the femoral heads.',
      bloodSupply:
        'Nutrient and periosteal branches from internal iliac, obturator, gluteal, and iliolumbar arteries.',
      venousDrainage:
        'Corresponding pelvic bone veins drain into the internal and external iliac venous networks.',
      nerveSupply:
        'Periosteum and joints supplied by branches of the lumbosacral plexus (obturator, femoral, and sciatic-derived articular twigs).',
      clinicalAnatomy:
        'Because the bony pelvis forms a rigid closed ring, high-energy trauma often fractures the ring in more than one place.',
      histology:
        'Thick outer cortical bone enclosing spongy trabecular marrow (major adult site of red bone marrow in the iliac crest).',
      embryology:
        'Each hip bone forms from three separate ossification centers (ilium, ischium, pubis) meeting at a Y-shaped triradiate cartilage in the acetabulum.',
    },
    medical: {
      summary:
        'Closed osteoligamentous basin formed by bilateral ossa coxae (ilium, ischium, pubis), sacrum, and coccyx, stabilized by sacroiliac, sacrotuberous, and sacrospinous ligaments.',
      mainFunctions: [
        'Bidirectional force transmission between axial spine and femoral heads via arcuate/iliopectineal trabecular lines.',
        'Defines true pelvic inlet, midcavity, and outlet obstetrical diameters.',
        'Provides pelvic floor attachment (levator ani, coccygeus) and origins for gluteal, thigh, and abdominal wall muscles.',
      ],
      externalFeatures:
        'ASIS, AIIS, iliac crest/tubercle, greater/lesser sciatic notches, ischial spine and tuberosity, obturator foramen, and lunate acetabular socket.',
      internalFeatures:
        'Linea terminalis (sacral promontory, arcuate line, pecten pubis, pubic crest) separating greater (false) from lesser (true) pelvis.',
      anatomicalRelations:
        'Houses urinary bladder, distal ureters, rectum, and internal genitalia; greater sciatic foramen transmits piriformis, sciatic nerve, and gluteal neurovasculature.',
      bloodSupply:
        'Iliolumbar, lateral sacral, superior/inferior gluteal, obturator, and internal pudendal arterial branches of internal iliac system.',
      venousDrainage:
        'Extensive pelvic venous plexuses draining via internal and external iliac veins to common iliac veins.',
      nerveSupply:
        'Articular and periosteal branches from lumbosacral plexus (L4–S4): obturator, femoral, superior/inferior gluteal, and nerve to quadratus femoris.',
      clinicalAnatomy:
        'Posterior iliac crest is a standard site for bone marrow biopsy; sexual dimorphism includes wider subpubic angle (>80°) and broader greater sciatic notch in females.',
      histology:
        'Compact cortical bone over vascular trabecular bone retaining active hematopoietic red marrow in iliac crests throughout adulthood; fibrocartilage pubic symphysis.',
      embryology:
        'Lateral plate mesoderm condenses into cartilaginous ilium, ischium, and pubis; triradiate acetabular cartilage ossifies completely by puberty/early adulthood.',
    },
  },
  {
    id: 'urinary-bladder',
    commonName: 'Urinary Bladder',
    latinName: 'Vesica urinaria',
    sinhalaName: 'මුත්‍රාශය',
    tamilName: 'சிறுநீர்ப்பை',
    fmaId: 'FMA:15900',
    systemId: 'urinary',
    regionId: 'pelvis',
    location:
      'Anterior lesser pelvis immediately posterior to the pubic symphysis (subperitoneal; rises into lower abdomen when distended).',
    classification:
      'Subperitoneal muscular reservoir of the urinary tract.',
    meshAliases: ['bladder', 'urinary_bladder', 'vesica_urinaria', 'fma15900'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:15900 — Vesica urinaria (Urinary Bladder)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 25, Section 25.2: Gross Anatomy of Urine Transport' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified trigone anatomy, autonomic/somatic micturition innervation, and urothelial histology.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A stretchy, balloon-like muscular reservoir in the lower pelvis that stores urine arriving from the kidneys until it is voluntarily released.',
      mainFunctions: [
        'Expands comfortably at low pressure to store urine safely.',
        'Contracts smoothly via its detrusor muscle wall during urination while sphincters relax.',
      ],
      externalFeatures:
        'Pyramid-shaped when empty, with an apex pointing toward the front abdominal wall and a base receiving the two ureters.',
      internalFeatures:
        'Stretchable folded lining except for a smooth triangular floor (trigone) between the two ureter openings and the urethral exit.',
      anatomicalRelations:
        'Sits behind the pubic bones; rests above the pelvic floor and prostate (in males) or anterior to the vagina and uterus (in females).',
      bloodSupply:
        'Superior and inferior vesical (or vaginal) arteries branching from the internal iliac arteries.',
      venousDrainage:
        'Vesical venous plexus draining into the internal iliac veins.',
      nerveSupply:
        'Parasympathetic pelvic nerves trigger bladder emptying; sympathetic and somatic pudendal nerves support urine storage.',
      clinicalAnatomy:
        'Because the distended bladder rises directly above the pubic symphysis behind the abdominal wall without peritoneum between them, suprapubic access is possible.',
      histology:
        'Specialized stretchy urothelium (transitional epithelium) over a thick interwoven detrusor smooth muscle wall.',
      embryology:
        'Develops from the vesical part of the endodermal urogenital sinus; the urachus forms the median umbilical ligament.',
    },
    medical: {
      summary:
        'Extraperitoneal/subperitoneal tetrahedron-shaped viscus when empty (apex, superior surface, two inferolateral surfaces, posterior base/fundus, neck).',
      mainFunctions: [
        'High-compliance low-pressure urine storage (~400–500 mL functional adult capacity).',
        'Coordinated micturition reflex (pontine micturition center integration of detrusor contraction and sphincter relaxation).',
      ],
      externalFeatures:
        'Apex tethered to umbilicus by median umbilical ligament (urachus remnant); superior surface draped by peritoneum; neck anchored by puboprostatic/pubovesical ligaments.',
      internalFeatures:
        'Smooth trigone of Lieutaud (mesoderm-derived, fixed mucosa) bounded by bilateral ureteric orifices (interureteric crest) and internal urethral orifice; folded detrusor mucosa elsewhere.',
      anatomicalRelations:
        'Anterior: retropubic space of Retzius and pubic symphysis; Posterior (male): seminal vesicles, vasa deferentia, rectum; Posterior (female): vesicouterine pouch, cervix, anterior vagina; Inferior: pelvic diaphragm/prostate.',
      bloodSupply:
        'Superior vesical arteries (from patent umbilical artery) and inferior vesical arteries (males) / vaginal arteries (females), all from anterior division of internal iliac artery.',
      venousDrainage:
        'Vesical venous plexus (communicating with prostatic/uterovaginal and Batson vertebral plexuses) into internal iliac veins.',
      nerveSupply:
        'Parasympathetic S2–S4 pelvic splanchnic nerves (detrusor contraction, internal sphincter relaxation); sympathetic T11–L2 hypogastric plexus (storage/compliance); somatic S2–S4 pudendal nerve (external urethral sphincter).',
      clinicalAnatomy:
        'Oblique intramural passage of ureters through detrusor muscle creates a physiological flap-valve preventing vesicoureteral reflux during voiding.',
      histology:
        'Urothelium (umbrella cells with uroplakin plaques preventing urine diffusion), lamina propria, three interwoven smooth muscle bundles (detrusor), and adventitia/superior serosa.',
      embryology:
        'Cloaca partitioned by urorectal septum (weeks 4–7); upper urogenital sinus forms bladder mucosa while mesonephric duct incorporation forms the trigone.',
    },
  },
  {
    id: 'upper-limb-skeleton',
    commonName: 'Upper Limb Skeleton (Arm & Forearm)',
    latinName: 'Skeleton membri superioris',
    sinhalaName: 'ඉහළ ගාත්‍ර අස්ථි',
    tamilName: 'மேல் அவயவ எலும்புகள்',
    fmaId: 'FMA:24136',
    systemId: 'skeletal',
    regionId: 'upper-limbs',
    location:
      'Bilateral upper extremities suspended from the pectoral girdle (clavicle and scapula) through arm, forearm, and hand.',
    classification:
      'Appendicular skeleton; long bones (humerus, radius, ulna) plus carpal, metacarpal, and phalangeal bones.',
    meshAliases: ['upper_limbs', 'upper-limbs', 'humerus', 'radius', 'ulna', 'arm', 'fma24136', 'calibration_upper_limbs'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:24136 — Skeleton membri superioris' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 8, Sections 8.1–8.2: Pectoral Girdle & Bones of the Upper Limb' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified humeral/radioulnar landmarks, brachial plexus nerve grooves, and upper limb bud rotation.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The mobile bony levers of the shoulder, upper arm, forearm, and hand built for wide reach, rotation, and fine precision grip.',
      mainFunctions: [
        'Provides wide 3D mobility at the shoulder for reaching and positioning the hand.',
        'Allows forearm twisting (pronation and supination) as the radius pivots around the ulna.',
        'Supports precision grasping and tool use through wrist and finger joints.',
      ],
      externalFeatures:
        'Single upper-arm bone (humerus) above the elbow, paired forearm bones (lateral radius and medial ulna), and 27 wrist/hand bones.',
      internalFeatures:
        'Hollow cylindrical shafts of compact bone containing marrow cavities and shock-absorbing spongy bone ends at joints.',
      anatomicalRelations:
        'Articulates with the scapula at the glenohumeral shoulder joint; surrounded by brachial plexus nerves and brachial/radial/ulnar vessels.',
      bloodSupply:
        'Subclavian artery continues as axillary, brachial, radial, and ulnar arteries with rich arterial loops around shoulder and elbow.',
      venousDrainage:
        'Deep paired venae comitantes and superficial cephalic and basilic veins.',
      nerveSupply:
        'Brachial plexus (C5–T1) giving rise to axillary, musculocutaneous, radial, median, and ulnar nerves.',
      clinicalAnatomy:
        'The radial nerve winds closely behind the mid-shaft of the humerus in the radial groove, making it vulnerable in humeral shaft fractures.',
      histology:
        'Diaphyseal compact lamellar osteons with periosteum and articular hyaline cartilage over joint surfaces.',
      embryology:
        'Upper limb buds appear around day 24–26 from lateral plate mesoderm and ectodermal apical ectodermal ridge (AER) signaling.',
    },
    medical: {
      summary:
        'Appendicular osteology linking pectoral girdle (clavicle, scapula) through glenohumeral, humeroulnar/humeroradial, radioulnar, and radiocarpal joints.',
      mainFunctions: [
        'Multi-axial shoulder mobility (3 degrees of freedom) sacrificed for stability, stabilized dynamically by rotator cuff (SITS).',
        'Radioulnar pronation–supination (~150°–180° arc) via proximal and distal pivot joints.',
        'Force transmission across interosseous membrane from distal radius to proximal ulna.',
      ],
      externalFeatures:
        'Humerus (head, anatomical/surgical necks, greater/lesser tubercles, deltoid tuberosity, radial groove, epicondyles, trochlea/capitulum); Ulna (olecranon, coronoid process); Radius (head, radial tuberosity, styloid).',
      internalFeatures:
        'Thick diaphyseal cortical tube enclosing medullary cavity; epiphyseal trabecular orientation aligned along joint loading vectors.',
      anatomicalRelations:
        'Surgical neck of humerus closely related to axillary nerve and posterior circumflex humeral artery; spiral groove transmits radial nerve and profunda brachii; medial epicondyle posterior groove transmits ulnar nerve.',
      bloodSupply:
        'Profunda brachii, nutrient humeral, anterior/posterior circumflex humeral, and radial/ulnar interosseous nutrient branches.',
      venousDrainage:
        'Paired brachial, radial, and ulnar venae comitantes plus superficial cephalic (deltopectoral triangle) and basilic veins draining into axillary/subclavian veins.',
      nerveSupply:
        'Brachial plexus (C5–T1) periosteal/articular twigs via axillary, suprascapular, musculocutaneous, radial, median, and ulnar nerves (Hilton’s law).',
      clinicalAnatomy:
        'Distal radius (Colles) fracture typically occurs ~2 cm proximal to wrist with dorsal displacement; scaphoid waist fractures risk avascular necrosis of proximal pole due to retrograde blood supply.',
      histology:
        'Haversian compact bone diaphysis, endosteal/periosteal osteoprogenitor layers, and avascular hyaline articular cartilage.',
      embryology:
        'Upper limb buds emerge at day 24 (lateral plate mesoderm for skeleton + somitic myotomes for muscle); undergo 90° lateral rotation placing flexors anteriorly.',
    },
  },
  {
    id: 'lower-limb-skeleton',
    commonName: 'Lower Limb Skeleton (Thigh & Leg)',
    latinName: 'Skeleton membri inferioris',
    sinhalaName: 'පහළ ගාත්‍ර අස්ථි',
    tamilName: 'கீழ் அவயவ எலும்புகள்',
    fmaId: 'FMA:24137',
    systemId: 'skeletal',
    regionId: 'lower-limbs',
    location:
      'Bilateral lower extremities articulating with the acetabula of the pelvis through thigh, knee, leg, ankle, and foot.',
    classification:
      'Appendicular skeleton; heavy weight-bearing long bones (femur, tibia, fibula), patella sesamoid, and pedal arches.',
    meshAliases: ['lower_limbs', 'lower-limbs', 'femur', 'tibia', 'fibula', 'leg', 'fma24137', 'calibration_lower_limbs'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:24137 — Skeleton membri inferioris' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 8, Section 8.4: Bones of the Lower Limb' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified femoral neck blood supply, knee/ankle mortise mechanics, and lower limb medial rotation.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'The massive weight-bearing bones of the thigh, knee, lower leg, and arched foot engineered for bipedal standing, walking, and running.',
      mainFunctions: [
        'Carries full body weight stably during standing and locomotion.',
        'Acts as powerful lever arms for hip, knee, and ankle muscles.',
        'Absorbs ground-impact forces through longitudinal and transverse foot arches.',
      ],
      externalFeatures:
        'Strongest and longest bone (femur) with an angled neck, kneecap (patella), thick weight-bearing shinbone (tibia), slender lateral fibula, and arched foot.',
      internalFeatures:
        'Arch-like internal bone trabeculae inside the femoral neck precisely aligned along compression and tension load paths.',
      anatomicalRelations:
        'Hip socket anchors the femur above; femoral and sciatic neurovascular bundles course through thigh compartments toward the leg.',
      bloodSupply:
        'Femoral, profunda femoris, popliteal, and anterior/posterior tibial arteries.',
      venousDrainage:
        'Deep femoral/popliteal veins plus superficial great and small saphenous veins assisted by the calf muscle pump.',
      nerveSupply:
        'Lumbosacral plexus (femoral, obturator, and sciatic nerves splitting into tibial and common fibular nerves).',
      clinicalAnatomy:
        'The common fibular nerve wraps superficially around the neck of the fibula just below the knee and is vulnerable to external compression.',
      histology:
        'Dense load-bearing cortical shafts with stress-aligned trabeculae in the femoral head and tibial plateau.',
      embryology:
        'Lower limb buds appear slightly after upper limbs (~day 26–28) and rotate medially by 90°, placing extensors anteriorly.',
    },
    medical: {
      summary:
        'Weight-bearing appendicular chain comprising femur, patella, tibia, fibula, 7 tarsals, 5 metatarsals, and 14 phalanges.',
      mainFunctions: [
        'Bipedal mechanical axis alignment transferring load from femoral head through knee center to talocrural mortise.',
        'Spring-like elastic energy storage and shock attenuation via medial/lateral longitudinal and transverse pedal arches.',
        'Locking/unlocking screw-home biomechanics at the tibiofemoral joint.',
      ],
      externalFeatures:
        'Femur (fovea capitis, femoral neck ~126° inclination angle, greater/lesser trochanters, linea aspera, condyles); Tibia (plateau, tibial tuberosity, anterior crest, medial malleolus); Fibula (head/neck, lateral malleolus).',
      internalFeatures:
        'Trabecular tension and compression arcades in proximal femur (Ward triangle); dense diaphyseal cortex resisting bending torque.',
      anatomicalRelations:
        'Femoral triangle transmits femoral nerve, artery, vein anteriorly; popliteal fossa houses popliteal vessels and tibial/common fibular nerves; fibular neck contacted laterally by common fibular nerve.',
      bloodSupply:
        'Medial and lateral femoral circumflex arteries (crucial retinacular supply to femoral head), profunda femoris perforators, nutrient tibial/fibular arteries.',
      venousDrainage:
        'Paired tibial/fibular venae comitantes, popliteal/femoral veins, and superficial great/small saphenous veins connected by valved perforators.',
      nerveSupply:
        'Femoral (L2–L4), obturator (L2–L4), and sciatic (L4–S3: tibial and common fibular divisions) supplying osteotomes and articular capsules.',
      clinicalAnatomy:
        'Intracapsular femoral neck fractures risk disrupting medial circumflex retinacular arteries, predisposing to femoral head avascular necrosis.',
      histology:
        'Thick compact osteonal cortex, trabecular epiphyseal plates/scars, fibrocartilaginous knee menisci, and hyaline articular cartilage.',
      embryology:
        'Lower limb buds emerge ~day 28; undergo 90° medial rotation during weeks 7–8 (aligning great toe medially and knee extensors anteriorly).',
    },
  },
  {
    id: 'skeletal-musculature',
    commonName: 'Skeletal Musculature (Torso & Limbs)',
    latinName: 'Musculi skeleti',
    sinhalaName: 'කංකාල පේශි පද්ධතිය',
    tamilName: 'எலும்புத் தசை மண்டலம்',
    fmaId: 'FMA:30316',
    systemId: 'muscular',
    regionId: 'thorax',
    location:
      'Superficial and deep myofascial compartments spanning the neck (sternocleidomastoid, trapezius), thorax (pectoralis major), abdomen (rectus abdominis, obliques), and extremities (deltoid, biceps, quadriceps).',
    classification:
      'Voluntary striated skeletal muscle organs enveloped in epimysium and anchored to bone via collagenous tendons and broad aponeuroses.',
    meshAliases: [
      'muscles',
      'musculature',
      'skeletal_muscle',
      'pectoralis',
      'deltoid',
      'biceps',
      'quadriceps',
      'fma30316',
      'calibration_musculature',
    ],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:30316 — Musculi skeleti (Skeletal Musculature)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 11: The Muscular System (Axial & Appendicular Muscles)' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified myofascial compartments, somatic plexus innervation, sarcomere histology, and myotome origin.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'Over 600 voluntary striated muscles wrapped around the skeleton that contract to move joints, maintain upright posture, protect internal organs, and generate body heat.',
      mainFunctions: [
        'Produces movement at joints by pulling on bones through strong fibrous tendons.',
        'Maintains upright posture, head balance, and core abdominal wall stability.',
        'Generates heat during contraction and assists venous blood return from the legs.',
      ],
      externalFeatures:
        'Distinct muscular bellies (pectoralis fan on the chest, deltoid cap over the shoulder, biceps in the arm, segmented rectus abdominis) blending into pale, silvery tendons.',
      internalFeatures:
        'Bundles of elongated striated muscle fibers (fascicles) wrapped by connective tissue sheaths rich in capillaries and motor nerves.',
      anatomicalRelations:
        'Covers the ribcage, spine, shoulder girdle, and limb bones; overlies deep neurovascular bundles such as the brachial plexus and femoral vessels.',
      bloodSupply:
        'Extensive segmental arterial networks (thoracoacromial, subclavian/brachial, epigastric, and femoral muscular branches) feeding dense capillary beds.',
      venousDrainage:
        'Deep paired venae comitantes and muscular veins that return blood toward the heart aided by rhythmic muscle squeezing.',
      nerveSupply:
        'Somatic motor neurons from spinal nerves (via cervical, brachial, and lumbosacral plexuses) terminating at neuromuscular junctions.',
      clinicalAnatomy:
        'The deltoid muscle of the lateral shoulder and vastus lateralis of the outer thigh are common anatomical sites for safe intramuscular injections.',
      histology:
        'Multinucleated cylindrical striated myofibers with peripheral nuclei and repeating actin–myosin sarcomeres creating visible light and dark cross-striations.',
      embryology:
        'Skeletal muscles of the trunk and limbs differentiate from paraxial mesoderm somites (myotomes) guided by connective tissue signals.',
    },
    medical: {
      summary:
        'Voluntary striated contractile organs organized in fascial compartments (epimysium, perimysium, endomysium) generating torque across synovial joints via lever mechanics.',
      mainFunctions: [
        'Force generation via sliding-filament cross-bridge cycling (actin–myosin–ATP) across agonist, antagonist, and synergist groups.',
        'Dynamic joint stabilization (e.g., rotator cuff compression of humeral head, core intra-abdominal bracing).',
        'Metabolic glucose sink (~80% insulin-mediated glucose uptake) and shivering thermogenesis.',
      ],
      externalFeatures:
        'Convergent multipennate/fusiform bellies (pectoralis major clavicular/sternocostal heads, 3-headed deltoid, rectus abdominis with 3–4 tendinous intersections) inserting via dense regular collagenous tendons/aponeuroses.',
      internalFeatures:
        'Hierarchy of fascicles -> myofibers -> myofibrils -> sarcomeres (Z-discs, A/I bands, H-zone); heterogeneous Type I (slow oxidative) and Type IIa/IIx (fast glycolytic) fiber mosaics.',
      anatomicalRelations:
        'Pectoralis major forms anterior axillary fold over pectoralis minor and clavipectoral fascia; rectus abdominis resides within rectus sheath formed by oblique/transversus aponeuroses.',
      bloodSupply:
        'Region-specific pedicles: thoracoacromial/internal thoracic (pectoralis), posterior circumflex humeral (deltoid), profunda brachii/brachial (arm), superior/inferior epigastric (rectus), lateral circumflex/profunda femoris (quadriceps).',
      venousDrainage:
        'Venae comitantes accompanying named arterial pedicles into axillary, subclavian, epigastric, and femoral veins.',
      nerveSupply:
        'Alpha motor neurons forming motor units + gamma motor / Ia–II sensory muscle spindles (medial/lateral pectoral, axillary C5–C6, musculocutaneous C5–C7, thoracoabdominal T7–T11, femoral L2–L4).',
      clinicalAnatomy:
        'Compartment syndrome arises when elevated pressure within inelastic osteofascial sheaths compromises capillary perfusion; tendon reflexes (biceps C5–C6, patellar L3–L4) test spinal arc integrity.',
      histology:
        'Syncytial striated myocytes with peripherally displaced subsarcolemmal nuclei, triad T-tubule/sarcoplasmic reticulum couplings, and quiescent Pax7+ satellite cells beneath basal lamina.',
      embryology:
        'Paraxial mesoderm somites form dermomyotomes; epaxial myotomes (deep back erector spinae) and hypaxial myotomes (anterolateral body wall & limb musculature) migrate under Pax3/MyoD/Myf5 regulation.',
    },
  },
  {
    id: 'diaphragm',
    commonName: 'Thoracic Diaphragm',
    latinName: 'Diaphragma',
    sinhalaName: 'ප්‍රාචීරය',
    tamilName: 'உதரவிதானம்',
    fmaId: 'FMA:13295',
    systemId: 'muscular',
    regionId: 'thorax',
    location:
      'Musculotendinous dome partitioning the superior thoracic cavity (heart and lungs) from the inferior abdominal cavity (liver, stomach, spleen).',
    classification:
      'Primary dome-shaped skeletal muscle of inspiration with a central trefoil aponeurotic tendon.',
    meshAliases: ['diaphragm', 'thoracic_diaphragm', 'diaphragma', 'fma13295', 'calibration_diaphragm'],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:13295 — Diaphragma (Thoracic Diaphragm)' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 11, Section 11.4 & Chapter 22, Section 22.3: Mechanics of Breathing' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified T8/T10/T12 diaphragmatic apertures, phrenic (C3–C5) innervation, and four embryonic precursors.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A broad, parachute-shaped sheet of muscle and tendon separating the chest from the abdomen that flattens downward every time you breathe in.',
      mainFunctions: [
        'Serves as the main muscle of breathing: contracting and flattening enlarges the chest so air flows into the lungs.',
        'Forms a physical partition between the heart/lungs above and abdominal organs below.',
        'Helps raise abdominal pressure during coughing, sneezing, or lifting.',
      ],
      externalFeatures:
        'Two curved muscular domes (the right dome sits slightly higher over the liver than the left dome over the stomach) meeting at a white central tendon.',
      internalFeatures:
        'Three major anatomical openings (hiatuses) allow the inferior vena cava, esophagus, and aorta to pass cleanly between chest and abdomen.',
      anatomicalRelations:
        'Superiorly supports the fibrous pericardium of the heart and bases of both lungs; inferiorly blankets the liver, stomach fundus, and spleen.',
      bloodSupply:
        'Pericardiacophrenic, musculophrenic, superior phrenic, and inferior phrenic arteries.',
      venousDrainage:
        'Phrenic and pericardiacophrenic veins draining into the internal thoracic veins, azygos system, and inferior vena cava.',
      nerveSupply:
        'Left and right phrenic nerves arising from cervical spinal levels C3, C4, and C5 ("C3, 4, 5 keeps the diaphragm alive").',
      clinicalAnatomy:
        'Irritation of the diaphragm can cause referred pain to the shoulder tip because the phrenic nerve shares C3–C5 spinal roots with supraclavicular skin nerves.',
      histology:
        'Fatigue-resistant skeletal muscle fibers radiating inward into dense interwoven collagen bundles of the central tendon.',
      embryology:
        'Fuses from four embryonic components: septum transversum (central tendon), pleuroperitoneal membranes, dorsal esophageal mesentery (crura), and body wall musculature.',
    },
    medical: {
      summary:
        'Musculotendinous dome separating thoracic and abdominal cavities, anchored peripherally to xiphoid process, costal margin (ribs 7–12), arcuate ligaments, and L1–L3 lumbar vertebrae (right and left crura).',
      mainFunctions: [
        'Accounts for ~70%–75% of resting tidal volume inspiration via piston-like descent and lower rib bucket-handle elevation.',
        'Provides a dynamic thoracoabdominal pressure gradient augmenting inferior vena caval venous return during inspiration.',
        'Right crus forms a muscular sling augmenting lower esophageal sphincter tone.',
      ],
      externalFeatures:
        'Asymmetric right (5th rib level) and left (5th intercostal space) muscular hemidomes converging onto a cloverleaf-shaped central tendon (fused to fibrous pericardium).',
      internalFeatures:
        'Three major apertures: Caval opening (T8, in central tendon: IVC & right phrenic branches), Esophageal hiatus (T10, right crus sling: esophagus, vagal trunks), Aortic hiatus (T12, behind median arcuate ligament: aorta, thoracic duct, azygos vein).',
      anatomicalRelations:
        'Superior: fibrous pericardium, bilateral diaphragmatic pleura and lung bases; Inferior: bare area and superior surface of liver, gastric fundus, spleen, bilateral kidneys/adrenals.',
      bloodSupply:
        'Inferior phrenic arteries (first branches of abdominal aorta), plus superior phrenic, pericardiacophrenic, and musculophrenic arteries (internal thoracic).',
      venousDrainage:
        'Inferior phrenic veins (to IVC / left renal vein) and superior/pericardiacophrenic veins (to brachiocephalic/internal thoracic veins).',
      nerveSupply:
        'Motor and central sensory innervation strictly via bilateral phrenic nerves (C3–C5 anterior rami); peripheral rim sensation via lower intercostal/subcostal nerves (T7–T12).',
      clinicalAnatomy:
        'Weakness at the lumbocostal (Bochdalek) or sternocostal (Morgagni) triangles predisposes to congenital diaphragmatic hernias; phrenic nerve palsy produces paradoxical upward hemidiaphragm elevation on inspiration.',
      histology:
        'High proportion of oxidative fatigue-resistant Type I and Type IIa skeletal myofibers insertionally anchored into dense regular collagenous lamellae of the central tendon.',
      embryology:
        'Cervical septum transversum (C3–C5 somite myoblasts pulling phrenic nerves caudally) fuses with pleuroperitoneal folds, esophageal mesentery, and lateral body wall by week 8.',
    },
  },
  {
    id: 'intestines',
    commonName: 'Small & Large Intestines',
    latinName: 'Intestinum tenue et crassum',
    sinhalaName: 'කුඩා හා මහා අන්ත්‍ර',
    tamilName: 'சிறு மற்றும் பெருங்குடல்',
    fmaId: 'FMA:7199',
    systemId: 'digestive',
    regionId: 'abdomen',
    location:
      'Central umbilical and hypogastric abdominal cavity (coiled small bowel) framed peripherally by the ascending, transverse, descending, and sigmoid colon.',
    classification:
      'Tubular muscular–mucosal gastrointestinal organs of digestion, enzymatic nutrient uptake, and water/electrolyte conservation.',
    meshAliases: [
      'intestines',
      'intestine',
      'small_intestine',
      'large_intestine',
      'colon',
      'bowel',
      'fma7199',
      'calibration_intestines',
    ],
    provenance: {
      citations: [
        { sourceId: 'uw-fma-ontology', section: 'FMA:7199 — Intestinum tenue et crassum' },
        { sourceId: 'openstax-ap2e', section: 'Chapter 23, Section 23.5: The Small and Large Intestines' },
      ],
      review: {
        status: 'reviewed-clinical-reference',
        reviewedByRole: 'JeevaAtlas Anatomical Editorial Audit (FMA & OpenStax Cross-Check)',
        reviewProcess: 'Verified SMA/IMA watershed territories, enteric innervation, mucosal villous histology, and midgut rotation.',
        lastReviewedAt: '2026-11-15',
        nextReviewDue: '2027-05-15',
      },
    },
    beginner: {
      summary:
        'A long, folded digestive tube inside the abdomen where the narrow, coiled small intestine absorbs nutrients and the wider, pouched large intestine absorbs water and forms stool.',
      mainFunctions: [
        'Completes breakdown of carbohydrates, proteins, and fats and absorbs vitamins and nutrients into blood and lymph.',
        'Reabsorbs water and mineral salts across the colon to maintain hydration.',
        'Supports a beneficial gut microbiome that synthesizes vitamin K and short-chain fatty acids.',
      ],
      externalFeatures:
        'Smooth, tightly coiled central loops of small intestine (duodenum, jejunum, ileum) surrounded like a picture frame by the wider, segmented pouches (haustra) of the colon.',
      internalFeatures:
        'Small intestine lining has circular folds and millions of microscopic finger-like villi; the large intestine has flat mucus-rich crypts without villi.',
      anatomicalRelations:
        'Lies below the liver and stomach, draped anteriorly by the fatty greater omentum and anchored posteriorly by the fan-like mesentery.',
      bloodSupply:
        'Superior mesenteric artery (small intestine and right/transverse colon) and inferior mesenteric artery (left and sigmoid colon).',
      venousDrainage:
        'Superior and inferior mesenteric veins carrying absorbed nutrients into the hepatic portal vein to the liver.',
      nerveSupply:
        'Intrinsic enteric nervous system ("second brain") modulated by vagus nerve (parasympathetic) and splanchnic sympathetic plexuses.',
      clinicalAnatomy:
        'McBurney’s point in the right lower abdomen marks the typical base of the appendix near the junction where the small intestine meets the cecum.',
      histology:
        'Simple columnar absorptive epithelium (enterocytes with microvilli brush border and mucus-secreting goblet cells) over bilayer smooth muscle.',
      embryology:
        'Derives from the embryonic midgut and hindgut tubes, which undergo a 270° counterclockwise rotation around the superior mesenteric artery.',
    },
    medical: {
      summary:
        'Alimentary continuum from pyloroduodenal junction through duodenum, jejunum, ileum (~6 m combined) and ileocecal valve into cecum, ascending, transverse, descending, and sigmoid colon (~1.5 m).',
      mainFunctions: [
        'Macronutrient, micronutrient, bile-salt (terminal ileum), and vitamin B12-intrinsic factor absorption amplified ~600-fold by plicae circulares, villi, and microvilli.',
        'Colonic water/Na+ salvage (~1.5 L/day chyme reduced to ~150 mL stool) and microbial fermentation.',
        'Mucosal immune defense via gut-associated lymphoid tissue (GALT / ileal Peyer patches, secretory IgA).',
      ],
      externalFeatures:
        'Small bowel lacks taeniae/epiploic appendages and transitions from thick-walled vascular jejunum (single arterial arcades, long vasa recta) to narrower ileum (multiple arcades, abundant mesenteric fat). Colon displays 3 longitudinal taeniae coli, saccular haustra, and appendices epiploicae.',
      internalFeatures:
        'Small bowel exhibits permanent spiral plicae circulares (valves of Kerckring), intestinal villi with central lacteals, and Crypts of Lieberkühn; colon shows semilunar folds and deep tubular crypts.',
      anatomicalRelations:
        'Ascending and descending colon are secondarily retroperitoneal; transverse and sigmoid colon are suspended by mesocolon; root of mesentery runs obliquely from duodenojejunal flexure (L2) to right iliac fossa.',
      bloodSupply:
        'Celiac/SMA overlap in duodenum (gastroduodenal + inferior pancreaticoduodenal); SMA (jejunum, ileum, cecum, ascending & proximal 2/3 transverse colon); IMA (distal 1/3 transverse, descending, sigmoid colon via marginal artery of Drummond).',
      venousDrainage:
        'SMV and IMV (entering splenic vein) converging into the hepatic portal vein for first-pass hepatic nutrient and xenobiotic processing.',
      nerveSupply:
        'Myenteric (Auerbach) and submucosal (Meissner) enteric plexuses modulated by vagal parasympathetic (proximal to splenic flexure), pelvic splanchnic S2–S4 (distal colon), and T5–L2 sympathetic fibers.',
      clinicalAnatomy:
        'Splenic flexure (Griffiths’ point) and rectosigmoid junction (Sudeck’s point) are watershed vascular zones susceptible to ischemic colitis during systemic hypotension.',
      histology:
        'Columnar enterocytes with glycocalyx brush border, Paneth cells (antimicrobial defensins in small bowel crypt bases), enteroendocrine cells, goblet cells, and Peyer patches in lamina propria/submucosa.',
      embryology:
        'Midgut herniates physiologically into umbilical cord (week 6), executes 270° counterclockwise rotation around SMA axis, and reduces into abdomen (week 10); hindgut forms distal third of transverse colon caudally.',
    },
  },
];

