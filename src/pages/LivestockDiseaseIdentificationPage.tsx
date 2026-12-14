import React, { useState } from 'react';
import { Camera, Upload, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';
import { useI18n } from '../i18n';
import { LIVESTOCK_CATEGORIES } from '../data/livestockData';
import { Button, MetadataRow } from '../components/ui/Primitives';

export const LivestockDiseaseIdentificationPage: React.FC = () => {
  const { t } = useI18n();
  const [selectedSpecies, setSelectedSpecies] = useState('cattle');
  const [symptoms, setSymptoms] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ disease: string; probability: number; urgency: string } | null>(null);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    // Simulate AI analysis
    setTimeout(() => {
      setResult({
        disease: 'Foot-and-Mouth Disease',
        probability: 87,
        urgency: 'High',
      });
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="max-w-3xl space-y-3">
        <MetadataRow items={['JeevaFarm Livestock', 'AI Disease ID', 'Species-Specific Analysis']} />
        <h1 className="text-3xl font-bold text-balance" style={{ color: 'var(--text-primary)' }}>
          {t.livestock.diseaseIdentification}
        </h1>
        <p className="text-base" style={{ color: 'var(--text-secondary)' }}>
          AI-powered disease identification for cattle, goats, sheep, buffalo, and poultry.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
              Animal Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Species
                </label>
                <select
                  value={selectedSpecies}
                  onChange={(e) => setSelectedSpecies(e.target.value)}
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm min-h-[44px] transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                >
                  {LIVESTOCK_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Symptoms Description
                </label>
                <textarea
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  rows={4}
                  placeholder="Describe the visible symptoms, behavior changes, or any other observations..."
                  className="w-full rounded-lg px-3.5 py-2.5 text-sm transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{ borderColor: 'var(--border-default)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)' }}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  Upload Photo (Optional)
                </label>
                <div className="border-2 border-dashed rounded-lg p-8 text-center" style={{ borderColor: 'var(--border-subtle)' }}>
                  <Camera className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-muted)' }} />
                  <p className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    PNG, JPG up to 10MB
                  </p>
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={handleAnalyze}
                disabled={isAnalyzing || !symptoms}
                className="w-full"
              >
                {isAnalyzing ? 'Analyzing...' : 'Analyze Symptoms'}
              </Button>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {result ? (
            <div className="p-6 rounded-xl border card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
              <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                Analysis Results
              </h2>

              <div className="space-y-4">
                <div className="p-4 rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-5 h-5" style={{ color: result.urgency === 'High' ? '#ef4444' : '#f59e0b' }} />
                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                      {result.disease}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {result.probability}% probability
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium text-sm" style={{ color: 'var(--text-primary)' }}>
                    Recommended Actions:
                  </h3>
                  <ul className="text-sm space-y-1" style={{ color: 'var(--text-secondary)' }}>
                    <li>• Isolate the animal immediately</li>
                    <li>• Contact veterinarian within 24 hours</li>
                    <li>• Monitor other animals for symptoms</li>
                    <li>• Review vaccination records</li>
                  </ul>
                </div>

                <div className="pt-4 border-t flex gap-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <Button variant="primary" size="md" className="flex-1">
                    Book Vet Consultation
                  </Button>
                  <Button variant="secondary" size="md">
                    View Treatment Guide
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 rounded-xl border text-center" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
              <AlertCircle className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-muted)' }} />
              <p className="text-lg font-medium mb-2" style={{ color: 'var(--text-primary)' }}>
                Awaiting Analysis
              </p>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                Fill in the symptoms and click analyze to get AI-powered disease identification
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
