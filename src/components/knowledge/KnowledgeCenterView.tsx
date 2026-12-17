import React, { useState } from 'react';
import {
  BookOpen,
  Search,
  Bookmark,
  Clock,
  ChevronRight,
  Shield,
  Zap,
  Activity,
  CheckCircle2
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { KNOWLEDGE_ARTICLES, KnowledgeArticle } from '../../data/knowledgeData';

export const KnowledgeCenterView: React.FC = () => {
  const { user, toggleBookmark } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeArticle, setActiveArticle] = useState<KnowledgeArticle | null>(
    KNOWLEDGE_ARTICLES[0] || null
  );

  const categories = [
    'All',
    'Tactics',
    'Formations',
    'Terminology',
    'Nutrition',
    'Recovery',
    'Academy Prep'
  ];

  const filteredArticles = KNOWLEDGE_ARTICLES.filter(art => {
    const matchesCat = selectedCategory === 'All' || art.category === selectedCategory;
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-theme-card border border-theme p-5 lg:p-6 rounded-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-sport text-theme-muted mb-1">
              <span>FOOTBALL TACTICAL REPOSITORY</span>
              <span>·</span>
              <span className="text-accent font-bold">THE ACADEMY VAULT</span>
            </div>
            <h2 className="text-xl lg:text-2xl font-bold text-theme-primary font-display">
              Football Knowledge Center
            </h2>
            <p className="text-xs text-theme-secondary mt-1 max-w-xl">
              Understand the tactical masterminds: formations, press systems, half-spaces, modern rules, and high-performance nutrition.
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-theme-muted absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search tactics, formations, terms..."
              className="w-full pl-9 pr-3 py-2 bg-theme-elevated border border-theme text-xs text-theme-primary rounded-sm focus:border-[var(--accent)] focus:outline-hidden"
            />
          </div>
        </div>

        {/* Category Segmented Buttons */}
        <div className="flex flex-wrap items-center gap-1.5 mt-5 pt-4 border-t border-theme-subtle">
          {categories.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-sm text-xs font-mono-sport transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-accent-solid font-bold'
                    : 'bg-theme-elevated text-theme-muted hover:text-theme-primary border border-theme'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Grid: Articles List & Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Article List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-theme-muted font-mono-sport px-1">
            <span>Showing {filteredArticles.length} Articles</span>
            <span>{user.bookmarks?.length || 0} Bookmarked</span>
          </div>

          <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1">
            {filteredArticles.map(article => {
              const isActive = activeArticle?.id === article.id;
              const isBookmarked = user.bookmarks?.includes(article.id);

              return (
                <div
                  key={article.id}
                  onClick={() => setActiveArticle(article)}
                  className={`p-4 rounded-sm border cursor-pointer transition-all ${
                    isActive
                      ? 'bg-accent-soft border-accent'
                      : 'bg-theme-card border-theme hover:border-accent'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[10px] font-mono-sport font-bold uppercase text-accent">
                      {article.category}
                    </span>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        toggleBookmark(article.id);
                      }}
                      className={`p-1 rounded-sm cursor-pointer ${
                        isBookmarked ? 'text-accent' : 'text-theme-muted hover:text-theme-primary'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 fill-current" />
                    </button>
                  </div>
                  <h4 className="text-sm font-bold text-theme-primary font-display mb-1">
                    {article.title}
                  </h4>
                  <p className="text-xs text-theme-secondary line-clamp-2 leading-relaxed">
                    {article.summary}
                  </p>
                  <div className="mt-2 text-[10px] text-theme-muted font-mono-sport flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{article.readTimeMinutes} min read</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2 Columns: Full Article Reader */}
        <div className="lg:col-span-2">
          {activeArticle ? (
            <div className="bg-theme-card border border-theme p-6 rounded-sm space-y-6">
              <div className="border-b border-theme-subtle pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono-sport text-theme-muted mb-1">
                    <span className="text-accent font-bold uppercase">
                      {activeArticle.category}
                    </span>
                    <span>·</span>
                    <span>{activeArticle.readTimeMinutes} MIN READ</span>
                  </div>
                  <h3 className="text-xl font-bold text-theme-primary font-display">
                    {activeArticle.title}
                  </h3>
                </div>

                <button
                  onClick={() => toggleBookmark(activeArticle.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono-sport border transition-colors cursor-pointer ${
                    user.bookmarks?.includes(activeArticle.id)
                      ? 'bg-accent-soft border-accent text-accent font-bold'
                      : 'bg-theme-elevated border-theme text-theme-secondary hover:text-theme-primary'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                  <span>
                    {user.bookmarks?.includes(activeArticle.id) ? 'Bookmarked' : 'Bookmark'}
                  </span>
                </button>
              </div>

              {/* Summary Callout */}
              <div className="p-4 bg-accent-soft border border-accent rounded-sm text-xs lg:text-sm text-theme-primary leading-relaxed italic">
                "{activeArticle.summary}"
              </div>

              {/* Core Key Points */}
              <div className="p-4 bg-theme-elevated border border-theme rounded-sm space-y-2">
                <span className="text-[10px] font-mono-sport uppercase font-bold text-accent block">
                  Core Tactical Takeaways:
                </span>
                <ul className="space-y-1.5 text-xs text-theme-secondary">
                  {activeArticle.keyPoints.map((pt, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-accent font-mono-sport font-bold">✓</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* In-Depth Sections */}
              <div className="space-y-4">
                {activeArticle.contentSections.map((sec, idx) => (
                  <div key={idx} className="space-y-2">
                    <h4 className="text-sm font-bold text-theme-primary font-display uppercase tracking-wider">
                      {sec.heading}
                    </h4>
                    <p className="text-xs lg:text-sm text-theme-secondary leading-relaxed">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-theme-card border border-theme p-12 text-center rounded-sm text-theme-muted">
              Select an article to begin reading.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
