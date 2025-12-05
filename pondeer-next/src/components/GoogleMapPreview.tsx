 'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';

interface MapPreviewProps {
  activeLocations: Array<{ latitude: number; longitude: number; label: string }>;
  radiusMiles: number | null;
  className?: string;
}

const DEFAULT_CENTER = { latitude: 39.8283, longitude: -98.5795 };
const MILES_TO_METERS = 1609.34;
const DEFAULT_US_ZOOM = 3.1;
const MIN_EFFECTIVE_RADIUS = 100;
// Comment: These values keep the map anchored on the entire US until a shopper supplies a precise anchor and prevent ultra-tight zooms when the radius is tiny.

// Comment: We bucket radius-to-zoom manually so new learners can tweak the bands without digging into the Google Maps projection math.
const getZoomFromRadius = (radiusMiles: number) => {
  if (!radiusMiles || Number.isNaN(radiusMiles)) {
    return DEFAULT_US_ZOOM;
  }
  if (radiusMiles >= 200) return 3.2;
  if (radiusMiles >= 120) return 4;
  if (radiusMiles >= 80) return 4.6;
  if (radiusMiles >= 50) return 5.2;
  if (radiusMiles >= 30) return 6;
  if (radiusMiles >= 15) return 6.7;
  if (radiusMiles >= 8) return 7.4;
  if (radiusMiles >= 4) return 8;
  return 9;
};

export default function GoogleMapPreview({ activeLocations, radiusMiles, className }: MapPreviewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const circleRef = useRef<google.maps.Circle | null>(null);
  const prevActiveLocationsRef = useRef<Array<{ latitude: number; longitude: number; label: string }>>([]);
  const [isSupported, setIsSupported] = useState(true);
  const [isReady, setIsReady] = useState(false);
  // Comment: loadError captures the most recent Google Maps loader failure so learners can diagnose API key or billing issues without digging into devtools right away.
  const [loadError, setLoadError] = useState<string | null>(null);

  const apiKey = useMemo(() => process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY, []);

  const center = useMemo(() => {
    if (activeLocations.length > 0) {
      return activeLocations[0];
    }
    return DEFAULT_CENTER;
  }, [activeLocations]);

  useEffect(() => {
    if (!apiKey || !containerRef.current) {
      setIsSupported(false);
      setLoadError('Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY or map container.');
      return;
    }

    const loader = new Loader({
      apiKey,
      version: 'weekly',
    });

    loader
      .load()
      .then((google) => {
        if (!containerRef.current) return;

        const hasActiveLocations = activeLocations.length > 0;
        const effectiveRadius = radiusMiles ? Math.max(radiusMiles, MIN_EFFECTIVE_RADIUS) : MIN_EFFECTIVE_RADIUS;
        const zoomLevel = hasActiveLocations ? getZoomFromRadius(effectiveRadius) : DEFAULT_US_ZOOM;
        const map = new google.maps.Map(containerRef.current, {
          center: { lat: center.latitude, lng: center.longitude },
          zoom: zoomLevel,
          disableDefaultUI: true,
          clickableIcons: false,
          mapTypeControl: false,
          fullscreenControl: false,
          streetViewControl: false,
          gestureHandling: 'greedy',
        });


        mapRef.current = map;
        setIsReady(true);
        setLoadError(null);
      })
      .catch((error) => {
        console.error('Failed to load Google Maps', error);
        setIsSupported(false);
        setLoadError(error.message ?? 'Google Maps could not be initialized.');
      });
  }, [activeLocations.length, apiKey, center.latitude, center.longitude, radiusMiles]);

  useEffect(() => {
    if (!isReady || !mapRef.current) return;
    const map = mapRef.current;

    markersRef.current.forEach((marker) => marker.setMap(null));
    markersRef.current = [];

    activeLocations.forEach((location, idx) => {
      const marker = new google.maps.Marker({
        map,
        position: { lat: location.latitude, lng: location.longitude },
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          fillColor: idx === 0 ? '#fbbf24' : '#60a5fa',
          fillOpacity: 0.9,
          strokeWeight: 0,
          scale: idx === 0 ? 10 : 8,
        },
        title: location.label,
      });
      markersRef.current.push(marker);
    });

    const effectiveRadius = radiusMiles ? Math.max(radiusMiles, MIN_EFFECTIVE_RADIUS) : MIN_EFFECTIVE_RADIUS;

    // Only auto-position/zoom when locations are first added or significantly changed
    const locationsChanged = activeLocations.length !== prevActiveLocationsRef.current.length ||
      (activeLocations.length > 0 && activeLocations[0].latitude !== prevActiveLocationsRef.current[0]?.latitude);

    if (activeLocations.length > 0) {
      const focus = activeLocations[0];
      // Only pan and zoom when locations actually change
      if (locationsChanged) {
        map.panTo({ lat: focus.latitude, lng: focus.longitude });
        map.setZoom(getZoomFromRadius(effectiveRadius));
      }
    } else {
      // Only pan and zoom to default when locations are cleared
      if (locationsChanged) {
        map.panTo({ lat: DEFAULT_CENTER.latitude, lng: DEFAULT_CENTER.longitude });
        map.setZoom(DEFAULT_US_ZOOM);
      }
    }

    // Track previous locations
    prevActiveLocationsRef.current = [...activeLocations];

    if (radiusMiles && activeLocations.length > 0) {
      if (circleRef.current) {
        // Update existing circle
        circleRef.current.setCenter({ lat: activeLocations[0].latitude, lng: activeLocations[0].longitude });
        circleRef.current.setRadius(radiusMiles * MILES_TO_METERS);
      } else {
        // Create new circle
        const circle = new google.maps.Circle({
          map,
          center: { lat: activeLocations[0].latitude, lng: activeLocations[0].longitude },
          radius: radiusMiles * MILES_TO_METERS,
          fillColor: '#2563eb',
          fillOpacity: 0.1,
          strokeColor: '#1d4ed8',
          strokeOpacity: 0.6,
          strokeWeight: 1,
        });
        circleRef.current = circle;
      }
    } else {
      // Remove circle if no radius or no locations
      if (circleRef.current) {
        circleRef.current.setMap(null);
        circleRef.current = null;
      }
    }
  }, [activeLocations, isReady, radiusMiles]);

  if (!isSupported) {
    return (
      <div
        className={`flex h-full min-h-[320px] w-full items-center justify-center rounded-3xl border border-slate-800/40 bg-slate-950/90 p-6 text-center text-sm text-slate-200 ${className ?? ''}`}
      >
        {loadError ?? 'Enable `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to preview your location on Google Maps.'}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`w-full h-full min-h-[320px] rounded-3xl overflow-hidden border border-slate-800/40 shadow-inner shadow-blue-500/10 ${className ?? ''}`}
    />
  );
}

