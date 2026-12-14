import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronRight,
  PanelLeftOpen,
  Plus,
  User,
  LogOut,
} from "lucide-react";
import { navigationLinks } from "../data/navigation";
import Button from "./ui/Button";
import Container from "./ui/Container";

export default function Layout({ onLogout, currentUser }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const sidebarRef = useRef(null);
  const wasMenuOpen = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  const visibleLinks = navigationLinks.filter(
    (page) => currentUser?.is_admin || !page.adminOnly,
  );
  const current =
    visibleLinks.find((page) => page.to === location.pathname) ||
    visibleLinks[0];
  const today = new Date().toLocaleDateString("es-MX", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  useEffect(() => {
    if (mobileOpen) {
      sidebarRef.current?.querySelector("a")?.focus();
    } else if (wasMenuOpen.current) {
      menuButtonRef.current?.focus();
    }
    wasMenuOpen.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        return;
      }
      if (event.key !== "Tab") return;

      const links = sidebarRef.current?.querySelectorAll("a[href]");
      if (!links?.length) return;
      const firstLink = links[0];
      const lastLink = links[links.length - 1];
      if (event.shiftKey && document.activeElement === firstLink) {
        event.preventDefault();
        lastLink.focus();
      } else if (!event.shiftKey && document.activeElement === lastLink) {
        event.preventDefault();
        firstLink.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Cerrar menú de navegación"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        ref={sidebarRef}
        id="primary-navigation"
        className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}
        aria-label="Navegación principal"
      >
        <div className="brand">
          <div className="brand-icon">
            <img
              src="/engrane_logo-44.png"
              alt="GEARDGOLD"
              className="brand-icon-image"
              width="44"
              height="44"
            />
          </div>
          <div>
            <strong>
              GEARD<span>GOLD</span>
            </strong>
            <small>Panel de administración</small>
          </div>
        </div>
        <p className="sidebar-title">MENÚ PRINCIPAL</p>
        <nav className="sidebar-nav" aria-label="Secciones de la empresa">
          {visibleLinks.map(({ to, name, icon: Icon }) => (
            <NavLink
              key={to}
              end={to === "/"}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `nav-item ${isActive ? "nav-active" : ""}`
              }
            >
              <Icon size={19} strokeWidth={1.9} />
              <span>{name}</span>
              {location.pathname === to && (
                <ChevronRight size={15} className="nav-arrow" />
              )}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-badge">
            <div className="workspace-avatar">
              <User />
            </div>
            <div>
              <strong>Cerrar Sesión</strong>
              {/* <small>Espacio de trabajo</small> */}
            </div>
            <button
              type="button"
              className="icon-button sidebar-logout"
              onClick={onLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              ref={menuButtonRef}
              type="button"
              className="icon-button mobile-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={mobileOpen}
              aria-controls="primary-navigation"
            >
              <PanelLeftOpen size={22} />
            </button>
            <div className="breadcrumb">
              <span>Administración</span>
              <ChevronRight size={15} aria-hidden="true" />
              <strong>{current.name}</strong>
            </div>
          </div>
          <div className="topbar-right">
            <div className="today">
              <CalendarDays size={16} />
              <span>{today}</span>
            </div>
            <Button
              className="topbar-new"
              onClick={() => navigate("/ventas")}
            >
              <Plus size={17} />
              Registrar venta
            </Button>
          </div>
        </header>
        <Container
          as="main"
          className="page-content"
          key={location.pathname}
          id="main-content"
        >
          <Outlet context={{ currentUser }} />
        </Container>
      </div>
    </div>
  );
}
