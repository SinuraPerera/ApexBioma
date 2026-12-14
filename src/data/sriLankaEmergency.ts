export interface OfficialEmergencyResource {
  id: string;
  number: string;
  serviceName: string;
  operator: string;
  coverage: string;
  cost: string;
  officialSourceLabel: string;
  officialUrl: string;
  lastVerified: string;
  primaryMedicalEmergency?: boolean;
}

export const SRI_LANKA_EMERGENCY_PROVENANCE = {
  authority: 'Ministry of Health, Sri Lanka & 1990 Suwa Seriya Foundation',
  ministryUrl: 'https://www.health.gov.lk',
  suwaSeriyaUrl: 'https://www.1990.lk',
  lastVerified: '2026-12-04',
  scopeNotice:
    'Verified official Sri Lankan emergency directory for communication preparedness. ApexBioma does not place calls automatically, triage symptoms, or operate as a clinical decision system.',
};

export const SRI_LANKA_EMERGENCY_RESOURCES: OfficialEmergencyResource[] = [
  {
    id: 'sl-1990-suwa-seriya',
    number: '1990',
    serviceName: 'Suwa Seriya Emergency Ambulance Service',
    operator: '1990 Suwa Seriya Foundation (operating with Ministry of Health ETUs)',
    coverage: '24/7 across all 9 provinces of Sri Lanka',
    cost: 'Free of charge',
    officialSourceLabel: 'Ministry of Health (health.gov.lk) & 1990 Suwa Seriya (1990.lk)',
    officialUrl: 'https://www.1990.lk',
    lastVerified: '2026-12-04',
    primaryMedicalEmergency: true,
  },
  {
    id: 'sl-119-police',
    number: '119',
    serviceName: 'Sri Lanka Police Emergency Hotline',
    operator: 'Sri Lanka Police',
    coverage: '24/7 island-wide',
    cost: 'Toll-free emergency hotline',
    officialSourceLabel: 'Government of Sri Lanka Emergency Directory',
    officialUrl: 'https://www.health.gov.lk',
    lastVerified: '2026-12-04',
  },
  {
    id: 'sl-110-fire',
    number: '110',
    serviceName: 'Fire & Rescue Service',
    operator: 'Municipal & National Fire Rescue Units',
    coverage: 'Emergency fire & rescue response',
    cost: 'Emergency hotline',
    officialSourceLabel: 'Government of Sri Lanka Emergency Directory',
    officialUrl: 'https://www.health.gov.lk',
    lastVerified: '2026-12-04',
  },
  {
    id: 'sl-117-dmc',
    number: '117',
    serviceName: 'Disaster Management Centre (DMC) Call Centre',
    operator: 'Ministry of Defence / Disaster Management Centre',
    coverage: '24/7 natural hazard & disaster coordination',
    cost: 'Emergency hotline',
    officialSourceLabel: 'Sri Lanka Disaster Management Centre',
    officialUrl: 'https://www.health.gov.lk',
    lastVerified: '2026-12-04',
  },
];
