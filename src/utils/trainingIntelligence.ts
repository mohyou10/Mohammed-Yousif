import { DetailedExercise, TrainingSession, UserProfile } from '../types';
import { getExerciseDomain } from '../data/taxonomy';

export interface WeeklyScheduleDay {
  day: string;
  type: string;
  title: string;
  durationMinutes: number;
  focus: string;
}

export interface SkillReadinessSummary {
  hasLoggedData: boolean;
  domainRatio: {
    footballCompleted: number;
    workoutCompleted: number;
  };
  pillarScores: Array<{
    pillar: string;
    completedCount: number;
    status: 'Strong' | 'Developing' | 'Needs Focus';
  }>;
  identifiedGaps: string[];
  recommendedExercises: DetailedExercise[];
  weeklySummary: {
    sessionsThisWeek: number;
    minutesThisWeek: number;
    avgRpe: number | null;
    daysActiveCount: number;
  };
}

/**
 * Ensures any AI-generated or custom weekly training schedule respects physiological recovery
 * and never schedules 7 consecutive high-intensity days without rest/active recovery.
 */
export function enforceScheduleRestAndSafety(
  schedule: WeeklyScheduleDay[],
  requestedTrainingDays: number
): WeeklyScheduleDay[] {
  if (!Array.isArray(schedule) || schedule.length === 0) return schedule;

  const clampedDays = Math.max(1, Math.min(6, Math.round(requestedTrainingDays || 4)));
  const normalized = schedule.map((item) => ({
    ...item,
    durationMinutes: Math.max(20, Math.min(105, Number(item.durationMinutes) || 45)),
  }));

  const isRecoveryType = (t: string) =>
    t.toLowerCase().includes('recovery') || t.toLowerCase().includes('rest');

  const activeCount = normalized.filter((d) => !isRecoveryType(d.type)).length;
  const requiredRestDays = Math.max(1, normalized.length - clampedDays);

  if (activeCount <= clampedDays && normalized.some((d) => isRecoveryType(d.type))) {
    return normalized;
  }

  // Always protect mid-week (index 3) and final day (index length - 1) if rest slots are needed
  const recoveryIndices = [normalized.length - 1, 3, 1, 5];
  let currentRestCount = normalized.filter((d) => isRecoveryType(d.type)).length;

  for (const idx of recoveryIndices) {
    if (currentRestCount >= requiredRestDays) break;
    if (idx >= 0 && idx < normalized.length && !isRecoveryType(normalized[idx].type)) {
      normalized[idx] = {
        ...normalized[idx],
        type: 'Recovery',
        title: 'Active Recovery, Mobility & Film Study',
        durationMinutes: 30,
        focus: 'Sleep, hydration, 90/90 hip flow & muscle recovery to prevent overtraining',
      };
      currentRestCount++;
    }
  }

  return normalized;
}

/**
 * Computes real athlete readiness, weakness matches, and weekly performance summary
 * strictly from logged user sessions and completed drills. Zero fabricated numbers.
 */
