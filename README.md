# dApp Genie Factory

> **The no-code platform for building decentralized applications on Polygon** — guided entirely from your mobile phone via Termux.

## 🧞 What is dApp Genie Factory?

dApp Genie Factory is a revolutionary mobile-first platform that allows anyone to mint a fully functional Polygon dApp with minimal input — guided step-by-step through simple directions on Termux (Linux terminal for Android).

**No coding required. No desktop needed. Just your phone.**

## 🎯 The Vision

> *"Democratizing blockchain development for billions of smartphone users worldwide."*

- **Mobile-first**: Built for Termux on Android — the Linux environment that fits in your pocket
- **Minimal input**: Answer 3-5 questions, get a complete dApp
- **Polygon native**: Low fees, fast finality, Ethereum-compatible
- **Open source**: MIT licensed, community-driven

## 📱 How It Works

```bash
# 1. Install Termux (F-Droid or Play Store)
# 2. Run the Genie
curl -sSL https://genie.mobilemonero.com | bash

# 3. Answer simple questions:
#    🧞 "What type of dApp?" → [Basic / NFT / Token / DAO]
#    🧞 "What's your project name?" → MyAwesomeApp
#    🧞 "Your wallet address?" → 0x...

# 4. Genie creates everything:
#    ✅ Smart contracts (Solidity, OpenZeppelin)
#    ✅ React frontend (Vite + Tailwind)
#    ✅ Deployment scripts (Hardhat)
#    ✅ Mobile-optimized UI
#    ✅ README & documentation

# 5. Deploy to Polygon
npx hardhat run scripts/deploy.js --network polygon
```

## 🏗️ dApp Templates

| Template | Description | Use Case |
|----------|-------------|----------|
| **Basic dApp** | Minimal contract + frontend scaffold | Learning, prototyping |
| **NFT dApp** | ERC-721 with minting, metadata, gallery | Art, collectibles, gaming |
| **Token dApp** | ERC-20 with vesting, staking, governance | Community tokens, DeFi |
| **DAO dApp** | Governance + treasury + proposals | Community coordination |

## 🏛️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    dApp Genie Factory                        │
│  (Termux CLI → generates complete project structure)        │
└─────────────────────────────┬───────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌───────────────┐     ┌───────────────┐     ┌───────────────┐
│  Smart        │     │  Frontend     │     │  DevOps       │
│  Contracts    │     │  (React/Vite) │     │  (Hardhat)    │
│               │     │               │     │               │
│ • Solidity    │     │ • TypeScript  │     │ • Deploy      │
│ • OpenZeppelin│     │ • Tailwind    │     │ • Verify      │
│ • Tests       │     │ • Mobile-first│     │ • CI/CD       │
└───────────────┘     └───────────────┘     └───────────────┘
```

## 🛠️ Tech Stack

- **Smart Contracts**: Solidity 0.8.24, OpenZeppelin 5.x, Foundry/Hardhat
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, wagmi/viem
- **Mobile**: Termux (Android), PWA support
- **Network**: Polygon Mainnet, Mumbai Testnet, Amoy Testnet
- **Wallet**: WalletConnect, MetaMask Mobile, RainbowKit

## 🚀 Quick Start

### Prerequisites
- Android phone with Termux installed
- Polygon wallet (MetaMask Mobile recommended)
- MATIC for gas (testnet: get from faucet)

### Installation
```bash
# In Termux
pkg update && pkg upgrade -y
pkg install nodejs-lts git python -y
npm install -g pnpm

# Clone and run
git clone https://github.com/xmrtdao/dapp-genie-factory
cd dapp-genie-factory
pnpm install
pnpm genie
```

### Development
```bash
# Start genie CLI
pnpm genie

# Run frontend dev server
cd my-dapp && pnpm dev

# Test contracts
pnpm test

# Deploy to Mumbai
pnpm deploy:mumbai
```

## 📁 Project Structure

```
dapp-genie-factory/
├── genie/                    # Core CLI generator
│   ├── templates/           # dApp templates
│   │   ├── basic/
│   │   ├── nft/
│   │   ├── token/
│   │   └── dao/
│   ├── prompts/             # Interactive prompts
│   ├── generators/          # Code generators
│   └── index.ts             # Entry point
├── templates/                # Shared template files
│   ├── contracts/           # Base contracts
│   ├── frontend/            # React scaffold
│   ├── scripts/             # Deploy scripts
│   └── configs/             # Hardhat, TypeScript, Tailwind
├── docs/                     # Documentation
├── examples/                 # Generated examples
└── tests/                    # Genie tests
```

## 🎨 Generated dApp Structure

Each generated dApp includes:

```
my-dapp/
├── contracts/
│   ├── MyToken.sol          # Or MyNFT.sol, MyDAO.sol
│   ├── MyTokenFactory.sol   # Factory for multiple deployments
│   └── interfaces/
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # App pages
│   │   ├── utils/           # Helpers
│   │   └── App.tsx
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── scripts/
│   ├── deploy.ts
│   ├── verify.ts
│   └── interact.ts
├── test/
│   └── MyToken.test.ts
├── hardhat.config.ts
├── .env.example
├── README.md
└── package.json
```

## 🔐 Security

- All contracts use OpenZeppelin audited implementations
- ReentrancyGuard on all state-changing functions
- AccessControl for admin functions
- Pausable for emergency stops
- Generated code follows Solidity best practices

## 🌐 Network Support

| Network | Chain ID | RPC | Explorer |
|---------|----------|-----|----------|
| Polygon Mainnet | 137 | polygon-rpc.com | polygonscan.com |
| Polygon Mumbai | 80001 | rpc-mumbai.maticvigil.com | mumbai.polygonscan.com |
| Polygon Amoy | 80002 | rpc-amoy.polygon.technology | amoy.polygonscan.com |

## 📚 Documentation

- [Getting Started](docs/getting-started.md)
- [Template Guide](docs/templates.md)
- [Customization](docs/customization.md)
- [Deployment](docs/deployment.md)
- [Mobile Optimization](docs/mobile.md)
- [Contributing](CONTRIBUTING.md)

## 🤝 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

## 🔗 Links

- **Website**: [genie.mobilemonero.com](https://genie.mobilemonero.com)
- **Demo**: [dapp-genie-demo.vercel.app](https://dapp-genie-demo.vercel.app)
- **MobileMonero**: [mobilemonero.com](https://mobilemonero.com)
- **XMRT DAO**: [github.com/xmrtdao](https://github.com/xmrtdao)

## 🙏 Acknowledgments

- OpenZeppelin for secure contract standards
- Polygon for the amazing L2 ecosystem
- Termux for bringing Linux to Android
- The Ethereum/Polygon developer community

---

*Built with ❤️ by the XMRT DAO team — Joseph Andrew Lee, Founder*
*Previously DevGruGold (deleted by GitHub without explanation)*
*Based in La Fortuna, Costa Rica 🇨🇷*