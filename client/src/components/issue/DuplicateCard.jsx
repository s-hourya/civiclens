import React from 'react';
import { Copy, AlertCircle, CheckCircle, Navigation } from 'lucide-react';

export default function DuplicateCard({ duplicateDetection }) {
  if (!duplicateDetection) return null;

  const { is_duplicate, match_count, summary, matches } = duplicateDetection;

  if (!is_duplicate || !matches || matches.length === 0) {
    return (
      <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-800/40 text-xs text-emerald-300 flex items-center gap-2.5">
        <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
        <div>
          <span className="font-semibold block">Unique Issue Confirmed</span>
          <span className="text-[11px] text-emerald-400/80">No nearby duplicate reports found within 150m.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl glass-card bg-amber-950/20 border border-amber-500/40 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          <span>Possible Duplicate Detected</span>
        </div>
        <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30">
          {match_count} Match{match_count > 1 ? 'es' : ''}
        </span>
      </div>

      <p className="text-xs text-slate-300">{summary}</p>

      <div className="space-y-2 pt-1">
        {matches.map((match, idx) => (
          <div key={idx} className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800 text-xs space-y-1">
            <div className="flex items-center justify-between font-semibold text-slate-200">
              <span className="truncate max-w-[200px]">{match.title}</span>
              <span className="text-cyan-400 flex items-center gap-1 text-[11px]">
                <Navigation className="w-3 h-3" />
                {match.distance_meters}m away
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-2">
              <span>Category: <strong className="text-slate-300 capitalize">{match.category}</strong></span>
              <span>•</span>
              <span className="text-amber-400 font-medium">{match.reason}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
