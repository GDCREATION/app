import { useEffect, useState, type FormEvent } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { ChevronDown, Clock, LockKeyhole, Menu, MapPin, Phone, Search, ShieldCheck, ShoppingBag, X } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { WhatsAppIcon } from "@/components/site/WhatsAppIcon";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCart } from "@/lib/cart";
import { PRODUCT_PLACEHOLDER, iconFor, prettyPhone, telHref } from "@/lib/constants";
import { useCategories, useProducts, useSettings } from "@/lib/queries";
import { GENERAL_MESSAGE, waLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/products", label: "All Products" },
  { to: "/home-delivery", label: "Home Delivery" },
  { to: "/about", label: "About Us" },
  { to: "/contact", label: "Contact" },
];

function SearchBox({ className, testid, onDone }: { className?: string; testid: string; onDone?: () => void }) {
  const navigate = useNavigate();
  const [value, setValue] = useState("");
  const [debounced, setDebounced] = useState("");
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value.trim()), 220);
    return () => clearTimeout(t);
  }, [value]);

  const { data } = useProducts({ q: debounced, limit: 6 }, debounced.length >= 2);
  const results = debounced.length >= 2 ? (data ?? []) : [];

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
    setFocused(false);
    onDone?.();
  };

  return (
    <form onSubmit={submit} className={cn("relative", className)} role="search" data-testid={`${testid}-form`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setTimeout(() => setFocused(false), 180)}
        placeholder="Search medicines by brand or generic name…"
        aria-label="Search products"
        className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-24 text-sm text-slate-900 outline-none transition-[border-color,box-shadow,background-color] placeholder:text-slate-400 focus:border-brand-bright focus:bg-white focus:ring-4 focus:ring-sky-100"
        data-testid={`${testid}-input`}
      />
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full bg-brand px-4 text-xs font-semibold text-white transition-colors hover:bg-navy"
        data-testid={`${testid}-submit`}
      >
        Search
      </button>
      {focused && results.length > 0 && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10" data-testid={`${testid}-suggestions`}>
          {results.map((p) => (
            <Link
              key={p.id}
              to={`/product/${p.slug}`}
              onClick={() => { setValue(""); onDone?.(); }}
              className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-sky-50"
              data-testid={`${testid}-suggestion-${p.slug}`}
            >
              <img src={p.images[0] || PRODUCT_PLACEHOLDER} alt="" className="size-10 rounded-lg object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-navy">{p.name}</span>
                <span className="block truncate text-xs text-slate-500">{p.generic_name}</span>
              </span>
              {p.rx_required && <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-700">Rx</span>}
            </Link>
          ))}
          <button type="submit" className="w-full border-t border-slate-100 px-4 py-2.5 text-left text-xs font-semibold text-brand hover:bg-sky-50">
            See all results for “{value.trim()}”
          </button>
        </div>
      )}
    </form>
  );
}

