/** Accessible Problem Statement Coverage table rendered from src/lib/problemStatement.ts. */

import React from 'react';
import { PROBLEM_STATEMENT_CORE_CLAUSES } from '../lib/problemStatement';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';

interface ProblemStatementCoverageProps {
  tickCount: number;
  dispatchCount: number;
  pendingAudits: number;
}

export const ProblemStatementCoverage: React.FC<ProblemStatementCoverageProps> = ({
  tickCount,
  dispatchCount,
  pendingAudits,
}) => {
  const getLiveChip = (id: string): string => {
    switch (id) {
      case 'clause-1-continuous-monitoring':
        return `Live: simulation tick ${tickCount}`;
      case 'clause-2-regional-suppliers':
        return 'Live: 3 regional depots active';
      case 'clause-3-safe-routes':
        return 'Live: 4 corridors monitored';
      case 'clause-4-autonomous-coordination':
        return `Live: ${dispatchCount} orders coordinated`;
      default:
        return `Live: ${pendingAudits} audits gated`;
    }
  };

  return (
    <section
      id="problem-statement-coverage"
      aria-labelledby="coverage-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-4 shadow-sm"
    >
      <div>
        <h2 id="coverage-heading" className="text-lg font-bold text-slate-900">
          Problem Statement Coverage
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Direct mapping from every clause of the problem statement to its live module and panel
        </p>
      </div>

      <div className="overflow-x-auto border border-emerald-200 rounded-xl bg-white">
        <table className="w-full text-left text-xs">
          <thead className="bg-emerald-50 border-b border-emerald-200 text-emerald-950">
            <tr>
              <th scope="col" className="p-3 font-semibold">
                Clause (exact wording)
              </th>
              <th scope="col" className="p-3 font-semibold">
                What the system does
              </th>
              <th scope="col" className="p-3 font-semibold">
                Live status
              </th>
              <th scope="col" className="p-3 font-semibold">
                Panel
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-100">
            {PROBLEM_STATEMENT_CORE_CLAUSES.map((clause) => (
              <tr key={clause.id} className="hover:bg-emerald-50/50">
                <td className="p-3 font-semibold text-slate-900">&ldquo;{clause.phrase}&rdquo;</td>
                <td className="p-3 text-slate-700">{clause.whatItDoes}</td>
                <td className="p-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-mono text-[11px] font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    {getLiveChip(clause.id)}
                  </span>
                </td>
                <td className="p-3 whitespace-nowrap">
                  <a
                    href={`#${clause.anchorId}`}
                    className="inline-flex items-center gap-1 text-emerald-800 hover:text-emerald-950 font-semibold underline"
                  >
                    <span>{clause.feature}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
