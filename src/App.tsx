import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { I18nProvider } from './i18n';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { CommunicationHubPage } from './pages/CommunicationHubPage';
import { CommunicationBoardPage } from './pages/CommunicationBoardPage';
import { BodyMapPage } from './pages/BodyMapPage';
import { AnatomyHubPage } from './pages/AnatomyHubPage';
import { AnatomySystemsPage } from './pages/AnatomySystemsPage';
import { AnatomyRegionsPage } from './pages/AnatomyRegionsPage';
import { BiologyHubPage } from './pages/BiologyHubPage';
import { BiologyTopicPage } from './pages/BiologyTopicPage';
import { AcademyProvider } from './context/AcademyContext';
import { AuthProvider } from './context/AuthContext';
import { CareResourcesPage } from './pages/CareResourcesPage';
import { ScienceCareHubPage } from './pages/ScienceCareHubPage';
import { HealthSolutionsPage } from './pages/HealthSolutionsPage';
import { OneHealthHubPage } from './pages/OneHealthHubPage';
import { GeneticsHubPage } from './pages/GeneticsHubPage';
import { LaboratoryResearchHubPage } from './pages/LaboratoryResearchHubPage';
import { PlantAgricultureHubPage } from './pages/PlantAgricultureHubPage';
import { InfectiousDiseaseHubPage } from './pages/InfectiousDiseaseHubPage';
import { PharmaceuticalResearchHubPage } from './pages/PharmaceuticalResearchHubPage';
import { BioinformaticsHubPage } from './pages/BioinformaticsHubPage';
import { SriLankaOpportunitiesPage } from './pages/SriLankaOpportunitiesPage';
import { PeoplePriorityHubPage } from './pages/PeoplePriorityHubPage';
import { LibraryPage } from './pages/LibraryPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminPage } from './pages/AdminPage';
import { PetCareHubPage } from './pages/PetCareHubPage';
import { PetRegistrationPage } from './pages/PetRegistrationPage';
import { PetClinicsFinderPage } from './pages/PetClinicsFinderPage';
import { PetHealthRecordsPage } from './pages/PetHealthRecordsPage';
import { LivestockHubPage } from './pages/LivestockHubPage';
import { LivestockDiseaseIdentificationPage } from './pages/LivestockDiseaseIdentificationPage';
import { LivestockDairyManagementPage } from './pages/LivestockDairyManagementPage';
import { LivestockBreedingManagementPage } from './pages/LivestockBreedingManagementPage';
import { LivestockTraceabilityPage } from './pages/LivestockTraceabilityPage';
import { LoadingState } from './components/ui/Primitives';
import { RouteErrorBoundary } from './components/ui/RouteErrorBoundary';
import { lazyWithRetry } from './utils/lazyWithRetry';

const AnatomyExplorerPage = lazyWithRetry(() =>
  import('./pages/AnatomyExplorerPage').then((m) => ({ default: m.AnatomyExplorerPage }))
);
const AiAssistantPage = lazyWithRetry(() =>
  import('./pages/AiAssistantPage').then((m) => ({ default: m.AiAssistantPage }))
);
const AcademyDashboardPage = lazyWithRetry(() =>
  import('./pages/AcademyDashboardPage').then((m) => ({ default: m.AcademyDashboardPage }))
);
const AcademyPathsPage = lazyWithRetry(() =>
  import('./pages/AcademyPathsPage').then((m) => ({ default: m.AcademyPathsPage }))
);
const AcademyQuizzesPage = lazyWithRetry(() =>
  import('./pages/AcademyQuizzesPage').then((m) => ({ default: m.AcademyQuizzesPage }))
);
const AcademyFlashcardsPage = lazyWithRetry(() =>
  import('./pages/AcademyFlashcardsPage').then((m) => ({ default: m.AcademyFlashcardsPage }))
);
const AcademyWorkspacePage = lazyWithRetry(() =>
  import('./pages/AcademyWorkspacePage').then((m) => ({ default: m.AcademyWorkspacePage }))
);

const RouteFallback: React.FC = () => (
  <div className="max-w-3xl mx-auto px-4 py-16">
    <LoadingState message="Loading module..." />
  </div>
);

