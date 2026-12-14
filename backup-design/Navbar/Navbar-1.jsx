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
  const [tucked, setTucked] = useState(false); // slid out of view while reading downwards
  const [open, setOpen] = useState(false);
  const lastY = useRef(0);

  const activeIndex = activeIndexFor(pathname);

  // Scroll: the island solidifies, tucks away when you scroll down and returns on the way up
  useEffect(() => {
    lastY.current = window.scrollY;
    setTucked(false);

    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 10);
      if (y < 120) setTucked(false);
      else if (y > lastY.current + 6) setTucked(true);
      else if (y < lastY.current - 6) setTucked(false);
      lastY.current = y;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  // Mobile drawer: close on navigation / Escape, and stop the page scrolling behind it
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
      {/* A floating island instead of a full-width bar */}
      <header
        data-color-scope="navbar"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 transition-transform duration-500 ease-out motion-reduce:transition-none md:pt-4"
        style={{ transform: tucked && !open ? "translateY(-140%)" : "translateY(0)" }}
      >
        <nav
          className={`pointer-events-auto flex w-full items-center justify-between gap-2 rounded-full border py-1.5 pl-5 pr-1.5 backdrop-blur-2xl transition duration-300 md:w-auto md:justify-start md:gap-1 md:pl-4 ${
            scrolled
              ? "border-line/[0.14] bg-canvas/[0.78] shadow-premium"
              : "border-line/[0.08] bg-canvas/[0.5]"
          }`}
        >
          <Link
            to="/"
            className="flex items-center md:mr-3"
            aria-label="Weboltrix home"
            onClick={() => setOpen(false)}
          >
            <img
              data-color-asset="brand"
              src={brandAssets.logoSquare}
              alt="Weboltrix"
              className="-my-4 h-16 w-auto"
            />
          </Link>

          <div className="hidden items-center md:flex">
            {navLinks.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <NavLink
                  key={link.href}
                  to={link.href}
                  end={link.href === "/"}
                  className={`group flex items-center rounded-full px-2.5 py-2.5 text-[0.8rem] font-semibold transition-colors duration-300 motion-reduce:transition-none lg:px-4 lg:text-sm ${
                    isActive
                      ? "bg-layer/[0.08] text-heading"
                      : "text-content/58 hover:bg-layer/[0.05] hover:text-content"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 flex-none rounded-full bg-signal transition-all duration-300 motion-reduce:transition-none ${
                      isActive ? "mr-2 w-1.5 opacity-100" : "mr-0 w-0 opacity-0"
                    }`}
                  />
                  {link.label}
                </NavLink>
              );
            })}
          </div>

          <Link
            to="/contact"
            className="premium-button ml-1 hidden bg-action-bright px-5 py-2.5 text-action-foreground shadow-[0_0_42px_var(--glow-a028)] hover:-translate-y-0.5 hover:bg-action hover:shadow-[0_0_62px_var(--glow-a038)] lg:inline-flex"
          >
            Get Your Website
          </Link>

          <button
            className="flex h-11 w-11 flex-none items-center justify-center rounded-full border border-line/15 bg-layer/5 md:hidden"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="mobile-drawer"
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
        </nav>
      </header>

      {/* Mobile: a drawer from the right with a dimmed page behind it */}
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close navigation"
        onClick={() => setOpen(false)}
        className="fixed inset-0 z-40 bg-scrim/60 backdrop-blur-sm transition-opacity duration-500 motion-reduce:transition-none md:hidden"
        style={{ opacity: open ? 1 : 0, visibility: open ? "visible" : "hidden" }}
      />

      <aside
        id="mobile-drawer"
        data-color-scope="navbar-menu"
        aria-hidden={!open}
        className="hero-mesh fixed inset-y-0 right-0 z-40 w-[88%] max-w-sm overflow-y-auto border-l border-line/[0.14] shadow-premium md:hidden"
        style={{
          transform: open ? "translateX(0)" : "translateX(100%)",
          visibility: open ? "visible" : "hidden",
          transition: `transform 0.6s cubic-bezier(0.65, 0, 0.35, 1), visibility 0s linear ${
            open ? "0s" : "0.6s"
          }`,
        }}
      >
        <div className="fine-grid pointer-events-none absolute inset-0 -z-10" />

        <div className="relative flex min-h-full flex-col px-6 pb-8 pt-28">
          <p className="eyebrow">Menu</p>

          <ul className="mt-5">
            {navLinks.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <li
                  key={link.href}
                  className="transition duration-700 ease-out motion-reduce:transition-none"
                  style={{
                    opacity: open ? 1 : 0,
                    transform: open ? "translateX(0)" : "translateX(1.5rem)",
                    transitionDelay: open ? `${250 + index * 60}ms` : "0ms",
                  }}
                >
                  <NavLink
                    to={link.href}
                    end={link.href === "/"}
                    onClick={() => setOpen(false)}
                    className="group flex items-center gap-4 py-3"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-px flex-none bg-signal transition-all duration-500 motion-reduce:transition-none ${
                        isActive ? "w-8 opacity-100" : "w-3 opacity-0"
                      }`}
                    />
                    <span
                      className={`text-4xl font-black tracking-tight transition-colors duration-300 motion-reduce:transition-none ${
                        isActive ? "text-heading" : "text-content/50 group-active:text-heading"
                      }`}
                    >
                      {link.label}
                    </span>
                    <span className="ml-auto text-[0.6rem] font-black tabular-nums tracking-[0.2em] text-content/30">
                      {pad(index)}
                    </span>
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <div
            className="mt-auto pt-10 transition duration-700 ease-out motion-reduce:transition-none"
            style={{
              opacity: open ? 1 : 0,
              transform: open ? "translateX(0)" : "translateX(1.5rem)",
              transitionDelay: open ? `${250 + navLinks.length * 60}ms` : "0ms",
            }}
          >
            <Link to="/contact" className="premium-button-light w-full" onClick={() => setOpen(false)}>
              Get Your Website
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}