import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Book {
  id: string;
  title: string;
  price: number;
  stock_quantity: number;
}

export default function TransactionCreate() {
  const { token } = useContext(AuthContext);
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedBook, setSelectedBook] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [booksLoading, setBooksLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch all books
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await api.get("/books", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.data.success && Array.isArray(res.data.data)) {
          setBooks(res.data.data.filter((book: Book) => book.stock_quantity > 0));
        } else {
          setError("Failed to load books list");
        }
      } catch (err: any) {
        console.error("Fetch books error:", err.response?.data || err.message);
        setError("Failed to load books list");
      } finally {
        setBooksLoading(false);
      }
    };

    fetchBooks();
  }, [token]);

  // Submit transaction to backend
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook) return setError("Please select a book first!");

    setLoading(true);
    setError("");

    try {
      const body = {
        items: [{ book_id: selectedBook, quantity }],
      };

      const res = await api.post(
        "/transactions",
        body,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data.success) {
        alert("Transaction created successfully!");
        navigate("/transactions");
      } else {
        setError(res.data.message || "Failed to create transaction");
      }
    } catch (err: any) {
      console.error("Transaction error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to create transaction");
    } finally {
      setLoading(false);
    }
  };

  const selectedBookData = books.find(book => book.id === selectedBook);
  const totalPrice = selectedBookData ? selectedBookData.price * quantity : 0;
  const maxQuantity = selectedBookData ? selectedBookData.stock_quantity : 1;

  return (
    <div className="container">
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => navigate("/transactions")}
          className="secondary"
          style={{ marginBottom: '1rem' }}
        >
          Back to Transactions
        </button>
        
        <div className="card">
          <h1 style={{ 
            margin: "0 0 0.5rem 0",
            background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Create New Transaction
          </h1>
          <p style={{ color: '#9ca3af', margin: 0 }}>
            Select a book and quantity to complete purchase
          </p>
        </div>
      </div>

      {/* Transaction Form */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        {/* Form Section */}
        <div className="card">
          <h3 style={{ color: '#ffffff', marginBottom: '1.5rem' }}>Order Details</h3>
          
          {booksLoading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <div className="loading">
                <p style={{ color: '#dc2626' }}>Loading available books</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {/* Book Selection */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
                  Select Book
                </label>
                <select
                  value={selectedBook}
                  onChange={(e) => {
                    setSelectedBook(e.target.value);
                    setQuantity(1);
                  }}
                  required
                >
                  <option value="">Choose a Book</option>
                  {books.map((book) => (
                    <option key={book.id} value={book.id}>
                      {book.title} - Rp {book.price.toLocaleString()} ({book.stock_quantity} available)
                    </option>
                  ))}
                </select>
                {books.length === 0 && (
                  <p style={{ color: '#ef4444', margin: '0.5rem 0 0 0', fontSize: '0.9em' }}>
                    No books available for purchase
                  </p>
                )}
              </div>

              {/* Quantity */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
                  Quantity
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(maxQuantity, Number(e.target.value))))}
                    min="1"
                    max={maxQuantity}
                    disabled={!selectedBook}
                  />
                  {selectedBook && (
                    <span style={{ color: '#9ca3af', fontSize: '0.9em', minWidth: '120px' }}>
                      Max: {maxQuantity}
                    </span>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !selectedBook || books.length === 0}
                style={{
                  marginTop: '1rem'
                }}
              >
                {loading ? (
                  <div className="loading">Processing</div>
                ) : (
                  "Complete Purchase"
                )}
              </button>

              {error && (
                <div style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  color: "#ef4444",
                  padding: "1rem",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                }}>
                  {error}
                </div>
              )}
            </form>
          )}
        </div>

        {/* Order Summary */}
        <div className="card">
          <h3 style={{ color: '#ffffff', marginBottom: '1.5rem' }}>Order Summary</h3>
          
          {selectedBookData ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <SummaryItem label="Book" value={selectedBookData.title} />
              <SummaryItem label="Price per Unit" value={`Rp ${selectedBookData.price.toLocaleString()}`} />
              <SummaryItem label="Quantity" value={quantity.toString()} />
              <SummaryItem label="Available Stock" value={selectedBookData.stock_quantity.toString()} />
              
              <div style={{ 
                borderTop: '1px solid #374151', 
                borderBottom: '1px solid #374151',
                padding: '1rem 0',
                margin: '1rem 0'
              }}>
                <SummaryItem 
                  label="Total Amount" 
                  value={`Rp ${totalPrice.toLocaleString()}`}
                  large
                />
              </div>

              {/* Stock Warning */}
              {quantity > selectedBookData.stock_quantity && (
                <div style={{
                  background: 'rgba(245, 158, 11, 0.1)',
                  color: '#f59e0b',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(245, 158, 11, 0.3)',
                  textAlign: 'center'
                }}>
                  Quantity exceeds available stock!
                </div>
              )}

              {/* Success Message */}
              {quantity <= selectedBookData.stock_quantity && quantity > 0 && (
                <div style={{
                  background: 'rgba(16, 185, 129, 0.1)',
                  color: '#10b981',
                  padding: '1rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  textAlign: 'center'
                }}>
                  Ready to purchase
                </div>
              )}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
              <p>Select a book to see order summary</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Summary Item Component
function SummaryItem({ label, value, large }: { label: string; value: string; large?: boolean }) {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      padding: '0.5rem 0'
    }}>
      <span style={{ color: '#9ca3af', fontWeight: '500' }}>{label}:</span>
      <span style={{ 
        color: large ? '#10b981' : '#ffffff', 
        fontWeight: large ? 'bold' : '600',
        fontSize: large ? '1.2em' : '1em'
      }}>
        {value}
      </span>
    </div>
  );
}