const hre = require("hardhat");

async function main() {
  console.log("🚀 Starting SendShield deployment to", hre.network.name);
  
  const [deployer] = await hre.ethers.getSigners();
  console.log("📝 Deploying contracts with account:", deployer.address);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH");

  // Deploy ComplianceEngine first
  console.log("\n🔒 Deploying ComplianceEngine...");
  const ComplianceEngine = await hre.ethers.getContractFactory("ComplianceEngine");
  const complianceEngine = await ComplianceEngine.deploy();
  await complianceEngine.waitForDeployment();
  const complianceAddress = await complianceEngine.getAddress();
  console.log("✅ ComplianceEngine deployed to:", complianceAddress);

  // Deploy EncryptedUSDC
  console.log("\n💰 Deploying EncryptedUSDC...");
  const EncryptedUSDC = await hre.ethers.getContractFactory("EncryptedUSDC");
  const encryptedUSDC = await EncryptedUSDC.deploy();
  await encryptedUSDC.waitForDeployment();
  const usdcAddress = await encryptedUSDC.getAddress();
  console.log("✅ EncryptedUSDC deployed to:", usdcAddress);

  // Deploy SendShieldCore
  console.log("\n🛡️ Deploying SendShieldCore...");
  const SendShieldCore = await hre.ethers.getContractFactory("SendShieldCore");
  const sendShieldCore = await SendShieldCore.deploy();
  await sendShieldCore.waitForDeployment();
  const coreAddress = await sendShieldCore.getAddress();
  console.log("✅ SendShieldCore deployed to:", coreAddress);

  // Configure contract interactions
  console.log("\n⚙️ Configuring contract interactions...");
  
  // Set SendShieldCore address in ComplianceEngine
  await complianceEngine.setSendShieldCore(coreAddress);
  console.log("✅ ComplianceEngine configured with SendShieldCore address");
  
  // Set ComplianceEngine address in SendShieldCore
  await sendShieldCore.setComplianceEngine(complianceAddress);
  console.log("✅ SendShieldCore configured with ComplianceEngine address");
  
  // Authorize SendShieldCore to use EncryptedUSDC
  await encryptedUSDC.approveContract(coreAddress);
  console.log("✅ SendShieldCore authorized to use EncryptedUSDC");

  // Display deployment summary
  console.log("\n📋 DEPLOYMENT SUMMARY");
  console.log("====================");
  console.log("Network:", hre.network.name);
  console.log("Deployer:", deployer.address);
  console.log("SendShieldCore:", coreAddress);
  console.log("EncryptedUSDC:", usdcAddress);
  console.log("ComplianceEngine:", complianceAddress);

  // Save deployment info for frontend
  const deploymentInfo = {
    network: hre.network.name,
    chainId: hre.network.config.chainId,
    deployer: deployer.address,
    contracts: {
      SendShieldCore: coreAddress,
      EncryptedUSDC: usdcAddress,
      ComplianceEngine: complianceAddress
    },
    deployedAt: new Date().toISOString()
  };

  const fs = require('fs');
  const deploymentPath = './deployment-info.json';
  fs.writeFileSync(deploymentPath, JSON.stringify(deploymentInfo, null, 2));
  console.log("\n📄 Deployment info saved to:", deploymentPath);

  // Verification commands for manual verification
  console.log("\n🔍 VERIFICATION COMMANDS (run these manually):");
  console.log(`npx hardhat verify --network ${hre.network.name} ${complianceAddress}`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${usdcAddress}`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${coreAddress}`);

  console.log("\n🎉 Deployment completed successfully!");
}

main().catch((error) => {
  console.error("❌ Deployment failed:", error);
  process.exitCode = 1;
});