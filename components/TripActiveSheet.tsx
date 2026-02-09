import React, { useMemo } from 'react';
import { TripDetails, RideStatus, CarType } from '../types';
import { MOCK_CO_RIDER } from '../constants';

interface Props {
  trip: TripDetails;
  status: RideStatus;
  onCancel: () => void;
  onComplete: () => void; // Simulation trigger
  onSOS: () => void;
}

const TripActiveSheet: React.FC<Props> = ({ trip, status, onCancel, onComplete, onSOS }) => {

  const handleOpenApp = (appName: string) => {
      // In a real app, this would use deep links (e.g., grab://)
      alert(`Opening ${appName}... (Deep Link Simulation)`);
  };

  // Merge user preferences into Mock Co-rider to simulate a match
  const matchedCoRider = useMemo(() => {
    // If user has preferences, prioritize showing them as matches, otherwise fall back to mock defaults
    const combinedPrefs = Array.from(new Set([...MOCK_CO_RIDER.preferences, ...trip.userPreferences]));
    // Limit to 3 for display
    return {
        ...MOCK_CO_RIDER,
        preferences: combinedPrefs.slice(0, 3)
    };
  }, [trip.userPreferences]);

  return (
    <div className="bg-white rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.1)] p-5 pb-8 animate-slide-up max-h-[85vh] overflow-y-auto no-scrollbar">
      {/* Handle */}
      <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mb-4"></div>

      {/* Status Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {status === RideStatus.MATCHED ? 'Match Found!' : 'Ride in Progress'}
          </h2>
          <div className="flex items-center gap-2 mt-1">
             <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded">
                {trip.carType === CarType.SEVEN_SEAT ? '7-SEAT' : '4-SEAT'}
             </span>
             <p className="text-sm text-gray-500">
                Sharing with {trip.coRiderCount} others
             </p>
          </div>
        </div>
        <div className="bg-brand-100 text-brand-800 font-bold px-3 py-1 rounded-full text-xs">
          {status === RideStatus.MATCHED ? 'MATCHED' : 'MOVING'}
        </div>
      </div>

      {/* Your Requests Section (if any preferences set) */}
      {trip.userPreferences.length > 0 && (
          <div className="mb-4">
              <span className="text-[10px] text-gray-400 uppercase tracking-wide font-bold">You Requested</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                  {trip.userPreferences.map(pref => (
                      <span key={pref} className="bg-brand-50 text-brand-700 border border-brand-100 text-[10px] px-2 py-0.5 rounded-full font-medium">
                          {pref}
                      </span>
                  ))}
              </div>
          </div>
      )}

      {/* Co-rider Card */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100 mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-2 opacity-10">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-24 h-24 text-blue-900">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
        </div>

        <div className="flex items-center gap-4 relative z-10">
          <img src={matchedCoRider.photoUrl} alt="Co-rider" className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-sm" />
          <div className="flex-1">
            <h3 className="font-bold text-gray-900 text-lg">{matchedCoRider.name}</h3>
            <div className="flex flex-wrap gap-2 mt-1">
               <span className="bg-white/80 text-blue-800 text-[10px] px-2 py-0.5 rounded-full font-bold border border-blue-100">
                 {matchedCoRider.trustScore}% Trust
               </span>
               {matchedCoRider.preferences.map(pref => (
                   <span key={pref} className={`text-[10px] px-2 py-0.5 rounded-full border ${trip.userPreferences.includes(pref) ? 'bg-green-100 text-green-700 border-green-200 font-bold' : 'bg-white/80 text-gray-600 border-gray-100'}`}>
                     {pref}
                   </span>
               ))}
            </div>
          </div>
        </div>

        {/* Chat / Connect Buttons */}
        <div className="flex gap-2 mt-4 relative z-10">
            <button className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-bold py-2 rounded-lg text-xs shadow-sm border border-gray-200 flex items-center justify-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
                Chat
            </button>
            <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg text-xs shadow-sm flex items-center justify-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
                Call
            </button>
        </div>
      </div>

      {/* External Apps Links */}
      <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Book Ride via App</h3>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <button onClick={() => handleOpenApp('Grab')} className="flex flex-col items-center gap-1 p-2 bg-white border border-gray-200 rounded-xl hover:bg-green-50 transition-colors">
            <div className="w-10 h-10 bg-[#00B14F] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm">G</div>
            <span className="text-xs font-medium text-gray-700">Grab</span>
        </button>
        <button onClick={() => handleOpenApp('Be')} className="flex flex-col items-center gap-1 p-2 bg-white border border-gray-200 rounded-xl hover:bg-yellow-50 transition-colors">
            <div className="w-10 h-10 bg-[#FFC526] rounded-full flex items-center justify-center text-black font-black text-lg shadow-sm">be</div>
            <span className="text-xs font-medium text-gray-700">Be</span>
        </button>
        <button onClick={() => handleOpenApp('XanhSM')} className="flex flex-col items-center gap-1 p-2 bg-white border border-gray-200 rounded-xl hover:bg-cyan-50 transition-colors">
            <div className="w-10 h-10 bg-[#00A5BA] rounded-full flex items-center justify-center text-white font-bold text-xs shadow-sm text-center leading-none">Xanh<br/>SM</div>
            <span className="text-xs font-medium text-gray-700">Xanh SM</span>
        </button>
      </div>

      {/* Safety Actions */}
      <div className="grid grid-cols-4 gap-3">
        <button className="col-span-1 flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-gray-50 text-gray-700 hover:bg-gray-100">
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
           </svg>
           <span className="text-[10px] font-medium">Share</span>
        </button>

        <button 
          onClick={onSOS}
          className="col-span-2 flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 border border-red-100"
        >
           <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
             <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
           </svg>
           <span className="text-[10px] font-bold">SOS</span>
        </button>

        {status === RideStatus.MATCHED && (
             <button 
                onClick={onCancel}
                className="col-span-1 flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-gray-200 text-gray-600 hover:bg-gray-300"
            >
                <span className="text-xs font-bold">Cancel</span>
            </button>
        )}

        {/* Secret Dev Button to Advance State */}
        {status === RideStatus.IN_PROGRESS && (
            <button 
                onClick={onComplete}
                className="col-span-1 flex flex-col items-center justify-center gap-1 p-2 rounded-lg bg-green-100 text-green-700"
            >
                <span className="text-[10px]">Dev: End</span>
            </button>
        )}
      </div>

    </div>
  );
};

export default TripActiveSheet;