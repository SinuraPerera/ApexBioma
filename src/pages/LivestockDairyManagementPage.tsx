import React from 'react';
import { TrendingUp, Droplets, Calendar, BarChart3, AlertTriangle } from 'lucide-react';
import { useI18n } from '../i18n';
import { Button, MetadataRow } from '../components/ui/Primitives';

const MOCK_MILK_DATA = [
  { date: '2024-01-15', production: 25, quality: 'A' },
  { date: '2024-01-16', production: 23, quality: 'A' },
  { date: '2024-01-17', production: 24, quality: 'A' },
  { date: '2024-01-18', production: 22, quality: 'B' },
  { date: '2024-01-19', production: 26, quality: 'A' },
  { date: '2024-01-20', production: 21, quality: 'B' },
  { date: '2024-01-21', production: 25, quality: 'A' },
];

export const LivestockDairyManagementPage: React.FC = () => {
  const { t } = useI18n();

  const avgProduction = Math.round(MOCK_MILK_DATA.reduce((sum, d) => sum + d.production, 0) / MOCK_MILK_DATA.length);
  const todayProduction = MOCK_MILK_DATA[MOCK_MILK_DATA.length - 1].production;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaFarm Livestock', 'Dairy Management', 'Milk Production Tracking']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.livestock.dairyManagement}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          Comprehensive milk production tracking with animal health correlation and quality monitoring.
        </p>
      </header>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <Droplets className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Today's Production
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{todayProduction}L</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Average per cow</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              7-Day Average
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>{avgProduction}L</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>+5% from last week</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Quality Grade
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>A</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Above average</p>
        </div>

        <div className="p-5 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              Health Alerts
            </span>
          </div>
          <p className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>1</p>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Needs attention</p>
        </div>
      </div>

      {/* Production Chart */}
      <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
        <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
          Production Trend (Last 7 Days)
        </h2>
        <div className="h-48 flex items-end gap-2">
          {MOCK_MILK_DATA.map((data, idx) => (
            <div key={data.date} className="flex-1 flex flex-col items-center gap-2">
              <div
                className="w-full rounded-t transition-all duration-300 hover:opacity-80"
                style={{
                  height: `${(data.production / 30) * 100}%`,
                  backgroundColor: data.quality === 'A' ? 'var(--accent-primary)' : 'var(--accent-secondary)'
                }}
              />
              <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {data.production}L
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Animal Performance */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Individual Animal Performance
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { id: '1', name: 'Cow #001', production: 28, status: 'healthy' },
            { id: '2', name: 'Cow #002', production: 22, status: 'monitoring' },
            { id: '3', name: 'Cow #003', production: 25, status: 'healthy' },
          ].map((animal) => (
            <div
              key={animal.id}
              className="p-5 rounded-xl border card-gradient"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{animal.name}</h3>
                <span
                  className="px-2 py-1 rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: animal.status === 'healthy' ? '#dcfce7' : '#fef3c7',
                    color: animal.status === 'healthy' ? '#166534' : '#92400e'
                  }}
                >
                  {animal.status}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Daily Production</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>{animal.production}L</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span style={{ color: 'var(--text-secondary)' }}>Mastitis Risk</span>
                  <span className="font-medium" style={{ color: 'var(--text-primary)' }}>Low</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <Button variant="primary" size="md">
          Log Today's Production
        </Button>
        <Button variant="secondary" size="md">
          View Quality Report
        </Button>
        <Button variant="secondary" size="md">
          Export Data
        </Button>
      </div>
    </div>
  );
};
