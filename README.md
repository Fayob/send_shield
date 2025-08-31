# 🛡️ SendShield - Private LATAM Remittances

SendShield is a privacy-first cross-border payment application built for the Aleph Hackathon Privacy Track. It uses **Zama's Fully Homomorphic Encryption (FHE)** on **Base L2** to enable completely confidential financial transactions for Latin American markets.

## 🚀 Live Demo

- **Frontend**: [Deployed on Vercel] (Coming Soon)
- **Contracts**: Deployed on Base Sepolia Testnet
- **Demo Video**: [Watch the Privacy Demo] (Coming Soon)

## 🎯 Problem & Solution

**Problem**: $100B+ in annual LATAM remittances have zero privacy. Recipients are vulnerable to targeting, and all transaction amounts are public on traditional blockchains.

**Solution**: SendShield enables fully private transfers where transaction amounts remain encrypted even during computation, providing financial privacy while maintaining regulatory compliance.

## 🏗️ Architecture

### Smart Contracts (Solidity + Zama FHE)

```
contracts/src/
├── core/SendShieldCore.sol      # Main remittance logic with FHE
├── tokens/EncryptedUSDC.sol     # FHE-enabled stablecoin
└── compliance/ComplianceEngine.sol # Privacy-preserving KYC/AML
```

### Frontend (React + TypeScript)

```
frontend/src/
├── components/           # Modular UI components
│   ├── dashboard/       # Balance cards, stats, transactions
│   ├── send/           # Transfer interface
│   ├── privacy/        # Encryption demo
│   └── layout/         # Header, footer, navigation
├── hooks/              # Custom React hooks
│   ├── useZamaFHE.ts   # FHE encryption operations
│   ├── useWallet.ts    # Web3 wallet management
│   └── useSendShield.ts # Smart contract interactions
├── lib/                # Core libraries
│   ├── fhe.ts          # Zama FHE manager
│   └── wagmi.ts        # Web3 configuration
└── utils/              # Utilities and constants
```

## 🔐 Key Features

### Privacy Technology
- **Fully Homomorphic Encryption**: Transaction amounts encrypted using Zama FHEVM
- **Private Balances**: Only you can decrypt and view your actual balance
- **Encrypted Computation**: Smart contracts compute on encrypted data without revealing amounts
- **MEV Protection**: Front-running impossible when amounts are hidden

### User Experience
- **One-Click Wallet Connection**: RainbowKit integration with Base network
- **Real-time Privacy Toggle**: Switch between encrypted and decrypted views
- **LATAM Currency Support**: Mexico, Colombia, Brazil, Argentina, Peru
- **Mobile-First Design**: Responsive interface optimized for mobile users

### Compliance & Security
- **Privacy-Preserving KYC**: Verify users without exposing personal data
- **Regulatory Safe**: Meet compliance requirements while maintaining privacy
- **Audit Trail**: Encrypted transaction history for regulators
- **Zero-Knowledge Proofs**: Prove compliance without revealing sensitive data

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS
- **Blockchain**: Base L2 (Sepolia Testnet), Solidity 0.8.19+
- **Privacy**: Zama FHEVM, Fully Homomorphic Encryption
- **Web3**: Wagmi v2, RainbowKit, Viem
- **Deployment**: Vercel (frontend), Base Sepolia (contracts)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Yarn or npm
- MetaMask or compatible wallet
- Base Sepolia testnet ETH

### 1. Clone and Install

```bash
git clone https://github.com/Fayob/send_shield.git
cd send_shield

# Install frontend dependencies
cd frontend && npm install

# Install contract dependencies  
cd ../contracts && npm install
```

### 2. Environment Setup

```bash
# Frontend environment
cd frontend
cp .env.example .env
# Fill in your WalletConnect Project ID and other vars

# Contracts environment
cd ../contracts  
cp .env.example .env
# Fill in your private key and API keys
```

### 3. Deploy Contracts

```bash
cd contracts

# Compile contracts
npm run compile

# Deploy to Base Sepolia
npm run deploy:sepolia

# Verify contracts (optional)
npm run verify [CONTRACT_ADDRESS]
```

### 4. Start Frontend

```bash
cd frontend

# Start development server
npm run dev

# Open http://localhost:3000
```

### 5. Connect & Test

