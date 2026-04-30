import { useEffect, useState } from "react";

const coinMap = {
  bitcoin: "bitcoin",
  ethereum: "ethereum",
  solana: "solana",
  tron: "tron",
};

export default function PriceInfo({ coinId = "bitcoin" }) {
  const [price, setPrice] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const id = coinMap[coinId] || "bitcoin";

    const load = async () => {
      try {
        setError(false);

        const res = await fetch(
          `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`
        );

        const data = await res.json();

        const value = data?.[id]?.usd;

        if (value) {
          setPrice(value);
        } else {
          throw new Error("No price");
        }
      } catch (err) {
        console.log("Price error:", err);
        setError(true);
      }
    };

    load();
  }, [coinId]);

  return (
    <div className="card">
      <h2>{coinId.toUpperCase()}</h2>

      {!error && (
        <h1>
          ${price ? price.toLocaleString() : "Loading..."}
        </h1>
      )}

      {error && (
        <p style={{ color: "red" }}>
          ❌ Price temporarily unavailable
        </p>
      )}
    </div>
  );
}