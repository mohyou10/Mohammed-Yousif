import React from 'react';
import { DetailedExercise } from '../../types';
import { getExerciseVisualSpec, TechniqueVisualType } from '../../utils/exerciseVisuals';

interface ExerciseCoverVisualProps {
  exercise: Pick<DetailedExercise, 'id' | 'name' | 'category' | 'subCategory' | 'imageUrl'>;
  className?: string;
  showCaption?: boolean;
  compact?: boolean;
}

const BallIcon: React.FC<{ cx: number; cy: number; r?: number; spin?: 'none' | 'curve' | 'knuckle' }> = ({
  cx,
  cy,
  r = 10,
  spin = 'none',
}) => (
  <g>
    <circle cx={cx} cy={cy} r={r + 4} fill="var(--accent, #ccff00)" opacity="0.22" />
    <circle cx={cx} cy={cy} r={r} fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" />
    <polygon
      points={`${cx},${cy - r * 0.45} ${cx + r * 0.42},${cy - r * 0.14} ${cx + r * 0.26},${cy + r * 0.38} ${cx - r * 0.26},${cy + r * 0.38} ${cx - r * 0.42},${cy - r * 0.14}`}
      fill="#111827"
    />
    {spin === 'knuckle' && (
      <path
        d={`M ${cx - r - 6} ${cy} Q ${cx - r - 18} ${cy - 6} ${cx - r - 30} ${cy + 4}`}
        stroke="var(--accent, #ccff00)"
        strokeWidth="2"
        strokeDasharray="3 3"
        fill="none"
      />
    )}
  </g>
);

const ConeMarker: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color = '#f97316' }) => (
  <g>
    <ellipse cx={x} cy={y + 6} rx="7" ry="2.5" fill="rgba(0,0,0,0.45)" />
    <polygon points={`${x},${y - 8} ${x - 5},${y + 5} ${x + 5},${y + 5}`} fill={color} stroke="#fff" strokeWidth="0.7" />
  </g>
);

