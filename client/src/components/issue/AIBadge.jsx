import React from 'react';
import { Bot, CheckCircle2, AlertTriangle, Info, Sparkles } from 'lucide-react';

export default function AIBadge({ analysis }) {
  if (!analysis) {
    return (
      <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-slate-400 text-xs flex items-center gap-2">
        <Info className="w-4 h-4 text-cyan-400" />
        <span>AI Analysis Pending classification...</span>
      </div>
    );
  }

  const { ai_category, ai_severity, confidence, ai_explanation, detected_indicators, analysis_status } = analysis;

  const severityColors = {
    critical: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    high: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    medium: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
    low: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  };

  const confidencePercent = Math.round((confidence || 0.85) * 100);

  return (
    <div className="p-4 rounded-xl glass-card bg-slate-900/80 border border-cyan-500/30 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-500/20 rounded-lg text-cyan-400">
            <Bot className="w-4 h-4" />
          </div>
          <span className="text-sm font-bold text-slate-100 flex items-center gap-1.5">
            AI Vision Classification
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          </span>
        </div>
        <div className="text-xs font-semibold px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
          {confidencePercent}% Confidence
        </div>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <span className="text-slate-400 text-[11px] block uppercase font-medium">Category</span>
          <span className="text-slate-200 font-bold capitalize">{ai_category || 'Unclassified'}</span>
        </div>
        <div>
          <span className="text-slate-400 text-[11px] block uppercase font-medium">AI-Estimated Severity</span>
          <span className={`inline-block px-2 py-0.5 mt-0.5 rounded text-[11px] font-extrabold uppercase border ${severityColors[ai_severity?.toLowerCase()] || severityColors.medium}`}>
            {ai_severity || 'Medium'}
          </span>
        </div>
      </div>

      {/* Explanation */}
      {ai_explanation && (
        <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80 text-xs text-slate-300">
          <span className="font-semibold text-cyan-400 block mb-0.5">Visual Analysis Reason:</span>
          {ai_explanation}
        </div>
      )}

      {/* Detected Indicators */}
      {detected_indicators && detected_indicators.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {detected_indicators.map((ind, idx) => (
            <span key={idx} className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800/80 text-slate-300 border border-slate-700">
              #{ind}
            </span>
          ))}
        </div>
      )}

      {/* Disclaimer */}
      <div className="text-[10px] text-slate-500 italic pt-1 border-t border-slate-800/50">
        * Note: AI results serve as initial triage input into the transparent priority score engine. Authority verification finalizes resolution.
      </div>
    </div>
  );
}
