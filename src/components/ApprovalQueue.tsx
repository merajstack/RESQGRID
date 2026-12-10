/** Approval queue component with keyboard support, accessibility labels, and focus management. */

import React, { useRef } from 'react';
import { DispatchPlan } from '../lib/types';
import { ShieldAlert, Check, X, AlertTriangle } from 'lucide-react';

interface ApprovalQueueProps {
  approvalQueue: DispatchPlan[];
  onApprove: (planId: string, approved: boolean) => void;
}

export const ApprovalQueue: React.FC<ApprovalQueueProps> = ({ approvalQueue, onApprove }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const handleAction = (planId: string, approved: boolean) => {
    onApprove(planId, approved);
    // Focus management after action
    setTimeout(() => {
      if (containerRef.current) {
        const nextButton = containerRef.current.querySelector('button');
        if (nextButton) {
          nextButton.focus();
        }
      }
    }, 50);
  };

  return (
    <section ref={containerRef} aria-labelledby="approval-heading" className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl p-6 space-y-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-500" />
          <h2 id="approval-heading" className="text-lg font-bold text-white">Auditor Safety Gate & Approval Queue</h2>
        </div>
        <span className="text-xs font-mono px-3 py-1 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
          {approvalQueue.length} Pending Review
        </span>
      </div>

      {approvalQueue.length === 0 ? (
        <div className="text-center py-10 text-[var(--text-muted)] text-xs">
          Approval queue is empty. All high-risk routes have been audited or cleared.
        </div>
      ) : (
        <div className="space-y-4" role="region" aria-label="List of pending high-risk dispatch plans requiring approval">
          {approvalQueue.map((plan) => (
            <div key={plan.id} className="p-5 bg-[var(--bg-card)] border border-amber-500/30 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-amber-400 font-bold">{plan.id}</span>
                  <span className="text-xs bg-rose-500/20 text-rose-400 px-2 py-0.5 rounded border border-rose-500/30 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Risk Score: {plan.maxRouteRisk.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-slate-300">
                  Cargo: <strong className="text-white">{plan.quantity}kg {plan.supplyType}</strong> destined for shelter <span className="font-mono text-[var(--accent)]">{plan.shelterId}</span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleAction(plan.id, true)}
                  aria-label={`Authorize dispatch plan ${plan.id}`}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow"
                >
                  <Check className="w-4 h-4" />
                  <span>Authorize</span>
                </button>
                <button
                  onClick={() => handleAction(plan.id, false)}
                  aria-label={`Reject dispatch plan ${plan.id}`}
                  className="px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow"
                >
                  <X className="w-4 h-4" />
                  <span>Reject</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
