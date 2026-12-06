
import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import ScreenHeader from '@/components/ScreenHeader';
import { useAlarmChecker } from '@/hooks/useAlarmChecker';
import { categories, articles } from '@/lib/resourcesData';
import ArticleReader from '@/components/resources/ArticleReader';

export default function Resources() {
  useAlarmChecker();
  const [activeCategory, setActiveCategory] = useState('all');
  const [openArticle, setOpenArticle] = useState(null);

  if (openArticle) {
    return <ArticleReader article={openArticle} onBack={() => setOpenArticle(null)} />;
  }

  const filtered = activeCategory === 'all'
    ? articles
    : articles.filter(a => a.category === activeCategory);

  return (
    <div className="space-y-6 animate-fade-in">
      <ScreenHeader eyebrow="Learn" title="Sleep Resources" />

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 text-xs font-medium whitespace-nowrap ${activeCategory === cat.id ? 'chip chip-active' : 'chip'}`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Articles */}
      <div className="space-y-3">
        {filtered.map(article => {
          const Icon = article.icon;
          return (
            <button
              key={article.id}
              onClick={() => setOpenArticle(article)}
              className="glass-interactive w-full text-left rounded-2xl p-4 group"
            >
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-indigo-500/10 flex-shrink-0">
                  <Icon className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-medium">
                      {categories.find(c => c.id === article.category)?.label}
                    </span>
                    <span className="text-snoozely-muted text-xs">·</span>
                    <span className="text-snoozely-muted text-xs">{article.readTime} read</span>
                  </div>
                  <h3 className="text-snoozely-text font-light text-sm mb-1">{article.title}</h3>
                  <p className="text-snoozely-muted text-xs leading-relaxed line-clamp-2">{article.summary}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-snoozely-muted flex-shrink-0 mt-1 group-hover:text-snoozely-text transition-colors" strokeWidth={1.5} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
