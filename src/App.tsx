import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/login";
import BooksList from "./pages/bookslist";
import ProtectedRoute from "./components/protectedroute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <BooksList />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} /> {/* ❗ login jangan di-protect */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
