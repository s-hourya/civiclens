import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Shield, Eye } from 'lucide-react';

// Custom Map Pins Generator
function createCustomIcon(priorityScore = 50, category = 'pothole') {
  let color = '#3b82f6'; // blue default
  if (priorityScore >= 75) color = '#ef4444'; // red critical
  else if (priorityScore >= 55) color = '#f97316'; // orange high
  else if (priorityScore >= 35) color = '#eab308'; // yellow medium
  else color = '#10b981'; // green low

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" width="32" height="32" stroke="#ffffff" stroke-width="1.5">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: 'custom-leaflet-marker',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
}

function LocationPickerMarker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    }
  });

  return position ? (
    <Marker position={position} icon={createCustomIcon(90, 'selected')} />
  ) : null;
}

export default function IssueMap({ issues = [], selectedPosition, onSelectPosition, isPicker = false, height = "450px" }) {
  const defaultCenter = [28.6139, 77.2090]; // Default Delhi demo center

  return (
    <div style={{ height }} className="w-full rounded-xl overflow-hidden shadow-xl border border-slate-800 relative z-0">
      <MapContainer
        center={selectedPosition || defaultCenter}
        zoom={13}
        scrollWheelZoom={true}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {isPicker && (
          <LocationPickerMarker position={selectedPosition} setPosition={onSelectPosition} />
        )}

        {!isPicker &&
          issues.map((issue) => {
            if (!issue.latitude || !issue.longitude) return null;
            return (
              <Marker
                key={issue.id}
                position={[issue.latitude, issue.longitude]}
                icon={createCustomIcon(issue.priority_score, issue.category)}
              >
                <Popup className="custom-leaflet-popup">
                  <div className="p-1 space-y-2 text-slate-900 max-w-[200px]">
                    {issue.image_url && (
                      <img
                        src={issue.image_url}
                        alt={issue.title}
                        className="w-full h-24 object-cover rounded-md"
                      />
                    )}
                    <div>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase bg-slate-200 text-slate-800">
                        {issue.category}
                      </span>
                      <h4 className="font-bold text-xs mt-1 leading-snug line-clamp-2">{issue.title}</h4>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                      <span>Score: <strong>{issue.priority_score}/100</strong></span>
                      <span className="capitalize">{issue.status.replace('_', ' ')}</span>
                    </div>
                    <Link
                      to={`/issue/${issue.id}`}
                      className="block w-full text-center py-1 bg-cyan-600 hover:bg-cyan-700 text-white rounded text-xs font-bold transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </Popup>
              </Marker>
            );
          })}
      </MapContainer>
    </div>
  );
}