export function computeSkillAssessment(
  user: Pick<UserProfile, 'weaknesses' | 'completedExerciseIds' | 'sessions' | 'personalRecords'>,
  exercises: DetailedExercise[],
  now: Date = new Date()
): SkillReadinessSummary {
  const completedSet = new Set(user.completedExerciseIds || []);
  const sessions = user.sessions || [];

  let footballCompleted = 0;
  let workoutCompleted = 0;

  const pillarBuckets: Record<string, number> = {
    'Ball Control & Passing': 0,
    'Shooting & Finishing': 0,
    'Dribbling & 1v1': 0,
    'Tactical & Positioning': 0,
    'Speed & Agility': 0,
    'Strength & Injury Armor': 0,
  };

  for (const ex of exercises) {
    if (!completedSet.has(ex.id)) continue;
    if (getExerciseDomain(ex) === 'Workouts') {
      workoutCompleted++;
    } else {
      footballCompleted++;
    }

    const sub = ex.subCategory.toLowerCase();
    if (['passing', 'first touch', 'ball control', 'ball mastery', 'weak foot', 'crossing'].includes(sub)) {
      pillarBuckets['Ball Control & Passing']++;
    } else if (['shooting', 'finishing', 'free kicks', 'penalties', 'heading', 'striker'].includes(sub)) {
      pillarBuckets['Shooting & Finishing']++;
    } else if (['dribbling', 'individual skills', 'solo', 'winger'].includes(sub)) {
      pillarBuckets['Dribbling & 1v1']++;
    } else if (['tactical training', 'positioning', 'defender', 'midfielder', 'goalkeeper'].includes(sub)) {
      pillarBuckets['Tactical & Positioning']++;
    } else if (['speed', 'acceleration', 'agility', 'endurance'].includes(sub)) {
      pillarBuckets['Speed & Agility']++;
    } else {
      pillarBuckets['Strength & Injury Armor']++;
    }
  }

  const pillarScores = Object.entries(pillarBuckets).map(([pillar, count]) => ({
    pillar,
    completedCount: count,
    status: (count >= 3 ? 'Strong' : count >= 1 ? 'Developing' : 'Needs Focus') as
      | 'Strong'
      | 'Developing'
      | 'Needs Focus',
  }));

  // Real past 7-day breakdown
  const weekCutoff = now.getTime() - 6 * 86400000;
  const weekSessions = sessions.filter((s: TrainingSession) => new Date(s.date).getTime() >= weekCutoff);
  const minutesThisWeek = weekSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
  const avgRpe =
    weekSessions.length > 0
      ? Number(
          (
            weekSessions.reduce((acc, s) => acc + (s.difficultyRating || 0), 0) /
            weekSessions.length
          ).toFixed(1)
        )
      : null;
  const daysActiveCount = new Set(weekSessions.map((s) => s.date.slice(0, 10))).size;

  // Match recommendations against user's declared weaknesses + neglected pillars
  const weaknessTokens = (user.weaknesses || [])
    .join(' ')
    .toLowerCase()
    .split(/[\s,/]+/)
    .filter((t) => t.length > 2);

  const neglectedPillars = pillarScores
    .filter((p) => p.completedCount === 0)
    .map((p) => p.pillar);

  const scoredExercises = exercises
    .filter((ex) => !completedSet.has(ex.id))
    .map((ex) => {
      const hay = `${ex.name} ${ex.subCategory} ${ex.description} ${ex.targetedMusclesOrSkills.join(' ')}`.toLowerCase();
      let score = 0;
      for (const tok of weaknessTokens) {
        if (hay.includes(tok)) score += 3;
      }
      if (getExerciseDomain(ex) === 'Workouts' && workoutCompleted <= footballCompleted) {
        score += 1;
      }
      if (getExerciseDomain(ex) === 'Football Training' && footballCompleted <= workoutCompleted) {
        score += 1;
      }
      return { ex, score };
    })
    .sort((a, b) => b.score - a.score);

  const identifiedGaps: string[] = [];
  if (user.weaknesses && user.weaknesses.length > 0) {
    identifiedGaps.push(...user.weaknesses.slice(0, 3));
  }
  for (const p of neglectedPillars) {
    if (identifiedGaps.length < 4 && !identifiedGaps.includes(p)) {
      identifiedGaps.push(`${p} (0 completed drills)`);
    }
  }

  return {
    hasLoggedData: completedSet.size > 0 || sessions.length > 0,
    domainRatio: {
      footballCompleted,
      workoutCompleted,
    },
    pillarScores,
    identifiedGaps,
    recommendedExercises: scoredExercises.slice(0, 4).map((s) => s.ex),
    weeklySummary: {
      sessionsThisWeek: weekSessions.length,
      minutesThisWeek,
      avgRpe,
      daysActiveCount,
    },
  };
}
