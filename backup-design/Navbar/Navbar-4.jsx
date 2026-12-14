import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { brandAssets, contactDetails, navLinks, whatsappLink } from "../data/siteData.js";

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
        {/* Tier 1 (lg and up): availability on the left, direct contact on the right.
            It folds away once you start scrolling. */}
        <div
          className={`hidden overflow-hidden border-b transition-[max-height,opacity,border-color] duration-500 ease-out motion-reduce:transition-none lg:block ${
            scrolled
              ? "max-h-0 border-transparent opacity-0"
              : "max-h-8 border-line/[0.08] opacity-100"
          }`}
        >
          <div className="container-premium flex h-8 items-center justify-between text-xs">
            <p className="flex items-center gap-3 text-[0.6rem] font-black uppercase tracking-[0.22em] text-content/50">
              <span aria-hidden="true" className="relative flex h-1.5 w-1.5 flex-none">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-signal" />
              </span>
              Limited slots available for new projects
            </p>

            <div className="flex items-center gap-6 font-semibold text-content/55">
              <a className="transition hover:text-heading" href={`tel:${contactDetails.phone}`}>
                {contactDetails.phoneDisplay}
              </a>
              <a className="transition hover:text-heading" href={whatsappLink}>
                WhatsApp
              </a>
              <a className="transition hover:text-heading" href={`mailto:${contactDetails.email}`}>
                {contactDetails.email}
              </a>
              <a
                className="transition hover:text-heading"
                href={contactDetails.instagram}
                target="_blank"
                rel="noreferrer"
              >
                @weboltrix
              </a>
            </div>
          </div>
        </div>

        {/* Tier 2: logo, links, action */}
        <nav className="container-premium flex h-20 items-center justify-between">
          <Link
            to="/"
            className="flex items-center"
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

          <div className="ml-auto hidden items-center gap-6 md:flex lg:gap-9">
            {navLinks.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <NavLink
                  key={link.href}
                  to={link.href}
                  end={link.href === "/"}
                  className="group relative block h-6 overflow-hidden text-sm font-semibold leading-6"
                >
                  {/* The label rolls up and a second copy rolls in on hover */}
                  <span
                    className={`block transition-transform duration-500 ease-out group-hover:-translate-y-full motion-reduce:transition-none ${
                      isActive ? "text-heading" : "text-content/58"
                    }`}
                  >
                    {link.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-full block text-heading transition-transform duration-500 ease-out group-hover:-translate-y-full motion-reduce:transition-none"
                  >
                    {link.label}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 bottom-0 h-px origin-left bg-signal transition-transform duration-500 motion-reduce:transition-none ${
                      isActive ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </NavLink>
              );
            })}
          </div>

          <Link
            to="/contact"
            className="premium-button ml-9 hidden bg-action-bright text-action-foreground shadow-[0_0_42px_var(--glow-a028)] hover:-translate-y-1 hover:bg-action hover:shadow-[0_0_62px_var(--glow-a038)] lg:inline-flex"
          >
            Get Your Website
          </Link>

          <button
            className="flex h-11 w-11 items-center justify-center rounded-full border border-line/15 bg-layer/5 md:hidden"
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
        </nav>
      </header>

      {/* Mobile: a bottom sheet in thumb reach, over the page and the chat button */}
      <button
        type="button"
        tabIndex={open ? 0 : -1}
        aria-label="Close navigation"
        onClick={() => setOpen(false)}
        className="fixed inset-0 z-[55] bg-scrim/60 backdrop-blur-sm transition-opacity duration-500 motion-reduce:transition-none md:hidden"
        style={{ opacity: open ? 1 : 0, visibility: open ? "visible" : "hidden" }}
      />

      <div
        id="mobile-sheet"
        data-color-scope="navbar-menu"
        aria-hidden={!open}
        className="hero-mesh fixed inset-x-0 bottom-0 z-[60] max-h-[88svh] overflow-y-auto rounded-t-[2rem] border-t border-line/[0.14] shadow-premium md:hidden"
        style={{
          transform: open ? "translateY(0)" : "translateY(100%)",
          visibility: open ? "visible" : "hidden",
          transition: `transform 0.6s ${EASE}, visibility 0s linear ${open ? "0s" : "0.6s"}`,
        }}
      >
        <button
          type="button"
          aria-label="Close navigation"
          tabIndex={open ? 0 : -1}
          onClick={() => setOpen(false)}
          className="flex w-full justify-center pb-2 pt-3"
        >
          <span className="h-1 w-10 rounded-full bg-line/25" />
        </button>

        <div className="container-premium pb-8 pt-2">
          <ul className="border-t border-line/10">
            {navLinks.map((link, index) => {
              const isActive = index === activeIndex;
              return (
                <li
                  key={link.href}
                  className="border-b border-line/10 transition duration-700 ease-out motion-reduce:transition-none"
                  style={{
                    opacity: open ? 1 : 0,
                    transform: open ? "translateY(0)" : "translateY(1.25rem)",
                    transitionDelay: open ? `${250 + index * 55}ms` : "0ms",
                  }}
                >
                  <NavLink
                    to={link.href}
                    end={link.href === "/"}
                    onClick={() => setOpen(false)}
                    className="group flex items-center justify-between gap-4 py-3.5"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="w-6 text-[0.6rem] font-black tabular-nums tracking-[0.2em] text-content/35">
                        {pad(index)}
                      </span>
                      <span
                        className={`text-3xl font-black tracking-tight transition-colors duration-300 motion-reduce:transition-none ${
                          isActive ? "text-heading" : "text-content/55 group-active:text-heading"
                        }`}
                      >
                        {link.label}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full bg-signal transition-opacity duration-300 ${
                        isActive ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <Link to="/contact" className="premium-button-light mt-6 w-full" onClick={() => setOpen(false)}>
            Get Your Website
          </Link>

          <div className="mt-5 grid grid-cols-2 gap-3 text-center text-sm font-bold">
            <a
              href={`tel:${contactDetails.phone}`}
              className="rounded-full border border-line/15 bg-layer/5 py-3 text-content transition active:bg-layer/10"
            >
              {contactDetails.phoneDisplay}
            </a>
            <a
              href={whatsappLink}
              className="rounded-full border border-line/15 bg-layer/5 py-3 text-content transition active:bg-layer/10"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}