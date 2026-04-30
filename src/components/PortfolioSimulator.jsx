import { useEffect, useState } from "react";
import axios from "axios";

export default function PortfolioSimulator() {
  const [btcPrice, setBtcPrice] = useState(0);
  const [ethPrice, setEthPrice] = useState(0);

  const [portfolio, setPortfolio] = useState({
    cash: 1000,
    btc: 0,
    eth: 0,
  });

  useEffect(() => {
    fetchPrices();

    const interval = setInterval(() => {
      fetchPrices();
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const fetchPrices = async () => {
    try {
      const res = await axios.get(
        "https://api.coingecko.com/api/v3/simple/price",
        {
          params: {
            ids: "bitcoin,ethereum",
            vs_currencies: "usd",
          },
        }
      );

      setBtcPrice(res.data.bitcoin.usd);
      setEthPrice(res.data.ethereum.usd);
    } catch (err) {
      console.error(err);
    }
  };

  const buy = (coin, amount) => {
    if (portfolio.cash < amount) return;

    setPortfolio((prev) => ({
      ...prev,
      cash: prev.cash - amount,
      [coin]: prev[coin] + amount,
    }));
  };

  const getValue = () => {
    return (
      portfolio.cash +
      portfolio.btc * btcPrice +
      portfolio.eth * ethPrice
    );
  };

  const profit = getValue() - 1000;

  return (
    <div style={{ padding: "20px", marginTop: "30px" }}>
      <h2>💰 Portfolio Simulator</h2>

      <p>💵 Cash: ${portfolio.cash.toFixed(2)}</p>
      <p>₿ BTC: ${portfolio.btc.toFixed(2)}</p>
      <p>Ξ ETH: ${portfolio.eth.toFixed(2)}</p>

      <hr />

      <p>📊 BTC Price: ${btcPrice}</p>
      <p>📊 ETH Price: ${ethPrice}</p>

      <hr />

      <h3>
        🧮 Total Value: ${getValue().toFixed(2)}
      </h3>

      <h3 style={{ color: profit >= 0 ? "limegreen" : "red" }}>
        {profit >= 0 ? "📈 Profit" : "📉 Loss"}: ${profit.toFixed(2)}
      </h3>

      <div style={{ marginTop: "20px" }}>
        <button onClick={() => buy("btc", 100)}>
          Buy $100 BTC
        </button>

        <button onClick={() => buy("eth", 100)} style={{ marginLeft: "10px" }}>
          Buy $100 ETH
        </button>
      </div>
    </div>
  );
}