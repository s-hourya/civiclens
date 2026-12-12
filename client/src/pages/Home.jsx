import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import IssueMap from '../components/map/IssueMap';
import { Eye, Sparkles, Layers, ShieldCheck, ArrowRight, AlertTriangle, CheckCircle, MapPin, Activity } from 'lucide-react';

export default function Home() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPublicIssues();
  }, []);

  const fetchPublicIssues = async () => {
    try {
      const res = await api.get('/issues/public');
      setIssues(res.data.issues || []);
    } catch (err) {
      console.warn('Failed to load home issues:', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Banner */}
      <section className="relative overflow-hidden pt-12 pb-16 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold animate-pulse">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>AI Vision & Transparent Priority Engine Active</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight">
          Report it. Understand it.{' '}
          <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 bg-clip-text text-transparent block sm:inline">
            Prioritize it. Resolve it.
          </span>
        </h1>

        <p className="text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
          CivicLens transforms raw citizen complaint photos into structured municipal intelligence using AI vision classification, 150m duplicate detection, and transparent priority scoring.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            to="/submit"
            className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition-all hover:scale-105"
          >
            <span>Report an Issue Now</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/map"
            className="px-6 py-3.5 rounded-xl glass-card bg-slate-900/80 text-slate-200 hover:text-white font-bold text-sm border border-slate-700 flex items-center gap-2 hover:border-slate-500 transition-all"
          >
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>Explore Live Map</span>
          </Link>
        </div>
      </section>

      {/* 4 Differentiating Pillar Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 w-max rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Eye className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-slate-100">AI Vision Analysis</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Extracts category, visual indicators, and AI-estimated severity from photo uploads with automatic pending fallbacks.
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 w-max rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-slate-100">150m Duplicate Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Flags nearby existing reports within 150 meters to prevent duplicate clutter and measure civic problem density.
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 w-max rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-slate-100">Transparent Priority</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Deterministic 4-factor score: Severity (40%) + Duplicates (20%) + Location (20%) + Age (20%).
          </p>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="p-2.5 w-max rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-base text-slate-100">Resolution Workflow</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Audit-trailed lifecycle from initial report → AI triage → official verification → resolution.
          </p>
        </div>
      </section>

      {/* Live Map Preview Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-100">Live Neighborhood Map</h2>
            <p className="text-xs text-slate-400">Color-coded markers scaled by transparent priority score</p>
          </div>
          <Link to="/map" className="text-xs font-semibold text-cyan-400 hover:underline flex items-center gap-1">
            <span>View Full Map</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="h-[400px]">
          <IssueMap issues={issues} height="100%" />
        </div>
      </section>
    </div>
  );
}
