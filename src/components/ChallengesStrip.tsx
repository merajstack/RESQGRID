/** Compact strip of real-world disaster challenges handled by Relief Swarm. */

import React from 'react';
import { PROBLEM_STATEMENT_CHALLENGES } from '../lib/problemStatement';
import { AlertTriangle } from 'lucide-react';

export const ChallengesStrip: React.FC = () => {
  return (
    <section
      aria-labelledby="challenges-heading"
      className="bg-emerald-50/70 border border-emerald-200 rounded-2xl px-5 py-4 space-y-2.5"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-emerald-800" />
        <h2
          id="challenges-heading"
          className="text-xs font-bold uppercase tracking-wider text-emerald-950"
        >
          Challenges Handled
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PROBLEM_STATEMENT_CHALLENGES.map((ch) => (
          <a
            key={ch.id}
            href={`#${ch.anchorId}`}
            className="p-3 rounded-xl bg-white border border-emerald-200 hover:border-emerald-400 transition-colors block text-xs space-y-1"
          >
            <span className="font-bold text-slate-900 capitalize block">{ch.phrase}</span>
            <span className="text-[11px] text-slate-600 block">{ch.feature}</span>
          </a>
        ))}
      </div>
    </section>
  );
};
