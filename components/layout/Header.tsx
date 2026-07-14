"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Logo } from "@/components/brand/Logo";
import { buildNav, policyPages, type NavItem } from "@/lib/site";
import { useCart } from "@/components/cart/CartProvider";
import type { Category } from "@/lib/types";
import { SearchIcon, CartIcon, MenuIcon, CloseIcon } from "@/components/ui/icons";

export function Header({ categories }: { categories: Category[] }) {
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { count, openCart, ready } = useCart();

  const nav = useMemo(() => buildNav(categories), [categories]);

  // Close menus on route change. Reacting to `pathname` is the point: the
  // navigation can come from anywhere (a mega-menu link, the logo, the back
  // button), so there is no single onClick to hang this off.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setOpenMenu(null);
    setMobileOpen(false);
    setSearchOpen(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [pathname]);

  // Lock scroll while the mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // The frosted paper bar is used everywhere, including over the hero
  // film — its blur lets the fog read faintly behind the nav while the
  // dark type stays legible on any frame.
  const tone = "text-ink";

  return (
    <div className="sticky top-0 z-50" onMouseLeave={() => setOpenMenu(null)}>
      <header className="relative bg-paper/90 backdrop-blur-md border-b border-line">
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
            <button
              type="button"
              aria-label="Search"
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((v) => !v)}
              className="transition-opacity hover:opacity-60"
            >
              <SearchIcon />
            </button>
            <button
              type="button"
              aria-label={count > 0 ? `Basket, ${count} items` : "Basket"}
              onClick={openCart}
              className="relative transition-opacity hover:opacity-60"
            >
              <CartIcon />
              {/* `ready` gates this: the count comes from localStorage, which
                  the server cannot see. Rendering it before hydration would
                  mismatch the server HTML. */}
              {ready && count > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 font-mono text-[0.6rem] leading-none text-paper">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>

        {searchOpen && <SearchBar onClose={() => setSearchOpen(false)} />}

        {/* Desktop mega menu */}
        {nav.map((item) =>
          item.columns && openMenu === item.label ? <MegaMenu key={item.label} item={item} /> : null,
        )}
      </header>

      {/* Mobile drawer */}
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} nav={nav} />
    </div>
  );
}

function SearchBar({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-x-0 top-full border-t border-line bg-paper/98 backdrop-blur-md">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const q = value.trim();
          if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
        }}
        className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-4 sm:px-6 lg:px-8"
        role="search"
      >
        <SearchIcon className="shrink-0 text-fog" />
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          type="search"
          name="q"
          placeholder="Search jerseys, bibs, caps…"
          aria-label="Search products"
          className="w-full bg-transparent py-1 text-sm placeholder:text-fog focus:outline-none"
        />
        <button
          type="button"
          aria-label="Close search"
          onClick={onClose}
          className="shrink-0 text-fog hover:text-ink"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </form>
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
    <Link href={item.href} onMouseEnter={onEnter} className="group relative label py-2 text-[0.7rem]">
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
  const hasFeatured = Boolean(item.featured?.length);

  return (
    <div className="absolute inset-x-0 top-full hidden border-t border-line bg-paper/98 backdrop-blur-md lg:block">
      <div className="mx-auto grid max-w-[1600px] grid-cols-12 gap-8 px-8 py-10">
        <div className={`${hasFeatured ? "col-span-5" : "col-span-12"} grid grid-cols-2 gap-8`}>
          {item.columns?.map((col) => (
            <div key={col.title}>
              <p className="label mb-4 text-ash">{col.title}</p>
              <ul className="space-y-2.5">
                {col.links.map((l) => (
                  <li key={`${col.title}-${l.label}`}>
                    <Link href={l.href} className="text-sm text-ink/80 transition-colors hover:text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {hasFeatured && (
          <div className="col-span-7 grid grid-cols-3 gap-4">
            {item.featured?.map((f) => (
              <Link key={f.label} href={f.href} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-stone grain">
                  <Image
                    src={f.image}
                    alt={f.label}
                    fill
                    sizes="20vw"
                    className="img-quiet img-zoom object-cover"
                  />
                  <div className="absolute inset-0 scrim-b" />
                  <span className="label absolute bottom-3 left-3 text-white">{f.label}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MobileMenu({
  open,
  onClose,
  nav,
}: {
  open: boolean;
  onClose: () => void;
  nav: NavItem[];
}) {
  const { openCart, count } = useCart();

  const links = [
    ...nav.map((n) => ({ label: n.label, href: n.href })),
    { label: "Categories", href: "/categories" },
    { label: "The Unknown Hour", href: "/unknown-hour" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <div className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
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
                <Link href={l.href} onClick={onClose} className="display block py-3 text-2xl tracking-tight">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <ul className="mt-8 space-y-2.5 border-t border-line pt-6">
            <li>
              <Link href="/order-lookup" onClick={onClose} className="text-sm text-fog hover:text-ink">
                Track Your Order
              </Link>
            </li>
            {policyPages.map((p) => (
              <li key={p.slug}>
                <Link href={`/policies/${p.slug}`} onClick={onClose} className="text-sm text-fog hover:text-ink">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom sticky utility icons (brief §3) */}
        <div className="flex items-center gap-8 border-t border-line px-5 py-5">
          <Link href="/search" onClick={onClose} className="flex items-center gap-2 label">
            <SearchIcon /> Search
          </Link>
          <button
            type="button"
            className="flex items-center gap-2 label"
            onClick={() => {
              onClose();
              openCart();
            }}
          >
            <CartIcon /> Basket{count > 0 ? ` (${count})` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}
