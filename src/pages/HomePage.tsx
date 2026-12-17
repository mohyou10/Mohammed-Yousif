import React, { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Play,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Brain,
  Sparkles,
  ArrowRight,
  Dumbbell,
  Trophy,
  Send,
  Target,
  Clock,
  Flame,
  Activity,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DAILY_CHALLENGES } from '../data/challenges';
import { ALL_EXERCISES } from '../data/exercisesData';
import { ACADEMY_PHOTOS } from '../assets/academyAssets';
import { ExerciseCoverVisual } from '../components/common/ExerciseCoverVisual';
import { getExerciseDomain } from '../data/taxonomy';
import { computeSkillAssessment } from '../utils/trainingIntelligence';

export const HomePage: React.FC = () => {
  const {
    user,
    palette,
    totalMinutesTrained,
    currentStreak,
    dailyScore,
    todaySession,
    dailyInsight,
    activeWorkout,
    startWorkout,
    completeChallenge,
  } = useApp();

  const navigate = useNavigate();
  const [coachQuickPrompt, setCoachQuickPrompt] = useState('');

  const assessment = useMemo(() => computeSkillAssessment(user, ALL_EXERCISES), [user]);

  const dayOfWeek = new Date().getDay() || 7;
  const todayChallenge = DAILY_CHALLENGES.find((c) => c.dayIndex === dayOfWeek) || DAILY_CHALLENGES[0];
  const isChallengeCompleted = user.completedChallenges?.includes(todayChallenge.id);

  const footballPick = ALL_EXERCISES.find((e) => e.id === 'tech-shoot-knuckle') || ALL_EXERCISES[0];
  const dribblePick = ALL_EXERCISES.find((e) => e.id === 'tech-drib-outside') || ALL_EXERCISES[1];
  const workoutPick = ALL_EXERCISES.find((e) => e.id === 'phys-leg-1') || ALL_EXERCISES[2];
  const recommendedExercises = [footballPick, dribblePick, workoutPick];

  const handleStartToday = () => {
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
        explanation: 'Open/close the gate, lunge with torso twist, walking sweeps, short acceleration bursts.',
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
        coachTips: 'Keep standing foot pointed directly at target. Cushion with relaxed ankle bone.',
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
    ];

    startWorkout("Today's Tactical & Technical Session", 'Technical', defaultDrills);
    navigate('/my-training');
  };

  const handleLaunchQuickCoach = (e: React.FormEvent) => {
    e.preventDefault();
    const q = coachQuickPrompt.trim();
    if (!q) {
      navigate('/ai-coach');
      return;
    }
    navigate(`/ai-coach?q=${encodeURIComponent(q)}`);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* 1. Performance Hero */}
      <section className="relative rounded-sm overflow-hidden border border-theme bg-zinc-950">
        <div className="absolute inset-0 z-0">
          <img
            src={ACADEMY_PHOTOS.heroAcademy}
            alt="PROME Football Academy Training"
            className="w-full h-full object-cover object-center opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/30" />
        </div>

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 max-w-2xl space-y-4">
          <div className="text-[11px] font-mono-sport uppercase tracking-widest text-zinc-300 flex items-center gap-2">
            <span className="font-bold" style={{ color: palette.accent }}>
              PROME ACADEMY
            </span>
            <span>·</span>
            <span>{user.name.toUpperCase()}</span>
            <span>·</span>
            <span>{user.position.toUpperCase()}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-white font-display tracking-tight leading-none uppercase">
            Train Smarter.
            <br />
            <span style={{ color: palette.accent }}>Play Sharper.</span>
            <br />
            Reach Pro Level.
          </h1>

          <p className="text-zinc-200 leading-relaxed max-w-lg text-xs sm:text-sm">
            Your 24/7 AI football development academy. Access {ALL_EXERCISES.length}+ technique-illustrated drills split cleanly into Workouts &amp; Football Training, in-app videos, and live workload tracking.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleStartToday}
              className="flex items-center gap-2.5 px-6 py-3.5 btn-accent text-xs sm:text-sm uppercase font-display rounded-sm shadow-xl tracking-wider cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{activeWorkout.isActive ? 'Resume Active Session' : "Start Today's Training"}</span>
            </button>

            <Link
              to="/trainings"
              className="flex items-center gap-2 px-5 py-3.5 bg-black/75 hover:bg-black/90 border border-zinc-600 text-white text-xs sm:text-sm font-bold uppercase font-display rounded-sm transition-colors backdrop-blur-md"
            >
              <Dumbbell className="w-4 h-4" style={{ color: palette.accent }} />
              <span>Explore {ALL_EXERCISES.length} Drills</span>
            </Link>
          </div>

          {dailyInsight?.quote && (
            <div className="pt-3 border-t border-zinc-800 text-xs text-zinc-300 italic">
              <span className="not-italic font-bold font-mono-sport mr-1.5" style={{ color: palette.accent }}>
                COACH BRIEFING:
              </span>
              &ldquo;{dailyInsight.quote}&rdquo;
            </div>
          )}
        </div>
      </section>

      {/* 2. Athlete KPI Strip (Honest Metrics) */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-[11px] font-mono-sport text-theme-muted uppercase mb-1.5">
            <span>Career Hours</span>
            <Clock className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-black font-mono-sport text-theme-primary">
            {(totalMinutesTrained / 60).toFixed(1)}h
          </div>
          <div className="text-[11px] text-theme-muted mt-0.5">
            {user.sessions.length} verified sessions
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-[11px] font-mono-sport text-theme-muted uppercase mb-1.5">
            <span>Active Streak</span>
            <Flame className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-black font-mono-sport text-accent">{currentStreak}D</div>
          <div className="text-[11px] text-theme-muted mt-0.5">
            {currentStreak > 0 ? 'Daily momentum active' : 'Log session to start'}
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-[11px] font-mono-sport text-theme-muted uppercase mb-1.5">
            <span>Daily Score</span>
            <Activity className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-black font-mono-sport text-theme-primary">
            {dailyScore}
            <span className="text-xs font-normal text-theme-muted">/100</span>
          </div>
          <div className="text-[11px] text-theme-muted mt-0.5">
            {todaySession ? 'Logged today' : 'Pending today'}
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-[11px] font-mono-sport text-theme-muted uppercase mb-1.5">
            <span>Weekly Minutes</span>
            <TrendingUp className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl font-black font-mono-sport text-theme-primary">
            {assessment.weeklySummary.minutesThisWeek}m
          </div>
          <div className="text-[11px] text-theme-muted mt-0.5">
            {assessment.weeklySummary.sessionsThisWeek} sessions past 7 days
          </div>
        </div>
      </section>

      {/* 3. Quick Pillar Cards */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Link
          to="/trainings?domain=Football+Training"
          className="p-4 bg-theme-card hover:bg-theme-elevated border border-theme hover:border-accent rounded-sm transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <Trophy className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">14 Skills</span>
          </div>
          <div className="text-sm font-bold text-theme-primary font-display">Football Training</div>
          <div className="text-xs text-theme-secondary mt-0.5">
            Ball control, finishing, positioning &amp; tactics
          </div>
        </Link>

        <Link
          to="/trainings?domain=Workouts"
          className="p-4 bg-theme-card hover:bg-theme-elevated border border-theme hover:border-accent rounded-sm transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <Dumbbell className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">10 Focuses</span>
          </div>
          <div className="text-sm font-bold text-theme-primary font-display">Athletic Workouts</div>
          <div className="text-xs text-theme-secondary mt-0.5">
            Strength, speed, agility, power &amp; recovery
          </div>
        </Link>

        <Link
          to="/ai-coach"
          className="p-4 bg-theme-card hover:bg-theme-elevated border border-theme hover:border-accent rounded-sm transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <Brain className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">Gemini AI</span>
          </div>
          <div className="text-sm font-bold text-theme-primary font-display">AI Coach Room</div>
          <div className="text-xs text-theme-secondary mt-0.5">
            Streaming tactical feedback &amp; photo analysis
          </div>
        </Link>

        <Link
          to="/progress"
          className="p-4 bg-theme-card hover:bg-theme-elevated border border-theme hover:border-accent rounded-sm transition-all group"
        >
          <div className="flex items-center justify-between mb-2">
            <Target className="w-5 h-5 text-accent group-hover:scale-110 transition-transform" />
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">Analytics</span>
          </div>
          <div className="text-sm font-bold text-theme-primary font-display">Progress &amp; Skills</div>
          <div className="text-xs text-theme-secondary mt-0.5">
            Skill balance assessment &amp; weekly load
          </div>
        </Link>
      </section>

      {/* 4. Main Split: Today's Session + Recommended vs Challenge & Quick AI Ask */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Quick AI Coach Launcher */}
          <form
            onSubmit={handleLaunchQuickCoach}
            className="bg-theme-card border border-theme p-4 sm:p-5 rounded-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
          >
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-xs bg-accent-solid flex items-center justify-center">
                <Brain className="w-4 h-4" />
              </div>
              <div className="sm:hidden text-xs font-bold font-display text-theme-primary uppercase">
                Quick Ask PROME Coach
              </div>
            </div>
            <input
              type="text"
              value={coachQuickPrompt}
              onChange={(e) => setCoachQuickPrompt(e.target.value)}
              placeholder={`Ask Coach about ${user.weaknesses?.[0] || 'weak-foot passing'} or match preparation...`}
              className="flex-1 px-3.5 py-2 bg-theme-elevated border border-theme rounded-xs text-xs sm:text-sm text-theme-primary placeholder:text-theme-muted focus:border-accent focus:outline-hidden"
            />
            <button
              type="submit"
              className="px-4 py-2 btn-accent text-xs font-display uppercase rounded-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <span>Ask Coach</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Today's Prescribed Session */}
          <div className="bg-theme-card border border-theme p-5 sm:p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono-sport text-accent font-bold tracking-wider">
                  TODAY&apos;S SESSION
                </span>
                <h3 className="text-lg font-bold text-theme-primary font-display">
                  {todaySession ? "Today's Verified Session Logged" : "Today's Prescribed Session"}
                </h3>
              </div>
              <Link
                to="/my-training"
                className="text-xs text-theme-secondary hover:text-theme-primary flex items-center gap-1 font-mono-sport"
              >
                <span>View Planner</span>
                <ChevronRight className="w-3.5 h-3.5 text-accent" />
              </Link>
            </div>

            {todaySession ? (
              <div className="p-4 bg-theme-elevated border border-theme rounded-sm space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm font-bold text-theme-primary">{todaySession.title}</span>
                  </div>
                  <span className="text-xs font-mono-sport text-theme-muted tabular-nums">
                    {todaySession.durationMinutes} Mins · RPE {todaySession.difficultyRating}/10
                  </span>
                </div>
                {todaySession.notes && (
                  <p className="text-xs text-theme-secondary italic">&ldquo;{todaySession.notes}&rdquo;</p>
                )}
                <div className="text-xs text-theme-muted font-mono-sport">
                  {todaySession.exercises.filter((e) => e.completed).length} of {todaySession.exercises.length} drills completed.
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="p-3.5 bg-theme-elevated border border-theme rounded-sm flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-theme-primary">Ball Mastery &amp; Ankle Locking Rhythm</div>
                    <div className="text-xs text-theme-muted">
                      Technical · 15 mins · 50 touches per foot against wall
                    </div>
                  </div>
                  <span className="text-xs font-mono-sport text-accent font-bold shrink-0">INTERMEDIATE</span>
                </div>
                <div className="p-3.5 bg-theme-elevated border border-theme rounded-sm flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-theme-primary">Explosive 10m First-Step Acceleration</div>
                    <div className="text-xs text-theme-muted">
                      Workouts · 15 mins · 8 maximal burst sprints with 60s rest
                    </div>
                  </div>
                  <span className="text-xs font-mono-sport text-accent font-bold shrink-0">ADVANCED</span>
                </div>
                <div className="p-3.5 bg-theme-elevated border border-theme rounded-sm flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-theme-primary">45-Degree Angle Cut &amp; Far-Post Strike</div>
                    <div className="text-xs text-theme-muted">
                      Finishing · 20 mins · Instep curl into side netting
                    </div>
                  </div>
                  <span className="text-xs font-mono-sport text-accent font-bold shrink-0">ADVANCED</span>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <span className="text-xs text-theme-muted font-mono-sport">
                    Estimated Duration: 50 Mins · 4 Drills
                  </span>
                  <button
                    type="button"
                    onClick={handleStartToday}
                    className="flex items-center gap-1.5 px-4 py-2 btn-accent text-xs uppercase font-display rounded-sm shadow-xs cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Launch Session</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Recommended Academy Drills */}
          <div className="bg-theme-card border border-theme p-5 sm:p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono-sport text-theme-muted tracking-wider">
                  CURATED FOR {user.position.toUpperCase()}
                </span>
                <h3 className="text-base font-bold text-theme-primary font-display">Recommended Academy Drills</h3>
              </div>
              <Link to="/trainings" className="text-xs text-accent hover:underline font-mono-sport font-bold">
                Browse All ({ALL_EXERCISES.length})
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recommendedExercises.map((ex) => {
                const domain = getExerciseDomain(ex);
                return (
                  <Link
                    key={ex.id}
                    to={`/trainings/${ex.id}`}
                    className="p-3 bg-theme-elevated hover:bg-theme-card border border-theme hover:border-accent rounded-sm transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-video w-full rounded-xs overflow-hidden mb-2.5">
                        <ExerciseCoverVisual exercise={ex} />
                      </div>
                      <span className="text-[10px] font-mono-sport uppercase font-bold text-accent">
                        {domain} · {ex.subCategory}
                      </span>
                      <h4 className="text-xs font-bold text-theme-primary font-display line-clamp-1 mt-0.5">
                        {ex.name}
                      </h4>
                    </div>
                    <div className="mt-2 text-[10px] font-mono-sport text-theme-muted flex items-center justify-between pt-1.5 border-t border-theme-subtle tabular-nums">
                      <span>{ex.durationMinutes}m</span>
                      <span className="text-theme-primary font-bold">{ex.difficulty}</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Challenge of the Day, Weakness Focus & Protocol */}
        <div className="space-y-6">
          <div className="bg-theme-card border border-theme rounded-sm p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent" />
              <span className="text-[10px] uppercase font-mono-sport text-accent font-bold tracking-wider">
                CHALLENGE OF THE DAY
              </span>
            </div>

            <h3 className="text-base font-bold text-theme-primary font-display">{todayChallenge.title}</h3>
            <p className="text-theme-secondary leading-relaxed text-xs">{todayChallenge.description}</p>

            <div className="p-2.5 bg-theme-elevated border border-theme rounded-sm">
              <div className="text-[10px] text-theme-muted uppercase font-mono-sport">Target:</div>
              <div className="text-xs font-bold text-theme-primary font-mono-sport">{todayChallenge.target}</div>
            </div>

            <div className="text-xs text-theme-muted italic">Tip: {todayChallenge.proTip}</div>

            <button
              type="button"
              onClick={() => completeChallenge(todayChallenge.id)}
              disabled={isChallengeCompleted}
              className={`w-full py-2.5 px-3 text-xs font-bold rounded-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isChallengeCompleted
                  ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/50 cursor-default'
                  : 'btn-accent'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{isChallengeCompleted ? 'Challenge Completed!' : 'Mark Challenge Done'}</span>
            </button>
          </div>

          {/* Weakness Target Preview */}
          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-3">
            <div className="flex items-center justify-between border-b border-theme pb-2">
              <span className="text-[10px] uppercase font-mono-sport text-theme-muted font-bold">
                SKILL FOCUS RADAR
              </span>
              <Link to="/progress" className="text-xs text-accent hover:underline font-mono-sport font-bold">
                Full Assessment →
              </Link>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between font-mono-sport">
                <span className="text-theme-muted">Primary Target:</span>
                <span className="text-accent font-bold">{assessment.identifiedGaps[0] || 'Weak Foot Control'}</span>
              </div>
              <div className="flex items-center justify-between font-mono-sport tabular-nums">
                <span className="text-theme-muted">Football / Workouts:</span>
                <span className="text-theme-primary font-bold">
                  {assessment.domainRatio.footballCompleted} / {assessment.domainRatio.workoutCompleted}
                </span>
              </div>
            </div>
            <Link
              to="/trainings?focus=weaknesses"
              className="w-full py-2 px-3 bg-theme-elevated border border-theme hover:border-accent text-xs font-mono-sport text-theme-primary font-bold rounded-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <Target className="w-3.5 h-3.5 text-accent" />
              <span>Filter Drills For My Weaknesses</span>
            </Link>
          </div>

          {/* Featured Protocol Card */}
          <div className="relative rounded-sm overflow-hidden border border-theme bg-zinc-950 p-5 text-white space-y-2">
            <img
              src={ACADEMY_PHOTOS.passing}
              alt="150-Wall Touch Routine"
              className="absolute inset-0 w-full h-full object-cover opacity-40"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/65 to-black/45" />
            <div className="relative z-10 space-y-2">
              <span className="text-[10px] font-mono-sport uppercase font-bold" style={{ color: palette.accent }}>
                MASTER YOUR WEAK FOOT
              </span>
              <h4 className="text-sm font-bold font-display uppercase tracking-wider">
                The 150-Wall Touch Routine
              </h4>
              <p className="text-xs text-zinc-200 leading-relaxed">
                Eliminate your technical weak side in 6 weeks of dedicated 15-minute daily wall repetitions.
              </p>
              <Link
                to="/trainings?search=weak+foot"
                className="inline-flex items-center gap-1.5 text-xs font-bold font-mono-sport hover:underline pt-1"
                style={{ color: palette.accent }}
              >
                <span>View Protocol</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
