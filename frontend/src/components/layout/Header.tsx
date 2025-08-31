import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Shield, AlertTriangle } from 'lucide-react';
import { useWallet } from '@/hooks/useWallet';

interface HeaderProps {
  onViewChange: (view: string) => void;
  currentView: string;
}

export const Header: React.FC<HeaderProps> = ({ onViewChange, currentView }) => {
  const { isCorrectChain, networkName, switchToCorrectChain } = useWallet();

  return (
    <header className="glass border-b border-white/10 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo and Navigation */}
        <div className="flex items-center space-x-8">
          <div 
            className="flex items-center space-x-3 cursor-pointer"
            onClick={() => onViewChange('home')}
          >
            <div className="gradient-primary p-2 rounded-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold gradient-text">SendShield</h1>
              <p className="text-xs text-gray-400">Private LATAM Remittances</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="hidden md:flex space-x-6">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'send', label: 'Send' },
              { id: 'privacy', label: 'Privacy Demo' },
              { id: 'history', label: 'History' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`text-sm font-medium transition-colors px-3 py-2 rounded-lg ${
                  currentView === item.id
                    ? 'gradient-text glass'
                    : 'text-gray-300 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Right Side - Network Status & Wallet */}
        <div className="flex items-center space-x-4">
          {/* Network Warning */}
          {!isCorrectChain && (
            <div className="flex items-center space-x-2 bg-yellow-500/10 text-yellow-400 px-3 py-2 rounded-lg border border-yellow-500/20">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-sm font-medium">{networkName}</span>
              <button
                onClick={switchToCorrectChain}
                className="text-xs underline hover:no-underline"
              >
                Switch
              </button>
            </div>
          )}

          {/* Network Status Badge */}
          {isCorrectChain && (
            <div className="flex items-center space-x-2 bg-green-500/10 text-green-400 px-3 py-2 rounded-lg border border-green-500/20">
              <div className="h-2 w-2 bg-green-400 rounded-full animate-pulse" />
              <span className="text-sm font-medium">Base Sepolia</span>
            </div>
          )}

          {/* Wallet Connection */}
          <ConnectButton 
            showBalance={false}
            chainStatus="icon"
            accountStatus={{
              smallScreen: 'avatar',
              largeScreen: 'full',
            }}
          />
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden mt-4 flex space-x-2 overflow-x-auto">
        {[
          { id: 'dashboard', label: 'Dashboard' },
          { id: 'send', label: 'Send' },
          { id: 'privacy', label: 'Privacy' },
          { id: 'history', label: 'History' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onViewChange(item.id)}
            className={`text-sm font-medium transition-colors px-3 py-2 rounded-lg whitespace-nowrap ${
              currentView === item.id
                ? 'gradient-text glass'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </header>
  );
};