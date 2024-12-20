import { useState, useEffect } from "react";
import { ethers } from "ethers";
import TipJarABI from "./TipJarABI.json";

const CONTRACT_ADDRESS = "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

export default function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [owner, setOwner] = useState(null);
  const [tips, setTips] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("0.001");
  const [loading, setLoading] = useState(false);

  const loadTips = async (tipJarContract) => {
  const allTips = await tipJarContract.getAllTips();
  const formatted = allTips.map((t) => ({
    from: t.from,
    timestamp: new Date(Number(t.timestamp) * 1000).toLocaleString(),
    name: t.name,
    message: t.message,
    amount: ethers.formatEther(t.amount),
  }));
  setTips(formatted.reverse());
};

  const connectWallet = async () => {
  if (!window.ethereum) {
    alert("Please install MetaMask!");
    return;
  }
  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_requestAccounts", []);
    const network = await provider.getNetwork();
    if (network.chainId !== 31337n) {
      alert(`Wrong network (chainId ${network.chainId}). Switch MetaMask to Hardhat Localhost (31337).`);
      return;
    }

    const signer = await provider.getSigner();
    const tipJar = new ethers.Contract(CONTRACT_ADDRESS, TipJarABI, signer);

    setAccount(accounts[0]);
    setContract(tipJar);

    const contractOwner = await tipJar.owner();
    setOwner(contractOwner.toLowerCase());
    await loadTips(tipJar);
  } catch (err) {
    console.error("connectWallet error:", err);
    alert(err?.shortMessage || err?.message || "Failed to connect wallet.");
  }
};

  const sendTip = async (e) => {
    e.preventDefault();
    if (!contract) return;
    try {
      setLoading(true);
      const tx = await contract.sendTip(name || "Anonymous", message || "Thanks!", {
        value: ethers.parseEther(amount),
      });
      await tx.wait();
      setName("");
      setMessage("");
      await loadTips(contract);
    } catch (err) {
      console.error(err);
      alert("Transaction failed or cancelled.");
    } finally {
      setLoading(false);
    }
  };

  const withdraw = async () => {
    if (!contract) return;
    try {
      setLoading(true);
      const tx = await contract.withdrawTips();
      await tx.wait();
      alert("Tips withdrawn!");
    } catch (err) {
      console.error(err);
      alert("Withdrawal failed.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!contract) return;
    const onNewTip = () => loadTips(contract);
    contract.on("NewTip", onNewTip);
    return () => contract.off("NewTip", onNewTip);
  }, [contract]);

  return (
    <div style={{ maxWidth: 600, margin: "40px auto", padding: "0 16px" }}>
      <h1>Buy Me a Coffee ☕</h1>

      {!account ? (
        <button onClick={connectWallet} style={{ padding: "10px 20px", fontSize: 16 }}>
          Connect MetaMask
        </button>
      ) : (
        <div>
          <p>
            <strong>Connected:</strong> {account.slice(0, 6)}...{account.slice(-4)}
          </p>

          <form onSubmit={sendTip} style={{ display: "grid", gap: 10, marginBottom: 24 }}>
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <textarea
              placeholder="Leave a message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <input
              type="number"
              step="0.001"
              min="0.0001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
            <button type="submit" disabled={loading}>
              {loading ? "Sending..." : `Send ${amount} SepoliaETH`}
            </button>
          </form>

          {account.toLowerCase() === owner && (
            <button onClick={withdraw} disabled={loading} style={{ marginBottom: 24 }}>
              Withdraw Tips (Owner Only)
            </button>
          )}

          <h2>Wall of Supporters ({tips.length})</h2>
          {tips.length === 0 ? (
            <p>No tips yet. Be the first!</p>
          ) : (
            tips.map((tip, idx) => (
              <div
                key={idx}
                style={{
                  background: "#ffffff",
                  border: "1px solid #e5e7eb",
                  padding: 12,
                  borderRadius: 8,
                  marginBottom: 10,
                }}
              >
                <p style={{ margin: "0 0 4px" }}>
                  <strong>{tip.name}</strong> tipped <strong>{tip.amount} ETH</strong>
                </p>
                <p style={{ margin: "0 0 4px" }}>{tip.message}</p>
                <small style={{ color: "#6b7280" }}>{tip.timestamp}</small>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
