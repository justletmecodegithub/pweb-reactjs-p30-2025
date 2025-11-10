import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Item {
  id: string;
  book: { title: string; price: number };
  quantity: number;
}

export default function TransactionDetail() {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/transactions/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setItems(res.data.data.items || []);
        } else {
          setError("Gagal memuat detail transaksi");
        }
      } catch {
        setError("Gagal memuat detail transaksi");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, token]);

  const total = items.reduce((sum, i) => sum + i.book.price * i.quantity, 0);

  if (loading) return <p>Memuat detail transaksi...</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Detail Transaksi</h1>
      <button onClick={() => navigate("/transactions")}>⬅ Kembali</button>
      {error && <p style={{ color: "red" }}>{error}</p>}

      {items.length === 0 ? (
        <p>Tidak ada item.</p>
      ) : (
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              {i.book.title} × {i.quantity} = Rp {i.book.price * i.quantity}
            </li>
          ))}
        </ul>
      )}
      <h3>Total: Rp {total}</h3>
    </div>
  );
}
