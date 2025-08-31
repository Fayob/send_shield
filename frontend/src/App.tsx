import React, { useState, useEffect } from 'react';
import { WagmiProvider } from 'wagmi';
import { RainbowKitProvider, darkTheme } from '@rainbow-me/rainbowkit';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { config } from '@/lib/wagmi';
import { useWallet } from '@/hooks/useWallet';
import { ViewState } from '@/types';

// Components
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { WelcomeScreen } from '@/components/onboarding/WelcomeScreen';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { SendForm } from '@/components/send/SendForm';
import { SendFormSimple } from '@/components/send/SendFormSimple';
import { PrivacyDemo } from '@/components/privacy/PrivacyDemo';

// Styles
import '@rainbow-me/rainbowkit/styles.css';
import '@/styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const { isConnected, user } = useWallet();

  useEffect(() => {
    // Redirect to dashboard if user connects wallet while on home
    if (isConnected && currentView === 'home') {
      setCurrentView('dashboard');
    }
  }, [isConnected, currentView]);

  const handleViewChange = (view: string) => {
    setCurrentView(view as ViewState);
  };

  const handleGetStarted = () => {
    if (isConnected) {
      setCurrentView('dashboard');
    }
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return <WelcomeScreen onGetStarted={handleGetStarted} />;
      
      case 'dashboard':
        return <Dashboard onViewChange={handleViewChange} />;
      
      case 'send':
        return (
          <SendForm 
            onSuccess={(txHash) => {
              console.log('Transfer successful:', txHash);
              setCurrentView('dashboard');
            }} 
          />
        );
      
      case 'privacy':
        return <PrivacyDemo />;
      
      case 'history':
        return (
          <div className="max-w-4xl mx-auto px-6 py-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Transaction History</h1>
            <p className="text-gray-400">
              Full transaction history component coming soon. 
              For now, check the Recent Transactions in your dashboard.
            </p>
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="btn-primary mt-6"
            >
              Back to Dashboard
            </button>
          </div>
        );
      
      case 'compliance':
        return (
          <div className="max-w-4xl mx-auto px-6 py-8 text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Compliance Status</h1>
            <p className="text-gray-400">
              Compliance management interface coming soon.
            </p>
            <button 
              onClick={() => setCurrentView('dashboard')}
              className="btn-primary mt-6"
            >
              Back to Dashboard
            </button>
          </div>
        );
      
      default:
        return <WelcomeScreen onGetStarted={handleGetStarted} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Header - Show only when not on welcome screen */}
      {currentView !== 'home' && (
        <Header 
          onViewChange={handleViewChange}
          currentView={currentView}
        />
      )}

      {/* Main Content */}
      <main className="flex-1">
        {renderCurrentView()}
      </main>

      {/* Footer - Show only when not on welcome screen */}
      {currentView !== 'home' && <Footer />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: '#3b82f6',
            accentColorForeground: 'white',
            borderRadius: 'medium',
            fontStack: 'system',
            overlayBlur: 'small',
          })}
        >
          <AppContent />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
};

export default App;