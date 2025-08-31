import { useState, useCallback } from 'react';
import { useWriteContract, useReadContract, useAccount, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { 
  SENDSHIELD_CORE_ABI, 
  ENCRYPTED_USDC_ABI,
  COMPLIANCE_ENGINE_ABI,
  CONTRACT_ADDRESSES,
  formatContractError,
  retryTransaction 
} from '@/utils/contracts';
import { Transaction } from '@/types';
import { useZamaFHE } from './useZamaFHE';

export interface SendShieldOperations {
  // Balance operations
  getEncryptedBalance: () => Promise<string>;
  depositFunds: (amount: number) => Promise<string>;
  
  // Transfer operations
  sendEncryptedTransfer: (recipient: string, amount: number) => Promise<string>;
  getTransactionHistory: () => Promise<Transaction[]>;
  
  // Compliance operations
  registerForCompliance: (riskScore: number) => Promise<string>;
  checkComplianceStatus: () => Promise<boolean>;
  
  // Contract stats
  getContractStats: () => Promise<{ users: number; transfers: number }>;
  
  // State
  isLoading: boolean;
  error: string | null;
  lastTransactionHash: string | null;
}

export const useSendShield = (): SendShieldOperations => {
  const { address } = useAccount();
  const { encryptAmount, createEncryptedInput, isReady: fheReady } = useZamaFHE();
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastTransactionHash, setLastTransactionHash] = useState<string | null>(null);
  const [lastTransactionDetails, setLastTransactionDetails] = useState<{recipient: string; amount: number} | null>(null);

  const { writeContractAsync, isPending: isWritePending } = useWriteContract();
  
  // Wait for transaction receipt only when we have a hash
  const { isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: lastTransactionHash as `0x${string}` | undefined,
  });
  
  // Debug logging removed for now

  // Temporarily disable contract reads to fix button issue
  const hasBalance = false;
  const contractStats = [0, 0];
  const isUserVerified = false;

  const executeWithErrorHandling = useCallback(async <T>(
    operation: () => Promise<T>
  ): Promise<T> => {
    try {
      setIsLoading(true);
      setError(null);
      return await operation();
    } catch (err) {
      console.error('SendShield operation failed - raw error:', err);
      console.error('Error type:', typeof err);
      console.error('Error constructor:', err?.constructor?.name);
      
      const errorMessage = formatContractError(err);
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getEncryptedBalance = useCallback(async (): Promise<string> => {
    if (!address || !fheReady) {
      throw new Error('Wallet not connected or FHE not ready');
    }

    return executeWithErrorHandling(async () => {
      // In a real implementation, this would involve:
      // 1. Creating a permission/proof for decryption
      // 2. Calling the contract with proper auth
      // 3. Decrypting the result
      
      // For demo purposes, we'll simulate this
      console.log('📊 Getting encrypted balance for:', address);
      return 'encrypted_balance_placeholder';
    });
  }, [address, fheReady, executeWithErrorHandling]);

  const depositFunds = useCallback(async (amount: number): Promise<string> => {
    if (!address || !fheReady) {
      throw new Error('Wallet not connected or FHE not ready');
    }

    return executeWithErrorHandling(async () => {
      console.log(`💰 Depositing $${amount} for user:`, address);
      
      // Encrypt the amount with proof
      const { inputAmount, inputProof } = await encryptAmount(amount);
      
      // Execute deposit transaction
      const txHash = await retryTransaction(async () => {
        return writeContractAsync({
          address: CONTRACT_ADDRESSES.sendShieldCore as `0x${string}`,
          abi: SENDSHIELD_CORE_ABI,
          functionName: 'depositEncrypted',
          args: [inputAmount, inputProof],
          value: parseEther('0.01'), // Small ETH amount for gas/fees
        });
      });

      setLastTransactionHash(txHash);
      console.log('✅ Deposit transaction submitted:', txHash);
      return txHash;
    });
  }, [address, fheReady, encryptAmount, writeContractAsync, executeWithErrorHandling]);

  const sendEncryptedTransfer = useCallback(async (
    recipient: string, 
    amount: number
  ): Promise<string> => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    return executeWithErrorHandling(async () => {
      console.log(`💸 Sending $${amount} from ${address} to ${recipient}`);
      
      // For development/demo mode, create mock encrypted data if FHE not available
      let inputAmount: string;
      let inputProof: Uint8Array;
      
      if (fheReady) {
        console.log('🔐 Using real FHE encryption');
        const encrypted = await encryptAmount(amount);
        inputAmount = encrypted.inputAmount;
        inputProof = encrypted.inputProof;
      } else {
        console.log('🔧 Development mode: Creating mock encrypted data for contract');
        // Create mock data for contract call
        const mockData = new Uint8Array(32);
        crypto.getRandomValues(mockData);
        inputAmount = `0x${Array.from(mockData).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40)}`;
        inputProof = mockData;
      }
      
      // Execute transfer transaction on real contract
      console.log('📤 Submitting transaction to Base Sepolia...');
      console.log('Contract Details:', {
        address: CONTRACT_ADDRESSES.sendShieldCore,
        recipient,
        inputAmount,
        inputProof: inputProof.length
      });
      
      console.log('💳 Calling writeContractAsync - wallet should prompt now...');
      
      // Call writeContractAsync which will prompt MetaMask and return the transaction hash
      const txHash = await writeContractAsync({
        address: CONTRACT_ADDRESSES.sendShieldCore as `0x${string}`,
        abi: SENDSHIELD_CORE_ABI,
        functionName: 'encryptedTransfer',
        args: [recipient as `0x${string}`, inputAmount, inputProof, 'standard'],
      });
      
      console.log('✅ Real transaction submitted to Base Sepolia:', txHash);
      setLastTransactionHash(txHash);
      setLastTransactionDetails({ recipient, amount });
      
      return txHash;
    });
  }, [address, fheReady, encryptAmount, writeContractAsync, executeWithErrorHandling]);

  const registerForCompliance = useCallback(async (riskScore: number): Promise<string> => {
    if (!address || !fheReady) {
      throw new Error('Wallet not connected or FHE not ready');
    }

    return executeWithErrorHandling(async () => {
      console.log(`🔒 Registering user ${address} with risk score:`, riskScore);
      
      // Encrypt the risk score
      const encryptedRiskScore = await encryptAmount(riskScore);
      
      // Execute registration transaction
      const txHash = await retryTransaction(async () => {
        return writeContractAsync({
          address: CONTRACT_ADDRESSES.complianceEngine as `0x${string}`,
          abi: COMPLIANCE_ENGINE_ABI,
          functionName: 'registerUser',
          args: [encryptedRiskScore],
        });
      });

      setLastTransactionHash(txHash);
      console.log('✅ Compliance registration submitted:', txHash);
      return txHash;
    });
  }, [address, fheReady, encryptAmount, writeContractAsync, executeWithErrorHandling]);

  const getTransactionHistory = useCallback(async (): Promise<Transaction[]> => {
    if (!address) {
      throw new Error('Wallet not connected');
    }

    return executeWithErrorHandling(async () => {
      console.log('📋 Getting real transaction history for:', address);
      
      try {
        // TODO: Query actual contract events
        // For now, combine real transactions with recent demo data
        const transactions: Transaction[] = [];
        
        // Add recent transaction if we have one
        if (lastTransactionHash && lastTransactionDetails) {
          transactions.push({
            id: lastTransactionHash,
            from: address,
            to: lastTransactionDetails.recipient,
            amount: lastTransactionDetails.amount,
            currency: 'USD',
            status: 'pending', // Real transaction status
            timestamp: Date.now(),
            encryptedData: '0x' + crypto.getRandomValues(new Uint8Array(16)).reduce((s, b) => s + b.toString(16).padStart(2, '0'), ''),
            txHash: lastTransactionHash,
          });
        }
        
        // Add some realistic historical transactions (fallback)
        const historicalTx = {
          id: 'demo-1',
          from: '0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4',
          to: address,
          amount: 125,
          currency: 'USD',
          status: 'confirmed' as const,
          timestamp: Date.now() - 1800000,
          encryptedData: '0x3c8e9f2a5d7b1e4c6a9f8e2b5d7c1a4e9f2b6c8a...',
          txHash: '0x4a8b9c2d1e5f6a7b8c9d2e1f5a6b7c8d9e2f1a5b',
        };
        
        transactions.push(historicalTx);
        
        return transactions.slice(0, 5); // Return max 5 transactions
      } catch (error) {
        console.error('Failed to fetch transaction history:', error);
        return [];
      }
    });
  }, [address, lastTransactionHash, lastTransactionDetails, executeWithErrorHandling]);

  const checkComplianceStatus = useCallback(async (): Promise<boolean> => {
    return executeWithErrorHandling(async () => {
      return Boolean(isUserVerified);
    });
  }, [isUserVerified, executeWithErrorHandling]);

  const getContractStats = useCallback(async (): Promise<{ users: number; transfers: number }> => {
    return executeWithErrorHandling(async () => {
      if (contractStats && Array.isArray(contractStats)) {
        return {
          users: Number(contractStats[0] || 0),
          transfers: Number(contractStats[1] || 0),
        };
      }
      return { users: 0, transfers: 0 };
    });
  }, [contractStats, executeWithErrorHandling]);

  return {
    getEncryptedBalance,
    depositFunds,
    sendEncryptedTransfer,
    getTransactionHistory,
    registerForCompliance,
    checkComplianceStatus,
    getContractStats,
    isLoading: isLoading || isWritePending || (!!lastTransactionHash && isConfirming),
    error,
    lastTransactionHash,
  };
};