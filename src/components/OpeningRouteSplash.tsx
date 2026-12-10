/** Opening zig-zag route-delivery splash animation transitioning smoothly into the Relief Swarm main page. */

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Truck, MapPin, ShieldAlert, ArrowRight, CheckCircle2 } from 'lucide-react';

interface OpeningRouteSplashProps {
  onComplete: () => void;
}

const ZIGZAG_PATH = 'M 45 128 L 145 36 L 250 132 L 355 34 L 455 122';

const CHECKPOINTS = [
  { x: 45, y: 128, pct: 0, label: 'Central Depot' },
  { x: 145, y: 36, pct: 25, label: 'NH-30 Turn' },
  { x: 250, y: 132, pct: 50, label: 'Godavari Bridge' },
  { x: 355, y: 34, pct: 75, label: 'Flood Bypass' },
  { x: 455, y: 122, pct: 98, label: 'Sarapaka Camp' },
];

export const OpeningRouteSplash: React.FC<OpeningRouteSplashProps> = ({ onComplete }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const pulseRef = useRef<SVGCircleElement | null>(null);
  const vehicleRef = useRef<HTMLDivElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const finishedRef = useRef(false);

  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Initializing Godavari Relief Corridor...');

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishSplash = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    const pathEl = pathRef.current;
    const hasSvgGeometry =
      pathEl &&
      typeof pathEl.getTotalLength === 'function' &&
      typeof pathEl.getPointAtLength === 'function';
    const totalLen = hasSvgGeometry ? pathEl.getTotalLength() : 580;

    if (pathEl) {
      pathEl.style.strokeDasharray = String(totalLen);
      pathEl.style.strokeDashoffset = String(totalLen);
    }

    const ctx = gsap.context(() => {
      const stateObj = { p: 0 };

      const tl = gsap.timeline({
        onComplete: () => {
          if (containerRef.current) {
            gsap.to(containerRef.current, {
              opacity: 0,
              duration: 0.5,
              ease: 'power2.inOut',
              onComplete: finishSplash,
            });
          } else {
            finishSplash();
          }
        },
      });

      tl.to(stateObj, {
        p: 100,
        duration: 5.0,
        ease: 'power1.inOut',
        onUpdate: () => {
          const pct = Math.round(stateObj.p);
          setProgress(pct);

          if (pct < 25) {
            setStatusLabel('Leg 1/4 · Dispatching from Central Depot...');
          } else if (pct < 50) {
            setStatusLabel('Leg 2/4 · Navigating NH-30 Zig-Zag Corridor...');
          } else if (pct < 75) {
            setStatusLabel('Leg 3/4 · Crossing Godavari Bridge & Avoiding Flood Zone...');
          } else if (pct < 96) {
            setStatusLabel('Leg 4/4 · Final Approach via High-Ground Bypass...');
          } else {
            setStatusLabel('Route Verified · Entering Relief Swarm Command Center');
          }

          if (pathEl) {
            pathEl.style.strokeDashoffset = String(totalLen * (1 - stateObj.p / 100));
          }

          if (vehicleRef.current) {
            if (hasSvgGeometry) {
              const dist = (stateObj.p / 100) * totalLen;
              const pt = pathEl.getPointAtLength(dist);
              const nextPt = pathEl.getPointAtLength(Math.min(totalLen, dist + 2));
              const angle = Math.atan2(nextPt.y - pt.y, nextPt.x - pt.x) * (180 / Math.PI);
              const clampedTilt = Math.max(-18, Math.min(18, angle * 0.35));

              vehicleRef.current.style.left = `${(pt.x / 500) * 100}%`;
              vehicleRef.current.style.top = `${(pt.y / 170) * 100}%`;
              vehicleRef.current.style.transform = `translate(-50%, -50%) rotate(${clampedTilt.toFixed(1)}deg)`;
            } else {
              const x = 9 + (stateObj.p / 100) * 82;
              vehicleRef.current.style.left = `${x}%`;
            }
          }
        },
      });

      if (pulseRef.current) {
        gsap.to(pulseRef.current, {
          scale: 2.0,
          opacity: 0,
          duration: 1.1,
          repeat: -1,
          transformOrigin: 'center',
          ease: 'power1.out',
        });
      }
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label="Opening emergency route animation"
      className="fixed inset-0 z-[200] bg-[#f6fdf9] flex flex-col items-center justify-center p-6"
    >
      <div className="w-full max-w-2xl bg-white border border-emerald-200 rounded-3xl p-8 shadow-xl shadow-emerald-100/80 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#34d399] flex items-center justify-center text-[#052e16] shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-900 m-0">Relief Swarm</p>
              <p className="text-xs text-slate-600 m-0">Multi-Waypoint Emergency Route Telemetry</p>
            </div>
          </div>

          <button
            type="button"
            onClick={finishSplash}
            className="px-3.5 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-950 border border-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Skip Intro</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Animated Zig-Zag Supply Delivery Route Canvas */}
        <div className="relative h-64 rounded-2xl bg-emerald-50/70 border border-emerald-200 overflow-hidden px-4 py-4 flex items-center">
          {/* Subtle grid */}
          <div className="absolute inset-0 opacity-35 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px]" />

          {/* Zig-Zag Route SVG */}
          <div className="relative w-full h-full">
            <svg
              viewBox="0 0 500 170"
              preserveAspectRatio="none"
              className="w-full h-full relative z-10 overflow-visible"
              aria-hidden="true"
            >
              {/* Dashed base zig-zag path */}
              <path
                d={ZIGZAG_PATH}
                fill="none"
                stroke="#a7f3d0"
                strokeWidth="5"
                strokeDasharray="8 8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Active mint zig-zag route trace */}
              <path
                ref={pathRef}
                d={ZIGZAG_PATH}
                fill="none"
                stroke="#10b981"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Waypoint Nodes */}
              {CHECKPOINTS.map((cp, idx) => {
                const reached = progress >= cp.pct;
                const isEnd = idx === CHECKPOINTS.length - 1;
                return (
                  <g key={cp.label}>
                    {isEnd && (
                      <circle
                        ref={pulseRef}
                        cx={cp.x}
                        cy={cp.y}
                        r="12"
                        fill="#34d399"
                        opacity="0.55"
                      />
                    )}
                    <circle
                      cx={cp.x}
                      cy={cp.y}
                      r={idx === 0 || isEnd ? 9 : 6.5}
                      fill={reached ? '#10b981' : '#ffffff'}
                      stroke={reached ? '#064e3b' : '#6ee7b7'}
                      strokeWidth="3"
                    />
                  </g>
                );
              })}
            </svg>

            {/* Moving Delivery Vehicle Badge gliding along exact zig-zag path */}
            <div
              ref={vehicleRef}
              style={{ left: '9%', top: '75%', transform: 'translate(-50%, -50%)' }}
              className="absolute z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#34d399] text-[#052e16] border-2 border-white shadow-md text-xs font-bold whitespace-nowrap"
            >
              <Truck className="w-4 h-4" />
              <span>Relief Unit</span>
            </div>
          </div>
        </div>

        {/* Waypoint Checkpoints Strip */}
        <div className="grid grid-cols-5 gap-2 text-[11px]">
          {CHECKPOINTS.map((cp) => {
            const reached = progress >= cp.pct;
            return (
              <div
                key={cp.label}
                className={`px-2 py-1.5 rounded-xl border text-center font-medium transition-colors flex flex-col items-center gap-1 ${
                  reached
                    ? 'bg-emerald-100 border-emerald-300 text-emerald-950 font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                {reached ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                )}
                <span className="truncate w-full">{cp.label}</span>
              </div>
            );
          })}
        </div>

        {/* Status & Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-800">{statusLabel}</span>
            <span className="font-mono font-bold text-emerald-800">{progress}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-emerald-100 overflow-hidden">
            <div
              className="h-full bg-[#34d399] transition-all duration-75 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
