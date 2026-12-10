import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';

export const deployCommand = new Command('deploy')
  .description('Deploy dApp to Polygon network')
  .option('-n, --network <network>', 'Network (polygon|mumbai|amoy)', 'mumbai')
  .option('--verify', 'Verify contract on PolygonScan after deployment')
  .option('--private-key <key>', 'Private key for deployment')
  .action(async (options) => {
    console.log(chalk.cyan('\n🚀 dApp Genie Factory - Deploy\n'));

    const network = options.network;
    if (!['polygon', 'mumbai', 'amoy'].includes(network)) {
      console.log(chalk.red(`Invalid network: ${network}. Use polygon, mumbai, or amoy.`));
      process.exit(1);
    }

    console.log(chalk.yellow(`Deploying to ${network}...`));
    console.log(chalk.gray('This would run: npx hardhat run scripts/deploy.ts --network ' + network));
    console.log(chalk.gray('\nTo actually deploy:'));
    console.log(chalk.gray('  1. cd your-dapp'));
    console.log(chalk.gray('  2. cp .env.example .env'));
    console.log(chalk.gray('  3. Edit .env with your PRIVATE_KEY'));
    console.log(chalk.gray(`  4. pnpm deploy:${network}`));

    if (options.verify) {
      console.log(chalk.gray(`  5. pnpm verify --network ${network}`));
    }

    console.log(chalk.cyan('\n📋 Network Details:'));
    const networks = {
      polygon: { chainId: 137, rpc: 'https://polygon-rpc.com', explorer: 'https://polygonscan.com', faucet: 'N/A (mainnet)' },
      mumbai: { chainId: 80001, rpc: 'https://rpc-mumbai.maticvigil.com', explorer: 'https://mumbai.polygonscan.com', faucet: 'https://faucet.polygon.technology/' },
      amoy: { chainId: 80002, rpc: 'https://rpc-amoy.polygon.technology', explorer: 'https://amoy.polygonscan.com', faucet: 'https://faucet.polygon.technology/' },
    };
    const net = networks[network];
    console.log(`   Chain ID: ${net.chainId}`);
    console.log(`   RPC: ${net.rpc}`);
    console.log(`   Explorer: ${net.explorer}`);
    console.log(`   Faucet: ${net.faucet}`);
  });