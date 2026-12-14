import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { brandAssets, navLinks } from "../data/siteData.js";

const pad = (n) => String(n + 1).padStart(2, "0");

// Which link the current route belongs to (case studies count as "Work", etc.)
const activeIndexFor = (pathname) =>
  navLinks.findIndex((link) =>
    link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`)
  );

export default function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const chipRefs = useRef([]);

  const activeIndex = activeIndexFor(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Below lg the links are a swipeable strip: keep the current page's chip in view
  useEffect(() => {
    const chip = chipRefs.current[activeIndex];
    if (chip) chip.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [activeIndex]);

  return (
    <>
      <header
        data-color-scope="navbar"
        className={`fixed inset-x-0 top-0 z-50 border-b transition duration-300 ${
          scrolled
            ? "border-line/[0.14] bg-canvas/[0.78] shadow-premium backdrop-blur-2xl"
            : "border-line/[0.08] bg-canvas/[0.36] backdrop-blur-2xl"
        }`}
      >
        {/* Top row: just the logo and the action — the page links live elsewhere */}
        <div className="container-premium flex h-14 items-center justify-between lg:h-20">
          <Link to="/" className="flex items-center" aria-label="Weboltrix home">
            <img
              data-color-asset="brand"
              src={brandAssets.logoSquare}
              alt="Weboltrix"
              className="h-16 w-auto lg:h-28"
            />
          </Link>

          <Link
            to="/contact"
            className="premium-button-light px-4 py-2 text-xs lg:hidden"
          >
            Get Your Website
          </Link>
          <Link
            to="/contact"
            className="premium-button hidden bg-action-bright text-action-foreground shadow-[0_0_42px_var(--glow-a028)] hover:-translate-y-1 hover:bg-action hover:shadow-[0_0_62px_var(--glow-a038)] lg:inline-flex"
          >
            Get Your Website
          </Link>
        </div>

        {/* Below lg: a swipeable strip of page chips, always visible — no menu to open */}
        <nav
          aria-label="Primary"
          className="flex gap-2 overflow-x-auto border-t border-line/[0.08] px-5 py-2 [scrollbar-width:none] sm:px-6 lg:hidden [&::-webkit-scrollbar]:hidden"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0, var(--mask-solid) 1.25rem, var(--mask-solid) calc(100% - 1.25rem), transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0, var(--mask-solid) 1.25rem, var(--mask-solid) calc(100% - 1.25rem), transparent 100%)",
          }}
        >
          {navLinks.map((link, index) => {
            const isActive = index === activeIndex;
            return (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === "/"}
                ref={(el) => {
                  chipRefs.current[index] = el;
                }}
                className={`flex-none rounded-full border px-4 py-1.5 text-xs font-bold transition-colors duration-300 motion-reduce:transition-none ${
                  isActive
                    ? "border-selection bg-selection text-on-selection"
                    : "border-line/15 text-content/60 active:bg-layer/10"
                }`}
              >
                {link.label}
              </NavLink>
            );
          })}
        </nav>
      </header>

      {/* lg and up: a slim rail on the right edge — numbers at rest, labels when you hover it */}
      <aside
        data-color-scope="navbar-rail"
        className="fixed right-0 top-1/2 z-50 hidden -translate-y-1/2 lg:block"
      >
        <nav
          aria-label="Primary"
          className="group/rail flex w-8 flex-col overflow-hidden rounded-l-2xl border border-r-0 border-line/[0.14] bg-canvas/[0.6] py-2 shadow-premium backdrop-blur-2xl transition-[width] duration-500 ease-out hover:w-52 focus-within:w-52 motion-reduce:transition-none"
        >
          {navLinks.map((link, index) => {
            const isActive = index === activeIndex;
            return (
              <NavLink
                key={link.href}
                to={link.href}
                end={link.href === "/"}
                className="group relative flex h-11 items-center justify-end gap-4 whitespace-nowrap pl-4 pr-2.5"
              >
                <span
                  className={`text-sm font-bold opacity-0 transition duration-300 group-hover/rail:opacity-100 group-focus-within/rail:opacity-100 motion-reduce:transition-none ${
                    isActive ? "text-heading" : "text-content/60 group-hover:text-heading"
                  }`}
                >
                  {link.label}
                </span>
                <span
                  className={`w-3 flex-none text-center text-[0.6rem] font-black tabular-nums transition-colors duration-300 motion-reduce:transition-none ${
                    isActive ? "text-heading" : "text-content/40 group-hover:text-heading"
                  }`}
                >
                  {pad(index)}
                </span>

                {/* Marker on the edge for the current page */}
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-2.5 right-0 w-0.5 origin-center rounded-full bg-signal transition-transform duration-500 motion-reduce:transition-none ${
                    isActive ? "scale-y-100" : "scale-y-0"
                  }`}
                />
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}