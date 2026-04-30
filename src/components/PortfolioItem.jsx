import { useEffect, useState } from "react";

export default function PortfolioItem({ item, onPriceUpdate }) {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadPrice = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${item.coin}&vs_currencies=usd`
        );

        const data = await res.json();

        const currentPrice = data?.[item.coin]?.usd;

        if (isMounted && currentPrice) {
          setPrice(currentPrice);

          // kirim ke dashboard (untuk total portfolio)
          if (onPriceUpdate) {
            onPriceUpdate(item.coin, currentPrice);
          }
        }
      } catch (err) {
        console.log("Price fetch error:", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadPrice();

    // optional refresh tiap 30 detik
    const interval = setInterval(loadPrice, 30000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [item.coin]);

  const invested = item.amount * item.price;
  const current = item.amount * (price || item.price);
  const profit = current - invested;

  return (
    <div className="card">

      {/* HEADER */}
      <h3>{item.coin.toUpperCase()}</h3>

      {/* LOADING STATE */}
      {loading && <p>⏳ Loading price...</p>}

      {/* DATA */}
      <p>Amount: {item.amount}</p>
      <p>Buy Price: ${item.price}</p>
      <p>Current Price: ${price ?? item.price}</p>

      {/* PROFIT */}
      <h2 style={{ color: profit >= 0 ? "lime" : "red" }}>
        {profit >= 0 ? "🟢" : "🔴"} Profit: ${profit.toFixed(2)}
      </h2>
    </div>
  );
}