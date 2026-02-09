import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Location, RideStatus } from '../types';

interface Props {
  pickup: Location | null;
  dropoff: Location | null;
  status: RideStatus;
  allLocations?: Location[];
  onLocationSelect?: (location: Location) => void;
  onPickupDragEnd?: (lat: number, lng: number) => void;
  onDropoffDragEnd?: (lat: number, lng: number) => void;
}

const LeafletMap: React.FC<Props> = ({ 
  pickup, dropoff, status, allLocations = [], 
  onLocationSelect, onPickupDragEnd, onDropoffDragEnd 
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  
  // Refs to track markers
  const backgroundMarkersRef = useRef<{ [key: string]: L.Marker }>({});
  const pickupMarkerRef = useRef<L.Marker | null>(null);
  const dropoffMarkerRef = useRef<L.Marker | null>(null);
  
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

    // Identify which IDs are currently active (Pickup or Dropoff)
    // We do NOT want to show a gray landmark dot underneath the active blue/red pin
    const activeIds = new Set<string>();
    if (pickup) activeIds.add(pickup.id);
    if (dropoff) activeIds.add(dropoff.id);

    allLocations.forEach(loc => {
      // If this location is currently the pickup or dropoff, remove its background marker
      if (activeIds.has(loc.id)) {
        if (backgroundMarkersRef.current[loc.id]) {
          backgroundMarkersRef.current[loc.id].remove();
          delete backgroundMarkersRef.current[loc.id];
        }
        return;
      }

      // Otherwise, ensure it exists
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

    // Cleanup markers that are no longer in allLocations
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
        // Create Icon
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
            // Create Marker
            const marker = L.marker([location.lat, location.lng], { 
                icon, 
                draggable: isInteractive,
                zIndexOffset: 1000 
            }).addTo(map);

            // Drag Event
            marker.on('dragend', (e) => {
                const newPos = e.target.getLatLng();
                if (onDragEnd) onDragEnd(newPos.lat, newPos.lng);
            });
            
            // Click Event (for focus?) - optional
            marker.on('click', () => {
               // Could trigger focus logic here if needed
            });

            markerRef.current = marker;
        } else {
            // Update Marker
            markerRef.current.setLatLng([location.lat, location.lng]);
            markerRef.current.setIcon(icon);
            markerRef.current.setZIndexOffset(1000);
            
            if (markerRef.current.dragging) {
                if (isInteractive) markerRef.current.dragging.enable();
                else markerRef.current.dragging.disable();
            }
        }
    } else {
        // Remove Marker
        if (markerRef.current) {
            markerRef.current.remove();
            markerRef.current = null;
        }
    }
  };

  // 4. Update Pickup Marker
  useEffect(() => {
    updateActiveMarker('pickup', pickup, pickupMarkerRef, '#3b82f6', onPickupDragEnd);
  }, [pickup, status]);

  // 5. Update Dropoff Marker
  useEffect(() => {
    updateActiveMarker('dropoff', dropoff, dropoffMarkerRef, '#ef4444', onDropoffDragEnd);
  }, [dropoff, status]);


  // 6. Draw Route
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
      
      // Auto fit bounds only initially or when locations change drastically?
      // For now, let's keep it simple and fit bounds if it's not a small drag
      // Actually, fitting bounds on every drag end is annoying. 
      // We should only fit bounds if the route changed significantly or init.
      // Leaving out auto-fit on drag for better UX.

    } else {
      if (routeLineRef.current) {
        routeLineRef.current.remove();
        routeLineRef.current = null;
      }
    }
  }, [pickup, dropoff]);

  // 7. Car Animation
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
    </div>
  );
};

export default LeafletMap;