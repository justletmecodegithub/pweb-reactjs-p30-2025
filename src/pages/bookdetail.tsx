import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Book {
  id: string;
  title: string;
  writer: string;
  publisher: string;
  publication_year: number;
  description?: string;
  price: number;
  stock_quantity: number;
  genre?: string;
  genre_id?: string;
}

export default function BookDetail() {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBook = async () => {
      try {
        const res = await api.get(`/books/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBook(res.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || "Gagal memuat detail buku");
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id, token]);

  if (loading) return (
    <div style={{ padding: 20, textAlign: 'center' }}>
      <p>Loading...</p>
    </div>
  );

  if (error) return (
    <div style={{ padding: 20 }}>
      <p style={{ color: "red" }}>{error}</p>
      <button onClick={() => navigate("/")}>Kembali ke Daftar Buku</button>
    </div>
  );

  if (!book) return (
    <div style={{ padding: 20 }}>
      <p>Data buku tidak ditemukan.</p>
      <button onClick={() => navigate("/")}>Kembali ke Daftar Buku</button>
    </div>
  );

  return (
    <div style={{ padding: 20, maxWidth: 600, margin: "0 auto" }}>
      <div style={{ marginBottom: 20 }}>
        <button onClick={() => navigate(-1)} style={{ marginBottom: 15 }}>
          ⬅ Kembali
        </button>
        <h1 style={{ 
          margin: "0 0 10px 0",
          color: "#2c3e50",
          fontSize: "2em"
        }}>
          {book.title}
        </h1>
      </div>

      <div style={{
        backgroundColor: "white",
        border: "1px solid #ddd",
        borderRadius: "8px",
        padding: "20px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <div style={{ display: "grid", gap: "12px" }}>
          <DetailItem label="Judul" value={book.title} />
          <DetailItem label="Penulis" value={book.writer} />
          <DetailItem label="Penerbit" value={book.publisher} />
          <DetailItem label="Tahun Terbit" value={book.publication_year.toString()} />
          <DetailItem 
            label="Harga" 
            value={`Rp ${book.price.toLocaleString()}`} 
            valueColor="#27ae60"
          />
          <DetailItem 
            label="Stok Tersedia" 
            value={book.stock_quantity.toString()} 
            valueColor={book.stock_quantity > 0 ? "#3498db" : "#e74c3c"}
          />
          <DetailItem label="Genre" value={book.genre || "Tidak ada genre"} />
          
          {book.description && (
            <div>
              <strong style={{ display: "block", marginBottom: "5px" }}>
                Deskripsi:
              </strong>
              <p style={{ 
                margin: 0, 
                lineHeight: "1.5",
                color: "#555"
              }}>
                {book.description}
              </p>
            </div>
          )}
        </div>

        <div style={{ 
          display: "flex", 
          gap: "10px", 
          marginTop: "20px",
          borderTop: "1px solid #eee",
          paddingTop: "15px"
        }}>
          <button
            onClick={() => navigate(`/books/edit/${book.id}`)}
            style={{
              flex: 1,
              backgroundColor: "#f39c12",
              color: "white",
              border: "none",
              padding: "10px",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            ✏️ Edit Buku
          </button>
          <button
            onClick={() => navigate("/")}
            style={{
              flex: 1,
              backgroundColor: "#7f8c8d",
              color: "white",
              border: "none",
              padding: "10px",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            📚 Kembali ke Daftar
          </button>
        </div>
      </div>
    </div>
  );
}

// Helper component for detail items
function DetailItem({ 
  label, 
  value, 
  valueColor = "#2c3e50" 
}: { 
  label: string; 
  value: string; 
  valueColor?: string;
}) {
  return (
    <div style={{ 
      display: "flex",
      borderBottom: "1px solid #f0f0f0",
      paddingBottom: "8px"
    }}>
      <strong style={{ 
        width: "120px", 
        color: "#34495e",
        fontSize: "0.95em"
      }}>
        {label}:
      </strong>
      <span style={{ 
        color: valueColor,
        fontWeight: label === "Harga" ? "bold" : "normal",
        fontSize: label === "Harga" ? "1.1em" : "1em"
      }}>
        {value}
      </span>
    </div>
  );
}