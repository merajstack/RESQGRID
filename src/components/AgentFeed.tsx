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
    <aside aria-labelledby="agent-feed-heading" className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl p-6 space-y-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-[var(--accent)]" />
          <h2 id="agent-feed-heading" className="text-base font-bold text-white">Agent Activity Feed</h2>
        </div>
        <span className="text-xs font-mono text-[var(--text-muted)]">Showing last {recentEvents.length} events</span>
      </div>

      <div 
        role="region" 
        aria-live="polite" 
        aria-label="Live agent activity event log stream"
        className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg p-4 max-h-[360px] overflow-y-auto space-y-3 font-mono text-xs"
      >
        {recentEvents.length === 0 ? (
          <div className="text-center py-6 text-[var(--text-muted)]">No agent events recorded yet.</div>
        ) : (
          recentEvents.map((ev) => (
            <div key={ev.id} className="p-3 bg-[var(--bg-card)]/60 border border-[var(--border-color)] rounded-md space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[var(--accent)]">{ev.type}</span>
                <span className="text-[10px] text-[var(--text-muted)] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(ev.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <pre className="text-[11px] text-[var(--text-muted)] overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(ev.payload, null, 2)}
              </pre>
            </div>
          ))
        )}
      </div>
    </aside>
  );
};
