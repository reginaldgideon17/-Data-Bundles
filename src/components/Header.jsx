import { useState } from "react";
import Brand from "./Brand.jsx";
import { mainLinks } from "../data/site.js";

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";

  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
          <span className="menu-icon">{menuOpen ? "×" : "☰"}</span>
        </button>
        <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          {mainLinks.map(([label, path]) => (
            <a
              key={path}
              href={path}
              aria-current={currentPath === path ? "page" : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export default Header;
