import React from 'react';
import { Activity, Calendar, FileText, Stethoscope, Syringe, AlertCircle } from 'lucide-react';
import { useI18n } from '../i18n';
import { Button, MetadataRow } from '../components/ui/Primitives';

interface HealthRecord {
  id: string;
  date: string;
  type: 'vaccination' | 'checkup' | 'surgery' | 'medication' | 'lab';
  description: string;
  veterinarian: string;
  notes?: string;
}

const MOCK_RECORDS: HealthRecord[] = [
  {
    id: '1',
    date: '2024-01-15',
    type: 'vaccination',
    description: 'Rabies vaccine (annual booster)',
    veterinarian: 'Dr. Silva - City Vet Hospital',
    notes: 'No adverse reactions observed',
  },
  {
    id: '2',
    date: '2024-02-20',
    type: 'checkup',
    description: 'Annual health examination',
    veterinarian: 'Dr. Perera - Pet Care Centre',
    notes: 'Overall health good, weight normal',
  },
  {
    id: '3',
    date: '2024-03-10',
    type: 'lab',
    description: 'Blood work - Complete blood count',
    veterinarian: 'City Vet Hospital Lab',
    notes: 'All values within normal range',
  },
];

export const PetHealthRecordsPage: React.FC = () => {
  const { t } = useI18n();

  const getTypeIcon = (type: HealthRecord['type']) => {
    switch (type) {
      case 'vaccination':
        return Syringe;
      case 'checkup':
        return Stethoscope;
      case 'surgery':
        return AlertCircle;
      case 'medication':
        return Activity;
      case 'lab':
        return FileText;
      default:
        return FileText;
    }
  };

  const getTypeColor = (type: HealthRecord['type']) => {
    switch (type) {
      case 'vaccination':
        return { backgroundColor: '#dbeafe', color: '#1e40af' };
      case 'checkup':
        return { backgroundColor: '#dcfce7', color: '#166534' };
      case 'surgery':
        return { backgroundColor: '#fecaca', color: '#991b1b' };
      case 'medication':
        return { backgroundColor: '#f3e8ff', color: '#7e22ce' };
      case 'lab':
        return { backgroundColor: '#fef3c7', color: '#92400e' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#374151' };
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaPet Care', 'Health Records', 'Centralised Medical History']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.petCare.healthRecords}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          Centralised digital health records accessible by any veterinarian with your consent.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {t.petCare.upcomingVaccinations}
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>2</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Due in next 30 days</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Stethoscope className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {t.petCare.nextVetVisit}
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Feb 15</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Annual checkup</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {t.petCare.medicalHistory}
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{MOCK_RECORDS.length}</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Total records</p>
        </div>
      </div>

      {/* Health Records Timeline */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Medical History Timeline
        </h2>

        <div className="space-y-4">
          {MOCK_RECORDS.map((record) => {
            const Icon = getTypeIcon(record.type);
            return (
              <div
                key={record.id}
                className="p-5 rounded-xl border card-gradient"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-full`} style={getTypeColor(record.type)}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {record.description}
                      </h3>
                      <span className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        {new Date(record.date).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                      {record.veterinarian}
                    </p>
                    {record.notes && (
                      <p className="text-sm italic" style={{ color: 'var(--text-muted)' }}>
                      Note: {record.notes}
                    </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="primary" size="md">
          Add New Record
        </Button>
        <Button variant="secondary" size="md">
          Share with Veterinarian
        </Button>
        <Button variant="secondary" size="md">
          Download Summary
        </Button>
      </div>
    </div>
  );
};
