import React, { useEffect, useState } from 'react';
import api from '../services/api';
import IssueMap from '../components/map/IssueMap';
import { MapPin, Filter, Eye } from 'lucide-react';

export default function PublicMapPage() {
  const [issues, setIssues] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      const res = await api.get('/issues/public');
      setIssues(res.data.issues || []);
    } catch (err) {
      console.warn('Failed to load map issues:', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = category === 'all' ? issues : issues.filter(i => i.category === category);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-100 flex items-center gap-2">
            <MapPin className="w-7 h-7 text-cyan-400" />
            <span>Interactive Neighborhood Map</span>
          </h1>
          <p className="text-xs text-slate-400">Explore issues color-coded by transparent priority score</p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="text-slate-400 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-cyan-400" /> Category:
          </span>
          {['all', 'pothole', 'garbage', 'streetlight', 'water_leakage'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg border capitalize transition-all ${
                category === cat
                  ? 'bg-cyan-500 text-slate-950 font-extrabold border-cyan-400 shadow-md'
                  : 'bg-slate-900/80 text-slate-300 border-slate-800 hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[600px]">
        <IssueMap issues={filtered} height="100%" />
      </div>
    </div>
  );
}
