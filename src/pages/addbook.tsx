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
        console.error("Failed to load genres:", err);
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
        setSuccess("Book successfully added!");
        setTimeout(() => {
          navigate("/");
        }, 1500);
      } else {
        setError(res.data.message || "Failed to add book");
      }
    } catch (err: any) {
      console.error("Add book error:", err);
      setError(err.response?.data?.message || "Failed to add book");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => navigate("/")}
          className="secondary"
          style={{ marginBottom: '1rem' }}
        >
          Back to Books
        </button>
        
        <div className="card">
          <h1 style={{ 
            margin: "0 0 0.5rem 0",
            background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Add New Book
          </h1>
          <p style={{ color: '#9ca3af', margin: 0 }}>
            Fill in the details to add a new book to your collection
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Left Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <FormField
              label="Book Title"
              name="title"
              type="text"
              placeholder="Enter book title"
              value={form.title}
              onChange={handleChange}
              required
            />
            
            <FormField
              label="Author"
              name="writer"
              type="text"
              placeholder="Enter author name"
              value={form.writer}
              onChange={handleChange}
              required
            />
            
            <FormField
              label="Publisher"
              name="publisher"
              type="text"
              placeholder="Enter publisher name"
              value={form.publisher}
              onChange={handleChange}
              required
            />
            
            <FormField
              label="Publication Year"
              name="publication_year"
              type="number"
              placeholder="Enter publication year"
              value={form.publication_year}
              onChange={handleChange}
              min="1900"
              max="2025"
              required
            />
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <FormField
              label="Price"
              name="price"
              type="number"
              placeholder="Enter price"
              value={form.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
            
            <FormField
              label="Stock Quantity"
              name="stock_quantity"
              type="number"
              placeholder="Enter stock quantity"
              value={form.stock_quantity}
              onChange={handleChange}
              min="0"
              required
            />
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
                Genre
              </label>
              <select 
                name="genre_id" 
                value={form.genre_id}
                onChange={handleChange}
                required
              >
                <option value="">Select a genre</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
                Description (Optional)
              </label>
              <textarea
                name="description"
                placeholder="Enter book description"
                value={form.description}
                onChange={handleChange}
                style={{ 
                  height: '120px', 
                  resize: 'vertical',
                }}
              />
            </div>
          </div>

          {/* Full Width Actions */}
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button 
              type="button" 
              onClick={() => navigate("/")}
              className="secondary"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              style={{
                minWidth: '140px'
              }}
            >
              {loading ? (
                <div className="loading">Adding</div>
              ) : (
                "Add Book"
              )}
            </button>
          </div>
        </form>

        {/* Messages */}
        {error && (
          <div style={{
            background: "rgba(239, 68, 68, 0.1)",
            color: "#ef4444",
            padding: "1rem",
            borderRadius: "8px",
            marginTop: "1rem",
            border: "1px solid rgba(239, 68, 68, 0.3)",
          }}>
            {error}
          </div>
        )}
        
        {success && (
          <div style={{
            background: "rgba(16, 185, 129, 0.1)",
            color: "#10b981",
            padding: "1rem",
            borderRadius: "8px",
            marginTop: "1rem",
            border: "1px solid rgba(16, 185, 129, 0.3)",
          }}>
            {success}
          </div>
        )}
      </div>
    </div>
  );
}

// Form Field Component
function FormField({ 
  label, 
  name, 
  type, 
  placeholder, 
  value, 
  onChange, 
  required,
  min,
  max,
  step
}: {
  label: string;
  name: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  min?: string;
  max?: string;
  step?: string;
}) {
  return (
    <div>
      <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
        {label}
      </label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        min={min}
        max={max}
        step={step}
      />
    </div>
  );
}