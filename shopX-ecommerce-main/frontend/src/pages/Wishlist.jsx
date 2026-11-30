import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import { products as localProducts } from "../data/products";
import API from "../api";

const FALLBACK_IMG =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

const getItemId = (item) => {
  if (!item) return "";
  if (typeof item === "string" || typeof item === "number") return String(item);
  return String(item._id || item.id || "");
};

const Wishlist = () => {
  const { wishlist = [], toggleWishlist, addToCart } = useCart();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadWishlistItems = async () => {
      if (!Array.isArray(wishlist) || wishlist.length === 0) {
        setWishlistItems([]);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      const wishedIds = new Set(wishlist.map(getItemId).filter(Boolean));
      const directObjects = wishlist.filter(
        (entry) => entry && typeof entry === "object" && (entry.name || entry.title),
      );

      let catalog = Array.isArray(localProducts) ? [...localProducts] : [];

      try {
        const res = await API.get("/products");
        const apiProducts = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.data?.products)
            ? res.data.products
            : [];

        if (apiProducts.length > 0) {
          const mapById = new Map();
          [...catalog, ...apiProducts].forEach((prod) => {
            const key = String(prod._id || prod.id || "");
            if (key) mapById.set(key, prod);
          });
          catalog = Array.from(mapById.values());
        }
      } catch (err) {
        console.warn("Using local catalog fallback for wishlist:", err);
      }

      const matchedFromCatalog = catalog.filter((product) => {
        const pid = String(product._id || "");
        const id = String(product.id || "");
        return (pid && wishedIds.has(pid)) || (id && wishedIds.has(id));
      });

      const mergedMap = new Map();
      [...matchedFromCatalog, ...directObjects].forEach((item) => {
        const key = String(item._id || item.id || "");
        if (key && wishedIds.has(key)) {
          mergedMap.set(key, item);
        }
      });

      setWishlistItems(Array.from(mergedMap.values()));
      setLoading(false);
    };

    loadWishlistItems();
  }, [wishlist]);

  const handleAddToCart = (item) => {
    const pid = item._id || item.id;
    addToCart(
      {
        ...item,
        id: pid,
        _id: item._id || pid,
      },
      1,
      { openDrawer: true },
    );
  };

  const handleRemove = (item) => {
    const pid = item._id || item.id || getItemId(item);
    if (typeof toggleWishlist === "function" && pid) {
      toggleWishlist(pid);
    }
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-600">
            Wishlist
          </p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">
            Your saved favorites
          </h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-500 sm:text-base">
          Save the products you love and move them to cart whenever you are
          ready.
        </p>
      </div>

      {loading && (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-lg font-semibold text-slate-950">Loading...</p>
        </div>
      )}

      {error && (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-lg font-semibold text-red-600">{error}</p>
        </div>
      )}

      {!loading && !error && wishlistItems.length === 0 ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-lg font-semibold text-slate-950">
            No items in wishlist yet.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            Browse the shop and add products to your wishlist.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Shop now
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {wishlistItems.map((item) => {
            const itemKey = item._id || item.id;
            const rawImg = item.image || item.fallbackImage || FALLBACK_IMG;
            const resolvedImg =
              (typeof getImageSrc === "function" && getImageSrc(rawImg)) ||
              rawImg ||
              FALLBACK_IMG;

            return (
              <div
                key={itemKey}
                className="rounded-[2rem] bg-white p-6 shadow-soft"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={resolvedImg}
                    alt={item.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = item.fallbackImage || FALLBACK_IMG;
                    }}
                    className="h-28 w-28 rounded-[1.75rem] bg-white object-contain p-1"
                  />
                  <div className="flex-1">
                    <Link
                      to={`/product/${itemKey}`}
                      className="text-lg font-semibold text-slate-950 hover:text-orange-600"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-2 text-sm text-slate-500">
                      {item.category || "Uncategorized"}
                    </p>
                    <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-slate-500">
                      <span className="font-semibold text-slate-900">
                        ₹{Number(item.price || 0).toLocaleString("en-IN")}
                      </span>
                      {item.oldPrice && Number(item.oldPrice) > Number(item.price || 0) && (
                        <span className="line-through">
                          ₹{Number(item.oldPrice).toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(item)}
                    className="flex-1 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    Add to cart
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(item)}
                    className="flex-1 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-orange-400 hover:bg-orange-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Wishlist;