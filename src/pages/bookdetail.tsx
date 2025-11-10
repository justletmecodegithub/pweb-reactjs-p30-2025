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
        setError(err.response?.data?.message || "Failed to load book details");
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id, token]);

  if (loading) return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading">
          <h3 style={{ color: '#dc2626' }}>Loading Book Details</h3>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p style={{ color: "#ef4444", fontSize: '1.1em' }}>{error}</p>
        <button onClick={() => navigate("/")} style={{ marginTop: '1rem' }}>
          Back to Books
        </button>
      </div>
    </div>
  );

  if (!book) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p>Book not found.</p>
        <button onClick={() => navigate("/")}>Back to Books</button>
      </div>
    </div>
  );

  return (
    <div className="container">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => navigate(-1)}
          className="secondary"
          style={{ marginBottom: '1rem' }}
        >
          Back
        </button>
        
        <div className="card">
          <h1 style={{ 
            margin: "0 0 1rem 0",
            background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontSize: '2.5em',
            lineHeight: '1.2'
          }}>
            {book.title}
          </h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <span className={`badge ${book.stock_quantity > 0 ? 'badge-success' : 'badge-error'}`}>
              {book.stock_quantity > 0 ? `${book.stock_quantity} Available` : 'Out of Stock'}
            </span>
            
            <span className="badge badge-info" style={{ fontSize: '1.1em' }}>
              Rp {book.price.toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Book Details */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Main Content */}
        <div className="card">
          <h2 style={{ 
            color: '#ffffff',
            marginBottom: '1.5rem',
            borderBottom: '1px solid #374151',
            paddingBottom: '0.5rem'
          }}>
            Book Information
          </h2>
          
          <div style={{ display: 'grid', gap: '1.5rem' }}>
            <DetailSection title="Author" value={book.writer} />
            <DetailSection title="Publisher" value={book.publisher} />
            <DetailSection title="Publication Year" value={book.publication_year.toString()} />
            <DetailSection title="Genre" value={book.genre || "No Genre Specified"} />
            
            {book.description && (
              <div>
                <h3 style={{ color: '#d1d5db', marginBottom: '0.5rem' }}>
                  Description
                </h3>
                <p style={{ 
                  lineHeight: '1.6',
                  color: '#9ca3af',
                  background: '#1f2937',
                  padding: '1rem',
                  borderRadius: '8px',
                  margin: 0
                }}>
                  {book.description}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Actions */}
        <div>
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ color: '#ffffff', marginBottom: '1rem' }}>Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button
                onClick={() => navigate(`/books/edit/${book.id}`)}
                className="secondary"
              >
                Edit Book
              </button>
              
              <button
                onClick={() => navigate("/transactions/add")}
              >
                Buy This Book
              </button>
              
              <button
                onClick={() => navigate("/")}
                className="secondary"
              >
                All Books
              </button>
            </div>
          </div>

          {/* Book Stats */}
          <div className="card">
            <h3 style={{ color: '#ffffff', marginBottom: '1rem' }}>Book Stats</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <StatItem label="Price" value={`Rp ${book.price.toLocaleString()}`} />
              <StatItem label="Stock" value={book.stock_quantity.toString()} />
              <StatItem label="Year" value={book.publication_year.toString()} />
              <StatItem label="Status" value={book.stock_quantity > 0 ? "Available" : "Out of Stock"} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function DetailSection({ title, value }: { title: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
      <div style={{ flex: 1 }}>
        <h3 style={{ color: '#d1d5db', margin: '0 0 0.5rem 0', fontSize: '1.1em' }}>{title}</h3>
        <p style={{ color: '#ffffff', margin: 0, fontSize: '1em', fontWeight: '500' }}>{value}</p>
      </div>
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: '0.75rem',
      background: '#1f2937',
      borderRadius: '8px'
    }}>
      <span style={{ color: '#9ca3af', fontWeight: '500' }}>{label}:</span>
      <span style={{ color: '#ffffff', fontWeight: '600' }}>{value}</span>
    </div>
  );
}