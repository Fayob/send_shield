import { useState, useEffect } from 'react';
import { useAccount, useBalance, useChainId, useSwitchChain } from 'wagmi';
import { isCorrectNetwork, defaultChain, getNetworkName, getTransactionUrl } from '@/lib/wagmi';
import { User } from '@/types';

export interface WalletState {
  user: User | null;
  isConnected: boolean;
  isConnecting: boolean;
  balance: {
    value: bigint;
    formatted: string;
    symbol: string;
  } | null;
  chainId: number | undefined;
  isCorrectChain: boolean;
  networkName: string;
  switchToCorrectChain: () => Promise<void>;
  getTransactionUrl: (txHash: string) => string;
  error: string | null;
}

export const useWallet = (): WalletState => {
  const { address, isConnecting, isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain } = useSwitchChain();
  const [error, setError] = useState<string | null>(null);
  
  const { data: balance } = useBalance({
    address,
    chainId: defaultChain.id,
  });

  const [user, setUser] = useState<User | null>(null);

  // Update user when account changes
  useEffect(() => {
    if (isConnected && address) {
      // In a real app, you'd fetch user data from your backend or IPFS
      // For demo, we'll create a basic user object
      setUser({
        address,
        name: undefined, // Would be fetched from profile service
        country: undefined, // Would be determined by KYC process
        currency: 'USD', // Default currency
        isVerified: false, // Would be checked against compliance contract
      });
      setError(null);
    } else {
      setUser(null);
    }
  }, [isConnected, address]);

  const isCorrectChain = isCorrectNetwork(chainId);
  const networkName = getNetworkName(chainId);

  const switchToCorrectChain = async (): Promise<void> => {
    if (!switchChain) {
      setError('Chain switching not supported');
      return;
    }

    try {
      setError(null);
      await switchChain({ chainId: defaultChain.id });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to switch network';
      setError(errorMessage);
      console.error('Network switch failed:', err);
    }
  };

  const getTransactionUrlForChain = (txHash: string): string => {
    return getTransactionUrl(chainId, txHash);
  };

  return {
    user,
    isConnected,
    isConnecting,
    balance: balance ? {
      value: balance.value,
      formatted: balance.formatted,
      symbol: balance.symbol,
    } : null,
    chainId,
    isCorrectChain,
    networkName,
    switchToCorrectChain,
    getTransactionUrl: getTransactionUrlForChain,
    error,
  };
};