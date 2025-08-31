// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";
import "../compliance/ComplianceEngine.sol";

contract SendShieldCore is Ownable, ReentrancyGuard, Pausable {
    struct EncryptedBalance {
        euint32 amount;
        bool exists;
    }

    struct EncryptedTransfer {
        address from;
        address to; 
        euint32 amount;
        uint256 timestamp;
        bytes32 transferId;
    }

    mapping(address => EncryptedBalance) private encryptedBalances;
    mapping(bytes32 => EncryptedTransfer) public encryptedTransfers;
    mapping(address => bytes32[]) public userTransfers;
    
    uint256 public totalUsers;
    uint256 public totalTransfers;
    
    ComplianceEngine public complianceEngine;
    bool public complianceEnabled;
    
    event EncryptedDeposit(address indexed user, bytes32 indexed depositId, uint256 timestamp);
    event EncryptedTransferInitiated(
        address indexed from,
        address indexed to,
        bytes32 indexed transferId,
        uint256 timestamp
    );
    event EncryptedWithdrawal(address indexed user, bytes32 indexed withdrawalId, uint256 timestamp);

    modifier validAddress(address _addr) {
        require(_addr != address(0), "Invalid address");
        _;
    }

    constructor() Ownable(msg.sender) {
        complianceEnabled = false; // Can be enabled after setting compliance engine
    }

    function setComplianceEngine(address _complianceEngine) 
        external 
        onlyOwner 
        validAddress(_complianceEngine) 
    {
        complianceEngine = ComplianceEngine(_complianceEngine);
        complianceEnabled = true;
    }

    function toggleCompliance(bool _enabled) external onlyOwner {
        require(address(complianceEngine) != address(0), "Compliance engine not set");
        complianceEnabled = _enabled;
    }

    function depositEncrypted(
        externalEuint32 inputAmount, 
        bytes calldata inputProof
    ) 
        external 
        payable 
        nonReentrant 
        whenNotPaused 
    {
        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        
        if (!encryptedBalances[msg.sender].exists) {
            encryptedBalances[msg.sender] = EncryptedBalance({
                amount: amount,
                exists: true
            });
            totalUsers++;
        } else {
            encryptedBalances[msg.sender].amount = FHE.add(
                encryptedBalances[msg.sender].amount, 
                amount
            );
        }
        
        // Grant access permissions
        FHE.allowThis(encryptedBalances[msg.sender].amount);
        FHE.allow(encryptedBalances[msg.sender].amount, msg.sender);

        bytes32 depositId = keccak256(
            abi.encodePacked(msg.sender, block.timestamp, totalTransfers)
        );

        emit EncryptedDeposit(msg.sender, depositId, block.timestamp);
    }

    function encryptedTransfer(
        address recipient,
        externalEuint32 inputAmount,
        bytes calldata inputProof,
        string memory complianceRule
    ) 
        external 
        nonReentrant 
        whenNotPaused 
        validAddress(recipient)
    {
        require(encryptedBalances[msg.sender].exists, "No balance found");
        require(recipient != msg.sender, "Cannot transfer to self");

        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        
        // Compliance check if enabled
        if (complianceEnabled) {
            require(
                complianceEngine.checkTransactionCompliance(
                    msg.sender, 
                    abi.encodePacked(inputAmount, inputProof), 
                    complianceRule
                ), 
                "Compliance check failed"
            );
        }
        
        // Subtract from sender balance
        encryptedBalances[msg.sender].amount = FHE.sub(
            encryptedBalances[msg.sender].amount, 
            amount
        );

        // Grant access permissions for sender's updated balance
        FHE.allowThis(encryptedBalances[msg.sender].amount);
        FHE.allow(encryptedBalances[msg.sender].amount, msg.sender);
        
        // Add to recipient balance
        if (!encryptedBalances[recipient].exists) {
            encryptedBalances[recipient] = EncryptedBalance({
                amount: amount,
                exists: true
            });
            totalUsers++;
        } else {
            encryptedBalances[recipient].amount = FHE.add(
                encryptedBalances[recipient].amount, 
                amount
            );
        }
        
        // Grant access permissions for recipient's balance
        FHE.allowThis(encryptedBalances[recipient].amount);
        FHE.allow(encryptedBalances[recipient].amount, recipient);

        // Record transfer
        bytes32 transferId = keccak256(
            abi.encodePacked(msg.sender, recipient, block.timestamp, totalTransfers)
        );

        encryptedTransfers[transferId] = EncryptedTransfer({
            from: msg.sender,
            to: recipient,
            amount: amount,
            timestamp: block.timestamp,
            transferId: transferId
        });

        userTransfers[msg.sender].push(transferId);
        userTransfers[recipient].push(transferId);
        totalTransfers++;

        emit EncryptedTransferInitiated(msg.sender, recipient, transferId, block.timestamp);
    }

    function getEncryptedBalance() 
        external 
        view 
        returns (euint32) 
    {
        require(encryptedBalances[msg.sender].exists, "No balance found");
        return encryptedBalances[msg.sender].amount;
    }

    function getEncryptedBalanceForUser(address user)
        external
        view
        returns (euint32)
    {
        require(msg.sender == user || msg.sender == owner(), "Unauthorized");
        require(encryptedBalances[user].exists, "No balance found");
        return encryptedBalances[user].amount;
    }

    // Note: Synchronous decryption not available in this FHE version
    // Use asynchronous decryption oracle for balance reveals when needed

    function hasBalance(address user) external view returns (bool) {
        return encryptedBalances[user].exists;
    }

    function getUserTransfers(address user) external view returns (bytes32[] memory) {
        return userTransfers[user];
    }

    function getTransferDetails(bytes32 transferId) 
        external 
        view 
        returns (
            address from,
            address to,
            uint256 timestamp
        ) 
    {
        EncryptedTransfer memory transfer = encryptedTransfers[transferId];
        require(transfer.from != address(0), "Transfer not found");
        
        return (
            transfer.from,
            transfer.to, 
            transfer.timestamp
        );
    }

    function getTransferAmount(bytes32 transferId)
        external
        view
        returns (euint32)
    {
        EncryptedTransfer memory transfer = encryptedTransfers[transferId];
        require(transfer.from != address(0), "Transfer not found");
        require(
            msg.sender == transfer.from || msg.sender == transfer.to || msg.sender == owner(),
            "Unauthorized to view transfer amount"
        );
        
        return transfer.amount;
    }

    function withdrawEncrypted(
        externalEuint32 inputAmount,
        bytes calldata inputProof
    )
        external
        nonReentrant
        whenNotPaused
    {
        require(encryptedBalances[msg.sender].exists, "No balance found");
        
        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        
        
        // Subtract from balance
        encryptedBalances[msg.sender].amount = FHE.sub(
            encryptedBalances[msg.sender].amount, 
            amount
        );
        
        // Grant access permissions for updated balance
        FHE.allowThis(encryptedBalances[msg.sender].amount);
        FHE.allow(encryptedBalances[msg.sender].amount, msg.sender);

        bytes32 withdrawalId = keccak256(
            abi.encodePacked(msg.sender, block.timestamp, "withdrawal")
        );

        emit EncryptedWithdrawal(msg.sender, withdrawalId, block.timestamp);
    }

    // Check if user has sufficient balance for a transfer (without revealing amounts)
    function checkSufficientBalance(
        address user, 
        externalEuint32 inputAmount,
        bytes calldata inputProof
    ) 
        external 
        returns (ebool) 
    {
        require(encryptedBalances[user].exists, "No balance found");
        euint32 amountToCheck = FHE.fromExternal(inputAmount, inputProof);
        return FHE.ge(encryptedBalances[user].amount, amountToCheck);
    }

    // Admin functions
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function getContractStats() 
        external 
        view 
        returns (uint256 userCount, uint256 transferCount) 
    {
        return (totalUsers, totalTransfers);
    }
}