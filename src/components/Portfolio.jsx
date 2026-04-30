import { useEffect, useState } from "react";

export default function Portfolio() {
  const [coins, setCoins] = useState([]);
  const [prices, setPrices] = useState({});
  const [form, setForm] = useState({
    id: "",
    symbol: "",
    amount: "",
    buy: "",
  });

  // Load dari localStorage
  useEffect(() => {
    const saved = localStorage.getItem("portfolio");
    if (saved) setCoins(JSON.parse(saved));
  }, []);

  // Save ke localStorage
  useEffect(() => {
    localStorage.setItem("portfolio", JSON.stringify(coins));
  }, [coins]);

  // Fetch harga
  useEffect(() => {
    if (coins.length === 0) return;

    const ids = coins.map((c) => c.id).join(",");

    fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
    )
      .then((res) => res.json())
      .then((data) => setPrices(data));
  }, [coins]);

  const addCoin = () => {
    if (!form.id || !form.amount || !form.buy) return;

    setCoins([...coins, { ...form, amount: +form.amount, buy: +form.buy }]);

    setForm({ id: "", symbol: "", amount: "", buy: "" });
  };

  return (
    <div className="bg-white/10 backdrop-blur-lg border border-white/20 p-6 rounded-2xl shadow-xl">
      <h2 className="text-2xl font-bold mb-4 text-white">
        💼 My Portfolio
      </h2>

      {/* FORM */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        <input
          placeholder="coin id (bitcoin)"
          value={form.id}
          onChange={(e) => setForm({ ...form, id: e.target.value })}
          className="p-2 rounded bg-white/20 text-white"
        />
        <input
          placeholder="symbol (BTC)"
          value={form.symbol}
          onChange={(e) => setForm({ ...form, symbol: e.target.value })}
          className="p-2 rounded bg-white/20 text-white"
        />
        <input
          placeholder="amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          className="p-2 rounded bg-white/20 text-white"
        />
        <input
          placeholder="buy price"
          value={form.buy}
          onChange={(e) => setForm({ ...form, buy: e.target.value })}
          className="p-2 rounded bg-white/20 text-white"
        />

        <button
          onClick={addCoin}
          className="col-span-2 md:col-span-4 bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-xl"
        >
          + Add Coin
        </button>
      </div>

      {/* LIST */}
      {coins.map((coin, i) => {
        const currentPrice = prices[coin.id]?.usd || 0;
        const value = currentPrice * coin.amount;
        const profit = (currentPrice - coin.buy) * coin.amount;

        return (
          <div
            key={i}
            className="flex justify-between items-center mb-3 bg-white/5 p-3 rounded-xl"
          >
            <div>
              <p className="font-semibold text-white">{coin.symbol}</p>
              <p className="text-sm text-gray-300">
                {coin.amount} coins
              </p>
            </div>

            <div className="text-right">
              <p className="text-white">${value.toFixed(2)}</p>
              <p
                className={`text-sm ${
                  profit >= 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {profit >= 0 ? "+" : ""}
                ${profit.toFixed(2)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}