import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Shield, ArrowRight, RefreshCw, Code } from 'lucide-react';
import { useZamaFHE } from '@/hooks/useZamaFHE';

export const PrivacyDemo: React.FC = () => {
  const [demoAmount, setDemoAmount] = useState(250.75);
  const [encryptedData, setEncryptedData] = useState<Uint8Array | null>(null);
  const [showActualAmount, setShowActualAmount] = useState(true);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [step, setStep] = useState(1);

  const { encryptAmount, isReady } = useZamaFHE();

  const encryptDemoAmount = async () => {
    if (!isReady) return;
    
    setIsEncrypting(true);
    try {
      const encrypted = await encryptAmount(demoAmount);
      setEncryptedData(encrypted);
      setStep(2);
    } catch (error) {
      console.error('Encryption failed:', error);
    } finally {
      setIsEncrypting(false);
    }
  };

  const formatEncryptedHex = (data: Uint8Array) => {
    return Array.from(data.slice(0, 32))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const generateNewAmount = () => {
    const amounts = [150.25, 89.99, 324.50, 67.75, 199.00, 445.33];
    const randomAmount = amounts[Math.floor(Math.random() * amounts.length)];
    setDemoAmount(randomAmount);
    setEncryptedData(null);
    setStep(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-12">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="gradient-primary p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
          <Shield className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold gradient-text">Privacy Demo</h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          See how Fully Homomorphic Encryption keeps your transaction amounts private 
          while still allowing secure computation on the blockchain.
        </p>
      </div>

      {/* Interactive Demo */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* What You See */}
        <div className="card space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
              <Eye className="h-5 w-5 text-primary-400" />
              <span>What You See</span>
            </h2>
            <button
              onClick={() => setShowActualAmount(!showActualAmount)}
              className="btn-secondary p-2"
            >
              {showActualAmount ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-6 text-center">
            <p className="text-green-200 mb-4">Your Private View</p>
            {showActualAmount ? (
              <div className="text-4xl font-bold text-green-400">
                ${demoAmount.toFixed(2)}
              </div>
            ) : (
              <div className="text-4xl font-bold text-gray-400">
                $***.**
              </div>
            )}
            <p className="text-green-300 text-sm mt-2">
              Only you can see the real amount
            </p>
          </div>

          {/* Controls */}
          <div className="flex space-x-3">
            <button
              onClick={generateNewAmount}
              className="btn-secondary flex-1 flex items-center justify-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>New Amount</span>
            </button>
            
            <button
              onClick={encryptDemoAmount}
              disabled={!isReady || isEncrypting}
              className="btn-primary flex-1 flex items-center justify-center space-x-2"
            >
              {isEncrypting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Encrypting...</span>
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  <span>Encrypt</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* What Blockchain Sees */}
        <div className="card space-y-6">
          <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
            <Code className="h-5 w-5 text-purple-400" />
            <span>What Blockchain Sees</span>
          </h2>

          <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-6">
            <p className="text-purple-200 mb-4 text-center">Encrypted Data</p>
            
            {encryptedData ? (
              <div className="space-y-4">
                <div className="font-mono text-xs bg-slate-800 p-4 rounded border border-white/10 break-all">
                  0x{formatEncryptedHex(encryptedData)}
                  {encryptedData.length > 32 && '...'}
                </div>
                
                <div className="text-center text-purple-300 text-sm">
                  <p>✅ Amount is fully encrypted</p>
                  <p>🔒 Value hidden from everyone</p>
                  <p>🧮 Can still be computed on</p>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-400 py-8">
                <p>Click "Encrypt" to see how your</p>
                <p>amount is protected on-chain</p>
              </div>
            )}
          </div>

          {encryptedData && (
            <div className="text-center">
              <div className="inline-flex items-center space-x-2 bg-purple-900/30 px-4 py-2 rounded-full">
                <Shield className="h-4 w-4 text-purple-400" />
                <span className="text-purple-200 text-sm">FHE Encrypted</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Process Flow */}
      {step >= 2 && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-white text-center">
            How FHE Protects Your Privacy
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-blue-500/20 border border-blue-500/40 rounded-full flex items-center justify-center mx-auto">
                <span className="text-blue-400 font-bold">1</span>
              </div>
              <h3 className="font-semibold text-white">Client-Side Encryption</h3>
              <p className="text-gray-400 text-sm">
                Your amount is encrypted locally using Zama's FHE before leaving your device
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-purple-500/20 border border-purple-500/40 rounded-full flex items-center justify-center mx-auto">
                <span className="text-purple-400 font-bold">2</span>
              </div>
              <h3 className="font-semibold text-white">Blockchain Storage</h3>
              <p className="text-gray-400 text-sm">
                Encrypted data is stored on Base blockchain - amounts stay hidden from everyone
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-green-500/20 border border-green-500/40 rounded-full flex items-center justify-center mx-auto">
                <span className="text-green-400 font-bold">3</span>
              </div>
              <h3 className="font-semibold text-white">Encrypted Computation</h3>
              <p className="text-gray-400 text-sm">
                Smart contracts can add, subtract, and transfer amounts without ever decrypting them
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Technical Explanation */}
      <div className="card space-y-6">
        <h2 className="text-xl font-semibold text-white flex items-center space-x-2">
          <Shield className="h-5 w-5 text-primary-400" />
          <span>Why This Matters</span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
            <h3 className="font-semibold text-green-400">✅ With SendShield FHE</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span>Transaction amounts completely private</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span>No one can track your spending habits</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span>Balances hidden from block explorers</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span>Still fully compliant with regulations</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full"></div>
                <span>MEV and front-running protection</span>
              </li>
            </ul>
          </div>
          
          <div className="space-y-4">
            <h3 className="font-semibold text-red-400">❌ Traditional Blockchain</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                <span>All amounts visible to everyone</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                <span>Transaction history easily tracked</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                <span>Balances public on block explorers</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                <span>Privacy relies on address anonymity</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="w-1.5 h-1.5 bg-red-400 rounded-full"></div>
                <span>Vulnerable to MEV and analysis</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="bg-primary-900/20 border border-primary-500/20 rounded-lg p-4">
          <p className="text-primary-200 text-sm">
            <strong>Real Impact:</strong> For LATAM remittances, this privacy is crucial. 
            Recipients' financial situations remain confidential, protecting them from 
            potential targeting while maintaining full regulatory compliance.
          </p>
        </div>
      </div>
    </div>
  );
};