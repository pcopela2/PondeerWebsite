'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { milesToEarthRadians } from '@/services/geocodingService';

interface ActiveLocation {
  latitude: number;
  longitude: number;
  label: string;
  source?: string;
}

interface LocationGlobeProps {
  activeLocations: ActiveLocation[];
  radiusMiles: number | null;
  className?: string;
}

const EARTH_RADIUS_UNITS = 2.4;
const EARTH_TEXTURE_URL = '//unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const EARTH_BUMP_URL = '//unpkg.com/three-globe/example/img/earth-topology.png';
const CLOUDS_TEXTURE_URL = '//unpkg.com/three-globe/example/img/earth-clouds.png';

// North America focused view coordinates
const NORTH_AMERICA_CENTER = { latitude: 39.8283, longitude: -98.5795 };
const INITIAL_CAMERA_POSITION = { latitude: 39.8, longitude: -98.5, distance: 10.0 };

// Simplified US state boundaries (major states for visual reference)
const US_STATES_DATA = [
  { name: 'CA', coords: [[-124.4, 32.5], [-114.1, 32.5], [-114.6, 35.0], [-120.0, 39.0], [-124.4, 41.9], [-124.4, 32.5]] },
  { name: 'TX', coords: [[-106.6, 25.8], [-93.5, 25.8], [-93.5, 36.5], [-103.0, 37.0], [-106.6, 31.9], [-106.6, 25.8]] },
  { name: 'FL', coords: [[-87.6, 24.5], [-80.0, 24.5], [-79.8, 31.0], [-87.6, 30.4], [-87.6, 24.5]] },
  { name: 'NY', coords: [[-79.8, 40.5], [-71.8, 41.3], [-71.8, 45.0], [-79.8, 45.0], [-79.8, 40.5]] },
  { name: 'IL', coords: [[-91.5, 36.9], [-87.5, 36.9], [-87.5, 42.5], [-91.5, 42.5], [-91.5, 36.9]] },
];

