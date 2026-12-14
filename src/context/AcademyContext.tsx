import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { usePreferences } from './PreferencesContext';
import {
  createCustomFlashcard,
  scheduleSpacedRepetitionCard,
  type AcademyFlashcard,
  type AcademyProgressSnapshot,
  type BookmarkItem,
  type LearnerTrackId,
  type QuizAttemptRecord,
  type RevisionPlanSlot,
  type SrsRating,
  type StudyNote,
} from '../utils/academyLogic';
import {
  clearAcademyProgress,
  loadAcademyProgress,
  saveAcademyProgress,
} from '../utils/academyStorage';

interface AcademyContextValue {
  academy: AcademyProgressSnapshot;
  replaceAcademyProgress: (snapshot: AcademyProgressSnapshot) => void;
  setSelectedTrack: (trackId: LearnerTrackId) => void;
  toggleModuleCompleted: (moduleId: string, relatedBiologySlug?: string) => void;
  recordAttempt: (attempt: QuizAttemptRecord) => void;
  rateSrsCard: (cardId: string, rating: SrsRating) => void;
  addCustomFlashcard: (input: {
    front: string;
    back: string;
    subject: string;
    hint?: string;
  }) => { ok: true; card: AcademyFlashcard } | { ok: false; error: string };
  removeCustomFlashcard: (cardId: string) => void;
  saveNote: (note: { id?: string; title: string; subject: string; content: string }) => void;
  deleteNote: (noteId: string) => void;
  toggleBookmark: (item: Omit<BookmarkItem, 'id' | 'createdAt'>) => void;
  isBookmarked: (kind: BookmarkItem['kind'], targetId: string) => boolean;
  toggleScheduleSlotCompleted: (slotId: string) => void;
  addCustomScheduleSlot: (slot: Omit<RevisionPlanSlot, 'id' | 'completed'>) => void;
  removeCustomScheduleSlot: (slotId: string) => void;
  resetAcademyProgress: () => void;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export const AcademyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { markTopicCompleted, recordQuizScore, rateFlashcard } = usePreferences();
  const [academy, setAcademy] = useState<AcademyProgressSnapshot>(() => loadAcademyProgress());

  useEffect(() => {
    saveAcademyProgress(academy);
  }, [academy]);

  const replaceAcademyProgress = useCallback((snapshot: AcademyProgressSnapshot) => {
    setAcademy(snapshot);
  }, []);

  const setSelectedTrack = useCallback((selectedTrack: LearnerTrackId) => {
    setAcademy((prev) => ({ ...prev, selectedTrack }));
  }, []);

  const toggleModuleCompleted = useCallback(
    (moduleId: string, relatedBiologySlug?: string) => {
      setAcademy((prev) => {
        const exists = prev.completedModuleIds.includes(moduleId);
        const completedModuleIds = exists
          ? prev.completedModuleIds.filter((id) => id !== moduleId)
          : [...prev.completedModuleIds, moduleId];
        return { ...prev, completedModuleIds };
      });
      if (relatedBiologySlug) {
        markTopicCompleted(relatedBiologySlug);
      }
    },
    [markTopicCompleted]
  );

  const recordAttempt = useCallback(
    (attempt: QuizAttemptRecord) => {
      setAcademy((prev) => ({
        ...prev,
        attempts: [attempt, ...prev.attempts].slice(0, 50),
      }));
      recordQuizScore(`academy-${attempt.mode}-${attempt.subject}`, attempt.percentage);
    },
    [recordQuizScore]
  );

  const rateSrsCard = useCallback(
    (cardId: string, rating: SrsRating) => {
      setAcademy((prev) => {
        const nextCard = scheduleSpacedRepetitionCard(prev.srsMap[cardId], cardId, rating);
        return {
          ...prev,
          srsMap: {
            ...prev.srsMap,
            [cardId]: nextCard,
          },
        };
      });
      const legacyRating = rating === 'again' ? 'again' : rating === 'easy' ? 'mastered' : 'good';
      rateFlashcard(cardId, legacyRating);
    },
    [rateFlashcard]
  );