const RoutedContent: React.FC = () => {
  const location = useLocation();

  return (
    <RouteErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* JeevaVoice Communication Centre */}
          <Route path="/communication" element={<CommunicationHubPage />} />
          <Route path="/communication/board" element={<CommunicationBoardPage />} />
          <Route path="/communication/body-map" element={<BodyMapPage />} />

          {/* JeevaAtlas 3D Human Anatomy */}
          <Route path="/anatomy" element={<AnatomyHubPage />} />
          <Route path="/anatomy/explorer" element={<AnatomyExplorerPage />} />
          <Route path="/anatomy/systems" element={<AnatomySystemsPage />} />
          <Route path="/anatomy/regions" element={<AnatomyRegionsPage />} />

          {/* JeevaBio Biological Learning */}
          <Route path="/biology" element={<BiologyHubPage />} />
          <Route path="/biology/cell-biology" element={<BiologyTopicPage forcedSlug="cell-biology" />} />
          <Route path="/biology/genetics" element={<BiologyTopicPage forcedSlug="genetics" />} />
          <Route path="/biology/microbiology" element={<BiologyTopicPage forcedSlug="microbiology" />} />
          <Route path="/biology/biochemistry" element={<BiologyTopicPage forcedSlug="biochemistry" />} />
          <Route path="/biology/physiology" element={<BiologyTopicPage forcedSlug="physiology" />} />
          <Route path="/biology/pathology" element={<BiologyTopicPage forcedSlug="pathology" />} />
          <Route path="/biology/:slug" element={<BiologyTopicPage />} />

          {/* Science, disease education & patient-care planning */}
          <Route path="/science-care" element={<ScienceCareHubPage />} />
          <Route path="/health-solutions" element={<HealthSolutionsPage />} />
          <Route path="/one-health" element={<OneHealthHubPage />} />
          <Route path="/genetics" element={<GeneticsHubPage />} />
          <Route path="/laboratory-research" element={<LaboratoryResearchHubPage />} />
          <Route path="/plant-agriculture" element={<PlantAgricultureHubPage />} />
          <Route path="/infectious-diseases" element={<InfectiousDiseaseHubPage />} />
          <Route path="/pharmaceutical-research" element={<PharmaceuticalResearchHubPage />} />
          <Route path="/bioinformatics" element={<BioinformaticsHubPage />} />
          <Route path="/sri-lanka-opportunities" element={<SriLankaOpportunitiesPage />} />
          <Route path="/people-priorities" element={<PeoplePriorityHubPage />} />

          {/* JeevaPet Animal Care */}
          <Route path="/pet-care" element={<PetCareHubPage />} />
          <Route path="/pet-care/register" element={<PetRegistrationPage />} />
          <Route path="/pet-care/clinics" element={<PetClinicsFinderPage />} />
          <Route path="/pet-care/health-records" element={<PetHealthRecordsPage />} />

          {/* JeevaFarm Livestock Management */}
          <Route path="/livestock" element={<LivestockHubPage />} />
          <Route path="/livestock/disease-identification" element={<LivestockDiseaseIdentificationPage />} />
          <Route path="/livestock/dairy-management" element={<LivestockDairyManagementPage />} />
          <Route path="/livestock/breeding" element={<LivestockBreedingManagementPage />} />
          <Route path="/livestock/traceability" element={<LivestockTraceabilityPage />} />

          {/* JeevaAcademy */}
          <Route path="/academy" element={<AcademyDashboardPage />} />
          <Route path="/academy/paths" element={<AcademyPathsPage />} />
          <Route path="/academy/quizzes" element={<AcademyQuizzesPage />} />
          <Route path="/academy/flashcards" element={<AcademyFlashcardsPage />} />
          <Route path="/academy/workspace" element={<AcademyWorkspacePage />} />

          {/* JeevaMind AI Assistant & Platform Pages */}
          <Route path="/ai-assistant" element={<AiAssistantPage />} />
          <Route path="/care" element={<CareResourcesPage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/admin" element={<AdminPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </RouteErrorBoundary>
  );
};

const AppRoutes: React.FC = () => {
  const { prefs, setLanguage } = usePreferences();

  return (
    <I18nProvider language={prefs.language} setLanguage={setLanguage}>
      <BrowserRouter>
        <AppShell>
          <RoutedContent />
        </AppShell>
      </BrowserRouter>
    </I18nProvider>
  );
};

export default function App() {
  return (
    <PreferencesProvider>
      <AcademyProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </AcademyProvider>
    </PreferencesProvider>
  );
}
