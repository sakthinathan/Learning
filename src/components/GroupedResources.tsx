import React from 'react';
import { BookOpen, Code, ExternalLink, PlayCircle } from 'lucide-react';
import type { OpenSourceLink } from '../types/portal';

interface GroupedResourcesProps {
  links: OpenSourceLink[];
}

export const GroupedResources: React.FC<GroupedResourcesProps> = ({ links }) => {
  if (!links || links.length === 0) return null;

  const videos = links.filter(
    (l) => l.label.toLowerCase().includes('youtube') || l.url.includes('youtube.com')
  );
  const docs = links.filter(
    (l) =>
      !videos.includes(l) &&
      (l.label.toLowerCase().includes('w3schools') ||
        l.label.toLowerCase().includes('geeksforgeeks') ||
        l.label.toLowerCase().includes('baeldung') ||
        l.label.toLowerCase().includes('docs') ||
        l.label.toLowerCase().includes('reference') ||
        l.label.toLowerCase().includes('cheatsheet'))
  );
  const practice = links.filter((l) => !videos.includes(l) && !docs.includes(l));

  const groups = [
    { title: 'Video Tutorials', icon: PlayCircle, color: 'text-rose-600', items: videos },
    { title: 'Docs & Guides', icon: BookOpen, color: 'text-blue-600', items: docs },
    { title: 'Practice & Tools', icon: Code, color: 'text-emerald-600', items: practice },
  ].filter((g) => g.items.length > 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {groups.map((group) => {
        const Icon = group.icon;
        return (
          <div
            key={group.title}
            className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <Icon className={`h-3.5 w-3.5 ${group.color}`} aria-hidden="true" />
              <span>{group.title}</span>
            </div>
            <div className="space-y-1">
              {group.items.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-xs font-medium text-slate-800 hover:text-blue-700 transition-colors"
                >
                  <span className="truncate">{link.label.replace(/^YouTube:\s*/i, '')}</span>
                  <ExternalLink className="h-3 w-3 text-slate-400 shrink-0" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
