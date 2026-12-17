import { DetailedExercise } from '../types';
import { ACADEMY_PHOTOS } from '../assets/academyAssets';

export type TechniqueVisualType =
  | 'knuckleball'
  | 'long_range_shoot'
  | 'curved_shoot'
  | 'free_kick_wall'
  | 'penalty_spot'
  | 'inside_pass'
  | 'diagonal_switch'
  | 'crossing_whip'
  | 'outside_dribble'
  | 'cone_slalom'
  | 'skill_turn'
  | 'first_touch'
  | 'ball_control'
  | 'heading_leap'
  | 'finishing_1v1'
  | 'defend_jockey'
  | 'midfield_scan'
  | 'goalkeeper_dive'
  | 'nordic_curl'
  | 'split_squat'
  | 'upper_body'
  | 'core_plank'
  | 'sprint_drive'
  | 'agility_cuts'
  | 'endurance_shuttle'
  | 'plyo_jump'
  | 'mobility_flow';

export interface ExerciseVisualSpec {
  techniqueType: TechniqueVisualType;
  surface: 'pitch' | 'box' | 'gym' | 'track';
  contactZone: string;
  keyCue: string;
  photoUrl?: string;
  accentHue: string;
  seed: number;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Resolves a deterministic, technique-accurate visual specification for ANY exercise
 * so every single drill displays its exact biomechanical / tactical execution diagram.
 */
export function getExerciseVisualSpec(ex: Pick<DetailedExercise, 'id' | 'name' | 'category' | 'subCategory'>): ExerciseVisualSpec {
  const n = ex.name.toLowerCase();
  const sub = (ex.subCategory || '').toLowerCase();
  const seed = hashString(ex.id + ':' + ex.name);

  if (sub === 'arms') {
    return {
      techniqueType: 'upper_body',
      surface: 'gym',
      contactZone: 'Upper Body Shielding Armor',
      keyCue: 'Pack shoulders down, drive explosive lockout',
      photoUrl: ACADEMY_PHOTOS.strength,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'core') {
    return {
      techniqueType: 'core_plank',
      surface: 'gym',
      contactZone: 'Anti-Rotation Trunk Brace',
      keyCue: 'Ribs stacked over pelvis, steady breathing',
      photoUrl: ACADEMY_PHOTOS.strength,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }

  if (n.includes('knuckle')) {
    return {
      techniqueType: 'knuckleball',
      surface: 'box',
      contactZone: 'Valves / Top Laces',
      keyCue: 'Lock ankle straight, zero spin strike',
      photoUrl: ACADEMY_PHOTOS.shooting,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('free kick') || sub === 'free kicks') {
    return {
      techniqueType: 'free_kick_wall',
      surface: 'box',
      contactZone: 'Wrap Instep Side',
      keyCue: 'Whip around 4-man wall toward top corner',
      photoUrl: ACADEMY_PHOTOS.shooting,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('penalty') || sub === 'penalties') {
    return {
      techniqueType: 'penalty_spot',
      surface: 'box',
      contactZone: '11m Spot · Side-Foot / Laces',
      keyCue: 'Pick corner early, steady planted hip',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('long') && (sub === 'shooting' || n.includes('shoot') || n.includes('drive'))) {
    return {
      techniqueType: 'long_range_shoot',
      surface: 'pitch',
      contactZone: 'Full Laces Through Equator',
      keyCue: '22m strike · chest slightly over ball',
      photoUrl: ACADEMY_PHOTOS.shooting,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'shooting' || n.includes('curl') || n.includes('finesse') || n.includes('volley')) {
    return {
      techniqueType: 'curved_shoot',
      surface: 'box',
      contactZone: 'Inside Instep Curve',
      keyCue: 'Wrap foot across ball toward far post',
      photoUrl: ACADEMY_PHOTOS.shooting,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'finishing' || sub === 'striker' || n.includes('finish') || n.includes('rebound') || n.includes('1v1')) {
    return {
      techniqueType: 'finishing_1v1',
      surface: 'box',
      contactZone: 'Composure Inside Box',
      keyCue: 'Open hip vs keeper, calm side-netting tuck',
      photoUrl: ACADEMY_PHOTOS.shooting,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'crossing' || n.includes('cross') || n.includes('byline')) {
    return {
      techniqueType: 'crossing_whip',
      surface: 'pitch',
      contactZone: 'Flank Whipped Instep',
      keyCue: 'Bend pace behind back four corridor',
      photoUrl: ACADEMY_PHOTOS.passing,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('switch') || n.includes('diagonal') || n.includes('ping') || n.includes('driven pass')) {
    return {
      techniqueType: 'diagonal_switch',
      surface: 'pitch',
      contactZone: 'Low Driven Instep',
      keyCue: 'Strike below midline across pitch width',
      photoUrl: ACADEMY_PHOTOS.passing,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'passing' || sub === 'weak foot' || n.includes('pass') || n.includes('wall')) {
    return {
      techniqueType: 'inside_pass',
      surface: 'pitch',
      contactZone: 'Flat Inside Foot',
      keyCue: 'Standing foot 15cm beside ball pointing at target',
      photoUrl: ACADEMY_PHOTOS.passing,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('outside') || n.includes('pinky') || n.includes('glide')) {
    return {
      techniqueType: 'outside_dribble',
      surface: 'pitch',
      contactZone: 'Outer Boot Little-Toe',
      keyCue: 'Keep ball on outside hip stride after stride',
      photoUrl: ACADEMY_PHOTOS.dribbling,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('cruyff') || n.includes('step-over') || n.includes('elastico') || n.includes('croqueta') || n.includes('turn') || sub === 'individual skills') {
    return {
      techniqueType: 'skill_turn',
      surface: 'pitch',
      contactZone: 'Body Feint + Cut',
      keyCue: 'Sell direction with shoulder, explode opposite way',
      photoUrl: ACADEMY_PHOTOS.dribbling,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'dribbling' || sub === 'ball mastery' || n.includes('cone') || n.includes('slalom')) {
    return {
      techniqueType: 'cone_slalom',
      surface: 'pitch',
      contactZone: 'Both Feet Close Touches',
      keyCue: 'Low hips, head up scanning between cones',
      photoUrl: ACADEMY_PHOTOS.dribbling,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'first touch' || n.includes('first touch') || n.includes('half-turn')) {
    return {
      techniqueType: 'first_touch',
      surface: 'pitch',
      contactZone: 'Cushion & Directional Push',
      keyCue: 'Relax ankle on contact, steer into open space',
      photoUrl: ACADEMY_PHOTOS.passing,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'ball control' || n.includes('juggl') || n.includes('trap') || n.includes('aerial cushion')) {
    return {
      techniqueType: 'ball_control',
      surface: 'pitch',
      contactZone: 'Soft Laces / Thigh / Sole',
      keyCue: 'Absorb ball momentum smoothly to ground',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'heading' || n.includes('head')) {
    return {
      techniqueType: 'heading_leap',
      surface: 'box',
      contactZone: 'Forehead Hairline Contact',
      keyCue: 'Eyes open, neck locked, snap through ball',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'goalkeeper' || n.includes('keeper') || n.includes('dive') || n.includes('save')) {
    return {
      techniqueType: 'goalkeeper_dive',
      surface: 'box',
      contactZone: 'W-Catch & Low Dive Arc',
      keyCue: 'Step forward into save angle, hands first',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'defender' || n.includes('jockey') || n.includes('tackle') || n.includes('defend')) {
    return {
      techniqueType: 'defend_jockey',
      surface: 'pitch',
      contactZone: 'Side-On Stance',
      keyCue: 'Force attacker to weak side on balls of feet',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'tactical training' || sub === 'positioning' || sub === 'midfielder' || sub === 'winger' || n.includes('scan') || n.includes('pocket')) {
    return {
      techniqueType: 'midfield_scan',
      surface: 'pitch',
      contactZone: '360° Shoulder Scan',
      keyCue: 'Check blindside before ball leaves passer foot',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (n.includes('nordic') || n.includes('rdl') || n.includes('hamstring')) {
    return {
      techniqueType: 'nordic_curl',
      surface: 'gym',
      contactZone: 'Posterior Chain Eccentric',
      keyCue: '4-second controlled lower, rigid hip line',
      photoUrl: ACADEMY_PHOTOS.strength,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'legs' || sub === 'strength training' || n.includes('squat') || n.includes('lunge') || n.includes('hip thrust')) {
    return {
      techniqueType: 'split_squat',
      surface: 'gym',
      contactZone: 'Unilateral Quad & Glute',
      keyCue: 'Vertical torso, knee tracks cleanly over toes',
      photoUrl: ACADEMY_PHOTOS.strength,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'arms' || n.includes('push-up') || n.includes('pull') || n.includes('shield')) {
    return {
      techniqueType: 'upper_body',
      surface: 'gym',
      contactZone: 'Upper Body Shielding Armor',
      keyCue: 'Pack shoulders down, drive explosive lockout',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'core' || n.includes('plank') || n.includes('pallof') || n.includes('hollow')) {
    return {
      techniqueType: 'core_plank',
      surface: 'gym',
      contactZone: 'Anti-Rotation Trunk Brace',
      keyCue: 'Ribs stacked over pelvis, steady breathing',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'speed' || sub === 'acceleration' || n.includes('sprint')) {
    return {
      techniqueType: 'sprint_drive',
      surface: 'track',
      contactZone: '45° Shin Drive Angle',
      keyCue: 'Push turf backward aggressively in first 3 steps',
      photoUrl: ACADEMY_PHOTOS.heroAcademy,
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'agility' || n.includes('agility') || n.includes('ladder') || n.includes('cutting')) {
    return {
      techniqueType: 'agility_cuts',
      surface: 'track',
      contactZone: 'Low Center Deceleration',
      keyCue: 'Drop hips on outside edge plant, snap out fast',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'endurance' || n.includes('interval') || n.includes('shuttle')) {
    return {
      techniqueType: 'endurance_shuttle',
      surface: 'track',
      contactZone: 'High-Tempo VO2 Intervals',
      keyCue: 'Consistent pace splits through late fatigue',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'explosiveness' || n.includes('plyo') || n.includes('jump') || n.includes('hop')) {
    return {
      techniqueType: 'plyo_jump',
      surface: 'track',
      contactZone: 'Reactive Elastic Takeoff',
      keyCue: 'Minimal ground contact time, soft athletic landing',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }
  if (sub === 'mobility' || sub === 'balance' || sub === 'recovery' || n.includes('stretch') || n.includes('mobility') || n.includes('recovery') || n.includes('foam')) {
    return {
      techniqueType: 'mobility_flow',
      surface: 'gym',
      contactZone: sub === 'recovery' ? 'Parasympathetic Tissue Reset' : 'Hip & Ankle Joint Range',
      keyCue: sub === 'recovery' ? 'Slow nasal exhale, gentle 5/10 tissue flush' : 'Smooth controlled range without forcing pain',
      accentHue: 'var(--accent, #ccff00)',
      seed,
    };
  }

  return {
    techniqueType: 'inside_pass',
    surface: 'pitch',
    contactZone: 'Clean Ball Mechanics',
    keyCue: 'Match-speed focus on every touch',
    photoUrl: ACADEMY_PHOTOS.passing,
    accentHue: 'var(--accent, #ccff00)',
    seed,
  };
}
