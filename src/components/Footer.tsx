/** White & Mint Green footer with section links and system readiness badges. */

import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { NAV_SECTIONS } from './Navbar';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-emerald-200 bg-white mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#34d399] flex items-center justify-center text-[#052e16]">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <span className="font-bold text-slate-900 text-sm">Relief Swarm</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Godavari Basin flood emergency coordination platform powered by real-time GIS telemetry,
            Gemini AI SMS parsing, and deterministic multi-agent routing.
          </p>
        </div>

        <div className="space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">Sections</h2>
          <ul className="space-y-2 text-xs">
            {NAV_SECTIONS.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="text-slate-700 hover:text-emerald-800 font-medium">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-emerald-900">
            System Readiness
          </h2>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold">
              Google Maps GIS
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold">
              Gemini AI Parser
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-semibold">
              Swarm Engine v1
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Bhadrachalam Operations Sector · Deterministic Audit Mode Active
          </p>
        </div>
      </div>

      <div className="border-t border-emerald-100 bg-emerald-50/70 py-4 px-6 text-center text-xs text-slate-700">
        <p className="m-0">
          Relief Swarm Platform · Mint Command Interface · Godavari Flood Emergency Response
          Coordination
        </p>
      </div>
    </footer>
  );
};
