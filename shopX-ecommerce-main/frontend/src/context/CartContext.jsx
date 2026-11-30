import {
  createContext,
  useContext,
  useMemo,
  useState,
  useEffect,
  useCallback,
} from "react";

const CartContext = createContext(null);

const getProductId = (itemOrProduct) =>
  itemOrProduct?.id ?? itemOrProduct?._id ?? itemOrProduct?.productId;

const normalizeProduct = (product, quantity = 1) => {
  const id = getProductId(product);

  return {
    ...product,
    id,
    _id: product?._id ?? id,
    name: product?.name ?? product?.title ?? "Untitled Product",
    price: Number(product?.price ?? 0),
    image:
      product?.image ??
      product?.images?.[0]?.url ??
      product?.images?.[0] ??
      "",
    images: Array.isArray(product?.images)
      ? product.images
      : product?.image
        ? [product.image]
        : [],
    description: product?.description ?? "",
    category: product?.category ?? "",
    brand: product?.brand ?? "",
    stock: product?.stock ?? product?.countInStock ?? null,
    quantity: Math.max(1, Number(quantity) || 1),
  };
};

export const CartProvider = ({ children }) => {
  // LOAD CART FROM LOCAL STORAGE
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("cartItems");
      const parsed = savedCart ? JSON.parse(savedCart) : [];
      return Array.isArray(parsed)
        ? parsed.map((item) => normalizeProduct(item, item.quantity ?? 1))
        : [];
    } catch {
      return [];
    }
  });

  // LOAD WISHLIST FROM LOCAL STORAGE
  const [wishlist, setWishlist] = useState(() => {
    try {
      const savedWishlist = localStorage.getItem("wishlist");
      const parsed = savedWishlist ? JSON.parse(savedWishlist) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // CART SIDEBAR OPEN/CLOSE
  const [cartOpen, setCartOpen] = useState(false);

  // FULL PRODUCT DETAIL STATE (FOR MODAL / QUICK VIEW / LAST ADDED)
  const [selectedProduct, setSelectedProduct] = useState(null);

  // SAVE CART TO LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem("cartItems", JSON.stringify(cartItems));
  }, [cartItems]);

  // SAVE WISHLIST TO LOCAL STORAGE
  useEffect(() => {
    localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // ADD TO CART WITH FULL PRODUCT DETAILS
  const addToCart = useCallback(
    (product, quantity = 1, options = { openDrawer: true, inspect: false }) => {
      const qtyToAdd = Math.max(1, Number(quantity) || 1);
      const normalized = normalizeProduct(product, qtyToAdd);

      if (!normalized.id) return;

      setCartItems((current) => {
        const existingIndex = current.findIndex(
          (item) => getProductId(item) === normalized.id,
        );

        if (existingIndex !== -1) {
          return current.map((item, index) => {
            if (index !== existingIndex) return item;

            // Merge so any newly supplied full product fields aren't lost
            const merged = normalizeProduct(
              {
                ...item,
                ...normalized,
                description: normalized.description || item.description,
                category: normalized.category || item.category,
                brand: normalized.brand || item.brand,
                stock: normalized.stock ?? item.stock,
                images:
                  normalized.images.length > 0
                    ? normalized.images
                    : item.images,
              },
              (Number(item.quantity) || 1) + qtyToAdd,
            );

            return merged;
          });
        }

        return [...current, normalized];
      });

      if (options?.inspect) {
        setSelectedProduct(normalized);
      }

      if (options?.openDrawer !== false) {
        setCartOpen(true);
      }
    },
    [],
  );

  // UPDATE PRODUCT QUANTITY
  const updateQuantity = useCallback((productId, quantity) => {
    const targetId = getProductId({ id: productId });

    setCartItems((current) => {
      if (quantity <= 0) {
        return current.filter((item) => getProductId(item) !== targetId);
      }

      return current.map((item) =>
        getProductId(item) === targetId
          ? {
              ...item,
              quantity: Math.max(1, Number(quantity) || 1),
            }
          : item,
      );
    });
  }, []);

  // REMOVE PRODUCT FROM CART
  const removeFromCart = useCallback((productId) => {
    const targetId = getProductId({ id: productId });
    setCartItems((current) =>
      current.filter((item) => getProductId(item) !== targetId),
    );
  }, []);

  // ADD/REMOVE WISHLIST
  const toggleWishlist = useCallback((productId) => {
    const targetId = getProductId({ id: productId });
    setWishlist((current) =>
      current.includes(targetId)
        ? current.filter((id) => id !== targetId)
        : [...current, targetId],
    );
  }, []);

  // CLEAR ENTIRE CART
  const clearCart = useCallback(() => {
    setCartItems([]);
    localStorage.removeItem("cartItems");
  }, []);

  // OPEN FULL DETAIL FOR ANY CART ITEM OR PRODUCT
  const openProductDetail = useCallback((product) => {
    if (!product) return;
    setSelectedProduct(normalizeProduct(product, product.quantity ?? 1));
  }, []);

  const closeProductDetail = useCallback(() => {
    setSelectedProduct(null);
  }, []);

  // TOTAL CART ITEMS COUNT
  const cartCount = useMemo(
    () =>
      cartItems.reduce((total, item) => total + (Number(item.quantity) || 0), 0),
    [cartItems],
  );

  // TOTAL PRICE
  const cartTotal = useMemo(
    () =>
      cartItems.reduce(
        (total, item) =>
          total + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0,
      ),
    [cartItems],
  );

  // CONTEXT VALUE
  const value = useMemo(
    () => ({
      cartItems,
      cartCount,
      cartTotal,
      wishlist,
      cartOpen,
      selectedProduct,

      addToCart,
      updateQuantity,
      removeFromCart,
      toggleWishlist,
      openProductDetail,
      closeProductDetail,

      setCartOpen,
      clearCart,
    }),
    [
      cartItems,
      cartCount,
      cartTotal,
      wishlist,
      cartOpen,
      selectedProduct,
      addToCart,
      updateQuantity,
      removeFromCart,
      toggleWishlist,
      openProductDetail,
      closeProductDetail,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// CUSTOM HOOK
export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }

  return context;
};