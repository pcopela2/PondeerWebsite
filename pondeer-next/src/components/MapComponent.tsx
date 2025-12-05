'use client';

import { useEffect, useRef } from 'react';
import { MapPinIcon } from '@heroicons/react/24/solid';

interface MapComponentProps {
  center?: { lat: number; lng: number };
  radius?: number; // in miles
  zoom?: number;
  className?: string;
  showRadiusCircle?: boolean;
  markers?: Array<{ lat: number; lng: number; label?: string }>;
}

export default function MapComponent({
  center = { lat: 39.8283, lng: -98.5795 }, // Default to center of US
  radius = 25,
  zoom = 8,
  className = "w-full h-64",
  showRadiusCircle = true,
  markers = []
}: MapComponentProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  // Convert miles to approximate pixels at current zoom level
  // This is a rough approximation for display purposes
  const radiusInPixels = Math.min(radius * 10, 150); // Scale and cap the radius

  return (
    <div className={`relative bg-gray-100 rounded-lg overflow-hidden ${className}`}>
      {/* Simple SVG-based map placeholder */}
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        style={{ background: 'linear-gradient(to bottom, #e0f2fe 0%, #bae6fd 50%, #7dd3fc 100%)' }}
      >
        {/* Grid lines for reference */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#cbd5e1" strokeWidth="0.5" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* US outline approximation */}
        <path
          d="M 150 80 Q 180 70 200 80 Q 220 90 240 85 Q 260 80 280 90 Q 300 100 320 95 L 320 200 Q 300 210 280 205 Q 260 200 240 210 Q 220 220 200 215 Q 180 210 160 220 L 160 180 Q 140 190 120 180 Q 100 170 80 180 L 80 160 Q 60 150 40 160 L 40 140 Q 20 130 0 140 L 0 100 Q 20 90 40 100 L 40 80 Q 60 70 80 80 L 80 60 Q 100 50 120 60 L 120 40 Q 140 30 160 40 Z"
          fill="#f1f5f9"
          stroke="#94a3b8"
          strokeWidth="2"
        />

        {/* Radius circle */}
        {showRadiusCircle && (
          <circle
            cx="200"
            cy="150"
            r={radiusInPixels}
            fill="rgba(168, 85, 247, 0.1)"
            stroke="#a855f7"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
        )}

        {/* Center marker */}
        <g transform="translate(190, 140)">
          <circle cx="10" cy="10" r="8" fill="#dc2626" />
          <circle cx="10" cy="10" r="3" fill="white" />
        </g>

        {/* Additional markers */}
        {markers.map((marker, index) => (
          <g key={index} transform={`translate(${180 + index * 20}, ${130 + index * 15})`}>
            <circle cx="10" cy="10" r="6" fill="#2563eb" />
            <circle cx="10" cy="10" r="2" fill="white" />
            {marker.label && (
              <text x="20" y="15" fontSize="10" fill="#374151">
                {marker.label}
              </text>
            )}
          </g>
        ))}
      </svg>

      {/* Location info overlay */}
      <div className="absolute top-2 left-2 bg-white bg-opacity-90 rounded-md px-2 py-1 text-xs text-gray-700 shadow-sm">
        <div className="flex items-center">
          <MapPinIcon className="h-3 w-3 mr-1 text-red-500" />
          {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
        </div>
        {showRadiusCircle && (
          <div className="text-gray-500 mt-1">
            Radius: {radius} miles
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="absolute bottom-2 right-2 bg-white bg-opacity-90 rounded-md px-2 py-1 text-xs shadow-sm">
        <div className="text-gray-600">
          {showRadiusCircle && (
            <div className="flex items-center mb-1">
              <div className="w-3 h-3 border-2 border-purple-500 border-dashed rounded-full mr-2"></div>
              <span>Shopping radius</span>
            </div>
          )}
          <div className="flex items-center">
            <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
            <span>Your location</span>
          </div>
        </div>
      </div>
    </div>
  );
}
