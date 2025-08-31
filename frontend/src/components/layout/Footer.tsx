import React from 'react';
import { Github, Twitter, Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 mt-16">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="gradient-primary p-2 rounded-lg">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-bold gradient-text">SendShield</span>
            </div>
            <p className="text-gray-400 text-sm">
              Privacy-first cross-border payments for LATAM using Fully Homomorphic Encryption.
            </p>
          </div>

          {/* Product */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white">Product</h3>
            <div className="space-y-2 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Features
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Security
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Privacy
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Roadmap
              </a>
            </div>
          </div>

          {/* Technology */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white">Technology</h3>
            <div className="space-y-2 text-sm">
              <a 
                href="https://zama.ai" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors block"
              >
                Zama FHEVM
              </a>
              <a 
                href="https://base.org" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-gray-400 hover:text-white transition-colors block"
              >
                Base L2
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Documentation
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                API
              </a>
            </div>
          </div>

          {/* Community */}
          <div className="space-y-4">
            <h3 className="font-semibold text-white">Community</h3>
            <div className="space-y-2 text-sm">
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Discord
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Telegram
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Blog
              </a>
              <a href="#" className="text-gray-400 hover:text-white transition-colors block">
                Support
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-white/10 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="text-sm text-gray-400">
            © 2024 SendShield. Built for Aleph Hackathon Privacy Track.
          </div>
          
          <div className="flex items-center space-x-4 mt-4 md:mt-0">
            <a
              href="https://github.com/sendshield"
              className="text-gray-400 hover:text-white transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Github className="h-5 w-5" />
            </a>
            <a
              href="https://twitter.com/sendshield"
              className="text-gray-400 hover:text-white transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Twitter className="h-5 w-5" />
            </a>
          </div>
        </div>

        {/* Legal Notice */}
        <div className="text-center mt-4 pt-4 border-t border-white/10">
          <p className="text-xs text-gray-500">
            This is a demo application built for educational purposes. 
            Not for production use. Always verify smart contracts before interacting.
          </p>
        </div>
      </div>
    </footer>
  );
};