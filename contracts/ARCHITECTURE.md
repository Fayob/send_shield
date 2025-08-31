# SendShield Smart Contract Architecture

## Overview

SendShield is a privacy-first cross-border remittance platform built on Base L2 network, leveraging Zama's Fully Homomorphic Encryption (FHE) technology. The smart contract architecture consists of three core modules that work together to enable confidential financial transactions while maintaining regulatory compliance.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    SendShield Platform                      │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────┐    ┌─────────────────┐    ┌─────────────┐  │
│  │SendShieldCore│◄──►│ ComplianceEngine│◄──►│EncryptedUSDC│  │
│  │             │    │                 │    │             │  │
│  │ • Transfers │    │ • KYC/AML       │    │ • Token Ops │  │
│  │ • Balances  │    │ • Risk Scoring  │    │ • Mint/Burn │  │
│  │ • FHE Ops   │    │ • Rule Engine   │    │ • FHE Token │  │
│  └─────────────┘    └─────────────────┘    └─────────────┘  │
│          │                    │                    │        │
│          └────────────────────┼────────────────────┘        │
│                               │                             │
│  ┌─────────────────────────────▼─────────────────────────────┐  │
│  │                 Zama FHE Library                        │  │
│  │              (@fhevm/solidity)                          │  │
│  └─────────────────────────────────────────────────────────┘  │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                     Base L2 Network                        │
└─────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. SendShieldCore Contract

**Purpose**: Central hub for encrypted remittance operations

**Key Features**:
- Encrypted balance management using `euint32` type
- Cross-border transfer execution with FHE
- Access control and permission management
- Integration with compliance engine
- Reentrancy protection and pause functionality

**Critical Functions**:
```solidity
function depositEncrypted(externalEuint32 inputAmount, bytes calldata inputProof)
function encryptedTransfer(address recipient, externalEuint32 inputAmount, bytes calldata inputProof, string memory complianceRule)
function getEncryptedBalance() returns (euint32)
function withdrawEncrypted(externalEuint32 inputAmount, bytes calldata inputProof)
```

### 2. ComplianceEngine Contract

**Purpose**: Privacy-preserving KYC/AML compliance verification

**Key Features**:
- Encrypted risk score storage (`euint8`)
- Rule-based compliance checking
- Daily transaction limit tracking
- Multi-tier compliance levels (LATAM_BASIC, LATAM_PREMIUM)
- Emergency user revocation

**Critical Functions**:
```solidity
function registerUser(bytes calldata encryptedRiskScore)
function verifyUser(address user)
function checkTransactionCompliance(address user, bytes calldata encryptedAmount, string memory ruleName)
function canMakeTransaction(address user, bytes calldata amount, string memory ruleName)
```

### 3. EncryptedUSDC Contract

**Purpose**: FHE-enabled stablecoin for confidential transactions

**Key Features**:
- ERC20-like interface with FHE encryption
- Encrypted total supply management
- Authorization-based minting/burning
- Batch operations for efficiency
- Encrypted balance queries with access control

**Critical Functions**:
```solidity
function mintEncrypted(address to, externalEuint32 inputAmount, bytes calldata inputProof)
function encryptedTransfer(address to, externalEuint32 inputAmount, bytes calldata inputProof)
function encryptedBalanceOf(address account) returns (euint32)
function batchMint(address[] calldata recipients, uint32[] calldata amounts)
```

## Security Model

### Access Control Matrix

| Function Category | Owner | Authorized Users | Regular Users | Contracts |
|------------------|-------|------------------|---------------|-----------|
| Pause/Unpause | ✓ | ✗ | ✗ | ✗ |
| Mint/Burn eUSDC | ✓ | ✓ | ✗ | ✗ |
| KYC Verification | ✓ | ✗ | ✗ | ✗ |
| User Registration | ✗ | ✗ | ✓ | ✗ |
| Encrypted Transfers | ✗ | ✗ | ✓ | ✗ |
| Compliance Checks | ✓ | ✗ | ✗ | ✓ |

### Security Features

1. **Reentrancy Protection**: All critical functions use `nonReentrant` modifier
2. **Pause Functionality**: Emergency circuit breaker for all contracts
3. **Input Validation**: Comprehensive address and parameter validation
4. **Permission System**: Role-based access control with multiple tiers
5. **FHE Privacy**: All sensitive data encrypted using Zama FHE

## Data Flow Architecture

### 1. User Onboarding Flow
```
User Registration → KYC Verification → Balance Deposit → Transfer Ready
     ↓                    ↓                 ↓              ↓
ComplianceEngine → ComplianceEngine → SendShieldCore → SendShieldCore
```

### 2. Transfer Execution Flow
```
Transfer Request → Compliance Check → Balance Verification → Execute Transfer
       ↓                ↓                    ↓                  ↓
SendShieldCore → ComplianceEngine → SendShieldCore → SendShieldCore
```

### 3. Token Operations Flow
```
Mint Request → Authorization Check → Balance Update → Supply Update
     ↓               ↓                   ↓             ↓
EncryptedUSDC → EncryptedUSDC → EncryptedUSDC → EncryptedUSDC
```

## Encryption Strategy

### FHE Implementation Details

