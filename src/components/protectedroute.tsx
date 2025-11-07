import React, { useContext, useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authcontext";

interface ProtectedProps {
  children: React.ReactElement;
}

export default function ProtectedRoute({ children }: ProtectedProps) {
  const { token } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (token && location.pathname === "/login") {
      navigate("/");
    }
  }, [token, location, navigate]);

  if (!token && location.pathname !== "/login") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
