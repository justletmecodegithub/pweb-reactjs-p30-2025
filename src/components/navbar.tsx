import { useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 20px",
        backgroundColor: "#2c3e50",
        color: "white",
        marginBottom: 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <h2 style={{ margin: 0 }}>📚 IT Literature Shop</h2>
        <Link to="/" style={{ color: "white", textDecoration: "none" }}>
          Buku
        </Link>
        <Link to="/transactions" style={{ color: "white", textDecoration: "none" }}>
          Transaksi
        </Link>
        <Link to="/transactions/statistics" style={{ color: "white", textDecoration: "none" }}>
          Statistik
        </Link>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
        {user && (
          <span style={{ fontSize: "0.9em" }}>
            👋 Halo, {user.email}
          </span>
        )}
        <button 
          onClick={handleLogout}
          style={{
            padding: "5px 10px",
            backgroundColor: "#e74c3c",
            color: "white",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}