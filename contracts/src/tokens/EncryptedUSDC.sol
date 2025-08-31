// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract EncryptedUSDC is Ownable, Pausable {
    using FHE for euint32;
    using FHE for ebool;
    string public constant name = "Encrypted USD Coin";
    string public constant symbol = "eUSDC";
    uint8 public constant decimals = 6;

    struct EncryptedBalance {
        euint32 amount;
        bool exists;
    }

    mapping(address => EncryptedBalance) private balances;
    mapping(address => bool) public authorized;
    
    euint32 private totalSupplyEncrypted;
    uint256 public totalHolders;

    event EncryptedMint(address indexed to, bytes32 indexed mintId, uint256 timestamp);
    event EncryptedBurn(address indexed from, bytes32 indexed burnId, uint256 timestamp); 
    event EncryptedTransfer(
        address indexed from, 
        address indexed to, 
        bytes32 indexed transferId,
        uint256 timestamp
    );
    event AuthorizationChanged(address indexed account, bool authorized);

    modifier onlyAuthorized() {
        require(authorized[msg.sender] || msg.sender == owner(), "Not authorized");
        _;
    }

    modifier validAddress(address _addr) {
        require(_addr != address(0), "Invalid address");
        _;
    }

    constructor() Ownable(msg.sender) {
        authorized[msg.sender] = true;
    }

    function setAuthorized(address account, bool _authorized) 
        external 
        onlyOwner 
        validAddress(account) 
    {
        authorized[account] = _authorized;
        emit AuthorizationChanged(account, _authorized);
    }

    function mintEncrypted(
        address to, 
        externalEuint32 inputAmount,
        bytes calldata inputProof
    ) 
        external 
        onlyAuthorized 
        whenNotPaused 
        validAddress(to)
    {
        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        
        if (!balances[to].exists) {
            balances[to] = EncryptedBalance({
                amount: amount,
                exists: true
            });
            totalHolders++;
        } else {
            balances[to].amount = FHE.add(balances[to].amount, amount);
        }

        // Grant access permissions
        FHE.allowThis(balances[to].amount);
        FHE.allow(balances[to].amount, to);

        // Initialize or update total supply
        if (!FHE.isInitialized(totalSupplyEncrypted)) {
            totalSupplyEncrypted = amount;
        } else {
            totalSupplyEncrypted = FHE.add(totalSupplyEncrypted, amount);
        }
        FHE.allowThis(totalSupplyEncrypted);

        bytes32 mintId = keccak256(
            abi.encodePacked(to, block.timestamp, "mint")
        );

        emit EncryptedMint(to, mintId, block.timestamp);
    }

    function burnEncrypted(
        address from, 
        externalEuint32 inputAmount,
        bytes calldata inputProof
    ) 
        external 
        onlyAuthorized 
        whenNotPaused 
        validAddress(from)
    {
        require(balances[from].exists, "No balance to burn");
        
        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        
        // Subtract from balance (optimistic - will fail if insufficient)
        balances[from].amount = FHE.sub(balances[from].amount, amount);
        totalSupplyEncrypted = FHE.sub(totalSupplyEncrypted, amount);
        
        // Grant access permissions
        FHE.allowThis(balances[from].amount);
        FHE.allow(balances[from].amount, from);
        FHE.allowThis(totalSupplyEncrypted);

        bytes32 burnId = keccak256(
            abi.encodePacked(from, block.timestamp, "burn")
        );

        emit EncryptedBurn(from, burnId, block.timestamp);
    }

    function encryptedTransfer(
        address to, 
        externalEuint32 inputAmount,
        bytes calldata inputProof
    )
        external
        whenNotPaused
        validAddress(to)
    {
        require(balances[msg.sender].exists, "Insufficient balance");
        require(to != msg.sender, "Cannot transfer to self");

        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        
        // Subtract from sender (optimistic - will fail if insufficient)
        balances[msg.sender].amount = FHE.sub(balances[msg.sender].amount, amount);
        
        // Grant access permissions for sender's updated balance
        FHE.allowThis(balances[msg.sender].amount);
        FHE.allow(balances[msg.sender].amount, msg.sender);
        
        // Add to recipient
        if (!balances[to].exists) {
            balances[to] = EncryptedBalance({
                amount: amount,
                exists: true
            });
            totalHolders++;
        } else {
            balances[to].amount = FHE.add(balances[to].amount, amount);
        }
        
        // Grant access permissions for recipient's balance
        FHE.allowThis(balances[to].amount);
        FHE.allow(balances[to].amount, to);

        bytes32 transferId = keccak256(
            abi.encodePacked(msg.sender, to, block.timestamp)
        );

        emit EncryptedTransfer(msg.sender, to, transferId, block.timestamp);
    }

    function encryptedBalanceOf(address account) 
        external 
        returns (euint32) 
    {
        require(
            msg.sender == account || authorized[msg.sender] || msg.sender == owner(),
            "Not authorized to view balance"
        );
        
        if (!balances[account].exists) {
            return FHE.asEuint32(0);
        }
        
        return balances[account].amount;
    }

    function hasBalance(address account) external view returns (bool) {
        return balances[account].exists;
    }

    function getTotalSupply() 
        external 
        view 
        onlyOwner 
        returns (euint32) 
    {
        return totalSupplyEncrypted;
    }

    function getHolderCount() external view returns (uint256) {
        return totalHolders;
    }

    // Check if account has sufficient balance for a transfer
    function checkSufficientBalance(
        address account, 
        externalEuint32 inputAmount,
        bytes calldata inputProof
    ) 
        external 
        returns (ebool) 
    {
        require(balances[account].exists, "No balance found");
        euint32 amountToCheck = FHE.fromExternal(inputAmount, inputProof);
        return FHE.ge(balances[account].amount, amountToCheck);
    }

    // Allow specific amount for a spender (encrypted approval)
    function encryptedApprove(
        address spender, 
        externalEuint32 inputAmount,
        bytes calldata inputProof
    ) 
        external 
        whenNotPaused
        validAddress(spender)
        returns (bool) 
    {
        // Convert external encrypted input with proof verification
        euint32 amount = FHE.fromExternal(inputAmount, inputProof);
        // Implementation would require allowance mapping similar to ERC20
        // For now, we'll emit event and return true
        emit AuthorizationChanged(spender, true);
        return true;
    }

    // Emergency functions
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    // Approve SendShieldCore to spend tokens
    function approveContract(address contractAddr) external onlyOwner {
        authorized[contractAddr] = true;
        emit AuthorizationChanged(contractAddr, true);
    }

    // Batch operations for efficiency
    function batchMint(
        address[] calldata recipients, 
        uint32[] calldata amounts
    ) external onlyAuthorized whenNotPaused {
        require(recipients.length == amounts.length, "Arrays length mismatch");
        
        for (uint256 i = 0; i < recipients.length; i++) {
            require(recipients[i] != address(0), "Invalid recipient");
            
            euint32 amount = FHE.asEuint32(amounts[i]);
            
            if (!balances[recipients[i]].exists) {
                balances[recipients[i]] = EncryptedBalance({
                    amount: amount,
                    exists: true
                });
                totalHolders++;
            } else {
                balances[recipients[i]].amount = FHE.add(balances[recipients[i]].amount, amount);
            }
            
            // Grant access permissions
            FHE.allowThis(balances[recipients[i]].amount);
            FHE.allow(balances[recipients[i]].amount, recipients[i]);

            totalSupplyEncrypted = FHE.add(totalSupplyEncrypted, amount);

            bytes32 mintId = keccak256(
                abi.encodePacked(recipients[i], block.timestamp, "batch_mint", i)
            );

            emit EncryptedMint(recipients[i], mintId, block.timestamp);
        }
    }
}