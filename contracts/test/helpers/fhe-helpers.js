const { ethers } = require("hardhat");

/**
 * FHE Test Helpers
 * These utilities help create proper FHE mock data for testing
 */

class FHETestHelper {
    /**
     * Creates mock encrypted data that matches the expected format
     * @param {number} value - The plaintext value to "encrypt"
     * @returns {Object} - Mock encrypted data with inputAmount and inputProof
     */
    static createMockEncryptedData(value = 100) {
        // Create a deterministic but valid-looking encrypted value
        const valueBytes = ethers.zeroPadValue(ethers.toBeHex(value), 32);
        
        // For testing, we'll use a simple format that the FHE library can handle
        // In a real implementation, this would be actual FHE encryption
        const inputAmount = valueBytes;
        
        // Create a mock proof (64 bytes as expected by the contracts)
        const mockProof = ethers.concat([
            valueBytes,  // 32 bytes
            valueBytes   // 32 bytes (repeated for 64 total)
        ]);
        
        return {
            inputAmount,
            inputProof: mockProof
        };
    }
    
    /**
     * Creates mock encrypted data using random values
     * @returns {Object} - Mock encrypted data
     */
    static createRandomMockEncryptedData() {
        const randomValue = Math.floor(Math.random() * 1000000); // Random value up to 1M
        return this.createMockEncryptedData(randomValue);
    }
    
    /**
     * Creates a zero encrypted value
     * @returns {Object} - Mock encrypted zero
     */
    static createZeroEncryptedData() {
        return this.createMockEncryptedData(0);
    }
    
    /**
     * Creates mock encrypted data for a specific amount in USD cents
     * @param {number} usdAmount - Amount in USD (e.g., 100.50)
     * @returns {Object} - Mock encrypted data
     */
    static createUSDEncryptedData(usdAmount) {
        const cents = Math.floor(usdAmount * 100); // Convert to cents
        return this.createMockEncryptedData(cents);
    }
}

/**
 * Mock FHE client for testing
 */
class MockFHEClient {
    constructor() {
        this.isInitialized = true;
    }
    
    encrypt(value) {
        return FHETestHelper.createMockEncryptedData(value);
    }
    
    decrypt(encryptedData) {
        // For testing, we'll extract the value from our mock format
        try {
            if (typeof encryptedData === 'string' && encryptedData.startsWith('0x')) {
                const hex = encryptedData.slice(2);
                if (hex.length >= 64) {
                    // Extract the first 32 bytes and convert to number
                    const valueHex = '0x' + hex.slice(0, 64);
                    return parseInt(valueHex, 16);
                }
            }
            return 0;
        } catch (error) {
            console.warn('Mock decrypt failed:', error);
            return 0;
        }
    }
    
    isReady() {
        return true;
    }
}

/**
 * Test utilities for contract interactions
 */
class ContractTestHelper {
    /**
     * Safely call a contract function that might revert
     * @param {Function} contractCall - The contract function to call
     * @param {string} expectedError - Expected error message (optional)
     */
    static async safeCall(contractCall, expectedError = null) {
        try {
            const result = await contractCall();
            return { success: true, result };
        } catch (error) {
            if (expectedError && error.message.includes(expectedError)) {
                return { success: false, error: error.message, expected: true };
            }
            return { success: false, error: error.message, expected: false };
        }
    }
    
    /**
     * Wait for a transaction and return receipt
     * @param {Promise} txPromise - Transaction promise
     */
    static async waitForTransaction(txPromise) {
        const tx = await txPromise;
        return await tx.wait();
    }
    
    /**
     * Get gas used by a transaction
     * @param {Promise} txPromise - Transaction promise
     */
    static async getGasUsed(txPromise) {
        const receipt = await this.waitForTransaction(txPromise);
        return receipt.gasUsed;
    }
}

module.exports = {
    FHETestHelper,
    MockFHEClient,
    ContractTestHelper
};