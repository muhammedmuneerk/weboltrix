import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { brandAssets, navLinks } from "../data/siteData.js";

const pad = (n) => String(n + 1).padStart(2, "0");

// Which link the current route belongs to (case studies count as "Work", etc.)
const activeIndexFor = (pathname) =>
  navLinks.findIndex((link) =>
    link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`)
  );

const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

export default function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  const activeIndex = activeIndexFor(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The mobile sheet closes on navigation / Escape and stops the page scrolling behind it
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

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
        {/* A strip of cells: logo | one cell per page | action. Hairlines divide them. */}
        <nav className="container-premium flex h-20 items-stretch">
          <Link
            to="/"
            className="flex items-center pr-4 md:pr-6"
            aria-label="Weboltrix home"
            onClick={() => setOpen(false)}
          >
            <img
              data-color-asset="brand"
              src={brandAssets.logoSquare}
              alt="Weboltrix"
              className="h-20 w-auto lg:h-28"
            />
          </Link>

          <div className="hidden flex-1 md:flex">
            {navLinks.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <NavLink
                  key={link.href}
                  to={link.href}
                  end={link.href === "/"}
                  className="group relative flex flex-1 flex-col justify-between overflow-hidden border-l border-line/10 px-3 py-3 md:last:border-r lg:px-5 lg:last:border-r-0"
                >
                  {/* Fill that rises on hover and stays on the current page */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom bg-layer/[0.07] transition-transform duration-500 ease-out motion-reduce:transition-none ${
                      isActive ? "scale-y-100" : "scale-y-0 group-hover:scale-y-100"
                    }`}
                  />
                  {/* Line along the bottom edge of the current page */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-signal transition-transform duration-500 motion-reduce:transition-none ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />

                  <span className="relative flex items-center justify-between">
                    <span
                      className={`text-[0.6rem] font-black tabular-nums tracking-[0.2em] transition-colors duration-300 motion-reduce:transition-none ${
                        isActive ? "text-content/70" : "text-content/35 group-hover:text-content/70"
                      }`}
                    >
                      {pad(index)}
                    </span>
                    <span
                      aria-hidden="true"
                      className="-translate-x-1 text-xs text-content/60 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
                    >
                      &rarr;
                    </span>
                  </span>

                  <span
                    className={`relative text-sm font-bold transition-colors duration-300 motion-reduce:transition-none ${
                      isActive ? "text-heading" : "text-content/58 group-hover:text-heading"
                    }`}
                  >
                    {link.label}
                  </span>
                </NavLink>
              );
            })}
          </div>

          <div className="ml-auto hidden items-center border-l border-line/10 pl-6 lg:flex">
            <Link
              to="/contact"
              className="premium-button bg-action-bright text-action-foreground shadow-[0_0_42px_var(--glow-a028)] hover:-translate-y-1 hover:bg-action hover:shadow-[0_0_62px_var(--glow-a038)]"
            >
              Get Your Website
            </Link>
          </div>

          <div className="ml-auto flex items-center md:hidden">
            <button
              className="flex h-11 w-11 items-center justify-center rounded-full border border-line/15 bg-layer/5"
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={open}
              aria-controls="mobile-sheet"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="relative h-4 w-5">
                <span
                  className={`absolute left-0 top-1/2 h-px w-5 bg-current transition ${
                    open ? "rotate-45" : "-translate-y-1.5"
                  }`}
                />
                <span
                  className={`absolute left-0 top-1/2 h-px w-5 bg-current transition ${
                    open ? "opacity-0" : "opacity-100"
                  }`}
                />
                <span
                  className={`absolute left-0 top-1/2 h-px w-5 bg-current transition ${
                    open ? "-rotate-45" : "translate-y-1.5"
                  }`}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile: the page dims, and a sheet drops from under the bar holding the cells */}
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close navigation"
        onClick={() => setOpen(false)}
        className="fixed inset-0 z-40 bg-scrim/60 backdrop-blur-sm transition-opacity duration-500 motion-reduce:transition-none md:hidden"
        style={{ opacity: open ? 1 : 0, visibility: open ? "visible" : "hidden" }}
      />

      <div
        id="mobile-sheet"
        data-color-scope="navbar-menu"
        aria-hidden={!open}
        className="fixed inset-x-0 top-0 z-40 border-b border-line/[0.14] bg-canvas/[0.97] shadow-premium backdrop-blur-2xl md:hidden"
        style={{
          transform: open ? "translateY(0)" : "translateY(-100%)",
          visibility: open ? "visible" : "hidden",
          transition: `transform 0.6s ${EASE}, visibility 0s linear ${open ? "0s" : "0.6s"}`,
        }}
      >
        <div className="container-premium pb-6 pt-24">
          <ul className="grid grid-cols-2 border-l border-t border-line/10">
            {navLinks.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <li
                  key={link.href}
                  className="border-b border-r border-line/10 transition duration-700 ease-out motion-reduce:transition-none"
                  style={{
                    opacity: open ? 1 : 0,
                    transform: open ? "translateY(0)" : "translateY(-0.75rem)",
                    transitionDelay: open ? `${250 + index * 60}ms` : "0ms",
                  }}
                >
                  <NavLink
                    to={link.href}
                    end={link.href === "/"}
                    onClick={() => setOpen(false)}
                    className={`relative flex h-28 flex-col justify-between overflow-hidden p-4 transition-colors duration-300 motion-reduce:transition-none ${
                      isActive ? "bg-layer/[0.07]" : "active:bg-layer/[0.05]"
                    }`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-[0.6rem] font-black tabular-nums tracking-[0.2em] text-content/40">
                        {pad(index)}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 rounded-full bg-signal transition-opacity duration-300 ${
                          isActive ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    </span>
                    <span
                      className={`text-2xl font-black tracking-tight ${
                        isActive ? "text-heading" : "text-content/60"
                      }`}
                    >
                      {link.label}
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <Link to="/contact" className="premium-button-light mt-5 w-full" onClick={() => setOpen(false)}>
            Get Your Website
          </Link>
        </div>
      </div>
    </>
  );
}