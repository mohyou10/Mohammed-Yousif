import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Heart,
  CheckCircle2,
  Play,
  Clock,
  Shield,
  Layers,
  Sparkles,
  AlertTriangle,
  Lightbulb,
  Check,
  Save,
  Share2,
  Target,
  Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_EXERCISES } from '../data/exercisesData';
import { VideoPlayer } from '../components/video/VideoPlayer';
import { ExerciseCoverVisual } from '../components/common/ExerciseCoverVisual';
import { getExerciseDomain } from '../data/taxonomy';
import { getExerciseVisualSpec } from '../utils/exerciseVisuals';

export const ExerciseDetailPage: React.FC = () => {
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const {
    user,
    palette,
    toggleFavoriteExercise,
    markExerciseCompleted,
    startSingleExercise,
    activeWorkout,
  } = useApp();

  const [notes, setNotes] = useState('');
  const [notesSaved, setNotesSaved] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const exercise = ALL_EXERCISES.find((e) => e.id === exerciseId) || ALL_EXERCISES[0];
  const domain = getExerciseDomain(exercise);
  const visualSpec = getExerciseVisualSpec(exercise);

  const isFavorite = user.favoriteExerciseIds?.includes(exercise.id);
  const isCompleted = user.completedExerciseIds?.includes(exercise.id);

  useEffect(() => {
    const savedNotes =
      localStorage.getItem(`prome_notes_${exercise.id}`) ||
      localStorage.getItem(`pro11_notes_${exercise.id}`) ||
      '';
    setNotes(savedNotes);
  }, [exercise.id]);

  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(`prome_notes_${exercise.id}`, notes);
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2500);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const relatedDrills = ALL_EXERCISES.filter(
    (e) => e.id !== exercise.id && (e.subCategory === exercise.subCategory || e.category === exercise.category)
  ).slice(0, 3);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-2 border-b border-theme">
        <Link
          to={`/trainings?domain=${encodeURIComponent(domain)}`}
          className="inline-flex items-center gap-2 text-xs font-mono-sport uppercase tracking-wider text-theme-muted hover:text-accent transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to {domain}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="px-3 py-1.5 rounded-xs bg-theme-card border border-theme hover:border-accent text-theme-secondary hover:text-theme-primary text-xs font-mono-sport flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {copiedLink ? <Check className="w-3.5 h-3.5 text-accent" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleFavoriteExercise(exercise.id)}
            className={`px-3 py-1.5 rounded-xs border text-xs font-mono-sport flex items-center gap-1.5 transition-colors cursor-pointer ${
              isFavorite
                ? 'bg-rose-500/15 border-rose-500 text-rose-500 font-bold'
                : 'bg-theme-card border-theme text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavorite ? 'Favorited' : 'Add to Favorites'}</span>
          </button>

          <button
            type="button"
            onClick={() => markExerciseCompleted(exercise.id)}
            className={`px-3 py-1.5 rounded-xs border text-xs font-mono-sport flex items-center gap-1.5 transition-colors cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-500 font-bold'
                : 'bg-theme-card border-theme text-theme-secondary hover:text-theme-primary'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isCompleted ? 'Completed' : 'Mark Completed'}</span>
          </button>
        </div>
      </div>

      {/* Top Visual & Overview */}
      <div className="bg-theme-card border border-theme rounded-sm p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-video w-full rounded-sm overflow-hidden border border-theme shadow-md">
              <ExerciseCoverVisual exercise={exercise} />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-mono-sport text-theme-muted gap-2">
              <span className="truncate">
                Contact: <strong className="text-theme-primary">{visualSpec.contactZone}</strong>
              </span>
              <span className="text-accent font-bold uppercase truncate">{visualSpec.keyCue}</span>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-sport">
              <span className="px-2.5 py-0.5 rounded-xs bg-accent-solid font-black uppercase">{domain}</span>
              <span className="text-theme-secondary font-bold uppercase">
                {exercise.subCategory} · {exercise.difficulty} ·{' '}
                <Clock className="w-3 h-3 text-accent inline mr-1" />
                {exercise.durationMinutes} Mins
              </span>
            </div>

            <h1 className="text-2xl lg:text-4xl font-black font-display text-theme-primary uppercase tracking-tight">
              {exercise.name}
            </h1>

            <p className="text-theme-secondary leading-relaxed text-sm lg:text-base">{exercise.description}</p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => startSingleExercise(exercise)}
                className="py-3 px-6 btn-accent font-display text-sm uppercase rounded-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{activeWorkout.isActive ? 'Resume Session' : 'Start Training'}</span>
              </button>
              <div className="text-xs font-mono-sport text-theme-muted tabular-nums">
                {exercise.sets} Sets × {exercise.reps} · {exercise.restSeconds}s Rest
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Video Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Video className="w-4 h-4 text-accent" />
            <h2 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wider">
              Instructional Video Demonstration
            </h2>
          </div>
          <div className="text-xs font-mono-sport text-accent font-bold">PLAYS DIRECTLY INSIDE PROME</div>
        </div>

        <VideoPlayer
          src1080p={exercise.videoInfo?.url1080p || exercise.videoUrl}
          src4k={exercise.videoInfo?.url4k}
          youtubeVideoId={exercise.youtubeVideoId}
          youtubeVideoUrl={exercise.youtubeVideoUrl}
          youtubeFallbackId={exercise.youtubeFallbackId}
          videoAuthor={exercise.videoAuthor}
          exerciseId={exercise.id}
          poster={exercise.imageUrl}
          title={exercise.name}
          instructions={exercise.instructions}
          tips={exercise.proTips || exercise.benefits}
          durationMinutes={exercise.durationMinutes}
        />
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 tabular-nums">
        <div className="p-4 bg-theme-card border border-theme rounded-sm">
          <div className="text-[10px] text-theme-muted uppercase font-mono-sport mb-1">Target Volume</div>
          <div className="text-base font-bold text-theme-primary font-mono-sport">
            {exercise.sets} Sets × {exercise.reps}
          </div>
          <div className="text-[10px] text-theme-muted mt-0.5">Clean execution speed</div>
        </div>

        <div className="p-4 bg-theme-card border border-theme rounded-sm">
          <div className="text-[10px] text-theme-muted uppercase font-mono-sport mb-1">Rest Interval</div>
          <div className="text-base font-bold text-accent font-mono-sport">{exercise.restSeconds} Seconds</div>
          <div className="text-[10px] text-theme-muted mt-0.5">Neuromuscular recovery</div>
        </div>

        <div className="p-4 bg-theme-card border border-theme rounded-sm">
          <div className="text-[10px] text-theme-muted uppercase font-mono-sport mb-1">Required Equipment</div>
          <div className="text-base font-bold text-theme-primary font-display truncate">{exercise.equipment}</div>
          <div className="text-[10px] text-theme-muted mt-0.5">{exercise.location}</div>
        </div>

        <div className="p-4 bg-theme-card border border-theme rounded-sm">
          <div className="text-[10px] text-theme-muted uppercase font-mono-sport mb-1">Difficulty Tier</div>
          <div className="text-base font-bold text-theme-primary font-display">
            {exercise.difficulty.toUpperCase()}
          </div>
          <div className="text-[10px] text-theme-muted mt-0.5">Recommended {exercise.durationMinutes} mins</div>
        </div>
      </div>

      {/* Instructions, Fixes, Notes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-theme pb-3">
              <Layers className="w-4 h-4 text-accent" />
              <h3 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wide">
                Step-by-Step Movement Instructions
              </h3>
            </div>

            <div className="space-y-3.5">
              {exercise.instructions.map((step, idx) => (
                <div key={idx} className="flex items-start gap-3.5 p-3.5 rounded-xs bg-theme-elevated border border-theme">
                  <div className="w-7 h-7 rounded-xs bg-accent-solid font-black font-mono-sport text-xs flex items-center justify-center shrink-0 tabular-nums">
                    {(idx + 1).toString().padStart(2, '0')}
                  </div>
                  <div className="text-theme-primary leading-relaxed pt-0.5 text-xs sm:text-sm">{step}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-theme pb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wide">
                Common Mistakes &amp; Coach Fixes
              </h3>
            </div>

            <div className="space-y-3">
              {(exercise.commonMistakes && exercise.commonMistakes.length > 0
                ? exercise.commonMistakes
                : [
                    'Collapsing the plant foot ankle upon impact',
                    'Leaning back during the strike causing ball to fly over target',
                    'Rushing the repetition before body is completely balanced',
                  ]
              ).map((mistake, idx) => (
                <div key={idx} className="p-3.5 rounded-xs bg-theme-elevated border border-amber-500/40 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-300 font-display">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                    <span>
                      MISTAKE {idx + 1}: {mistake}
                    </span>
                  </div>
                  <div className="text-xs text-theme-secondary pl-3.5 italic">
                    Coach Fix: Lock ankle joint rigid, keep chin tucked, and follow through toward target corner.
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleSaveNotes} className="bg-theme-card border border-theme p-6 rounded-sm space-y-4">
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <h3 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wide">
                Athlete Training Notes &amp; Cues
              </h3>
              {notesSaved && (
                <span className="text-xs font-mono-sport text-emerald-500 flex items-center gap-1 font-bold">
                  <Check className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
            </div>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Record personal cues (e.g., 'Plant foot 15cm beside ball', 'Reps felt sharpest on left foot')..."
              rows={3}
              className="w-full bg-theme-elevated border border-theme rounded-xs p-3 text-xs sm:text-sm text-theme-primary placeholder:text-theme-muted focus:outline-hidden focus:border-accent"
            />

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-theme-elevated border border-theme hover:border-accent text-theme-primary text-xs font-mono-sport uppercase font-bold rounded-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-accent" />
                <span>Save Notes</span>
              </button>
            </div>
          </form>
        </div>

        <div className="space-y-6">
          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-3">
            <div className="flex items-center gap-2 border-b border-theme pb-2.5">
              <Target className="w-4 h-4 text-accent" />
              <h4 className="text-xs font-bold text-theme-primary uppercase font-mono-sport">
                Targeted Muscles &amp; Skills
              </h4>
            </div>
            <div className="text-xs font-mono-sport text-theme-secondary leading-relaxed">
              {exercise.targetedMusclesOrSkills.join(' · ')}
            </div>
          </div>

          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-3">
            <div className="flex items-center gap-2 border-b border-theme pb-2.5">
              <Sparkles className="w-4 h-4 text-accent" />
              <h4 className="text-xs font-bold text-theme-primary uppercase font-mono-sport">
                Verified Football Benefits
              </h4>
            </div>
            <div className="space-y-2">
              {exercise.benefits.map((b, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-theme-secondary">
                  <Check className="w-3.5 h-3.5 text-accent shrink-0 mt-0.5" />
                  <span>{b}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-3">
            <div className="flex items-center gap-2 border-b border-theme pb-2.5">
              <Shield className="w-4 h-4 text-accent" />
              <h4 className="text-xs font-bold text-theme-primary uppercase font-mono-sport">
                Safety Protocol &amp; Biomechanics
              </h4>
            </div>
            <div className="space-y-2">
              {exercise.safetyTips.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-xs text-theme-secondary">
                  <span className="w-1.5 h-1.5 rounded-full bg-accent-solid shrink-0 mt-1.5" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-3">
            <div className="flex items-center gap-2 border-b border-theme pb-2.5">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <h4 className="text-xs font-bold text-theme-primary uppercase font-mono-sport">
                PROME Master Coach Cue
              </h4>
            </div>
            <p className="text-xs text-theme-secondary leading-relaxed italic">
              &ldquo;
              {exercise.proTips?.[0] ||
                'Quality of repetition always trumps quantity. Perform every rep with match-day pace and focus.'}
              &rdquo;
            </p>
          </div>
        </div>
      </div>

      {/* Related Drills */}
      {relatedDrills.length > 0 && (
        <div className="pt-6 border-t border-theme space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-theme-primary font-display uppercase tracking-wide">
              More {exercise.subCategory} Drills
            </h3>
            <Link
              to={`/trainings?category=${encodeURIComponent(exercise.subCategory)}`}
              className="text-xs font-mono-sport text-accent hover:underline uppercase font-bold"
            >
              View All {exercise.subCategory} →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedDrills.map((rel) => (
              <Link
                key={rel.id}
                to={`/trainings/${rel.id}`}
                className="group bg-theme-card border border-theme hover:border-accent rounded-sm overflow-hidden flex flex-col transition-all"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-black">
                  <ExerciseCoverVisual exercise={rel} />
                  <div
                    className="absolute top-2 left-2 z-20 px-2 py-0.5 rounded-xs bg-black/80 text-[10px] font-mono-sport font-bold"
                    style={{ color: palette.accent }}
                  >
                    {getExerciseDomain(rel)}
                  </div>
                  <div className="absolute top-2 right-2 z-20 px-2 py-0.5 rounded-xs bg-black/80 text-[10px] font-mono-sport text-white">
                    {rel.durationMinutes}m
                  </div>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-[10px] font-mono-sport text-theme-muted uppercase mb-1">
                      {rel.difficulty} · {rel.subCategory}
                    </div>
                    <div className="text-xs font-bold text-theme-primary font-display group-hover:text-accent transition-colors line-clamp-1">
                      {rel.name}
                    </div>
                  </div>
                  <div className="mt-2 text-[11px] font-mono-sport text-accent flex items-center justify-between font-bold">
                    <span>Open Drill</span>
                    <span>→</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
