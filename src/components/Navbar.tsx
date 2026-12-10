/** Sticky Mint Green & White navigation header with primary CTAs and single-page section links. */

import React from 'react';
import {
  ShieldAlert,
  RefreshCw,
  Zap,
  Layers,
  Map,
  MessageSquare,
  CheckSquare,
  BarChart2,
  Camera,
} from 'lucide-react';

export const NAV_SECTIONS = [
  { href: '#weather-vehicle-monitoring', label: 'Weather & Vehicle Monitoring', icon: Map },
  { href: '#safe-delivery-routes', label: 'Safe Delivery Routes', icon: Map },
  { href: '#simulate-heading', label: 'Regional Supplier Availability', icon: MessageSquare },
  {
    href: '#autonomous-relief-orders',
    label: 'Autonomous Relief Orders & Deliveries',
    icon: Layers,
  },
  { href: '#specialised-ai-agents', label: 'Specialised AI Agent Network', icon: CheckSquare },
  { href: '#problem-statement-coverage', label: 'Problem Statement Coverage', icon: BarChart2 },
  { href: '#disasters-heading', label: 'Disaster Gallery', icon: Camera },
];

interface NavbarProps {
  pendingApprovals: number;
  onRunSwarm: () => void;
  onReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ pendingApprovals, onRunSwarm, onReset }) => {
  return (
    <header className="border-b border-emerald-200 bg-white/95 backdrop-blur-md sticky top-0 z-50 shadow-2xs">
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#34d399] flex items-center justify-center text-[#052e16] shadow-sm shadow-emerald-200">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 m-0">
              Relief Swarm — AI-powered emergency response and supply chain coordination platform
            </h1>
            <p className="text-xs text-slate-600 m-0">
              Managing the distribution of essential supplies during emergencies through a
              collaborative network of specialised AI agents
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onRunSwarm}
            className="px-4 py-2.5 bg-[#34d399] hover:bg-[#10b981] text-[#052e16] text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm shadow-emerald-200 cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            <span>Run Swarm Orchestration</span>
          </button>
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2.5 bg-white hover:bg-emerald-50 text-emerald-950 text-xs font-semibold rounded-xl border border-emerald-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-emerald-700" />
            <span>Reset Scenario</span>
          </button>
        </div>
      </div>

      <nav
        aria-label="Main Navigation"
        className="border-t border-emerald-100 bg-emerald-50/60 px-6 py-2"
      >
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto">
          {NAV_SECTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white/90 text-slate-700 hover:bg-[#34d399] hover:text-[#052e16] border border-emerald-200/80 transition-all whitespace-nowrap flex items-center gap-1.5"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.label}</span>
                {item.href === '#approval-heading' && pendingApprovals > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-amber-100 text-amber-900 font-bold">
                    {pendingApprovals}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </nav>
    </header>
  );
};
