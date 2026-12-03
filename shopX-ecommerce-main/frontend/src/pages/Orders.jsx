import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Package, Tag, Phone, MapPin, Eye } from "lucide-react";
import API from "../api";

const formatOrderDateTime = (value) => {
  const parsed = value ? new Date(value) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return { dateText: "Recent", timeText: "" };
  }
  return {
    dateText: parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    timeText: parsed.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
};

const readLocalOrders = () => {
  try {
    const listRaw = localStorage.getItem("orders");
    const lastRaw = localStorage.getItem("lastOrder");

    const parsedList = listRaw ? JSON.parse(listRaw) : [];
    const safeList = Array.isArray(parsedList) ? parsedList : [];

    if (lastRaw) {
      const lastOrder = JSON.parse(lastRaw);
      if (lastOrder && typeof lastOrder === "object") {
        const lastId = String(lastOrder._id || lastOrder.id || "");
        const exists = safeList.some(
          (item) => String(item?._id || item?.id || "") === lastId,
        );
        if (!exists && lastId) {
          return [lastOrder, ...safeList];
        }
      }
    }

    return safeList;
  } catch (err) {
    console.warn("Failed to read orders from localStorage:", err);
    return [];
  }
};

const extractItems = (order) => {
  const rawItems =
    (Array.isArray(order?.items) && order.items.length > 0 && order.items) ||
    (Array.isArray(order?.orderItems) &&
      order.orderItems.length > 0 &&
      order.orderItems) ||
    [];

  if (rawItems.length > 0) {
    return rawItems.map((it, idx) => ({
      id: it.productId || it._id || it.id || `${idx}`,
      name: it.name || it.title || it.productName || "GARVIKS Product",
      variant: it.variant || "Standard",
      quantity: Number(it.quantity ?? it.qty ?? 1) || 1,
      price: Number(it.unitPrice ?? it.price ?? 0) || 0,
    }));
  }

  return [
    {
      id: order?._id || order?.id || "item-1",
      name:
        order?.selectedProduct ||
        order?.productName ||
        "GARVIKS Projector / Screen Inquiry",
      variant: order?.variant || "Standard",
      quantity: Number(order?.totalQuantity ?? order?.quantity ?? 1) || 1,
      price: Number(order?.unitPrice ?? order?.price ?? 0) || 0,
    },
  ];
};

const mergeOrders = (apiOrders = [], localOrders = []) => {
  const map = new Map();

  [...apiOrders, ...localOrders].forEach((order, index) => {
    if (!order || typeof order !== "object") return;
    const id = String(order._id || order.id || `ORDER-${index}`);
    if (!map.has(id)) {
      const rawDate =
        order.createdAt || order.orderedAt || order.submittedAt || "";
      const timestamp = rawDate ? new Date(rawDate).getTime() : 0;
      const items = extractItems(order);
      const totalQuantity =
        Number(order.totalQuantity ?? order.quantity) ||
        items.reduce((sum, it) => sum + it.quantity, 0);
      const totalPrice =
        Number(
          order.finalAmount ??
            order.totalAmount ??
            order.totalPrice ??
            order.itemsPrice ??
            0,
        ) || items.reduce((sum, it) => sum + it.quantity * it.price, 0);

      map.set(id, {
        ...order,
        _id: id,
        status: order.status || "New",
        createdAt: rawDate,
        dateTime: formatOrderDateTime(rawDate),
        _timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
        totalQuantity,
        totalPrice,
        normalizedItems: items,
      });
    }
  });

  return Array.from(map.values()).sort((a, b) => b._timestamp - a._timestamp);
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchOrders = async () => {
      setLoading(true);
      setError(null);

      const localOrders = readLocalOrders();

      try {
        const { data } = await API.get("/orders");
        const apiList = Array.isArray(data)
          ? data
          : Array.isArray(data?.orders)
            ? data.orders
            : Array.isArray(data?.inquiries)
              ? data.inquiries
              : [];

        const merged = mergeOrders(apiList, localOrders);
        if (active) {
          setOrders(merged);
        }
      } catch (err) {
        console.warn("Orders API fallback to localStorage:", err);
        if (active) {
          if (localOrders.length > 0) {
            setOrders(mergeOrders([], localOrders));
          } else {
            setError(
              err.response?.data?.message || "Unable to load order inquiries",
            );
          }
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="mx-auto my-8 max-w-[1380px] space-y-6 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
            GARVIKS Customer Portal
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            My Order Inquiries
          </h1>
        </div>
        <p className="text-xs font-semibold text-slate-500">
          {orders.length} order{orders.length !== 1 && "s"} found
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <p className="text-xs font-semibold text-slate-500">
            Loading your order inquiries...
          </p>
        </div>
      ) : error && orders.length === 0 ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-xs font-semibold text-red-700">{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <p className="text-lg font-extrabold text-slate-900">
            No order inquiries placed yet.
          </p>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Select a GARVIKS projector or projection screen and submit an order
            inquiry to track it here.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-700 sm:text-sm"
          >
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const orderId = String(order._id || order.id || "");
            const shortId =
              orderId.length > 6
                ? orderId.slice(-6).toUpperCase()
                : orderId.toUpperCase();
            const totalAmt = Number(order.totalPrice || 0);
            const items = order.normalizedItems || [];

            return (
              <div
                key={orderId}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition hover:border-blue-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono font-bold text-white">
                      #{shortId}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-100 bg-blue-50/70 px-2.5 py-1 font-semibold text-slate-800">
                      <Clock className="h-3.5 w-3.5 text-blue-600" />
                      <span>
                        {order.dateTime?.dateText}
                        {order.dateTime?.timeText
                          ? ` • ${order.dateTime.timeText}`
                          : ""}
                      </span>
                    </span>

                    <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 capitalize">
                      {order.status || "New"}
                    </span>
                  </div>

                  <div className="text-right text-xs">
                    <span className="text-slate-500">Total Qty: </span>
                    <span className="font-extrabold text-slate-900">
                      {order.totalQuantity}
                    </span>
                    {totalAmt > 0 && (
                      <>
                        <span className="mx-2 text-slate-300">|</span>
                        <span className="font-extrabold text-blue-600">
                          ₹{totalAmt.toLocaleString("en-IN")}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                    <Package className="h-3.5 w-3.5 text-blue-600" />
                    <span>Ordered Items</span>
                  </p>

                  <div className="divide-y divide-slate-200/70 rounded-xl border border-slate-200/80 bg-slate-50">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{item.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {item.variant}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-bold text-blue-700">
                            Qty: {item.quantity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-4">
                    {order.mobileNumber && (
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                        <Phone className="h-3.5 w-3.5 text-blue-600" />
                        <span>{order.mobileNumber}</span>
                      </span>
                    )}

                    {order.deliveryAddress && (
                      <span className="inline-flex items-center gap-1.5 text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-blue-600" />
                        <span className="line-clamp-1 max-w-xs">
                          {order.deliveryAddress}
                        </span>
                      </span>
                    )}

                    {order.couponCode && (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-bold text-emerald-800">
                        <Tag className="h-3 w-3" />
                        <span>{order.couponCode}</span>
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/orders/${encodeURIComponent(orderId)}`}
                    state={{ order }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View Details</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Orders;
