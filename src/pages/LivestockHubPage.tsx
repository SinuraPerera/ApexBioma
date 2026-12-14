import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowRight, ShieldCheck, Stethoscope, MapPin, TrendingUp, Sprout, Baby, Wheat, Activity, Lock, Zap } from 'lucide-react';
import { useI18n } from '../i18n';
import { LIVESTOCK_PROBLEMS, LIVESTOCK_SOLUTIONS, LIVESTOCK_CATEGORIES } from '../data/livestockData';
import { Button, MetadataRow } from '../components/ui/Primitives';

const severityColors = {
  critical: { backgroundColor: '#fecaca', color: '#991b1b', borderColor: '#fca5a5' },
  high: { backgroundColor: '#fed7aa', color: '#9a3412', borderColor: '#fdba74' },
  medium: { backgroundColor: '#fef3c7', color: '#92400e', borderColor: '#fde047' },
  low: { backgroundColor: '#dcfce7', color: '#166534', borderColor: '#bef264' },
};

const categoryIcons: Record<string, React.ElementType> = {
  disease: AlertTriangle,
  access: MapPin,
  surveillance: ShieldCheck,
  production: TrendingUp,
  breeding: Baby,
  nutrition: Sprout,
  biosecurity: Lock,
  traceability: Activity,
};

export const LivestockHubPage: React.FC = () => {
  const { t } = useI18n();

  const getIconForCategory = (category: string) => {
    return categoryIcons[category] || ShieldCheck;
  };

  const getSolutionForProblem = (problemId: number) => {
    return LIVESTOCK_SOLUTIONS.find((s) => s.problemId === problemId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaFarm Livestock', 'Sri Lanka 2026 Policy', 'Digital & Traceable']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.livestock.hubTitle}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          {t.livestock.hubSubtitle}
        </p>
      </header>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/livestock/disease-identification"
          className="p-5 rounded-xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
        >
          <AlertTriangle className="w-8 h-8 mb-3" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{t.livestock.diseaseIdentification}</h3>
        </Link>

        <Link
          to="/livestock/surveillance"
          className="p-5 rounded-xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
        >
          <ShieldCheck className="w-8 h-8 mb-3" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{t.livestock.surveillance}</h3>
        </Link>

        <Link
          to="/livestock/dairy-management"
          className="p-5 rounded-xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
        >
          <TrendingUp className="w-8 h-8 mb-3" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{t.livestock.dairyManagement}</h3>
        </Link>

        <Link
          to="/livestock/traceability"
          className="p-5 rounded-xl border transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient"
          style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
        >
          <Activity className="w-8 h-8 mb-3" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{t.livestock.traceability}</h3>
        </Link>
      </div>

      {/* Problems & Solutions Grid */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
            {t.livestock.problemsTitle}
          </h2>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          {t.livestock.problemsSubtitle}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LIVESTOCK_PROBLEMS.map((problem) => {
            const solution = getSolutionForProblem(problem.id);
            const Icon = getIconForCategory(problem.category);

            return (
              <div
                key={problem.id}
                className="p-6 rounded-xl border card-gradient"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                      <Icon className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                    </div>
                    <span
                      className="px-2 py-1 rounded-full text-xs font-medium border"
                      style={{
                        backgroundColor: severityColors[problem.severity].backgroundColor,
                        color: severityColors[problem.severity].color,
                        borderColor: severityColors[problem.severity].borderColor
                      }}
                    >
                      {t.livestock[`severity${problem.severity.charAt(0).toUpperCase() + problem.severity.slice(1)}` as keyof typeof t.livestock]}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                      {problem.title}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {problem.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                      {problem.whoExperiences.join(', ')}
                    </p>
                    {solution && (
                      <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                        <div className="flex items-center gap-2 mb-2">
                          <Zap className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                            {solution.title}
                          </span>
                        </div>
                        <ul className="text-xs space-y-1" style={{ color: 'var(--text-secondary)' }}>
                          {solution.features.slice(0, 2).map((feature, idx) => (
                            <li key={idx}>• {feature}</li>
                          ))}
                        </ul>
                        {solution.pageRoute && (
                          <Link
                            to={solution.pageRoute}
                            className="inline-flex items-center gap-1 mt-3 text-sm font-medium"
                            style={{ color: 'var(--accent-primary)' }}
                          >
                            {t.livestock.viewSolution}
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Livestock Categories */}
      <section className="space-y-6">
        <h2 className="text-xl font-semibold" style={{ color: 'var(--text-primary)' }}>
          Supported Livestock Categories
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
          {LIVESTOCK_CATEGORIES.map((category) => (
            <div
              key={category.id}
              className="p-4 rounded-xl border text-center card-gradient transition-all duration-300 hover:shadow-md hover:-translate-y-0.5"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}
            >
              <div className="text-3xl mb-2">{category.icon}</div>
              <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                {category.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Sri Lanka Policy Badge */}
      <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--accent-primary)', backgroundColor: 'var(--bg-card)' }}>
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: 'var(--accent-primary)' }}>
            <ShieldCheck className="w-6 h-6" style={{ color: 'white' }} />
          </div>
          <div>
            <h3 className="font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
              Aligned with Sri Lanka 2026 National Livestock Policy
            </h3>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Our solutions support national priorities for digitalisation, animal traceability, and disease surveillance in the livestock sector.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
