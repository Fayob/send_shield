import React, { useState } from 'react';
import { Send, ArrowRight, AlertCircle, CheckCircle } from 'lucide-react';
import { SUPPORTED_COUNTRIES } from '@/utils/constants';
import { useZamaFHE } from '@/hooks/useZamaFHE';
import { useSendShield } from '@/hooks/useSendShield';
import { useWallet } from '@/hooks/useWallet';

interface SendFormProps {
  onSuccess?: (txHash: string) => void;
}

export const SendForm: React.FC<SendFormProps> = ({ onSuccess }) => {
  const [formData, setFormData] = useState({
    recipient: '',
    amount: '',
    country: 'MX',
    message: '',
  });
  const [step, setStep] = useState(1); // 1: Form, 2: Confirm, 3: Processing, 4: Success
  const [encryptedAmount, setEncryptedAmount] = useState<{ inputAmount: string; inputProof: Uint8Array } | null>(null);
  const [localAmount, setLocalAmount] = useState<number>(0);
  
  // Safe hook calls with error handling
  let fheReady = false;
  let isInitializing = false;
  let fheError = null;
  let encryptAmount = async (_amount: number) => ({ inputAmount: '', inputProof: new Uint8Array(0) as Uint8Array });
  
  let isLoading = false;
  let sendEncryptedTransfer = async (_recipient: string, _amount: number) => '';
  
  let isCorrectChain = true;

  try {
    const fheHook = useZamaFHE();
    fheReady = fheHook.isReady;
    isInitializing = fheHook.isInitializing;
    fheError = fheHook.error;
    encryptAmount = fheHook.encryptAmount;
  } catch (error) {
    console.error('FHE hook error:', error);
  }

  try {
    const sendShieldHook = useSendShield();
    isLoading = sendShieldHook.isLoading;
    sendEncryptedTransfer = sendShieldHook.sendEncryptedTransfer;
  } catch (error) {
    console.error('SendShield hook error:', error);
  }

  try {
    const walletHook = useWallet();
    isCorrectChain = walletHook.isCorrectChain;
  } catch (error) {
    console.error('Wallet hook error:', error);
  }

  const validateForm = () => {
    const amount = parseFloat(formData.amount);
    return (
      formData.recipient.length === 42 && // Valid Ethereum address length
      formData.recipient.startsWith('0x') &&
      !isNaN(amount) &&
      amount > 0 &&
      amount <= 5000 // Max amount for demo
    );
  };

  // Simple validation without debugging
  let isFormValid = false;
  try {
    isFormValid = validateForm();
  } catch (error) {
    console.error('Validation error:', error);
    isFormValid = false;
  }

  const selectedCountry = SUPPORTED_COUNTRIES.find(c => c.code === formData.country);
  const exchangeRate = selectedCountry?.exchangeRate || 1;
  const fees = parseFloat(formData.amount) * 0.02; // 2% fee for demo
  const totalAmount = parseFloat(formData.amount) + fees;

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'amount' || field === 'country') {
      const amount = field === 'amount' ? parseFloat(value) : parseFloat(formData.amount);
      const rate = field === 'country' 
        ? SUPPORTED_COUNTRIES.find(c => c.code === value)?.exchangeRate || 1
        : exchangeRate;
      
      if (!isNaN(amount)) {
        setLocalAmount(amount * rate);
      }
    }
  };

  const handleContinue = async () => {
    if (!validateForm()) return;
    
    try {
      // Encrypt the amount
      const amount = parseFloat(formData.amount);
      const encrypted = await encryptAmount(amount);
      setEncryptedAmount(encrypted);
      setStep(2);
    } catch (error) {
      console.error('Failed to encrypt amount:', error);
    }
  };

  const handleConfirmSend = async () => {
    if (!encryptedAmount) return;
    
    try {
      setStep(3);
      console.log('🚀 Submitting real transaction to Base Sepolia...');
      const txHash = await sendEncryptedTransfer(formData.recipient, parseFloat(formData.amount));
      console.log('✅ Transaction submitted:', txHash);
      setStep(4);
      onSuccess?.(txHash);
    } catch (error) {
      console.error('❌ Transfer failed:', error);
      setStep(2); // Go back to confirm step
      // Show error to user
      alert(`Transaction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const resetForm = () => {
    setFormData({ recipient: '', amount: '', country: 'MX', message: '' });
    setStep(1);
    setEncryptedAmount(null);
    setLocalAmount(0);
  };

  if (!isCorrectChain) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="card text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-yellow-400 mx-auto" />
          <h2 className="text-xl font-semibold text-white">Wrong Network</h2>
          <p className="text-gray-400">Please switch to Base Sepolia network to send transfers.</p>
        </div>
      </div>
    );
  }

  if (!fheReady) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="card text-center space-y-4">
          {isInitializing ? (
            <>
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              <h2 className="text-xl font-semibold text-white">Initializing Encryption</h2>
              <p className="text-gray-400">Setting up Zama FHE for private transactions...</p>
            </>
          ) : fheError ? (
            <>
              <AlertCircle className="h-12 w-12 text-red-400 mx-auto" />
              <h2 className="text-xl font-semibold text-white">Encryption Setup Failed</h2>
              <p className="text-gray-400">{fheError}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="btn-primary mt-4"
              >
                Retry Setup
              </button>
            </>
          ) : (
            <>
              <div className="animate-pulse rounded-full h-12 w-12 bg-blue-500/20 mx-auto"></div>
              <h2 className="text-xl font-semibold text-white">Preparing Encryption</h2>
              <p className="text-gray-400">Please ensure your wallet is connected...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      {step === 1 && (
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="gradient-primary p-4 rounded-full w-16 h-16 flex items-center justify-center mx-auto">
              <Send className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold gradient-text">Send Money</h1>
            <p className="text-gray-300">Send private, encrypted transfers across LATAM</p>
          </div>

          {/* Form */}
          <div className="card space-y-6">
            {/* Recipient */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">
                Recipient Address
              </label>
              <input
                type="text"
                placeholder="0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4"
                value={formData.recipient}
                onChange={(e) => handleInputChange('recipient', e.target.value)}
                className="input-field w-full"
              />
              <div className="text-xs text-gray-400 space-y-1">
                <p>Enter a valid Ethereum wallet address</p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-blue-400">Demo addresses:</span>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({...prev, recipient: '0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4'}))}
                    className="text-blue-300 hover:text-blue-200 underline"
                  >
                    Maria MX
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({...prev, recipient: '0x1234567890123456789012345678901234567890'}))}
                    className="text-blue-300 hover:text-blue-200 underline"
                  >
                    Carlos CO
                  </button>
                </div>
              </div>
            </div>

            {/* Amount and Country */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-white">
                  Amount (USD)
                </label>
                <input
                  type="number"
                  placeholder="100.00"
                  value={formData.amount}
                  onChange={(e) => handleInputChange('amount', e.target.value)}
                  className="input-field w-full"
                  min="0"
                  max="5000"
                  step="0.01"
                />
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({...prev, amount: '100'}))}
                    className="text-blue-300 hover:text-blue-200 underline"
                  >
                    $100
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({...prev, amount: '250'}))}
                    className="text-blue-300 hover:text-blue-200 underline"
                  >
                    $250
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({...prev, amount: '500'}))}
                    className="text-blue-300 hover:text-blue-200 underline"
                  >
                    $500
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-white">
                  Destination Country
                </label>
                <select
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="input-field w-full"
                >
                  {SUPPORTED_COUNTRIES.map(country => (
                    <option key={country.code} value={country.code}>
                      {country.flag} {country.name} ({country.currency})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Conversion Preview */}
            {formData.amount && !isNaN(parseFloat(formData.amount)) && (
              <div className="bg-slate-800 rounded-lg p-4 border border-white/10">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">You send:</span>
                  <span className="text-white font-medium">${formData.amount} USD</span>
                </div>
                <div className="flex justify-between items-center text-sm mt-1">
                  <span className="text-gray-400">Fees (2%):</span>
                  <span className="text-gray-400">${fees.toFixed(2)} USD</span>
                </div>
                <div className="border-t border-white/10 mt-2 pt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Recipient gets:</span>
                    <span className="text-green-400 font-semibold">
                      {localAmount.toLocaleString()} {selectedCountry?.currency}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Message */}
            <div className="space-y-2">
              <label className="block text-sm font-medium text-white">
                Message (Optional)
              </label>
              <input
                type="text"
                placeholder="What's this for?"
                value={formData.message}
                onChange={(e) => handleInputChange('message', e.target.value)}
                className="input-field w-full"
                maxLength={100}
              />
            </div>

            {/* Continue Button */}
            <button
              onClick={handleContinue}
              disabled={!isFormValid || isLoading}
              className={`w-full flex items-center justify-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
                isFormValid && !isLoading
                  ? 'bg-gradient-to-r from-blue-600 to-emerald-500 hover:from-blue-700 hover:to-emerald-600 text-white shadow-lg hover:shadow-xl'
                  : 'bg-gray-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              <span>{isLoading ? 'Processing...' : 'Continue'}</span>
              {!isLoading && <ArrowRight className="h-5 w-5" />}
            </button>
            
            {/* Validation Helper Text */}
            {!isFormValid && (
              <div className="text-sm text-gray-400 space-y-1">
                <p>Please ensure:</p>
                <ul className="text-xs space-y-1 ml-4">
                  {formData.recipient.length !== 42 || !formData.recipient.startsWith('0x') ? (
                    <li className="text-red-400">• Valid Ethereum address (0x... 42 characters)</li>
                  ) : (
                    <li className="text-green-400">✓ Valid Ethereum address</li>
                  )}
                  {isNaN(parseFloat(formData.amount)) || parseFloat(formData.amount) <= 0 ? (
                    <li className="text-red-400">• Amount must be greater than 0</li>
                  ) : parseFloat(formData.amount) > 5000 ? (
                    <li className="text-red-400">• Amount must be less than $5,000</li>
                  ) : (
                    <li className="text-green-400">✓ Valid amount</li>
                  )}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-bold text-white">Confirm Transfer</h1>
            <p className="text-gray-300">Review your encrypted transfer details</p>
          </div>

          {/* Confirmation Details */}
          <div className="card space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-400">To:</span>
                <span className="text-white font-mono text-sm">
                  {formData.recipient.slice(0, 8)}...{formData.recipient.slice(-8)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Amount:</span>
                <span className="text-white font-semibold">${formData.amount} USD</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Country:</span>
                <span className="text-white">
                  {selectedCountry?.flag} {selectedCountry?.name}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Recipient gets:</span>
                <span className="text-green-400 font-semibold">
                  {localAmount.toLocaleString()} {selectedCountry?.currency}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-400">Fees:</span>
                <span className="text-white">${fees.toFixed(2)} USD</span>
              </div>

              <div className="border-t border-white/10 pt-4">
                <div className="flex justify-between">
                  <span className="text-white font-semibold">Total:</span>
                  <span className="text-white font-semibold">${totalAmount.toFixed(2)} USD</span>
                </div>
              </div>
            </div>

            {/* Encryption Notice */}
            <div className="bg-purple-900/20 border border-purple-500/20 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div className="text-sm">
                  <p className="text-purple-200 font-medium mb-1">Amount Encrypted</p>
                  <p className="text-purple-300 text-xs">
                    Your transfer amount has been encrypted using Zama FHE. 
                    The actual amount will remain private throughout the transaction.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setStep(1)}
                className="btn-secondary"
                disabled={isLoading}
              >
                Back
              </button>
              <button
                onClick={handleConfirmSend}
                disabled={isLoading}
                className="btn-primary"
              >
                {isLoading ? 'Sending...' : 'Send Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="text-center space-y-6">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary-500 mx-auto"></div>
          <h2 className="text-2xl font-bold text-white">Processing Transfer</h2>
          <p className="text-gray-300">
            Your encrypted transfer is being processed on Base Sepolia...
          </p>
        </div>
      )}

      {step === 4 && (
        <div className="text-center space-y-8">
          <CheckCircle className="h-16 w-16 text-green-400 mx-auto" />
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Transfer Sent!</h2>
            <p className="text-gray-300">
              Your private transfer has been successfully submitted to the blockchain.
            </p>
          </div>
          
          <button
            onClick={resetForm}
            className="btn-primary"
          >
            Send Another
          </button>
        </div>
      )}
    </div>
  );
};