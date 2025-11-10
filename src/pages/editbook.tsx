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
        setMessage("Failed to load book data");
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
        setMessage("Book successfully updated!");
        setTimeout(() => navigate("/"), 1500);
      } else {
        setMessage("Failed to update book");
      }
    } catch (err: any) {
      console.error("Edit error:", err);
      setMessage(err.response?.data?.message || "An error occurred");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading">
          <h3 style={{ color: '#dc2626' }}>Loading Book Data</h3>
        </div>
      </div>
    </div>
  );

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
            Edit Book
          </h1>
          <p style={{ color: '#9ca3af', margin: 0 }}>
            Update the book information below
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
                Description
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
              disabled={saving}
              style={{
                minWidth: '160px'
              }}
            >
              {saving ? (
                <div className="loading">Saving</div>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>

        {/* Message */}
        {message && (
          <div style={{
            background: message.includes("successfully") ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
            color: message.includes("successfully") ? "#10b981" : "#ef4444",
            padding: "1rem",
            borderRadius: "8px",
            marginTop: "1rem",
            border: message.includes("successfully") ? "1px solid rgba(16, 185, 129, 0.3)" : "1px solid rgba(239, 68, 68, 0.3)",
          }}>
            {message}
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