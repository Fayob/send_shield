import { useState, useCallback, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { fheManager } from '@/lib/fhe';
import { FHEKeyPair, EncryptedInput } from '@/types';
import { FHE_CONFIG } from '@/utils/constants';

export interface FHEOperations {
  encryptAmount: (amount: number) => Promise<{ inputAmount: string; inputProof: Uint8Array }>;
  decryptAmount: (encryptedData: Uint8Array) => Promise<number>;
  createEncryptedInput: (amount: number) => Promise<{ inputAmount: string; inputProof: Uint8Array }>;
  generateProof: (encryptedAmount: Uint8Array, publicAmount: number) => Promise<{ proof: Uint8Array; publicSignals: number[] }>;
  simulateEncryptedBalance: () => Promise<{ inputAmount: string; inputProof: Uint8Array; canDecrypt: boolean }>;
  isReady: boolean;
  isInitializing: boolean;
  error: string | null;
}

export const useZamaFHE = (): FHEOperations => {
  const { address, connector } = useAccount();
  const [isReady, setIsReady] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize FHE when account is connected
  useEffect(() => {
    const initializeFHE = async () => {
      if (!address || !connector) {
        setIsReady(false);
        setIsInitializing(false);
        return;
      }

      try {
        setIsInitializing(true);
        setError(null);

        console.log('🔐 Starting FHE initialization for user:', address);

        // Use development mode for testing if enabled
        if (FHE_CONFIG.developmentMode) {
          console.log('🔧 Running in development mode - simulating FHE initialization');
          await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate initialization delay
        } else {
          // Add a timeout to prevent infinite hanging
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('FHE initialization timeout after 30 seconds')), 30000)
          );

          const provider = await connector.getProvider();
          await Promise.race([
            fheManager.initialize(provider),
            timeoutPromise
          ]);
        }
        
        setIsReady(true);
        console.log('✅ FHE initialized successfully for user:', address);
      } catch (err) {
        console.error('❌ FHE initialization failed:', err);
        const errorMsg = err instanceof Error ? err.message : 'FHE initialization failed';
        setError(errorMsg);
        setIsReady(false);
      } finally {
        setIsInitializing(false);
      }
    };

    initializeFHE();
  }, [address, connector]);

  const encryptAmount = useCallback(async (amount: number): Promise<{ inputAmount: string; inputProof: Uint8Array }> => {
    if (!isReady || !address) {
      throw new Error('FHE not ready or user not connected. Please wait for initialization.');
    }

    try {
      console.log(`🔒 Encrypting amount: $${amount}`);
      
      if (FHE_CONFIG.developmentMode) {
        // Simulate encryption in development mode
        console.log('🔧 Development mode: Simulating encryption');
        const mockData = new Uint8Array(32);
        crypto.getRandomValues(mockData);
        return {
          inputAmount: `0x${Array.from(mockData).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40)}`,
          inputProof: mockData
        };
      }
      
      return await fheManager.encryptAmount(amount, address);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Encryption failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, [isReady, address]);

  const decryptAmount = useCallback(async (encryptedData: Uint8Array): Promise<number> => {
    if (!isReady || !address) {
      throw new Error('FHE not ready or user not connected');
    }

    try {
      console.log('🔓 Decrypting amount for user:', address);
      
      if (FHE_CONFIG.developmentMode) {
        // Simulate decryption in development mode with realistic demo balance
        console.log('🔧 Development mode: Simulating decryption');
        // Use a consistent demo balance that makes sense for demo
        const mockAmount = 2847.50; // Realistic balance for demo
        return mockAmount;
      }
      
      return await fheManager.decryptAmount(encryptedData, address);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Decryption failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, [isReady, address]);

  const createEncryptedInput = useCallback(async (amount: number): Promise<{ inputAmount: string; inputProof: Uint8Array }> => {
    if (!isReady || !address) {
      throw new Error('FHE not ready or user not connected');
    }

    try {
      console.log(`🔐 Creating encrypted input for: $${amount}`);
      return await fheManager.createEncryptedInput(amount, address);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Failed to create encrypted input';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, [isReady, address]);

  const generateProof = useCallback(async (
    encryptedAmount: Uint8Array, 
    publicAmount: number
  ): Promise<{ proof: Uint8Array; publicSignals: number[] }> => {
    if (!isReady) {
      throw new Error('FHE not ready');
    }

    try {
      console.log('🔏 Generating ZK proof for amount verification');
      return await fheManager.generateProof(encryptedAmount, publicAmount);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Proof generation failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, [isReady]);

  const simulateEncryptedBalance = useCallback(async (): Promise<{ 
    inputAmount: string; 
    inputProof: Uint8Array; 
    canDecrypt: boolean 
  }> => {
    if (!isReady || !address) {
      throw new Error('FHE not ready or user not connected');
    }

    try {
      console.log('📊 Simulating encrypted balance for demo');
      return await fheManager.simulateEncryptedBalance(address);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Balance simulation failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, [isReady, address]);

  return {
    encryptAmount,
    decryptAmount,
    createEncryptedInput,
    generateProof,
    simulateEncryptedBalance,
    isReady,
    isInitializing,
    error,
  };
};