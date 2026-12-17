import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Flame,
  Activity,
  CheckCircle2,
  Dumbbell,
  Target,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_EXERCISES } from '../data/exercisesData';
import { computeSkillAssessment } from '../utils/trainingIntelligence';

export const ProgressPage: React.FC = () => {
  const { user, palette, totalMinutesTrained, currentStreak } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'assessment' | 'calendar' | 'records'>('overview');

  const assessment = useMemo(() => computeSkillAssessment(user, ALL_EXERCISES), [user]);
  const recommendedDrills = assessment.recommendedExercises;
  const weeklySummaryNote =
    assessment.weeklySummary.sessionsThisWeek > 0
      ? `Logged ${assessment.weeklySummary.sessionsThisWeek} session${
          assessment.weeklySummary.sessionsThisWeek === 1 ? '' : 's'
        } (${assessment.weeklySummary.minutesThisWeek} mins) across ${
          assessment.weeklySummary.daysActiveCount
        } active day${assessment.weeklySummary.daysActiveCount === 1 ? '' : 's'} this week${
          assessment.weeklySummary.avgRpe !== null ? ` at avg RPE ${assessment.weeklySummary.avgRpe}/10.` : '.'
        }`
      : 'No training sessions logged in the past 7 days yet. Start a workout or football drill to populate real weekly metrics.';

  const totalSessions = user.sessions.length;
  const totalHours = (totalMinutesTrained / 60).toFixed(1);
  const avgRpe =
    totalSessions > 0
      ? (user.sessions.reduce((acc, s) => acc + (s.difficultyRating || 0), 0) / totalSessions).toFixed(1)
      : '0.0';

  const totalDrillsCompleted = user.sessions.reduce(
    (acc, s) => acc + (s.exercises ? s.exercises.filter((e) => e.completed).length : 0),
    0
  );

  const now = new Date();
  const past7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(now.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });

  const weeklySessions = user.sessions.filter((s) => past7Days.includes(s.date.slice(0, 10)));
  const weeklyMinutes = weeklySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);

  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = now.toLocaleString('default', { month: 'long' });
  const sessionDatesSet = new Set(user.sessions.map((s) => s.date.slice(0, 10)));

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      {/* Header Card */}
      <div className="bg-theme-card border border-theme p-5 sm:p-6 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono-sport text-theme-muted mb-1">
            <span>PERFORMANCE ANALYTICS</span>
            <span>·</span>
            <span className="text-accent font-bold">VERIFIED CAREER TRACKER</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-theme-primary font-display">
            Training Progress, Assessment &amp; Consistency
          </h2>
          <p className="text-xs text-theme-secondary mt-1 max-w-xl">
            Every metric below is calculated strictly from your real recorded sessions and dossier data.
          </p>
        </div>

        <Link to="/my-training" className="px-4 py-2.5 btn-accent text-xs uppercase font-display rounded-sm shadow-sm self-start md:self-auto">
          Start New Workout
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-xs text-theme-muted font-mono-sport mb-2">
            <span>TOTAL TIME</span>
            <Clock className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono-sport text-theme-primary">
            {totalHours}
            <span className="text-xs text-theme-muted font-normal"> HOURS</span>
          </div>
          <div className="text-[10px] text-theme-muted mt-2 font-mono-sport">
            {totalMinutesTrained} minutes across {totalSessions} sessions
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-xs text-theme-muted font-mono-sport mb-2">
            <span>STREAK</span>
            <Flame className="w-4 h-4 text-accent fill-current" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono-sport text-theme-primary">
            {currentStreak}
            <span className="text-xs text-theme-muted font-normal"> DAYS</span>
          </div>
          <div className="text-[10px] text-theme-muted mt-2 font-mono-sport">
            {currentStreak > 0 ? 'Consistent daily training active' : 'Complete today to begin streak'}
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-xs text-theme-muted font-mono-sport mb-2">
            <span>COMPLETED DRILLS</span>
            <Dumbbell className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono-sport text-theme-primary">
            {totalDrillsCompleted}
            <span className="text-xs text-theme-muted font-normal"> REPS</span>
          </div>
          <div className="text-[10px] text-theme-muted mt-2 font-mono-sport">
            {user.completedExerciseIds?.length || 0} unique exercises mastered
          </div>
        </div>

        <div className="bg-theme-card border border-theme p-4 rounded-sm">
          <div className="flex items-center justify-between text-xs text-theme-muted font-mono-sport mb-2">
            <span>AVERAGE RPE</span>
            <Activity className="w-4 h-4 text-accent" />
          </div>
          <div className="text-2xl sm:text-3xl font-black font-mono-sport text-accent">
            {avgRpe}
            <span className="text-xs text-theme-muted font-normal"> / 10</span>
          </div>
          <div className="text-[10px] text-theme-muted mt-2 font-mono-sport">Perceived effort rating</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-theme-card border border-theme rounded-sm w-fit text-xs font-mono-sport">
        <button
          type="button"
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-1.5 rounded-sm font-bold transition-colors cursor-pointer ${
            activeTab === 'overview' ? 'btn-accent' : 'text-theme-secondary hover:text-theme-primary'
          }`}
        >
          Weekly Workload
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('assessment')}
          className={`px-4 py-1.5 rounded-sm font-bold transition-colors cursor-pointer ${
            activeTab === 'assessment' ? 'btn-accent' : 'text-theme-secondary hover:text-theme-primary'
          }`}
        >
          Skill Assessment
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-1.5 rounded-sm font-bold transition-colors cursor-pointer ${
            activeTab === 'calendar' ? 'btn-accent' : 'text-theme-secondary hover:text-theme-primary'
          }`}
        >
          Calendar ({monthName})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('records')}
          className={`px-4 py-1.5 rounded-sm font-bold transition-colors cursor-pointer ${
            activeTab === 'records' ? 'btn-accent' : 'text-theme-secondary hover:text-theme-primary'
          }`}
        >
          Personal Records
        </button>
      </div>

      {/* TAB 1: WORKLOAD OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Weekly Performance Summary Card */}
          <div className="bg-theme-card border border-theme p-5 rounded-sm grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            <div className="md:col-span-2 space-y-1">
              <div className="text-[10px] font-mono-sport uppercase font-bold text-accent">
                7-DAY PERFORMANCE SUMMARY
              </div>
              <p className="text-xs sm:text-sm text-theme-primary font-medium leading-relaxed">
                {weeklySummaryNote}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono-sport tabular-nums">
              <div className="p-3 bg-theme-elevated border border-theme rounded-xs">
                <span className="text-[10px] text-theme-muted block">FOOTBALL</span>
                <span className="text-base font-bold text-theme-primary">
                  {assessment.domainRatio.footballCompleted} drills
                </span>
              </div>
              <div className="p-3 bg-theme-elevated border border-theme rounded-xs">
                <span className="text-[10px] text-theme-muted block">WORKOUTS</span>
                <span className="text-base font-bold text-theme-primary">
                  {assessment.domainRatio.workoutCompleted} drills
                </span>
              </div>
            </div>
          </div>

          {/* 7-Day Interactive Bar Chart */}
          <div className="bg-theme-card border border-theme p-5 sm:p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-mono-sport text-theme-muted tracking-wider">
                  PAST 7 DAYS
                </span>
                <h3 className="text-base font-bold text-theme-primary font-display">Weekly Training Minutes</h3>
              </div>
              <span className="text-xs font-mono-sport text-accent font-bold tabular-nums">
                {weeklyMinutes} Minutes Total This Week
              </span>
            </div>

            <div className="grid grid-cols-7 gap-2 pt-4 text-center tabular-nums">
              {past7Days.map((dStr) => {
                const daySessions = user.sessions.filter((s) => s.date.slice(0, 10) === dStr);
                const dayMins = daySessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
                const dayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(dStr).getDay()];
                const isToday = dStr === now.toISOString().slice(0, 10);

                return (
                  <div key={dStr} className="space-y-2">
                    <div className="h-28 bg-theme-elevated rounded-sm flex items-end p-1 border border-theme-subtle">
                      <div
                        style={{
                          height: `${dayMins > 0 ? Math.max(12, Math.min(100, (dayMins / 60) * 100)) : 0}%`,
                          backgroundColor: dayMins > 0 ? palette.accent : 'transparent',
                        }}
                        className="w-full rounded-xs transition-all"
                        title={`${dayName}: ${dayMins} mins`}
                      />
                    </div>
                    <div className={`text-[10px] font-mono-sport ${isToday ? 'text-accent font-bold' : 'text-theme-muted'}`}>
                      {dayName}
                    </div>
                    <div className="text-[9px] font-mono-sport text-theme-secondary">{dayMins}m</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Session Chronology */}
          <div className="bg-theme-card border border-theme p-5 sm:p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <h3 className="text-base font-bold text-theme-primary font-display">Recorded Session Chronology</h3>
              <span className="text-xs text-theme-muted font-mono-sport tabular-nums">
                {user.sessions.length} sessions verified
              </span>
            </div>

            {user.sessions.length === 0 ? (
              <div className="p-8 text-center bg-theme-elevated rounded-sm border border-theme text-xs text-theme-muted">
                No verified workouts logged yet. Hit &ldquo;START TODAY&apos;S TRAINING&rdquo; to begin tracking real minutes and unlocking honors.
              </div>
            ) : (
              <div className="space-y-3">
                {user.sessions.map((session) => (
                  <div
                    key={session.id}
                    className="p-4 bg-theme-elevated border border-theme rounded-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-mono-sport font-bold uppercase text-accent">
                          {session.type}
                        </span>
                        <span className="text-theme-muted">·</span>
                        <span className="text-[10px] font-mono-sport text-theme-muted">
                          {new Date(session.date).toLocaleDateString()} at{' '}
                          {new Date(session.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-theme-primary font-display">{session.title}</h4>
                      {session.notes && <p className="text-xs text-theme-secondary mt-1 italic">&ldquo;{session.notes}&rdquo;</p>}
                    </div>

                    <div className="shrink-0 flex sm:flex-col items-end gap-1 text-xs font-mono-sport tabular-nums">
                      <span className="text-theme-primary font-bold">{session.durationMinutes} Mins</span>
                      <span className="text-theme-muted text-[11px]">RPE: {session.difficultyRating}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SKILL ASSESSMENT & WEAKNESS FINDER */}
      {activeTab === 'assessment' && (
        <div className="space-y-6">
          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-theme pb-4">
              <div>
                <div className="text-[10px] font-mono-sport uppercase font-bold text-accent flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  <span>SKILL ASSESSMENT &amp; WEAKNESS FINDER</span>
                </div>
                <h3 className="text-lg font-bold font-display text-theme-primary mt-0.5">
                  6-Pillar Development Profile ({user.position})
                </h3>
              </div>
              <span className="text-[11px] font-mono-sport text-theme-muted">
                Derived strictly from completed drills &amp; logged sessions
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 tabular-nums">
              {assessment.pillarScores.map((pillar) => {
                const score = Math.min(100, pillar.completedCount * 25);
                return (
                  <div key={pillar.pillar} className="p-4 bg-theme-elevated border border-theme rounded-sm space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono-sport">
                      <span className="font-bold text-theme-primary">{pillar.pillar}</span>
                      <span className="text-accent font-bold">
                        {pillar.completedCount} drills · {pillar.status}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-theme-card border border-theme-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${score}%`, backgroundColor: palette.accent }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] font-mono-sport uppercase font-bold text-accent flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>RECOMMENDED TARGET DRILLS</span>
                </div>
                <h4 className="text-base font-bold font-display text-theme-primary">
                  Matched to: {assessment.identifiedGaps.join(' · ') || 'Balanced Development'}
                </h4>
              </div>
              <Link to="/trainings?focus=weaknesses" className="text-xs font-mono-sport text-accent hover:underline font-bold">
                Filter Library →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {recommendedDrills.map((ex) => {
                if (!ex) return null;
                return (
                  <Link
                    key={ex.id}
                    to={`/trainings/${ex.id}`}
                    className="p-4 bg-theme-elevated border border-theme hover:border-accent rounded-sm flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div>
                      <span className="text-[10px] font-mono-sport uppercase font-bold text-accent">
                        {ex.subCategory} · {ex.durationMinutes}m
                      </span>
                      <h5 className="text-sm font-bold font-display text-theme-primary mt-1">{ex.name}</h5>
                      <p className="text-xs text-theme-secondary line-clamp-2 mt-1">{ex.description}</p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono-sport text-accent font-bold pt-2 border-t border-theme-subtle">
                      <span>Launch Drill</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-4">
          <div className="flex items-center justify-between border-b border-theme pb-3">
            <div>
              <span className="text-[10px] font-mono-sport uppercase font-bold text-accent">
                {year} ATHLETE SCHEDULE
              </span>
              <h3 className="text-base font-bold text-theme-primary font-display">
                {monthName} Training Consistency Grid
              </h3>
            </div>
            <span className="text-xs font-mono-sport text-theme-muted">Accent border = Verified pitch session</span>
          </div>

          <div className="grid grid-cols-7 gap-2 pt-2 tabular-nums">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div key={day} className="text-center text-[10px] uppercase font-mono-sport text-theme-muted font-bold py-1">
                {day}
              </div>
            ))}

            {Array.from({ length: daysInMonth }, (_, i) => {
              const dayNum = i + 1;
              const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
              const hasSession = sessionDatesSet.has(dateStr);
              const isToday = dayNum === now.getDate();

              return (
                <div
                  key={dayNum}
                  className={`h-16 p-2 rounded-sm border flex flex-col justify-between transition-colors ${
                    hasSession ? 'bg-accent-soft border-accent' : 'bg-theme-elevated border-theme'
                  } ${isToday ? 'ring-2 ring-[var(--accent)]' : ''}`}
                >
                  <div className="flex items-center justify-between text-xs font-mono-sport">
                    <span className={isToday ? 'text-accent font-bold' : 'text-theme-secondary'}>{dayNum}</span>
                    {hasSession && <CheckCircle2 className="w-3.5 h-3.5 text-accent" />}
                  </div>
                  {hasSession && <span className="text-[9px] font-mono-sport text-accent truncate font-bold">Trained ✓</span>}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: PERSONAL RECORDS */}
      {activeTab === 'records' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-2">
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">Keep-Up Juggling High Score</span>
            <div className="text-3xl font-black font-mono-sport text-accent">
              {user.personalRecords?.jugglingRecord || 0}
            </div>
            <div className="text-xs text-theme-secondary">Consecutive touches without ground contact.</div>
          </div>

          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-2">
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">60-Second Wall Pass Reps</span>
            <div className="text-3xl font-black font-mono-sport text-theme-primary">
              {user.personalRecords?.wallPasses60s || 0}
            </div>
            <div className="text-xs text-theme-secondary">Clean passes against wall in 60s rhythm.</div>
          </div>

          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-2">
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">30-Meter Sprint Split</span>
            <div className="text-3xl font-black font-mono-sport text-theme-primary">
              {user.personalRecords?.sprintTime30m ? `${user.personalRecords.sprintTime30m}s` : '--'}
            </div>
            <div className="text-xs text-theme-secondary">Timed electronic or stopwatch acceleration.</div>
          </div>

          <div className="bg-theme-card border border-theme p-5 rounded-sm space-y-2">
            <span className="text-[10px] font-mono-sport text-theme-muted uppercase">Beep Test / Yo-Yo Level</span>
            <div className="text-3xl font-black font-mono-sport text-theme-primary">
              {user.personalRecords?.beepTestLevel ? `L${user.personalRecords.beepTestLevel}` : '--'}
            </div>
            <div className="text-xs text-theme-secondary">Aerobic shuttle endurance threshold.</div>
          </div>
        </div>
      )}
    </div>
  );
};