  const saveNote = useCallback(
    (input: { id?: string; title: string; subject: string; content: string }) => {
      const cleanTitle = input.title.trim();
      const cleanContent = input.content.trim();
      if (!cleanTitle || !cleanContent) return;
      const now = new Date().toISOString();
      setAcademy((prev) => {
        if (input.id) {
          return {
            ...prev,
            notes: prev.notes.map((n) =>
              n.id === input.id
                ? { ...n, title: cleanTitle, subject: input.subject, content: cleanContent, updatedAt: now }
                : n
            ),
          };
        }
        const created: StudyNote = {
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: cleanTitle,
          subject: input.subject,
          content: cleanContent,
          updatedAt: now,
        };
        return {
          ...prev,
          notes: [created, ...prev.notes],
        };
      });
    },
    []
  );

  const deleteNote = useCallback((noteId: string) => {
    setAcademy((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  }, []);

  const toggleBookmark = useCallback((item: Omit<BookmarkItem, 'id' | 'createdAt'>) => {
    setAcademy((prev) => {
      const existing = prev.bookmarks.find(
        (b) => b.kind === item.kind && b.targetId === item.targetId
      );
      if (existing) {
        return {
          ...prev,
          bookmarks: prev.bookmarks.filter((b) => b.id !== existing.id),
        };
      }
      const created: BookmarkItem = {
        ...item,
        id: `bm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        bookmarks: [created, ...prev.bookmarks],
      };
    });
  }, []);

  const isBookmarked = useCallback(
    (kind: BookmarkItem['kind'], targetId: string) =>
      academy.bookmarks.some((b) => b.kind === kind && b.targetId === targetId),
    [academy.bookmarks]
  );

  const toggleScheduleSlotCompleted = useCallback((slotId: string) => {
    setAcademy((prev) => {
      const exists = prev.completedScheduleIds.includes(slotId);
      const completedScheduleIds = exists
        ? prev.completedScheduleIds.filter((id) => id !== slotId)
        : [...prev.completedScheduleIds, slotId];
      const customScheduleSlots = prev.customScheduleSlots.map((slot) =>
        slot.id === slotId ? { ...slot, completed: !exists } : slot
      );
      return {
        ...prev,
        completedScheduleIds,
        customScheduleSlots,
      };
    });
  }, []);

  const addCustomScheduleSlot = useCallback(
    (slot: Omit<RevisionPlanSlot, 'id' | 'completed'>) => {
      const created: RevisionPlanSlot = {
        ...slot,
        id: `custom-slot-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        completed: false,
      };
      setAcademy((prev) => ({
        ...prev,
        customScheduleSlots: [...prev.customScheduleSlots, created],
      }));
    },
    []
  );

  const removeCustomScheduleSlot = useCallback((slotId: string) => {
    setAcademy((prev) => ({
      ...prev,
      customScheduleSlots: prev.customScheduleSlots.filter((s) => s.id !== slotId),
      completedScheduleIds: prev.completedScheduleIds.filter((id) => id !== slotId),
    }));
  }, []);

  const addCustomFlashcard = useCallback(
    (input: { front: string; back: string; subject: string; hint?: string }) => {
      const res = createCustomFlashcard({
        ...input,
        tracks: [academy.selectedTrack],
      });
      if (!res.ok) return res;
      setAcademy((prev) => ({
        ...prev,
        customFlashcards: [res.card, ...(prev.customFlashcards ?? [])],
      }));
      return res;
    },
    [academy.selectedTrack]
  );

  const removeCustomFlashcard = useCallback((cardId: string) => {
    setAcademy((prev) => {
      const nextSrs = { ...prev.srsMap };
      delete nextSrs[cardId];
      return {
        ...prev,
        customFlashcards: (prev.customFlashcards ?? []).filter((c) => c.id !== cardId),
        srsMap: nextSrs,
      };
    });
  }, []);

  const resetAcademyProgress = useCallback(() => {
    const fresh = clearAcademyProgress();
    setAcademy(fresh);
  }, []);

  return (
    <AcademyContext.Provider
      value={{
        academy,
        replaceAcademyProgress,
        setSelectedTrack,
        toggleModuleCompleted,
        recordAttempt,
        rateSrsCard,
        addCustomFlashcard,
        removeCustomFlashcard,
        saveNote,
        deleteNote,
        toggleBookmark,
        isBookmarked,
        toggleScheduleSlotCompleted,
        addCustomScheduleSlot,
        removeCustomScheduleSlot,
        resetAcademyProgress,
      }}
    >
      {children}
    </AcademyContext.Provider>
  );
};

export function useAcademy(): AcademyContextValue {
  const ctx = useContext(AcademyContext);
  if (!ctx) {
    throw new Error('useAcademy must be used within AcademyProvider');
  }
  return ctx;
}
