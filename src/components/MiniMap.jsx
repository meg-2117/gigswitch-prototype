import React, { useEffect, useState } from 'react';
import { Navigation, MapPin, Compass } from 'lucide-react';

export default function MiniMap({ providerState, networkState }) {
  const [progress, setProgress] = useState(0);
  const isDriving = Object.values(providerState).some(p => p.status === 'ON RIDE');

  useEffect(() => {
    let interval;
    if (isDriving) {
      interval = setInterval(() => {
        setProgress(prev => {
          if (prev >= 1) return 0;
          return prev + 0.005; // slower progress for larger screen
        });
      }, 70);
    } else {
      setProgress(0);
    }
    return () => clearInterval(interval);
  }, [isDriving]);

  // Expanded Coordinates on our 500x240 SVG grid
  const pathCoordinates = [
    { x: 50, y: 170 },   // Start (Koramangala Block 4)
    { x: 160, y: 170 },  // Intersection 1
    { x: 160, y: 70 },   // Intersection 2
    { x: 320, y: 70 },   // Intersection 3
    { x: 320, y: 140 },  // Intersection 4
    { x: 450, y: 140 }   // Destination (Indiranagar Metro Station)
  ];

  const getCoordinatesAlongPath = (t) => {
    if (t <= 0) return pathCoordinates[0];
    if (t >= 1) return pathCoordinates[pathCoordinates.length - 1];

    const totalSegments = pathCoordinates.length - 1;
    const scaledT = t * totalSegments;
    const segmentIndex = Math.floor(scaledT);
    const segmentT = scaledT - segmentIndex;

    const start = pathCoordinates[segmentIndex];
    const end = pathCoordinates[segmentIndex + 1];

    return {
      x: start.x + (end.x - start.x) * segmentT,
      y: start.y + (end.y - start.y) * segmentT
    };
  };

  const carPos = getCoordinatesAlongPath(progress);

  // Rotation logic for navigator arrow along segments
  const getRotationAngle = (t) => {
    if (!isDriving) return 45;
    const totalSegments = pathCoordinates.length - 1;
    const segmentIndex = Math.min(Math.floor(t * totalSegments), totalSegments - 1);
    const start = pathCoordinates[segmentIndex];
    const end = pathCoordinates[segmentIndex + 1];

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };

  const angle = getRotationAngle(progress);

  return (
    <div className="relative w-full h-full min-h-[280px] rounded-2xl overflow-hidden glass-panel border border-white/10 select-none flex flex-col">
      {/* Top Map Header Details */}
      <div className="px-4 py-3 bg-slate-950/40 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          <span className="text-xs font-bold text-slate-300 font-display">Live Fleet Telemetry Map</span>
        </div>
        <span className="text-[10px] font-semibold text-slate-500 bg-slate-900/60 px-2 py-0.5 rounded border border-white/5">
          {networkState === 'Offline' ? 'Telemetry Offline' : 'GPS Signal: Strong'}
        </span>
      </div>

      {/* SVG Canvas Map */}
      <div className="flex-1 w-full relative bg-slate-950/20">
        <svg className="w-full h-full" viewBox="0 0 500 240" preserveAspectRatio="xMidYMid slice">
          
          {/* Tech Grid Background lines */}
          <defs>
            <pattern id="desktop-map-grid" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(255, 255, 255, 0.015)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#desktop-map-grid)" />

          {/* Abstract City Blocks */}
          <g opacity="0.12">
            <rect x="20" y="20" width="110" height="120" rx="6" fill="#1e293b" />
            <rect x="190" y="20" width="100" height="90" rx="6" fill="#1e293b" />
            <rect x="350" y="20" width="120" height="90" rx="6" fill="#1e293b" />
            <rect x="20" y="190" width="110" height="40" rx="6" fill="#1e293b" />
            <rect x="190" y="180" width="100" height="50" rx="6" fill="#1e293b" />
            <rect x="350" y="180" width="120" height="50" rx="6" fill="#1e293b" />
          </g>

          {/* Street Labels */}
          <g opacity="0.25" fill="#f8fafc" fontSize="8" fontWeight="bold" fontFamily="Space Grotesk">
            <text x="35" y="160">Koramangala 4th Block</text>
            <text x="360" y="130">Indiranagar Double Rd</text>
            <text x="180" y="62">Outer Ring Road</text>
          </g>

          {/* Main Road Lines */}
          <path d="M 0,170 L 500,170 M 160,0 L 160,240 M 320,0 L 320,240 M 0,70 L 500,70 M 0,140 L 500,140" 
                stroke="rgba(255, 255, 255, 0.03)" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />

          {/* Route path line (Draw when driving) */}
          {isDriving && (
            <>
              {/* Glow Shadow */}
              <path d="M 50,170 L 160,170 L 160,70 L 320,70 L 320,140 L 450,140" 
                    stroke="rgba(99, 102, 241, 0.12)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              
              {/* Route line */}
              <path d="M 50,170 L 160,170 L 160,70 L 320,70 L 320,140 L 450,140" 
                    className="route-path-animated"
                    stroke="#6366f1" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </>
          )}

          {/* Origin Marker */}
          <g transform="translate(50, 170)">
            <circle r="10" fill="rgba(99, 102, 241, 0.2)" className="animate-ping" />
            <circle r="5" fill="#6366f1" />
          </g>

          {/* Destination Marker */}
          {isDriving && (
            <g transform="translate(450, 140)">
              <circle r="12" fill="rgba(244, 63, 94, 0.2)" className="animate-ping" />
              <circle r="5" fill="#f43f5e" />
              <path d="M-8,-24 L8,-24 L0,-6 Z" fill="#f43f5e" opacity="0.4" />
            </g>
          )}

          {/* Nearby request ping (if not active, show hotspot) */}
          {!isDriving && (
            <g transform="translate(320, 80)">
              <circle r="12" fill="rgba(245, 158, 11, 0.25)" className="animate-ping" />
              <circle r="5" fill="#f59e0b" />
            </g>
          )}

          {/* Vehicle Node (Moving Icon) */}
          <g transform={`translate(${carPos.x}, ${carPos.y})`}>
            <circle r="14" fill="rgba(16, 185, 129, 0.2)" className="animate-pulse" />
            <g transform={`rotate(${angle})`}>
              <Navigation 
                className={`w-4.5 h-4.5 ${isDriving ? 'text-emerald-400' : 'text-indigo-400'} drop-shadow-[0_0_8px_rgba(16,185,129,0.7)]`} 
                style={{ transform: 'rotate(45deg) translate(-2px, -2px)' }} // offset rotation
              />
            </g>
          </g>

        </svg>

        {/* Floating details banner */}
        <div className="absolute bottom-3 left-3 px-3.5 py-2 rounded-xl glass-panel text-[11px] flex items-center gap-2 border border-white/5">
          <div className={`w-2.5 h-2.5 rounded-full ${isDriving ? 'bg-emerald-500 animate-pulse' : 'bg-indigo-500'}`} />
          <span className="font-semibold text-slate-300">
            {isDriving ? 'Navigation Active: Tracking vehicle coordinates' : 'Smart GPS standby: Indiranagar hotspot tracking'}
          </span>
        </div>
      </div>
    </div>
  );
}
