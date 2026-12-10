/** Agent activity feed component with aria-live="polite" and cap at 50 entries. */

import React from 'react';
import { ReliefEvent } from '../lib/types';
import { Activity, Clock } from 'lucide-react';

interface AgentFeedProps {
  eventLog: ReliefEvent[];
}

export const AgentFeed: React.FC<AgentFeedProps> = ({ eventLog }) => {
  const recentEvents = eventLog.slice(-50).reverse();

  return (
    <aside
      aria-labelledby="agent-feed-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-4 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-600" />
          <h2 id="agent-feed-heading" className="text-base font-bold text-slate-900">
            Agent Activity Feed
          </h2>
        </div>
        <span className="text-xs font-mono text-[var(--text-muted)]">
          Showing last {recentEvents.length} events
        </span>
      </div>

      <div
        role="region"
        aria-live="polite"
        aria-label="Live agent activity event log stream"
        className="bg-emerald-50/40 border border-emerald-200 rounded-xl p-4 max-h-[420px] overflow-y-auto space-y-3 font-mono text-xs"
      >
        {recentEvents.length === 0 ? (
          <div className="text-center py-6 text-[var(--text-muted)]">
            No agent events recorded yet.
          </div>
        ) : (
          recentEvents.map((ev) => (
            <div
              key={ev.id}
              className="p-3 bg-white border border-emerald-200 rounded-xl space-y-1 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-800">{ev.type}</span>
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <pre className="text-[11px] text-slate-700 overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(ev.payload, null, 2)}
              </pre>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};
