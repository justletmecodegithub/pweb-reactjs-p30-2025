import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Book {
  id: string;
  title: string;
  writer: string;
  price: number;
  stock: number;
  genre?: string;
}

export default function BooksList() {
  console.log("📘 BooksList loaded");
  const { logout, token } = useContext(AuthContext);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await api.get("/books", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setBooks(res.data.data || []);
      } catch (err: any) {
        setError("Gagal memuat data buku");
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [token]);

  if (loading) return <p>Loading...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Daftar Buku</h1>
      <button onClick={logout}>Logout</button>

      {books.length === 0 ? (
        <p>Tidak ada buku.</p>
      ) : (
        <ul>
          {books.map((b) => (
            <li key={b.id}>
              <strong>{b.title}</strong> — {b.writer} (${b.price}) | stok: {b.stock}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
