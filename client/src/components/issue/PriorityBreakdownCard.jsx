import React from 'react';
import { Flame, ShieldAlert, Clock, MapPin, Layers } from 'lucide-react';

export default function PriorityBreakdownCard({ score, breakdown }) {
  const finalScore = score || 50;
  const b = breakdown || { severityScore: 20, duplicateScore: 10, locationScore: 15, ageScore: 5 };

  let badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
  let barGradient = 'from-emerald-500 to-teal-400';
  let label = 'Low Priority';

  if (finalScore >= 75) {
    badgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/40';
    barGradient = 'from-rose-500 to-red-600';
    label = 'Critical Priority';
  } else if (finalScore >= 55) {
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    barGradient = 'from-amber-500 to-orange-500';
    label = 'High Priority';
  } else if (finalScore >= 35) {
    badgeColor = 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40';
    barGradient = 'from-yellow-500 to-amber-400';
    label = 'Medium Priority';
  }

  return (
    <div className="p-4 rounded-xl glass-card bg-slate-900/80 border border-slate-800 space-y-4">
      {/* Header & Overall Score */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div>
          <span className="text-xs font-semibold text-slate-400 block uppercase tracking-wider">Transparent Priority Engine</span>
          <span className="text-lg font-extrabold text-slate-100 flex items-center gap-2">
            Score: <span className="text-cyan-400">{finalScore} / 100</span>
          </span>
        </div>
        <div className={`px-3 py-1 rounded-lg text-xs font-bold uppercase border ${badgeColor}`}>
          {label}
        </div>
      </div>

      {/* Main Score Bar */}
      <div>
        <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${barGradient} transition-all duration-500`}
            style={{ width: `${finalScore}%` }}
          />
        </div>
      </div>

      {/* Factor Breakdown Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs pt-1">
        {/* Severity (40%) */}
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span className="font-semibold text-[11px]">Severity (40%)</span>
          </div>
          <div className="font-extrabold text-slate-100 text-sm">+{b.severityScore} pts</div>
        </div>

        {/* Duplicates (20%) */}
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-semibold text-[11px]">Duplicates (20%)</span>
          </div>
          <div className="font-extrabold text-slate-100 text-sm">+{b.duplicateScore} pts</div>
        </div>

        {/* Location (20%) */}
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-semibold text-[11px]">Location (20%)</span>
          </div>
          <div className="font-extrabold text-slate-100 text-sm">+{b.locationScore} pts</div>
        </div>

        {/* Age (20%) */}
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800">
          <div className="flex items-center gap-1.5 text-slate-400 mb-1">
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span className="font-semibold text-[11px]">Age Factor (20%)</span>
          </div>
          <div className="font-extrabold text-slate-100 text-sm">+{b.ageScore} pts</div>
        </div>
      </div>
    </div>
  );
}
