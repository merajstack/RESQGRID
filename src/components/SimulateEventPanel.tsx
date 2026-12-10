/** Simulate Event panel component with Gemini parse_request SMS integration and form validation. */

import React, { useState } from 'react';
import { EventType, SimulationState } from '../lib/types';
import { callGeminiService } from '../lib/services/llm';
import { CloudRain, Send, AlertCircle, CheckCircle2 } from 'lucide-react';

interface SimulateEventPanelProps {
  state: SimulationState;
  dispatchEvent: (type: EventType, payload: Record<string, any>) => void;
}

export const SimulateEventPanel: React.FC<SimulateEventPanelProps> = ({ state, dispatchEvent }) => {
  const [smsText, setSmsText] = useState('');
  const [rainfallVal, setRainfallVal] = useState(state.rainfallMm.toString());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSmsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!smsText.trim()) {
      setErrorMsg('Please enter a valid emergency SMS request text.');
      return;
    }

    setIsSubmitting(true);
    const res = await callGeminiService('parse_request', { text: smsText });
    setIsSubmitting(false);

    if (res.success && res.data) {
      const parsed = res.data;
      setSuccessMsg(`Successfully parsed SMS via ${res.source.toUpperCase()}: ${parsed.people} people need ${parsed.supplyType} at ${parsed.locationText} (${parsed.urgency} urgency).`);
      dispatchEvent(EventType.DEMAND_REGISTERED, { parsed });
      setSmsText('');
    } else {
      setErrorMsg('Failed to parse request text. Please try again.');
    }
  };

  const handleRainfallUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(rainfallVal);
    if (isNaN(num) || num < 0 || num > 1000) {
      setErrorMsg('Rainfall must be between 0 and 1000 mm.');
      return;
    }
    setErrorMsg(null);
    dispatchEvent(EventType.RAINFALL_UPDATE, { rainfallMm: num, riverLevelM: 45 + num / 20 });
    setSuccessMsg(`Updated rainfall to ${num} mm.`);
  };

  return (
    <section aria-labelledby="simulate-heading" className="bg-[var(--bg-surface)] border border-[var(--border-color)] rounded-xl p-6 space-y-6 shadow-sm">
      <div>
        <h2 id="simulate-heading" className="text-lg font-bold">Simulate Emergency Events & Gemini AI Parser</h2>
        <p className="text-xs text-[var(--text-muted)]">Inject real-time scenarios, weather changes, and parse free-text SMS requests using Gemini AI</p>
      </div>

      {errorMsg && (
        <div id="sim-error" role="alert" className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div role="status" aria-live="polite" className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* SMS / Request Parser Form */}
        <form onSubmit={handleSmsSubmit} className="space-y-4 bg-[var(--bg-card)]/50 p-4 rounded-lg border border-[var(--border-color)]">
          <h3 className="text-sm font-semibold text-white">Parse Emergency SMS (Gemini AI)</h3>
          <div>
            <label htmlFor="sms-input" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Free-text SMS / Distress Call Message
            </label>
            <textarea
              id="sms-input"
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              placeholder="e.g. 150 families stranded near Sarapaka bridge urgently need drinking water and medicine."
              aria-describedby={errorMsg ? 'sim-error' : undefined}
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg p-3 text-xs text-white focus:outline-none focus:border-[var(--accent)] min-h-[90px]"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Parsing via Gemini AI...' : 'Parse & Register Request'}</span>
          </button>
        </form>

        {/* Weather / Rainfall Simulator Form */}
        <form onSubmit={handleRainfallUpdate} className="space-y-4 bg-[var(--bg-card)]/50 p-4 rounded-lg border border-[var(--border-color)]">
          <h3 className="text-sm font-semibold text-white">Weather & Flood Injector</h3>
          <div>
            <label htmlFor="rainfall-input" className="block text-xs font-medium text-[var(--text-muted)] mb-1">
              Rainfall Intensity (mm / 24h)
            </label>
            <input
              id="rainfall-input"
              type="number"
              value={rainfallVal}
              onChange={(e) => setRainfallVal(e.target.value)}
              aria-describedby={errorMsg ? 'sim-error' : undefined}
              className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-all flex items-center justify-center gap-2 cursor-pointer mt-7"
          >
            <CloudRain className="w-4 h-4" />
            <span>Update Rainfall & Hazards</span>
          </button>
        </form>
      </div>
    </section>
  );
};
