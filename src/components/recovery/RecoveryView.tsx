import React, { useState } from 'react';
import {
  HeartPulse,
  Droplets,
  Moon,
  Activity,
  AlertTriangle,
  Play,
  CheckCircle2,
  Sparkles,
  ShieldAlert
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const RecoveryView: React.FC = () => {
  const { user, logRecovery, startWorkout } = useApp();

  const [sleepHours, setSleepHours] = useState(8);
  const [soreness, setSoreness] = useState(2); // 1 (none) to 5 (extreme)
  const [hydrationLiters, setHydrationLiters] = useState(2.5);
  const [notes, setNotes] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Compute calculated recovery score (0 to 100)
  // 8h sleep = 40 pts, soreness 1-5 (50 pts max when 1), hydration 2.5L+ = 10 pts
  const calculatedScore = Math.min(
    100,
    Math.round(
      Math.min(40, (sleepHours / 8) * 40) +
        Math.max(10, (6 - soreness) * 10) +
        Math.min(10, (hydrationLiters / 3) * 10)
    )
  );

  const handleLogRecovery = async (e: React.FormEvent) => {
    e.preventDefault();
    await logRecovery({
      sleepHours,
      sorenessLevel: soreness,
      hydrationLiters,
      score: calculatedScore,
      notes: notes.trim() || undefined
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleStartMobility = () => {
    startWorkout('Full Body Post-Match Mobility & Decompression', 'Recovery', [
      {
        id: 'rec-1',
        name: 'Half-Kneeling Hip Flexor & Psoas Opener',
        category: 'Recovery',
        durationMinutes: 4,
        reps: 'Hold 60s per side',
        sets: 2,
        restSeconds: 15,
        difficulty: 'Beginner',
        objective: 'Relieve hip tightness caused by intense kicking and sprinting.',
        explanation: 'Kneel on back knee, tuck tailbone under, gently push hips forward while raising opposite arm.',
        coachTips: 'Do not arch lower back. Squeeze glute of trailing leg.'
      },
      {
        id: 'rec-2',
        name: '90/90 Hip Internal & External Rotations',
        category: 'Recovery',
        durationMinutes: 4,
        reps: '10 smooth transitions per side',
        sets: 2,
        restSeconds: 15,
        difficulty: 'Intermediate',
        objective: 'Restore rotational freedom to hip capsules for cutting agility.',
        explanation: 'Sit with both legs bent at 90 degrees on the floor, rotate knees side to side with upright spine.',
        coachTips: 'Keep chest proud and breathe through your nose.'
      },
      {
        id: 'rec-3',
        name: 'Adductor Frog Stretch with Gentle Rocking',
        category: 'Recovery',
        durationMinutes: 3,
        reps: 'Hold 90 seconds',
        sets: 1,
        restSeconds: 15,
        difficulty: 'Intermediate',
        objective: 'Prevent groin pulls and maintain wide passing range.',
        explanation: 'Knees wide on pitch grass or mat, inner feet flat, rock hips gently backward.',
        coachTips: 'Never force past mild discomfort.'
      },
      {
        id: 'rec-4',
        name: 'Calf & Achilles Wall Stretch',
        category: 'Recovery',
        durationMinutes: 3,
        reps: 'Hold 45s per foot',
        sets: 2,
        restSeconds: 10,
        difficulty: 'Beginner',
        objective: 'Decompress calves following high acceleration and braking forces.',
        explanation: 'Hands on wall, back leg straight with heel grounded firmly. Repeat with knee slightly bent.',
        coachTips: 'Keep back heel glued to the floor.'
      }
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-theme-card border border-theme p-5 lg:p-6 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono-sport text-theme-muted mb-1">
            <span>PHYSIOLOGICAL RESTORATION</span>
            <span>·</span>
            <span className="text-accent font-bold">RECOVERY & HEALTH</span>
          </div>
          <h2 className="text-xl lg:text-2xl font-bold text-theme-primary font-display">
            Athlete Recovery & Injury Prevention Center
          </h2>
          <p className="text-xs text-theme-secondary mt-1 max-w-xl">
            Training breaks muscle tissue down; recovery rebuilds you faster and stronger. Track sleep, soreness, and execute guided hip and ankle mobility.
          </p>
        </div>

        <button
          onClick={handleStartMobility}
          className="flex items-center gap-2 px-4 py-2.5 btn-accent text-xs uppercase font-display rounded-sm shadow-sm cursor-pointer"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Launch 14-Min Mobility Routine</span>
        </button>
      </div>

      {/* Safety Notice Banner */}
      <div className="p-4 bg-rose-500/10 border border-rose-500/40 rounded-sm text-xs text-theme-secondary flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-rose-700 dark:text-rose-300 uppercase font-mono-sport block mb-0.5">
            Injury Prevention & Safety Directive:
          </span>
          Always listen to acute physical signals. If you experience sharp joint pain, swelling, dizziness, or chest tightness, STOP exercising immediately and consult a qualified physiotherapist or physician. Never train through sharp structural pain.
        </div>
      </div>

      {/* Grid: Daily Recovery Calculator & Guidelines */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recovery Calculator */}
        <form
          onSubmit={handleLogRecovery}
          className="lg:col-span-2 bg-theme-card border border-theme p-6 rounded-sm space-y-5"
        >
          <div className="flex items-center justify-between border-b border-theme-subtle pb-3">
            <div>
              <span className="text-[10px] uppercase font-mono-sport text-accent font-bold">
                DAILY READINESS METRICS
              </span>
              <h3 className="text-base font-bold text-theme-primary font-display">
                Calculate Today's Recovery Index
              </h3>
            </div>

            <div className="text-right">
              <div className="text-2xl font-black font-mono-sport text-accent tabular-nums">
                {calculatedScore} / 100
              </div>
              <div className="text-[10px] text-theme-muted font-mono-sport">Readiness Score</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Sleep */}
            <div className="p-4 bg-theme-elevated border border-theme rounded-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-mono-sport">
                <span className="text-theme-secondary flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5 text-sky-500" />
                  <span>Sleep:</span>
                </span>
                <span className="text-theme-primary font-bold tabular-nums">{sleepHours} Hours</span>
              </div>
              <input
                type="range"
                min="4"
                max="12"
                step="0.5"
                value={sleepHours}
                onChange={e => setSleepHours(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
              <span className="text-[10px] text-theme-muted font-mono-sport block">
                Target: 8-9 hours deep sleep
              </span>
            </div>

            {/* Soreness */}
            <div className="p-4 bg-theme-elevated border border-theme rounded-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-mono-sport">
                <span className="text-theme-secondary flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-500" />
                  <span>Soreness:</span>
                </span>
                <span className="text-theme-primary font-bold tabular-nums">{soreness} / 5</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                value={soreness}
                onChange={e => setSoreness(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
              <span className="text-[10px] text-theme-muted font-mono-sport block">
                1: Fresh · 5: Extreme DOMS
              </span>
            </div>

            {/* Hydration */}
            <div className="p-4 bg-theme-elevated border border-theme rounded-sm space-y-2">
              <div className="flex items-center justify-between text-xs font-mono-sport">
                <span className="text-theme-secondary flex items-center gap-1.5">
                  <Droplets className="w-3.5 h-3.5 text-cyan-500" />
                  <span>Hydration:</span>
                </span>
                <span className="text-theme-primary font-bold tabular-nums">{hydrationLiters}L</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="0.25"
                value={hydrationLiters}
                onChange={e => setHydrationLiters(Number(e.target.value))}
                className="w-full accent-[var(--accent)]"
              />
              <span className="text-[10px] text-theme-muted font-mono-sport block">
                Target: 2.5 - 3.5L daily
              </span>
            </div>
          </div>

          <div>
            <label className="text-xs text-theme-muted font-mono-sport block mb-1">
              Recovery Notes (Muscles tight, fatigue level, nutrition):
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Left hamstring slightly tight after yesterday's sprint drills..."
              className="w-full p-2.5 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-sm focus:border-[var(--accent)] focus:outline-hidden"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            {savedSuccess && (
              <span className="text-xs font-mono-sport text-emerald-600 dark:text-emerald-400">
                ✓ Daily recovery score logged to database!
              </span>
            )}
            <button
              type="submit"
              className="ml-auto px-5 py-2.5 btn-accent text-xs uppercase font-display rounded-sm cursor-pointer"
            >
              Log Daily Recovery Status
            </button>
          </div>
        </form>

        {/* Right Col: Science-Backed Protocols */}
        <div className="space-y-4">
          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-3">
            <span className="text-[10px] font-mono-sport uppercase font-bold text-accent">
              REST-DAY PROTOCOL
            </span>
            <h4 className="text-sm font-bold text-theme-primary font-display">Active Recovery Guidelines</h4>
            <p className="text-xs text-theme-secondary leading-relaxed">
              Complete rest does not mean staying in bed all day. 20 minutes of brisk walking, light swimming, or mobility work flushes metabolic waste twice as fast as complete immobility.
            </p>
          </div>

          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-3">
            <span className="text-[10px] font-mono-sport uppercase font-bold text-sky-600 dark:text-sky-400">
              SLEEP SANCTUARY
            </span>
            <h4 className="text-sm font-bold text-theme-primary font-display">Growth Hormone Windows</h4>
            <p className="text-xs text-theme-secondary leading-relaxed">
              95% of human growth hormone is secreted during slow-wave non-REM sleep. Stop looking at screens 45 minutes before sleep to avoid melatonin suppression.
            </p>
          </div>

          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-3">
            <span className="text-[10px] font-mono-sport uppercase font-bold text-cyan-600 dark:text-cyan-400">
              ELECTROLYTE REHYDRATION
            </span>
            <h4 className="text-sm font-bold text-theme-primary font-display">Sodium & Potassium Balance</h4>
            <p className="text-xs text-theme-secondary leading-relaxed">
              Water alone does not fully rehydrate muscle cells. Always include a pinch of unrefined sea salt or coconut water to replenish electrolyte ions lost in sweat.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
