import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const templateCommand = new Command('template')
  .description('Manage dApp templates')
  .addCommand(
    new Command('list')
      .description('List available templates')
      .action(() => {
        console.log(chalk.cyan('\n📋 Available Templates:\n'));
        console.log('  basic  - Minimal scaffold for learning/prototyping');
        console.log('  nft    - ERC-721 with minting, metadata, gallery');
        console.log('  token  - ERC-20 with vesting, staking, governance');
        console.log('  dao    - Governance + treasury + proposals\n');
        console.log(chalk.gray('Usage: dapp-genie template <name>'));
      })
  )
  .addCommand(
    new Command('create')
      .description('Create a new template')
      .argument('<name>', 'Template name')
      .action(async (name) => {
        console.log(chalk.cyan(`\n🔧 Creating template: ${name}\n`));
        const templateDir = path.join(__dirname, '..', 'templates', name);
        await fs.ensureDir(templateDir);
        console.log(chalk.green(`Template directory created: ${templateDir}`));
        console.log(chalk.gray('Add your template files there.'));
      })
  );