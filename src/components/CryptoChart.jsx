import { useEffect, useRef, useState } from "react";
import { createChart, CandlestickSeries } from "lightweight-charts";

const cache = {};

export default function CryptoChart({ selectedCoin }) {
  const chartRef = useRef();
  const chartInstance = useRef();
  const seriesRef = useRef();

  const [signal, setSignal] = useState("⏳ Loading...");
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState("");

  // 🚀 INIT CHART (ONLY ONCE)
  useEffect(() => {
    if (!chartRef.current) return;

    chartInstance.current = createChart(chartRef.current, {
      width: chartRef.current.clientWidth,
      height: 400,
      layout: {
        background: { color: "#020617" },
        textColor: "#e2e8f0",
      },
      grid: {
        vertLines: { color: "#1e293b" },
        horzLines: { color: "#1e293b" },
      },
    });

    seriesRef.current = chartInstance.current.addSeries(CandlestickSeries);

    return () => chartInstance.current.remove();
  }, []);

  // 🚀 LOAD DATA
  useEffect(() => {
    if (!selectedCoin?.id) return;
    loadData();

    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [selectedCoin]);

  const loadData = async () => {
    const key = selectedCoin.id;

    setLoading(true);

    // ⚡ CACHE FIRST
    if (cache[key]) {
      seriesRef.current?.setData(cache[key]);
      generateSignal(cache[key]);
      setSignal("⚡ Cached");
      setLoading(false);
    }

    try {
      // 🥇 PRIMARY API (OHLC)
      const res = await fetch(
        `https://api.coingecko.com/api/v3/coins/${key}/ohlc?vs_currency=usd&days=7`
      );

      if (!res.ok) throw new Error("API failed");

      const data = await res.json();

      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Empty data");
      }

      const formatted = data.map((d) => ({
        time: d[0] / 1000,
        open: d[1],
        high: d[2],
        low: d[3],
        close: d[4],
      }));

      // 💾 SAVE CACHE
      cache[key] = formatted;

      seriesRef.current?.setData(formatted);
      generateSignal(formatted);

      setSignal("🟢 Live");
      setLastUpdate(new Date().toLocaleTimeString());
      setLoading(false);
    } catch {
      console.log("⚠️ fallback...");

      try {
        // 🥈 FALLBACK
        const res = await fetch(
          `https://api.coingecko.com/api/v3/coins/${key}/market_chart?vs_currency=usd&days=1`
        );

        const data = await res.json();

        const formatted = (data.prices || []).map((item) => {
          const price = item[1];
          return {
            time: item[0] / 1000,
            open: price * 0.99,
            high: price * 1.01,
            low: price * 0.98,
            close: price,
          };
        });

        seriesRef.current?.setData(formatted);

        setSignal("🟡 Limited Data");
        setLastUpdate(new Date().toLocaleTimeString());
        setLoading(false);
      } catch {
        // 🥉 FINAL FALLBACK
        const fallback = Array.from({ length: 20 }, (_, i) => ({
          time: Date.now() / 1000 - i * 3600,
          open: 100,
          high: 110,
          low: 90,
          close: 100 + Math.random() * 10,
        }));

        seriesRef.current?.setData(fallback);

        setSignal("❌ Offline Mode");
        setLastUpdate(new Date().toLocaleTimeString());
        setLoading(false);
      }
    }
  };

  const generateSignal = (data) => {
    if (!data?.length) return;

    const closes = data.map((d) => d.close);
    const last = closes.at(-1);
    const avg = closes.reduce((a, b) => a + b, 0) / closes.length;

    if (last > avg * 1.02) setSignal("🟢 BUY");
    else if (last < avg * 0.98) setSignal("🔴 SELL");
    else setSignal("🟡 HOLD");
  };

  return (
    <div className="card">

      {/* TITLE */}
      <h2>{selectedCoin.name} Chart</h2>

      {/* SIGNAL */}
      <div className="signal">{signal}</div>

      {/* LAST UPDATE */}
      {lastUpdate && (
        <p style={{ fontSize: "12px", color: "#94a3b8" }}>
          Last update: {lastUpdate}
        </p>
      )}

      {/* LOADING */}
      {loading && (
        <p style={{ textAlign: "center", color: "#94a3b8" }}>
          Loading chart...
        </p>
      )}

      {/* CHART */}
      <div ref={chartRef} />
    </div>
  );
}