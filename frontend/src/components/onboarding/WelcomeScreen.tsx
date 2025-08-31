import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Shield, Lock, Zap, Globe, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onGetStarted: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onGetStarted }) => {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-4xl mx-auto text-center space-y-12">
        {/* Hero Section */}
        <div className="space-y-8">
          <div className="flex items-center justify-center space-x-4">
            <div className="gradient-primary p-4 rounded-2xl">
              <Shield className="h-12 w-12 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-5xl font-bold gradient-text">SendShield</h1>
              <p className="text-xl text-gray-400">Private LATAM Remittances</p>
            </div>
          </div>

          <p className="text-2xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            The first privacy-first cross-border payment network for Latin America. 
            Send money with <span className="gradient-text font-semibold">complete confidentiality</span> using 
            Fully Homomorphic Encryption.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card text-center space-y-4">
            <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto">
              <Lock className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white">Fully Private</h3>
            <p className="text-gray-400 text-sm">
              Transaction amounts encrypted with Zama FHE. Even the blockchain can't see your balances.
            </p>
          </div>

          <div className="card text-center space-y-4">
            <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white">Lightning Fast</h3>
            <p className="text-gray-400 text-sm">
              Built on Base L2 for instant settlements and ultra-low fees across all LATAM countries.
            </p>
          </div>

          <div className="card text-center space-y-4">
            <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white">Regulatory Safe</h3>
            <p className="text-gray-400 text-sm">
              Privacy-preserving compliance. Meet KYC/AML requirements without exposing personal data.
            </p>
          </div>

          <div className="card text-center space-y-4">
            <div className="w-16 h-16 gradient-primary rounded-2xl flex items-center justify-center mx-auto">
              <Globe className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white">LATAM Focus</h3>
            <p className="text-gray-400 text-sm">
              Optimized for Mexico, Colombia, Brazil, Argentina, and Peru with local currency support.
            </p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-3 gap-8 py-8 border-y border-white/10">
          <div className="text-center">
            <div className="text-3xl font-bold gradient-text">$100B+</div>
            <p className="text-gray-400">Annual LATAM Remittances</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold gradient-text">6%</div>
            <p className="text-gray-400">Average Traditional Fees</p>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold gradient-text">0%</div>
            <p className="text-gray-400">Privacy on Current Platforms</p>
          </div>
        </div>

        {/* Call to Action */}
        <div className="space-y-8">
          <div className="space-y-4">
            <h2 className="text-3xl font-bold text-white">Ready to Send Privately?</h2>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Connect your wallet to start sending encrypted transfers to family and friends across Latin America. 
              Your financial privacy is finally protected.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <ConnectButton.Custom>
              {({ account, chain, openConnectModal, mounted }) => {
                const ready = mounted;
                const connected = ready && account && chain;

                return (
                  <div
                    {...(!ready && {
                      'aria-hidden': true,
                      style: {
                        opacity: 0,
                        pointerEvents: 'none',
                        userSelect: 'none',
                      },
                    })}
                  >
                    {(() => {
                      if (!connected) {
                        return (
                          <button 
                            onClick={openConnectModal} 
                            className="btn-primary text-lg px-8 py-4 flex items-center space-x-3"
                          >
                            <Shield className="h-6 w-6" />
                            <span>Connect Wallet</span>
                            <ArrowRight className="h-6 w-6" />
                          </button>
                        );
                      }

                      return (
                        <button 
                          onClick={onGetStarted}
                          className="btn-primary text-lg px-8 py-4 flex items-center space-x-3"
                        >
                          <span>Get Started</span>
                          <ArrowRight className="h-6 w-6" />
                        </button>
                      );
                    })()}
                  </div>
                );
              }}
            </ConnectButton.Custom>
            
            <button 
              onClick={() => {/* Open privacy demo */}}
              className="btn-secondary text-lg px-8 py-4"
            >
              See Privacy Demo
            </button>
          </div>
        </div>

        {/* Technology Credits */}
        <div className="border-t border-white/10 pt-8">
          <p className="text-gray-400 text-sm mb-4">Powered by cutting-edge technology:</p>
          <div className="flex items-center justify-center space-x-8 text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-blue-500 rounded"></div>
              <span className="text-sm">Zama FHEVM</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-cyan-500 rounded"></div>
              <span className="text-sm">Base L2</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-r from-orange-500 to-pink-500 rounded"></div>
              <span className="text-sm">RainbowKit</span>
            </div>
          </div>
        </div>

        {/* Beta Notice */}
        <div className="bg-yellow-900/20 border border-yellow-500/30 rounded-lg p-4 max-w-2xl mx-auto">
          <p className="text-yellow-200 text-sm">
            <strong>⚠️ Hackathon Demo:</strong> This is a prototype built for the Aleph Hackathon Privacy Track. 
            Currently running on Base Sepolia testnet. Not for production use with real funds.
          </p>
        </div>
      </div>
    </div>
  );
};