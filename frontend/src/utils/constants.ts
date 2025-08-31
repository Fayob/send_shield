import { Country, NetworkConfig } from '@/types';

export const SUPPORTED_COUNTRIES: Country[] = [
  {
    code: 'MX',
    name: 'Mexico',
    currency: 'MXN',
    flag: '🇲🇽',
    exchangeRate: 17.5, // USD to MXN
  },
  {
    code: 'CO',
    name: 'Colombia', 
    currency: 'COP',
    flag: '🇨🇴',
    exchangeRate: 4000, // USD to COP
  },
  {
    code: 'BR',
    name: 'Brazil',
    currency: 'BRL', 
    flag: '🇧🇷',
    exchangeRate: 5.2, // USD to BRL
  },
  {
    code: 'AR',
    name: 'Argentina',
    currency: 'ARS',
    flag: '🇦🇷', 
    exchangeRate: 350, // USD to ARS
  },
  {
    code: 'PE',
    name: 'Peru',
    currency: 'PEN',
    flag: '🇵🇪',
    exchangeRate: 3.7, // USD to PEN
  },
];

export const BASE_SEPOLIA_CONFIG: NetworkConfig = {
  chainId: 84532,
  name: 'Base Sepolia',
  rpcUrl: 'https://sepolia.base.org',
  blockExplorer: 'https://sepolia.basescan.org',
  contracts: {
    SendShieldCore: import.meta.env.VITE_SENDSHIELD_CORE_ADDRESS || '0x40932C66Fe6ebF9b2858c8Be0E14994985bc2768',
    EncryptedUSDC: import.meta.env.VITE_ENCRYPTED_USDC_ADDRESS || '0x1d465Ca159D16713eD4727ea77B3146985c5D89D',
    ComplianceEngine: import.meta.env.VITE_COMPLIANCE_ENGINE_ADDRESS || '0x61892Ff23E182E3e67113464FBA347527b0fb064',
  },
};

export const FHE_CONFIG = {
  gatewayUrl: 'https://gateway.zama.ai/fhevm-keys/network-fhe-keys',
  chainId: BASE_SEPOLIA_CONFIG.chainId,
  developmentMode: import.meta.env.DEV, // Enable development mode in dev environment
};

export const DEMO_USERS = [
  {
    address: '0x1234567890123456789012345678901234567890',
    name: 'Maria Rodriguez',
    country: 'Mexico',
    currency: 'MXN',
    isVerified: true,
  },
  {
    address: '0x0987654321098765432109876543210987654321', 
    name: 'Carlos Mendoza',
    country: 'Colombia',
    currency: 'COP',
    isVerified: true,
  },
];

export const DEMO_TRANSACTIONS = [
  {
    id: '1',
    from: '0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4',
    to: '0x1234567890123456789012345678901234567890',
    amount: 250,
    amountLocal: 4375,
    currency: 'USD',
    status: 'confirmed' as const,
    timestamp: Date.now() - 600000, // 10 minutes ago
    encryptedData: '0x9a4f2e8b7c1d5f8e3a9b2c4d6f9e1a5c7b8e4f2a...',
    txHash: '0x8f7e6d5c4b3a2918f7e6d5c4b3a2918f7e6d5c4b3a29',
  },
  {
    id: '2',
    from: '0x1234567890123456789012345678901234567890',
    to: '0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4', 
    amount: 125,
    amountLocal: 2187.50,
    currency: 'USD',
    status: 'confirmed' as const,
    timestamp: Date.now() - 1800000, // 30 minutes ago
    encryptedData: '0x3c8e9f2a5d7b1e4c6a9f8e2b5d7c1a4e9f2b6c8a...',
    txHash: '0x4a8b9c2d1e5f6a7b8c9d2e1f5a6b7c8d9e2f1a5b',
  },
  {
    id: '3',
    from: '0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4',
    to: '0x5678901234567890123456789012345678901234', 
    amount: 75,
    amountLocal: 1312.50,
    currency: 'USD',
    status: 'pending' as const,
    timestamp: Date.now() - 300000, // 5 minutes ago
    encryptedData: '0x7e2f9a4c8b1d6e5f3a9c7b2e5d8f1a4c9b6e2f7a...',
    txHash: '0x2d6e8f1a4c7b9e2f5d8a1c4e7b9f2a5c8d1e6f9a',
  },
  {
    id: '4',
    from: '0x9876543210987654321098765432109876543210',
    to: '0x742d35Cc6634C0532925a3b8D73F6b3bD5d3C2D4',
    amount: 500,
    amountLocal: 8750,
    currency: 'USD',
    status: 'confirmed' as const,
    timestamp: Date.now() - 7200000, // 2 hours ago
    encryptedData: '0x1b5e8a3f7c2d9e6a4f8b1c5e9a2f6d8b3e7a4c9f...',
    txHash: '0x6c9f2a5e8b1d4f7a3c6e9b2f5d8a1c4f7b9e2a5c',
  }
];