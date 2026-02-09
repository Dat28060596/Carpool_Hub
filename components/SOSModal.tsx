import React, { useEffect, useState } from 'react';

interface Props {
  onDismiss: () => void;
}

const SOSModal: React.FC<Props> = ({ onDismiss }) => {
  const [countdown, setCountdown] = useState(3);
  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    if (countdown > 0 && !isSent) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0 && !isSent) {
      handleSend();
    }
  }, [countdown, isSent]);

  const handleSend = () => {
    setIsSent(true);
    // Simulation of API call
    console.log('SOS Triggered: Location sent to 113 and emergency contacts');
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-red-900/90 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl">
        
        {/* Header */}
        <div className="bg-red-600 p-6 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-10"></div>
          <div className="relative z-10">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 animate-pulse">
               <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
               </svg>
            </div>
            <h2 className="text-2xl font-black uppercase tracking-widest">Emergency</h2>
            <p className="text-red-100 text-sm">Safety Alert System</p>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          {!isSent ? (
            <>
              <p className="text-gray-600 mb-2">Sending alert to authorities & contacts in</p>
              <div className="text-6xl font-black text-red-600 mb-6 font-mono tabular-nums">
                {countdown}
              </div>
              <div className="space-y-3">
                <button 
                  onClick={handleSend}
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-200 active:scale-[0.98] transition-transform"
                >
                  SEND ALERT NOW
                </button>
                <button 
                  onClick={onDismiss}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-4 rounded-xl transition-colors"
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <div className="py-4 space-y-4">
               <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Alert Sent!</h3>
              <p className="text-sm text-gray-600">
                Your location has been shared with:<br/>
                <strong>113 Police</strong><br/>
                <strong>Mom (090 123 ****)</strong>
              </p>
              <div className="pt-4">
                  <button 
                  onClick={onDismiss}
                  className="w-full bg-gray-900 text-white font-bold py-3 rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="bg-gray-50 p-3 text-center border-t border-gray-100">
            <p className="text-[10px] text-gray-400">
                False alarms may result in account suspension (Decree 144/2021).
            </p>
        </div>
      </div>
    </div>
  );
};

export default SOSModal;