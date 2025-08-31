import React from 'react';
import { BalanceCard } from './BalanceCard';
import { QuickStats } from './QuickStats';
import { RecentTransactions } from './RecentTransactions';

interface DashboardProps {
  onViewChange: (view: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onViewChange }) => {
  const handleQuickSend = () => {
    onViewChange('send');
  };

  const handleViewAllTransactions = () => {
    onViewChange('history');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      {/* Welcome Section */}
      <div className="text-center space-y-4 mb-12">
        <h1 className="text-3xl md:text-4xl font-bold gradient-text">
          Welcome to SendShield
        </h1>
        <p className="text-xl text-gray-300 max-w-2xl mx-auto">
          Your private gateway to cross-border payments in Latin America. 
          Send money securely with Fully Homomorphic Encryption.
        </p>
      </div>

      {/* Stats Overview */}
      <QuickStats />

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Balance Card - Takes up 2 columns on large screens */}
        <div className="lg:col-span-2">
          <BalanceCard onQuickSend={handleQuickSend} />
        </div>
        
        {/* Recent Transactions - Takes up 1 column */}
        <div className="lg:col-span-1">
          <RecentTransactions onViewAll={handleViewAllTransactions} />
        </div>
      </div>

      {/* Features Highlight */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <div className="card text-center space-y-4">
          <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center mx-auto">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">Fully Private</h3>
          <p className="text-gray-400 text-sm">
            Your transaction amounts remain encrypted even during computation using Zama's FHE technology.
          </p>
        </div>

        <div className="card text-center space-y-4">
          <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center mx-auto">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">Lightning Fast</h3>
          <p className="text-gray-400 text-sm">
            Built on Base L2 for instant settlements and low fees across Latin American countries.
          </p>
        </div>

        <div className="card text-center space-y-4">
          <div className="w-12 h-12 gradient-primary rounded-full flex items-center justify-center mx-auto">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white">Compliant</h3>
          <p className="text-gray-400 text-sm">
            Built-in compliance verification without exposing sensitive user data or transaction amounts.
          </p>
        </div>
      </div>
    </div>
  );
};