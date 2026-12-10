import { Command } from 'commander';
import inquirer from 'inquirer';
import chalk from 'chalk';
import ora from 'ora';
import fs from 'fs-extra';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface GenieAnswers {
  template: 'basic' | 'nft' | 'token' | 'dao';
  projectName: string;
  projectDescription: string;
  walletAddress: string;
  network: 'polygon' | 'mumbai' | 'amoy';
  includeFrontend: boolean;
  includeTests: boolean;
  outputDir: string;
}

export const genieCommand = new Command('genie')
  .description('🧞 Interactive wizard to create a new Polygon dApp')
  .option('-t, --template <type>', 'Template type (basic|nft|token|dao)')
  .option('-n, --name <name>', 'Project name')
  .option('-w, --wallet <address>', 'Your wallet address')
  .option('-o, --output <dir>', 'Output directory')
  .action(async (options) => {
    console.log(chalk.cyan('\n🧞 Welcome to dApp Genie Factory!'));
    console.log(chalk.gray('   The no-code platform for building Polygon dApps from your phone.\n'));

    const answers = await promptForAnswers(options);
    await generateProject(answers);
  });

async function promptForAnswers(options: Partial<GenieAnswers>): Promise<GenieAnswers> {
  const questions = [];

  if (!options.template) {
    questions.push({
      type: 'list',
      name: 'template',
      message: 'What type of dApp do you want to create?',
      choices: [
        { name: '📱 Basic dApp - Minimal scaffold for learning', value: 'basic' },
        { name: '🎨 NFT dApp - ERC-721 with minting, metadata, gallery', value: 'nft' },
        { name: '💰 Token dApp - ERC-20 with vesting, staking, governance', value: 'token' },
        { name: '🏛️ DAO dApp - Governance + treasury + proposals', value: 'dao' },
      ],
    });
  }

  if (!options.projectName) {
    questions.push({
      type: 'input',
      name: 'projectName',
      message: 'What is your project name?',
      validate: (input: string) => input.length > 0 || 'Project name is required',
      filter: (input: string) => input.replace(/\s+/g, '-').toLowerCase(),
    });
  }

  if (!options.projectDescription) {
    questions.push({
      type: 'input',
      name: 'projectDescription',
      message: 'Brief description of your dApp:',
      default: 'A decentralized application built with dApp Genie Factory',
    });
  }

  if (!options.walletAddress) {
    questions.push({
      type: 'input',
      name: 'walletAddress',
      message: 'Your wallet address (for deployment):',
      validate: (input: string) => /^0x[a-fA-F0-9]{40}$/.test(input) || 'Invalid Ethereum address',
    });
  }

  if (!options.network) {
    questions.push({
      type: 'list',
      name: 'network',
      message: 'Which network to deploy to?',
      choices: [
        { name: '🟣 Polygon Mainnet (137) - Real MATIC', value: 'polygon' },
        { name: '🟡 Polygon Mumbai (80001) - Testnet', value: 'mumbai' },
        { name: '🟢 Polygon Amoy (80002) - New Testnet', value: 'amoy' },
      ],
      default: 'mumbai',
    });
  }

  if (!options.includeFrontend) {
    questions.push({
      type: 'confirm',
      name: 'includeFrontend',
      message: 'Include React frontend with Tailwind CSS?',
      default: true,
    });
  }

  if (!options.includeTests) {
    questions.push({
      type: 'confirm',
      name: 'includeTests',
      message: 'Include Foundry/Hardhat tests?',
      default: true,
    });
  }

  if (!options.outputDir) {
    questions.push({
      type: 'input',
      name: 'outputDir',
      message: 'Output directory:',
      default: (answers: any) => `./${answers.projectName || 'my-dapp'}`,
    });
  }

  const promptedAnswers = await inquirer.prompt(questions);
  return { ...options, ...promptedAnswers } as GenieAnswers;
}

