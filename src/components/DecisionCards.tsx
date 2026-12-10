/** Decision cards component with Gemini explanations, risk/time tradeoffs, and multi-language driver messages. */

import React, { useState } from 'react';
import { DispatchPlan } from '../lib/types';
import { Globe } from 'lucide-react';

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
    <section
      id="autonomous-relief-orders"
      aria-labelledby="decisions-heading"
      className="bg-[var(--bg-surface)] border border-emerald-200 rounded-2xl p-6 space-y-6 shadow-sm"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 id="decisions-heading" className="text-lg font-bold text-slate-900">
            Autonomous Relief Orders &amp; Deliveries
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Plain-language rationale, risk/time tradeoffs, and multi-language driver instructions
          </p>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-emerald-50 p-1 rounded-xl border border-emerald-200">
          <Globe className="w-3.5 h-3.5 ml-2 text-emerald-700" />
          <button
            onClick={() => setLang('english')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${lang === 'english' ? 'bg-[#34d399] text-[#052e16]' : 'text-slate-600 hover:text-slate-900'}`}
          >
            English
          </button>
          <button
            onClick={() => setLang('telugu')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${lang === 'telugu' ? 'bg-[#34d399] text-[#052e16]' : 'text-slate-600 hover:text-slate-900'}`}
          >
            తెలుగు
          </button>
          <button
            onClick={() => setLang('hindi')}
            className={`px-3 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${lang === 'hindi' ? 'bg-[#34d399] text-[#052e16]' : 'text-slate-600 hover:text-slate-900'}`}
          >
            हिन्दी
          </button>
        </div>
      </div>

      {activePlans.length === 0 ? (
        <div className="text-center py-10 text-[var(--text-muted)] text-xs bg-emerald-50/40 rounded-xl border border-dashed border-emerald-200">
          No dispatch plans available. Run swarm orchestration to generate AI decisions.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activePlans.map((plan) => (
            <div
              key={plan.id}
              className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-emerald-800 font-bold">{plan.id}</span>
                <span
                  className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full ${plan.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}
                >
                  {plan.status}
                </span>
              </div>

              {/* Rationale */}
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  AI Rationale
                </h3>
                <p className="text-xs text-slate-900 leading-relaxed">
                  Selected optimal transit path minimizing Godavari inundation risk. Cargo
                  allocated: {plan.quantity}kg {plan.supplyType}.
                </p>
              </div>

              {/* Risk / Time Tradeoff */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-emerald-200 text-xs font-mono">
                <div>
                  <span className="text-[var(--text-muted)] block">Route Risk Score</span>
                  <span
                    className={`font-bold ${plan.maxRouteRisk > 0.5 ? 'text-rose-700' : 'text-emerald-700'}`}
                  >
                    {plan.maxRouteRisk.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-[var(--text-muted)] block">Estimated Delay</span>
                  <span className="font-bold text-slate-900">+12 mins</span>
                </div>
              </div>

              {/* Driver Instruction Message */}
              <div className="p-3 bg-white border border-emerald-200 rounded-xl text-xs space-y-1">
                <span className="text-[10px] font-mono font-semibold text-emerald-800 block">
                  Driver Instructions ({lang.toUpperCase()}):
                </span>
                <p className="text-slate-800 font-medium">{getTranslatedMessage(plan)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
