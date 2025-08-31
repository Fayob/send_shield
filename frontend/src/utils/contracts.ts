export const SENDSHIELD_CORE_ABI = [
  "function depositEncrypted(uint256 inputAmount, bytes calldata inputProof) external payable",
  "function encryptedTransfer(address recipient, uint256 inputAmount, bytes calldata inputProof, string memory complianceRule) external",
  "function getEncryptedBalance() external view returns (uint256)",
  "function getEncryptedBalanceForUser(address user) external view returns (uint256)", 
  "function hasBalance(address user) external view returns (bool)",
  "function getUserTransfers(address user) external view returns (bytes32[] memory)",
  "function getTransferDetails(bytes32 transferId) external view returns (address from, address to, uint256 timestamp)",
  "function getTransferAmount(bytes32 transferId) external view returns (uint256)",
  "function withdrawEncrypted(uint256 inputAmount, bytes calldata inputProof) external",
  "function checkSufficientBalance(address user, uint256 inputAmount, bytes calldata inputProof) external returns (uint256)",
  "function getContractStats() external view returns (uint256 users, uint256 transfers)",
  "function setComplianceEngine(address _complianceEngine) external",
  "function toggleCompliance(bool _enabled) external",
  "function pause() external",
  "function unpause() external",
  "event EncryptedDeposit(address indexed user, bytes32 indexed depositId, uint256 timestamp)",
  "event EncryptedTransferInitiated(address indexed from, address indexed to, bytes32 indexed transferId, uint256 timestamp)",
  "event EncryptedWithdrawal(address indexed user, bytes32 indexed withdrawalId, uint256 timestamp)"
] as const;

export const ENCRYPTED_USDC_ABI = [
  "function name() external view returns (string memory)",
  "function symbol() external view returns (string memory)",
  "function decimals() external view returns (uint8)",
  "function mintEncrypted(address to, uint256 inputAmount, bytes calldata inputProof) external",
  "function burnEncrypted(address from, uint256 inputAmount, bytes calldata inputProof) external",
  "function encryptedTransfer(address to, uint256 inputAmount, bytes calldata inputProof) external",
  "function encryptedBalanceOf(address account) external returns (uint256)",
  "function hasBalance(address account) external view returns (bool)",
  "function getTotalSupply() external view returns (uint256)",
  "function getHolderCount() external view returns (uint256)",
  "function authorized(address account) external view returns (bool)",
  "function setAuthorized(address account, bool _authorized) external",
  "function approveContract(address contractAddr) external",
  "function checkSufficientBalance(address account, uint256 inputAmount, bytes calldata inputProof) external returns (uint256)",
  "function encryptedApprove(address spender, uint256 inputAmount, bytes calldata inputProof) external returns (bool)",
  "function batchMint(address[] calldata recipients, uint32[] calldata amounts) external",
  "function pause() external",
  "function unpause() external",
  "event EncryptedMint(address indexed to, bytes32 indexed mintId, uint256 timestamp)",
  "event EncryptedBurn(address indexed from, bytes32 indexed burnId, uint256 timestamp)",
  "event EncryptedTransfer(address indexed from, address indexed to, bytes32 indexed transferId, uint256 timestamp)",
  "event AuthorizationChanged(address indexed account, bool authorized)"
] as const;

export const COMPLIANCE_ENGINE_ABI = [
  "function registerUser(bytes calldata encryptedRiskScore) external",
  "function verifyUser(address user) external",
  "function checkTransactionCompliance(address user, bytes calldata encryptedAmount, string memory ruleName) external returns (bool)",
  "function isUserVerified(address user) external view returns (bool)",
  "function isUserRegistered(address user) external view returns (bool)",
  "function getUserRiskScore(address user) external view returns (uint256)",
  "function getComplianceRule(string memory ruleName) external view returns (uint256 maxDaily, uint256 maxTransaction, bool requiresKYC, bool isActive)",
  "function getTotalVerifiedUsers() external view returns (uint256)",
  "function sendShieldCore() external view returns (address)",
  "function setSendShieldCore(address _sendShieldCore) external",
  "function addComplianceRule(string memory ruleName, uint256 maxDaily, uint256 maxTransaction, bool requiresKYC) external",
  "function updateComplianceRule(string memory ruleName, uint256 maxDaily, uint256 maxTransaction, bool requiresKYC, bool isActive) external",
  "function pause() external",
  "function unpause() external",
  "event UserRegistered(address indexed user, bytes32 indexed registrationId, uint256 timestamp)",
  "event KYCVerified(address indexed user, bytes32 indexed verificationId, uint256 timestamp)",
  "event ComplianceCheckPerformed(address indexed user, bytes32 indexed checkId, bool passed, uint256 timestamp)",
  "event RuleUpdated(string indexed ruleName, uint256 timestamp)"
] as const;

