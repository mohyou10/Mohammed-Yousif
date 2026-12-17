import React, { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Flame,
  Sun,
  Moon,
  Play,
  Menu,
  X,
  Palette,
  ChevronDown,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const TopNavigation: React.FC = () => {
  const {
    user,
    theme,
    palette,
    toggleTheme,
    currentStreak,
    dailyScore,
    activeWorkout,
    startWorkout,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const primaryNav = [
    { path: '/home', label: 'Home', ascii: '⌂' },
    { path: '/progress', label: 'Progress', ascii: '↗' },
    { path: '/trainings', label: 'Trainings', ascii: '⚡' },
    { path: '/categories', label: 'Categories', ascii: '▤' },
    { path: '/ai-coach', label: 'AI Coach', ascii: '◈' },
    { path: '/my-training', label: 'My Training', ascii: '⏱' },
    { path: '/settings', label: 'Settings', ascii: '⚙' },
  ];

  const secondaryNav = [
    { path: '/my-dream', label: 'My Dream', ascii: '⚐' },
    { path: '/mental-game', label: 'Mental Game', ascii: '◉' },
    { path: '/recovery', label: 'Recovery', ascii: '♥' },
    { path: '/knowledge', label: 'Knowledge', ascii: '▤' },
    { path: '/achievements', label: 'Achievements', ascii: '★' },
    { path: '/media-manager', label: 'Media Manager', ascii: '▶' },
  ];

  const allNav = [...primaryNav, ...secondaryNav];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (moreRef.current && !moreRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    setMoreOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const isSecondaryActive = secondaryNav.some((item) => location.pathname === item.path);

  const handleStartTodayTraining = () => {
    if (activeWorkout.isActive) {
      navigate('/my-training');
      return;
    }

    const defaultDrills = [
      {
        id: 'drill-warmup-1',
        name: 'Dynamic Football Activation & Hip Mobilization',
        category: 'Warmup' as const,
        durationMinutes: 10,
        reps: '10 reps each side',
        sets: 2,
        restSeconds: 30,
        difficulty: 'Intermediate' as const,
        objective: 'Prime hips, ankles, and adductors for high-speed cutting.',
        explanation: 'Open/close the gate, lunge with torso twist, walking heel-to-toe sweeps, short acceleration bursts.',
        coachTips: 'Keep chest upright. Never train cold.',
      },
      {
        id: 'drill-tech-1',
        name: 'Wall Rhythm 1-Touch & 2-Touch Mastery',
        category: 'Technical' as const,
        durationMinutes: 15,
        reps: '50 touches per foot',
        sets: 3,
        restSeconds: 45,
        difficulty: 'Intermediate' as const,
        objective: 'Develop automatic ankle lock and clean cushion control.',
        explanation: 'Firm passes into solid wall or rebounder from 4-5m. Alternate left and right foot inside strikes.',
        coachTips: 'Keep standing foot pointed directly at target. Cushion the return with relaxed ankle bone.',
      },
      {
        id: 'drill-finishing-1',
        name: '45-Degree Angle Cut & Side-Netting Strike',
        category: 'Finishing' as const,
        durationMinutes: 15,
        reps: '8 strikes per side',
        sets: 3,
        restSeconds: 60,
        difficulty: 'Advanced' as const,
        objective: 'Lethal precision shooting past oncoming defenders.',
        explanation: 'Touch ball out at 45 degrees, 2 setup steps, curl or drive into far side netting.',
        coachTips: 'Keep eyes on ball at strike. Pick your corner before your run-up.',
      },
      {
        id: 'drill-cooldown-1',
        name: 'Hamstring & Calf Decompression Stretch',
        category: 'Recovery' as const,
        durationMinutes: 10,
        reps: 'Hold 45 seconds each',
        sets: 2,
        restSeconds: 15,
        difficulty: 'Beginner' as const,
        objective: 'Clear metabolic waste and restore muscle resting length.',
        explanation: 'Seated hamstring stretch, standing wall calf stretch, deep nasal diaphragmatic breathing.',
        coachTips: 'Breathe into tight zones. Slow heart rate down below 100 BPM.',
      },
    ];

    startWorkout("Today's Tactical & Technical Session", 'Technical', defaultDrills);
    navigate('/my-training');
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-theme-main/95 backdrop-blur-md border-b border-theme shadow-sm">
      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* PROME Wordmark */}
        <Link to="/home" className="flex items-center gap-2.5 sm:gap-3 group shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xs bg-accent-solid font-black flex items-center justify-center font-display text-sm sm:text-base tracking-tighter shadow-xs group-hover:scale-105 transition-transform">
            PM
          </div>
          <div>
            <div className="text-theme-primary font-black tracking-wider text-base lg:text-lg font-display flex items-center">
              <span>
                PRO<span className="text-accent">ME</span>
              </span>
              <span className="text-[10px] uppercase font-mono-sport text-theme-muted tracking-widest hidden xl:inline-block ml-2.5 border-l border-theme pl-2.5">
                Football Intelligence
              </span>
            </div>
          </div>
        </Link>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Streak Counter */}
          <div className="flex items-center gap-1 px-2 py-1 sm:px-2.5 sm:py-1.5 rounded-xs bg-theme-card border border-theme text-xs font-mono-sport tabular-nums">
            <Flame className="w-3.5 h-3.5 text-accent fill-current" />
            <span className="text-accent font-bold">{currentStreak}D</span>
            <span className="text-theme-muted hidden md:inline uppercase text-[10px]">STREAK</span>
          </div>

          {/* Daily Score */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs bg-theme-card border border-theme text-xs font-mono-sport tabular-nums">
            <span className="text-theme-muted text-[10px] uppercase">SCORE</span>
            <span className="text-theme-primary font-bold">{dailyScore}</span>
            <span className="text-theme-muted text-[10px]">/100</span>
          </div>

          {/* Dark / Light Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            data-testid="theme-mode-toggle"
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xs bg-theme-card border border-theme hover:border-accent text-theme-primary text-[11px] font-mono-sport font-bold uppercase transition-colors cursor-pointer"
            title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {theme === 'dark' ? <Moon className="w-3.5 h-3.5 text-accent" /> : <Sun className="w-3.5 h-3.5 text-accent" />}
            <span className="hidden sm:inline">{theme}</span>
          </button>

          {/* Personal Color Theme Swatch */}
          <Link
            to="/settings#theme-creator"
            title="Customize your personal PROME color theme"
            data-testid="theme-color-link"
            className="flex items-center gap-1.5 px-2 py-1.5 rounded-xs bg-theme-card border border-theme hover:border-accent text-theme-secondary hover:text-theme-primary text-[11px] font-mono-sport transition-colors"
          >
            <span
              className="w-3.5 h-3.5 rounded-xs border border-theme shrink-0"
              style={{ backgroundColor: palette.accent }}
            />
            <Palette className="w-3.5 h-3.5 hidden sm:block" />
          </Link>

          {/* Start Training CTA */}
          <button
            type="button"
            onClick={handleStartTodayTraining}
            className="hidden md:flex items-center gap-1.5 px-3 py-1.5 btn-accent text-xs uppercase font-display rounded-xs shadow-xs cursor-pointer"
          >
            <Play className="w-3 h-3 fill-current" />
            <span>{activeWorkout.isActive ? 'RESUME SESSION' : 'START TRAINING'}</span>
          </button>

          {/* Athlete Badge */}
          <Link
            to="/settings"
            className="w-8 h-8 rounded-xs bg-theme-elevated border border-theme hover:border-accent flex items-center justify-center text-xs font-bold text-accent font-mono-sport transition-colors"
            title={`${user.name} · ${user.position}`}
          >
            {user.name.slice(0, 2).toUpperCase()}
          </Link>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1.5 rounded-xs bg-theme-card border border-theme text-theme-secondary hover:text-theme-primary lg:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5 text-accent" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Desktop Top Navigation Rail */}
      <nav className="hidden lg:block border-t border-theme-subtle bg-theme-card/70">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 flex items-center justify-between gap-2 py-1">
          <div className="flex items-center gap-1">
            {primaryNav.map((item) => {
              const isActive =
                location.pathname === item.path ||
                (item.path === '/trainings' && location.pathname.startsWith('/trainings/'));
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono-sport uppercase tracking-wider rounded-xs whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-accent-solid font-black shadow-xs'
                      : 'text-theme-secondary hover:text-theme-primary hover:bg-theme-elevated font-semibold'
                  }`}
                >
                  <span className="text-[11px] opacity-80">{item.ascii}</span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            {/* Secondary Academy Hubs Dropdown */}
            <div className="relative" ref={moreRef}>
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-mono-sport uppercase tracking-wider rounded-xs whitespace-nowrap transition-colors cursor-pointer ${
                  isSecondaryActive
                    ? 'bg-accent-solid font-black shadow-xs'
                    : 'text-theme-secondary hover:text-theme-primary hover:bg-theme-elevated font-semibold'
                }`}
              >
                <span>Academy Hubs</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              </button>

              {moreOpen && (
                <div className="absolute left-0 top-full mt-1 w-56 bg-theme-card border border-theme rounded-sm shadow-xl py-1.5 z-50">
                  {secondaryNav.map((item) => {
                    const active = location.pathname === item.path;
                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        className={`flex items-center gap-2.5 px-3.5 py-2 text-xs font-mono-sport uppercase tracking-wide transition-colors ${
                          active
                            ? 'bg-accent-solid font-black'
                            : 'text-theme-secondary hover:text-theme-primary hover:bg-theme-elevated'
                        }`}
                      >
                        <span className="w-4 text-center">{item.ascii}</span>
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="text-[11px] font-mono-sport text-theme-muted hidden xl:block truncate">
            {user.name} · {user.position}
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-theme bg-theme-main px-3 py-3 space-y-3 max-h-[calc(100vh-4rem)] overflow-y-auto">
          <div className="flex items-center justify-between text-[10px] uppercase font-mono-sport text-theme-muted px-1 pb-1.5 border-b border-theme-subtle">
            <span>PROME Navigation</span>
            <span className="text-accent font-bold">{user.position}</span>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {allNav.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 p-2.5 rounded-xs text-xs font-mono-sport uppercase tracking-wide transition-colors ${
                    isActive
                      ? 'bg-accent-solid font-black'
                      : 'bg-theme-card text-theme-secondary hover:text-theme-primary border border-theme'
                  }`}
                >
                  <span className="text-xs shrink-0">{item.ascii}</span>
                  <span className="font-bold truncate text-[11px]">{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="pt-2 border-t border-theme space-y-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                handleStartTodayTraining();
              }}
              className="w-full py-2.5 btn-accent text-xs uppercase font-display rounded-xs flex items-center justify-center gap-2 shadow-xs cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Launch Today&apos;s Training Session</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
