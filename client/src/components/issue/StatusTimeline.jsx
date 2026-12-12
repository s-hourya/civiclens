import React from 'react';
import { CheckCircle2, Clock, ShieldCheck, Wrench, CheckCheck, XCircle } from 'lucide-react';

export default function StatusTimeline({ currentStatus, history = [] }) {
  const steps = [
    { key: 'reported', label: 'Reported', icon: Clock },
    { key: 'ai_analyzed', label: 'AI Analyzed', icon: ShieldCheck },
    { key: 'verified', label: 'Verified', icon: ShieldCheck },
    { key: 'in_progress', label: 'In Progress', icon: Wrench },
    { key: 'resolved', label: 'Resolved', icon: CheckCheck }
  ];

  const statusOrder = ['reported', 'ai_analyzed', 'verified', 'in_progress', 'resolved'];
  const currentIndex = statusOrder.indexOf(currentStatus) !== -1 ? statusOrder.indexOf(currentStatus) : 0;
  const isRejected = currentStatus === 'rejected';

  return (
    <div className="p-4 rounded-xl glass-card bg-slate-900/80 border border-slate-800 space-y-4">
      <h3 className="text-sm font-bold text-slate-100 border-b border-slate-800 pb-2">
        Resolution Workflow Lifecycle
      </h3>

      {isRejected ? (
        <div className="p-3 bg-rose-950/40 border border-rose-800 text-rose-300 rounded-lg text-xs flex items-center gap-2">
          <XCircle className="w-4 h-4 text-rose-400" />
          <span>This issue report was reviewed and marked as Rejected.</span>
        </div>
      ) : (
        <div className="relative flex items-center justify-between py-2 px-1">
          {/* Connector Line */}
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-slate-800 -z-0" />
          <div
            className="absolute left-4 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500 -z-0"
            style={{ width: `${(currentIndex / (steps.length - 1)) * 92}%` }}
          />

          {/* Step Badges */}
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentIndex;
            const isCurrent = idx === currentIndex;
            const IconComponent = step.icon;

            return (
              <div key={step.key} className="flex flex-col items-center relative z-10 group">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    isCompleted
                      ? isCurrent
                        ? 'bg-cyan-500 text-slate-950 ring-4 ring-cyan-500/20 scale-110 shadow-lg shadow-cyan-500/30'
                        : 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                  }`}
                >
                  <IconComponent className="w-4 h-4" />
                </div>
                <span
                  className={`text-[11px] font-semibold mt-1.5 transition-colors ${
                    isCompleted ? (isCurrent ? 'text-cyan-400 font-bold' : 'text-slate-200') : 'text-slate-500'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* History Log Table */}
      {history && history.length > 0 && (
        <div className="pt-2 border-t border-slate-800/60 space-y-2">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
            Audit Trail History ({history.length})
          </span>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {history.map((item, idx) => (
              <div key={idx} className="bg-slate-950/60 p-2 rounded border border-slate-800 text-xs flex justify-between items-start">
                <div>
                  <span className="font-semibold text-cyan-300 capitalize">{item.new_status.replace('_', ' ')}</span>
                  <span className="text-slate-400 text-[11px] ml-2">by {item.actor_name || 'System'}</span>
                  {item.remarks && <p className="text-[11px] text-slate-300 italic mt-0.5">{item.remarks}</p>}
                </div>
                <span className="text-[10px] text-slate-500 shrink-0">
                  {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
