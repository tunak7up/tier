import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { ArrowRight, LogIn, LogOut } from "lucide-react";
import { AuthProvider } from "./auth";
import { useAuth } from "./auth-context";
import { WEB_TITLE } from "./constants";
import CharacterCreatePage from "./pages/CharacterCreatePage";
import CharacterDetailPage from "./pages/CharacterDetailPage";
import CharactersPage from "./pages/CharactersPage";
import LoginPage from "./pages/LoginPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import TierListPage from "./pages/TierListPage";
import TeamsPage from "./pages/TeamsPage";
import {
  TeamsScrollRestorationContext,
  TierListScrollRestorationContext,
} from "./scroll-restoration-context";
import "./App.css";

function ScrollToTop({ children }) {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  const previousPathname = useRef(null);
  const [restoringTierListScroll, setRestoringTierListScroll] = useState(false);
  const [restoringTeamsScroll, setRestoringTeamsScroll] = useState(false);

  useLayoutEffect(() => {
    window.history.scrollRestoration = "manual";
    return () => {
      window.history.scrollRestoration = "auto";
    };
  }, []);

  useLayoutEffect(() => {
    const path = pathname.replace(/\/+$/, "") || "/";
    const previousPath = previousPathname.current;
    const isReturningToTierList =
      path === "/" &&
      navigationType === "POP" &&
      /^\/characters\/[^/]+$/.test(previousPath ?? "");
    const isReturningToTeams =
      path === "/teams" &&
      navigationType === "POP" &&
      /^\/characters\/[^/]+$/.test(previousPath ?? "");

    setRestoringTierListScroll(isReturningToTierList);
    setRestoringTeamsScroll(isReturningToTeams);
    if (!isReturningToTierList && !isReturningToTeams) window.scrollTo(0, 0);
    previousPathname.current = path;
  }, [pathname, navigationType]);

  return (
    <TierListScrollRestorationContext.Provider
      value={restoringTierListScroll}
    >
      <TeamsScrollRestorationContext.Provider value={restoringTeamsScroll}>
        {children}
      </TeamsScrollRestorationContext.Provider>
    </TierListScrollRestorationContext.Provider>
  );
}

function AdminOnly() {
  const { session } = useAuth();
  const location = useLocation();

  if (session?.role !== "Admin") {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

function SiteLayout() {
  const { session, logout } = useAuth();

  return (
    <div className="app-shell min-h-screen flex flex-col">
      <header className="site-header">
        <Link
          className="brand"
          to="/"
          aria-label="Ark Re:Code home"
          onClick={() => window.scrollTo(0, 0)}
        >
          <picture className="brand-logo-picture">
            <img
              className="brand-logo"
              src="/ArkReCodeLogo-v2.webp"
              alt="ArkRecode"
              width="512"
              height="125"
            />
          </picture>
        </Link>
        <nav className="header-nav" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className="nav-link"
            onClick={() => window.scrollTo(0, 0)}
          >
            Tier list
          </NavLink>
          <NavLink
            to="/characters"
            className="nav-link"
            onClick={() => window.scrollTo(0, 0)}
          >
            Characters
          </NavLink>
          <NavLink
            to="/teams"
            className="nav-link"
            onClick={() => window.scrollTo(0, 0)}
          >
            Teams
          </NavLink>
          {session?.role === "Admin" && (
            <Link to="/admin/characters/new" className="nav-link">
              Add character
            </Link>
          )}
        </nav>
        {!session && (
          <Link className="login-link header-login-link" to="/login">
            <LogIn size={16} /> Login
          </Link>
        )}
        {session && (
          <div className="header-account">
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
        )}
      </header>
      <main className="page-content">
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>
          Ark Re:Code Tier List
        </span>
        {!session && (
          <Link className="footer-login-link" to="/login">
            <LogIn size={13} /> Login
          </Link>
        )}
        <nav className="footer-links" aria-label="Footer navigation">
          <Link to="/privacy-policy" className="footer-link">
            Privacy Policy
          </Link>
          <Link to="/" className="footer-link">
            Back to tier list <ArrowRight size={13} />
          </Link>
        </nav>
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
      "/teams": "Teams",
      "/login": "Login",
      "/privacy-policy": "Privacy Policy",
      "/admin/characters/new": "Add character",
    };
    const pageName = pageNames[path];
    document.title = pageName ? `${pageName} | ${WEB_TITLE}` : WEB_TITLE;
  }, [pathname]);

  return (
    <>
      <ScrollToTop>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<TierListPage />} />
            <Route path="characters" element={<CharactersPage />} />
            <Route path="teams" element={<TeamsPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route
              path="privacy-policy"
              element={<PrivacyPolicyPage />}
            />
            <Route
              path="characters/:characterId"
              element={<CharacterDetailPage />}
            />
            <Route element={<AdminOnly />}>
              <Route
                path="admin/characters/new"
                element={<CharacterCreatePage />}
              />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </ScrollToTop>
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
