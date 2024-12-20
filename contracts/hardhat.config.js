require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const rawKey = (process.env.PRIVATE_KEY || "").trim();
const normalizedKey = rawKey.startsWith("0x") ? rawKey : `0x${rawKey}`;
const hasValidKey = /^0x[0-9a-fA-F]{64}$/.test(normalizedKey);

module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "",
      accounts: hasValidKey ? [normalizedKey] : [],
    },
  },
};