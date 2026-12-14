import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpenCheck,
  CalendarClock,
  ClipboardCheck,
  LayoutDashboard,
  Layers,
} from 'lucide-react';

const ACADEMY_TABS = [
  { to: '/academy', label: 'Dashboard & Analytics', icon: LayoutDashboard },
  { to: '/academy/paths', label: 'Learning Paths', icon: BookOpenCheck },
  { to: '/academy/quizzes', label: 'Quizzes, Lab & Exam', icon: ClipboardCheck },
  { to: '/academy/flashcards', label: 'Spaced Flashcards', icon: Layers },
  { to: '/academy/workspace', label: 'Notes & Schedule', icon: CalendarClock },
];

export const AcademySubNav: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="JeevaAcademy workspace sections"
      className="flex sm:inline-flex items-center gap-1 p-1.5 rounded-2xl bg-[#EFEFEA] dark:bg-[#162B43] border border-[#E5E5DF] dark:border-[#1F354D] overflow-x-auto max-w-full"
    >
      {ACADEMY_TABS.map(({ to, label, icon: Icon }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
              active
                ? 'bg-white dark:bg-[#102135] text-[#003049ff] dark:text-white shadow-xs'
                : 'text-[#64748B] dark:text-[#9FB1C5] hover:text-[#003049ff] dark:hover:text-white'
            }`}
          >
            <Icon className="w-4 h-4 text-[#d62828ff] dark:text-[#f77f00ff]" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
