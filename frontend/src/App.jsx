import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Catalog from "./pages/Catalog";
import Sales from "./pages/Sales";
import Expenses from "./pages/Expenses";
import Reports from "./pages/Reports";
import Login from "./pages/Login";
import Users from "./pages/Users";
import { apiGet, apiPost } from "./api";
import { Loading } from "./components/UI";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    apiGet("/auth/me")
      .then((value) => {
        if (active) setUser(value);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = async () => {
    try {
      await apiPost("/auth/logout", {});
    } finally {
      setUser(null);
    }
  };

  if (checking) {
    return (
      <main className="login-page">
        <Loading />
      </main>
    );
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const adminOnly = (element) =>
    user.is_admin ? element : <Navigate to="/clientes" replace />;

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout onLogout={logout} currentUser={user} />}>
          <Route
            index
            element={
              user.is_admin ? <Dashboard /> : <Navigate to="/clientes" replace />
            }
          />
          <Route path="inventario" element={adminOnly(<Catalog kind="products" />)} />
          <Route path="clientes" element={<Catalog kind="customers" />} />
          <Route path="vendedores" element={<Catalog kind="sellers" />} />
          <Route path="ventas" element={<Sales />} />
          <Route path="gastos" element={adminOnly(<Expenses />)} />
          <Route path="reportes" element={adminOnly(<Reports />)} />
          <Route path="usuarios" element={adminOnly(<Users />)} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
