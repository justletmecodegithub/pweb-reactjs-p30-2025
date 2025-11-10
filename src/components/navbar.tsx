import { useContext } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav
      style={{
        background: "rgba(17, 24, 39, 0.8)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid rgba(220, 38, 38, 0.2)",
        padding: "1rem 2rem",
        position: "sticky",
        top: 0,
        zIndex: 1000,
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {/* Logo & Brand */}
        <div style={{ display: "flex", alignItems: "center", gap: "3rem" }}>
          <h1
            style={{
              margin: 0,
              color: "white",
              fontSize: "1.8em",
              fontWeight: "700",
              cursor: "pointer",
              background: "linear-gradient(135deg, #ffffff 0%, #dc2626 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
            onClick={() => navigate("/")}
          >
            BLOODMOON BOOKS
          </h1>

          {/* Navigation Links */}
          <div style={{ display: "flex", gap: "2rem", alignItems: "center" }}>
            <NavLink to="/" active={isActive("/")}>
              Books
            </NavLink>
            <NavLink to="/transactions" active={isActive("/transactions")}>
              Transactions
            </NavLink>
            <NavLink 
              to="/transactions/statistics" 
              active={isActive("/transactions/statistics")}
            >
              Statistics
            </NavLink>
          </div>
        </div>

        {/* User Info & Logout */}
        <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
          {user && (
            <span
              style={{
                color: "#d1d5db",
                fontSize: "0.9em",
                background: "rgba(220, 38, 38, 0.1)",
                padding: "0.5rem 1rem",
                borderRadius: "20px",
                border: "1px solid rgba(220, 38, 38, 0.3)",
              }}
            >
              {user.email}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="secondary"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

// NavLink Component
function NavLink({ 
  to, 
  active, 
  children 
}: { 
  to: string; 
  active: boolean; 
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      style={{
        color: active ? "#dc2626" : "#d1d5db",
        textDecoration: "none",
        padding: "0.5rem 1rem",
        borderRadius: "8px",
        background: active ? "rgba(220, 38, 38, 0.1)" : "transparent",
        border: active ? "1px solid rgba(220, 38, 38, 0.3)" : "1px solid transparent",
        transition: "all 0.3s ease",
        fontWeight: active ? "600" : "400",
        position: "relative",
      }}
      onMouseOver={(e) => {
        if (!active) {
          e.currentTarget.style.background = "rgba(55, 65, 81, 0.3)";
          e.currentTarget.style.color = "#ffffff";
        }
      }}
      onMouseOut={(e) => {
        if (!active) {
          e.currentTarget.style.background = "transparent";
          e.currentTarget.style.color = "#d1d5db";
        }
      }}
    >
      {children}
    </Link>
  );
}