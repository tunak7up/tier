import { Link } from "react-router-dom";
import { LogIn } from "lucide-react";
import { useAuth } from "../auth-context";
import "./SiteFooter.css";

const footerLinks = [
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact Us" },
  { to: "/privacy-policy", label: "Privacy Policy" },
];

export default function SiteFooter() {
  const { session } = useAuth();

  return (
    <footer className="site-footer">
      <div className="site-footer-content">
        <Link className="footer-brand" to="/" aria-label="Ark Re:Code Tier List">
          Ark Re:Code Tier List
        </Link>
        <nav className="footer-links" aria-label="Footer navigation">
          {footerLinks.map(({ to, label }) => (
            <Link key={to} to={to} className="footer-link">
              {label}
            </Link>
          ))}
        </nav>
        {!session && (
          <Link className="footer-login-link" to="/login" aria-label="Login">
            <LogIn size={12} aria-hidden="true" />
            <span className="footer-login-text">Login</span>
          </Link>
        )}
      </div>
    </footer>
  );
}
