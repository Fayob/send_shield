export interface User {
  address: string;
  name?: string;
  country?: string;
  currency?: string;
  isVerified: boolean;
}

export interface EncryptedBalance {
  encrypted: Uint8Array;
  decrypted?: number;
  isVisible: boolean;
}

export interface Transaction {
  id: string;
  from: string;
  to: string;
  amount: number;
  amountLocal?: number;
  currency: string;
  status: 'pending' | 'confirmed' | 'failed';
  timestamp: number;
  encryptedData: string;
  gasUsed?: string;
  txHash?: string;
}

export interface Country {
  code: string;
  name: string;
  currency: string;
  flag: string;
  exchangeRate: number;
}

export interface FHEKeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

export interface EncryptedInput {
  inputAmount: string;
  inputProof: Uint8Array;
}

export type ViewState = 'home' | 'dashboard' | 'send' | 'privacy' | 'history' | 'compliance';

export interface AppState {
  currentView: ViewState;
  user: User | null;
  isConnected: boolean;
  balance: EncryptedBalance;
  transactions: Transaction[];
  privacyMode: boolean;
}

export interface ContractAddresses {
  SendShieldCore: string;
  EncryptedUSDC: string;
  ComplianceEngine: string;
}

export interface NetworkConfig {
  chainId: number;
  name: string;
  rpcUrl: string;
  blockExplorer: string;
  contracts: ContractAddresses;
}