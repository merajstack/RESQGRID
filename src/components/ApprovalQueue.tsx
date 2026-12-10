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
    <section
      id="specialised-ai-agents"
      ref={containerRef}
      aria-labelledby="approval-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-6 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-amber-600" />
          <h2 id="approval-heading" className="text-lg font-bold text-slate-900">
            Specialised AI Agent Network — Auditor Safety Gate
          </h2>
        </div>
        <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
          {approvalQueue.length} Pending Review
        </span>
      </div>

      {approvalQueue.length === 0 ? (
        <div className="text-center py-10 text-[var(--text-muted)] text-xs bg-emerald-50/40 rounded-xl border border-dashed border-emerald-200">
          Approval queue is empty. All high-risk routes have been audited or cleared.
        </div>
      ) : (
        <div
          className="space-y-4"
          role="region"
          aria-label="List of pending high-risk dispatch plans requiring approval"
        >
          {approvalQueue.map((plan) => (
            <div
              key={plan.id}
              className="p-5 bg-emerald-50/50 border border-amber-300 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-amber-800 font-bold">{plan.id}</span>
                  <span className="text-xs bg-rose-100 text-rose-800 px-2 py-0.5 rounded border border-rose-200 flex items-center gap-1 font-medium">
                    <AlertTriangle className="w-3 h-3" /> Risk Score: {plan.maxRouteRisk.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-slate-700">
                  Cargo:{' '}
                  <strong className="text-slate-900">
                    {plan.quantity}kg {plan.supplyType}
                  </strong>{' '}
                  destined for shelter{' '}
                  <span className="font-mono font-semibold text-emerald-800">{plan.shelterId}</span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleAction(plan.id, true)}
                  aria-label={`Authorize dispatch plan ${plan.id}`}
                  className="px-4 py-2.5 bg-[#34d399] hover:bg-[#10b981] text-[#052e16] text-xs font-bold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs"
                >
                  <Check className="w-4 h-4" />
                  <span>Authorize</span>
                </button>
                <button
                  onClick={() => handleAction(plan.id, false)}
                  aria-label={`Reject dispatch plan ${plan.id}`}
                  className="px-4 py-2.5 bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 text-xs font-semibold rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-xs"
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
