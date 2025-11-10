import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import Register from "./pages/register";
import BooksList from "./pages/bookslist";
import BookDetail from "./pages/bookdetail";
import AddBook from "./pages/addbook";
import EditBook from "./pages/editbook";
import TransactionsList from "./pages/transactionlist";
import TransactionDetail from "./pages/transactiondetail";
import TransactionCreate from "./pages/transactioncreate";
import TransactionStats from "./pages/transactionstats";
import ProtectedRoute from "./components/protectedroute";
import Navbar from "./components/navbar";
import type { ReactNode } from "react";

// Layout component for protected routes with navbar
const ProtectedLayout = ({ children }: { children: ReactNode }) => (
  <>
    <Navbar />
    {children}
  </>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* 📚 Buku */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <BooksList />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/books/:id"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <BookDetail />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/books/add"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <AddBook />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/books/edit/:id"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <EditBook />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        {/* 💳 Transaksi */}
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <TransactionsList />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions/add"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <TransactionCreate />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions/statistics"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <TransactionStats />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions/:id"
          element={
            <ProtectedRoute>
              <ProtectedLayout>
                <TransactionDetail />
              </ProtectedLayout>
            </ProtectedRoute>
          }
        />

        {/* 🔐 Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;