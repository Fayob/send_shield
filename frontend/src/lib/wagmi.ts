import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base, baseSepolia } from 'wagmi/chains';

const projectId = import.meta.env.VITE_WALLET_CONNECT_PROJECT_ID || 'sendshield-demo-project-id';

export const config = getDefaultConfig({
  appName: 'SendShield - Private LATAM Remittances',
  projectId,
  chains: [baseSepolia, base],
  ssr: false,
});

// Chain configurations
export const supportedChains = [baseSepolia] as const;

export const defaultChain = baseSepolia;

// Network switching helpers
export const isCorrectNetwork = (chainId: number | undefined): boolean => {
  return chainId === baseSepolia.id;
};

export const getNetworkName = (chainId: number | undefined): string => {
  switch (chainId) {
    case baseSepolia.id:
      return 'Base Sepolia';
    case base.id:
      return 'Base Mainnet';
    default:
      return 'Unknown Network';
  }
};

export const getExplorerUrl = (chainId: number | undefined): string => {
  switch (chainId) {
    case baseSepolia.id:
      return 'https://sepolia.basescan.org';
    case base.id:
      return 'https://basescan.org';
    default:
      return '';
  }
};

export const getTransactionUrl = (chainId: number | undefined, txHash: string): string => {
  const explorerUrl = getExplorerUrl(chainId);
  return explorerUrl ? `${explorerUrl}/tx/${txHash}` : '';
};