import React, { useState, useMemo, useEffect } from 'react';
import { LOCATIONS } from '../constants';
import { Location, CarType, TripDetails } from '../types';
import { estimateTrip, formatCurrency } from '../services/mockApi';

interface Props {
  pickup: Location;
  dropoff: Location;
  onPickupChange: (loc: Location) => void;
  onDropoffChange: (loc: Location) => void;
  focusedField: 'pickup' | 'dropoff';
  onFocusField: (field: 'pickup' | 'dropoff') => void;
  onRideRequest: (details: TripDetails) => void;
  onClose: () => void;
}

const AVAILABLE_PREFERENCES = [
  'Quiet Ride', 
  'No Smoking', 
  'Female Only', 
  'Talkative',
  'Pet Friendly'
];

const BookingSheet: React.FC<Props> = ({ 
  pickup, dropoff, onPickupChange, onDropoffChange, 
  focusedField, onFocusField, onRideRequest, onClose
}) => {
  // New States for Car Type & Rider Count
  const [carType, setCarType] = useState<CarType>(CarType.FOUR_SEAT);
  const [coRiderCount, setCoRiderCount] = useState<number>(1);
  const [preferences, setPreferences] = useState<string[]>([]);
  
  // Memoized calculations
  const tripDetails = useMemo(() => {
    return estimateTrip(pickup, dropoff, carType, coRiderCount, preferences);
  }, [pickup, dropoff, carType, coRiderCount, preferences]);

  const handleRequest = () => {
    onRideRequest(tripDetails);
  };

  const togglePreference = (pref: string) => {
    setPreferences(prev => 
      prev.includes(pref) ? prev.filter(p => p !== pref) : [...prev, pref]
    );
  };

  const maxCoRiders = carType === CarType.FOUR_SEAT ? 3 : 6;

  const handleIncrement = () => {
    if (coRiderCount < maxCoRiders) setCoRiderCount(c => c + 1);
  };

  const handleDecrement = () => {
    if (coRiderCount > 1) setCoRiderCount(c => c - 1);
  };

  // Reset count if switching to 4-seat and count is too high
  useEffect(() => {
    if (carType === CarType.FOUR_SEAT && coRiderCount > 3) {
      setCoRiderCount(3);
    }
  }, [carType]);

  const handleLocationSelect = (isPickup: boolean, id: string) => {
      // Check predefined list
      const loc = LOCATIONS.find(l => l.id === id);
      if (loc) {
          if (isPickup) onPickupChange(loc);
          else onDropoffChange(loc);
      } else {
          // Check if it's the currently selected custom location (redundant but safe)
          if (isPickup && pickup.id === id) onPickupChange(pickup);
          if (!isPickup && dropoff.id === id) onDropoffChange(dropoff);
      }
  };

  // Helper to ensure custom pinned locations are valid options in the select dropdown
  const getOptions = (currentLoc: Location) => {
      const isPredefined = LOCATIONS.some(l => l.id === currentLoc.id);
      return (
          <>
            {!isPredefined && (
                <option value={currentLoc.id}>{currentLoc.name} ({currentLoc.address})</option>
            )}
            {LOCATIONS.map(loc => (
                <option key={loc.id} value={loc.id} disabled={loc.id === (currentLoc === pickup ? dropoff.id : pickup.id)}>
                    {loc.name}
                </option>
            ))}
          </>
      );
  };

  return (
    <div className="bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] p-5 pb-8 animate-slide-up max-h-[80vh] overflow-y-auto no-scrollbar relative">
      
      {/* Close/Map Button */}
      <button 
        onClick={onClose}
        className="absolute top-4 right-4 p-2 bg-gray-50 text-gray-500 rounded-full hover:bg-gray-100 transition-colors z-10"
        title="View Map"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {/* Handle Bar (Clickable to close) */}
      <div 
        onClick={onClose}
        className="w-full flex justify-center cursor-pointer hover:bg-gray-50 pt-1 pb-4 rounded-t-2xl -mt-4 mb-2"
      >
        <div className="w-12 h-1.5 bg-gray-300 rounded-full mt-3"></div>
      </div>

      {/* Header */}
      <div className="mb-6 text-center">
        <h2 className="text-xl font-bold text-gray-900">Ride Sharing Hub</h2>
        <p className="text-sm text-gray-500">Find buddies, split the fee, book via Grab/Be.</p>
      </div>

      {/* Location Selectors */}
      <div className="space-y-4 mb-6 relative">
        <div className="absolute left-[15px] top-[18px] bottom-[18px] w-0.5 bg-gray-200 -z-10"></div>
        
        {/* Pickup Input */}
        <div 
            className={`flex items-center gap-3 p-2 rounded-lg transition-colors border ${focusedField === 'pickup' ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-300' : 'border-transparent'}`}
            onClick={() => onFocusField('pickup')}
        >
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <circle cx="12" cy="12" r="10" />
            </svg>
          </div>
          <div className="flex-1">
             <label className="block text-[10px] font-bold text-gray-500 uppercase">Pick-up</label>
             <select 
                className="w-full bg-transparent text-gray-900 text-sm font-semibold focus:outline-none cursor-pointer"
                value={pickup.id}
                onChange={(e) => handleLocationSelect(true, e.target.value)}
            >
                {getOptions(pickup)}
            </select>
          </div>
        </div>

        {/* Dropoff Input */}
        <div 
            className={`flex items-center gap-3 p-2 rounded-lg transition-colors border ${focusedField === 'dropoff' ? 'bg-red-50 border-red-200 ring-1 ring-red-300' : 'border-transparent'}`}
            onClick={() => onFocusField('dropoff')}
        >
          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center shrink-0 text-red-600">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
             <label className="block text-[10px] font-bold text-gray-500 uppercase">Drop-off</label>
             <select 
                className="w-full bg-transparent text-gray-900 text-sm font-semibold focus:outline-none cursor-pointer"
                value={dropoff.id}
                onChange={(e) => handleLocationSelect(false, e.target.value)}
            >
                {getOptions(dropoff)}
            </select>
          </div>
        </div>
      </div>

      {/* Car Type Selector */}
      <div className="bg-gray-100 p-1 rounded-xl flex mb-6">
        <button
          onClick={() => setCarType(CarType.FOUR_SEAT)}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
            carType === CarType.FOUR_SEAT ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          4 Seats
        </button>
        <button
          onClick={() => setCarType(CarType.SEVEN_SEAT)}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${
            carType === CarType.SEVEN_SEAT ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          7 Seats
        </button>
      </div>

      {/* Co-rider Selection */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-700">Number of Co-riders</span>
            <span className="text-xs text-brand-600 bg-brand-50 px-2 py-1 rounded-full font-bold">
                Total {coRiderCount + 1} People
            </span>
        </div>
        
        <div className="bg-white border-2 border-brand-100 rounded-xl p-3 flex items-center justify-between">
            <button 
                onClick={handleDecrement}
                disabled={coRiderCount <= 1}
                className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-lg"
            >
                −
            </button>
            
            <div className="flex flex-col items-center">
                <span className="text-2xl font-black text-gray-900">{coRiderCount}</span>
                <span className="text-[10px] text-gray-400 uppercase tracking-wider">Sharing With</span>
            </div>

            <button 
                onClick={handleIncrement}
                disabled={coRiderCount >= maxCoRiders}
                className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 hover:bg-brand-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-lg"
            >
                +
            </button>
        </div>
      </div>

      {/* Ride Preferences */}
      <div className="mb-6">
        <h3 className="text-sm font-bold text-gray-700 mb-2">Ride Preferences (Optional)</h3>
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_PREFERENCES.map(pref => {
            const isSelected = preferences.includes(pref);
            return (
              <button
                key={pref}
                onClick={() => togglePreference(pref)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  isSelected 
                    ? 'bg-brand-100 text-brand-700 border-brand-200' 
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {pref}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Breakdown */}
      <div className="bg-gray-50 p-4 rounded-xl mb-6 space-y-2">
        <div className="flex justify-between items-center text-xs">
            <span className="text-gray-500">Full {carType === CarType.SEVEN_SEAT ? '7-Seat' : '4-Seat'} Fare</span>
            <span className="text-gray-900 line-through decoration-gray-400">{formatCurrency(tripDetails.fullFare)}</span>
        </div>
        <div className="flex justify-between items-center text-sm font-medium text-green-600">
            <span>Discount ({Math.round((1 - 1/(coRiderCount+1))*100)}%)</span>
            <span>-{formatCurrency(tripDetails.fullFare - tripDetails.splitFare)}</span>
        </div>
        <div className="border-t border-gray-200 pt-2 flex justify-between items-center text-lg font-bold text-brand-700">
            <span>Your Share</span>
            <span>{formatCurrency(tripDetails.splitFare)}</span>
        </div>
      </div>

      {/* CTA */}
      <button
        onClick={handleRequest}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-brand-200 transition-transform active:scale-[0.98] flex items-center justify-center gap-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
        <span>Match {coRiderCount} Co-rider{coRiderCount > 1 ? 's' : ''}</span>
      </button>

      <p className="mt-4 text-[10px] text-center text-gray-400">
        Tap a location on the map to select it.
      </p>
    </div>
  );
};

export default BookingSheet;