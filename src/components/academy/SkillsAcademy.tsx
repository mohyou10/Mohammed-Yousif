import React, { useState } from 'react';
import {
  GraduationCap,
  Search,
  CheckCircle2,
  Clock,
  Play,
  Bookmark,
  ChevronDown,
  Dumbbell,
  Shield,
  Brain,
  Crosshair,
  Award
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SKILLS_CURRICULUM, AcademyLesson } from '../../data/skillsCurriculum';

export const SkillsAcademy: React.FC = () => {
  const { user, toggleMasteredSkill, toggleBookmark, startWorkout } = useApp();

  const [selectedPillar, setSelectedPillar] = useState<'All' | 'Technical' | 'Physical' | 'Tactical' | 'Mental'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLessonId, setExpandedLessonId] = useState<string | null>(SKILLS_CURRICULUM[0]?.id || null);

  const filteredLessons = SKILLS_CURRICULUM.filter(lesson => {
    const matchesPillar = selectedPillar === 'All' || lesson.pillar === selectedPillar;
    const matchesSearch =
      lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lesson.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lesson.objective.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPillar && matchesSearch;
  });

  const handleStartDrill = (lesson: AcademyLesson) => {
    startWorkout(`Academy: ${lesson.title}`, lesson.pillar as any, [
      {
        id: `drill-${lesson.id}`,
        name: lesson.title,
        category: (lesson.pillar === 'Technical' ? 'Technical' : 'Physical') as any,
        durationMinutes: lesson.durationMinutes,
        reps: lesson.fieldDrill.repsAndSets,
        sets: 3,
        restSeconds: 60,
        difficulty: lesson.difficulty,
        objective: lesson.objective,
        explanation: lesson.fieldDrill.instructions.join(' '),
        coachTips: lesson.coachingPoints[0] || 'Focus on clean mechanics.'
      }
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-theme-card border border-theme p-5 lg:p-6 rounded-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-sport text-theme-muted mb-1">
              <span>PROME SKILLS ACADEMY</span>
              <span>·</span>
              <span className="text-accent font-bold">
                {user.masteredSkills?.length || 0} of {SKILLS_CURRICULUM.length} MASTERED
              </span>
            </div>
            <h2 className="text-xl lg:text-2xl font-bold text-theme-primary font-display">
              Professional Development Curriculum
            </h2>
            <p className="text-xs text-theme-secondary mt-1 max-w-xl">
              Master the exact drills, technical mechanics, physical standards, and tactical cues used in elite European academies.
            </p>
          </div>

          {/* Search box */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-theme-muted absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search skills, drills, categories..."
              className="w-full pl-9 pr-3 py-2 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-sm focus:border-[var(--accent)] focus:outline-hidden"
            />
          </div>
        </div>

        {/* Pillar Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 mt-5 pt-4 border-t border-theme-subtle">
          {(['All', 'Technical', 'Physical', 'Tactical', 'Mental'] as const).map(pillar => {
            const count =
              pillar === 'All'
                ? SKILLS_CURRICULUM.length
                : SKILLS_CURRICULUM.filter(l => l.pillar === pillar).length;
            const isSelected = selectedPillar === pillar;

            return (
              <button
                key={pillar}
                onClick={() => setSelectedPillar(pillar)}
                className={`px-3.5 py-1.5 rounded-sm text-xs font-mono-sport transition-colors flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-accent-solid font-bold'
                    : 'bg-theme-elevated text-theme-muted hover:text-theme-primary border border-theme'
                }`}
              >
                <span>{pillar}</span>
                <span className={`text-[10px] ${isSelected ? 'text-on-accent opacity-80' : 'text-theme-muted'}`}>
                  ({count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Curriculum Lesson Cards */}
      <div className="space-y-4">
        {filteredLessons.map(lesson => {
          const isMastered = user.masteredSkills?.includes(lesson.id);
          const isBookmarked = user.bookmarks?.includes(lesson.id);
          const isExpanded = expandedLessonId === lesson.id;

          return (
            <div
              key={lesson.id}
              className={`bg-theme-card border rounded-sm transition-all overflow-hidden ${
                isMastered
                  ? 'border-emerald-500/50 bg-emerald-500/5'
                  : isExpanded
                  ? 'border-accent'
                  : 'border-theme'
              }`}
            >
              {/* Card Header */}
              <div
                onClick={() => setExpandedLessonId(isExpanded ? null : lesson.id)}
                className="p-4 lg:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3 cursor-pointer select-none"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-sm shrink-0 mt-0.5 border ${
                      lesson.pillar === 'Technical'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30'
                        : lesson.pillar === 'Physical'
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30'
                        : lesson.pillar === 'Tactical'
                        ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/30'
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-[10px] font-mono-sport text-theme-muted mb-1">
                      <span className="text-accent font-bold uppercase">{lesson.pillar}</span>
                      <span>·</span>
                      <span>{lesson.category}</span>
                      <span>·</span>
                      <span>{lesson.difficulty}</span>
                    </div>
                    <h3 className="text-sm lg:text-base font-bold text-theme-primary font-display">
                      {lesson.title}
                    </h3>
                    <p className="text-xs text-theme-secondary mt-1">{lesson.objective}</p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 shrink-0">
                  <button
                    onClick={e => {
                      e.stopPropagation();
                      toggleMasteredSkill(lesson.id);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono-sport transition-colors border cursor-pointer ${
                      isMastered
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/40'
                        : 'bg-theme-elevated text-theme-muted hover:text-theme-primary border-theme'
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isMastered ? 'text-emerald-500' : 'text-theme-muted'}`} />
                    <span>{isMastered ? 'Mastered' : 'Mark Mastered'}</span>
                  </button>

                  <button
                    onClick={e => {
                      e.stopPropagation();
                      toggleBookmark(lesson.id);
                    }}
                    className={`p-1.5 rounded-sm border cursor-pointer ${
                      isBookmarked
                        ? 'border-accent text-accent bg-accent-soft'
                        : 'border-theme text-theme-muted hover:text-theme-primary'
                    }`}
                    title="Bookmark Drill"
                  >
                    <Bookmark className="w-4 h-4 fill-current" />
                  </button>

                  <ChevronDown
                    className={`w-4 h-4 text-theme-muted transition-transform ${
                      isExpanded ? 'rotate-180 text-theme-primary' : ''
                    }`}
                  />
                </div>
              </div>

              {/* Expanded Lesson Deep-Dive */}
              {isExpanded && (
                <div className="p-5 border-t border-theme-subtle bg-theme-elevated space-y-5 animate-in fade-in duration-150">
                  {/* Coaching Points */}
                  <div>
                    <h4 className="text-xs font-bold text-accent uppercase font-mono-sport mb-2">
                      Key Mechanical Coaching Points:
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {lesson.coachingPoints.map((point, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-theme-card border border-theme rounded-sm text-theme-secondary flex items-start gap-2"
                        >
                          <span className="text-accent font-mono-sport font-bold">0{idx + 1}.</span>
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Practical Field Drill */}
                  <div className="bg-theme-card border border-theme p-4 rounded-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-theme-primary font-display uppercase tracking-wider">
                        Field Drill Setup & Instructions
                      </span>
                      <span className="text-xs text-theme-muted font-mono-sport flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{lesson.durationMinutes} Minutes</span>
                      </span>
                    </div>

                    <div className="text-xs text-theme-secondary">
                      <span className="text-theme-primary font-bold">Pitch Setup: </span>
                      {lesson.fieldDrill.setup}
                    </div>

                    <div className="space-y-1.5">
                      <span className="text-[11px] font-bold text-theme-muted uppercase font-mono-sport">
                        Execution Sequence:
                      </span>
                      <ol className="list-decimal list-inside space-y-1 text-xs text-theme-secondary">
                        {lesson.fieldDrill.instructions.map((step, idx) => (
                          <li key={idx} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>

                    <div className="pt-2 border-t border-theme-subtle grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono-sport">
                      <div>
                        <span className="text-theme-muted uppercase text-[10px]">Reps & Sets:</span>
                        <div className="text-theme-primary font-bold">{lesson.fieldDrill.repsAndSets}</div>
                      </div>
                      <div>
                        <span className="text-accent uppercase text-[10px]">Pro Benchmark Standard:</span>
                        <div className="text-theme-secondary">{lesson.fieldDrill.proStandard}</div>
                      </div>
                    </div>

                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleStartDrill(lesson)}
                        className="flex items-center gap-2 px-4 py-2 btn-accent text-xs uppercase font-display rounded-sm cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Practice This Drill In Live Runner</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
