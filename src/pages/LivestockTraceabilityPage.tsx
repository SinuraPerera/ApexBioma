import React, { useState } from 'react';
import { QrCode, MapPin, CheckCircle, AlertTriangle, Plus, Search } from 'lucide-react';
import { useI18n } from '../i18n';
import { LIVESTOCK_CATEGORIES, type LivestockAnimal } from '../data/livestockData';
import { Button, MetadataRow } from '../components/ui/Primitives';

export const LivestockTraceabilityPage: React.FC = () => {
  const { t } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');

  const animals: LivestockAnimal[] = [
    {
      id: '1',
      name: 'Cow #001',
      species: 'cattle',
      breed: 'Friesian',
      age: 4,
      weight: 450,
      earTagId: 'LK-COW-001-2024',
      ownerId: 'farm-001',
      farmId: 'SRI-ALPHA-FARM',
      registrationDate: '2024-01-01',
      productionType: 'milk',
      dailyProduction: 28,
      healthStatus: 'healthy',
    },
    {
      id: '2',
      name: 'Buffalo #001',
      species: 'buffalo',
      breed: 'Murrah',
      age: 5,
      weight: 600,
      earTagId: 'LK-BUF-001-2024',
      ownerId: 'farm-001',
      farmId: 'SRI-ALPHA-FARM',
      registrationDate: '2024-01-15',
      productionType: 'milk',
      dailyProduction: 8,
      healthStatus: 'healthy',
    },
    {
      id: '3',
      name: 'Goat #001',
      species: 'goats',
      breed: 'Jamnapari',
      age: 2,
      weight: 45,
      earTagId: 'LK-GOA-001-2024',
      ownerId: 'farm-001',
      farmId: 'SRI-ALPHA-FARM',
      registrationDate: '2024-02-01',
      productionType: 'meat',
      healthStatus: 'monitoring',
    },
  ];

  const statusColors = {
    healthy: { backgroundColor: '#dcfce7', color: '#166534' },
    sick: { backgroundColor: '#fecaca', color: '#991b1b' },
    quarantine: { backgroundColor: '#fde68a', color: '#92400e' },
    monitoring: { backgroundColor: '#fef3c7', color: '#92400e' },
  };

  const filteredAnimals = animals.filter((animal) =>
    animal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    animal.earTagId?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaFarm Livestock', 'Animal Traceability', 'National Policy Compliant']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.livestock.traceability}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          Digital animal identification system compliant with Sri Lanka 2026 National Livestock Policy.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <QrCode className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Registered Animals
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{animals.length}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Tracked in system</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Healthy
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {animals.filter(a => a.healthStatus === 'healthy').length}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>No issues reported</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Under Monitoring
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
            {animals.filter(a => a.healthStatus === 'monitoring').length}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Needs attention</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Farm Locations
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>1</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Registered farms</p>
        </div>
      </div>

      {/* Search and Actions */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-muted)' }} />
          <input
            type="text"
            placeholder="Search by name or ear tag ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg pl-10 pr-4 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
            style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
          />
        </div>
        <Button variant="primary" size="md">
          <Plus className="w-4 h-4" />
          Register Animal
        </Button>
      </div>

      {/* Animal List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Tracked Animals
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredAnimals.map((animal) => {
            const category = LIVESTOCK_CATEGORIES.find(c => c.id === animal.species);
            return (
              <div
                key={animal.id}
                className="p-5 rounded-xl border card-gradient"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full flex items-center justify-center text-2xl" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                        {category?.icon || '🌾'}
                      </div>
                      <div>
                        <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{animal.name}</h3>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                          {category?.name} • {animal.breed}
                        </p>
                      </div>
                    </div>
                    <span
                      className="px-2 py-1 rounded-full text-xs font-medium"
                      style={statusColors[animal.healthStatus]}
                    >
                      {t.livestock[`status${animal.healthStatus.charAt(0).toUpperCase() + animal.healthStatus.slice(1)}` as keyof typeof t.livestock]}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--text-muted)' }}>Ear Tag ID</span>
                      <span className="font-mono" style={{ color: 'var(--text-primary)' }}>{animal.earTagId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--text-muted)' }}>Age / Weight</span>
                      <span style={{ color: 'var(--text-primary)' }}>{animal.age} yrs / {animal.weight}kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--text-muted)' }}>Farm ID</span>
                      <span style={{ color: 'var(--text-primary)' }}>{animal.farmId}</span>
                    </div>
                    {animal.productionType && (
                      <div className="flex justify-between">
                        <span style={{ color: 'var(--text-muted)' }}>Production</span>
                        <span style={{ color: 'var(--text-primary)' }}>
                          {animal.productionType} {animal.dailyProduction && `(${animal.dailyProduction}L/day)`}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t flex gap-2" style={{ borderColor: 'var(--border-subtle)' }}>
                    <Button variant="secondary" size="md" className="flex-1">
                      View History
                    </Button>
                    <Button variant="secondary" size="md">
                      <QrCode className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Policy Compliance Badge */}
      <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--accent-primary)', backgroundColor: 'var(--bg-card)' }}>
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <CheckCircle className="w-6 h-6" style={{ color: 'white' }} />
          </div>
          <div>
            <h3 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Compliant with Sri Lanka 2026 National Livestock Policy
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Animal traceability system meets national digitalisation and birth-to-death tracking requirements.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
