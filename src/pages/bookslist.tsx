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
        setError("Invalid book data");
      }
    } catch (err: any) {
      console.error("Fetch error:", err);
      setError(err.response?.data?.message || "Failed to load books");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [token, search, orderByTitle, orderByPublishDate, page]);

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;
    try {
      await api.delete(`/books/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Book deleted successfully");
      fetchBooks();
    } catch (err: any) {
      console.error("Delete error:", err);
      alert(err.response?.data?.message || "Failed to delete book");
    }
  };

  if (loading) return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading">
          <h3 style={{ color: '#dc2626' }}>Loading Books</h3>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p style={{ color: "#ef4444", fontSize: '1.1em' }}>{error}</p>
        <button onClick={() => navigate("/")} style={{ marginTop: '1rem' }}>
          Return Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="container">
      {/* Header Section */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ 
              background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0 
            }}>
              Book Collection
            </h1>
            <p style={{ color: '#9ca3af', margin: '0.5rem 0 0 0' }}>
              Manage your book inventory
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate("/books/add")}
            >
              Add New Book
            </button>
            <button
              onClick={() => navigate("/transactions")}
              className="secondary"
            >
              View Transactions
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter Section */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '1rem', alignItems: 'end' }}>
          {/* Search */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
              Search Books
            </label>
            <input
              placeholder="Search by title, author, or publisher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Sort Title */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
              Sort Title
            </label>
            <select
              value={orderByTitle}
              onChange={(e) => setOrderByTitle(e.target.value as "asc" | "desc")}
              style={{ minWidth: '120px' }}
            >
              <option value="asc">A → Z</option>
              <option value="desc">Z → A</option>
            </select>
          </div>

          {/* Sort Year */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
              Sort Year
            </label>
            <select
              value={orderByPublishDate}
              onChange={(e) => setOrderByPublishDate(e.target.value as "asc" | "desc")}
              style={{ minWidth: '140px' }}
            >
              <option value="asc">Oldest First</option>
              <option value="desc">Newest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Books Grid */}
      {books.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3 style={{ color: '#9ca3af' }}>No Books Found</h3>
          <p style={{ color: '#6b7280' }}>
            {search ? 'Try adjusting your search terms' : 'Get started by adding your first book'}
          </p>
          {search && (
            <button 
              onClick={() => setSearch('')}
              style={{ marginTop: '1rem' }}
              className="secondary"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <>
          <div style={{ 
            display: 'grid', 
            gap: '1.5rem',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))'
          }}>
            {books.map((book) => (
              <div key={book.id} className="card">
                {/* Book Header */}
                <div
                  onClick={() => navigate(`/books/${book.id}`)}
                  style={{ 
                    cursor: 'pointer',
                    marginBottom: '1rem'
                  }}
                >
                  <h3 style={{ 
                    margin: '0 0 0.5rem 0',
                    color: '#ffffff',
                    fontSize: '1.3em',
                    lineHeight: '1.4'
                  }}>
                    {book.title}
                  </h3>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <BookDetailItem label="Author" value={book.writer} />
                    <BookDetailItem label="Publisher" value={book.publisher} />
                    <BookDetailItem label="Year" value={book.publication_year.toString()} />
                    <BookDetailItem label="Genre" value={book.genre || "No Genre"} />
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      <span style={{ 
                        color: "#10b981", 
                        fontWeight: "bold",
                        fontSize: "1.1em"
                      }}>
                        Rp {book.price.toLocaleString()}
                      </span>
                      <span className={`badge ${book.stock_quantity > 0 ? 'badge-success' : 'badge-error'}`}>
                        {book.stock_quantity > 0 ? `${book.stock_quantity} in stock` : 'Out of stock'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ 
                  display: "flex", 
                  gap: "0.5rem",
                  borderTop: "1px solid #374151",
                  paddingTop: "1rem"
                }}>
                  <button
                    onClick={() => navigate(`/books/edit/${book.id}`)}
                    className="secondary"
                    style={{ flex: 1 }}
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(book.id)}
                    style={{ flex: 1 }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="card" style={{ marginTop: '2rem', textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem' }}>
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page <= 1}
                  className="secondary"
                >
                  Previous
                </button>
                
                <span style={{ 
                  fontWeight: "600",
                  color: "#d1d5db",
                  minWidth: '100px'
                }}>
                  Page {page} of {totalPages}
                </span>
                
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page >= totalPages}
                  className="secondary"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Helper Component for Book Details
function BookDetailItem({ 
  label, 
  value 
}: { 
  label: string; 
  value: string;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.95em' }}>
      <span style={{ color: '#9ca3af', minWidth: '70px' }}>{label}:</span>
      <span style={{ color: '#d1d5db', fontWeight: '500' }}>{value}</span>
    </div>
  );
}