import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Shield, AlertTriangle, CheckCircle2, Clock, Layers, Filter, Eye, ArrowRight, RefreshCw } from 'lucide-react';

const COLORS = ['#0284c7', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#64748b'];

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ total_issues: 0, pending_count: 0, high_critical_count: 0, resolved_count: 0 });
  const [catData, setCatData] = useState([]);
  const [statusData, setStatusData] = useState([]);

  // Filters
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [dupOnly, setDupOnly] = useState(false);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminData();
  }, [statusFilter, categoryFilter, severityFilter, dupOnly]);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // Fetch Issues with filters
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (severityFilter !== 'all') params.append('severity', severityFilter);
      if (dupOnly) params.append('is_duplicate', 'true');

      const [issueRes, analyticsRes] = await Promise.all([
        api.get(`/admin/issues?${params.toString()}`),
        api.get('/admin/analytics')
      ]);

      setIssues(issueRes.data.issues || []);
      setStats(analyticsRes.data.stats || {});
      setCatData(analyticsRes.data.category_counts || []);
      setStatusData(analyticsRes.data.status_counts || []);
    } catch (err) {
      console.warn('Admin fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold mb-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Admin Authority Triage Portal</span>
          </div>
          <h1 className="text-3xl font-black text-slate-100">Municipal Operations Dashboard</h1>
        </div>

        <button
          onClick={fetchAdminData}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 flex items-center gap-1.5 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-1">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Reports</span>
          <div className="text-3xl font-black text-slate-100">{stats.total_issues}</div>
          <span className="text-[11px] text-slate-500 block">Submitted across district</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-amber-500/30 bg-amber-950/10 space-y-1">
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">High / Critical Priority</span>
          <div className="text-3xl font-black text-amber-300">{stats.high_critical_count}</div>
          <span className="text-[11px] text-amber-400/80 block">Requires immediate action</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-cyan-500/30 bg-cyan-950/10 space-y-1">
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider">Pending Triage</span>
          <div className="text-3xl font-black text-cyan-300">{stats.pending_count}</div>
          <span className="text-[11px] text-cyan-400/80 block">Awaiting official verification</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-emerald-500/30 bg-emerald-950/10 space-y-1">
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Resolved Issues</span>
          <div className="text-3xl font-black text-emerald-300">{stats.resolved_count}</div>
          <span className="text-[11px] text-emerald-400/80 block">Successfully completed</span>
        </div>
      </div>

      {/* Analytics Recharts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Bar Chart */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Issues by Category</h3>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={catData}>
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                <Bar dataKey="count" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie Chart */}
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Workflow Status Pipeline</h3>
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusData} dataKey="count" nameKey="status" cx="50%" cy="50%" outerRadius={70} label>
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-card p-4 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-bold text-slate-300 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-cyan-400" /> Filter Queue:
          </span>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="reported">Reported</option>
            <option value="ai_analyzed">AI Analyzed</option>
            <option value="verified">Verified</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-medium capitalize"
          >
            <option value="all">All Categories</option>
            <option value="pothole">Pothole</option>
            <option value="garbage">Garbage</option>
            <option value="streetlight">Streetlight</option>
            <option value="water_leakage">Water Leakage</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 font-medium uppercase"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <label className="flex items-center gap-1.5 text-slate-300 font-medium cursor-pointer">
            <input
              type="checkbox"
              checked={dupOnly}
              onChange={(e) => setDupOnly(e.target.checked)}
              className="rounded bg-slate-950 border-slate-800 text-cyan-500"
            />
            <span>Duplicates Only</span>
          </label>
        </div>

        <div className="text-slate-400 font-medium">
          Showing <strong>{issues.length}</strong> prioritized reports
        </div>
      </div>

      {/* Main Priority Issue Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/90 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-4 py-3.5">Priority</th>
                <th className="px-4 py-3.5">Issue & Category</th>
                <th className="px-4 py-3.5">AI-Estimated Severity</th>
                <th className="px-4 py-3.5">150m Duplicates</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400">Loading issues...</td>
                </tr>
              ) : issues.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-500">No issues match current filter criteria.</td>
                </tr>
              ) : (
                issues.map((iss) => (
                  <tr key={iss.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3 font-extrabold text-sm">
                      <span className={`px-2 py-1 rounded-md ${
                        iss.priority_score >= 75
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          : iss.priority_score >= 55
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      }`}>
                        {iss.priority_score}/100
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-slate-100">{iss.title}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2">
                        <span className="capitalize text-cyan-400">{iss.category}</span>
                        <span>•</span>
                        <span>{iss.address_text || 'Local Area'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 uppercase text-[11px] font-bold">
                      <span className={`px-2 py-0.5 rounded ${
                        iss.severity === 'critical' ? 'text-rose-400' : iss.severity === 'high' ? 'text-amber-400' : 'text-slate-300'
                      }`}>
                        {iss.severity}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {iss.is_duplicate_flagged ? (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Flagged Duplicate
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500">Unique</span>
                      )}
                    </td>
                    <td className="px-4 py-3 capitalize text-[11px]">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
                        {iss.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/issue/${iss.id}`}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 transition-colors"
                      >
                        <span>Triage</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