export function Header() {
  const s = useSettings();
  const { categories } = useCategories();
  const cart = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Top trust bar */}
      <div className="bg-navy text-[13px] text-slate-200" data-testid="top-bar">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5">
            <a href={telHref(s.phones[0] ?? "")} className="flex items-center gap-1.5 transition-colors hover:text-white" data-testid="top-bar-call-link">
              <Phone className="size-3.5 text-sky-300" /> {prettyPhone(s.phones[0] ?? "")}
              {s.phones.length > 1 && <span className="hidden sm:inline">/ {s.phones.slice(1).map(prettyPhone).join(" / ")}</span>}
            </a>
            <span className="hidden items-center gap-1.5 md:flex"><Clock className="size-3.5 text-sky-300" /> {s.hours}</span>
          </div>
          <div className="hidden items-center gap-5 lg:flex">
            <span className="flex items-center gap-1.5"><MapPin className="size-3.5 text-sky-300" /> Jawahar Nagar, Unnao</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="size-3.5 text-emerald-400" /> Licensed Pharmacy · DL {s.drug_licenses[0]}</span>
          </div>
          <Link to="/admin" className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 font-semibold text-white transition-colors hover:bg-white/10 lg:-mr-1" data-testid="top-bar-admin-link">
            <LockKeyhole className="size-3.5 text-sky-300" /> Admin Login
          </Link>
        </div>
      </div>

      <header className={cn("sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl transition-shadow", scrolled ? "border-slate-200 shadow-lg shadow-slate-900/5" : "border-transparent")} data-testid="site-header">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-3 sm:gap-4 sm:px-6 lg:gap-8 lg:px-8">
          <button className="rounded-lg p-2 text-navy hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu" data-testid="mobile-menu-button">
            <Menu className="size-5" />
          </button>
          <Logo />
          <SearchBox className="hidden flex-1 md:block" testid="header-search" />
          <div className="ml-auto flex items-center gap-2">
            <a
              href={waLink(s.whatsapp, GENERAL_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/25 transition-[transform,background-color] hover:-translate-y-0.5 hover:bg-whatsapp-dark sm:flex"
              data-testid="header-whatsapp-button"
            >
              <WhatsAppIcon className="size-4" /> <span className="hidden xl:inline">WhatsApp</span> {prettyPhone(s.whatsapp)}
            </a>
            <button
              onClick={() => cart.setOpen(true)}
              className="relative flex items-center gap-2 rounded-full border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-navy transition-[border-color,background-color] hover:border-brand-bright hover:bg-sky-50"
              aria-label="Open enquiry cart"
              data-testid="header-cart-button"
            >
              <ShoppingBag className="size-4" />
              <span className="hidden sm:inline">Enquiry Cart</span>
              {cart.count > 0 && (
                <span className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-herbal-bright px-1 text-[11px] font-bold text-white ring-2 ring-white" data-testid="header-cart-count">
                  {cart.count}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Desktop nav */}
        <nav className="hidden border-t border-slate-100 lg:block" aria-label="Main">
          <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">
            {NAV.slice(0, 2).map((n) => (
              <NavItem key={n.to} to={n.to} label={n.label} />
            ))}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 rounded-md px-3 py-3 text-sm font-semibold text-slate-700 outline-none transition-colors hover:text-brand" data-testid="nav-categories-trigger">
                Categories <ChevronDown className="size-3.5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-72">
                {categories.map((c) => {
                  const Icon = iconFor(c.icon);
                  return (
                    <DropdownMenuItem key={c.slug} render={<Link to={`/category/${c.slug}`} />} data-testid={`nav-category-${c.slug}`}>
                      <Icon className="size-4 text-brand" /> {c.name}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
            {categories.slice(0, 5).map((c) => (
              <NavItem key={c.slug} to={`/category/${c.slug}`} label={c.short_name || c.name} />
            ))}
            <span className="mx-2 h-4 w-px bg-slate-200" />
            {NAV.slice(2).map((n) => (
              <NavItem key={n.to} to={n.to} label={n.label} />
            ))}
          </div>
        </nav>

        <div className="border-t border-slate-100 px-4 py-2.5 md:hidden">
          <SearchBox testid="mobile-search" />
        </div>
      </header>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[86vw] max-w-sm overflow-y-auto p-0" showCloseButton={false}>
          <SheetHeader className="flex-row items-center justify-between border-b p-4">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo />
            <button onClick={() => setMobileOpen(false)} className="rounded-lg p-2 hover:bg-slate-100" aria-label="Close menu" data-testid="mobile-menu-close">
              <X className="size-5" />
            </button>
          </SheetHeader>
          <div className="flex flex-col p-3" onClick={() => setMobileOpen(false)}>
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="rounded-lg px-3 py-3 font-semibold text-navy hover:bg-sky-50" data-testid={`mobile-nav-${n.to.replace("/", "") || "home"}`}>
                {n.label}
              </Link>
            ))}
            <p className="px-3 pb-1 pt-4 text-xs font-bold uppercase tracking-widest text-slate-400">Categories</p>
            {categories.map((c) => {
              const Icon = iconFor(c.icon);
              return (
                <Link key={c.slug} to={`/category/${c.slug}`} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-sky-50" data-testid={`mobile-nav-category-${c.slug}`}>
                  <Icon className="size-4 text-brand" /> {c.name}
                </Link>
              );
            })}
          </div>
          <div className="mt-2 space-y-2 border-t p-4">
            <a href={waLink(s.whatsapp, GENERAL_MESSAGE)} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-xl bg-whatsapp py-3 font-semibold text-white" data-testid="mobile-menu-whatsapp">
              <WhatsAppIcon className="size-4" /> Order on WhatsApp
            </a>
            <a href={telHref(s.phones[0] ?? "")} className="flex items-center justify-center gap-2 rounded-xl border py-3 font-semibold text-navy" data-testid="mobile-menu-call">
              <Phone className="size-4" /> Call {prettyPhone(s.phones[0] ?? "")}
            </a>
            <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center justify-center gap-2 rounded-xl bg-navy py-3 font-semibold text-white" data-testid="mobile-menu-admin-link">
              <LockKeyhole className="size-4" /> Admin Login
            </Link>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

function NavItem({ to, label }: { to: string; label: string }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) =>
        cn(
          "relative rounded-md px-3 py-3 text-sm font-semibold transition-colors hover:text-brand",
          isActive ? "text-brand after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand" : "text-slate-700",
        )
      }
      data-testid={`nav-link-${to.replace(/\//g, "-").replace(/^-/, "") || "home"}`}
    >
      {label}
    </NavLink>
  );
}