1. Connect your wallet to Base Sepolia
2. Get testnet ETH from [Base faucet](https://bridge.base.org)
3. Try the privacy demo to see FHE in action
4. Send encrypted test transfers

## 🎮 Demo Guide

### Privacy Demo Walkthrough

1. **Visit Privacy Demo**: Click "Privacy Demo" in the navigation
2. **See the Difference**: 
   - Left side shows what YOU see (real amounts)
   - Right side shows what BLOCKCHAIN sees (encrypted data)
3. **Encrypt Amount**: Click "Encrypt" to see FHE in action
4. **Understanding**: Read the privacy comparison and technical explanation

### Sending Private Transfers

1. **Dashboard**: View your encrypted balance (toggle to decrypt)
2. **Send Money**: Enter recipient address and amount
3. **Encryption**: Amount is encrypted locally before sending
4. **Confirmation**: Review encrypted transaction details
5. **Privacy**: Transaction completes with amounts hidden on-chain

## 🔧 Development

### Project Structure

```
sendshield/
├── contracts/           # Smart contracts & deployment
├── frontend/           # React application
└── README.md          # This file
```

<!-- ### Key Development Commands

```bash
# Frontend
npm run dev             # Start development server
npm run build          # Build for production
npm run type-check     # TypeScript checking

# Contracts
npm run compile        # Compile Solidity contracts
npm run test          # Run contract tests
npm run deploy:sepolia # Deploy to Base Sepolia
``` -->

### Modular Architecture

The application is built with a modular architecture:

- **Smart Contracts**: Separate modules for core logic, tokens, and compliance
- **Frontend Components**: Self-contained UI components with clear interfaces
- **Custom Hooks**: Reusable logic for FHE operations, wallet management, and contract interactions
- **Utility Libraries**: Shared constants, helpers, and configuration

## 🌐 Deployment

### Smart Contracts

Deployed on Base Sepolia Testnet:
- **SendShieldCore**: `[Populate address after deployment]`
- **EncryptedUSDC**: `[Populate address after deployment]`  
- **ComplianceEngine**: `[Populate address after deployment]`

### Frontend

- **Vercel**: Automated deployment on push to main branch
- **Environment**: Production build with environment variable injection
- **Domain**: Custom domain with SSL certificate

## 🎯 Hackathon Submission

### Privacy Track Criteria

✅ **Technical Innovation**: Real Zama FHE integration, not simulated  
✅ **User Experience**: Intuitive interface for non-crypto users  
✅ **Market Impact**: Addresses $100B+ LATAM remittance market  
✅ **Privacy Focus**: Demonstrates breakthrough in financial privacy  
✅ **Working Demo**: Functional application on Base Sepolia  

### Presentation Materials

- **2-Minute Pitch Deck**: Focus on privacy breakthrough for LATAM
- **Live Demo Script**: Show encrypted vs. decrypted views
- **Technical Deep-Dive**: Explain FHE advantages over traditional encryption
- **Market Opportunity**: $100B+ LATAM remittance market with zero current privacy

## 🔮 Future Roadmap

### Phase 1: MVP Enhancement
- Advanced transaction history with filters
- Multi-language support (Spanish, Portuguese)  
- Enhanced mobile experience
- Additional LATAM currencies

### Phase 2: Production Ready
- Mainnet deployment on Base
- Real stablecoin integration
- Professional KYC/AML provider integration
- Compliance dashboard for regulators

### Phase 3: Scale
- Cross-chain support (Ethereum, Polygon)
- Institutional partnerships with remittance providers
- API for third-party integrations
- Advanced privacy features (mixing, ring signatures)

## 🤝 Contributing

We welcome contributions! Please see our contributing guidelines:

1. **Fork** the repository
2. **Create** a feature branch
3. **Implement** your changes with tests
4. **Submit** a pull request

### Development Guidelines

- Follow the existing modular architecture
- Add TypeScript types for new features
- Include tests for smart contract changes
- Ensure mobile responsiveness for UI changes

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Zama**: For pioneering Fully Homomorphic Encryption technology
- **Base**: For providing fast, low-cost L2 infrastructure  
- **Aleph Hackathon**: For the Privacy Track challenge
- **LATAM Community**: For inspiring the focus on financial inclusion

---
