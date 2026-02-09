import React, { useState, useEffect } from 'react';
import { RideStatus, TripDetails, Location } from './types';
import { MATCHING_TIME_MS, RIDE_DURATION_MS, LOCATIONS } from './constants';
import { formatCurrency } from './services/mockApi';
import SimulatedMap from './components/SimulatedMap';
import BookingSheet from './components/BookingSheet';
import TripActiveSheet from './components/TripActiveSheet';
import ConsentModal from './components/ConsentModal';
import SOSModal from './components/SOSModal';

const App: React.FC = () => {
  const [status, setStatus] = useState<RideStatus>(RideStatus.CONSENT);
  const [trip, setTrip] = useState<TripDetails | null>(null);
  
  // Selection State (Lifted from BookingSheet)
  const [pickup, setPickup] = useState<Location>(LOCATIONS[3]); // Default Ben Thanh
  const [dropoff, setDropoff] = useState<Location>(LOCATIONS[1]); // Default Landmark 81
  const [focusedField, setFocusedField] = useState<'pickup' | 'dropoff'>('dropoff');

  // User's Real-time Location (Simulated)
  // For this demo, we'll place the user slightly offset from Ben Thanh to distinguish "Me" from "Pickup"
  const [userLocation, setUserLocation] = useState<Location>({
    id: 'user-geo',
    name: 'My Current Location',
    address: 'Near Ben Thanh',
    lat: 10.7720, 
    lng: 106.6975 
  });
  
  // UI State
  const [isSheetOpen, setIsSheetOpen] = useState(true);

  // SOS State
  const [sosActive, setSosActive] = useState(false);

  const handleConsent = () => {
    setStatus(RideStatus.IDLE);
  };

  const handleRideRequest = (details: TripDetails) => {
    setTrip(details);
    setStatus(RideStatus.MATCHING);
  };

  const handleCancel = () => {
    setStatus(RideStatus.IDLE);
    setTrip(null);
    setIsSheetOpen(true);
  };

  const handleCompletion = () => {
    setStatus(RideStatus.COMPLETED);
  };

  // Map Click Handler (Select predefined location)
  const handleMapLocationSelect = (loc: Location) => {
    if (status !== RideStatus.IDLE) return;

    if (focusedField === 'pickup') {
      if (loc.id !== dropoff.id) {
        setPickup(loc);
        setFocusedField('dropoff'); // Auto-advance
      }
    } else {
      if (loc.id !== pickup.id) {
        setDropoff(loc);
      }
    }
  };

  // Map Drag Handler (Set custom location)
  const handleDragEnd = (type: 'pickup' | 'dropoff', lat: number, lng: number) => {
    if (status !== RideStatus.IDLE) return;
    
    // Create a new "Custom" location object
    const newLocation: Location = {
        id: `custom-${type}-${Date.now()}`,
        name: 'Pinned Location',
        address: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
        lat: lat,
        lng: lng
    };

    if (type === 'pickup') {
        setPickup(newLocation);
    } else {
        setDropoff(newLocation);
    }
  };

  // State Machine Effects
  useEffect(() => {
    if (status === RideStatus.MATCHING) {
      const timer = setTimeout(() => {
        setStatus(RideStatus.MATCHED);
      }, MATCHING_TIME_MS);
      return () => clearTimeout(timer);
    }

    if (status === RideStatus.MATCHED) {
      const timer = setTimeout(() => {
        setStatus(RideStatus.IN_PROGRESS);
      }, 4000); // Driver arrives in 4 seconds
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div className="relative w-full h-screen overflow-hidden font-sans text-gray-900 bg-gray-100 flex flex-col">
      
      {/* Background Map */}
      <div className="absolute inset-0 z-0">
        <SimulatedMap 
          pickup={trip ? trip.pickup : pickup} 
          dropoff={trip ? trip.dropoff : dropoff} 
          status={status} 
          allLocations={LOCATIONS}
          userLocation={userLocation}
          coRiderLocation={trip?.coRiderLocation}
          onLocationSelect={handleMapLocationSelect}
          onPickupDragEnd={(lat, lng) => handleDragEnd('pickup', lat, lng)}
          onDropoffDragEnd={(lat, lng) => handleDragEnd('dropoff', lat, lng)}
        />
      </div>

      {/* Top Bar (Overlay) */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 pt-10 bg-gradient-to-b from-white/90 to-transparent pointer-events-none">
        <div className="flex justify-between items-center pointer-events-auto">
          {status !== RideStatus.CONSENT && (
            <button className="bg-white p-2 rounded-full shadow-md text-gray-700" onClick={handleCancel}>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
              </svg>
            </button>
          )}
          
          <div className="bg-white/80 backdrop-blur px-3 py-1 rounded-full shadow-sm">
             <span className="text-xs font-bold text-brand-600">DiChung VN</span>
          </div>

          <button className="bg-white p-2 rounded-full shadow-md overflow-hidden">
             <img src="https://picsum.photos/40/40" alt="User" className="w-5 h-5 rounded-full" />
          </button>
        </div>
      </div>

      {/* Floating SOS Button - Active only during ride/match */}
      {(status === RideStatus.MATCHED || status === RideStatus.IN_PROGRESS) && (
        <button
          onClick={() => setSosActive(true)}
          className="absolute top-28 right-4 z-10 bg-red-600 text-white w-12 h-12 rounded-full shadow-lg shadow-red-300 animate-pulse-fast border-2 border-white flex items-center justify-center pointer-events-auto"
        >
          <span className="font-bold text-xs">SOS</span>
        </button>
      )}

      {/* Dynamic Content Area (Bottom Sheet) */}
      <div className="mt-auto relative z-20 w-full max-w-lg mx-auto">
        
        {/* Loading/Matching Overlay */}
        {status === RideStatus.MATCHING && (
          <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-8 pb-12 shadow-2xl flex flex-col items-center animate-slide-up">
            <div className="w-16 h-16 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin mb-4"></div>
            <h3 className="text-lg font-bold text-gray-800">Finding the best match...</h3>
            <p className="text-sm text-gray-500 text-center mt-2 max-w-xs">
              Optimizing route for shared riders near Ben Thanh.
            </p>
            <p className="text-xs text-orange-500 mt-4 font-semibold">Wait time &lt; 2 mins</p>
          </div>
        )}

        {/* Main States */}
        {status === RideStatus.IDLE && (
           <>
              {isSheetOpen ? (
                  <BookingSheet 
                    pickup={pickup}
                    dropoff={dropoff}
                    onPickupChange={setPickup}
                    onDropoffChange={setDropoff}
                    focusedField={focusedField}
                    onFocusField={setFocusedField}
                    onRideRequest={handleRideRequest}
                    onClose={() => setIsSheetOpen(false)}
                  />
              ) : (
                  // Minimized Map Selection Mode
                  <div className="absolute bottom-6 left-4 right-4 z-50">
                    <div className="bg-white p-4 rounded-2xl shadow-xl animate-slide-up flex flex-col gap-3 border border-gray-100">
                        {/* Status Bar */}
                        <div className="flex items-center justify-between">
                            <div className="flex flex-col">
                               <div className="flex items-center gap-1.5 mb-0.5">
                                 <div className={`w-2 h-2 rounded-full ${focusedField === 'pickup' ? 'bg-blue-500' : 'bg-red-500'}`}></div>
                                 <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wide">
                                   Set {focusedField === 'pickup' ? 'Pick-up' : 'Drop-off'}
                                 </span>
                               </div>
                               <span className="font-bold text-gray-900 text-sm truncate max-w-[180px]">
                                 {focusedField === 'pickup' ? pickup.name : dropoff.name}
                               </span>
                            </div>
                            <button 
                              onClick={() => setIsSheetOpen(true)}
                              className="bg-brand-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-brand-200 active:scale-95 transition-transform"
                            >
                              Done
                            </button>
                        </div>
                        
                        {/* Field Toggle */}
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button 
                               onClick={() => setFocusedField('pickup')}
                               className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${focusedField === 'pickup' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                               Pickup
                            </button>
                            <button 
                               onClick={() => setFocusedField('dropoff')}
                               className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${focusedField === 'dropoff' ? 'bg-white shadow-sm text-red-600' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                               Dropoff
                            </button>
                        </div>
                        
                        <p className="text-[10px] text-center text-gray-400 mt-1">
                            Drag the {focusedField === 'pickup' ? 'Blue' : 'Red'} marker on the map to set location
                        </p>
                    </div>
                </div>
              )}
           </>
        )}

        {(status === RideStatus.MATCHED || status === RideStatus.IN_PROGRESS) && trip && (
          <TripActiveSheet 
            trip={trip} 
            status={status}
            onCancel={handleCancel}
            onComplete={handleCompletion}
            onSOS={() => setSosActive(true)}
          />
        )}

        {status === RideStatus.COMPLETED && trip && (
           <div className="bg-white rounded-t-3xl shadow-2xl p-6 pb-12 text-center animate-slide-up">
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Trip Completed!</h2>
              <p className="text-gray-600 mb-6">How was your ride with Nguyen?</p>
              
              <div className="flex justify-center gap-2 mb-6">
                {[1,2,3,4,5].map(star => (
                    <button key={star} className="text-3xl text-yellow-400 hover:scale-110 transition-transform">★</button>
                ))}
              </div>

              <div className="bg-gray-50 p-4 rounded-xl mb-6 text-left">
                 <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-500">Total Fare</span>
                    <span className="font-bold">{formatCurrency(trip.fullFare)}</span>
                 </div>
                 <div className="flex justify-between text-xs text-green-600">
                    <span>You saved (Shared)</span>
                    <span>-{formatCurrency(trip.fullFare - trip.splitFare)}</span>
                 </div>
              </div>

              <button 
                onClick={handleCancel}
                className="w-full bg-brand-600 text-white font-bold py-3 rounded-xl"
              >
                Back to Home
              </button>
           </div>
        )}
      </div>

      {/* Modals */}
      {status === RideStatus.CONSENT && (
        <ConsentModal onAccept={handleConsent} />
      )}

      {/* SOS Modal Overlay */}
      {sosActive && (
        <SOSModal onDismiss={() => setSosActive(false)} />
      )}

    </div>
  );
};

export default App;