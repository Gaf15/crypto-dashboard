import { useEffect, useState } from "react";
import CryptoChart from "../components/CryptoChart";
import PriceInfo from "../components/PriceInfo";
import PortfolioItem from "../components/PortfolioItem";

export default function Dashboard() {
  const [selectedCoin, setSelectedCoin] = useState({
    id: "bitcoin",
    name: "Bitcoin",
  });

  // 💾 LOAD FROM LOCALSTORAGE (INIT STATE)
  const [portfolio, setPortfolio] = useState(() => {
    const saved = localStorage.getItem("portfolio");
    return saved ? JSON.parse(saved) : [];
  });

  const [prices, setPrices] = useState({});

  const [form, setForm] = useState({
    coin: "bitcoin",
    amount: "",
    price: "",
  });

  // 💾 AUTO SAVE KE LOCALSTORAGE
  useEffect(() => {
    localStorage.setItem("portfolio", JSON.stringify(portfolio));
  }, [portfolio]);

  // ➕ ADD COIN
  const addCoin = () => {
    if (!form.coin || !form.amount || !form.price) return;

    const newItem = {
      coin: form.coin,
      amount: parseFloat(form.amount),
      price: parseFloat(form.price),
    };

    setPortfolio((prev) => [...prev, newItem]);

    setForm({ coin: "bitcoin", amount: "", price: "" });
  };

  // 📡 LIVE PRICE UPDATE
  const handlePriceUpdate = (coin, price) => {
    setPrices((prev) => ({
      ...prev,
      [coin]: price,
    }));
  };

  // 💰 CALCULATION
  const totalInvested = portfolio.reduce(
    (sum, item) => sum + item.amount * item.price,
    0
  );

  const totalCurrent = portfolio.reduce((sum, item) => {
    const currentPrice = prices[item.coin] || item.price;
    return sum + item.amount * currentPrice;
  }, 0);

  const totalProfit = totalCurrent - totalInvested;

  const profitPercent =
    totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;

  return (
    <div className="container">

      {/* HEADER */}
      <div className="header">
        <h1 className="title">🚀 Crypto Dashboard</h1>
        <p className="subtitle">Real-time Crypto Analytics</p>
      </div>

      {/* SELECT COIN */}
      <div className="controls">
        <select
          className="select"
          onChange={(e) => {
            const map = {
              bitcoin: "Bitcoin",
              ethereum: "Ethereum",
              solana: "Solana",
              tron: "TRON",
            };

            setSelectedCoin({
              id: e.target.value,
              name: map[e.target.value],
            });
          }}
        >
          <option value="bitcoin">Bitcoin</option>
          <option value="ethereum">Ethereum</option>
          <option value="solana">Solana</option>
          <option value="tron">TRON</option>
        </select>

        <div className="badge">{selectedCoin.name}</div>
      </div>

      {/* GRID */}
      <div className="grid">

        <div className="card glass">
          <PriceInfo coinId={selectedCoin.id} />
        </div>

        <div className="card glass">
          <CryptoChart selectedCoin={selectedCoin} />
        </div>
      </div>

      {/* 💼 INPUT */}
      <div className="card glass" style={{ marginTop: 20 }}>
        <h2>💼 Portfolio Tracker</h2>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <select
            value={form.coin}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, coin: e.target.value }))
            }
          >
            <option value="bitcoin">BTC</option>
            <option value="ethereum">ETH</option>
            <option value="solana">SOL</option>
            <option value="tron">TRX</option>
          </select>

          <input
            placeholder="Amount"
            value={form.amount}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, amount: e.target.value }))
            }
          />

          <input
            placeholder="Buy Price"
            value={form.price}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, price: e.target.value }))
            }
          />

          <button onClick={addCoin}>+ Add</button>
        </div>

        {/* LIST */}
        <div className="grid" style={{ marginTop: 15 }}>
          {portfolio.map((item, i) => (
            <PortfolioItem
              key={i}
              item={item}
              onPriceUpdate={handlePriceUpdate}
            />
          ))}
        </div>
      </div>

      {/* 📊 SUMMARY */}
      {portfolio.length > 0 && (
        <div className="card glass" style={{ marginTop: 20 }}>
          <h2>📊 Portfolio Summary</h2>

          <p>💰 Invested: ${totalInvested.toFixed(2)}</p>
          <p>📈 Current: ${totalCurrent.toFixed(2)}</p>

          <h3 style={{ color: totalProfit >= 0 ? "lime" : "red" }}>
            Profit: ${totalProfit.toFixed(2)} ({profitPercent.toFixed(2)}%)
          </h3>
        </div>
      )}
    </div>
  );
}