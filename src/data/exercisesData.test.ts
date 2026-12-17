import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  ALL_EXERCISES,
  getVideoKeyForExercise,
  getCoverImageForExercise,
} from './exercisesData.js';
import {
  WORKOUT_CATEGORIES,
  FOOTBALL_TRAINING_CATEGORIES,
  getExerciseDomain,
  matchesTaxonomyCategory,
} from './taxonomy.js';
import { getExerciseVisualSpec } from '../utils/exerciseVisuals.js';
import { extractYouTubeId } from '../utils/youtube.js';

test('PROME exercise library has 170+ unique drills including flagship specialties', () => {
  assert.ok(
    ALL_EXERCISES.length >= 170,
    `Expected at least 170 exercises, found ${ALL_EXERCISES.length}`
  );
  const ids = new Set(ALL_EXERCISES.map((e) => e.id));
  assert.equal(ids.size, ALL_EXERCISES.length, 'All exercise IDs must be unique');
});

test('100% of exercises have valid cover image assets with zero broken 404 URLs', () => {
  const brokenUrls = new Set<string>();
  const missingLocal = new Set<string>();

  for (const ex of ALL_EXERCISES) {
    const img = ex.coverImage || ex.imageUrl;
    if (!img) {
      brokenUrls.add(ex.id);
      continue;
    }
    if (img.includes('photo-1508098682722')) {
      brokenUrls.add(ex.id);
    }
    if (img.startsWith('/')) {
      const diskPath = path.resolve(process.cwd(), 'public', img.replace(/^\/+/, ''));
      if (!fs.existsSync(diskPath)) {
        missingLocal.add(`${ex.id}:${img}`);
      }
    }
  }

  assert.equal(brokenUrls.size, 0, `Broken cover URLs detected: ${Array.from(brokenUrls).join(', ')}`);
  assert.equal(missingLocal.size, 0, `Missing local cover images: ${Array.from(missingLocal).join(', ')}`);
});

test('100% of exercises have valid YouTube tutorial IDs and fallback IDs', () => {
  const missingYoutube: string[] = [];
  for (const ex of ALL_EXERCISES) {
    const id = ex.youtubeVideoId || extractYouTubeId(ex.youtubeVideoUrl || ex.videoUrl || '');
    if (!id || !/^[a-zA-Z0-9_-]{11}$/.test(id)) {
      missingYoutube.push(ex.id);
    }
  }
  assert.equal(missingYoutube.length, 0, `Exercises missing valid YouTube ID: ${missingYoutube.join(', ')}`);
});

test('Workouts and Football Training domains are clearly separated', () => {
  assert.equal(WORKOUT_CATEGORIES.length, 10);
  assert.equal(FOOTBALL_TRAINING_CATEGORIES.length, 14);

  const workoutEx = ALL_EXERCISES.find((e) => e.id === 'phys-leg-1');
  const footballEx = ALL_EXERCISES.find((e) => e.id === 'tech-shoot-knuckle');
  const recoveryEx = ALL_EXERCISES.find((e) => e.id === 'phys-rec-flush');

  assert.ok(workoutEx, 'Expected leg workout exercise phys-leg-1');
  assert.ok(footballEx, 'Expected specialty drill tech-shoot-knuckle');
  assert.ok(recoveryEx, 'Expected recovery workout exercise phys-rec-flush');
  assert.equal(getExerciseDomain(workoutEx!), 'Workouts');
  assert.equal(getExerciseDomain(recoveryEx!), 'Workouts');
  assert.equal(getExerciseDomain(footballEx!), 'Football Training');

  for (const wc of WORKOUT_CATEGORIES) {
    const matched = ALL_EXERCISES.filter((e) => matchesTaxonomyCategory(e, wc.filterKey));
    assert.ok(matched.length >= 1, `Expected >= 1 workout drill for ${wc.label}`);
  }

  for (const fc of FOOTBALL_TRAINING_CATEGORIES) {
    const matched = ALL_EXERCISES.filter((e) => matchesTaxonomyCategory(e, fc.filterKey));
    assert.ok(matched.length >= 1, `Expected >= 1 football drill for ${fc.label}`);
  }

  const withKidsDesc = ALL_EXERCISES.filter((e) => 'kidsDescription' in e && Boolean((e as any).kidsDescription));
  assert.equal(withKidsDesc.length, 0, 'Expected zero kidsDescription fields in modernized dataset');
});

test('Unique biomechanical/tactical visual specs differentiate distinct skills', () => {
  const knuckle = getExerciseVisualSpec({
    id: 'tech-shoot-knuckle',
    name: 'Knuckleball Long-Range Power Strike',
    category: 'Technical',
    subCategory: 'Shooting',
  });
  const outsideDribble = getExerciseVisualSpec({
    id: 'tech-drib-outside',
    name: 'Outside-Foot Close-Control Cone Weave',
    category: 'Technical',
    subCategory: 'Dribbling',
  });
  const insidePass = getExerciseVisualSpec({
    id: 'tech-pass-inside',
    name: 'Inside-Foot Wall Pass & Open Hip Receive',
    category: 'Technical',
    subCategory: 'Passing',
  });
  const nordic = getExerciseVisualSpec({
    id: 'phys-leg-1',
    name: 'Nordic Hamstring Eccentric Control',
    category: 'Physical',
    subCategory: 'Legs',
  });

  assert.equal(knuckle.techniqueType, 'knuckleball');
  assert.equal(outsideDribble.techniqueType, 'outside_dribble');
  assert.equal(insidePass.techniqueType, 'inside_pass');
  assert.equal(nordic.techniqueType, 'nordic_curl');

  const types = new Set([
    knuckle.techniqueType,
    outsideDribble.techniqueType,
    insidePass.techniqueType,
    nordic.techniqueType,
  ]);
  assert.equal(types.size, 4, 'Distinct skills must map to distinct visual diagram types');
});

test('getVideoKeyForExercise & getCoverImageForExercise map properly without broken URLs', () => {
  assert.equal(getVideoKeyForExercise({ name: 'Henry Far-Post Finish', subCategory: 'Finishing' }), 'finishing');
  assert.equal(getVideoKeyForExercise({ name: 'Wall Pass Rhythm', subCategory: 'Passing' }), 'passing');
  const img = getCoverImageForExercise({ name: 'Speed Sprint Drill', subCategory: 'Speed' });
  assert.ok(img.startsWith('/images/academy/'), `Expected local /images/academy/ path, got ${img}`);
});
