export default function SignalBox({ signal }) {
  return (
    <div
      style={{
        textAlign: "center",
        background: "#111827",
        padding: "10px",
        borderRadius: "8px",
        marginTop: "10px",
      }}
    >
      <p>RSI: 68</p>
      <p>EMA: Bullish</p>
      <h3>{signal}</h3>
    </div>
  );
}