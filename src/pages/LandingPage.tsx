import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  Github,
  GraduationCap,
  Linkedin,
  Mail,
  MessageSquare,
  PhoneCall,
  Search,
  ShieldCheck,
  Stethoscope,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import { usePreferences } from '../context/PreferencesContext';
import { useAcademy } from '../context/AcademyContext';
import { ACADEMY_MODULES, ACADEMY_SRS_CARDS } from '../data/academyData';
import { BIOLOGY_TOPICS } from '../data/biologyData';
import { ANATOMICAL_STRUCTURES } from '../data/anatomyStructures';
import { getDueFlashcards } from '../utils/academyLogic';

const ParticleNetwork: React.FC<{ reducedMotion: boolean }> = ({ reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d');
    if (!context) return;

    const prefersReducedMotion =
      reducedMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let particles: Array<{ x: number; y: number; vx: number; vy: number; radius: number }> = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * ratio);
      canvas.height = Math.floor(rect.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.max(24, Math.min(72, Math.floor((rect.width * rect.height) / 21000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        radius: Math.random() * 1.25 + 0.55,
      }));
    };

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      context.clearRect(0, 0, rect.width, rect.height);

      for (let index = 0; index < particles.length; index += 1) {
        const particle = particles[index];

        if (!prefersReducedMotion) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -10) particle.x = rect.width + 10;
          if (particle.x > rect.width + 10) particle.x = -10;
          if (particle.y < -10) particle.y = rect.height + 10;
          if (particle.y > rect.height + 10) particle.y = -10;
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = 'rgba(234, 226, 183, 0.62)';
        context.fill();

        for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
          const next = particles[nextIndex];
          const dx = particle.x - next.x;
          const dy = particle.y - next.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 112) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(next.x, next.y);
            context.strokeStyle = `rgba(247, 127, 0, ${0.12 * (1 - distance / 112)})`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }
      }

      if (!prefersReducedMotion) frame = window.requestAnimationFrame(draw);
    };

    const handleResize = () => {
      resize();
      if (prefersReducedMotion) draw();
    };

    resize();
    draw();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
};

