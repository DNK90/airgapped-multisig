/**
 * Safe Contracts Deployment Script
 *
 * Deploys complete Safe infrastructure to Ronin Saigon (or any EVM chain)
 *
 * Usage:
 *   yarn deploy:ronin-saigon
 *   npx hardhat run scripts/deploy.ts --network ronin-saigon
 */

import { ethers, network } from "hardhat";
import fs from "fs";
import path from "path";

interface DeploymentResult {
  address: string;
  txHash: string;
  blockNumber: number;
  gasUsed: string;
}

class SafeDeployer {
  private deployer: any;
  private deployments: Record<string, DeploymentResult> = {};
  private outputDir: string;

  async initialize() {
    [this.deployer] = await ethers.getSigners();

    console.log("🚀 Safe Contracts Deployment");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`📡 Network: ${network.name}`);
    console.log(`🔗 Chain ID: ${(await ethers.provider.getNetwork()).chainId}`);
    console.log(`👤 Deployer: ${this.deployer.address}`);

    const balance = await ethers.provider.getBalance(this.deployer.address);
    console.log(`💰 Balance: ${ethers.formatEther(balance)} ETH`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    // Create output directory
    const chainId = (await ethers.provider.getNetwork()).chainId;
    this.outputDir = path.join(__dirname, "..", "deployments", chainId.toString());
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  async deployContract(name: string, ...args: any[]): Promise<DeploymentResult> {
    console.log(`\n📦 Deploying ${name}...`);

    const Factory = await ethers.getContractFactory(name);
    const contract = await Factory.deploy(...args);
    await contract.waitForDeployment();

    const address = await contract.getAddress();
    const deployTx = contract.deploymentTransaction();

    if (!deployTx) {
      throw new Error("Deployment transaction not found");
    }

    const receipt = await deployTx.wait();

    if (!receipt) {
      throw new Error("Transaction receipt not found");
    }

    const result: DeploymentResult = {
      address,
      txHash: deployTx.hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    };

    console.log(`  ✅ ${name} deployed to: ${address}`);
    console.log(`  📝 Tx hash: ${deployTx.hash}`);
    console.log(`  ⛽ Gas used: ${receipt.gasUsed.toString()}`);

    this.deployments[name] = result;
    return result;
  }

  async deploy() {
    try {
      await this.initialize();

      // Deploy contracts in order
      console.log("\n🏗️  Deploying Safe Contracts...\n");

      // 1. Deploy SafeL2 (main Safe contract for L2 chains)
      await this.deployContract("SafeL2");

      // 2. Deploy SafeProxyFactory
      await this.deployContract("SafeProxyFactory");

      // 3. Deploy CompatibilityFallbackHandler
      await this.deployContract("CompatibilityFallbackHandler");

      // 4. Deploy CreateCall
      await this.deployContract("CreateCall");

      // 5. Deploy MultiSend
      await this.deployContract("MultiSend");

      // 6. Deploy MultiSendCallOnly
      await this.deployContract("MultiSendCallOnly");

      // 7. Deploy SignMessageLib
      await this.deployContract("SignMessageLib");

      // 8. Deploy SimulateTxAccessor
      await this.deployContract("SimulateTxAccessor");

      // Save deployment results
      await this.saveDeployments();

      console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("✅ All contracts deployed successfully!");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

      // Print summary
      this.printSummary();

    } catch (error) {
      console.error("\n❌ Deployment failed:", error);
      throw error;
    }
  }

  async saveDeployments() {
    const chainId = (await ethers.provider.getNetwork()).chainId;
    const output = {
      chainId: chainId.toString(),
      network: network.name,
      deployedAt: new Date().toISOString(),
      deployer: this.deployer.address,
      contracts: this.deployments,
    };

    const outputFile = path.join(this.outputDir, "addresses.json");
    fs.writeFileSync(outputFile, JSON.stringify(output, null, 2));

    console.log(`\n💾 Deployment info saved to: ${outputFile}`);
  }

  printSummary() {
    console.log("📋 Deployment Summary:\n");

    Object.entries(this.deployments).forEach(([name, deployment]) => {
      console.log(`${name}:`);
      console.log(`  Address: ${deployment.address}`);
    });

    console.log("\n📝 Next steps:");
    console.log("  1. Verify contracts: yarn verify:ronin-saigon");
    console.log("  2. Update config files with addresses");
    console.log("  3. Test deployment by creating a Safe");
  }
}

// Run deployment
async function main() {
  const deployer = new SafeDeployer();
  await deployer.deploy();
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });

