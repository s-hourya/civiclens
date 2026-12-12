import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import IssueMap from '../components/map/IssueMap';
import AIBadge from '../components/issue/AIBadge';
import DuplicateCard from '../components/issue/DuplicateCard';
import PriorityBreakdownCard from '../components/issue/PriorityBreakdownCard';
import { Camera, MapPin, Upload, Sparkles, AlertCircle, ArrowRight, CheckCircle2, Image as ImageIcon } from 'lucide-react';

// Preset sample photos for fast demo execution during presentation!
const PRESET_PHOTOS = [
  {
    name: 'Road Pothole',
    url: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=600&auto=format&fit=crop&q=80',
    category: 'pothole',
    desc: 'Large dangerous asphalt pothole near traffic intersection.'
  },
  {
    name: 'Garbage Waste',
    url: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?w=600&auto=format&fit=crop&q=80',
    category: 'garbage',
    desc: 'Overflowing trash dump on sidewalk near market entrance.'
  },
  {
    name: 'Streetlight Failure',
    url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=600&auto=format&fit=crop&q=80',
    category: 'streetlight',
    desc: 'Broken dark streetlight pole creating nighttime hazard.'
  }
];

export default function SubmitIssue() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryHint, setCategoryHint] = useState('pothole');
  const [addressText, setAddressText] = useState('Connaught Place Ring Road, Delhi');
  const [position, setPosition] = useState([28.6139, 77.2090]); // Delhi demo lat/lon
  const [imageFile, setImageFile] = useState(null);
  const [selectedPreset, setSelectedPreset] = useState(PRESET_PHOTOS[0].url);

  const [loading, setLoading] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSelectPreset = (preset) => {
    setSelectedPreset(preset.url);
    setImageFile(null);
    setCategoryHint(preset.category);
    if (!title) setTitle(preset.name);
    if (!description) setDescription(preset.desc);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('title', title || 'Neighborhood Issue Report');
      formData.append('description', description);
      formData.append('category', categoryHint);
      formData.append('latitude', position[0]);
      formData.append('longitude', position[1]);
      formData.append('address_text', addressText);

      if (imageFile) {
        formData.append('image', imageFile);
      } else {
        formData.append('image_url_override', selectedPreset);
      }

      const res = await api.post('/issues', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setSubmittedResult(res.data.issue);
    } catch (err) {
      console.error('Submission error:', err);
      setError(err.response?.data?.error || 'Failed to submit issue. Please check server log.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      {/* Header */}
      <div className="space-y-1 text-center sm:text-left">
        <h1 className="text-3xl font-black text-slate-100 flex items-center gap-2 justify-center sm:justify-start">
          <Camera className="w-8 h-8 text-cyan-400" />
          <span>Report a Neighborhood Issue</span>
        </h1>
        <p className="text-xs text-slate-400">
          Upload photo & location. AI instant-classifies hazard, checks 150m duplicate density & computes transparent priority.
        </p>
      </div>

      {/* SUCCESS RESULT SCREEN AFTER SUBMISSION */}
      {submittedResult ? (
        <div className="glass-card p-6 sm:p-8 rounded-2xl border border-cyan-500/40 space-y-6 animate-fadeIn">
          <div className="flex items-center gap-3 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-sm font-bold">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <span>Issue Successfully Submitted & AI Analyzed!</span>
              <span className="text-xs font-normal block text-emerald-400/80">Issue ID: {submittedResult.id}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Image + Basic Details */}
            <div className="space-y-4">
              <img
                src={submittedResult.image_url}
                alt={submittedResult.title}
                className="w-full h-56 object-cover rounded-xl border border-slate-800 shadow-md"
              />
              <div>
                <span className="text-xs font-semibold text-cyan-400 uppercase tracking-wider block">Title & Location</span>
                <h2 className="text-xl font-bold text-slate-100">{submittedResult.title}</h2>
                <p className="text-xs text-slate-300 mt-1">{submittedResult.description}</p>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{submittedResult.address_text}</span>
                </div>
              </div>
            </div>

            {/* Right Column: AI Analysis + Duplicate Card + Priority Score */}
            <div className="space-y-4">
              <AIBadge analysis={submittedResult.ai_analysis} />
              <DuplicateCard duplicateDetection={submittedResult.duplicate_detection} />
              <PriorityBreakdownCard score={submittedResult.priority_score} breakdown={submittedResult.priority_breakdown} />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-800">
            <Link
              to={`/issue/${submittedResult.id}`}
              className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 transition-all shadow-md"
            >
              <span>View Full Issue Detail Page</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <button
              onClick={() => setSubmittedResult(null)}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-colors border border-slate-700"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      ) : (
        /* FORM INPUT SCREEN */
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Left 2 Columns: Inputs */}
          <div className="md:col-span-2 space-y-6">
            <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 border-b border-slate-800 pb-2">
                <Upload className="w-4 h-4 text-cyan-400" />
                <span>1. Upload Photo & Quick Presets</span>
              </h2>

              {/* Preset Image Shortcuts for Hackathon Presentation */}
              <div className="space-y-2">
                <span className="text-xs text-slate-400 font-semibold block">Quick Demo Photo Presets:</span>
                <div className="grid grid-cols-3 gap-2">
                  {PRESET_PHOTOS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectPreset(preset)}
                      className={`p-2 rounded-xl border text-left text-xs transition-all ${
                        selectedPreset === preset.url && !imageFile
                          ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200 ring-2 ring-cyan-500/20'
                          : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <img src={preset.url} alt={preset.name} className="w-full h-16 object-cover rounded-lg mb-1" />
                      <span className="font-bold block truncate">{preset.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Or Custom Upload Dropzone */}
              <div className="space-y-2">
                <span className="text-xs text-slate-400 font-semibold block">Or Upload Local Photo File:</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      setImageFile(e.target.files[0]);
                    }
                  }}
                  className="w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30 file:cursor-pointer"
                />
              </div>

              {/* Issue Description */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Issue Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Deep Pothole on Ring Road near Metro Pillar"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Detailed Description</label>
                  <textarea
                    rows={3}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the hazard, size, potential danger, or safety concern..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Category Hint</label>
                    <select
                      value={categoryHint}
                      onChange={(e) => setCategoryHint(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 capitalize"
                    >
                      <option value="pothole">Pothole</option>
                      <option value="garbage">Garbage Waste</option>
                      <option value="streetlight">Streetlight Failure</option>
                      <option value="water_leakage">Water Leakage</option>
                      <option value="road_damage">Road Damage</option>
                      <option value="other">Other Civic Issue</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Address / Landmark</label>
                    <input
                      type="text"
                      value={addressText}
                      onChange={(e) => setAddressText(e.target.value)}
                      placeholder="e.g. Connaught Place, Block B"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Map Picker & Submit Button */}
          <div className="space-y-6">
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-3">
              <h2 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <span>2. Select Pin on Map</span>
              </h2>
              <p className="text-[11px] text-slate-400">Click anywhere on the map to set location coordinates.</p>
              <div className="h-[220px]">
                <IssueMap
                  selectedPosition={position}
                  onSelectPosition={(pos) => setPosition(pos)}
                  isPicker={true}
                  height="100%"
                />
              </div>
              <div className="text-[10px] text-slate-400 flex items-center justify-between font-mono bg-slate-950 p-2 rounded-lg border border-slate-800">
                <span>Lat: {position[0].toFixed(4)}</span>
                <span>Lon: {position[1].toFixed(4)}</span>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-sm shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 transition-all hover:scale-105"
            >
              {loading ? (
                <span>Running AI Vision & 150m Duplicate Check...</span>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Submit & Trigger AI Analysis</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