const RenderTechniqueDiagram: React.FC<{ type: TechniqueVisualType; seed: number }> = ({ type, seed }) => {
  const offset = (seed % 5) - 2; // subtle per-exercise coordinate variation (-2 to +2)
  const targetSide = seed % 2 === 0 ? 1 : -1;

  switch (type) {
    case 'knuckleball':
      return (
        <g>
          {/* Goal frame right */}
          <rect x="295" y="28" width="80" height="124" fill="rgba(255,255,255,0.06)" stroke="#ffffff" strokeWidth="2.5" />
          <line x1="315" y1="28" x2="315" y2="152" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <line x1="335" y1="28" x2="335" y2="152" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <line x1="295" y1="68" x2="375" y2="68" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          <line x1="295" y1="112" x2="375" y2="112" stroke="rgba(255,255,255,0.18)" strokeWidth="1" />
          {/* Target top corner */}
          <circle cx="332" cy={46 + offset * 3} r="14" fill="var(--accent-soft, rgba(204,255,0,0.22))" stroke="var(--accent, #ccff00)" strokeWidth="2" strokeDasharray="4 2" />
          {/* Erratic knuckleball wave flight */}
          <path
            d={`M 75 128 C 135 ${110 - targetSide * 18}, 185 ${78 + targetSide * 22}, 235 ${62 - targetSide * 14} S 295 ${50 + offset * 3}, 330 ${46 + offset * 3}`}
            fill="none"
            stroke="var(--accent, #ccff00)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Boot contact zone */}
          <circle cx="75" cy="128" r="18" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="3 3" />
          <BallIcon cx={75} cy={128} r={10} />
          <BallIcon cx={245} cy={60 - targetSide * 8} r={8} spin="knuckle" />
        </g>
      );

    case 'free_kick_wall':
      return (
        <g>
          {/* Goal */}
          <rect x="285" y="25" width="90" height="118" fill="rgba(255,255,255,0.06)" stroke="#ffffff" strokeWidth="2.5" />
          {/* 4-player defensive wall */}
          {[0, 1, 2, 3].map(i => (
            <circle key={i} cx={192} cy={70 + i * 16} r="7" fill="#ef4444" stroke="#ffffff" strokeWidth="1.5" />
          ))}
          {/* Whipped bend path around wall into top corner */}
          <path
            d={`M 68 ${118 + offset * 2} Q 185 ${30 + offset * 2} 312 42`}
            fill="none"
            stroke="var(--accent, #ccff00)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="312" cy="42" r="12" fill="var(--accent-soft, rgba(204,255,0,0.28))" stroke="var(--accent, #ccff00)" strokeWidth="2" />
          <BallIcon cx={68} cy={118 + offset * 2} r={10} />
        </g>
      );

    case 'penalty_spot':
      return (
        <g>
          {/* Penalty box & goal */}
          <rect x="255" y="22" width="120" height="136" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          <rect x="308" y="34" width="66" height="112" fill="rgba(255,255,255,0.07)" stroke="#ffffff" strokeWidth="2.5" />
          {/* Goalkeeper */}
          <circle cx="314" cy={90 + offset * 3} r="9" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          {/* Dual placement paths */}
          <path d="M 105 90 L 322 46" stroke="var(--accent, #ccff00)" strokeWidth="3" strokeDasharray="6 3" />
          <path d="M 105 90 L 322 132" stroke="rgba(204,255,0,0.45)" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="322" cy={targetSide > 0 ? 46 : 132} r="13" fill="var(--accent-soft, rgba(204,255,0,0.28))" stroke="var(--accent, #ccff00)" strokeWidth="2" />
          {/* Penalty spot */}
          <circle cx="105" cy="90" r="3.5" fill="#ffffff" />
          <BallIcon cx={105} cy={90} r={10} />
        </g>
      );

    case 'long_range_shoot':
    case 'curved_shoot':
    case 'finishing_1v1':
      return (
        <g>
          <rect x="292" y="26" width="84" height="128" fill="rgba(255,255,255,0.06)" stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="298" cy={90 + targetSide * 12} r="8" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <path
            d={
              type === 'curved_shoot'
                ? `M 64 ${132 + offset * 2} Q 190 ${145} 325 ${48 + offset * 3}`
                : `M 55 ${105 + offset * 3} L 325 ${52 + offset * 4}`
            }
            fill="none"
            stroke="var(--accent, #ccff00)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <circle cx="325" cy={50 + offset * 3} r="13" fill="var(--accent-soft, rgba(204,255,0,0.24))" stroke="var(--accent, #ccff00)" strokeWidth="2" />
          <BallIcon cx={60} cy={type === 'curved_shoot' ? 132 + offset * 2 : 105 + offset * 3} r={10} />
        </g>
      );

    case 'inside_pass':
    case 'diagonal_switch':
    case 'crossing_whip':
      return (
        <g>
          {/* Passing gates / rebounder target */}
          <rect x="315" y={52 + offset * 4} width="12" height="72" rx="2" fill="var(--accent, #ccff00)" opacity="0.85" />
          <ConeMarker x={210} y={62} />
          <ConeMarker x={210} y={118} />
          <path
            d={
              type === 'inside_pass'
                ? `M 72 90 L 310 ${88 + offset * 4}`
                : `M 62 135 Q 195 ${38 + offset * 4} 312 68`
            }
            fill="none"
            stroke="var(--accent, #ccff00)"
            strokeWidth="3.5"
            strokeDasharray={type === 'inside_pass' ? undefined : '7 4'}
          />
          {/* Standing foot marker */}
          <ellipse cx="72" cy="112" rx="11" ry="5" fill="rgba(255,255,255,0.22)" stroke="#ffffff" strokeWidth="1.5" />
          <BallIcon cx={68} cy={type === 'inside_pass' ? 90 : 135} r={10} />
        </g>
      );

    case 'outside_dribble':
    case 'cone_slalom':
    case 'skill_turn':
      return (
        <g>
          {/* Slalom cone line */}
          {[115, 170, 225, 280].map((cx, idx) => (
            <ConeMarker key={cx} x={cx} y={90 + (idx % 2 === 0 ? -14 : 14) + offset * 2} />
          ))}
          {/* Tight S-curve outside-foot dribble path */}
          <path
            d={`M 52 92 C 88 45, 140 135, 170 72 C 200 32, 240 135, 285 68 L 348 86`}
            fill="none"
            stroke="var(--accent, #ccff00)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <BallIcon cx={58} cy={90} r={10} />
        </g>
      );

    case 'first_touch':
    case 'ball_control':
      return (
        <g>
          {/* Touch quadrant square */}
          <rect x="135" y="42" width="110" height="96" fill="rgba(204,255,0,0.06)" stroke="rgba(255,255,255,0.4)" strokeWidth="1.5" strokeDasharray="5 3" />
          {/* Incoming ball */}
          <path d="M 48 90 L 178 90" stroke="#ffffff" strokeWidth="2.5" strokeDasharray="5 4" />
          {/* Directional exit touch */}
          <path d={`M 185 90 L 298 ${52 + offset * 6}`} stroke="var(--accent, #ccff00)" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx={298} cy={52 + offset * 6} r="14" fill="var(--accent-soft, rgba(204,255,0,0.22))" stroke="var(--accent, #ccff00)" strokeWidth="2" />
          <BallIcon cx={182} cy={90} r={10} />
        </g>
      );

    case 'heading_leap':
      return (
        <g>
          {/* Aerial flight arc & goal */}
          <rect x="292" y="34" width="75" height="112" fill="rgba(255,255,255,0.06)" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M 54 135 Q 115 48 182 54" stroke="#ffffff" strokeWidth="2.2" strokeDasharray="4 4" fill="none" />
          <path d={`M 182 54 L 318 ${58 + offset * 5}`} stroke="var(--accent, #ccff00)" strokeWidth="3.5" />
          <circle cx="182" cy="84" r="11" fill="#facc15" stroke="#fff" strokeWidth="1.5" />
          <BallIcon cx={182} cy={54} r={10} />
        </g>
      );

    case 'goalkeeper_dive':
      return (
        <g>
          <rect x="30" y="34" width="320" height="28" fill="rgba(255,255,255,0.06)" stroke="#ffffff" strokeWidth="2.5" />
          {/* Dive trajectory */}
          <path d={`M 190 95 Q ${190 + targetSide * 55} 72 ${190 + targetSide * 105} 52`} stroke="var(--accent, #ccff00)" strokeWidth="3.5" fill="none" />
          <circle cx="190" cy="95" r="11" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
          <BallIcon cx={190 + targetSide * 112} cy={50} r={10} />
        </g>
      );

    case 'defend_jockey':
    case 'midfield_scan':
      return (
        <g>
          {/* Tactical vision cone / defensive channel */}
          <polygon points="150,90 275,38 275,142" fill="var(--accent-soft, rgba(204,255,0,0.14))" stroke="var(--accent, #ccff00)" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="150" cy="90" r="11" fill="var(--accent, #ccff00)" stroke="#0f172a" strokeWidth="2" />
          <circle cx="285" cy={65 + offset * 4} r="9" fill="#ef4444" stroke="#fff" strokeWidth="1.5" />
          <circle cx="285" cy={115 - offset * 4} r="9" fill="#38bdf8" stroke="#fff" strokeWidth="1.5" />
          <BallIcon cx={102} cy={90} r={9} />
        </g>
      );

    case 'nordic_curl':
    case 'split_squat':
    case 'upper_body':
    case 'core_plank':
    case 'mobility_flow':
      return (
        <g>
          {/* Gym floor grid & biomechanical angle arc */}
          <line x1="40" y1="142" x2="340" y2="142" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          {/* Joint force skeleton vectors */}
          <line x1="125" y1="140" x2="175" y2="92" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
          <line x1="175" y1="92" x2={type === 'core_plank' ? 275 : 225} y2={type === 'core_plank' ? 92 : 52 + offset * 2} stroke="var(--accent, #ccff00)" strokeWidth="6" strokeLinecap="round" />
          {/* Angle arc */}
          <path d="M 152 115 A 28 28 0 0 1 198 78" fill="none" stroke="var(--accent, #ccff00)" strokeWidth="2.5" strokeDasharray="4 2" />
          <circle cx="175" cy="92" r="7" fill="var(--accent, #ccff00)" stroke="#0f172a" strokeWidth="2" />
          <circle cx={type === 'core_plank' ? 282 : 232} cy={type === 'core_plank' ? 88 : 44 + offset * 2} r="9" fill="#ffffff" stroke="var(--accent, #ccff00)" strokeWidth="2" />
        </g>
      );

    case 'sprint_drive':
    case 'agility_cuts':
    case 'endurance_shuttle':
    case 'plyo_jump':
    default:
      return (
        <g>
          {/* Track lanes & sprint chevrons */}
          <line x1="35" y1="54" x2="345" y2="54" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <line x1="35" y1="126" x2="345" y2="126" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          <ConeMarker x={75} y={90} />
          <ConeMarker x={190} y={type === 'agility_cuts' ? 58 : 90} color="var(--accent, #ccff00)" />
          <ConeMarker x={305} y={90} />
          <path
            d={
              type === 'agility_cuts'
                ? 'M 75 90 L 190 58 L 305 112 L 348 80'
                : type === 'plyo_jump'
                ? 'M 65 118 Q 125 45 185 118 Q 245 45 305 118'
                : 'M 75 90 L 335 90'
            }
            fill="none"
            stroke="var(--accent, #ccff00)"
            strokeWidth="3.8"
            strokeLinecap="round"
          />
          <polygon points="342,90 326,82 326,98" fill="var(--accent, #ccff00)" />
        </g>
      );
  }
};

export const ExerciseCoverVisual: React.FC<ExerciseCoverVisualProps> = ({
  exercise,
  className = '',
  showCaption = true,
  compact = false,
}) => {
  const spec = getExerciseVisualSpec(exercise);
  const bgGradient =
    spec.surface === 'gym'
      ? 'linear-gradient(135deg, #131720 0%, #1d2432 100%)'
      : spec.surface === 'track'
      ? 'linear-gradient(135deg, #0c1914 0%, #152b20 100%)'
      : 'linear-gradient(135deg, #0b1f13 0%, #143621 100%)';

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      style={{ background: bgGradient }}
    >
      {/* Optional crisp real academy photo background without grayscale/invert filters */}
      {spec.photoUrl && (
        <img
          src={spec.photoUrl}
          alt={exercise.name}
          className="absolute inset-0 w-full h-full object-cover opacity-35 transition-transform duration-300 group-hover:scale-105"
        />
      )}

      {/* Subtle scrim so diagram lines stay crisp in both Light & Dark themes */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/45" />

      {/* Deterministic SVG Tactical / Biomechanical Technique Overlay */}
      <svg
        viewBox="0 0 380 180"
        className="relative z-10 w-full h-full"
        role="img"
        aria-label={`${exercise.name} technique diagram`}
      >
        {/* Subtle pitch/court boundary lines */}
        <rect
          x="16"
          y="16"
          width="348"
          height="148"
          rx="4"
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="1.2"
        />
        {spec.surface !== 'gym' && (
          <line x1="190" y1="16" x2="190" y2="164" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
        )}

        <RenderTechniqueDiagram type={spec.techniqueType} seed={spec.seed} />
      </svg>

      {showCaption && !compact && (
        <div className="absolute bottom-9 left-3 right-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          <span
            className="px-2 py-0.5 rounded-xs bg-black/80 border text-[10px] font-mono-sport font-bold truncate"
            style={{ color: 'var(--accent, #ccff00)', borderColor: 'var(--accent-border, rgba(204,255,0,0.4))' }}
          >
            {spec.contactZone}
          </span>
        </div>
      )}
    </div>
  );
};
