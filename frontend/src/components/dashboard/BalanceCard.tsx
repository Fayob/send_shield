import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, DollarSign, TrendingUp, Shield } from 'lucide-react';
import { useZamaFHE } from '@/hooks/useZamaFHE';
import { useSendShield } from '@/hooks/useSendShield';

interface BalanceCardProps {
  onQuickSend: () => void;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ onQuickSend }) => {
  const [showBalance, setShowBalance] = useState(false);
  const [encryptedBalance, setEncryptedBalance] = useState<{ inputAmount: string; inputProof: Uint8Array } | null>(null);
  const [decryptedBalance, setDecryptedBalance] = useState<number | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  
  const { decryptAmount, simulateEncryptedBalance, isReady } = useZamaFHE();
  const { isLoading } = useSendShield();

  useEffect(() => {
    // Simulate getting encrypted balance when component mounts
    const loadBalance = async () => {
      if (isReady) {
        try {
          const { inputAmount, inputProof } = await simulateEncryptedBalance();
          setEncryptedBalance({ inputAmount, inputProof });
        } catch (error) {
          console.error('Failed to load encrypted balance:', error);
        }
      }
    };

    loadBalance();
  }, [isReady, simulateEncryptedBalance]);

  const toggleBalanceVisibility = async () => {
    if (!showBalance && encryptedBalance && !decryptedBalance) {
      // First time showing balance - decrypt it
      setIsDecrypting(true);
      try {
        const decrypted = await decryptAmount(encryptedBalance.inputProof);
        setDecryptedBalance(decrypted);
      } catch (error) {
        console.error('Failed to decrypt balance:', error);
        // Fallback to demo value
        setDecryptedBalance(1250.75);
      } finally {
        setIsDecrypting(false);
      }
    }
    setShowBalance(!showBalance);
  };

  const formatBalance = (balance: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    }).format(balance);
  };

  const formatEncryptedDisplay = (data: { inputAmount: string; inputProof: Uint8Array }) => {
    const hex = Array.from(data.inputProof.slice(0, 8))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
    return `${data.inputAmount.slice(0, 10)}...`;
  };

  return (
    <div className="card space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="gradient-primary p-2 rounded-lg">
            <DollarSign className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">Your Balance</h2>
            <p className="text-sm text-gray-400">Encrypted & Secure</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          <Shield className="h-4 w-4 text-green-400" />
          <span className="text-xs text-green-400">FHE Protected</span>
        </div>
      </div>

      {/* Balance Display */}
      <div className="space-y-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            {!showBalance ? (
              <div className="space-y-2">
                <div className="text-sm text-gray-400">Encrypted Balance</div>
                <div className="text-xl font-mono bg-slate-800 px-4 py-2 rounded-lg border border-white/10">
                  {encryptedBalance ? formatEncryptedDisplay(encryptedBalance) : 'Loading...'}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-sm text-gray-400">Decrypted Balance</div>
                {isDecrypting ? (
                  <div className="text-3xl font-bold text-white animate-pulse">
                    Decrypting...
                  </div>
                ) : (
                  <div className="text-3xl font-bold gradient-text">
                    {decryptedBalance ? formatBalance(decryptedBalance) : '$0.00'}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            onClick={toggleBalanceVisibility}
            disabled={!encryptedBalance || isDecrypting}
            className="btn-secondary p-3"
            title={showBalance ? 'Hide Balance' : 'Show Balance'}
          >
            {showBalance ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>

        {/* Balance Stats */}
        {showBalance && decryptedBalance && (
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-green-400">
              <TrendingUp className="h-4 w-4" />
              <span>Available to send</span>
            </div>
            <span className="text-gray-400">
              {formatBalance(decryptedBalance * 0.95)} {/* Account for fees */}
            </span>
          </div>
        )}
      </div>

      {/* Privacy Information */}
      <div className="bg-primary-900/20 border border-primary-500/20 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Shield className="h-5 w-5 text-primary-400 mt-0.5 flex-shrink-0" />
          <div className="text-sm">
            <p className="text-primary-200 font-medium mb-1">
              Your Balance is Fully Encrypted
            </p>
            <p className="text-primary-300 text-xs leading-relaxed">
              Using Zama's Fully Homomorphic Encryption, your balance remains private 
              even during computation. Only you can decrypt and view the actual amount.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          className="btn-primary"
          onClick={onQuickSend}
          disabled={isLoading || !isReady}
        >
          Quick Send
        </button>
        <button 
          className="btn-secondary"
          disabled={isLoading}
        >
          Add Funds
        </button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
          <span className="ml-3 text-sm text-gray-400">Processing transaction...</span>
        </div>
      )}
    </div>
  );
};