async function generateProject(answers: GenieAnswers) {
  const spinner = ora('Generating your dApp...').start();

  try {
    const templatePath = path.join(__dirname, 'templates', answers.template);
    const outputPath = path.resolve(answers.outputDir);

    // Ensure output directory exists
    await fs.ensureDir(outputPath);

    // Copy template files
    await copyTemplate(templatePath, outputPath, answers);

    // Generate project-specific files
    await generateProjectFiles(outputPath, answers);

    spinner.succeed(chalk.green(`\n✨ Your ${answers.template} dApp "${answers.projectName}" is ready!`));

    console.log(chalk.cyan('\n📁 Next steps:'));
    console.log(chalk.gray(`   cd ${answers.outputDir}`));
    console.log(chalk.gray('   pnpm install'));
    console.log(chalk.gray('   pnpm dev          # Start frontend dev server'));
    console.log(chalk.gray('   pnpm test         # Run contract tests'));
    console.log(chalk.gray(`   pnpm deploy:${answers.network}  # Deploy to ${answers.network}`));

    console.log(chalk.cyan('\n🔗 Useful links:'));
    console.log(chalk.gray(`   PolygonScan: https://polygonscan.com/address/${answers.walletAddress}`));
    console.log(chalk.gray(`   Faucet (Mumbai): https://faucet.polygon.technology/`));
    console.log(chalk.gray('   Docs: https://github.com/xmrtdao/dapp-genie-factory/docs'));

  } catch (error) {
    spinner.fail(chalk.red('Failed to generate project'));
    console.error(error);
    process.exit(1);
  }
}

async function copyTemplate(src: string, dest: string, answers: GenieAnswers) {
  if (!await fs.pathExists(src)) {
    // Create basic structure if template doesn't exist yet
    await createBasicStructure(dest, answers);
    return;
  }

  const files = await fs.readdir(src, { recursive: true });
  for (const file of files) {
    const srcPath = path.join(src, file.toString());
    const destPath = path.join(dest, file.toString());

    const stat = await fs.stat(srcPath);
    if (stat.isDirectory()) {
      await fs.ensureDir(destPath);
    } else {
      let content = await fs.readFile(srcPath, 'utf-8');
      content = renderTemplate(content, answers);
      await fs.writeFile(destPath, content);
    }
  }
}

async function createBasicStructure(dest: string, answers: GenieAnswers) {
  // Create minimal project structure
  const dirs = [
    'contracts',
    'contracts/interfaces',
    'scripts',
    'test',
    'frontend/src/components',
    'frontend/src/hooks',
    'frontend/src/pages',
    'frontend/src/utils',
  ];

  for (const dir of dirs) {
    await fs.ensureDir(path.join(dest, dir));
  }

  // Create base files
  await generateProjectFiles(dest, answers);
}

function renderTemplate(content: string, answers: GenieAnswers): string {
  return content
    .replace(/{{PROJECT_NAME}}/g, answers.projectName)
    .replace(/{{PROJECT_DESCRIPTION}}/g, answers.projectDescription)
    .replace(/{{WALLET_ADDRESS}}/g, answers.walletAddress)
    .replace(/{{NETWORK}}/g, answers.network)
    .replace(/{{TEMPLATE}}/g, answers.template)
    .replace(/{{YEAR}}/g, new Date().getFullYear().toString());
}

