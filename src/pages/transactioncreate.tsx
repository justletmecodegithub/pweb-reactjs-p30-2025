import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Book {
  id: string;
  title: string;
  price: number;
}

export default function TransactionCreate() {
  const { token } = useContext(AuthContext);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ Ambil semua buku
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await api.get("/books", {
          headers: { Authorization: `Bearer ${token}` },
        });

        console.log("📚 Fetch books response:", res.data);

        if (res.data.success && Array.isArray(res.data.data)) {
          setBooks(res.data.data);
        } else {
          setError("Gagal memuat daftar buku (data tidak valid)");
        }
      } catch (err: any) {
        console.error("❌ Fetch books error:", err.response?.data || err.message);
        setError("Gagal memuat daftar buku");
      }
    };

    fetchBooks();
  }, [token]);

  // ✅ Kirim transaksi ke backend
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook) return setError("Pilih buku terlebih dahulu!");

    setLoading(true);
    setError("");

    try {
      const body = {
        items: [{ book_id: selectedBook, quantity }],
      };

      console.log("📦 Sending transaction:", body);

      const res = await api.post(
        "/transactions", // ✅ sesuai backend kamu
        body,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log("📩 Response:", res.data);

      if (res.data.success) {
        alert("✅ Transaksi berhasil dibuat!");
        navigate("/transactions");
      } else {
        setError(res.data.message || "Transaksi gagal dibuat");
      }
    } catch (err: any) {
      console.error("❌ Transaction error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Gagal membuat transaksi");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Buat Transaksi Baru</h1>
      <button onClick={() => navigate("/transactions")}>⬅ Kembali</button>

      <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
        <select
          value={selectedBook}
          onChange={(e) => setSelectedBook(e.target.value)}
          required
        >
          <option value="">-- Pilih Buku --</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.title} — Rp {b.price}
            </option>
          ))}
        </select>

        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
          min={1}
          style={{ marginLeft: 10, width: 60 }}
        />

        <button
          type="submit"
          style={{ marginLeft: 10 }}
          disabled={loading}
        >
          {loading ? "Memproses..." : "🛒 Beli"}
        </button>
      </form>

      {error && <p style={{ color: "red", marginTop: 10 }}>{error}</p>}
    </div>
  );
}
