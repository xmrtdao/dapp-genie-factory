#!/usr/bin/env node
/**
 * dApp Genie Factory - Main CLI Entry Point
 * The no-code platform for building decentralized applications on Polygon
 * Guided entirely from your mobile phone via Termux
 */

import { Command } from 'commander';
import { genieCommand } from './commands/genie.js';
import { templateCommand } from './commands/template.js';
import { deployCommand } from './commands/deploy.js';
import { version } from '../package.json';

const program = new Command();

program
  .name('dapp-genie')
  .description('🧞 dApp Genie Factory - Build Polygon dApps from your phone via Termux')
  .version(version)
  .addHelpText('after', `
Examples:
  $ dapp-genie                    # Interactive mode - guides you through creating a dApp
  $ dapp-genie genie              # Same as above
  $ dapp-genie template list      # List available templates
  $ dapp-genie template nft       # Create NFT dApp
  $ dapp-genie deploy --network polygon  # Deploy to Polygon mainnet

For more info: https://github.com/xmrtdao/dapp-genie-factory
  `);

program.addCommand(genieCommand);
program.addCommand(templateCommand);
program.addCommand(deployCommand);

// Default action - run interactive genie
program.action(() => {
  console.log('🧞 Welcome to dApp Genie Factory!');
  console.log('   The no-code platform for building Polygon dApps from your phone.');
  console.log('');
  console.log('Run "dapp-genie genie" to start the interactive wizard.');
  console.log('Run "dapp-genie --help" for all commands.');
});

program.parse();