import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Item {
  id: string;
  book: { 
    title: string; 
    price: number;
    writer?: string;
  };
  quantity: number;
}

interface Transaction {
  id: string;
  user: { username: string; email?: string };
  created_at: string;
  items: Item[];
  total_amount?: number;
}

export default function TransactionDetail() {
  const { id } = useParams();
  const { token } = useContext(AuthContext);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/transactions/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) {
          setTransaction(res.data.data);
        } else {
          setError("Failed to load transaction details");
        }
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load transaction details");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id, token]);

  if (loading) return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading">
          <h3 style={{ color: '#dc2626' }}>Loading Transaction Details</h3>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p style={{ color: "#ef4444", fontSize: '1.1em' }}>{error}</p>
        <button onClick={() => navigate("/transactions")} style={{ marginTop: '1rem' }}>
          Back to Transactions
        </button>
      </div>
    </div>
  );

  if (!transaction) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p>Transaction not found.</p>
        <button onClick={() => navigate("/transactions")}>Back to Transactions</button>
      </div>
    </div>
  );

  const total = transaction.total_amount || 
    transaction.items.reduce((sum, item) => sum + (item.book.price * item.quantity), 0);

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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 style={{ 
                margin: "0 0 0.5rem 0",
                background: 'linear-gradient(135deg, #ffffff 0%, #dc2626 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                Transaction Details
              </h1>
              <p style={{ color: '#9ca3af', margin: 0 }}>
                Order # {transaction.id}
              </p>
            </div>
            
            <div style={{ textAlign: 'right' }}>
              <div style={{ 
                color: "#10b981", 
                fontWeight: "bold",
                fontSize: "1.5em",
                marginBottom: '0.5rem'
              }}>
                Rp {total.toLocaleString()}
              </div>
              <div style={{ color: '#9ca3af', fontSize: '0.9em' }}>
                {new Date(transaction.created_at).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
        {/* Order Items */}
        <div className="card">
          <h3 style={{ 
            color: '#ffffff',
            marginBottom: '1.5rem',
          }}>
            Order Items ({transaction.items.length})
          </h3>
          
          {transaction.items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
              <p>No items in this transaction</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {transaction.items.map((item, index) => (
                <div key={item.id} style={{ 
                  display: 'flex', 
                  alignItems: 'center',
                  gap: '1rem',
                  padding: '1rem',
                  background: '#1f2937',
                  borderRadius: '8px',
                  border: '1px solid #374151'
                }}>
                  <div style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
                    color: 'white',
                    width: '40px',
                    height: '40px',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: '0.9em'
                  }}>
                    {index + 1}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <h4 style={{ 
                      margin: '0 0 0.25rem 0',
                      color: '#ffffff',
                      fontSize: '1.1em'
                    }}>
                      {item.book.title}
                    </h4>
                    {item.book.writer && (
                      <p style={{ 
                        margin: 0,
                        color: '#9ca3af',
                        fontSize: '0.9em'
                      }}>
                        by {item.book.writer}
                      </p>
                    )}
                  </div>
                  
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ color: '#9ca3af' }}>
                        {item.quantity} × Rp {item.book.price.toLocaleString()}
                      </span>
                      <span style={{ 
                        fontWeight: '600',
                        color: '#ffffff',
                        minWidth: '120px',
                        textAlign: 'right'
                      }}>
                        Rp {(item.book.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div>
          {/* Customer Info */}
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <h3 style={{ 
              color: '#ffffff',
              marginBottom: '1rem',
            }}>
              Customer Info
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <InfoItem label="Username" value={transaction.user.username} />
              {transaction.user.email && (
                <InfoItem label="Email" value={transaction.user.email} />
              )}
              <InfoItem 
                label="Order Date" 
                value={new Date(transaction.created_at).toLocaleDateString()} 
              />
              <InfoItem 
                label="Order Time" 
                value={new Date(transaction.created_at).toLocaleTimeString()} 
              />
            </div>
          </div>

          {/* Order Total */}
          <div className="card">
            <h3 style={{ 
              color: '#ffffff',
              marginBottom: '1rem',
            }}>
              Order Total
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.75rem',
                background: 'rgba(16, 185, 129, 0.1)',
                borderRadius: '8px',
                border: '1px solid rgba(16, 185, 129, 0.3)'
              }}>
                <span style={{ fontWeight: '600', color: '#10b981' }}>Total Amount:</span>
                <span style={{ 
                  fontWeight: 'bold',
                  color: '#10b981',
                  fontSize: '1.2em'
                }}>
                  Rp {total.toLocaleString()}
                </span>
              </div>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0'
              }}>
                <span style={{ color: '#9ca3af' }}>Items:</span>
                <span style={{ fontWeight: '500', color: '#ffffff' }}>{transaction.items.length}</span>
              </div>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem 0'
              }}>
                <span style={{ color: '#9ca3af' }}>Transaction ID:</span>
                <span style={{ 
                  fontSize: '0.8em',
                  background: '#374151',
                  padding: '0.3rem 0.6rem',
                  borderRadius: '4px',
                  fontFamily: 'monospace',
                  color: '#d1d5db'
                }}>
                  {transaction.id.slice(-8)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper Components
function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0.5rem',
      background: '#1f2937',
      borderRadius: '6px'
    }}>
      <span style={{ color: '#9ca3af', fontSize: '0.9em' }}>{label}:</span>
      <span style={{ fontWeight: '500', color: '#ffffff' }}>{value}</span>
    </div>
  );
}