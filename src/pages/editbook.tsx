import { useState, useEffect, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Genre {
  id: string;
  name: string;
}

export default function EditBook() {
  const { token } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    writer: "",
    publisher: "",
    publication_year: "",
    description: "",
    price: "",
    stock_quantity: "",
    genre_id: "",
  });
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Fetch genres and book data
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch genres
        const genresRes = await api.get("/genres", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (genresRes.data.success) {
          setGenres(genresRes.data.data);
        }

        // Fetch book data
        if (id) {
          const bookRes = await api.get(`/books/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (bookRes.data.success) {
            const book = bookRes.data.data;
            setForm({
              title: book.title,
              writer: book.writer,
              publisher: book.publisher,
              publication_year: String(book.publication_year),
              description: book.description || "",
              price: String(book.price),
              stock_quantity: String(book.stock_quantity),
              genre_id: book.genre_id || "",
            });
          }
        }
      } catch (err) {
        console.error("Fetch data failed:", err);
        setMessage("Gagal mengambil data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    setSaving(true);
    
    try {
      const res = await api.patch(`/books/${id}`, {
        ...form,
        publication_year: parseInt(form.publication_year),
        price: parseFloat(form.price),
        stock_quantity: parseInt(form.stock_quantity),
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      
      if (res.data.success) {
        setMessage("✅ Buku berhasil diperbarui!");
        setTimeout(() => navigate("/"), 1500);
      } else {
        setMessage("❌ Gagal memperbarui buku");
      }
    } catch (err: any) {
      console.error("Edit error:", err);
      setMessage(err.response?.data?.message || "❌ Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ padding: 20 }}><p>Loading...</p></div>;

  return (
    <div style={{ padding: 20, maxWidth: 500, margin: "0 auto" }}>
      <h1>Edit Buku</h1>
      
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <input 
          name="title" 
          placeholder="Judul" 
          value={form.title} 
          onChange={handleChange} 
          required 
        />
        
        <input 
          name="writer" 
          placeholder="Penulis" 
          value={form.writer} 
          onChange={handleChange} 
          required 
        />
        
        <input 
          name="publisher" 
          placeholder="Penerbit" 
          value={form.publisher} 
          onChange={handleChange} 
          required 
        />
        
        <input
          name="publication_year"
          type="number"
          placeholder="Tahun Terbit"
          value={form.publication_year}
          onChange={handleChange}
          min="1900"
          max="2025"
          required
        />
        
        <textarea
          name="description"
          placeholder="Deskripsi"
          value={form.description}
          onChange={handleChange}
          style={{ padding: 8, height: 80, resize: "vertical" }}
        />
        
        <input 
          name="price" 
          type="number" 
          placeholder="Harga" 
          value={form.price} 
          onChange={handleChange} 
          min="0"
          step="0.01"
          required 
        />
        
        <input
          name="stock_quantity"
          type="number"
          placeholder="Jumlah Stok"
          value={form.stock_quantity}
          onChange={handleChange}
          min="0"
          required
        />
        
        <select 
          name="genre_id" 
          value={form.genre_id}
          onChange={handleChange}
          required
        >
          <option value="">Pilih Genre</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
          <button type="submit" disabled={saving}>
            {saving ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
          <button type="button" onClick={() => navigate("/")}>
            Batal
          </button>
        </div>
      </form>

      {message && <p style={{ 
        color: message.includes("✅") ? "green" : "red", 
        marginTop: 10 
      }}>{message}</p>}
    </div>
  );
}