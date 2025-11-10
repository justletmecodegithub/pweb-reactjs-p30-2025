import { useState, useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Genre {
  id: string;
  name: string;
}

export default function AddBook() {
  const { token } = useContext(AuthContext);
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
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch genres
  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const res = await api.get("/genres", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setGenres(res.data.data);
        }
      } catch (err) {
        console.error("Gagal memuat genre:", err);
      }
    };
    fetchGenres();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await api.post("/books", {
        ...form,
        publication_year: parseInt(form.publication_year),
        price: parseFloat(form.price),
        stock_quantity: parseInt(form.stock_quantity),
      }, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data.success) {
        setSuccess("✅ Buku berhasil ditambahkan!");
        setTimeout(() => {
          navigate("/");
        }, 1500);
      } else {
        setError(res.data.message || "Gagal menambah buku");
      }
    } catch (err: any) {
      console.error("Tambah buku error:", err);
      setError(err.response?.data?.message || "Gagal menambah buku");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 500, margin: "0 auto" }}>
      <h1>Tambah Buku Baru</h1>
      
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
          <button type="submit" disabled={loading}>
            {loading ? "Menambah..." : "Tambah Buku"}
          </button>
          <button type="button" onClick={() => navigate("/")}>
            Batal
          </button>
        </div>
      </form>

      {error && <p style={{ color: "red", marginTop: 10 }}>{error}</p>}
      {success && <p style={{ color: "green", marginTop: 10 }}>{success}</p>}
    </div>
  );
}