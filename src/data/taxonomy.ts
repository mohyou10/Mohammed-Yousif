import { DetailedExercise } from '../types';

export type TrainingDomain = 'Workouts' | 'Football Training';

export interface CategoryTaxonomyItem {
  id: string;
  label: string;
  domain: TrainingDomain;
  filterKey: string;
  shortDesc: string;
  focusAreas: string[];
  matchSubCategories: string[];
  matchKeywords?: string[];
}

export const WORKOUT_CATEGORIES: CategoryTaxonomyItem[] = [
  {
    id: 'leg-workouts',
    label: 'Leg Workouts',
    domain: 'Workouts',
    filterKey: 'Leg Workouts',
    shortDesc: 'Nordic curls, split squats, and unilateral lower-body power for sprint braking and kicking velocity.',
    focusAreas: ['Nordic Curls', 'Split Squats', 'Calf Stiffness', 'Hamstring Armor'],
    matchSubCategories: ['Legs'],
    matchKeywords: ['nordic', 'squat', 'lunge', 'calf', 'adductor', 'hip thrust', 'rdl'],
  },
  {
    id: 'upper-body-workouts',
    label: 'Upper Body Workouts',
    domain: 'Workouts',
    filterKey: 'Upper Body Workouts',
    shortDesc: 'Shoulder, chest, back, and arm conditioning for legal shielding, aerial duels, and long throws.',
    focusAreas: ['Ball Shielding', 'Push-Ups', 'Pull Strength', 'Throw-In Power'],
    matchSubCategories: ['Arms'],
    matchKeywords: ['push-up', 'pull', 'shoulder', 'upper', 'arm', 'row', 'dip'],
  },
  {
    id: 'core-workouts',
    label: 'Core Workouts',
    domain: 'Workouts',
    filterKey: 'Core Workouts',
    shortDesc: 'Anti-rotation bracing, pelvic control, and rotational torque transfer between strides and strikes.',
    focusAreas: ['Anti-Rotation', 'Plank Control', 'Hip Stability', 'Rotational Power'],
    matchSubCategories: ['Core'],
    matchKeywords: ['plank', 'pallof', 'hollow', 'dead bug', 'core', 'russian', 'copenhagen'],
  },
  {
    id: 'strength-training',
    label: 'Strength Training',
    domain: 'Workouts',
    filterKey: 'Strength Training',
    shortDesc: 'Compound athletic force development built specifically for match contact and duel dominance.',
    focusAreas: ['Compound Force', 'Isometric Hold', 'Joint Armor', 'Duel Power'],
    matchSubCategories: ['Strength Training'],
    matchKeywords: ['strength', 'squat', 'deadlift', 'thrust', 'isometric', 'goblet'],
  },
  {
    id: 'speed',
    label: 'Speed',
    domain: 'Workouts',
    filterKey: 'Speed',
    shortDesc: 'First-step 10m drive mechanics, upright max-velocity sprinting, and flying stride frequency.',
    focusAreas: ['0-10m Burst', 'Drive Angle', 'Max Velocity', 'Stride Power'],
    matchSubCategories: ['Speed', 'Acceleration'],
    matchKeywords: ['sprint', 'acceleration', 'velocity', 'stride', 'drive'],
  },
  {
    id: 'agility',
    label: 'Agility',
    domain: 'Workouts',
    filterKey: 'Agility',
    shortDesc: 'Deceleration cuts, lateral plant mechanics, slalom footwork, and reactive directional changes.',
    focusAreas: ['Lateral Cuts', 'Quick Footwork', 'Deceleration', '5-10-5 Shuttle'],
    matchSubCategories: ['Agility'],
    matchKeywords: ['agility', 'ladder', '5-10-5', 'cutting', 't-drill', 'reactive'],
  },
  {
    id: 'endurance',
    label: 'Endurance',
    domain: 'Workouts',
    filterKey: 'Endurance',
    shortDesc: 'High-intensity interval conditioning, shuttle capacity, and 90-minute lactate tolerance.',
    focusAreas: ['HIIT Intervals', 'Box-to-Box', 'Repeat Sprint', 'Match Stamina'],
    matchSubCategories: ['Endurance'],
    matchKeywords: ['interval', 'vo2', 'shuttle', 'endurance', 'stamina', 'yo-yo', 'fartlek'],
  },
  {
    id: 'explosive-power',
    label: 'Explosive Power',
    domain: 'Workouts',
    filterKey: 'Explosive Power',
    shortDesc: 'Plyometric bounds, countermovement jumps, reactive hop stiffness, and first-stride takeoff.',
    focusAreas: ['Plyometrics', 'Broad Jumps', 'Single-Leg Hops', 'Takeoff Drive'],
    matchSubCategories: ['Explosiveness'],
    matchKeywords: ['plyo', 'jump', 'bound', 'hop', 'explosive', 'power'],
  },
  {
    id: 'flexibility',
    label: 'Flexibility',
    domain: 'Workouts',
    filterKey: 'Flexibility',
    shortDesc: '90/90 hip capsules, ankle dorsiflexion, thoracic rotation, and dynamic joint range.',
    focusAreas: ['Hip Mobility', 'Ankle Range', 'Thoracic Open', 'Balance Flow'],
    matchSubCategories: ['Mobility', 'Balance'],
    matchKeywords: ['mobility', 'stretch', 'flexibility', 'balance', 'dorsiflexion', 'thoracic'],
  },
  {
    id: 'recovery',
    label: 'Recovery',
    domain: 'Workouts',
    filterKey: 'Recovery',
    shortDesc: 'Post-match myofascial release, parasympathetic down-regulation, and low-load tissue flush.',
    focusAreas: ['Tissue Flush', 'Foam Roll', 'Breath Reset', 'Joint Unload'],
    matchSubCategories: ['Recovery'],
    matchKeywords: ['recovery', 'foam', 'flush', 'regen', 'cooldown', 'parasympathetic'],
  },
];

