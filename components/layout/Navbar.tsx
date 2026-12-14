"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/src/i18n";
import LanguageSwitcher from "@/components/i18n/LanguageSwitcher";
import BackToTop from "./BackToTop";

export default function Navbar(): React.JSX.Element {
  const { t, ready } = useI18n();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    header.current
      ?.querySelector<HTMLAnchorElement>("#navigation-links a")
      ?.focus({ preventScroll: true });
    function dismiss(event: Event): void {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setOpen(false);
    }
    function escape(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setOpen(false);
        menu.current?.focus();
      }
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  const links = [
    { href: "/", label: t.nav.home },
    { href: "/how-it-works", label: t.nav.howItWorks },
    { href: "/pricing", label: t.nav.pricing },
    { href: "/about", label: t.nav.about },
  ];
  return (
    <header ref={header} className="site-header">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:bg-white focus:p-3"
      >
        {t.common.skip}
      </a>
      <nav className="site-width flex h-16 items-center">
        <div className="relative mr-auto">
          <Link href="/" className="brand" onClick={() => setOpen(false)}>
            <span aria-hidden="true" className="brand-mark" />
            {t.nav.logo}
          </Link>
          <BackToTop />
        </div>
        <LanguageSwitcher />
        <button
          type="button"
          ref={menu}
          disabled={!ready}
          aria-expanded={open}
          aria-controls="navigation-links"
          className="grid h-11 w-11 place-items-center rounded-full hover:bg-black/5 md:hidden"
          aria-label={t.common.menu}
          onClick={() => setOpen(!open)}
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d={open ? "M5 5L19 19M5 19L19 5" : "M3 8h18M3 16h18"} />
          </svg>
        </button>
        <div className="nav-links" id="navigation-links" data-open={open}>
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {label}
            </Link>
          ))}
          <a
            className="btn-primary btn-md md:hidden"
            href="/simulator#saas-decision"
            onClick={() => setOpen(false)}
          >
            {t.hero.nav}
          </a>
        </div>
        <a
          className="btn-primary btn-md ml-3 hidden md:inline-flex"
          href="/simulator#saas-decision"
        >
          {t.hero.nav}
        </a>
      </nav>
    </header>
  );
}
