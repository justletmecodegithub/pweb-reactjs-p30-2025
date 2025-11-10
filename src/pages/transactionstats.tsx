import { useEffect, useState, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "../context/authcontext";

interface Stats {
  total_transactions: number;
  average_transaction_amount: number;
  most_book_sales_genre: string;
  fewest_book_sales_genre: string;
  total_revenue?: number;
  books_sold?: number;
}

export default function TransactionStats() {
  const { token } = useContext(AuthContext);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/transactions/statistics", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.success) setStats(res.data.data);
        else setError("Failed to load statistics");
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load statistics");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [token]);

  if (loading) return (
    <div className="container">
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading">
          <h3 style={{ color: '#dc2626' }}>Loading Statistics</h3>
        </div>
      </div>
    </div>
  );

  if (error) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p style={{ color: "#ef4444", fontSize: '1.1em' }}>{error}</p>
      </div>
    </div>
  );

  if (!stats) return (
    <div className="container">
      <div className="card" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <p>No statistics data available.</p>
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
              Sales Statistics
            </h1>
            <p style={{ color: '#9ca3af', margin: '0.5rem 0 0 0' }}>
              Overview of your bookstore performance
            </p>
          </div>
          
          <button
            onClick={() => window.location.reload()}
            className="secondary"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics Grid */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <StatCard
          title="Total Transactions"
          value={stats.total_transactions.toString()}
          color="#3b82f6"
        />
        
        <StatCard
          title="Avg. Books per Transaction"
          value={stats.average_transaction_amount?.toFixed(1) || "0"}
          color="#10b981"
        />
        
        <StatCard
          title="Total Revenue"
          value={`Rp ${((stats.total_revenue || 0)).toLocaleString()}`}
          color="#f59e0b"
        />
        
        <StatCard
          title="Books Sold"
          value={(stats.books_sold || 0).toString()}
          color="#8b5cf6"
        />
      </div>

      {/* Genre Performance */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ 
            color: '#ffffff',
            marginBottom: '1rem',
          }}>
            Most Popular Genre
          </h3>
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)',
            padding: '1.5rem',
            borderRadius: '12px',
            textAlign: 'center',
            border: '1px solid rgba(16, 185, 129, 0.2)'
          }}>
            <h4 style={{ 
              color: '#10b981',
              margin: '0 0 0.5rem 0',
              fontSize: '1.3em'
            }}>
              {stats.most_book_sales_genre || "N/A"}
            </h4>
            <p style={{ color: '#9ca3af', margin: 0 }}>
              Highest selling category
            </p>
          </div>
        </div>

        <div className="card">
          <h3 style={{ 
            color: '#ffffff',
            marginBottom: '1rem',
          }}>
            Least Popular Genre
          </h3>
          <div style={{ 
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
            padding: '1.5rem',
            borderRadius: '12px',
            textAlign: 'center',
            border: '1px solid rgba(239, 68, 68, 0.2)'
          }}>
            <h4 style={{ 
              color: '#ef4444',
              margin: '0 0 0.5rem 0',
              fontSize: '1.3em'
            }}>
              {stats.fewest_book_sales_genre || "N/A"}
            </h4>
            <p style={{ color: '#9ca3af', margin: 0 }}>
              Lowest selling category
            </p>
          </div>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ 
          color: '#ffffff',
          marginBottom: '1rem',
        }}>
          Performance Summary
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <SummaryItem label="Transaction Volume" value={stats.total_transactions} />
          <SummaryItem label="Average Sale" value={`Rp ${(stats.average_transaction_amount || 0).toLocaleString()}`} />
          <SummaryItem label="Top Genre" value={stats.most_book_sales_genre || "N/A"} />
          <SummaryItem label="Needs Attention" value={stats.fewest_book_sales_genre || "N/A"} />
        </div>
      </div>
    </div>
  );
}

// Stat Card Component
function StatCard({ title, value, color }: { title: string; value: string; color: string }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <div style={{ 
          background: `linear-gradient(135deg, ${color}20 0%, ${color}10 100%)`,
          border: `1px solid ${color}30`,
          padding: '1rem',
          borderRadius: '12px',
          minWidth: '60px',
          minHeight: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            background: color
          }}></div>
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ color: '#9ca3af', margin: '0 0 0.5rem 0', fontSize: '0.95em', fontWeight: '600' }}>
            {title}
          </h3>
          <div style={{ color, fontSize: '1.8em', fontWeight: 'bold', lineHeight: '1' }}>
            {value}
          </div>
        </div>
      </div>
    </div>
  );
}

// Summary Item Component
function SummaryItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div style={{ 
      textAlign: 'center',
      padding: '1rem',
      background: '#1f2937',
      borderRadius: '8px',
      border: '1px solid #374151'
    }}>
      <div style={{ color: '#9ca3af', fontSize: '0.9em', fontWeight: '600', marginBottom: '0.5rem' }}>
        {label}
      </div>
      <div style={{ color: '#ffffff', fontSize: '1.1em', fontWeight: 'bold' }}>
        {value}
      </div>
    </div>
  );
}