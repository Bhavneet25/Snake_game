import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import CompanyChat from "./pages/CompanyChat";

// Component to protect routes requiring authentication
function ProtectedRoute({ children }: { children: React.ReactNode }): any {
  const { token } = useAuth();
  return token ? children : <Navigate to="/login" replace />;
}

// Component to redirect authenticated users away from auth routes
function PublicRoute({ children }: { children: React.ReactNode }): any {
  const { token } = useAuth();
  return !token ? children : <Navigate to="/dashboard" replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/chat/:companyId"
          element={
            <ProtectedRoute>
              <CompanyChat />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
