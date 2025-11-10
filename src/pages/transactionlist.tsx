import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";
import { useNavigate } from "react-router-dom";

interface Transaction {
  id: string;
  user: { username: string };
  order_items: {
    book: { title: string; price: number };
    quantity: number;
  }[];
  created_at: string;
  total_amount?: number;
}

export default function TransactionList() {
  const { token } = useContext(AuthContext);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "date" | "amount">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get("/transactions", {
          headers: { Authorization: `Bearer ${token}` },
          params: { page, limit: 10 }
        });
        
        if (res.data.success) {
          setTransactions(res.data.data);
          setFilteredTransactions(res.data.data);
          setTotalPages(res.data.meta?.totalPages || 1);
        } else {
          setError("Failed to load transactions");
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load transactions");
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, [token, page]);

  // Search and filter
  useEffect(() => {
    let result = transactions.filter(transaction =>
      transaction.id.toLowerCase().includes(search.toLowerCase()) ||
      transaction.user.username.toLowerCase().includes(search.toLowerCase())
    );

    // Sort
    result.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case "id":
          aValue = a.id;
          bValue = b.id;
          break;
        case "date":
          aValue = new Date(a.created_at).getTime();
          bValue = new Date(b.created_at).getTime();
          break;
        case "amount":
          aValue = a.total_amount || a.order_items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
          bValue = b.total_amount || b.order_items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
          break;
        default:
          return 0;
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTransactions(result);
  }, [transactions, search, sortBy, sortOrder]);

  if (loading) return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading">
          <h3 style={{ color: '#dc2626' }}>Loading Transactions</h3>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container">
      {/* Header */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ 
              background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              margin: 0 
            }}>
              Transactions
            </h1>
            <p style={{ color: '#9ca3af', margin: '0.5rem 0 0 0' }}>
              Manage and view your purchase history
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate("/transactions/add")}
            >
              New Transaction
            </button>
            <button
              onClick={() => navigate("/transactions/statistics")}
              className="secondary"
            >
              View Statistics
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="card" style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: '1rem', alignItems: 'end' }}>
          {/* Search */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
              Search Transactions
            </label>
            <input
              placeholder="Search by ID or username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Sort By */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
              Sort By
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "id" | "date" | "amount")}
              style={{ minWidth: '140px' }}
            >
              <option value="date">Date</option>
              <option value="id">ID</option>
              <option value="amount">Amount</option>
            </select>
          </div>

          {/* Order */}
          <div>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: '#d1d5db' }}>
              Order
            </label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as "asc" | "desc")}
              style={{ minWidth: '120px' }}
            >
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="card" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
          <p style={{ color: "#ef4444", margin: 0, textAlign: 'center' }}>{error}</p>
        </div>
      )}

      {/* Transactions List */}
      {filteredTransactions.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <h3 style={{ color: '#9ca3af' }}>No Transactions Found</h3>
          <p style={{ color: '#6b7280' }}>
            {search ? 'Try adjusting your search terms' : 'Get started by creating your first transaction'}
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {filteredTransactions.map((transaction) => {
              const total = transaction.total_amount || 
                transaction.order_items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);
              
              return (
                <div 
                  key={transaction.id}
                  className="card"
                  style={{ cursor: 'pointer' }}
                  onClick={() => navigate(`/transactions/${transaction.id}`)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                        <strong style={{ color: '#ffffff', fontSize: '1.1em' }}>
                          Transaction #{transaction.id.slice(-8)}
                        </strong>
                        <span className="badge badge-info">
                          {transaction.user.username}
                        </span>
                      </div>
                      <p style={{ 
                        color: '#9ca3af', 
                        margin: 0,
                        fontSize: '0.9em'
                      }}>
                        {new Date(transaction.created_at).toLocaleString()}
                      </p>
                    </div>
                    
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ 
                        color: "#10b981", 
                        fontWeight: "bold",
                        fontSize: "1.2em"
                      }}>
                        Rp {total.toLocaleString()}
                      </div>
                      <div style={{ 
                        color: '#9ca3af',
                        fontSize: '0.9em'
                      }}>
                        {transaction.order_items.length} item(s)
                      </div>
                    </div>
                  </div>
                  
                  <div style={{ borderTop: '1px solid #374151', paddingTop: '1rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {transaction.order_items.map((item, index) => (
                        <div key={index} style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '0.5rem',
                          background: '#1f2937',
                          borderRadius: '6px'
                        }}>
                          <span style={{ fontWeight: '500', color: '#d1d5db' }}>{item.book.title}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <span style={{ color: '#9ca3af' }}>
                              {item.quantity} × Rp {item.book.price.toLocaleString()}
                            </span>
                            <span style={{ 
                              fontWeight: '600',
                              color: '#ffffff',
                              minWidth: '100px',
                              textAlign: 'right'
                            }}>
                              Rp {(item.book.price * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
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