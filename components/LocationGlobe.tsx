import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { milesToEarthRadians } from '../services/geocodingService';

interface ActiveLocation {
  latitude: number;
  longitude: number;
  label: string;
}

interface LocationGlobeProps {
  activeLocations: ActiveLocation[];
  radiusMiles: number | null;
}

const EARTH_RADIUS_UNITS = 2.2;
const EARTH_TEXTURE_URL = 'https://cdn.jsdelivr.net/gh/CMARIEK/earth-day-map@main/earthmap4k.jpg';

// Reason: A dedicated globe component keeps Three.js state isolated, making troubleshooting easier for learners.
const LocationGlobe: React.FC<LocationGlobeProps> = ({ activeLocations, radiusMiles }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const markerGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [webglSupported, setWebglSupported] = useState<boolean>(false);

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

  useEffect(() => {
    if (!webglSupported || !containerRef.current) {
      return;
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 6);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(width, height);
    rendererRef.current = renderer;
    containerRef.current.appendChild(renderer.domElement);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load(EARTH_TEXTURE_URL, () => {
      renderer.render(scene, camera);
    });
    const earthGeometry = new THREE.SphereGeometry(EARTH_RADIUS_UNITS, 64, 64);
    const earthMaterial = new THREE.MeshPhongMaterial({
      map: earthTexture,
      specular: new THREE.Color(0x333333),
      shininess: 5,
    });
    const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
    globeGroup.add(earthMesh);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(5, 3, 5);
    scene.add(directionalLight);

    const markerGroup = new THREE.Group();
    scene.add(markerGroup);
    markerGroupRef.current = markerGroup;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.minDistance = 3;
    controls.maxDistance = 10;

    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      globeGroup.rotation.y += 0.0015;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) {
        return;
      }
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;
      renderer.setSize(newWidth, newHeight);
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      markerGroup.clear();
      earthGeometry.dispose();
      earthMaterial.dispose();
      earthTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [webglSupported]);

  const convertLatLngToVector = useMemo(() => {
    return (latitude: number, longitude: number) => {
      const latRad = THREE.MathUtils.degToRad(latitude);
      const lonRad = THREE.MathUtils.degToRad(longitude);
      const cosLat = Math.cos(latRad);
      return new THREE.Vector3(
        Math.cos(lonRad) * cosLat,
        Math.sin(latRad),
        Math.sin(lonRad) * cosLat
      ).multiplyScalar(EARTH_RADIUS_UNITS);
    };
  }, []);

  useEffect(() => {
    if (!markerGroupRef.current) {
      return;
    }

    const markerGroup = markerGroupRef.current;
    while (markerGroup.children.length > 0) {
      const child = markerGroup.children.pop();
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        Array.isArray(child.material)
          ? child.material.forEach((material) => material.dispose())
          : child.material.dispose();
      }
    }

    if (activeLocations.length === 0) {
      return;
    }

    activeLocations.forEach((location, index) => {
      const point = convertLatLngToVector(location.latitude, location.longitude);
      const markerGeometry = new THREE.SphereGeometry(0.08, 16, 16);
      const markerMaterial = new THREE.MeshBasicMaterial({ color: index === 0 ? 0xff4d4d : 0x4c51bf });
      const markerMesh = new THREE.Mesh(markerGeometry, markerMaterial);
      markerMesh.position.copy(point);
      markerGroup.add(markerMesh);

      if (radiusMiles && radiusMiles > 0) {
        const angularRadius = milesToEarthRadians(radiusMiles);
        const ringRadius = EARTH_RADIUS_UNITS * Math.sin(angularRadius);
        const ringGeometry = new THREE.RingGeometry(Math.max(ringRadius - 0.05, 0), ringRadius + 0.05, 64);
        const ringMaterial = new THREE.MeshBasicMaterial({
          color: 0x6366f1,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.35,
        });
        const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
        ringMesh.position.copy(point.clone().setLength(EARTH_RADIUS_UNITS + 0.001));

        const normal = point.clone().normalize();
        const axis = new THREE.Vector3(0, 1, 0).cross(normal).normalize();
        const angle = Math.acos(normal.y);
        if (!Number.isNaN(axis.length()) && axis.lengthSq() > 0) {
          ringMesh.quaternion.setFromAxisAngle(axis, angle);
        }

        markerGroup.add(ringMesh);
      }
    });
  }, [activeLocations, convertLatLngToVector, radiusMiles]);

  if (!webglSupported) {
    return (
      <div className="w-full h-64 flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg border border-dashed border-purple-200 text-sm text-purple-600">
        Interactive globe preview requires WebGL. Try using a modern browser; otherwise, radius filters still apply to your searches.
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-64 rounded-lg overflow-hidden bg-slate-900" />;
};

export default LocationGlobe;

