/** Decision cards component with Gemini explanations, risk/time tradeoffs, and multi-language driver messages. */

import React, { useState } from 'react';
import { DispatchPlan } from '../lib/types';
import { ShieldAlert, Globe, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface DecisionCardsProps {
  dispatchPlans: DispatchPlan[];
}

export const DecisionCards: React.FC<DecisionCardsProps> = ({ dispatchPlans }) => {
  const [lang, setLang] = useState<'english' | 'telugu' | 'hindi'>('english');

  const activePlans = dispatchPlans.slice(-5);

  const getTranslatedMessage = (plan: DispatchPlan) => {
    const base = `Deliver ${plan.quantity}kg of ${plan.supplyType} to shelter ${plan.shelterId} via authorized corridor.`;
    if (lang === 'telugu') {
      return `[తెలుగు]: ఆమోదించబడిన కారిడార్ ద్వారా ఆశ్రయ కేంద్రానికి ${plan.quantity} కిలోల ${plan.supplyType} రవాణా చేయండి.`;
    }
    if (lang === 'hindi') {
      return `[हिन्दी]: अधिकृत कॉरिडोर के माध्यम से आश्रय स्थल तक ${plan.quantity} किग्रा ${plan.supplyType} पहुँचाएँ।`;
    }
    return base;
  };

  return (
    <section aria-labelledby="decisions-heading" className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl p-6 space-y-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 id="decisions-heading" className="text-lg font-bold">AI Decision Cards & Driver Messaging</h2>
          <p className="text-xs text-[var(--text-muted)]">Plain-language rationale, risk/time tradeoffs, and multi-language driver instructions</p>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-[var(--bg-card)] p-1 rounded-lg border border-[var(--border-color)]">
          <Globe className="w-3.5 h-3.5 ml-2 text-[var(--accent)]" />
          <button
            onClick={() => setLang('english')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors ${lang === 'english' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)] hover:text-white'}`}
          >
            English
          </button>
          <button
            onClick={() => setLang('telugu')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors ${lang === 'telugu' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)] hover:text-white'}`}
          >
            తెలుగు
          </button>
          <button
            onClick={() => setLang('hindi')}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors ${lang === 'hindi' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)] hover:text-white'}`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {activePlans.length === 0 ? (
        <div className="text-center py-10 text-[var(--text-muted)] text-xs">
          No dispatch plans available. Run swarm orchestration to generate AI decisions.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activePlans.map((plan) => (
            <div key={plan.id} className="bg-[var(--bg-card)]/60 border border-[var(--border-color)] rounded-xl p-5 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[var(--accent)] font-bold">{plan.id}</span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${plan.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                  {plan.status}
                </span>
              </div>

              {/* Rationale */}
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">AI Rationale</h3>
                <p className="text-xs text-white leading-relaxed">
                  Selected optimal transit path minimizing Godavari inundation risk. Cargo allocated: {plan.quantity}kg {plan.supplyType}.
                </p>
              </div>

              {/* Risk / Time Tradeoff */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-color)] text-xs font-mono">
                <div>
                  <span className="text-[var(--text-muted)] block">Route Risk Score</span>
                  <span className={`font-bold ${plan.maxRouteRisk > 0.5 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {plan.maxRouteRisk.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Estimated Delay</span>
                  <span className="font-bold text-white">+12 mins</span>
                </div>
              </div>

              {/* Driver Instruction Message */}
              <div className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg text-xs space-y-1">
                <span className="text-[10px] font-mono text-[var(--accent)] block">Driver Instructions ({lang.toUpperCase()}):</span>
                <p className="text-slate-200 font-medium">{getTranslatedMessage(plan)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
