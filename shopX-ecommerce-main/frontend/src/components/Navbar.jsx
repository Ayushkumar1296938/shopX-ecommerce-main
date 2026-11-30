import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  Search,
  User,
  Heart,
  ShoppingBag,
  ChevronDown,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { label: "HOME", href: "/", hasDropdown: false },
  {
    label: "BUNDLE",
    href: "/shop?category=Bundles",
    badge: "SAVE 10%",
    badgeColor: "bg-emerald-600",
    hasDropdown: true,
  },
  {
    label: "FLOOR RISING SCREEN",
    href: "/shop?category=Floor Rising Screens",
    badge: "SAVE 10%",
    badgeColor: "bg-rose-600",
    hasDropdown: true,
  },
  {
    label: "DROP DOWN SCREEN",
    href: "/shop?category=Drop Down Screens",
    hasDropdown: true,
  },
  {
    label: "FIXED FRAME SCREEN",
    href: "/shop?category=Fixed Frame Screens",
    hasDropdown: true,
  },
  {
    label: "PROJECTOR",
    href: "/shop?category=Projectors",
    hasDropdown: false,
  },
  {
    label: "CABINETS",
    href: "/shop?category=Cabinets",
    badge: "NEW",
    badgeColor: "bg-amber-600",
    hasDropdown: false,
  },
  {
    label: "ACCESSORIES",
    href: "/shop?category=Accessories",
    hasDropdown: false,
  },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  const { cartCount, cartOpen, setCartOpen, wishlist } = useCart();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    if (search.trim().length > 0) {
      navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
    } else {
      navigate("/shop");
    }
    setSearchOpen(false);
    setMenuOpen(false);
  };

  return (
    <header
      className={`sticky top-0 z-50 w-full bg-[#141414] text-white transition-shadow duration-300 ${
        scrolled ? "shadow-2xl shadow-black/50" : ""
      }`}
    >
      {/* MAIN DARK NAVBAR */}
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        {/* BRAND LOGO */}
        <Link to="/" className="flex shrink-0 flex-col items-center">
          <div className="rounded-full border-2 border-neutral-300 px-4 py-1.5 text-center">
            <span className="block text-base font-black tracking-wider text-white sm:text-lg">
              ROHIT <span className="text-amber-400">STORM</span>
            </span>
            <span className="block text-[9px] tracking-[0.2em] text-neutral-400 uppercase">
              HOME CINEMA
            </span>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION LINKS */}
        <nav className="hidden items-center gap-5 xl:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.href}
              className={({ isActive }) =>
                `relative flex items-center gap-1 pt-2 text-xs font-bold tracking-wider transition ${
                  isActive
                    ? "text-amber-400"
                    : "text-neutral-200 hover:text-white"
                }`
              }
            >
              {item.badge && (
                <span
                  className={`absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded px-1.5 py-0.5 text-[9px] font-extrabold tracking-wide text-white ${item.badgeColor}`}
                >
                  {item.badge}
                </span>
              )}
              <span>{item.label}</span>
              {item.hasDropdown && (
                <ChevronDown className="h-3.5 w-3.5 text-neutral-400" />
              )}
            </NavLink>
          ))}
        </nav>

        {/* RIGHT ICONS (USER, SEARCH, WISHLIST, CART, MOBILE MENU) */}
        <div className="flex items-center gap-3 sm:gap-4">
          {user ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate("/profile")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900 text-neutral-200 transition hover:border-neutral-500 hover:text-white"
                aria-label="Profile"
              >
                <User className="h-4 w-4" />
              </button>
              <span className="hidden text-xs font-semibold text-neutral-200 sm:inline">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden rounded-full border border-neutral-700 px-3 py-1.5 text-xs font-semibold text-neutral-300 transition hover:border-neutral-500 hover:text-white sm:inline-block"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-neutral-800 hover:text-white"
              aria-label="User account"
            >
              <User className="h-5 w-5" />
            </Link>
          )}

          {/* SEARCH TOGGLE */}
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-neutral-800 hover:text-white"
            aria-label="Toggle search"
          >
            <Search className="h-5 w-5" />
          </button>

          {/* WISHLIST */}
          <Link
            to="/wishlist"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-neutral-800 hover:text-white"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlist.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          {/* CART */}
          <div className="relative inline-flex">
            <button
              type="button"
              onClick={() => setCartOpen(!cartOpen)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-neutral-200 transition hover:bg-neutral-800 hover:text-white"
              aria-label="Cart"
            >
              <ShoppingBag className="h-5 w-5" />
            </button>
            <span className="absolute -top-0.5 -right-0.5 inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
              {cartCount}
            </span>
          </div>

          {/* MOBILE / TABLET MENU BUTTON */}
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            className="inline-flex items-center justify-center rounded-lg border border-neutral-700 p-2 text-neutral-200 transition hover:bg-neutral-800 hover:text-white xl:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* EXPANDABLE SEARCH BAR */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-neutral-800 bg-neutral-900"
          >
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3"
            >
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                type="search"
                autoFocus
                placeholder="Search 4K laser projectors, motorized floor-rising screens, ALR screens..."
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-500"
              />
              <button
                type="submit"
                className="rounded-md bg-rose-600 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-rose-500"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOTTOM PROMO ANNOUNCEMENT STRIP */}
      <div className="border-t border-white/10 bg-gradient-to-r from-[#231917] via-[#4a261d] to-[#231917] px-4 py-2 text-center text-xs text-neutral-100">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="rounded bg-black px-2 py-0.5 text-[10px] font-extrabold tracking-wider text-amber-400 uppercase">
            HOME CINEMA SALE
          </span>
          <span>Up to 30% off home theater bundles</span>
          <span className="hidden text-neutral-400 sm:inline">•</span>
          <span className="flex items-center gap-1.5">
            Extra 10% off screens with code
            <span className="rounded bg-rose-600 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
              VIVID10
            </span>
          </span>
          <span className="hidden text-neutral-400 md:inline">•</span>
          <span className="hidden md:inline">
            Free shipping • Duty &amp; tax paid
          </span>
        </div>
      </div>

      {/* MOBILE DRAWER */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            className="absolute inset-x-0 top-full z-30 border-t border-neutral-800 bg-[#141414] shadow-2xl xl:hidden"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 px-4 py-3">
              <span className="text-sm font-extrabold tracking-wider text-white">
                MENU
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-700 text-neutral-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1 px-4 py-4">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold text-neutral-200 transition hover:bg-neutral-800 hover:text-white"
                >
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-extrabold text-white ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </Link>
              ))}

              <form onSubmit={handleSearch} className="pt-3">
                <div className="flex items-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900 px-3 py-2.5">
                  <Search className="h-4 w-4 text-neutral-400" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    type="search"
                    placeholder="Search projectors & screens..."
                    className="w-full bg-transparent text-sm text-white outline-none placeholder:text-neutral-500"
                  />
                </div>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;