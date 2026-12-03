import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import ProductCard from "./ProductCard";

const allowedCategory = (cat = "") => {
  const lower = String(cat).toLowerCase();
  return lower.includes("projector");
};

const ProductSection = ({
  products = [],
  categories = [],
  selectedCategory = "All",
  onSelectCategory,
  setSelectedCategory,
  loading = false,
  error = null,
}) => {
  const activeCategory = selectedCategory || "All";
  const handleCategoryChange =
    onSelectCategory || setSelectedCategory || (() => {});

  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("featured");

  // Strictly restrict products to Projectors & Projector Screens
  const validProducts = useMemo(
    () => products.filter((p) => allowedCategory(p.category)),
    [products],
  );

  // Category tabs: All, Projectors, Projector Screens
  const dynamicCategories = useMemo(() => {
    const rawCats = categories.length
      ? categories.filter((c) => allowedCategory(c))
      : [
          ...new Set(
            validProducts
              .map((p) => String(p.category || "").trim())
              .filter(Boolean),
          ),
        ];

    const ordered = [...new Set(["Projectors", "Projector Screens", ...rawCats])];
    return ["All", ...ordered];
  }, [validProducts, categories]);

  // Combined filtering (Category + Search/Size + Price + Sort)
  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    const list = validProducts.filter((product) => {
      const cat = String(product.category || "").trim().toLowerCase();
      const matchesCat =
        activeCategory === "All" || cat === activeCategory.trim().toLowerCase();

      if (!matchesCat) return false;

      if (query) {
        const title = String(product.name || product.title || "").toLowerCase();
        const desc = String(product.description || "").toLowerCase();
        const brand = String(product.brand || "").toLowerCase();
        const specsText = product.specs
          ? Object.values(product.specs).join(" ").toLowerCase()
          : "";

        const matchesQuery =
          title.includes(query) ||
          desc.includes(query) ||
          brand.includes(query) ||
          specsText.includes(query);

        if (!matchesQuery) return false;
      }

      const price = Number(product.price ?? product.priceInr ?? 0);
      if (priceRange === "under5k" && price >= 5000) return false;
      if (priceRange === "5kto20k" && (price < 5000 || price > 20000))
        return false;
      if (priceRange === "above20k" && price <= 20000) return false;

      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) =>
          Number(a.price ?? a.priceInr ?? 0) -
          Number(b.price ?? b.priceInr ?? 0),
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) =>
          Number(b.price ?? b.priceInr ?? 0) -
          Number(a.price ?? a.priceInr ?? 0),
      );
    }
    return list;
  }, [validProducts, activeCategory, searchTerm, priceRange, sortBy]);

  const hasActiveFilters =
    activeCategory !== "All" ||
    searchTerm.trim() !== "" ||
    priceRange !== "all" ||
    sortBy !== "featured";

  const resetFilters = () => {
    handleCategoryChange("All");
    setSearchTerm("");
    setPriceRange("all");
    setSortBy("featured");
  };

  return (
    <section
      id="products"
      className="mx-auto max-w-[1380px] space-y-6 px-4 py-12 sm:px-6 lg:px-8"
    >
      {/* HEADER & CATEGORY TABS */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
            GARVIKS Collection
          </p>

          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Browse Projectors &amp; Screens
          </h2>
        </div>

        {/* CATEGORY FILTER BUTTONS */}
        <div className="flex flex-wrap items-center gap-2.5">
          {dynamicCategories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => handleCategoryChange(category)}
              className={`rounded-lg border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                activeCategory === category
                  ? "border-blue-600 bg-blue-600 text-white shadow-xs"
                  : "border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700"
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* ATTRIBUTE FILTER BAR (SEARCH / SIZE, PRICE RANGE, SORT) */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by model, screen size (e.g. 100 inch, 120 inch), resolution..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-xs text-slate-900 outline-none focus:border-blue-500 sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
            <SlidersHorizontal className="h-3.5 w-3.5 text-blue-600" />
            <span className="hidden md:inline">Filters:</span>
          </div>

          <select
            value={priceRange}
            onChange={(e) => setPriceRange(e.target.value)}
            aria-label="Filter by price"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="all">All Prices</option>
            <option value="under5k">Under ₹5,000</option>
            <option value="5kto20k">₹5,000 – ₹20,000</option>
            <option value="above20k">Above ₹20,000</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products"
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* PRODUCT GRID / STATES */}
      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
          <p className="text-base font-bold text-red-700">
            Error loading products
          </p>
          <p className="mt-1 text-xs text-red-600">{error}</p>
        </div>
      ) : loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <p className="text-base font-bold text-slate-800">
            Loading projectors &amp; screens...
          </p>
        </div>
      ) : filteredProducts.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {filteredProducts.map((product) => (
            <ProductCard key={product._id || product.id} product={product} />
          ))}
        </motion.div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <p className="text-base font-bold text-slate-900">
            No matching projectors or screens found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search or switching between Projectors and
            Projector Screens.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Reset Filters
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default ProductSection;