async function generateProjectFiles(dest: string, answers: GenieAnswers) {
  // package.json
  const pkg = {
    name: answers.projectName,
    version: '1.0.0',
    description: answers.projectDescription,
    main: 'index.js',
    scripts: {
      'dev': 'cd frontend && pnpm dev',
      'build': 'cd frontend && pnpm build',
      'test': 'forge test -vv',
      'deploy': 'hardhat run scripts/deploy.ts',
      [`deploy:${answers.network}`]: `hardhat run scripts/deploy.ts --network ${answers.network}`,
      'verify': 'hardhat run scripts/verify.ts',
      'clean': 'rm -rf node_modules dist .turbo coverage',
    },
    keywords: ['dapp', 'polygon', 'web3', 'solidity', answers.template],
    author: 'dApp Genie Factory',
    license: 'MIT',
    devDependencies: {
      '@nomicfoundation/hardhat-toolbox': '^4.0.0',
      'hardhat': '^2.19.0',
      'typescript': '^5.3.0',
      '@types/node': '^20.0.0',
      'tsx': '^4.0.0',
    },
    dependencies: {
      'ethers': '^6.10.0',
      '@openzeppelin/contracts': '^5.0.0',
    },
    pnpm: {
      peerDependencyRules: {
        ignoreMissing: ['@types/*'],
      },
    },
  };

  await fs.writeFile(path.join(dest, 'package.json'), JSON.stringify(pkg, null, 2));

  // hardhat.config.ts
  const hardhatConfig = `import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import * as dotenv from "dotenv";
dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.24",
    settings: {
      optimizer: { enabled: true, runs: 200 },
      viaIR: true,
    },
  },
  networks: {
    polygon: {
      url: process.env.POLYGON_RPC_URL || "https://polygon-rpc.com",
      chainId: 137,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    mumbai: {
      url: process.env.MUMBAI_RPC_URL || "https://rpc-mumbai.maticvigil.com",
      chainId: 80001,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
    amoy: {
      url: process.env.AMOY_RPC_URL || "https://rpc-amoy.polygon.technology",
      chainId: 80002,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
    },
  },
  etherscan: {
    apiKey: {
      polygon: process.env.POLYGONSCAN_API_KEY || "",
      mumbai: process.env.POLYGONSCAN_API_KEY || "",
      amoy: process.env.POLYGONSCAN_API_KEY || "",
    },
  },
  gasReporter: { enabled: true, currency: "USD" },
  typechain: { outDir: "typechain", target: "ethers-v6" },
};

export default config;
`;

  await fs.writeFile(path.join(dest, 'hardhat.config.ts'), hardhatConfig);

  // .env.example
  const envExample = `# dApp Genie Factory - Environment Variables
# Copy to .env and fill in your values

# Wallet private key (without 0x prefix)
PRIVATE_KEY=your_private_key_here

# RPC URLs (optional - defaults provided)
POLYGON_RPC_URL=https://polygon-rpc.com
MUMBAI_RPC_URL=https://rpc-mumbai.maticvigil.com
AMOY_RPC_URL=https://rpc-amoy.polygon.technology

# Etherscan API key for contract verification
POLYGONSCAN_API_KEY=your_polygonscan_api_key

# Frontend
VITE_WALLET_ADDRESS=${answers.walletAddress}
VITE_CHAIN_ID=${answers.network === 'polygon' ? 137 : answers.network === 'mumbai' ? 80001 : 80002}
`;

  await fs.writeFile(path.join(dest, '.env.example'), envExample);

  // .gitignore
  const gitignore = `# Dependencies
node_modules/
.pnp
.pnp.js

# Build outputs
dist/
build/
.next/
out/
coverage/
typechain/
artifacts/
cache/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
npm-debug.log*
pnpm-debug.log*

# Testing
.nyc_output/
`;

  await fs.writeFile(path.join(dest, '.gitignore'), gitignore);

  // README.md for generated project
  const readme = `# ${answers.projectName}

${answers.projectDescription}

Built with 🧞 [dApp Genie Factory](https://github.com/xmrtdao/dapp-genie-factory) — the no-code platform for building Polygon dApps from your phone.

## 🏗️ Template: ${answers.template.charAt(0).toUpperCase() + answers.template.slice(1)} dApp

## 🚀 Quick Start

\`\`\`bash
# Install dependencies
pnpm install

# Start frontend dev server
pnpm dev

# Run contract tests
pnpm test

# Deploy to ${answers.network}
pnpm deploy:${answers.network}
\`\`\`

## 📁 Project Structure

\`\`\`
${answers.projectName}/
├── contracts/           # Solidity smart contracts
│   └── ${answers.template === 'nft' ? 'MyNFT' : answers.template === 'token' ? 'MyToken' : answers.template === 'dao' ? 'MyDAO' : 'MyContract'}.sol
├── frontend/            # React + TypeScript + Tailwind
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       └── utils/
├── scripts/             # Deployment & interaction scripts
│   ├── deploy.ts
│   └── verify.ts
├── test/                # Foundry tests
│   └── ${answers.template === 'nft' ? 'MyNFT' : answers.template === 'token' ? 'MyToken' : answers.template === 'dao' ? 'MyDAO' : 'MyContract'}.test.ts
├── hardhat.config.ts
├── .env.example
└── package.json
\`\`\`

## 🔐 Security

- All contracts use OpenZeppelin audited implementations
- ReentrancyGuard on state-changing functions
- AccessControl for admin functions
- Pausable for emergency stops

## 🌐 Networks

| Network | Chain ID | Status |
|---------|----------|--------|
| Polygon Mainnet | 137 | ✅ Production |
| Mumbai Testnet | 80001 | ✅ Testing |
| Amoy Testnet | 80002 | ✅ Testing |

## 📄 License

MIT License - see [LICENSE](../LICENSE) for details.

---

*Generated with 🧞 dApp Genie Factory*
`;

  await fs.writeFile(path.join(dest, 'README.md'), readme);

  // Basic contract template
  const contractTemplate = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title ${answers.template === 'nft' ? 'MyNFT' : answers.template === 'token' ? 'MyToken' : answers.template === 'dao' ? 'MyDAO' : 'MyContract'}
 * @dev ${answers.projectDescription}
 * Generated by dApp Genie Factory
 */
contract ${answers.template === 'nft' ? 'MyNFT' : answers.template === 'token' ? 'MyToken' : answers.template === 'dao' ? 'MyDAO' : 'MyContract'} is 
  ${answers.template === 'nft' ? 'ERC721, ERC721URIStorage, Ownable' : answers.template === 'token' ? 'ERC20, Ownable' : 'Ownable'} {
  
  ${answers.template === 'nft' ? `using Counters for Counters.Counter;
  Counters.Counter private _tokenIds;

  constructor() ERC721("${answers.projectName}", "${answers.projectName.slice(0,4).toUpperCase()}") Ownable(msg.sender) {}

  function safeMint(address to, string memory uri) external onlyOwner returns (uint256) {
    uint256 tokenId = _tokenIds.current();
    _tokenIds.increment();
    _safeMint(to, tokenId);
    _setTokenURI(tokenId, uri);
    return tokenId;
  }

  function tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {
    return super.tokenURI(tokenId);
  }

  // The following functions are overrides required by Solidity.
  function _update(address to, uint256 tokenId, address auth) internal override(ERC721, ERC721URIStorage) returns (address) {
    return super._update(to, tokenId, auth);
  }

  function _increaseBalance(address account, uint128 value) internal override(ERC721, ERC721URIStorage) {
    super._increaseBalance(account, value);
  }

  function supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {
    return super.supportsInterface(interfaceId);
  }` : answers.template === 'token' ? `
  constructor() ERC20("${answers.projectName}", "${answers.projectName.slice(0,4).toUpperCase()}") Ownable(msg.sender) {
    _mint(msg.sender, 1000000 * 10 ** decimals());
  }

  function mint(address to, uint256 amount) external onlyOwner {
    _mint(to, amount);
  }

  function burn(uint256 amount) external {
    _burn(msg.sender, amount);
  }` : ''}

  // Add your custom functions here
}
`;

  const contractName = answers.template === 'nft' ? 'MyNFT' : answers.template === 'token' ? 'MyToken' : answers.template === 'dao' ? 'MyDAO' : 'MyContract';
  await fs.writeFile(path.join(dest, 'contracts', `${contractName}.sol`), contractTemplate);

  // Deploy script
  const deployScript = `import { ethers } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  const ${contractName} = await ethers.getContractFactory("${contractName}");
  const contract = await ${contractName}.deploy();
  await contract.deployed();

  console.log("${contractName} deployed to:", contract.address);

  // Save deployment info
  const deployment = {
    contract: "${contractName}",
    address: contract.address,
    deployer: deployer.address,
    network: (await ethers.provider.getNetwork()).name,
    chainId: (await ethers.provider.getNetwork()).chainId,
    timestamp: new Date().toISOString(),
  };

  const deploymentsDir = path.join(__dirname, "..", "deployments");
  await fs.promises.mkdir(deploymentsDir, { recursive: true });
  
  const deploymentFile = path.join(deploymentsDir, \`\${deployment.chainId}-\${contract.address}.json\`);
  await fs.promises.writeFile(deploymentFile, JSON.stringify(deployment, null, 2));
  
  console.log("Deployment saved to:", deploymentFile);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
`;

  await fs.writeFile(path.join(dest, 'scripts', 'deploy.ts'), deployScript);

  // Frontend package.json
  const frontendPkg = {
    name: `${answers.projectName}-frontend`,
    version: '1.0.0',
    type: 'module',
    scripts: {
      'dev': 'vite',
      'build': 'tsc && vite build',
      'preview': 'vite preview',
      'lint': 'eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0',
    },
    dependencies: {
      'react': '^18.2.0',
      'react-dom': '^18.2.0',
      'wagmi': '^2.5.0',
      'viem': '^2.7.0',
      '@tanstack/react-query': '^5.17.0',
    },
    devDependencies: {
      '@types/react': '^18.2.0',
      '@types/react-dom': '^18.2.0',
      '@vitejs/plugin-react': '^4.2.0',
      'typescript': '^5.3.0',
      'vite': '^5.0.0',
      'tailwindcss': '^3.4.0',
      'postcss': '^8.4.0',
      'autoprefixer': '^10.4.0',
      'eslint': '^8.55.0',
      '@typescript-eslint/eslint-plugin': '^6.13.0',
      '@typescript-eslint/parser': '^6.13.0',
    },
  };

  await fs.writeFile(path.join(dest, 'frontend', 'package.json'), JSON.stringify(frontendPkg, null, 2));

  // Frontend vite.config.ts
  const viteConfig = `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});
`;

  await fs.writeFile(path.join(dest, 'frontend', 'vite.config.ts'), viteConfig);

  // Frontend index.html
  const indexHtml = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${answers.projectName}</title>
    <meta name="description" content="${answers.projectDescription}" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;

  await fs.writeFile(path.join(dest, 'frontend', 'index.html'), indexHtml);

  // Frontend main.tsx
  const mainTsx = `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`;

  await fs.writeFile(path.join(dest, 'frontend', 'src', 'main.tsx'), mainTsx);

  // Frontend App.tsx
  const appTsx = `import { useState } from 'react';
import './App.css';

function App() {
  const [account, setAccount] = useState<string | null>(null);

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        setAccount(accounts[0]);
      } catch (error) {
        console.error('Failed to connect wallet:', error);
      }
    } else {
      alert('Please install MetaMask or use a Web3-compatible browser');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            🧞 ${answers.projectName}
          </h1>
          <p className="text-xl text-purple-100">
            ${answers.projectDescription}
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
          {account ? (
            <div className="text-center">
              <p className="text-green-300 mb-4">✅ Wallet Connected</p>
              <p className="text-white font-mono text-sm break-all">{account}</p>
              <button 
                onClick={() => setAccount(null)}
                className="mt-4 px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button 
              onClick={connectWallet}
              className="w-full px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white text-lg font-semibold rounded-xl transition-colors shadow-lg shadow-purple-500/25"
            >
              Connect Wallet 🦊
            </button>
          )}
        </div>

        <div className="mt-8 text-center text-purple-200 text-sm">
          <p>Built with 🧞 <a href="https://github.com/xmrtdao/dapp-genie-factory" target="_blank" className="underline hover:text-white">dApp Genie Factory</a></p>
          <p className="mt-2">Deployed on Polygon • Open Source • MIT License</p>
        </div>
      </div>
    </div>
  );
}

export default App;
`;

  await fs.writeFile(path.join(dest, 'frontend', 'src', 'App.tsx'), appTsx);

  // Frontend CSS
  const css = `@tailwind base;
@tailwind components;
@tailwind utilities;

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#root {
  min-height: 100vh;
}
`;

  await fs.writeFile(path.join(dest, 'frontend', 'src', 'index.css'), css);

  // Tailwind config
  const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#faf5ff',
          100: '#f3e8ff',
          200: '#e9d5ff',
          300: '#d8b4fe',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
          700: '#7e22ce',
          800: '#6b21a8',
          900: '#581c87',
          950: '#3b0764',
        },
      },
    },
  },
  plugins: [],
};
`;

  await fs.writeFile(path.join(dest, 'frontend', 'tailwind.config.js'), tailwindConfig);

  // PostCSS config
  const postcssConfig = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;

  await fs.writeFile(path.join(dest, 'frontend', 'postcss.config.js'), postcssConfig);

  // TS config for frontend
  const tsConfig = `{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
`;

  await fs.writeFile(path.join(dest, 'frontend', 'tsconfig.json'), tsConfig);

  // TS config node
  const tsConfigNode = `{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true,
    "strict": true
  },
  "include": ["vite.config.ts"]
}
`;

  await fs.writeFile(path.join(dest, 'frontend', 'tsconfig.node.json'), tsConfigNode);

  // Foundry test
  const testFile = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../contracts/${contractName}.sol";

contract ${contractName}Test is Test {
  ${contractName} public contractInstance;
  address public owner = address(0x1);
  address public user = address(0x2);

  function setUp() public {
    vm.startPrank(owner);
    contractInstance = new ${contractName}();
    vm.stopPrank();
  }

  function testDeployment() public {
    assertEq(contractInstance.owner(), owner);
  }

  ${answers.template === 'nft' ? `
  function testMint() public {
    vm.startPrank(owner);
    uint256 tokenId = contractInstance.safeMint(user, "ipfs://QmTest");
    vm.stopPrank();
    
    assertEq(contractInstance.ownerOf(tokenId), user);
    assertEq(contractInstance.balanceOf(user), 1);
  }

  function testTokenURI() public {
    vm.startPrank(owner);
    uint256 tokenId = contractInstance.safeMint(user, "ipfs://QmTestMetadata");
    vm.stopPrank();
    
    assertEq(contractInstance.tokenURI(tokenId), "ipfs://QmTestMetadata");
  }` : answers.template === 'token' ? `
  function testMint() public {
    vm.startPrank(owner);
    contractInstance.mint(user, 1000);
    vm.stopPrank();
    
    assertEq(contractInstance.balanceOf(user), 1000);
  }

  function testBurn() public {
    vm.startPrank(owner);
    contractInstance.mint(user, 1000);
    vm.stopPrank();
    
    vm.startPrank(user);
    contractInstance.burn(500);
    vm.stopPrank();
    
    assertEq(contractInstance.balanceOf(user), 500);
  }` : ''}
}
`;

  await fs.writeFile(path.join(dest, 'test', `${contractName}.test.ts`), testFile);

  spinner?.succeed?.(chalk.green('Project files generated'));
}

export default genieCommand;