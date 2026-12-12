import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AIBadge from '../components/issue/AIBadge';
import DuplicateCard from '../components/issue/DuplicateCard';
import PriorityBreakdownCard from '../components/issue/PriorityBreakdownCard';
import StatusTimeline from '../components/issue/StatusTimeline';
import { MapPin, Calendar, User, ArrowLeft, Shield, CheckCircle2, MessageSquare, AlertCircle } from 'lucide-react';

export default function IssueDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin status change controls
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');

  useEffect(() => {
    fetchIssueDetail();
  }, [id]);

  const fetchIssueDetail = async () => {
    try {
      const res = await api.get(`/issues/${id}`);
      setIssue(res.data.issue);
      setNewStatus(res.data.issue.status);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load issue detail.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setUpdating(true);
    setUpdateMsg('');
    try {
      await api.patch(`/admin/issues/${id}/status`, {
        status: newStatus,
        remarks: remarks || `Status updated to ${newStatus} by Admin`
      });
      setUpdateMsg('Status successfully updated!');
      fetchIssueDetail(); // Refresh data
    } catch (err) {
      setUpdateMsg('Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center text-slate-400 text-xs">
        Loading CivicLens Issue Records...
      </div>
    );
  }

  if (error || !issue) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl">
          {error || 'Issue record not found.'}
        </div>
        <Link to="/" className="text-xs font-semibold text-cyan-400 hover:underline inline-flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 space-y-8">
      {/* Top Navigation */}
      <Link to="/" className="text-xs font-semibold text-slate-400 hover:text-cyan-400 inline-flex items-center gap-1 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Issues</span>
      </Link>

      {/* Main Header */}
      <div className="glass-card p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">{issue.category}</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-100">{issue.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-slate-800 text-slate-200 border border-slate-700 capitalize">
              {issue.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        {/* Reporter Meta Info */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1">
            <User className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reported by: <strong>{issue.reporter_name || 'Citizen'}</strong></span>
          </span>
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span>{issue.address_text || 'Local Area'}</span>
          </span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>{new Date(issue.created_at).toLocaleString()}</span>
          </span>
        </div>
      </div>

      {/* 2 Column Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Image, Description, Map Coordinates */}
        <div className="space-y-6">
          <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-4">
            {issue.images && issue.images[0] ? (
              <img
                src={issue.images[0].image_url}
                alt={issue.title}
                className="w-full h-72 object-cover rounded-xl border border-slate-800 shadow-md"
              />
            ) : (
              <div className="w-full h-48 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-center text-xs text-slate-500">
                No image available
              </div>
            )}

            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-200">Issue Description</h3>
              <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                {issue.description}
              </p>
            </div>
          </div>

          {/* Workflow Status Timeline */}
          <StatusTimeline currentStatus={issue.status} history={issue.status_history} />
        </div>

        {/* Right Column: AI Analysis, Duplicate Engine, Priority Score, Admin Controls */}
        <div className="space-y-6">
          {/* AI Badge */}
          <AIBadge analysis={issue.ai_analysis} />

          {/* Duplicate Card */}
          <DuplicateCard duplicateDetection={issue.duplicate_detection} />

          {/* Priority Score Breakdown */}
          <PriorityBreakdownCard score={issue.priority_score} breakdown={issue.priority_breakdown} />

          {/* ADMIN RESOLUTION CONTROL PANEL */}
          {user?.role === 'admin' && (
            <div className="glass-card p-5 rounded-2xl border border-amber-500/40 bg-amber-950/10 space-y-4">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-sm border-b border-amber-500/30 pb-2">
                <Shield className="w-4 h-4 text-amber-400" />
                <span>Admin Authority Resolution Controls</span>
              </div>

              {updateMsg && (
                <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs rounded-lg">
                  {updateMsg}
                </div>
              )}

              <form onSubmit={handleUpdateStatus} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Advance Status Workflow</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500 capitalize"
                  >
                    <option value="reported">Reported</option>
                    <option value="ai_analyzed">AI Analyzed</option>
                    <option value="verified">Verified (Official Review)</option>
                    <option value="in_progress">In Progress (Dispatch Team)</option>
                    <option value="resolved">Resolved (Complete)</option>
                    <option value="rejected">Rejected (Invalid/Duplicate)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Official Admin Remarks</label>
                  <input
                    type="text"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="e.g. Municipal PWD team dispatched to site."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-md transition-all"
                >
                  {updating ? 'Updating Workflow...' : 'Update Status & Log Audit Trail'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
