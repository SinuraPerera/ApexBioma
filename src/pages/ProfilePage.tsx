import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, Trash2, User } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';
import { useAcademy } from '../context/AcademyContext';
import { clearStudyNotes, loadStudyNotes } from '../utils/knowledgeRetrieval';
import { Button, InfoPanel, MetadataRow, SurfaceCard } from '../components/ui/Primitives';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { prefs, removeCustomAacTile, resetAllPreferences } = usePreferences();
  const { academy, resetAcademyProgress } = useAcademy();
  const { account, openAuthModal, signOut } = useAuth();
  const [studyNoteCount, setStudyNoteCount] = useState<number>(() => loadStudyNotes().length);
  const [resetConfirmed, setResetConfirmed] = useState(false);

  const handleResetAllLocalData = () => {
    resetAllPreferences();
    resetAcademyProgress();
    clearStudyNotes();
    setStudyNoteCount(0);
    setResetConfirmed(true);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <header className="space-y-2">
        <MetadataRow
          items={[
            account ? 'Local Learner Account' : 'Privacy-First Guest Session',
            'Local Browser Storage',
          ]}
        />
        <h1 className="text-3xl font-bold text-[#003049ff] dark:text-white">
          Learner &amp; Accessibility Profile
        </h1>
      </header>

      {account ? (
        <SurfaceCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Signed in as {account.name}
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              {account.email} · Progress and preferences are saved to this browser account.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={signOut}>
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </Button>
        </SurfaceCard>
      ) : (
        <SurfaceCard className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              Keep your progress across visits
            </h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Create a local account or sign in to restore your saved learning and accessibility profile.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => openAuthModal('signin')}>
              Sign in
            </Button>
            <Button variant="primary" size="sm" onClick={() => openAuthModal('signup')}>
              Create account
            </Button>
          </div>
        </SurfaceCard>
      )}

      <InfoPanel title="No Personal Medical History Stored" tone="info">
        Account access is local-first. Custom communication phrases, accessibility preferences, and study progress remain on this browser and are not uploaded to a server.
      </InfoPanel>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SurfaceCard className="space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-[#003049ff] dark:text-white">
            <User className="w-5 h-5 text-[#d62828ff]" aria-hidden="true" />
            <span>Active Session Summary</span>
          </div>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#64748B] dark:text-[#9FB1C5]">Interface Language</dt>
              <dd className="font-mono uppercase">{prefs.language}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#64748B] dark:text-[#9FB1C5]">Color Theme</dt>
              <dd className="capitalize">{prefs.theme}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#64748B] dark:text-[#9FB1C5]">Completed Lessons &amp; Modules</dt>
              <dd className="font-mono tabular-nums">
                {prefs.completedTopicSlugs.length} · {academy.completedModuleIds.length} Academy
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#64748B] dark:text-[#9FB1C5]">Academy Attempts &amp; Notes</dt>
              <dd className="font-mono tabular-nums">
                {academy.attempts.length} quizzes · {academy.notes.length + studyNoteCount} notes
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#64748B] dark:text-[#9FB1C5]">Personal AAC Tiles</dt>
              <dd className="font-mono tabular-nums">{prefs.customAacTiles.length}</dd>
            </div>
          </dl>
          <div className="pt-2">
            <Link to="/settings">
              <Button variant="secondary" size="sm">Adjust Preferences</Button>
            </Link>
          </div>
        </SurfaceCard>

        <SurfaceCard className="space-y-3">
          <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
            Personal AAC Vocabulary ({prefs.customAacTiles.length})
          </h2>
          {prefs.customAacTiles.length === 0 ? (
            <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
              No personal tiles saved yet. Add custom phrases directly inside the JeevaVoice Communication Board.
            </p>
          ) : (
            <ul className="space-y-2">
              {prefs.customAacTiles.map((tile) => (
                <li
                  key={tile.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#eae2b7ff] dark:bg-[#162B43] border border-[#E3EAF0] dark:border-[#1F354D] text-sm"
                >
                  <span>{tile.labels.en}</span>
                  <button
                    type="button"
                    onClick={() => removeCustomAacTile(tile.id)}
                    aria-label={`Delete ${tile.labels.en}`}
                    className="p-1 text-rose-700 dark:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      </div>

      <SurfaceCard className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-[#003049ff] dark:text-white">
              Clear Local Device Data
            </h2>
            <p className="text-sm text-[#64748B] dark:text-[#9FB1C5]">
              Reset all locally stored study progress, Academy notes, JeevaMind notes, custom AAC tiles, and display preferences.
            </p>
          </div>
          <Button variant="danger" size="sm" onClick={handleResetAllLocalData}>
            Reset Local Data
          </Button>
        </div>
        {resetConfirmed && (
          <InfoPanel title="Local Device Data Cleared" tone="info">
            All browser-stored preferences, custom AAC boards, JeevaAcademy progress, and saved study notes have been reset to defaults.
          </InfoPanel>
        )}
      </SurfaceCard>
    </div>
  );
};