import { BASE_SEPOLIA_CONFIG } from './constants';

export const getContractAddresses = () => {
  // In production, these would come from environment variables or a deployment registry
  return {
    sendShieldCore: BASE_SEPOLIA_CONFIG.contracts.SendShieldCore,
    encryptedUSDC: BASE_SEPOLIA_CONFIG.contracts.EncryptedUSDC,
    complianceEngine: BASE_SEPOLIA_CONFIG.contracts.ComplianceEngine,
  };
};

export const CONTRACT_ADDRESSES = getContractAddresses();

// Helper functions for contract interactions
export const formatContractError = (error: any): string => {
  try {
    console.log('formatContractError called with:', error);
    console.log('Error type:', typeof error);
    
    // Handle null or undefined
    if (error == null) {
      return 'Transaction failed';
    }
    
    // Handle string errors directly
    if (typeof error === 'string') {
      return error;
    }
    
    // Handle non-objects
    if (typeof error !== 'object') {
      return 'Transaction failed';
    }
    
    // Safely check for reason property
    if (Object.prototype.hasOwnProperty.call(error, 'reason') && typeof error.reason === 'string') {
      return error.reason;
    }
    
    // Safely check for message property
    if (Object.prototype.hasOwnProperty.call(error, 'message') && typeof error.message === 'string') {
      const msg = error.message;
      if (msg.includes('insufficient balance')) {
        return 'Insufficient balance for this transaction';
      }
      if (msg.includes('Not authorized')) {
        return 'Not authorized to perform this action';
      }
      if (msg.includes('User not registered')) {
        return 'User must register for KYC first';
      }
      if (msg.includes('User not verified')) {
        return 'User must complete KYC verification';
      }
      if (msg.includes('user rejected transaction')) {
        return 'Transaction rejected by user';
      }
      return msg;
    }
    
    // Handle wagmi/viem specific error structures
    if (Object.prototype.hasOwnProperty.call(error, 'cause') && error.cause) {
      return formatContractError(error.cause);
    }
    
    if (Object.prototype.hasOwnProperty.call(error, 'details') && typeof error.details === 'string') {
      return error.details;
    }
    
    // Try to stringify if it's an object
    try {
      const stringified = JSON.stringify(error);
      if (stringified !== '{}') {
        return `Transaction failed: ${stringified}`;
      }
    } catch {
      // JSON.stringify failed, ignore
    }
    
    return 'Transaction failed';
  } catch (formatError) {
    console.error('Error in formatContractError:', formatError);
    return 'Transaction failed';
  }
};

export const parseContractLogs = (receipt: any, eventName: string) => {
  try {
    const logs = receipt.logs || [];
    return logs.filter((log: any) => 
      log.topics && log.topics[0] && log.fragment?.name === eventName
    );
  } catch (error) {
    console.error('Error parsing contract logs:', error);
    return [];
  }
};

// Gas estimation helpers
export const estimateGasMultiplier = 1.2; // 20% buffer

export const getGasSettings = () => ({
  gasLimit: 500000, // Conservative gas limit for FHE operations
  gasPrice: undefined, // Let the network determine
});

// Transaction retry logic
export const retryTransaction = async (
  txFunction: () => Promise<any>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<any> => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await txFunction();
    } catch (error) {
      console.warn(`Transaction attempt ${i + 1} failed:`, error);
      
      if (i === maxRetries - 1) {
        throw error;
      }
      
      // Wait before retrying
      await new Promise(resolve => setTimeout(resolve, delay * (i + 1)));
    }
  }
};