export const FOOTBALL_TRAINING_CATEGORIES: CategoryTaxonomyItem[] = [
  {
    id: 'dribbling',
    label: 'Dribbling',
    domain: 'Football Training',
    filterKey: 'Dribbling',
    shortDesc: 'Outside-foot glides, close cone weaves, body feints, and explosive separation cuts.',
    focusAreas: ['Cone Slalom', 'Outside-Foot Glide', 'Change of Pace', 'La Croqueta'],
    matchSubCategories: ['Dribbling', 'Ball Mastery'],
    matchKeywords: ['dribbl', 'slalom', 'feint', 'croqueta', 'weave'],
  },
  {
    id: 'shooting',
    label: 'Shooting',
    domain: 'Football Training',
    filterKey: 'Shooting',
    shortDesc: 'Knuckleball strikes, driven laces shots, curled top-corner bends, and edge-of-box power.',
    focusAreas: ['Knuckleball', 'Driven Laces', 'Curled Finesse', 'Long-Range'],
    matchSubCategories: ['Shooting'],
    matchKeywords: ['shoot', 'knuckleball', 'strike', 'shot', 'long-range', 'power'],
  },
  {
    id: 'passing',
    label: 'Passing',
    domain: 'Football Training',
    filterKey: 'Passing',
    shortDesc: 'One-touch wall rhythm, crisp inside-foot punches, weak-foot accuracy, and diagonal switches.',
    focusAreas: ['1-Touch Wall', 'Inside-Foot Punch', 'Weak-Foot Pass', 'Diagonal Switch'],
    matchSubCategories: ['Passing', 'Weak Foot'],
    matchKeywords: ['pass', 'wall', 'switch', 'through', 'weak foot'],
  },
  {
    id: 'first-touch',
    label: 'First Touch',
    domain: 'Football Training',
    filterKey: 'First Touch',
    shortDesc: 'Directional first touches away from pressure, cushion reception, and open-body half-turns.',
    focusAreas: ['Directional Touch', 'Half-Turn Open', 'Aerial Cushion', 'Under Pressure'],
    matchSubCategories: ['First Touch'],
    matchKeywords: ['first touch', 'reception', 'half-turn', 'receive'],
  },
  {
    id: 'ball-control',
    label: 'Ball Control',
    domain: 'Football Training',
    filterKey: 'Ball Control',
    shortDesc: 'Aerial ball trapping, sole mastery, ankle lock manipulation, and 360-degree tight retention.',
    focusAreas: ['Aerial Trap', 'Sole Rolls', '360 Retention', 'Juggling Control'],
    matchSubCategories: ['Ball Control'],
    matchKeywords: ['control', 'juggling', 'trap', 'cushion', 'sole'],
  },
  {
    id: 'heading',
    label: 'Heading',
    domain: 'Football Training',
    filterKey: 'Heading',
    shortDesc: 'Attacking forehead contact, defensive clearing height, and timed aerial leap mechanics.',
    focusAreas: ['Attacking Header', 'Defensive Clear', 'Timing Leap', 'Neck Bracing'],
    matchSubCategories: ['Heading'],
    matchKeywords: ['head', 'aerial'],
  },
  {
    id: 'finishing',
    label: 'Finishing',
    domain: 'Football Training',
    filterKey: 'Finishing',
    shortDesc: 'Box 1-touch composure, 1v1 goalkeeper finishes, rebounds, and 45-degree angle strikes.',
    focusAreas: ['1-Touch Box', '1v1 Keeper', 'Far-Post Tuck', 'Cutback Finish'],
    matchSubCategories: ['Finishing', 'Striker'],
    matchKeywords: ['finish', '1v1', 'striker', 'box', 'rebound'],
  },
  {
    id: 'defending',
    label: 'Defending',
    domain: 'Football Training',
    filterKey: 'Defending',
    shortDesc: 'Side-on jockeying, delaying attackers, recovery angles, and timing clean block tackles.',
    focusAreas: ['Side-On Jockey', 'Delay & Channel', 'Recovery Angle', 'Clean Tackle'],
    matchSubCategories: ['Defender'],
    matchKeywords: ['defend', 'jockey', 'tackle', 'channel', 'press'],
  },
  {
    id: 'positioning',
    label: 'Positioning',
    domain: 'Football Training',
    filterKey: 'Positioning',
    shortDesc: 'Goalkeeper angles, midfield pocket receiving, winger width, and line-height discipline.',
    focusAreas: ['Pocket Spacing', 'Width & Depth', 'Keeper Angles', 'Line Height'],
    matchSubCategories: ['Positioning', 'Midfielder', 'Winger', 'Goalkeeper'],
    matchKeywords: ['position', 'pocket', 'winger', 'midfield', 'goalkeeper', 'angle'],
  },
  {
    id: 'free-kicks',
    label: 'Free Kicks',
    domain: 'Football Training',
    filterKey: 'Free Kicks',
    shortDesc: 'Whipped top-corner bends over the wall, low under-wall drives, and knuckleball dead-ball routines.',
    focusAreas: ['Wall Whip Curl', 'Dead-Ball Stance', 'Top-Corner Aim', 'Under-Wall Drive'],
    matchSubCategories: ['Free Kicks'],
    matchKeywords: ['free kick', 'wall', 'dead-ball', 'dead ball'],
  },
  {
    id: 'penalties',
    label: 'Penalties',
    domain: 'Football Training',
    filterKey: 'Penalties',
    shortDesc: 'Calm routine anchoring, goalkeeper disguise, high-corner power, and pressure breathwork.',
    focusAreas: ['Pre-Kick Routine', 'Corner Commit', 'Keeper Read', 'Composure'],
    matchSubCategories: ['Penalties'],
    matchKeywords: ['penalty', 'penalties', 'spot kick'],
  },
  {
    id: 'crossing',
    label: 'Crossing',
    domain: 'Football Training',
    filterKey: 'Crossing',
    shortDesc: 'Whipped corridor deliveries, early lofted switches, cutbacks from byline, and spin control.',
    focusAreas: ['Whipped Corridor', 'Byline Cutback', 'Early Cross', 'Driven Low'],
    matchSubCategories: ['Crossing'],
    matchKeywords: ['cross', 'byline', 'delivery'],
  },
  {
    id: 'tactical-training',
    label: 'Tactical Training',
    domain: 'Football Training',
    filterKey: 'Tactical Training',
    shortDesc: 'Pre-touch shoulder scanning, pressing triggers, transition reactions, and third-man patterns.',
    focusAreas: ['Shoulder Scan', 'Press Triggers', '3rd-Man Runs', 'Transition IQ'],
    matchSubCategories: ['Tactical Training'],
    matchKeywords: ['scan', 'tactical', 'press', 'transition', 'awareness', 'third-man'],
  },
  {
    id: 'individual-skills',
    label: 'Individual Skills',
    domain: 'Football Training',
    filterKey: 'Individual Skills',
    shortDesc: 'Step-overs, Cruyff turns, Elastico, Matthews feints, and solo wall challenges.',
    focusAreas: ['Cruyff Turn', 'Step-Over', 'Matthews Cut', 'Solo Mastery'],
    matchSubCategories: ['Individual Skills', 'Solo', 'Partner', 'Indoor', 'Outdoor', 'No-Equipment', 'Beginner', 'Advanced'],
    matchKeywords: ['cruyff', 'step-over', 'elastico', 'skill', 'solo', 'turn', 'feint'],
  },
];