1. **Data Types Used**:
   - `euint32`: Account balances, transaction amounts (up to 4.2B units)
   - `euint8`: Risk scores (0-100 range)
   - `ebool`: Boolean comparisons for encrypted values

2. **Key Management**:
   - Client-side encryption with proof generation
   - Contract-side verification using `FHE.fromExternal()`
   - Permission system with `FHE.allow()` and `FHE.allowThis()`

3. **Operation Security**:
   - All arithmetic operations use FHE-safe functions
   - Balance checks use encrypted comparisons (`FHE.ge()`, `FHE.le()`)
   - No plaintext amount exposure in events or logs

## Gas Optimization

### Efficiency Measures

1. **Batch Operations**: `batchMint()` for multiple token operations
2. **State Packing**: Minimal storage slots with struct optimization
3. **Conditional Updates**: Only update counters when necessary
4. **Event Optimization**: Indexed parameters for efficient filtering

### Gas Usage Benchmarks

| Operation | Estimated Gas | Optimization Level |
|-----------|---------------|-------------------|
| Encrypted Deposit | ~450k | High |
| Encrypted Transfer | ~550k | High |
| Compliance Check | ~200k | Medium |
| Token Mint | ~280k | High |
| User Registration | ~180k | High |

## Upgrade Strategy

### Contract Upgradeability

The current implementation uses a **non-upgradeable pattern** for security reasons:

**Advantages**:
- Immutable logic prevents governance attacks
- Users have certainty about contract behavior
- No proxy complexity or storage collisions

**Migration Strategy**:
- New contract deployment with migration functions
- Time-locked migration period for user funds
- Backward compatibility maintenance

## Deployment Architecture

### Network Configuration

**Target Network**: Base Sepolia (Testnet) / Base Mainnet
- Chain ID: 84532 (Sepolia) / 8453 (Mainnet)
- Block Time: ~2 seconds
- Gas Limit: 30M per block
- Native Token: ETH

### Contract Addresses Structure
```typescript
interface ContractAddresses {
  sendShieldCore: string;      // Main logic contract
  complianceEngine: string;    // KYC/AML compliance
  encryptedUSDC: string;       // FHE stablecoin
}
```

### Deployment Sequence
1. Deploy `ComplianceEngine` with default rules
2. Deploy `SendShieldCore` 
3. Deploy `EncryptedUSDC`
4. Configure cross-contract connections
5. Initialize compliance rules and authorize contracts
6. Verify contracts on block explorer

## Integration Points

### Frontend Integration

```typescript
// Contract interaction pattern
const sendShield = new ethers.Contract(address, abi, signer);
const encryptedAmount = await fhe.encrypt(amount, publicKey);
const tx = await sendShield.encryptedTransfer(
  recipient, 
  encryptedAmount.data, 
  encryptedAmount.proof,
  complianceRule
);
```

### External Service Integration

1. **KYC Provider**: Off-chain identity verification
2. **Compliance Oracle**: Real-time AML screening
3. **Exchange Rate Service**: LATAM currency conversion
4. **Notification Service**: Transaction status updates

## Monitoring and Analytics

### On-Chain Metrics

1. **Volume Metrics**: Total transfers, daily volume (encrypted)
2. **User Metrics**: Registration count, verification rate
3. **Compliance Metrics**: Check success rate, rule violations
4. **Performance Metrics**: Average gas usage, transaction throughput

### Event Monitoring

```solidity
// Key events for monitoring
event EncryptedTransferInitiated(address indexed from, address indexed to, bytes32 indexed transferId, uint256 timestamp);
event EncryptedDeposit(address indexed user, bytes32 indexed depositId, uint256 timestamp);
event ComplianceCheckPerformed(address indexed user, bytes32 indexed checkId, bool passed, uint256 timestamp);
```

## Risk Considerations

### Technical Risks

1. **FHE Limitations**: Limited arithmetic operations, no division
2. **Gas Costs**: Higher gas usage for FHE operations
3. **Key Management**: Client-side key security requirements
4. **Proof Generation**: Computational overhead on client side

### Business Risks

1. **Regulatory Changes**: Evolving compliance requirements
2. **Network Risks**: Base L2 dependency
3. **Liquidity Risks**: Stablecoin backing and redemption
4. **Adoption Risks**: User experience complexity

### Mitigation Strategies

1. **Regular Security Audits**: Third-party code reviews
2. **Circuit Breakers**: Pause functionality for emergencies
3. **Gradual Rollout**: Phased deployment with limits
4. **Insurance Coverage**: Smart contract insurance policies

## Future Enhancements

### Planned Features

1. **Cross-Chain Bridges**: Integration with other L2s
2. **Advanced Compliance**: AI-powered risk assessment
3. **DeFi Integration**: Yield farming with encrypted positions
4. **Mobile SDK**: Native mobile app support

### Scalability Roadmap

1. **Layer 2 Optimization**: Custom rollup for remittances
2. **State Channels**: Off-chain micro-transactions
3. **ZK Integration**: Hybrid FHE+ZK architecture
4. **Batch Processing**: Automated transaction bundling

This architecture provides a solid foundation for private, compliant, and scalable cross-border remittances while maintaining the flexibility for future enhancements.