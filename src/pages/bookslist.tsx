import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Book {
  id: string;
  title: string;
  writer: string;
  publisher: string;
  publication_year: number;
  price: number;
  stock_quantity: number;
  genre?: string;
  genre_id?: string;
}

export default function BooksList() {
  const { token } = useContext(AuthContext);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [orderByTitle, setOrderByTitle] = useState<"asc" | "desc">("asc");
  const [orderByPublishDate, setOrderByPublishDate] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  // 🧠 ambil daftar buku
  const fetchBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get("/books", {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          search: search || undefined,
          orderByTitle,
          orderByPublishDate,
          page,
        },
      });

      if (res.data.success && Array.isArray(res.data.data)) {
        setBooks(res.data.data);
        setTotalPages(res.data.meta?.totalPages || 1);
        setError("");
      } else {
        setBooks([]);
        setError("Data buku tidak valid");
      }
    } catch (err: any) {
      console.error("Fetch error:", err);
      setError(err.response?.data?.message || "Gagal memuat data buku");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [token, search, orderByTitle, orderByPublishDate, page]);

  // 🗑️ hapus buku
  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin ingin menghapus buku ini?")) return;
    try {
      await api.delete(`/books/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("✅ Buku berhasil dihapus");
      fetchBooks(); // refresh list
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "❌ Gagal menghapus buku");
    }
  };

  if (loading) return (
    <div style={{ padding: 20, textAlign: 'center' }}>
      <p>Loading...</p>
    </div>
  );

  if (error) return (
    <div style={{ padding: 20 }}>
      <p style={{ color: "red" }}>{error}</p>
      <button onClick={() => navigate("/")}>Kembali</button>
    </div>
  );

  return (
    <div style={{ padding: 20 }}>
      <h1 style={{ marginBottom: 10 }}>📚 Daftar Buku</h1>

      {/* 🔘 Tombol navigasi utama */}
      <div style={{ display: "flex", gap: "10px", marginBottom: 10, flexWrap: 'wrap' }}>
        <button
          onClick={() => navigate("/books/add")}
          style={{ backgroundColor: "#4CAF50", color: "white" }}
        >
          ➕ Tambah Buku
        </button>
        <button
          onClick={() => navigate("/transactions")}
          style={{ backgroundColor: "#007bff", color: "white" }}
        >
          🛒 Lihat Transaksi
        </button>
        <button
          onClick={() => navigate("/transactions/statistics")}
          style={{ backgroundColor: "#9b59b6", color: "white" }}
        >
          📊 Statistik
        </button>
      </div>

      {/* 🔍 Search */}
      <div style={{ marginTop: 10, marginBottom: 15 }}>
        <input
          placeholder="Cari buku (judul, penulis, penerbit)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ 
            padding: "8px 12px", 
            width: "300px", 
            maxWidth: "100%",
            border: "1px solid #ddd",
            borderRadius: "4px"
          }}
        />
      </div>

      {/* 🧭 Sorting */}
      <div style={{ 
        marginBottom: 20, 
        display: "flex", 
        gap: 15, 
        flexWrap: "wrap",
        alignItems: "center"
      }}>
        <div>
          <label>Urutkan Judul: </label>
          <select
            value={orderByTitle}
            onChange={(e) => setOrderByTitle(e.target.value as "asc" | "desc")}
            style={{ padding: "4px 8px", marginLeft: "5px" }}
          >
            <option value="asc">A → Z</option>
            <option value="desc">Z → A</option>
          </select>
        </div>

        <div>
          <label>Urutkan Tahun: </label>
          <select
            value={orderByPublishDate}
            onChange={(e) => setOrderByPublishDate(e.target.value as "asc" | "desc")}
            style={{ padding: "4px 8px", marginLeft: "5px" }}
          >
            <option value="asc">Terlama → Terbaru</option>
            <option value="desc">Terbaru → Terlama</option>
          </select>
        </div>
      </div>

      {/* 📖 List Buku */}
      <div style={{ marginTop: 20 }}>
        {books.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: '#666'
          }}>
            <p>Tidak ada buku ditemukan.</p>
            {search && (
              <button 
                onClick={() => setSearch('')}
                style={{ marginTop: '10px' }}
              >
                Hapus Pencarian
              </button>
            )}
          </div>
        ) : (
          <div style={{ 
            display: 'grid', 
            gap: '15px',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))'
          }}>
            {books.map((book) => (
              <div
                key={book.id}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "15px",
                  backgroundColor: "white",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                }}
              >
                <div
                  onClick={() => navigate(`/books/${book.id}`)}
                  style={{ 
                    cursor: "pointer", 
                    marginBottom: "10px" 
                  }}
                >
                  <h3 style={{ 
                    margin: "0 0 8px 0", 
                    color: "#2c3e50",
                    fontSize: "1.2em"
                  }}>
                    {book.title}
                  </h3>
                  <p style={{ 
                    margin: "4px 0", 
                    color: "#555",
                    fontSize: "0.95em"
                  }}>
                    <strong>Penulis:</strong> {book.writer}
                  </p>
                  <p style={{ 
                    margin: "4px 0", 
                    color: "#555",
                    fontSize: "0.95em"
                  }}>
                    <strong>Penerbit:</strong> {book.publisher} ({book.publication_year})
                  </p>
                  <p style={{ 
                    margin: "4px 0", 
                    color: "#555",
                    fontSize: "0.95em"
                  }}>
                    <strong>Genre:</strong> {book.genre || "Tidak ada genre"}
                  </p>
                  <div style={{ 
                    display: "flex", 
                    gap: "15px",
                    marginTop: "8px"
                  }}>
                    <span style={{ 
                      color: "#27ae60", 
                      fontWeight: "bold",
                      fontSize: "1.1em"
                    }}>
                      💰 Rp {book.price.toLocaleString()}
                    </span>
                    <span style={{ 
                      color: book.stock_quantity > 0 ? "#3498db" : "#e74c3c",
                      fontWeight: "bold"
                    }}>
                      🧾 Stok: {book.stock_quantity}
                    </span>
                  </div>
                </div>

                <div style={{ 
                  display: "flex", 
                  gap: "8px",
                  borderTop: "1px solid #eee",
                  paddingTop: "10px",
                  marginTop: "10px"
                }}>
                  <button
                    onClick={() => navigate(`/books/edit/${book.id}`)}
                    style={{ 
                      flex: 1,
                      backgroundColor: "#f39c12",
                      color: "white",
                      border: "none",
                      padding: "8px 12px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(book.id)}
                    style={{ 
                      flex: 1,
                      backgroundColor: "#e74c3c",
                      color: "white",
                      border: "none",
                      padding: "8px 12px",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ⏩ Pagination */}
      {books.length > 0 && (
        <div style={{ 
          marginTop: 30, 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          gap: 15 
        }}>
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page <= 1}
            style={{
              padding: "8px 16px",
              backgroundColor: page <= 1 ? "#bdc3c7" : "#3498db",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: page <= 1 ? "not-allowed" : "pointer"
            }}
          >
            ⬅ Prev
          </button>
          
          <span style={{ 
            fontWeight: "bold",
            color: "#2c3e50"
          }}>
            Page {page} of {totalPages}
          </span>
          
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page >= totalPages}
            style={{
              padding: "8px 16px",
              backgroundColor: page >= totalPages ? "#bdc3c7" : "#3498db",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: page >= totalPages ? "not-allowed" : "pointer"
            }}
          >
            Next ➡
          </button>
        </div>
      )}
    </div>
  );
}