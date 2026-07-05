"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { nav, type NavItem } from "@/lib/site";
import { placeholder } from "@/lib/images";
import {
  SearchIcon,
  AccountIcon,
  CartIcon,
  MenuIcon,
  CloseIcon,
} from "@/components/ui/icons";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  // Lock scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const transparent = isHome && !scrolled && !openMenu;
  const tone = transparent ? "text-white" : "text-ink";

  return (
    <div
      className="sticky top-0 z-50"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <header
        className={`relative transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          transparent
            ? "bg-transparent"
            : "bg-paper/90 backdrop-blur-md border-b border-line"
        }`}
      >
        <div className="mx-auto grid h-16 max-w-[1600px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left — primary nav (desktop) + hamburger (mobile) */}
          <nav className={`hidden items-center gap-7 lg:flex ${tone}`}>
            {nav.map((item) => (
              <NavLink
                key={item.label}
                item={item}
                active={openMenu === item.label}
                onEnter={() => setOpenMenu(item.columns ? item.label : null)}
              />
            ))}
          </nav>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen(true)}
            className={`justify-self-start lg:hidden ${tone}`}
          >
            <MenuIcon className="h-6 w-6" />
          </button>

          {/* Center — logo */}
          <div className="flex justify-center">
            <Logo className={tone} />
          </div>

          {/* Right — utility icons */}
          <div className={`flex items-center justify-end gap-4 sm:gap-5 ${tone}`}>
            <button type="button" aria-label="Search" className="hidden transition-opacity hover:opacity-60 sm:block">
              <SearchIcon />
            </button>
            <Link href="/journal" aria-label="Account" className="hidden transition-opacity hover:opacity-60 lg:block">
              <AccountIcon />
            </Link>
            <button type="button" aria-label="Cart" className="transition-opacity hover:opacity-60">
              <CartIcon />
            </button>
          </div>
        </div>

        {/* Desktop mega menu */}
        {nav.map((item) =>
          item.columns && openMenu === item.label ? (
            <MegaMenu key={item.label} item={item} />
          ) : null,
        )}
      </header>

      {/* Mobile drawer */}
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </div>
  );
}

function NavLink({
  item,
  active,
  onEnter,
}: {
  item: NavItem;
  active: boolean;
  onEnter: () => void;
}) {
  return (
    <Link
      href={item.href}
      onMouseEnter={onEnter}
      className="group relative label py-2 text-[0.7rem]"
    >
      {item.label}
      <span
        className={`absolute -bottom-0.5 left-0 h-px bg-current transition-all duration-300 ${
          active ? "w-full" : "w-0 group-hover:w-full"
        }`}
      />
    </Link>
  );
}

function MegaMenu({ item }: { item: NavItem }) {
  return (
    <div className="absolute inset-x-0 top-full hidden border-t border-line bg-paper/98 backdrop-blur-md lg:block">
      <div className="mx-auto grid max-w-[1600px] grid-cols-12 gap-8 px-8 py-10">
        <div className="col-span-5 grid grid-cols-2 gap-8">
          {item.columns?.map((col) => (
            <div key={col.title}>
              <p className="label mb-4 text-ash">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-ink/80 transition-colors hover:text-ink"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {item.featured && (
          <div className="col-span-7 grid grid-cols-3 gap-4">
            {item.featured.map((f) => (
              <Link key={f.label} href={f.href} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-stone grain">
                  <Image
                    src={placeholder(f.seed, 500, 620)}
                    alt={f.label}
                    fill
                    sizes="20vw"
                    className="img-quiet img-zoom object-cover"
                  />
                  <div className="absolute inset-0 scrim-b" />
                  <span className="label absolute bottom-3 left-3 text-white">
                    {f.label}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const links = [
    ...nav.map((n) => ({ label: n.label, href: n.href })),
    { label: "The Unknown Hour", href: "/unknown-hour" },
    { label: "Contact", href: "/journal" },
  ];

  return (
    <div
      className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`}
      aria-hidden={!open}
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
      />
      <div
        className={`absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-paper transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-5">
          <Logo />
          <button type="button" aria-label="Close menu" onClick={onClose}>
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-5 py-8">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  onClick={onClose}
                  className="display block py-3 text-2xl tracking-tight"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom sticky utility icons (brief §3) */}
        <div className="flex items-center gap-8 border-t border-line px-5 py-5">
          <button type="button" className="flex items-center gap-2 label">
            <SearchIcon /> Search
          </button>
          <button type="button" className="flex items-center gap-2 label">
            <CartIcon /> Cart
          </button>
        </div>
      </div>
    </div>
  );
}
