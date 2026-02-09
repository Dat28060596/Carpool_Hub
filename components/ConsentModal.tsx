import React from 'react';

interface Props {
  onAccept: () => void;
}

const ConsentModal: React.FC<Props> = ({ onAccept }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900">Data Privacy Consent</h2>
        <p className="text-sm text-gray-600">
          In compliance with <strong>Decree 13/2023/ND-CP</strong>, DiChung requires your explicit consent to process your personal data for the following purposes:
        </p>
        <ul className="text-sm text-gray-600 list-disc pl-5 space-y-1">
          <li>Location tracking for trip matching.</li>
          <li>Sharing contact info with drivers (masked).</li>
          <li>Processing ride history for invoicing.</li>
        </ul>
        <div className="pt-4 flex flex-col gap-3">
          <button 
            onClick={onAccept}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-bold py-3 px-4 rounded-xl transition-colors"
          >
            I Agree & Continue
          </button>
          <p className="text-xs text-center text-gray-400">
            You can withdraw consent in Settings at any time.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConsentModal;