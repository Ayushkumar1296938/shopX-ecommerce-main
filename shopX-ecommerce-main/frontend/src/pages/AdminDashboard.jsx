
import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  ClipboardList,
  Tag,
  CheckCircle2,
  X,
} from "lucide-react";
import API from "../api";
import OrderInquiriesTab from "../components/OrderInquiriesTab";

const CATEGORIES = ["Projectors", "Projector Screens"];

const generateCouponFallbackId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `CPN-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  }
  return `CPN-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
};

const readLocalOrdersFallback = () => {
  try {
    const listRaw = localStorage.getItem("orders");
    const lastRaw = localStorage.getItem("lastOrder");
    const list = listRaw ? JSON.parse(listRaw) : [];
    const safeList = Array.isArray(list) ? list : [];

    if (lastRaw) {
      const last = JSON.parse(lastRaw);
      if (last && typeof last === "object") {
        const lastId = String(last._id || last.id || "");
        const exists = safeList.some(
          (item) => String(item?._id || item?.id || "") === lastId,
        );
        if (!exists && lastId) {
          return [last, ...safeList];
        }
      }
    }
    return safeList;
  } catch {
    return [];
  }
};

const mergeInquiryLists = (apiList = [], localList = []) => {
  const map = new Map();
  [...apiList, ...localList].forEach((entry, idx) => {
    if (!entry || typeof entry !== "object") return;
    const key = String(entry._id || entry.id || `INQ-${idx}`);
    if (!map.has(key)) {
      map.set(key, entry);
    }
  });
  return Array.from(map.values());
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("products"); // "products" | "orders" | "coupons"

  // Products State
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Orders / Inquiries State
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // Coupons State
  const [coupons, setCoupons] = useState([]);
  const [loadingCoupons, setLoadingCoupons] = useState(true);
  const [couponForm, setCouponForm] = useState({
    code: "",
    discountType: "percentage", // "percentage" | "flat"
    discountValue: "",
    description: "",
    isActive: true,
  });
  const [savingCoupon, setSavingCoupon] = useState(false);

  const [bannerMsg, setBannerMsg] = useState("");

  const notify = (msg) => {
    setBannerMsg(msg);
    setTimeout(() => {
      setBannerMsg((prev) => (prev === msg ? "" : prev));
    }, 3000);
  };

  // Load Products
  const fetchProducts = useCallback(async () => {
    setLoadingProducts(true);
    try {
      const { data } = await API.get("/products");
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.products)
          ? data.products
          : Array.isArray(data?.data)
            ? data.data
            : [];
      setProducts(list);
    } catch (err) {
      console.error("Failed to fetch products:", err);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // Load Orders / Inquiries
  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true);
    const localOrders = readLocalOrdersFallback();
    try {
      let response;
      try {
        response = await API.get("/orders/admin/all");
      } catch {
        response = await API.get("/orders");
      }

      const data = response?.data;
      const apiList = Array.isArray(data)
        ? data
        : Array.isArray(data?.orders)
          ? data.orders
          : Array.isArray(data?.inquiries)
            ? data.inquiries
            : Array.isArray(data?.data)
              ? data.data
              : Array.isArray(data?.orderList)
                ? data.orderList
                : Array.isArray(data?.results)
                  ? data.results
                  : [];

      setOrders(mergeInquiryLists(apiList, localOrders));
    } catch (err) {
      console.error("Failed to fetch orders:", err);
      setOrders(mergeInquiryLists([], localOrders));
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  // Load Coupons
  const fetchCoupons = useCallback(async () => {
    setLoadingCoupons(true);
    try {
      const { data } = await API.get("/coupons");
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.coupons)
          ? data.coupons
          : Array.isArray(data?.data)
            ? data.data
            : [];
      setCoupons(list);
    } catch (err) {
      console.error("Failed to fetch coupons:", err);
    } finally {
      setLoadingCoupons(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      void fetchProducts();
      void fetchOrders();
      void fetchCoupons();
    });

    return () => {
      active = false;
    };
  }, [fetchProducts, fetchOrders, fetchCoupons]);

  // Delete Product
  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => (p._id || p.id) !== id));
      notify("Product deleted.");
    } catch (err) {
      notify(err.response?.data?.message || "Failed to delete product.");
    }
  };

  // Update Product
  const handleSaveProductEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSavingEdit(true);
    const id = editingProduct._id || editingProduct.id;

    try {
      const payload = {
        name: editingProduct.name,
        title: editingProduct.name,
        brand: editingProduct.brand || "GARVIKS",
        category: editingProduct.category,
        price: Number(editingProduct.price),
        oldPrice: editingProduct.oldPrice
          ? Number(editingProduct.oldPrice)
          : undefined,
        countInStock: Number(editingProduct.countInStock || 0),
        image: editingProduct.image,
        description: editingProduct.description,
      };

      const { data } = await API.put(`/products/${id}`, payload);
      const updated = data?.product || data || { ...editingProduct, ...payload };

      setProducts((prev) =>
        prev.map((p) => ((p._id || p.id) === id ? updated : p)),
      );
      setEditingProduct(null);
      notify("Product updated successfully.");
    } catch (err) {
      notify(err.response?.data?.message || "Failed to update product.");
    } finally {
      setSavingEdit(false);
    }
  };

  // Update Order Status
  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      await API.put(`/orders/${orderId}`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) =>
          (o._id || o.id) === orderId ? { ...o, status: newStatus } : o,
        ),
      );
      notify(`Order marked as ${newStatus}.`);
    } catch (err) {
      notify(err.response?.data?.message || "Failed to update order status.");
    }
  };

  // Create Coupon
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!couponForm.code.trim() || !couponForm.discountValue) return;
    setSavingCoupon(true);

    try {
      const payload = {
        code: couponForm.code.trim().toUpperCase(),
        discountType: couponForm.discountType,
        discountValue: Number(couponForm.discountValue),
        description: couponForm.description.trim(),
        isActive: couponForm.isActive,
      };

      const { data } = await API.post("/coupons", payload);
      const created =
        data?.coupon || data || { _id: generateCouponFallbackId(), ...payload };
      setCoupons((prev) => [created, ...prev]);
      setCouponForm({
        code: "",
        discountType: "percentage",
        discountValue: "",
        description: "",
        isActive: true,
      });
      notify(`Coupon ${payload.code} created.`);
    } catch (err) {
      notify(err.response?.data?.message || "Failed to create coupon.");
    } finally {
      setSavingCoupon(false);
    }
  };

  // Toggle Coupon Active
  const handleToggleCoupon = async (coupon) => {
    const id = coupon._id || coupon.id;
    try {
      const { data } = await API.put(`/coupons/${id}`, {
        isActive: !coupon.isActive,
      });
      const updated = data?.coupon || { ...coupon, isActive: !coupon.isActive };
      setCoupons((prev) =>
        prev.map((c) => ((c._id || c.id) === id ? updated : c)),
      );
      notify("Coupon status updated.");
    } catch (err) {
      notify(err.response?.data?.message || "Failed to toggle coupon.");
    }
  };

  // Delete Coupon
  const handleDeleteCoupon = async (id) => {
    if (!window.confirm("Delete this coupon code?")) return;
    try {
      await API.delete(`/coupons/${id}`);
      setCoupons((prev) => prev.filter((c) => (c._id || c.id) !== id));
      notify("Coupon deleted.");
    } catch (err) {
      notify(err.response?.data?.message || "Failed to delete coupon.");
    }
  };

  return (
    <section className="mx-auto my-8 max-w-[1380px] space-y-6 px-4 sm:px-6 lg:px-8">
      {/* HEADER BAR */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
            GARVIKS Admin Panel
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Store Management Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Manage projectors, projector screens, customer order inquiries, and
            discount coupons.
          </p>
        </div>

        <Link
          to="/admin/add-product"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700 sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      {bannerMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {/* NAVIGATION TABS */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab("products")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            activeTab === "products"
              ? "bg-blue-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Products ({products.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            activeTab === "orders"
              ? "bg-blue-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          <span>Order Inquiries ({orders.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("coupons")}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition sm:text-sm ${
            activeTab === "coupons"
              ? "bg-blue-600 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <Tag className="h-4 w-4" />
          <span>Coupons ({coupons.length})</span>
        </button>
      </div>

      {/* TAB 1: PRODUCTS MANAGEMENT */}
      {activeTab === "products" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-slate-900">
              Projectors &amp; Projector Screens
            </h2>
            <Link
              to="/admin/add-product"
              className="text-xs font-bold text-blue-600 hover:underline"
            >
              + Add Product
            </Link>
          </div>

          {loadingProducts ? (
            <p className="py-8 text-center text-xs font-semibold text-slate-500">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-bold text-slate-800">
                No products found in database.
              </p>
              <Link
                to="/admin/add-product"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Your First Product</span>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="p-3 font-bold">Product</th>
                    <th className="p-3 font-bold">Category</th>
                    <th className="p-3 font-bold">Price</th>
                    <th className="p-3 font-bold">Stock</th>
                    <th className="p-3 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((prod) => {
                    const id = prod._id || prod.id;
                    return (
                      <tr key={id} className="hover:bg-slate-50/70">
                        <td className="p-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="h-11 w-11 rounded-lg border border-slate-200 object-cover"
                            />
                            <div>
                              <p className="font-bold text-slate-900">
                                {prod.name || prod.title}
                              </p>
                              <p className="line-clamp-1 text-[11px] text-slate-500">
                                {prod.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3 font-semibold text-blue-700">
                          {prod.category}
                        </td>
                        <td className="p-3 font-extrabold text-slate-900">
                          ₹{Number(prod.price || 0).toLocaleString("en-IN")}
                        </td>
                        <td className="p-3 font-semibold text-slate-700">
                          {Number(prod.countInStock ?? 0)}
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingProduct({ ...prod })}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-100"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 font-bold text-red-700 hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ORDER INQUIRIES */}
      {activeTab === "orders" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          {loadingOrders ? (
            <p className="py-8 text-center text-xs font-semibold text-slate-500">
              Loading order inquiries...
            </p>
          ) : (
            <OrderInquiriesTab
              inquiries={orders}
              onStatusChange={handleOrderStatusChange}
            />
          )}
        </div>
      )}

      {/* TAB 3: COUPON CODE MANAGEMENT */}
      {activeTab === "coupons" && (
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* Create Coupon Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="text-lg font-extrabold text-slate-900">
              Create Coupon Code
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Generate special discount codes for selected customers.
            </p>

            <form onSubmit={handleCreateCoupon} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  required
                  value={couponForm.code}
                  onChange={(e) =>
                    setCouponForm({
                      ...couponForm,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="e.g. GARVIKS15"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Discount Type
                  </label>
                  <select
                    value={couponForm.discountType}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        discountType: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-900"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Amount (₹)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={couponForm.discountValue}
                    onChange={(e) =>
                      setCouponForm({
                        ...couponForm,
                        discountValue: e.target.value,
                      })
                    }
                    placeholder={
                      couponForm.discountType === "percentage" ? "10" : "1000"
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Offer Note (Optional)
                </label>
                <input
                  type="text"
                  value={couponForm.description}
                  onChange={(e) =>
                    setCouponForm({
                      ...couponForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="e.g. Special discount for bulk screen order"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={savingCoupon}
                className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
              >
                {savingCoupon ? "Creating..." : "Create Coupon"}
              </button>
            </form>
          </div>

          {/* Active Coupons List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <h2 className="mb-4 text-lg font-extrabold text-slate-900">
              Existing Coupons
            </h2>

            {loadingCoupons ? (
              <p className="py-8 text-center text-xs text-slate-500">
                Loading coupons...
              </p>
            ) : coupons.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500">
                No coupons created yet.
              </p>
            ) : (
              <div className="space-y-3">
                {coupons.map((coupon) => {
                  const id = coupon._id || coupon.id;
                  return (
                    <div
                      key={id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-blue-600 px-2.5 py-0.5 font-extrabold text-white">
                            {coupon.code}
                          </span>
                          <span className="font-bold text-slate-900">
                            {coupon.discountType === "flat"
                              ? `₹${coupon.discountValue} OFF`
                              : `${coupon.discountValue}% OFF`}
                          </span>
                        </div>
                        {coupon.description && (
                          <p className="mt-1 text-slate-600">
                            {coupon.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleCoupon(coupon)}
                          className={`rounded-lg px-2.5 py-1 font-bold ${
                            coupon.isActive
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {coupon.isActive ? "Active" : "Inactive"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(id)}
                          className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div
          onClick={() => setEditingProduct(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-extrabold text-slate-900">
                Edit Product
              </h3>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-full p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProductEdit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Product Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.name || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      name: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Category
                  </label>
                  <select
                    value={editingProduct.category || "Projectors"}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    value={editingProduct.price || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    value={editingProduct.countInStock ?? 0}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        countInStock: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Image URL
                  </label>
                  <input
                    type="text"
                    value={editingProduct.image || ""}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        image: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Description
                </label>
                <textarea
                  rows="3"
                  value={editingProduct.description || ""}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      description: e.target.value,
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={savingEdit}
                className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;
