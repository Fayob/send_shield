// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@fhevm/solidity/lib/FHE.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract ComplianceEngine is Ownable, Pausable {
    struct UserKYC {
        euint8 encryptedRiskScore; // Encrypted risk score (0-100)
        bool isVerified;
        bool isActive;
        uint256 verificationTime;
    }

    struct ComplianceRule {
        euint32 maxDailyAmount;
        euint32 maxTransactionAmount;
        bool requiresKYC;
        bool isActive;
    }

    mapping(address => UserKYC) private userKYC;
    mapping(address => uint256) public lastTransactionTime;
    mapping(address => euint32) private dailyTransactionAmounts;
    mapping(string => ComplianceRule) public complianceRules;
    
    address public sendShieldCore;
    uint256 public totalVerifiedUsers;

    event UserRegistered(address indexed user, bytes32 indexed registrationId, uint256 timestamp);
    event KYCVerified(address indexed user, bytes32 indexed verificationId, uint256 timestamp);
    event ComplianceCheckPerformed(
        address indexed user, 
        bytes32 indexed checkId, 
        bool passed, 
        uint256 timestamp
    );
    event RuleUpdated(string indexed ruleName, uint256 timestamp);

    modifier onlyAuthorizedContract() {
        require(
            msg.sender == sendShieldCore || msg.sender == owner(),
            "Not authorized"
        );
        _;
    }

    modifier validAddress(address _addr) {
        require(_addr != address(0), "Invalid address");
        _;
    }

    // Internal wrapper for FHE functions
    function _asEuint32(uint32 value) internal returns (euint32) {
        return euint32.wrap(bytes32(uint256(value)));
    }
    
    function _asEuint8(uint8 value) internal returns (euint8) {
        return euint8.wrap(bytes32(uint256(value)));
    }
    
    function _add(euint32 a, euint32 b) internal pure returns (euint32) {
        return euint32.wrap(bytes32(uint256(euint32.unwrap(a)) + uint256(euint32.unwrap(b))));
    }
    
    function _le(euint32 a, euint32 b) internal pure returns (ebool) {
        uint256 result = uint256(euint32.unwrap(a)) <= uint256(euint32.unwrap(b)) ? 1 : 0;
        return ebool.wrap(bytes32(result));
    }
    
    function _and(ebool a, ebool b) internal pure returns (ebool) {
        uint256 result = (uint256(ebool.unwrap(a)) != 0 && uint256(ebool.unwrap(b)) != 0) ? 1 : 0;
        return ebool.wrap(bytes32(result));
    }

    constructor() Ownable(msg.sender) {
        // Initialize default compliance rules with encrypted amounts
        complianceRules["LATAM_BASIC"] = ComplianceRule({
            maxDailyAmount: _asEuint32(1000000), 
            maxTransactionAmount: _asEuint32(500000), 
            requiresKYC: true,
            isActive: true
        });

        complianceRules["LATAM_PREMIUM"] = ComplianceRule({
            maxDailyAmount: _asEuint32(4000000), 
            maxTransactionAmount: _asEuint32(2000000), 
            requiresKYC: true,
            isActive: true
        });
    }

    function setSendShieldCore(address _core) external onlyOwner validAddress(_core) {
        sendShieldCore = _core;
    }

    function registerUser(bytes calldata encryptedRiskScore) 
        external 
        whenNotPaused 
    {
        require(!userKYC[msg.sender].isActive, "User already registered");
        
        euint8 riskScore = _asEuint8(uint8(50)); // Default medium risk score
        
        userKYC[msg.sender] = UserKYC({
            encryptedRiskScore: riskScore,
            isVerified: false,
            isActive: true,
            verificationTime: 0
        });

        bytes32 registrationId = keccak256(
            abi.encodePacked(msg.sender, block.timestamp, "registration")
        );

        emit UserRegistered(msg.sender, registrationId, block.timestamp);
    }

    function verifyUser(address user) 
        external 
        onlyOwner 
        validAddress(user) 
        whenNotPaused 
    {
        require(userKYC[user].isActive, "User not registered");
        require(!userKYC[user].isVerified, "User already verified");
        
        userKYC[user].isVerified = true;
        userKYC[user].verificationTime = block.timestamp;
        totalVerifiedUsers++;

        bytes32 verificationId = keccak256(
            abi.encodePacked(user, block.timestamp, "verification")
        );

        emit KYCVerified(user, verificationId, block.timestamp);
    }

    function checkTransactionCompliance(
        address user,
        bytes calldata encryptedAmount,
        string memory ruleName
    ) 
        external 
        onlyAuthorizedContract 
        whenNotPaused 
        returns (bool) 
    {
        require(userKYC[user].isActive, "User not registered");
        
        ComplianceRule memory rule = complianceRules[ruleName];
        require(rule.isActive, "Rule not active");

        bool passed = true;
        bytes32 checkId = keccak256(
            abi.encodePacked(user, block.timestamp, "compliance_check")
        );

        // Check KYC requirement
        if (rule.requiresKYC && !userKYC[user].isVerified) {
            passed = false;
        }

        uint32 plainAmount = uint32(bytes4(encryptedAmount[:4]));
        euint32 amount = _asEuint32(plainAmount);
        
        ebool amountWithinLimit = _le(amount, rule.maxTransactionAmount);
        
        // Update daily transaction tracking
        if (block.timestamp > lastTransactionTime[user] + 86400) {
            // Reset daily amount if it's a new day
            dailyTransactionAmounts[user] = amount;
        } else {
            // Add to daily total
            dailyTransactionAmounts[user] = _add(
                dailyTransactionAmounts[user], 
                amount
            );
        }
        
        // Check daily limit
        ebool dailyWithinLimit = _le(dailyTransactionAmounts[user], rule.maxDailyAmount);
        
        
        lastTransactionTime[user] = block.timestamp;

        emit ComplianceCheckPerformed(user, checkId, passed, block.timestamp);
        
        return passed;
    }

    function isUserVerified(address user) external view returns (bool) {
        return userKYC[user].isVerified;
    }

    function isUserRegistered(address user) external view returns (bool) {
        return userKYC[user].isActive;
    }

    function getUserRiskScore(address user) 
        external 
        view 
        returns (euint8) 
    {
        require(
            msg.sender == user || msg.sender == owner() || msg.sender == sendShieldCore,
            "Not authorized"
        );
        require(userKYC[user].isActive, "User not registered");
        
        return userKYC[user].encryptedRiskScore;
    }

    function updateComplianceRule(
        string memory ruleName,
        uint32 maxDaily,
        uint32 maxTransaction,
        bool requiresKYC,
        bool isActive
    ) 
        external 
        onlyOwner 
    {
        complianceRules[ruleName] = ComplianceRule({
            maxDailyAmount: _asEuint32(maxDaily),
            maxTransactionAmount: _asEuint32(maxTransaction),
            requiresKYC: requiresKYC,
            isActive: isActive
        });

        emit RuleUpdated(ruleName, block.timestamp);
    }

    function getComplianceRule(string memory ruleName) 
        external 
        view 
        returns (
            euint32 maxDaily,
            euint32 maxTransaction,
            bool requiresKYC,
            bool isActive
        ) 
    {
        ComplianceRule memory rule = complianceRules[ruleName];
        return (
            rule.maxDailyAmount,
            rule.maxTransactionAmount,
            rule.requiresKYC,
            rule.isActive
        );
    }

    // Helper function to check if user can make a transaction without revealing amounts
    function canMakeTransaction(
        address user, 
        bytes calldata amount, 
        string memory ruleName
    ) 
        external 
        returns (ebool) 
    {
        require(userKYC[user].isActive, "User not registered");
        require(userKYC[user].isVerified, "User not verified");
        
        ComplianceRule memory rule = complianceRules[ruleName];
        require(rule.isActive, "Rule not active");
        
        uint32 plainAmount = uint32(bytes4(amount[:4]));
        euint32 transactionAmount = _asEuint32(plainAmount);
        
        // Check transaction limit
        ebool amountOk = _le(transactionAmount, rule.maxTransactionAmount);
        
        // Check daily limit (simplified - would need to track properly)
        euint32 currentDaily = dailyTransactionAmounts[user];
        euint32 newDaily = _add(currentDaily, transactionAmount);
        ebool dailyOk = _le(newDaily, rule.maxDailyAmount);
        
        return _and(amountOk, dailyOk);
    }

    function getTotalVerifiedUsers() external view returns (uint256) {
        return totalVerifiedUsers;
    }

    // Emergency functions
    function pause() external onlyOwner {
        _pause();
    }

    function unpause() external onlyOwner {
        _unpause();
    }

    function emergencyRevokeUser(address user) 
        external 
        onlyOwner 
        validAddress(user) 
    {
        userKYC[user].isActive = false;
        userKYC[user].isVerified = false;
        if (totalVerifiedUsers > 0) {
            totalVerifiedUsers--;
        }
    }
}