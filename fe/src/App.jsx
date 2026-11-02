import { useEffect, useLayoutEffect } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { Activity, ArrowRight, LogIn, LogOut } from "lucide-react";
import { AuthProvider } from "./auth";
import { useAuth } from "./auth-context";
import { WEB_TITLE } from "./constants";
import AdminRatingPage from "./pages/AdminRatingPage";
import CharacterCreatePage from "./pages/CharacterCreatePage";
import CharacterDetailPage from "./pages/CharacterDetailPage";
import CharactersPage from "./pages/CharactersPage";
import LoginPage from "./pages/LoginPage";
import TierListPage from "./pages/TierListPage";
import "./App.css";

function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);

  useLayoutEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    if (path === "/" && navigationType === "POP") return;
    window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}

function AdminOnly() {
  const { session } = useAuth();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

function SiteLayout() {
  const { session, logout } = useAuth();

  return (
    <div className="app-shell min-h-screen flex flex-col">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Ark Re:Code home">
          <img
            className="brand-logo"
            src="/ArkReCodeLogo-v2.webp"
            alt="ArkRecode"
            width="512"
            height="125"
          />
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <Link to="/" className="nav-link">
            Tier list
          </Link>
          <Link to="/characters" className="nav-link">
            Characters
          </Link>
          {session && (
            <>
              <Link to="/admin/ratings" className="nav-link">
                Ratings
              </Link>
              <Link to="/admin/characters/new" className="nav-link">
                Add character
              </Link>
            </>
          )}
        </nav>
        {session ? (
          <div className="header-account">
            <span className="admin-chip">ADMIN</span>
            <span className="account-name">{session.userName}</span>
            <button
              className="icon-button"
              onClick={logout}
              title="Log out"
              aria-label="Log out"
            >
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <Link className="login-link" to="/login">
            <LogIn size={16} /> Login
          </Link>
        )}
      </header>
      <main className="page-content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>
          <Activity size={14} /> Ark ReCode tier list - character rankings
        </span>
        <Link to="/" className="footer-link">
          Back to tier list <ArrowRight size={13} />
        </Link>
      </footer>
    </div>
  );
}

function AppRoutes() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    if (/^\/characters\/[^/]+$/.test(path)) return;

    const pageNames = {
      "/characters": "Characters",
      "/login": "Login",
      "/admin/ratings": "Ratings",
      "/admin/characters/new": "Add character",
    };
    const pageName = pageNames[path];
    document.title = pageName ? `${pageName} | ${WEB_TITLE}` : WEB_TITLE;
  }, [pathname]);

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<TierListPage />} />
          <Route path="characters" element={<CharactersPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route
            path="characters/:characterId"
            element={<CharacterDetailPage />}
          />
          <Route element={<AdminOnly />}>
            <Route path="admin/ratings" element={<AdminRatingPage />} />
            <Route
              path="admin/characters/new"
              element={<CharacterCreatePage />}
            />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
