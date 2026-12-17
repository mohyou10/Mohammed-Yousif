import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { enforceScheduleRestAndSafety, computeSkillAssessment } from './trainingIntelligence.js';
import { ALL_EXERCISES } from '../data/exercisesData.js';

describe('PROME Training Intelligence & Safety', () => {
  test('never returns a 7-day overload schedule without at least one Recovery day', () => {
    const overloadedWeek = [
      { day: 'Mon', type: 'Technical', title: 'Passing', durationMinutes: 60, focus: 'Passing' },
      { day: 'Tue', type: 'Physical', title: 'Speed', durationMinutes: 60, focus: 'Sprint' },
      { day: 'Wed', type: 'Technical', title: 'Shooting', durationMinutes: 60, focus: 'Power' },
      { day: 'Thu', type: 'Physical', title: 'Legs', durationMinutes: 60, focus: 'Nordic' },
      { day: 'Fri', type: 'Tactical', title: 'Scanning', durationMinutes: 60, focus: 'IQ' },
      { day: 'Sat', type: 'Match Prep', title: 'Match', durationMinutes: 90, focus: 'Game' },
      { day: 'Sun', type: 'Physical', title: 'Extra HIIT', durationMinutes: 150, focus: 'Endurance' },
    ];

    const safe = enforceScheduleRestAndSafety(overloadedWeek, 5);
    const recoveryDays = safe.filter((d) => d.type === 'Recovery');
    assert.ok(recoveryDays.length >= 2, 'Should inject recovery days when 5 training days requested');
    assert.ok(
      safe.every((d) => d.durationMinutes <= 105),
      'Excessive single-session duration must be capped safely'
    );
  });

  test('computes honest zero-fake-data weekly and pillar metrics from real user records', () => {
    const emptyAssessment = computeSkillAssessment(
      {
        weaknesses: ['Weak Foot Finishing'],
        completedExerciseIds: [],
        sessions: [],
        personalRecords: { jugglingRecord: 0, sprintTime30m: null, wallPasses60s: 0, beepTestLevel: null },
      },
      ALL_EXERCISES
    );

    assert.equal(emptyAssessment.hasLoggedData, false);
    assert.equal(emptyAssessment.weeklySummary.minutesThisWeek, 0);
    assert.equal(emptyAssessment.weeklySummary.avgRpe, null);
    assert.ok(emptyAssessment.recommendedExercises.length === 4);

    const activeAssessment = computeSkillAssessment(
      {
        weaknesses: ['Weak Foot Finishing'],
        completedExerciseIds: ['tech-shoot-knuckle', 'phys-leg-1'],
        sessions: [
          {
            id: 's1',
            date: new Date().toISOString(),
            title: 'Finishing Lab',
            type: 'Technical',
            durationMinutes: 45,
            difficultyRating: 8,
            exercises: [],
          },
        ],
        personalRecords: { jugglingRecord: 50, sprintTime30m: null, wallPasses60s: 40, beepTestLevel: null },
      },
      ALL_EXERCISES
    );

    assert.equal(activeAssessment.hasLoggedData, true);
    assert.equal(activeAssessment.domainRatio.footballCompleted, 1);
    assert.equal(activeAssessment.domainRatio.workoutCompleted, 1);
    assert.equal(activeAssessment.weeklySummary.minutesThisWeek, 45);
    assert.equal(activeAssessment.weeklySummary.avgRpe, 8);
  });
});
