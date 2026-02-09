import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Location, RideStatus } from '../types';
import { MOCK_CO_RIDER } from '../constants';

interface Props {
  pickup: Location | null;
  dropoff: Location | null;
  status: RideStatus;
  allLocations?: Location[];
  userLocation?: Location;
  coRiderLocation?: Location;
  onLocationSelect?: (location: Location) => void;
  onPickupDragEnd?: (lat: number, lng: number) => void;
  onDropoffDragEnd?: (lat: number, lng: number) => void;
}

const LeafletMap: React.FC<Props> = ({ 
  pickup, dropoff, status, allLocations = [], 
  userLocation, coRiderLocation,
  onLocationSelect, onPickupDragEnd, onDropoffDragEnd 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  
  // Refs to track markers
  const backgroundMarkersRef = useRef<{ [key: string]: L.Marker }>({});
  const pickupMarkerRef = useRef<L.Marker | null>(null);
  const dropoffMarkerRef = useRef<L.Marker | null>(null);
  
  // New Refs for User and Co-rider
  const userMarkerRef = useRef<L.Marker | null>(null);
  const coRiderMarkerRef = useRef<L.Marker | null>(null);
  
  const routeLineRef = useRef<L.Polyline | null>(null);
  const carMarkerRef = useRef<L.Marker | null>(null);
  const animationRef = useRef<number | null>(null);

  // 1. Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      zoomControl: false,
      attributionControl: true,
    }).setView([10.7725, 106.6980], 14); // Default HCMC center

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OSM & CartoDB',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    mapInstanceRef.current = map;

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // 2. Manage Background Landmarks (Gray Dots)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const activeIds = new Set<string>();
    if (pickup) activeIds.add(pickup.id);
    if (dropoff) activeIds.add(dropoff.id);

    allLocations.forEach(loc => {
      if (activeIds.has(loc.id)) {
        if (backgroundMarkersRef.current[loc.id]) {
          backgroundMarkersRef.current[loc.id].remove();
          delete backgroundMarkersRef.current[loc.id];
        }
        return;
      }

      if (!backgroundMarkersRef.current[loc.id]) {
        const icon = L.divIcon({
          className: 'custom-pin-landmark',
          html: `<div style="background-color: #94a3b8; width: 10px; height: 10px; border-radius: 50%; border: 2px solid white; box-shadow: 0 1px 2px rgba(0,0,0,0.2);"></div>`,
          iconSize: [10, 10],
          iconAnchor: [5, 5],
        });
        
        const marker = L.marker([loc.lat, loc.lng], { icon }).addTo(map);
        marker.on('click', () => {
            if (status === RideStatus.IDLE && onLocationSelect) {
                onLocationSelect(loc);
            }
        });
        
        backgroundMarkersRef.current[loc.id] = marker;
      }
    });

    Object.keys(backgroundMarkersRef.current).forEach(id => {
        if (!allLocations.find(l => l.id === id) || activeIds.has(id)) {
            backgroundMarkersRef.current[id].remove();
            delete backgroundMarkersRef.current[id];
        }
    });

  }, [allLocations, pickup, dropoff, status]);

  // 3. Helper to create draggable active markers
  const updateActiveMarker = (
    type: 'pickup' | 'dropoff',
    location: Location | null,
    markerRef: React.MutableRefObject<L.Marker | null>,
    color: string,
    onDragEnd?: (lat: number, lng: number) => void
  ) => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (location && (status === RideStatus.IDLE || status === RideStatus.MATCHING || status === RideStatus.MATCHED || status === RideStatus.IN_PROGRESS)) {
        const isInteractive = status === RideStatus.IDLE;
        const icon = L.divIcon({
            className: `custom-pin-${type}`,
            html: `<div style="
                background-color: ${color}; 
                width: 18px; 
                height: 18px; 
                border-radius: 50%; 
                border: 3px solid white; 
                box-shadow: 0 4px 10px rgba(0,0,0,0.3), 0 0 0 ${isInteractive ? '6px' : '0px'} ${color}33; 
                transition: transform 0.2s;
            "></div>`,
            iconSize: [18, 18],
            iconAnchor: [9, 9],
        });

        if (!markerRef.current) {
            const marker = L.marker([location.lat, location.lng], { 
                icon, 
                draggable: isInteractive,
                zIndexOffset: 1000 
            }).addTo(map);

            marker.on('dragend', (e) => {
                const newPos = e.target.getLatLng();
                if (onDragEnd) onDragEnd(newPos.lat, newPos.lng);
            });
            
            markerRef.current = marker;
        } else {
            markerRef.current.setLatLng([location.lat, location.lng]);
            markerRef.current.setIcon(icon);
            markerRef.current.setZIndexOffset(1000);
            
            if (markerRef.current.dragging) {
                if (isInteractive) markerRef.current.dragging.enable();
                else markerRef.current.dragging.disable();
            }
        }
    } else {
        if (markerRef.current) {
            markerRef.current.remove();
            markerRef.current = null;
        }
    }
  };

  useEffect(() => {
    updateActiveMarker('pickup', pickup, pickupMarkerRef, '#3b82f6', onPickupDragEnd);
  }, [pickup, status]);

  useEffect(() => {
    updateActiveMarker('dropoff', dropoff, dropoffMarkerRef, '#ef4444', onDropoffDragEnd);
  }, [dropoff, status]);

  // 4. Handle Special Markers (User & Co-rider)
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    // --- User Location Marker ---
    if (userLocation) {
        const userIcon = L.divIcon({
            className: 'user-location',
            // Blue dot with pulse ring
            html: `
              <div style="position: relative; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center;">
                <div style="
                    position: absolute;
                    width: 24px; 
                    height: 24px; 
                    background-color: rgba(59, 130, 246, 0.3); 
                    border-radius: 50%;
                    animation: pulse 2s infinite;
                "></div>
                <div style="
                    position: relative;
                    width: 12px; 
                    height: 12px; 
                    background-color: #2563eb; 
                    border: 2px solid white; 
                    border-radius: 50%; 
                    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
                "></div>
              </div>
            `,
            iconSize: [24, 24],
            iconAnchor: [12, 12]
        });

        if (!userMarkerRef.current) {
            userMarkerRef.current = L.marker([userLocation.lat, userLocation.lng], { 
                icon: userIcon, 
                zIndexOffset: 500 
            }).addTo(map);
        } else {
            userMarkerRef.current.setLatLng([userLocation.lat, userLocation.lng]);
            userMarkerRef.current.setIcon(userIcon);
        }
    } else if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
    }

    // --- Co-rider Location Marker ---
    if (coRiderLocation && (status === RideStatus.MATCHED || status === RideStatus.IN_PROGRESS)) {
        const coRiderIcon = L.divIcon({
            className: 'corider-location',
            html: `
                <div style="position: relative;">
                    <img src="${MOCK_CO_RIDER.photoUrl}" style="
                        width: 24px; 
                        height: 24px; 
                        border-radius: 50%; 
                        border: 2px solid #22c55e;
                        box-shadow: 0 2px 4px rgba(0,0,0,0.3);
                        object-fit: cover;
                    "/>
                    <div style="
                        position: absolute;
                        bottom: -4px;
                        left: 50%;
                        transform: translateX(-50%);
                        width: 0; 
                        height: 0; 
                        border-left: 4px solid transparent;
                        border-right: 4px solid transparent;
                        border-top: 5px solid #22c55e;
                    "></div>
                </div>
            `,
            iconSize: [24, 30],
            iconAnchor: [12, 30],
        });

        if (!coRiderMarkerRef.current) {
            coRiderMarkerRef.current = L.marker([coRiderLocation.lat, coRiderLocation.lng], { 
                icon: coRiderIcon, 
                zIndexOffset: 1500 
            }).addTo(map);
        } else {
            coRiderMarkerRef.current.setLatLng([coRiderLocation.lat, coRiderLocation.lng]);
            coRiderMarkerRef.current.setIcon(coRiderIcon);
        }
    } else if (coRiderMarkerRef.current) {
        coRiderMarkerRef.current.remove();
        coRiderMarkerRef.current = null;
    }

  }, [userLocation, coRiderLocation, status]);


  // 5. Draw Route
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    if (pickup && dropoff && pickup.id !== dropoff.id) {
      const latlngs = [
        [pickup.lat, pickup.lng] as [number, number],
        [dropoff.lat, dropoff.lng] as [number, number]
      ];

      if (routeLineRef.current) {
        routeLineRef.current.setLatLngs(latlngs);
      } else {
        routeLineRef.current = L.polyline(latlngs, {
          color: '#22c55e',
          weight: 4,
          opacity: 0.8,
          dashArray: '10, 10',
          lineCap: 'round'
        }).addTo(map);
      }
    } else {
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
    }
  }, [pickup, dropoff]);

  // 6. Car Animation
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    const cleanupCar = () => {
      if (carMarkerRef.current) {
        carMarkerRef.current.remove();
        carMarkerRef.current = null;
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };

    if (status === RideStatus.MATCHED || status === RideStatus.IN_PROGRESS) {
      if (!pickup) return;

      if (!carMarkerRef.current) {
        const carIcon = L.divIcon({
          className: 'car-marker',
          html: `<div style="background-color: #16a34a; width: 14px; height: 14px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 10px #16a34a;"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });
        carMarkerRef.current = L.marker([pickup.lat, pickup.lng], { icon: carIcon, zIndexOffset: 2000 }).addTo(map);
      }

      if (status === RideStatus.IN_PROGRESS && pickup && dropoff) {
         const start = { lat: pickup.lat, lng: pickup.lng };
         const end = { lat: dropoff.lat, lng: dropoff.lng };
         const startTime = performance.now();
         const duration = 10000; 

         const animate = (time: number) => {
            const elapsed = time - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const currentLat = start.lat + (end.lat - start.lat) * progress;
            const currentLng = start.lng + (end.lng - start.lng) * progress;

            if (carMarkerRef.current) {
                carMarkerRef.current.setLatLng([currentLat, currentLng]);
            }

            if (progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            }
         };
         animationRef.current = requestAnimationFrame(animate);
      }
    } else {
      cleanupCar();
    }

    return cleanupCar;
  }, [status, pickup, dropoff]);


  return (
    <div className="absolute inset-0 -z-10 bg-slate-100">
      <div ref={mapContainerRef} className="w-full h-full" style={{ outline: 'none' }} />
      <div className="absolute bottom-24 left-2 text-[10px] text-gray-500 bg-white/80 px-2 py-0.5 rounded pointer-events-none z-[400]">
        Free Map by OSM & CartoDB
      </div>
      <style>{`
        @keyframes pulse {
            0% { transform: scale(0.8); opacity: 0.8; }
            50% { transform: scale(1.5); opacity: 0.4; }
            100% { transform: scale(0.8); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
};

export default LeafletMap;