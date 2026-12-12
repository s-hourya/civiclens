import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { PlusCircle, Clock, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

export default function CitizenDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    try {
      const res = await api.get('/issues/my-reports');
      setIssues(res.data.issues || []);
    } catch (err) {
      console.warn('Failed to fetch my reports:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-100">My Issue Reports</h1>
          <p className="text-xs text-slate-400">Track status timeline and AI classification of your reported neighborhood issues</p>
        </div>
        <Link
          to="/submit"
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Submit New Issue</span>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs">Loading your reported issues...</div>
      ) : issues.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl border border-slate-800 space-y-4">
          <Clock className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No issues reported yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't submitted any neighborhood issues. Click below to submit your first report with AI analysis.
          </p>
          <Link
            to="/submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl transition-colors"
          >
            <span>Report First Issue</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {issues.map((issue) => (
            <div key={issue.id} className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                {issue.image_url && (
                  <img src={issue.image_url} alt={issue.title} className="w-full h-40 object-cover rounded-xl border border-slate-800" />
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                    {issue.category}
                  </span>
                  <span className="text-xs font-bold text-amber-400">
                    Priority {issue.priority_score}/100
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-100 line-clamp-2">{issue.title}</h3>
                <p className="text-xs text-slate-400 line-clamp-2">{issue.description}</p>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-300 capitalize">
                  Status: {issue.status.replace('_', ' ')}
                </span>
                <Link
                  to={`/issue/${issue.id}`}
                  className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1"
                >
                  <span>Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
