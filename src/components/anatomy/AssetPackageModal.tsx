import React, { useRef, useState } from 'react';
import { Check, Download, FileBox, ShieldCheck, Upload, X } from 'lucide-react';
import {
  validateGltfFilename,
  type AnatomicalAssetPackage,
} from '../../utils/anatomyLogic';
import { ANATOMICAL_STRUCTURES } from '../../data/anatomyStructures';
import { Button, MetadataRow, TextInput } from '../ui/Primitives';

interface AssetPackageModalProps {
  open: boolean;
  onClose: () => void;
  packages: AnatomicalAssetPackage[];
  activePackageId: string;
  importedFilename: string | null;
  onSelectPackage: (pkgId: string) => void;
  onImportGlb: (payload: {
    filename: string;
    buffer: ArrayBuffer;
    title: string;
    license: string;
    attribution: string;
  }) => void;
  onRestoreCalibration: () => void;
}

export const AssetPackageModal: React.FC<AssetPackageModalProps> = ({
  open,
  onClose,
  packages,
  activePackageId,
  importedFilename,
  onSelectPackage,
  onImportGlb,
  onRestoreCalibration,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgLicense, setPkgLicense] = useState('CC BY-SA 4.0 / Institutional License');
  const [pkgAttribution, setPkgAttribution] = useState('Local Medical Specimen Import');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  if (!open) return null;

  const processFile = async (file: File) => {
    if (!validateGltfFilename(file.name)) {
      setErrorMsg('Please select a valid .glb or .gltf 3D asset file.');
      return;
    }
    try {
      const buffer = await file.arrayBuffer();
      setErrorMsg(null);
      onImportGlb({
        filename: file.name,
        buffer,
        title: pkgTitle.trim() || file.name.replace(/\.(glb|gltf)$/i, ''),
        license: pkgLicense.trim() || 'User-Supplied Asset License',
        attribution: pkgAttribution.trim() || 'Local File Import',
      });
      onClose();
    } catch {
      setErrorMsg('Could not read the selected file bytes.');
    }
  };

  const handleDownloadSchema = () => {
    const schema = {
      standard: 'JeevaAtlas Anatomical Mesh Mapping Manifest v2',
      acceptedFormats: ['.glb', '.gltf (self-contained)'],
      recommendedMeshIdentifiers: ANATOMICAL_STRUCTURES.map((s) => ({
        structureId: s.id,
        commonName: s.commonName,
        latinName: s.latinName,
        fmaId: s.fmaId,
        acceptedMeshNames: s.meshAliases,
      })),
    };
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'jeevaatlas-mesh-mapping-schema.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#003049ff]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="asset-modal-title"
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl border border-[#E3EAF0] dark:border-[#1F354D] bg-white dark:bg-[#102135] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#E3EAF0] dark:border-[#1F354D]">
          <div>
            <h2 id="asset-modal-title" className="text-lg font-bold text-[#003049ff] dark:text-white">
              3D Anatomy Asset Packages &amp; GLB/glTF Importer
            </h2>
            <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-0.5">
              Separate anatomical asset packages with explicit licensing, attribution, and FMA mesh mapping.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close asset importer"
            className="p-2 rounded-lg text-[#64748B] hover:bg-[#EFF4F9] dark:text-[#9FB1C5] dark:hover:bg-[#162B43] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Import Local GLB / glTF Section */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                Import Local .GLB or .glTF Anatomical Asset
              </h3>
              <button
                type="button"
                onClick={handleDownloadSchema}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#d62828ff] hover:underline cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download Mesh ID Schema (.json)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <TextInput
                id="pkg-title"
                label="Package Title (optional)"
                placeholder="e.g. Thorax Dissection v1"
                value={pkgTitle}
                onChange={(e) => setPkgTitle(e.target.value)}
              />
              <TextInput
                id="pkg-license"
                label="Asset License"
                value={pkgLicense}
                onChange={(e) => setPkgLicense(e.target.value)}
              />
              <TextInput
                id="pkg-attribution"
                label="Attribution / Source"
                value={pkgAttribution}
                onChange={(e) => setPkgAttribution(e.target.value)}
              />
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                const file = e.dataTransfer.files?.[0];
                if (file) processFile(file);
              }}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors ${
                dragging
                  ? 'border-[#d62828ff] bg-[#eae2b7ff] dark:bg-[#3A1515]'
                  : 'border-[#CBD5E1] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".glb,.gltf"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) processFile(file);
                }}
                className="sr-only"
                id="modal-glb-file-input"
              />
              <FileBox className="w-8 h-8 mx-auto text-[#d62828ff] mb-2" aria-hidden="true" />
              <p className="text-sm font-medium text-[#003049ff] dark:text-white">
                Drop a .GLB or self-contained .glTF file here, or select from disk
              </p>
              <p className="text-xs text-[#64748B] dark:text-[#9FB1C5] mt-1">
                Mesh nodes matching FMA IDs (e.g. FMA7088) or anatomical names (Heart, Cranium, Liver) map automatically.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>Select .GLB / .glTF File</span>
                </Button>
                {importedFilename && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onRestoreCalibration();
                      onClose();
                    }}
                  >
                    <span>Return to Calibration Demo Rig</span>
                  </Button>
                )}
              </div>
              {errorMsg && (
                <p role="alert" className="mt-3 text-xs text-rose-600 dark:text-rose-400 font-medium">
                  {errorMsg}
                </p>
              )}
            </div>
          </section>

          {/* Registered Asset Packages with Licensing & Attribution */}
          <section className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#d62828ff]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                Registered Anatomy Asset Packages ({packages.length})
              </h3>
            </div>

            <div className="space-y-3">
              {packages.map((pkg) => {
                const isActive = pkg.id === activePackageId;
                return (
                  <div
                    key={pkg.id}
                    className={`rounded-xl border p-4 transition-colors ${
                      isActive
                        ? 'border-[#d62828ff] bg-[#eae2b7ff]/70 dark:bg-[#3A1515]/70'
                        : 'border-[#E3EAF0] dark:border-[#1F354D] bg-[#eae2b7ff] dark:bg-[#003049ff]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5">
                        <MetadataRow
                          items={[
                            pkg.fileFormat.toUpperCase(),
                            `v${pkg.version}`,
                            pkg.status === 'demonstration-calibration'
                              ? 'Calibration Demo Active'
                              : pkg.status === 'user-imported-glb'
                              ? 'Local GLB Imported'
                              : 'External Slot Standard',
                          ]}
                        />
                        <h4 className="text-sm font-semibold text-[#003049ff] dark:text-white">
                          {pkg.title}
                        </h4>
                        <p className="text-xs text-[#64748B] dark:text-[#9FB1C5]">
                          {pkg.notes}
                        </p>
                        <div className="pt-1 text-[11px] text-[#003049ff] dark:text-[#eae2b7ff] space-y-0.5">
                          <div>
                            <strong>Source:</strong> {pkg.source}
                          </div>
                          <div>
                            <strong>License:</strong> {pkg.license}
                          </div>
                          <div>
                            <strong>Attribution:</strong> {pkg.attribution}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectPackage(pkg.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#d62828ff] text-white'
                            : 'bg-white dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] text-[#003049ff] dark:text-[#eae2b7ff] hover:border-[#d62828ff]'
                        }`}
                      >
                        {isActive && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                        <span>{isActive ? 'Active Mapping' : 'Use Mapping Rules'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
