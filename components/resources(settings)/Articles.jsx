import React from 'react';
import { Lightbulb } from 'lucide-react';
import ScreenHeader from '@/components/ScreenHeader';
import { categories } from '@/lib/resourcesData';

export default function ArticleReader({ article, onBack }) {
  const Icon = article.icon;
  const categoryLabel = categories.find(c => c.id === article.category)?.label;

  return (
    <div className="space-y-4 animate-fade-in">
      <ScreenHeader
        eyebrow="Learn"
        title={article.title}
        onBack={onBack}
      />

      {/* Glass hero card */}
      <div className="glass-elevated rounded-2xl p-5">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 flex-shrink-0">
            <Icon className="w-5 h-5 text-indigo-400" strokeWidth={1.5} />
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-indigo-400 font-medium">{categoryLabel}</span>
            <p className="text-snoozely-muted text-xs mt-0.5">{article.readTime} read</p>
          </div>
        </div>
        <p className="text-snoozely-text text-sm font-light leading-relaxed mt-4">{article.summary}</p>
      </div>

      {/* Rounded glass text sections */}
      {article.sections.map((section, i) => (
        <div key={i} className="glass-secondary rounded-2xl p-5">
          <h3 className="text-snoozely-text font-light text-base">{section.heading}</h3>
          {section.paragraphs.map((p, j) => (
            <p key={j} className="text-snoozely-muted text-sm font-light leading-relaxed mt-3">{p}</p>
          ))}
        </div>
      ))}

      {/* Takeaway */}
      <div className="glass-secondary rounded-2xl p-5 border-indigo-500/25">
        <div className="flex items-start gap-3">
          <Lightbulb className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
          <p className="text-snoozely-text text-sm font-light leading-relaxed">{article.takeaway}</p>
        </div>
      </div>
    </div>
  );
}
