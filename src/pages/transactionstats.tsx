import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

export default function TransactionStats() {
  const { token } = useContext(AuthContext);
  const [stats, setStats] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/transactions/statistics", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) setStats(res.data.data);
        else setError("Gagal memuat statistik transaksi");
      } catch {
        setError("Gagal memuat statistik transaksi");
      }
    };
    fetchStats();
  }, [token]);

  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (!stats) return <p>Loading statistik...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>📊 Statistik Transaksi</h1>
      <p>Total Transaksi: {stats.total_transactions}</p>
      <p>Rata-rata Buku per Transaksi: {stats.average_transaction_amount}</p>
      <p>Genre Terlaris: {stats.most_book_sales_genre}</p>
      <p>Genre Paling Sepi: {stats.fewest_book_sales_genre}</p>
    </div>
  );
}
