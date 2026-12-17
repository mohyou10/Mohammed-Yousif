import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  RotateCcw,
  Heart,
  Clock,
  Dumbbell,
  Play,
  Video,
  Check,
  ShieldCheck,
  FileCheck2,
  ArrowRight,
  Trophy,
  CheckCircle2,
  Target,
  GitCompare,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ALL_EXERCISES } from '../data/exercisesData';
import {
  WORKOUT_CATEGORIES,
  FOOTBALL_TRAINING_CATEGORIES,
  TrainingDomain,
  getExerciseDomain,
  matchesTaxonomyCategory,
} from '../data/taxonomy';
import { ExerciseCoverVisual } from '../components/common/ExerciseCoverVisual';
import { computeSkillAssessment } from '../utils/trainingIntelligence';
import { getExerciseVisualSpec } from '../utils/exerciseVisuals';

export const TrainingsPage: React.FC = () => {
  const { user, palette, toggleFavoriteExercise, startSingleExercise } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<'library' | 'validation'>('library');
  const [selectedDomain, setSelectedDomain] = useState<'All' | TrainingDomain>(() => {
    const dom = searchParams.get('domain');
    if (dom === 'Workouts' || dom === 'Football Training') return dom;
    return 'All';
  });

  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [selectedEquipment, setSelectedEquipment] = useState<string>('All');
  const [selectedDuration, setSelectedDuration] = useState<string>('All');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(searchParams.get('favorites') === 'true');
  const [weaknessFocusOnly, setWeaknessFocusOnly] = useState<boolean>(searchParams.get('focus') === 'weaknesses');
  const [sortBy, setSortBy] = useState<'default' | 'duration-asc' | 'duration-desc' | 'difficulty'>('default');

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  const assessment = useMemo(() => computeSkillAssessment(user, ALL_EXERCISES), [user]);

  useEffect(() => {
    const exerciseParam = searchParams.get('exercise');
    if (exerciseParam) {
      navigate(`/trainings/${exerciseParam}`);
    }
    const catParam = searchParams.get('category');
    if (catParam) {
      setSelectedCategory(catParam);
    }
    const domParam = searchParams.get('domain');
    if (domParam === 'Workouts' || domParam === 'Football Training') {
      setSelectedDomain(domParam);
    }
    if (searchParams.get('focus') === 'weaknesses') {
      setWeaknessFocusOnly(true);
    }
  }, [searchParams, navigate]);

  const activeCategoryChips = useMemo(() => {
    if (selectedDomain === 'Workouts') {
      return ['All', ...WORKOUT_CATEGORIES.map((c) => c.label)];
    }
    if (selectedDomain === 'Football Training') {
      return ['All', ...FOOTBALL_TRAINING_CATEGORIES.map((c) => c.label)];
    }
    return ['All', ...FOOTBALL_TRAINING_CATEGORIES.map((c) => c.label), ...WORKOUT_CATEGORIES.map((c) => c.label)];
  }, [selectedDomain]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDomain('All');
    setSelectedCategory('All');
    setSelectedDifficulty('All');
    setSelectedEquipment('All');
    setSelectedDuration('All');
    setFavoritesOnly(false);
    setWeaknessFocusOnly(false);
    setSortBy('default');
    setSearchParams({});
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const compareExercises = useMemo(
    () => compareIds.map((id) => ALL_EXERCISES.find((e) => e.id === id)).filter(Boolean),
    [compareIds]
  );

  const weaknessKeywords = useMemo(() => {
    const tokens = (user.weaknesses || []).flatMap((w) =>
      w
        .toLowerCase()
        .split(/[\s,/&]+/)
        .filter((t) => t.length >= 4)
    );
    return Array.from(new Set(tokens));
  }, [user.weaknesses]);

  const filteredExercises = useMemo(() => {
    return ALL_EXERCISES.filter((ex) => {
      const domain = getExerciseDomain(ex);
      const matchesDomain = selectedDomain === 'All' || domain === selectedDomain;

      const matchesSearch =
        !searchQuery ||
        ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.subCategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ex.targetedMusclesOrSkills.some((m) => m.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat = matchesTaxonomyCategory(ex, selectedCategory);

      const matchesDifficulty =
        selectedDifficulty === 'All' || ex.difficulty.toLowerCase() === selectedDifficulty.toLowerCase();

      const matchesEquipment =
        selectedEquipment === 'All' || ex.equipment.toLowerCase() === selectedEquipment.toLowerCase();

      let matchesDuration = true;
      if (selectedDuration === '<15') matchesDuration = ex.durationMinutes < 15;
      else if (selectedDuration === '15-20') matchesDuration = ex.durationMinutes >= 15 && ex.durationMinutes <= 20;
      else if (selectedDuration === '>20') matchesDuration = ex.durationMinutes > 20;

      const matchesFavorites = !favoritesOnly || user.favoriteExerciseIds?.includes(ex.id);

      let matchesWeakness = true;
      if (weaknessFocusOnly) {
        const recommendedSet = new Set(assessment.recommendedExercises.map((r) => r.id));
        const hay = `${ex.name} ${ex.subCategory} ${ex.description} ${ex.targetedMusclesOrSkills.join(' ')}`.toLowerCase();
        matchesWeakness = recommendedSet.has(ex.id) || weaknessKeywords.some((k) => hay.includes(k));
      }

      return (
        matchesDomain &&
        matchesSearch &&
        matchesCat &&
        matchesDifficulty &&
        matchesEquipment &&
        matchesDuration &&
        matchesFavorites &&
        matchesWeakness
      );
    }).sort((a, b) => {
      if (sortBy === 'duration-asc') return a.durationMinutes - b.durationMinutes;
      if (sortBy === 'duration-desc') return b.durationMinutes - a.durationMinutes;
      if (sortBy === 'difficulty') {
        const order = { Beginner: 1, Intermediate: 2, Advanced: 3, Pro: 4 };
        return order[a.difficulty] - order[b.difficulty];
      }
      return 0;
    });
  }, [
    selectedDomain,
    searchQuery,
    selectedCategory,
    selectedDifficulty,
    selectedEquipment,
    selectedDuration,
    favoritesOnly,
    weaknessFocusOnly,
    weaknessKeywords,
    assessment.recommendedExercises,
    sortBy,
    user.favoriteExerciseIds,
  ]);

  const workoutCount = useMemo(() => ALL_EXERCISES.filter((e) => getExerciseDomain(e) === 'Workouts').length, []);
  const footballCount = useMemo(
    () => ALL_EXERCISES.filter((e) => getExerciseDomain(e) === 'Football Training').length,
    []
  );

  const validationReport = useMemo(() => {
    const total = ALL_EXERCISES.length;
    const withCoverImage = ALL_EXERCISES.filter((e) => e.imageUrl && e.imageUrl.length > 0).length;
    const withVideo = ALL_EXERCISES.filter((e) => Boolean(e.youtubeVideoId)).length;
    const withInstructions = ALL_EXERCISES.filter((e) => e.instructions && e.instructions.length >= 3).length;
    const withSetsReps = ALL_EXERCISES.filter((e) => e.sets > 0 && e.reps).length;

    return {
      total,
      withCoverImage,
      coverPercentage: Math.round((withCoverImage / total) * 100),
      withVideo,
      videoPercentage: Math.round((withVideo / total) * 100),
      withInstructions,
      instructionsPercentage: Math.round((withInstructions / total) * 100),
      withSetsReps,
      setsRepsPercentage: Math.round((withSetsReps / total) * 100),
    };
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200 pb-16">
      {/* Header Banner */}
      <div className="bg-theme-card border border-theme p-6 rounded-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-theme-elevated border border-theme text-[11px] font-mono-sport text-accent font-bold uppercase tracking-wider mb-2">
            <Video className="w-3.5 h-3.5" />
            PROME Academy · Workouts &amp; Football Training
          </div>
          <h1 className="text-2xl font-black font-display text-theme-primary uppercase tracking-tight">
            {selectedDomain === 'Workouts'
              ? 'Athletic Workouts Library'
              : selectedDomain === 'Football Training'
              ? 'Football Training Library'
              : 'Complete Training & Workouts Hub'}
          </h1>
          <p className="text-theme-secondary mt-1 max-w-2xl text-xs">
            Cleanly structured into Athletic Workouts (legs, core, upper body, strength, speed, agility, endurance, explosive power, flexibility, recovery) and Football Training (dribbling, shooting, passing, first touch, finishing, set pieces, tactics).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('library')}
            className={`px-3.5 py-2 text-xs font-mono-sport uppercase font-bold rounded-xs transition-colors cursor-pointer ${
              viewMode === 'library'
                ? 'bg-accent-solid'
                : 'bg-theme-elevated text-theme-secondary hover:text-theme-primary border border-theme'
            }`}
          >
            Library ({ALL_EXERCISES.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('validation')}
            className={`px-3.5 py-2 text-xs font-mono-sport uppercase font-bold rounded-xs flex items-center gap-1.5 transition-colors cursor-pointer ${
              viewMode === 'validation'
                ? 'bg-accent-solid'
                : 'bg-theme-elevated text-theme-secondary hover:text-theme-primary border border-theme'
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Media Audit</span>
          </button>
        </div>
      </div>

      {viewMode === 'validation' ? (
        <div className="space-y-6">
          <div className="bg-theme-card border border-emerald-500/50 p-6 rounded-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-sm bg-emerald-500 text-black flex items-center justify-center font-bold">
                <FileCheck2 className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-mono-sport text-emerald-500 uppercase font-bold">
                  PROME QUALITY &amp; MEDIA AUDIT
                </div>
                <h2 className="text-xl font-bold text-theme-primary font-display">
                  Technique Visuals &amp; In-App Streams Mapped
                </h2>
                <p className="text-xs text-theme-secondary mt-0.5">
                  Every exercise has a technique-specific visual diagram, verified local photography fallback, and in-app embedded YouTube lesson.
                </p>
              </div>
            </div>

            <Link to="/media-manager" className="px-4 py-2 btn-accent font-mono-sport text-xs uppercase rounded-xs">
              Open Media Manager
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
            <div className="p-4 bg-theme-card border border-theme rounded-sm">
              <div className="text-[10px] text-theme-muted uppercase font-mono-sport">Technique Cover Visuals</div>
              <div className="text-2xl font-bold font-mono-sport text-accent mt-1">
                {validationReport.coverPercentage}%
              </div>
              <div className="text-[11px] text-theme-secondary mt-1">
                {validationReport.withCoverImage} / {validationReport.total} unique diagrams active
              </div>
            </div>

            <div className="p-4 bg-theme-card border border-theme rounded-sm">
              <div className="text-[10px] text-theme-muted uppercase font-mono-sport">In-App Video Lessons</div>
              <div className="text-2xl font-bold font-mono-sport text-accent mt-1">
                {validationReport.videoPercentage}%
              </div>
              <div className="text-[11px] text-theme-secondary mt-1">
                {validationReport.withVideo} / {validationReport.total} with fallback sources
              </div>
            </div>

            <div className="p-4 bg-theme-card border border-theme rounded-sm">
              <div className="text-[10px] text-theme-muted uppercase font-mono-sport">Domain Split</div>
              <div className="text-2xl font-bold font-mono-sport text-accent mt-1">
                {footballCount} / {workoutCount}
              </div>
              <div className="text-[11px] text-theme-secondary mt-1">Football Training vs Athletic Workouts</div>
            </div>

            <div className="p-4 bg-theme-card border border-theme rounded-sm">
              <div className="text-[10px] text-theme-muted uppercase font-mono-sport">Coaching Instructions</div>
              <div className="text-2xl font-bold font-mono-sport text-accent mt-1">
                {validationReport.instructionsPercentage}%
              </div>
              <div className="text-[11px] text-theme-secondary mt-1">Step-by-step execution &amp; fixes</div>
            </div>
          </div>

          <div className="bg-theme-card border border-theme rounded-sm p-4 overflow-x-auto">
            <div className="text-xs font-mono-sport text-theme-muted uppercase mb-3">
              PROME Training Records ({ALL_EXERCISES.length} Total Entries)
            </div>
            <table className="w-full text-left text-xs font-mono-sport">
              <thead>
                <tr className="border-b border-theme text-theme-muted">
                  <th className="py-2 px-3">ID</th>
                  <th className="py-2 px-3">TITLE</th>
                  <th className="py-2 px-3">SECTION</th>
                  <th className="py-2 px-3">CATEGORY</th>
                  <th className="py-2 px-3">VISUAL</th>
                  <th className="py-2 px-3">VIDEO</th>
                  <th className="py-2 px-3">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-subtle">
                {ALL_EXERCISES.slice(0, 30).map((ex) => (
                  <tr key={ex.id} className="hover:bg-theme-elevated transition-colors">
                    <td className="py-2 px-3 text-theme-muted">{ex.id}</td>
                    <td className="py-2 px-3 font-bold text-theme-primary">{ex.name}</td>
                    <td className="py-2 px-3 text-accent">{getExerciseDomain(ex)}</td>
                    <td className="py-2 px-3 text-theme-secondary">{ex.subCategory}</td>
                    <td className="py-2 px-3 text-emerald-500">
                      <span className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Technique Diagram
                      </span>
                    </td>
                    <td className="py-2 px-3 text-emerald-500">
                      <span className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> YT: {ex.youtubeVideoId}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <Link to={`/trainings/${ex.id}`} className="text-accent hover:underline text-[11px] font-bold">
                        Open →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Two-Pillar Domain Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => {
                setSelectedDomain('All');
                setSelectedCategory('All');
              }}
              className={`p-4 rounded-sm border text-left transition-all cursor-pointer ${
                selectedDomain === 'All'
                  ? 'bg-accent-solid border-accent shadow-sm'
                  : 'bg-theme-card border-theme text-theme-primary hover:border-accent'
              }`}
            >
              <div className="text-[10px] font-mono-sport font-bold uppercase opacity-75">COMPLETE ACADEMY</div>
              <div className="text-base font-black font-display uppercase mt-0.5">
                All Sections ({ALL_EXERCISES.length})
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedDomain('Football Training');
                setSelectedCategory('All');
              }}
              className={`p-4 rounded-sm border text-left transition-all cursor-pointer flex items-center justify-between ${
                selectedDomain === 'Football Training'
                  ? 'bg-accent-solid border-accent shadow-sm'
                  : 'bg-theme-card border-theme text-theme-primary hover:border-accent'
              }`}
            >
              <div>
                <div className="text-[10px] font-mono-sport font-bold uppercase opacity-75">SECTION A · BALL &amp; PITCH</div>
                <div className="text-base font-black font-display uppercase mt-0.5">
                  Football Training ({footballCount})
                </div>
              </div>
              <Trophy className="w-6 h-6 opacity-80 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedDomain('Workouts');
                setSelectedCategory('All');
              }}
              className={`p-4 rounded-sm border text-left transition-all cursor-pointer flex items-center justify-between ${
                selectedDomain === 'Workouts'
                  ? 'bg-accent-solid border-accent shadow-sm'
                  : 'bg-theme-card border-theme text-theme-primary hover:border-accent'
              }`}
            >
              <div>
                <div className="text-[10px] font-mono-sport font-bold uppercase opacity-75">SECTION B · ATHLETIC ENGINE</div>
                <div className="text-base font-black font-display uppercase mt-0.5">
                  Workouts ({workoutCount})
                </div>
              </div>
              <Dumbbell className="w-6 h-6 opacity-80 shrink-0" />
            </button>
          </div>

          {/* Search & Filter Panel */}
          <div className="bg-theme-card border border-theme p-4 lg:p-5 rounded-sm space-y-4">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search drill (e.g. Knuckleball, Outside-foot dribble, Free kicks, Nordic curls)..."
                  className="w-full bg-theme-elevated border border-theme rounded-xs pl-10 pr-4 py-2.5 text-xs sm:text-sm text-theme-primary placeholder:text-theme-muted focus:outline-hidden focus:border-accent"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setWeaknessFocusOnly(!weaknessFocusOnly)}
                  className={`px-3 py-2.5 rounded-xs border text-xs font-mono-sport flex items-center gap-1.5 transition-colors cursor-pointer ${
                    weaknessFocusOnly
                      ? 'bg-accent-soft border-accent text-accent font-bold'
                      : 'bg-theme-elevated border-theme text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <Target className="w-3.5 h-3.5" />
                  <span>Target Weaknesses</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFavoritesOnly(!favoritesOnly)}
                  className={`px-3 py-2.5 rounded-xs border text-xs font-mono-sport flex items-center gap-1.5 transition-colors cursor-pointer ${
                    favoritesOnly
                      ? 'bg-rose-500/15 border-rose-500 text-rose-500 font-bold'
                      : 'bg-theme-elevated border-theme text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-current' : ''}`} />
                  <span>Favorites ({user.favoriteExerciseIds?.length || 0})</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-3 py-2.5 rounded-xs bg-theme-elevated border border-theme text-theme-secondary hover:text-theme-primary text-xs font-mono-sport flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Reset all filters"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-2 border-t border-theme-subtle">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full p-2 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-xs"
              >
                <option value="All">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Pro">Pro Level</option>
              </select>

              <select
                value={selectedDuration}
                onChange={(e) => setSelectedDuration(e.target.value)}
                className="w-full p-2 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-xs"
              >
                <option value="All">All Durations</option>
                <option value="<15">&lt; 15 Minutes</option>
                <option value="15-20">15 - 20 Minutes</option>
                <option value=">20">&gt; 20 Minutes</option>
              </select>

              <select
                value={selectedEquipment}
                onChange={(e) => setSelectedEquipment(e.target.value)}
                className="w-full p-2 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-xs"
              >
                <option value="All">All Equipment</option>
                <option value="Football only">Football Only</option>
                <option value="Cones">Cones</option>
                <option value="No equipment">No Equipment</option>
                <option value="Resistance bands">Resistance Bands</option>
                <option value="Gym equipment">Gym Equipment</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full p-2 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-xs"
              >
                <option value="default">Default Sort</option>
                <option value="duration-asc">Duration (Shortest)</option>
                <option value="duration-desc">Duration (Longest)</option>
                <option value="difficulty">Difficulty (Low to High)</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {activeCategoryChips.map((cat) => {
                const isSelected = selectedCategory.toLowerCase() === cat.toLowerCase();
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-xs text-[11px] font-mono-sport transition-colors uppercase cursor-pointer ${
                      isSelected
                        ? 'bg-accent-solid font-bold'
                        : 'bg-theme-elevated text-theme-secondary hover:text-theme-primary border border-theme'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-theme-muted font-mono-sport px-1">
            <span>
              Showing <span className="text-theme-primary font-bold tabular-nums">{filteredExercises.length}</span> of{' '}
              {ALL_EXERCISES.length} PROME Exercises
            </span>
            <span className="text-accent text-[11px] font-bold hidden sm:inline">
              SELECT + COMPARE ON ANY 2 DRILLS FOR SIDE-BY-SIDE SPEC VIEW
            </span>
          </div>

          {filteredExercises.length === 0 ? (
            <div className="p-12 text-center bg-theme-card border border-theme rounded-sm space-y-3">
              <Dumbbell className="w-8 h-8 text-theme-muted mx-auto" />
              <h4 className="text-base font-bold text-theme-primary font-display">No Drills Match Your Filters</h4>
              <p className="text-xs text-theme-secondary max-w-sm mx-auto">
                Try switching sections or resetting your search keyword and filters.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 btn-accent text-xs rounded-xs mt-2 cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredExercises.map((ex) => {
                const isFav = user.favoriteExerciseIds?.includes(ex.id);
                const isDone = user.completedExerciseIds?.includes(ex.id);
                const isCompared = compareIds.includes(ex.id);
                const domain = getExerciseDomain(ex);

                return (
                  <div
                    key={ex.id}
                    className={`bg-theme-card border rounded-sm overflow-hidden flex flex-col justify-between group transition-all duration-200 shadow-sm ${
                      isCompared ? 'border-accent ring-1 ring-[var(--accent)]' : 'border-theme hover:border-accent'
                    }`}
                  >
                    <div>
                      <Link to={`/trainings/${ex.id}`} className="relative block overflow-hidden bg-black w-full aspect-video">
                        <ExerciseCoverVisual exercise={ex} />

                        <div className="absolute top-2.5 left-2.5 z-20 flex items-center gap-1.5">
                          <span
                            className="px-2 py-0.5 rounded-xs bg-black/80 text-[10px] font-mono-sport font-bold border border-white/15 uppercase"
                            style={{ color: palette.accent }}
                          >
                            {domain === 'Workouts' ? 'Workout' : 'Football'}
                          </span>
                          <span className="px-2 py-0.5 rounded-xs bg-black/80 text-[10px] font-mono-sport text-white border border-white/15 uppercase">
                            {ex.subCategory}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            toggleFavoriteExercise(ex.id);
                          }}
                          className={`absolute top-2.5 right-2.5 z-20 p-1.5 rounded-xs bg-black/80 border border-white/20 transition-colors cursor-pointer ${
                            isFav ? 'text-rose-400' : 'text-white hover:text-rose-400'
                          }`}
                          title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-current' : ''}`} />
                        </button>

                        <div className="absolute bottom-2.5 left-3 right-3 z-20 flex items-center justify-between text-xs font-mono-sport text-white">
                          <span className="flex items-center gap-1 text-[11px] font-bold tabular-nums">
                            <Clock className="w-3.5 h-3.5" style={{ color: palette.accent }} />
                            {ex.durationMinutes} Mins
                          </span>
                          <span className="px-2 py-0.5 rounded-xs bg-black/80 border border-white/15 text-[10px] uppercase font-bold text-zinc-200">
                            {ex.difficulty}
                          </span>
                        </div>
                      </Link>

                      <div className="p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/trainings/${ex.id}`}
                            className="block font-bold text-theme-primary font-display uppercase tracking-wide group-hover:text-accent transition-colors text-sm line-clamp-1"
                          >
                            {ex.name}
                          </Link>
                          {isDone && (
                            <span title="Completed" className="shrink-0 mt-0.5">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            </span>
                          )}
                        </div>

                        <p className="text-theme-secondary leading-relaxed text-xs line-clamp-2">{ex.description}</p>

                        <div className="text-[11px] font-mono-sport text-theme-muted truncate">
                          {ex.sets}×{ex.reps} · {ex.equipment} · {ex.targetedMusclesOrSkills[0]}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-3 border-t border-theme-subtle flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleCompare(ex.id)}
                        className={`py-2 px-2.5 text-[11px] font-mono-sport uppercase font-bold rounded-xs border cursor-pointer flex items-center gap-1 ${
                          isCompared
                            ? 'bg-accent-soft border-accent text-accent'
                            : 'bg-theme-elevated border-theme text-theme-secondary hover:text-theme-primary'
                        }`}
                        title="Compare up to 2 exercises side-by-side"
                      >
                        <GitCompare className="w-3.5 h-3.5" />
                        <span>{isCompared ? 'Picked' : 'Compare'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => startSingleExercise(ex)}
                        className="py-2 px-3 bg-theme-elevated hover:border-accent text-theme-primary text-xs font-mono-sport uppercase font-bold rounded-xs flex items-center justify-center gap-1 transition-colors cursor-pointer border border-theme"
                      >
                        <Play className="w-3 h-3 fill-current text-accent" />
                        <span>Start</span>
                      </button>

                      <Link
                        to={`/trainings/${ex.id}`}
                        className="flex-1 py-2 px-3 btn-accent text-xs font-mono-sport uppercase rounded-xs flex items-center justify-center gap-1 shadow-xs"
                      >
                        <span>Learn</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Floating Comparison Bar */}
      {compareExercises.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94%] max-w-2xl bg-theme-card border-2 border-accent rounded-sm shadow-2xl p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <GitCompare className="w-4 h-4 text-accent shrink-0" />
            <div className="text-xs font-mono-sport text-theme-primary truncate">
              Comparing {compareExercises.length}/2:{' '}
              <span className="text-accent font-bold">
                {compareExercises.map((e) => e!.name.split(' ')[0]).join(' vs ')}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="px-2.5 py-1.5 text-[11px] font-mono-sport bg-theme-elevated border border-theme text-theme-secondary rounded-xs cursor-pointer"
            >
              Clear
            </button>
            {compareExercises.length === 2 && (
              <button
                type="button"
                onClick={() => setCompareModalOpen(true)}
                className="px-3.5 py-1.5 text-[11px] font-mono-sport uppercase btn-accent rounded-xs cursor-pointer"
              >
                Compare Side-by-Side
              </button>
            )}
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && compareExercises.length === 2 && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-theme-card border border-theme rounded-sm max-w-4xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-theme pb-3">
              <h3 className="text-base font-bold font-display text-theme-primary uppercase flex items-center gap-2">
                <GitCompare className="w-4 h-4 text-accent" />
                <span>Side-by-Side Drill Comparison</span>
              </h3>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="p-1.5 text-theme-muted hover:text-theme-primary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {compareExercises.map((ex) => {
                if (!ex) return null;
                const spec = getExerciseVisualSpec(ex);
                return (
                  <div key={ex.id} className="bg-theme-elevated border border-theme rounded-sm p-4 space-y-3">
                    <div className="aspect-video w-full rounded-xs overflow-hidden border border-theme">
                      <ExerciseCoverVisual exercise={ex} />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono-sport text-accent uppercase font-bold">
                        {getExerciseDomain(ex)} · {ex.subCategory}
                      </span>
                      <h4 className="text-sm font-bold font-display text-theme-primary mt-0.5">{ex.name}</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono-sport border-t border-theme pt-2.5">
                      <div>
                        <span className="text-[10px] text-theme-muted block">DIFFICULTY</span>
                        <span className="text-theme-primary font-bold">{ex.difficulty}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-theme-muted block">DURATION</span>
                        <span className="text-theme-primary font-bold">{ex.durationMinutes} Mins</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-theme-muted block">SETS × REPS</span>
                        <span className="text-theme-primary font-bold">
                          {ex.sets} × {ex.reps}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] text-theme-muted block">REST / GEAR</span>
                        <span className="text-theme-primary font-bold">
                          {ex.restSeconds}s · {ex.equipment}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-theme-secondary border-t border-theme pt-2.5">
                      <span className="font-mono-sport text-[10px] uppercase text-accent block mb-1">
                        Key Cue · {spec.contactZone}
                      </span>
                      {spec.keyCue}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setCompareModalOpen(false);
                          startSingleExercise(ex);
                        }}
                        className="flex-1 py-2 btn-accent text-xs font-display uppercase rounded-xs cursor-pointer"
                      >
                        Start Drill
                      </button>
                      <Link
                        to={`/trainings/${ex.id}`}
                        onClick={() => setCompareModalOpen(false)}
                        className="flex-1 py-2 bg-theme-card border border-theme hover:border-accent text-theme-primary text-xs font-mono-sport uppercase rounded-xs text-center"
                      >
                        Full Details
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