export const LandingPage: React.FC = () => {
  const { t } = useI18n();
  const { prefs } = usePreferences();
  const { academy } = useAcademy();
  const [searchQuery, setSearchQuery] = useState('');
  const [taglineIndex, setTaglineIndex] = useState(0);
  const [taglinePaused, setTaglinePaused] = useState(false);
  const taglines = t.landing.heroTaglines;

  useEffect(() => {
    setTaglineIndex(0);
  }, [taglines]);

  useEffect(() => {
    if (prefs.reducedMotion || taglinePaused) return;

    const timer = window.setInterval(() => {
      setTaglineIndex((current) => (current + 1) % taglines.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [prefs.reducedMotion, taglinePaused, taglines.length]);

  const dueCardsCount = useMemo(
    () => getDueFlashcards(ACADEMY_SRS_CARDS, academy.srsMap).length,
    [academy.srsMap]
  );

  const completedBio = prefs.completedTopicSlugs.length;
  const totalBio = BIOLOGY_TOPICS.length;
  const completedAcademy = academy.completedModuleIds.length;
  const totalAcademy = ACADEMY_MODULES.length;
  const completedTotal = completedBio + completedAcademy;
  const totalUnits = totalBio + totalAcademy;
  const masteryPct = totalUnits > 0 ? Math.round((completedTotal / totalUnits) * 100) : 0;

  const scrollToEcosystem = () => {
    document.getElementById('ecosystem')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: Array<{ id: string; title: string; subtitle: string; to: string }> = [];

    for (const s of ANATOMICAL_STRUCTURES) {
      if (
        s.commonName.toLowerCase().includes(q) ||
        s.latinName.toLowerCase().includes(q) ||
        s.sinhalaName.includes(q) ||
        s.tamilName.includes(q)
      ) {
        results.push({
          id: `anat-${s.id}`,
          title: s.commonName,
          subtitle: `3D Anatomy · ${s.latinName}`,
          to: `/anatomy/explorer?structure=${encodeURIComponent(s.id)}`,
        });
      }
    }

    for (const topic of BIOLOGY_TOPICS) {
      if (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q)
      ) {
        results.push({
          id: `bio-${topic.slug}`,
          title: topic.title,
          subtitle: `JeevaBio · ${topic.categoryGroup}`,
          to: `/biology/${topic.slug}`,
        });
      }
    }

    return results.slice(0, 6);
  }, [searchQuery]);

  return (
    <div style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}>
      {/* Hero Section: Calm Editorial Split with a restrained moving galaxy */}
      <section className="landing-galaxy relative overflow-hidden border-b" style={{ borderColor: 'var(--border-subtle)' }}>
        <ParticleNetwork reducedMotion={prefs.reducedMotion} />
        <div className="landing-galaxy-content relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Value Proposition & Quick Entry */}
            <div className="landing-hero-left lg:col-span-7 space-y-6">
              <div className="space-y-3">
                <p className="landing-galaxy-eyebrow text-xs sm:text-sm font-semibold">
                  {t.landing.heroEyebrow}
                </p>
                <div
                  className="space-y-3"
                  onMouseEnter={() => setTaglinePaused(true)}
                  onMouseLeave={() => setTaglinePaused(false)}
                  onFocusCapture={() => setTaglinePaused(true)}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                      setTaglinePaused(false);
                    }
                  }}
                >
                  <h1
                    key={taglines[taglineIndex]}
                    className="landing-tagline-slide landing-galaxy-heading text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.14] text-balance"
                  >
                    {taglines[taglineIndex]}
                  </h1>
                  <div className="flex items-center gap-2" aria-label="Choose hero tagline">
                    {taglines.map((tagline, index) => (
                      <button
                        key={tagline}
                        type="button"
                        onClick={() => setTaglineIndex(index)}
                        aria-label={`Show tagline ${index + 1} of ${taglines.length}`}
                        aria-pressed={taglineIndex === index}
                        className={`landing-tagline-dot h-2 rounded-full cursor-pointer transition-all duration-300 ${
                          taglineIndex === index ? 'w-6' : 'w-2'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="landing-galaxy-copy text-base sm:text-[17px] leading-relaxed max-w-2xl">
                  {t.landing.heroSubtitle}
                </p>
              </div>

              {/* Quick Search Bar */}
              <div className="relative max-w-lg">
                <Search
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-muted)' }}
                  aria-hidden="true"
                />
                <input
                  type="text"
                  role="searchbox"
                  id="home-clinical-search"
                  aria-label="Search anatomy structures or biology modules"
                  placeholder="Search heart, lungs, cell biology, genetics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-lg pl-10 pr-9 py-2.5 text-sm transition-all duration-200 focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    borderColor: 'var(--border-default)',
                    color: 'var(--text-primary)'
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer transition-colors hover:text-[var(--text-primary)]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}

                {searchResults.length > 0 && (
                  <div
                    role="region"
                    aria-label="Quick search matches"
                    className="absolute left-0 right-0 top-full mt-2 z-30 rounded-xl shadow-lg p-1.5 space-y-1 backdrop-blur-md"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-default)' }}
                  >
                    {searchResults.map((res) => (
                      <Link
                        key={res.id}
                        to={res.to}
                        className="block px-3 py-2 rounded-lg transition-all duration-200 hover:shadow-sm"
                        style={{ color: 'var(--text-primary)' }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-subtle)'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {res.title}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {res.subtitle}
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Clear Primary + Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/communication/board"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-white text-sm font-semibold transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 whitespace-nowrap btn-primary"
                >
                  <span>{t.landing.ctaCommunicate}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>

                <Link
                  to="/anatomy/explorer"
                  className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 whitespace-nowrap btn-secondary"
                >
                  <span>{t.landing.ctaAnatomy}</span>
                </Link>

                <Link
                  to="/care"
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-3 py-2 text-sm font-semibold hover:underline whitespace-nowrap transition-colors"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                  <span>Emergency 1990</span>
                </Link>
              </div>

              {/* Unboxed Fact Summary Strip */}
              <div className="pt-4 border-t flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}>
                <span>19 Anatomical Records</span>
                <span aria-hidden="true">·</span>
                <span>{totalBio} Biology Disciplines</span>
                <span aria-hidden="true">·</span>
                <span>Offline AAC</span>
                <span aria-hidden="true">·</span>
                <span>EN / සිං / தமி</span>
              </div>

              <button
                type="button"
                onClick={scrollToEcosystem}
                className="landing-scroll-button inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold cursor-pointer"
                aria-label="Scroll to the ApexBioma ecosystem"
              >
                <span>Explore the ecosystem</span>
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Right Lovely Heart Visual (Clean, Serene, Without Bio) */}
            <div className="landing-hero-right lg:col-span-5 flex justify-center">
              <Link
                to="/anatomy/explorer?structure=heart"
                aria-label="Explore the human heart in 3D Anatomy Explorer"
                className="group block w-full max-w-[420px] aspect-square rounded-2xl overflow-hidden border shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
                style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-subtle)' }}
              >
                <video
                  src="/video.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="ApexBioma animated visual"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* Core Workspaces Section */}
      <section id="ecosystem" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 scroll-mt-20">
        <div className="max-w-2xl space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance" style={{ color: 'var(--text-primary)' }}>
            {t.landing.ecosystemTitle}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {t.landing.ecosystemSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* 01. JeevaVoice AAC */}
          <div className="rounded-xl border p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                <span>01. Communication</span>
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.landing.pillarVoiceTitle}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t.landing.pillarVoiceDesc}
              </p>
            </div>
            <div className="pt-4 border-t flex items-center justify-between gap-2 text-xs font-semibold" style={{ borderColor: 'var(--border-subtle)' }}>
              <Link
                to="/communication/board"
                className="hover:underline transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                Symbol Board →
              </Link>
              <Link
                to="/communication/body-map"
                className="hover:text-[var(--text-primary)] transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                Body Map
              </Link>
            </div>
          </div>

          {/* 02. JeevaAtlas 3D */}
          <div className="rounded-xl border p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                <span>02. 3D Anatomy</span>
                <Compass className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.landing.pillarAtlasTitle}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t.landing.pillarAtlasDesc}
              </p>
            </div>
            <div className="pt-4 border-t flex items-center justify-between gap-2 text-xs font-semibold" style={{ borderColor: 'var(--border-subtle)' }}>
              <Link
                to="/anatomy/explorer"
                className="hover:underline transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                Open 3D Explorer →
              </Link>
              <Link
                to="/anatomy/systems"
                className="hover:text-[var(--text-primary)] transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                12 Systems
              </Link>
            </div>
          </div>

          {/* 03. JeevaBio */}
          <div className="rounded-xl border p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                <span>03. Biology</span>
                <BookOpen className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                {t.landing.pillarBioTitle}
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {t.landing.pillarBioDesc}
              </p>
            </div>
            <div className="pt-4 border-t flex items-center justify-between gap-2 text-xs font-semibold tabular-nums" style={{ borderColor: 'var(--border-subtle)' }}>
              <Link
                to="/biology"
                className="hover:underline transition-colors whitespace-nowrap"
                style={{ color: 'var(--accent-primary)' }}
              >
                Explore Biology →
              </Link>
              <Link
                to="/science-care"
                className="hover:underline transition-colors whitespace-nowrap"
                style={{ color: 'var(--text-secondary)' }}
              >
                Science &amp; Care →
              </Link>
              <span style={{ color: 'var(--text-secondary)' }}>
                {completedBio}/{totalBio}
              </span>
            </div>
          </div>

          {/* 04. JeevaAcademy & Tutor */}
          <div className="rounded-xl border p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-medium" style={{ color: 'var(--accent-primary)' }}>
                <span>04. Study &amp; Recall</span>
                <GraduationCap className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>
                JeevaAcademy
              </h3>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Five structured learner tracks, SM-2 spaced repetition flashcards, and curriculum quizzes stored privately on your device.
              </p>
            </div>
            <div className="pt-4 border-t flex items-center justify-between gap-2 text-xs font-semibold tabular-nums" style={{ borderColor: 'var(--border-subtle)' }}>
              <Link
                to="/academy"
                className="hover:underline transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                Open Academy →
              </Link>
              <span style={{ color: 'var(--text-secondary)' }}>
                <span data-testid="home-mastery-percent">{masteryPct}%</span> · {dueCardsCount} due
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Healthcare Challenges & Solutions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>36 Healthcare Challenges · 36 Connected Systems</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Practical Healthcare Solutions for Real Barriers
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore practical ApexBioma workflows for consultation preparation, specialist
                navigation, medical-record organization, medication support, test-result
                understanding, appointment follow-up, and discharge communication.
              </p>
              <Link
                to="/health-solutions"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore All 36 Solution Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['01', 'Prepare for consultations'],
                ['02', 'Navigate specialist care'],
                ['03', 'Coordinate care continuity'],
                ['04', 'Organize medical records'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* One Health & Wildlife Care */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>One Health · Wildlife Disease Coordination</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Protect Human, Animal, Plant &amp; Environmental Health
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore eight digital coordination systems for wildlife incident reporting,
                rescue histories, population surveillance, endangered-species monitoring,
                human–wildlife conflict, zoonotic risk, cross-sector hand-offs, and
                rescue-to-release tracking.
              </p>
              <Link
                to="/one-health"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore One Health Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['61', 'Rapid wildlife reporting'],
                ['62', 'Rescue medical histories'],
                ['63', 'Disease surveillance'],
                ['68', 'Rescue-to-release tracking'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Genetics, Genomics & Gene Technology */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Genetics · Genomics · Gene Technology</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Genetic Evidence, Equity &amp; Safe Technology
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore twelve systems for understanding genetic results, rare phenotypes,
                variant evidence, counselling, population representation, inherited risk,
                privacy, affordable testing, therapy matching, delivery, and long-term safety.
              </p>
              <Link
                to="/genetics"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Genetics &amp; Gene Technology</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['69', 'Understand genetic results'],
                ['74', 'Audit population representation'],
                ['76', 'Protect genetic privacy'],
                ['80', 'Monitor long-term therapy safety'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Molecular Biology, Biotechnology & Laboratory Research */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Molecular Biology · Biotechnology · Laboratory Research</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Reliable Science Through Better Laboratory Systems
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore ten systems for sample identity, lifecycle tracking, unified results,
                equipment maintenance, contamination prevention, reproducible protocols,
                reagent readiness, inventory control, experimental design, and secure data.
              </p>
              <Link
                to="/laboratory-research"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Laboratory Research Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['81', 'Sample identity & custody'],
                ['84', 'Equipment maintenance'],
                ['86', 'Reproducible protocols'],
                ['90', 'Secure biological data'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Plant Biology, Agricultural Biotechnology & Crop Healthcare */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Plant Biology · Agricultural Biotechnology · Crop Healthcare</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Stronger Crops Through Better Field &amp; Lab Systems
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore ten systems for crop-sample identity, field-to-lab tracking, diagnostic
                records, equipment readiness, contamination control, reproducible trials, input
                availability, inventory, experimental design, and secure agricultural data.
              </p>
              <Link
                to="/plant-agriculture"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Plant &amp; Crop Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['91', 'Crop sample identity'],
                ['94', 'Equipment readiness'],
                ['96', 'Reproducible crop trials'],
                ['100', 'Secure agricultural data'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Infectious Diseases, Epidemiology & Public Health */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Infectious Diseases · Epidemiology · Public Health</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                AMR, STD &amp; Outbreak-Ready Public Health
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore ten systems for early outbreak signals, transmission scenarios,
                antimicrobial resistance, antibiotic stewardship, source tracing, human–animal
                surveillance, dengue risk, hospital reporting, foodborne traceability, and
                accessible community alerts.
              </p>
              <Link
                to="/infectious-diseases"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Infectious Disease Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['101', 'Early outbreak signals'],
                ['103', 'Local AMR patterns'],
                ['104', 'Antibiotic stewardship'],
                ['110', 'Community alerts'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pharmaceutical Research, Drug Discovery & Clinical Trials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Pharmaceutical Research · Drug Discovery · Clinical Trials</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Better Evidence for Safer Drug Development
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore ten systems for candidate evidence, toxicity planning, medicine interactions,
                adverse-event monitoring, supply traceability, trial eligibility, representative
                recruitment, data quality, outcome comparison, and advanced-treatment access.
              </p>
              <Link
                to="/pharmaceutical-research"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Pharmaceutical Research Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['111', 'Candidate evidence'],
                ['117', 'Representative recruitment'],
                ['118', 'Trial data quality'],
                ['120', 'Manufacturing & access'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bioinformatics, Computational Biology & Biological Data */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Bioinformatics · Computational Biology · Biological Data</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Reliable Biology Through Secure Data &amp; Reproducible Workflows
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore ten systems for sequencing, genomic patterns, protein analysis,
                multi-omics integration, microscopy automation, gene expression, annotated
                datasets, species identification, research navigation, and reproducible
                computational environments.
              </p>
              <Link
                to="/bioinformatics"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Bioinformatics Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['121', 'Sequencing pipelines'],
                ['124', 'Multi-omics integration'],
                ['129', 'Research navigation'],
                ['130', 'Reproducible workflows'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    SYSTEM {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Sri Lanka Health, Biology & Technology Opportunities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Sri Lanka · 2026 Health Policy · One Health Preparedness</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                Ten Priority Opportunities for Sri Lanka
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Explore practical platforms for unified animal records, crop-health evidence,
                wildlife surveillance, smart laboratories, genetic understanding, rural care,
                One Health coordination, chronic-care management, biomedical research, and
                emergency veterinary support.
              </p>
              <Link
                to="/sri-lanka-opportunities"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore Sri Lanka Opportunity Systems</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['01', 'Digital animal health passport'],
                ['03', 'Wildlife health network'],
                ['07', 'One Health surveillance'],
                ['10', 'Veterinary emergency network'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    OPPORTUNITY {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* People-Centered Priority Hub */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>People-Centered Priorities · 8 High-Impact Problems</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                The Healthcare Problems That Matter Most in Daily Life
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                A focused set of practical priorities for emergencies, medicines, discharge,
                report literacy, chronic care, caregiver coordination, rural access, and
                language or accessibility barriers.
              </p>
              <Link
                to="/people-priorities"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Explore People-Centered Priorities</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-3">
              {[
                ['01', 'Emergency communication'],
                ['02', 'Medication safety'],
                ['03', 'Discharge handover'],
                ['08', 'Language & accessibility'],
              ].map(([number, label]) => (
                <div
                  key={number}
                  className="rounded-xl border p-4"
                  style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
                >
                  <div className="font-mono text-xs font-bold" style={{ color: 'var(--accent-primary)' }}>
                    PRIORITY {number}
                  </div>
                  <div className="mt-2 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Scientific Reference Library & Asset Registry */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="max-w-3xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Provenance &amp; Open-Asset Transparency</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Scientific Reference Library &amp; Asset Registry
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Review the scientific sources behind ApexBioma and inspect the attribution,
              status, and license information for its anatomical assets.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-6">
            <div className="rounded-xl border p-5 flex flex-col justify-between gap-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <div className="space-y-2">
                <BookOpen className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Scientific Reference Library
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Search source-cited biology, anatomy, genetics, and medical education entries
                  with editorial review and provenance details.
                </p>
              </div>
              <Link
                to="/library"
                className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Browse Scientific References</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-xl border p-5 flex flex-col justify-between gap-4" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <div className="space-y-2">
                <Compass className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Anatomical Asset Registry
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Inspect 3D anatomy asset status, source attribution, licensing, and
                  demonstration-versus-external-package boundaries.
                </p>
              </div>
              <Link
                to="/anatomy"
                className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                <span>Open Asset Registry</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Standards, Provenance & Emergency Guidance Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border p-6 sm:p-7 space-y-4 transition-all duration-300 hover:shadow-lg card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Academic Provenance &amp; Responsible AI</span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.landing.transparencyTitle}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t.landing.transparencyDesc}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm font-semibold">
              <Link
                to="/library"
                className="hover:underline transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                Browse Source Library →
              </Link>
              <Link
                to="/ai-assistant"
                className="inline-flex items-center gap-1.5 hover:underline transition-colors"
                style={{ color: 'var(--text-primary)' }}
              >
                <Stethoscope className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <span>{t.landing.pillarMindTitle}</span>
              </Link>
            </div>
          </div>

          <div className="rounded-xl border p-6 sm:p-7 space-y-4 transition-all duration-300 hover:shadow-lg card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              <PhoneCall className="w-4 h-4" aria-hidden="true" />
              <span>WCAG 2.2 AA &amp; Verified Sri Lankan Support</span>
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text-primary)' }}>
              {t.landing.sriLankaTitle}
            </h2>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {t.landing.sriLankaDesc}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4 text-sm font-semibold">
              <Link
                to="/care"
                className="hover:underline transition-colors"
                style={{ color: 'var(--accent-primary)' }}
              >
                1990 Suwa Seriya &amp; Care Directory →
              </Link>
              <Link
                to="/settings"
                className="hover:text-[var(--text-primary)] transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                Accessibility Preferences
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="rounded-xl border p-6 sm:p-8 card-gradient" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-card)' }}>
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold" style={{ color: 'var(--accent-primary)' }}>
              CONTACT
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Get in Touch
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Reach the ApexBioma team by email, phone, or professional social profiles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
            <div className="rounded-xl border p-5 space-y-3" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <Mail className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Email</h3>
              <div className="flex flex-col gap-2 text-sm">
                {[
                  'sinuradperera@gmail.com',
                  'iakodithuwakku@gmail.com',
                ].map((email) => (
                  <a
                    key={email}
                    href={`mailto:${email}`}
                    className="hover:underline break-all"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    {email}
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-xl border p-5 space-y-3" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <PhoneCall className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Phone</h3>
              <div className="flex flex-col gap-2 text-sm">
                {['0774470098', '0773549707'].map((phone) => (
                  <a
                    key={phone}
                    href={`tel:+94${phone.slice(1)}`}
                    className="hover:underline"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    +94 {phone}
                  </a>
                ))}
              </div>
            </div>

            <div className="rounded-xl border p-5 space-y-3" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}>
              <div className="flex gap-3">
                <Github className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
                <Linkedin className="w-6 h-6" style={{ color: 'var(--accent-primary)' }} aria-hidden="true" />
              </div>
              <h3 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>Social Profiles</h3>
              <div className="flex flex-col gap-2 text-sm">
                <a
                  href="https://sinuradperera.vercel.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  sinuradperera.vercel.app
                </a>
                <a
                  href="https://github.com/SinuraPerera"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  github.com/SinuraPerera
                </a>
                <a
                  href="https://www.linkedin.com/in/sinuradperera"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  linkedin.com/in/sinuradperera
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