export const ALL_TAXONOMY_CATEGORIES: CategoryTaxonomyItem[] = [
  ...WORKOUT_CATEGORIES,
  ...FOOTBALL_TRAINING_CATEGORIES,
];

/**
 * Classifies an exercise cleanly into either 'Workouts' or 'Football Training'
 */
export function getExerciseDomain(ex: Pick<DetailedExercise, 'category' | 'subCategory' | 'name'>): TrainingDomain {
  const sub = (ex.subCategory || '').toLowerCase();
  const workoutSubs = new Set([
    'legs',
    'arms',
    'core',
    'speed',
    'acceleration',
    'agility',
    'endurance',
    'balance',
    'explosiveness',
    'mobility',
    'recovery',
    'strength training',
  ]);
  if (workoutSubs.has(sub)) return 'Workouts';
  if (ex.category === 'Physical') return 'Workouts';
  return 'Football Training';
}

/**
 * Checks whether an exercise belongs to a given taxonomy filter key or raw subCategory.
 */
export function matchesTaxonomyCategory(ex: DetailedExercise, selectedFilter: string): boolean {
  if (!selectedFilter || selectedFilter === 'All') return true;

  const lower = selectedFilter.toLowerCase();
  if (
    ex.category.toLowerCase() === lower ||
    ex.subCategory.toLowerCase() === lower
  ) {
    return true;
  }

  const taxItem = ALL_TAXONOMY_CATEGORIES.find(
    c => c.filterKey.toLowerCase() === lower || c.label.toLowerCase() === lower || c.id.toLowerCase() === lower
  );

  if (taxItem) {
    if (taxItem.matchSubCategories.some(s => s.toLowerCase() === ex.subCategory.toLowerCase())) {
      return true;
    }
    if (taxItem.matchKeywords && getExerciseDomain(ex) === taxItem.domain) {
      const hay = `${ex.name} ${ex.description}`.toLowerCase();
      if (taxItem.matchKeywords.some(k => hay.includes(k))) {
        return true;
      }
    }
  }

  return false;
}
