import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";
import { useNavigate } from "react-router-dom";

interface Transaction {
  id: string;
  user: { username: string };
  order_items: {
    book: { title: string; price: number };
    quantity: number;
  }[];
  created_at: string;
  total_amount: number;
}

export default function TransactionList() {
  const { token } = useContext(AuthContext);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "date" | "amount">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get("/transactions", {
          headers: { Authorization: `Bearer ${token}` },
          params: { page, limit: 10 }
        });
        
        if (res.data.success) {
          setTransactions(res.data.data);
          setFilteredTransactions(res.data.data);
          setTotalPages(res.data.meta?.totalPages || 1);
        } else {
          setError("Gagal memuat transaksi");
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Gagal memuat transaksi");
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, [token, page]);

  // Search and filter
  useEffect(() => {
    let result = transactions.filter(transaction =>
      transaction.id.toLowerCase().includes(search.toLowerCase()) ||
      transaction.user.username.toLowerCase().includes(search.toLowerCase())
    );

    // Sort
    result.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case "id":
          aValue = a.id;
          bValue = b.id;
          break;
        case "date":
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        case "amount":
          aValue = a.total_amount || a.order_items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
          bValue = b.total_amount || b.order_items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
          break;
        default:
          return 0;
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTransactions(result);
  }, [transactions, search, sortBy, sortOrder]);

  if (loading) return <div style={{ padding: 20 }}><p>Loading transaksi...</p></div>;

  return (
    <div style={{ padding: 20 }}>
      <h1>📦 Daftar Transaksi</h1>
      
      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        <button onClick={() => navigate("/transactions/add")}>
          ➕ Buat Transaksi
        </button>
        <button onClick={() => navigate("/transactions/statistics")}>
          📊 Lihat Statistik
        </button>
        <button onClick={() => navigate("/")}>
          📚 Kembali ke Buku
        </button>
      </div>

      {/* Search and Sort */}
      <div style={{ marginBottom: 20, display: "flex", gap: 10, flexWrap: "wrap" }}>
        <input
          placeholder="Cari transaksi..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 6 }}
        />
        
        <select 
          value={sortBy} 
          onChange={(e) => setSortBy(e.target.value as "id" | "date" | "amount")}
        >
          <option value="date">Urutkan berdasarkan Tanggal</option>
          <option value="id">Urutkan berdasarkan ID</option>
          <option value="amount">Urutkan berdasarkan Jumlah</option>
        </select>
        
        <select 
          value={sortOrder} 
          onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
        >
          <option value="desc">Terbaru/Terbesar</option>
          <option value="asc">Terlama/Terkecil</option>
        </select>
      </div>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {filteredTransactions.length === 0 ? (
        <p>Tidak ada transaksi</p>
      ) : (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
            {filteredTransactions.map((transaction) => {
              const total = transaction.total_amount || 
                transaction.order_items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
              
              return (
                <div 
                  key={transaction.id}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: 8,
                    padding: 15,
                    cursor: "pointer",
                  }}
                  onClick={() => navigate(`/transactions/${transaction.id}`)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                    <div>
                      <strong>ID: {transaction.id}</strong>
                      <p style={{ margin: "5px 0" }}>Oleh: {transaction.user.username}</p>
                      <p style={{ margin: "5px 0", fontSize: "0.9em", color: "#666" }}>
                        {new Date(transaction.created_at).toLocaleString()}
                      </p>
                    </div>
                    <strong style={{ color: "#2ecc71", fontSize: "1.1em" }}>
                      Rp {total.toLocaleString()}
                    </strong>
                  </div>
                  
                  <div style={{ marginTop: 10 }}>
                    <strong>Items:</strong>
                    <ul style={{ margin: "5px 0", paddingLeft: 20 }}>
                      {transaction.order_items.map((item, index) => (
                        <li key={index}>
                          {item.book.title} × {item.quantity} 
                          <span style={{ color: "#666", marginLeft: 10 }}>
                            (Rp {(item.book.price * item.quantity).toLocaleString()})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div style={{ marginTop: 20, display: "flex", justifyContent: "center", alignItems: "center", gap: 10 }}>
            <button 
              onClick={() => setPage(p => Math.max(p - 1, 1))} 
              disabled={page <= 1}
            >
              ⬅ Prev
            </button>
            
            <span>
              Page {page} of {totalPages}
            </span>
            
            <button 
              onClick={() => setPage(p => Math.min(p + 1, totalPages))} 
              disabled={page >= totalPages}
            >
              Next ➡
            </button>
          </div>
        </>
      )}
    </div>
  );
}