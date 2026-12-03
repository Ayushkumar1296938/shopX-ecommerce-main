import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProductSection from "../components/ProductSection";
import catalogProducts from "../data/products";
import API from "../api";
import { getCachedProducts, setCachedProducts } from "../utils/productCache";

const allowedCategory = (cat = "") => {
  const lower = String(cat).toLowerCase();
  return lower.includes("projector");
};

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoryQuery = searchParams.get("category") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const productsRef = useRef(null);
  const selectedCategory = categoryQuery || "All";

  useEffect(() => {
    const controller = new AbortController();

    const filterLocalCatalog = () => {
      return catalogProducts.filter((item) => {
        if (!allowedCategory(item.category)) return false;

        const matchesCategory =
          !categoryQuery.trim() ||
          String(item.category || "").toLowerCase() ===
            categoryQuery.trim().toLowerCase();

        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          String(item.name || item.title || "")
            .toLowerCase()
            .includes(q) ||
          String(item.description || "")
            .toLowerCase()
            .includes(q) ||
          String(item.category || "")
            .toLowerCase()
            .includes(q);

        return matchesCategory && matchesSearch;
      });
    };

    const fetchProducts = async () => {
      setError(null);
      try {
        const params = new URLSearchParams();
        if (searchQuery.trim()) params.set("search", searchQuery.trim());
        if (categoryQuery.trim()) params.set("category", categoryQuery.trim());

        const url = `/products${params.toString() ? `?${params.toString()}` : ""}`;
        const cachedProducts = getCachedProducts(url);
        if (cachedProducts) {
          setProducts(cachedProducts);
          setLoading(false);
        } else {
          setLoading(true);
        }

        const { data } = await API.get(url, { signal: controller.signal });
        const fetched = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : [];

        const validFetched = fetched.filter((p) => allowedCategory(p.category));
        const localFallback = filterLocalCatalog();

        const seenIds = new Set(
          validFetched.map((p) => String(p._id || p.id)),
        );
        const merged = [
          ...validFetched,
          ...localFallback.filter((p) => !seenIds.has(String(p._id || p.id))),
        ];

        setProducts(merged);
        setCachedProducts(url, merged);
      } catch (err) {
        if (err.name === "CanceledError") return;
        const fallback = filterLocalCatalog();
        if (fallback.length > 0) {
          setProducts(fallback);
        } else {
          setError(
            err.response?.data?.message ||
              "Failed to load products. Please try again.",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, [searchQuery, categoryQuery]);

  const categories = useMemo(() => {
    const dynamic = products
      .map((product) => String(product.category || "").trim())
      .filter((cat) => allowedCategory(cat));
    return [...new Set(["Projectors", "Projector Screens", ...dynamic])];
  }, [products]);

  const handleCategoryChange = useCallback(
    (category) => {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set("search", searchQuery.trim());
      if (category && category !== "All") params.set("category", category);
      setSearchParams(params);
    },
    [searchQuery, setSearchParams],
  );

  useEffect(() => {
    setTimeout(() => {
      productsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  }, [searchQuery, categoryQuery]);

  return (
    <section className="mx-auto max-w-[1380px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
            GARVIKS Catalog
          </p>

          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Projectors &amp; Projector Screens
          </h1>
        </div>

        <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm">
          Filter by category, screen size, or specifications and place your
          order inquiry directly with our team.
        </p>
      </div>

      <div ref={productsRef}>
        <ProductSection
          products={products}
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={handleCategoryChange}
          setSelectedCategory={handleCategoryChange}
          loading={loading}
          error={error}
        />
      </div>
    </section>
  );
};

export default Shop;
