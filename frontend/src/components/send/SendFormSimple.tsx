import React from 'react';
import { Send } from 'lucide-react';

interface SendFormProps {
  onSuccess?: (txHash: string) => void;
}

export const SendFormSimple: React.FC<SendFormProps> = ({ onSuccess }) => {
  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
            <Send className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">Send Money</h1>
          <p className="text-gray-300">Send private, encrypted transfers across LATAM</p>
        </div>

        {/* Simple Form */}
        <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-xl p-6 space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-white">
              Recipient Address
            </label>
            <input
              type="text"
              placeholder="0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4"
              className="bg-white/5 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-white">
              Amount (USD)
            </label>
            <input
              type="number"
              placeholder="100.00"
              className="bg-white/5 backdrop-blur-md border border-white/20 text-white placeholder-gray-400 rounded-lg px-4 py-3 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors w-full"
            />
          </div>

          <button
            className="w-full bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-700 hover:to-emerald-600 text-white font-medium px-6 py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
            onClick={() => alert('Send form is working! This is a test.')}
          >
            Send Money (Test)
          </button>
        </div>

        <div className="text-center text-gray-400 text-sm">
          This is a simplified send form to test functionality.
        </div>
      </div>
    </div>
  );
};