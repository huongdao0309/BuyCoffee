# Buy Me a Coffee (Tip Jar) dApp

A full-stack Web3 decentralized application built with **Solidity + Hardhat** and **React + Vite + Ethers.js v6**.

## Project Structure

```text
tipjar-dapp/
├── contracts/
│   ├── contracts/TipJar.sol
│   ├── scripts/deploy.js
│   ├── hardhat.config.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── main.jsx
    │   ├── index.css
    │   └── TipJarABI.json
    ├── index.html
    ├── package.json
    └── vite.config.js
```

## 1. Deploy the Smart Contract

```bash
cd contracts
npm install
cp .env.example .env
# Edit .env with your Sepolia RPC URL (Alchemy/Infura) and test wallet private key
npx hardhat compile
npx hardhat run scripts/deploy.js --network sepolia
```

Copy the deployed contract address printed in the terminal.
Also copy the `"abi"` array from `artifacts/contracts/TipJar.sol/TipJar.json` into `frontend/src/TipJarABI.json`. (A pre-generated `TipJarABI.json` is already included in `frontend/src/` for convenience!)

## 2. Run the Frontend

```bash
cd ../frontend
npm install
```

Open `src/App.jsx` and replace:
```js
const CONTRACT_ADDRESS = "PASTE_YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE";
```
with your actual deployed contract address, then run:
```bash
npm run dev
```

Open the local URL shown in your terminal, connect MetaMask on the **Sepolia** testnet, and send a test tip!
