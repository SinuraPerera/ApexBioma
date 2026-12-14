import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Box, Layers, MapPin, Shield } from 'lucide-react';
import { useI18n } from '../i18n';
import { ANATOMICAL_ASSET_REGISTRY, ANATOMY_REGIONS, ANATOMY_SYSTEMS } from '../data/anatomyData';
import { Button, MetadataRow, SurfaceCard } from '../components/ui/Primitives';

export const AnatomyHubPage: React.FC = () => {
  const { t } = useI18n();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaAtlas 3D', 'glTF / GLB Architecture', 'Open Asset Registry']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.anatomy.hubTitle}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          {t.anatomy.hubSubtitle}
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="flex flex-col justify-between gap-5 p-6 rounded-xl card-gradient" style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="space-y-2.5">
            <Box className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.anatomy.explorerTitle}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Full-screen Three.js, React Three Fiber &amp; Drei laboratory with GLB/glTF importer, exploded view, 16-field anatomical dossiers, and Sagittal/Coronal/Transverse sectioning.
            </p>
          </div>
          <Link to="/anatomy/explorer">
            <Button variant="navy" size="md">
              <span>Launch 3D Explorer</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-5 p-6 rounded-xl card-gradient" style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="space-y-2.5">
            <Layers className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.anatomy.systemsTitle}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Structured directory of all {ANATOMY_SYSTEMS.length} human organ systems from External &amp; Skeletal to Endocrine and Integumentary.
            </p>
          </div>
          <Link to="/anatomy/systems">
            <Button variant="secondary" size="md">
              <span>Browse Systems</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>

        <div className="flex flex-col justify-between gap-5 p-6 rounded-xl card-gradient" style={{ backgroundColor: 'var(--bg-card)' }}>
          <div className="space-y-2.5">
            <MapPin className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              {t.anatomy.regionsTitle}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Topographic navigation across all {ANATOMY_REGIONS.length} body regions with surface landmarks and deep structural relationships.
            </p>
          </div>
          <Link to="/anatomy/regions">
            <Button variant="secondary" size="md">
              <span>Browse Regions</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Asset Registry Table */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {t.anatomy.assetRegistryTitle}
          </h2>
        </div>

        <div className="p-0 overflow-x-auto rounded-xl card-gradient" style={{ backgroundColor: 'var(--bg-card)' }}>
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-xs">
                <th className="py-3 px-4 font-semibold" style={{ color: 'var(--text-secondary)' }}>Asset Title</th>
                <th className="py-3 px-4 font-semibold" style={{ color: 'var(--text-secondary)' }}>Status</th>
                <th className="py-3 px-4 font-semibold" style={{ color: 'var(--text-secondary)' }}>Source &amp; Attribution</th>
                <th className="py-3 px-4 font-semibold" style={{ color: 'var(--text-secondary)' }}>License</th>
              </tr>
            </thead>
            <tbody>
              {ANATOMICAL_ASSET_REGISTRY.map((asset) => (
                <tr key={asset.id}>
                  <td className="py-3.5 px-4 font-medium" style={{ color: 'var(--text-primary)' }}>
                    {asset.title}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                    {asset.status === 'demonstration-calibration'
                      ? 'Calibration Demo Rig'
                      : 'External GLB Slot Ready'}
                  </td>
                  <td className="py-3.5 px-4" style={{ color: 'var(--text-secondary)' }}>
                    {asset.attribution}
                  </td>
                  <td className="py-3.5 px-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {asset.license}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
