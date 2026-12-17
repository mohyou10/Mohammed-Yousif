import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, Search, Dumbbell, Trophy } from 'lucide-react';
import { ALL_EXERCISES } from '../data/exercisesData';
import {
  WORKOUT_CATEGORIES,
  FOOTBALL_TRAINING_CATEGORIES,
  CategoryTaxonomyItem,
  matchesTaxonomyCategory,
} from '../data/taxonomy';
import { ExerciseCoverVisual } from '../components/common/ExerciseCoverVisual';

export const CategoriesPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDomain, setActiveDomain] = useState<'All' | 'Workouts' | 'Football Training'>('All');

  const getRepresentativeExercise = (cat: CategoryTaxonomyItem) => {
    const directSubMatch = ALL_EXERCISES.find((ex) =>
      cat.matchSubCategories.some((s) => s.toLowerCase() === ex.subCategory.toLowerCase())
    );
    const match = directSubMatch || ALL_EXERCISES.find((ex) => matchesTaxonomyCategory(ex, cat.filterKey));
    return (
      match || {
        id: `cat-${cat.id}`,
        name: cat.label,
        category: (cat.domain === 'Workouts' ? 'Physical' : 'Technical') as any,
        subCategory: (cat.matchSubCategories[0] || cat.label) as any,
        imageUrl: '/images/academy/hero.jpg',
      }
    );
  };

  const getExerciseCount = (cat: CategoryTaxonomyItem) =>
    ALL_EXERCISES.filter((ex) => matchesTaxonomyCategory(ex, cat.filterKey)).length;

  const filterList = (list: CategoryTaxonomyItem[]) =>
    list.filter((c) => {
      const q = searchTerm.trim().toLowerCase();
      if (!q) return true;
      return (
        c.label.toLowerCase().includes(q) ||
        c.shortDesc.toLowerCase().includes(q) ||
        c.focusAreas.some((f) => f.toLowerCase().includes(q))
      );
    });

  const filteredWorkouts = filterList(WORKOUT_CATEGORIES);
  const filteredFootball = filterList(FOOTBALL_TRAINING_CATEGORIES);

  const renderCategoryCard = (cat: CategoryTaxonomyItem) => {
    const count = getExerciseCount(cat);
    const rep = getRepresentativeExercise(cat);

    return (
      <div
        key={cat.id}
        onClick={() =>
          navigate(`/trainings?domain=${encodeURIComponent(cat.domain)}&category=${encodeURIComponent(cat.filterKey)}`)
        }
        className="group bg-theme-card border border-theme hover:border-accent rounded-sm overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 shadow-sm flex flex-col"
      >
        <div className="relative overflow-hidden shrink-0 h-36 w-full">
          <ExerciseCoverVisual exercise={rep} compact />
          <div className="absolute top-2.5 left-2.5 z-20">
            <span className="px-2 py-0.5 rounded-xs bg-black/80 text-[10px] font-mono-sport text-white uppercase border border-white/15">
              {cat.domain === 'Workouts' ? 'Workout' : 'Football'}
            </span>
          </div>
          <div className="absolute top-2.5 right-2.5 z-20">
            <span className="px-2 py-0.5 rounded-xs bg-accent-solid text-[10px] font-mono-sport font-black uppercase tabular-nums">
              {count} Drills
            </span>
          </div>
          <div className="absolute bottom-2.5 left-3 right-3 z-20">
            <h3 className="text-sm font-bold text-white font-display uppercase tracking-wide truncate drop-shadow">
              {cat.label}
            </h3>
          </div>
        </div>

        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
          <p className="text-theme-secondary leading-relaxed text-xs line-clamp-2">{cat.shortDesc}</p>

          <div className="text-[11px] font-mono-sport text-theme-muted truncate">
            {cat.focusAreas.slice(0, 3).join(' · ')}
          </div>

          <div className="pt-2 border-t border-theme flex items-center justify-between text-xs font-mono-sport text-accent font-bold">
            <span className="uppercase text-[11px] tracking-wider">Open {cat.label}</span>
            <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="relative rounded-sm overflow-hidden border border-theme bg-theme-card p-6 lg:p-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-sm bg-theme-elevated border border-theme text-[11px] font-mono-sport text-accent uppercase tracking-wider mb-3 font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            PROME Two-Pillar Academy Curriculum
          </div>
          <h1 className="text-2xl lg:text-3xl font-black font-display text-theme-primary uppercase tracking-tight">
            Workouts &amp; Football Training Categories
          </h1>
          <p className="text-theme-secondary mt-2 leading-relaxed text-sm">
            Clean separation between Athletic Workouts (10 physical conditioning pillars) and Football Training (14 pitch technique &amp; tactical disciplines).
          </p>
        </div>

        <div className="mt-6 flex flex-col md:flex-row gap-3 pt-6 border-t border-theme-subtle">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search category (e.g. Free Kicks, Core, Explosive Power, Recovery, Penalties)..."
              className="w-full bg-theme-elevated border border-theme rounded-sm pl-10 pr-4 py-2.5 text-xs sm:text-sm text-theme-primary placeholder:text-theme-muted focus:outline-hidden focus:border-accent"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {(['All', 'Workouts', 'Football Training'] as const).map((domain) => (
              <button
                key={domain}
                type="button"
                onClick={() => setActiveDomain(domain)}
                className={`px-3.5 py-2.5 text-xs font-mono-sport uppercase font-bold rounded-sm whitespace-nowrap transition-colors cursor-pointer ${
                  activeDomain === domain
                    ? 'bg-accent-solid'
                    : 'bg-theme-elevated text-theme-secondary hover:text-theme-primary border border-theme'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION A: WORKOUTS */}
      {(activeDomain === 'All' || activeDomain === 'Workouts') && filteredWorkouts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-theme pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xs bg-accent-solid flex items-center justify-center font-black">
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono-sport uppercase text-accent font-bold">
                  SECTION A · BODY &amp; ATHLETIC ENGINE
                </span>
                <h2 className="text-xl font-black font-display text-theme-primary uppercase">
                  Workouts ({filteredWorkouts.length})
                </h2>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredWorkouts.map(renderCategoryCard)}
          </div>
        </section>
      )}

      {/* SECTION B: FOOTBALL TRAINING */}
      {(activeDomain === 'All' || activeDomain === 'Football Training') && filteredFootball.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-theme pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xs bg-accent-solid flex items-center justify-center font-black">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] font-mono-sport uppercase text-accent font-bold">
                  SECTION B · BALL, SKILL &amp; MATCH IQ
                </span>
                <h2 className="text-xl font-black font-display text-theme-primary uppercase">
                  Football Training ({filteredFootball.length})
                </h2>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredFootball.map(renderCategoryCard)}
          </div>
        </section>
      )}

      {filteredWorkouts.length === 0 && filteredFootball.length === 0 && (
        <div className="text-center py-16 bg-theme-card border border-theme rounded-sm">
          <p className="text-sm text-theme-muted">No categories match &ldquo;{searchTerm}&rdquo;</p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setActiveDomain('All');
            }}
            className="mt-3 px-4 py-1.5 text-xs font-mono-sport uppercase btn-accent rounded-sm cursor-pointer"
          >
            Reset Search
          </button>
        </div>
      )}
    </div>
  );
};