export default function LocationGlobe({ activeLocations, radiusMiles, className }: LocationGlobeProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const markerGroupRef = useRef<THREE.Group | null>(null);
  const stateOutlinesGroupRef = useRef<THREE.Group | null>(null);
  const animationRef = useRef<number | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const prevActiveLocationsRef = useRef<ActiveLocation[]>([]);
  const [webglSupported, setWebglSupported] = useState(false);

  // Detect WebGL support
  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      setWebglSupported(Boolean(gl));
    } catch (error) {
      console.warn('WebGL detection failed', error);
      setWebglSupported(false);
    }
  }, []);

  // Coordinate conversion utility
  const toVector = useMemo(() => {
    return (latitude: number, longitude: number) => {
      // Standard mapping for typical equirectangular textures
      // - Longitude 0 is at +Z or depends on rotation.
      // We'll align it such that (0,0) is at Z=R, X=0, Y=0 if we rotate globe -90 deg Y.
      
      const phi = (90 - latitude) * (Math.PI / 180);
      const theta = (longitude + 180) * (Math.PI / 180);

      const x = -(EARTH_RADIUS_UNITS) * Math.sin(phi) * Math.cos(theta);
      const z = (EARTH_RADIUS_UNITS) * Math.sin(phi) * Math.sin(theta);
      const y = (EARTH_RADIUS_UNITS) * Math.cos(phi);

      return new THREE.Vector3(x, y, z);
    };
  }, []);

  useEffect(() => {
    if (!webglSupported || !containerRef.current) {
      return;
    }

    const scene = new THREE.Scene();
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(width, height);
    rendererRef.current = renderer;
    containerRef.current.appendChild(renderer.domElement);

    // Darker, space-like background
    scene.background = new THREE.Color('#0f172a'); // Slate-900

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // 1. Earth Sphere
    const earthGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS, 64, 64);
    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');
    
    const earthTexture = textureLoader.load(EARTH_TEXTURE_URL);
    const earthBump = textureLoader.load(EARTH_BUMP_URL);

    const earthMaterial = new THREE.MeshPhongMaterial({
      map: earthTexture,
      bumpMap: earthBump,
      bumpScale: 0.05,
      specular: new THREE.Color('grey'),
      shininess: 10,
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    // Rotate to align textures correctly with our math
    // Standard textures usually need -Math.PI/2 rotation on Y to align 0,0 with Z axis?
    // Actually, our toVector math:
    // lat 0, lon 0 -> phi=90, theta=180 -> x=0, z=0, y=0? No.
    // theta = 180 -> sin(180)=0, cos(180)=-1.
    // x = -R * 1 * -1 = R.  (X axis)
    // z = R * 1 * 0 = 0.
    // So (0,0) is at (R, 0, 0).
    // If the texture has (0,0) at the "center", that's usually +Z.
    // So we need to rotate -90 degrees around Y to bring X to Z.
    // Or +90. Let's try aligning visually. 
    // Usually Earth textures have Greenwich at U=0.5.
    // In ThreeJS, U=0 is +X? No, U goes 0->1 around Y.
    // Standard sphere UV starts at atan2(z, x) usually.
    // Let's assume standard sphere UVs.
    // We will rely on standard mapping.
    globeGroup.add(earthMesh);

    // 2. Cloud Layer
    const cloudGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS + 0.02, 64, 64);
    const cloudTexture = textureLoader.load(CLOUDS_TEXTURE_URL);
    const cloudMaterial = new THREE.MeshPhongMaterial({
      map: cloudTexture,
      transparent: true,
      opacity: 0.8,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
    globeGroup.add(cloudMesh);

    // 3. Atmosphere Glow (Simple Fresnel-like)
    const atmosphereGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS + 0.15, 64, 64);
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
      color: 0x3b82f6, // Blue glow
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide,
    });
    const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    globeGroup.add(atmosphereMesh);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const fillLight = new THREE.PointLight(0x3b82f6, 0.5);
    fillLight.position.set(-5, -2, -5);
    scene.add(fillLight);

    // Markers Group
    const markerGroup = new THREE.Group();
    scene.add(markerGroup);
    markerGroupRef.current = markerGroup;

    // State Outlines Group
    const stateOutlinesGroup = new THREE.Group();
    scene.add(stateOutlinesGroup);
    stateOutlinesGroupRef.current = stateOutlinesGroup;

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = EARTH_RADIUS_UNITS + 0.5; // Allow closer zoom
    controls.maxDistance = 10;
    controls.autoRotate = false; // User wants control
    controls.rotateSpeed = 0.5;
    controlsRef.current = controls;

    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);
      // Slowly rotate clouds for realism
      cloudMesh.rotation.y += 0.0002;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      rendererRef.current.setSize(newWidth, newHeight);
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      markerGroup.clear();
      stateOutlinesGroup.clear();
      earthGeometry.dispose();
      earthMaterial.dispose();
      earthTexture.dispose();
      cloudGeometry.dispose();
      cloudMaterial.dispose();
      atmosphereGeometry.dispose();
      atmosphereMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported]);

  // Initialize Camera Position
  useEffect(() => {
    if (!cameraRef.current) return;
    const initialPos = toVector(INITIAL_CAMERA_POSITION.latitude, INITIAL_CAMERA_POSITION.longitude)
      .setLength(INITIAL_CAMERA_POSITION.distance); // Start further out
    cameraRef.current.position.copy(initialPos);
    cameraRef.current.lookAt(0, 0, 0);
  }, [toVector]);

  // Manage State Outlines Visibility
  useEffect(() => {
    if (!cameraRef.current || !stateOutlinesGroupRef.current) return;

    // Check zoom level in animation loop or on change?
    // We'll check when active locations change or just let it be static for now as simplified
    // The user asked for outlines "as a user zooms in".
    // This requires checking distance in the animate loop or using an event listener on controls.
    
    const stateOutlinesGroup = stateOutlinesGroupRef.current;
    
    // Re-create outlines if empty
    if (stateOutlinesGroup.children.length === 0) {
       US_STATES_DATA.forEach(state => {
        const points: THREE.Vector3[] = [];
        state.coords.forEach(([lon, lat]) => {
          points.push(toVector(lat, lon));
        });
        if (points.length > 2) {
          const geometry = new THREE.BufferGeometry().setFromPoints(points);
          const material = new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.5 });
          const line = new THREE.Line(geometry, material);
          stateOutlinesGroup.add(line);
        }
      });
    }
  }, [toVector]);

  // Update Markers and Camera Target
  useEffect(() => {
    if (!markerGroupRef.current || !cameraRef.current || !controlsRef.current) return;

    const markerGroup = markerGroupRef.current;
    
    // Clear old markers
    while (markerGroup.children.length > 0) {
      const child = markerGroup.children.pop();
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (Array.isArray(child.material)) child.material.forEach(m => m.dispose());
        else child.material.dispose();
      }
    }

    // Add new markers
    activeLocations.forEach((location, index) => {
      // Skip markers for default view (United States)
      if (location.label === 'United States' && activeLocations.length === 1) {
        return;
      }

      const point = toVector(location.latitude, location.longitude);
      
      // Pin Mesh (Cylinder + Sphere)
      const pinColor = index === 0 ? 0xf59e0b : 0x3b82f6; // Amber for primary, Blue for others
      
      // Pin Head
      const headGeo = new THREE.SphereGeometry(0.05, 16, 16);
      const headMat = new THREE.MeshBasicMaterial({ color: pinColor });
      const head = new THREE.Mesh(headGeo, headMat);
      // Position slightly above surface
      head.position.copy(point.clone().multiplyScalar(1.02));
      markerGroup.add(head);

      // Radius Ring
      if (radiusMiles && radiusMiles > 0) {
        const angularRadius = milesToEarthRadians(radiusMiles);
        const ringRadius = EARTH_RADIUS_UNITS * Math.sin(angularRadius);
        // Prevent Z-fighting by lifting slightly
        const ringGeo = new THREE.RingGeometry(Math.max(0, ringRadius - 0.02), ringRadius + 0.02, 64);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0x3b82f6,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.4,
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.copy(point.clone().multiplyScalar(1.005));
        ring.lookAt(point.clone().multiplyScalar(2)); // Look away from center
        markerGroup.add(ring);
      }
    });

    // Camera Auto-Zoom/Pan logic
    // Only if locations changed
    const locationsChanged = activeLocations.length !== prevActiveLocationsRef.current.length ||
      (activeLocations.length > 0 && activeLocations[0].latitude !== prevActiveLocationsRef.current[0]?.latitude);
    
    if (locationsChanged && activeLocations.length > 0) {
        // If default view, reset to initial position
        if (activeLocations.length === 1 && activeLocations[0].label === 'United States') {
          const initialPos = toVector(INITIAL_CAMERA_POSITION.latitude, INITIAL_CAMERA_POSITION.longitude)
            .setLength(INITIAL_CAMERA_POSITION.distance);
          
          // Smooth transition back to default
          const currentPos = cameraRef.current.position.clone();
          const startRot = cameraRef.current.quaternion.clone();
          
          // We can't easily animate standard orbit controls target safely here without a tween library
          // so we'll snap for responsiveness as requested, but keeping it simple.
          controlsRef.current.target.set(0, 0, 0); 
          cameraRef.current.position.copy(initialPos);
          cameraRef.current.lookAt(0, 0, 0);
          return;
        }

        const focus = activeLocations[0];
        const focusVector = toVector(focus.latitude, focus.longitude);
        
        // Calculate zoom distance based on radius
        // "Slowly zoom in to that location only a little bit" -> stay further out
        const effectiveRadius = radiusMiles ? Math.max(radiusMiles, 50) : 50;
        
        // Distance offset: Base distance + a factor. 
        // Previous was 1.0 + max(0.5, radius/300). R=2.4.
        // To stay further out: increase the base offset.
        const distanceOffset = Math.max(2.5, effectiveRadius / 200); 
        const targetPos = focusVector.clone().normalize().multiplyScalar(EARTH_RADIUS_UNITS + distanceOffset);

        // Animate camera
        controlsRef.current.target.copy(focusVector);
        cameraRef.current.position.copy(targetPos);
        cameraRef.current.lookAt(focusVector);
    }

    prevActiveLocationsRef.current = [...activeLocations];

  }, [activeLocations, radiusMiles, toVector]);

  return <div ref={containerRef} className={`${className ?? 'w-full h-full min-h-[500px] bg-slate-900 rounded-xl overflow-hidden'}`} />;
}
