import React, { useState } from 'react';
import { Baby, Calendar, CheckCircle, AlertCircle, Plus } from 'lucide-react';
import { useI18n } from '../i18n';
import { LIVESTOCK_CATEGORIES } from '../data/livestockData';
import { Button, MetadataRow } from '../components/ui/Primitives';

export const LivestockBreedingManagementPage: React.FC = () => {
  const { t } = useI18n();
  const [selectedSpecies, setSelectedSpecies] = useState('cattle');

  const breedingRecords = [
    { id: '1', animal: 'Cow #001', lastHeat: '2024-01-10', nextHeat: '2024-01-31', status: 'ready' },
    { id: '2', animal: 'Cow #002', lastHeat: '2024-01-05', nextHeat: '2024-01-26', status: 'ready' },
    { id: '3', animal: 'Cow #003', lastHeat: '2024-01-15', nextHeat: '2024-02-05', status: 'waiting' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaFarm Livestock', 'Breeding Management', 'Reproductive Cycle Tracking']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.livestock.breeding}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          AI-assisted breeding program management with heat detection and optimal mating recommendations.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Baby className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Ready for Breeding
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>2</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Animals in heat window</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Pregnant
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>5</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Expected births this quarter</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Conception Rate
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>78%</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Above industry average</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Alerts
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>1</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Heat cycle missed</p>
        </div>
      </div>

      {/* Breeding Records */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            Breeding Cycle Tracking
          </h2>
          <Button variant="primary" size="md">
            <Plus className="w-4 h-4" />
            Add Record
          </Button>
        </div>

        <div className="space-y-4">
          {breedingRecords.map((record) => (
            <div
              key={record.id}
              className="p-5 rounded-xl border card-gradient"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{record.animal}</h3>
                    <span
                      className="px-2 py-1 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: record.status === 'ready' ? '#dcfce7' : '#fef3c7',
                        color: record.status === 'ready' ? '#166534' : '#92400e'
                      }}
                    >
                      {record.status === 'ready' ? 'Ready' : 'Waiting'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Last Heat: </span>
                      <span style={{ color: 'var(--text-primary)' }}>{record.lastHeat}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Next Heat: </span>
                      <span style={{ color: 'var(--text-primary)' }}>{record.nextHeat}</span>
                    </div>
                  </div>
                </div>
                <Button variant="secondary" size="md">
                  Schedule Breeding
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Optimal Breeding Window */}
      <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--accent-primary)', backgroundColor: 'var(--bg-card)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          AI Breeding Recommendations
        </h2>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Cow #001 - Optimal Breeding Window: Jan 29 - Feb 2
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Based on historical cycles, highest conception probability during this window
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 mt-0.5" style={{ color: 'var(--accent-primary)' }} />
            <div>
              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                Genetic Match Recommendation: Bull #005
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                92% genetic compatibility score, expected offspring traits
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
