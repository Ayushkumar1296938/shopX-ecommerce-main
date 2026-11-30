import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

const formatOrderDate = (value) => {
  const parsed = value ? new Date(value) : null;
  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "Recent";
  }
  return parsed.toLocaleDateString("en-IN");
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

const mergeOrders = (apiOrders = [], localOrders = []) => {
  const map = new Map();

  [...apiOrders, ...localOrders].forEach((order, index) => {
    if (!order || typeof order !== "object") return;
    const id = String(order._id || order.id || `ORDER-${index}`);
    if (!map.has(id)) {
      const rawDate = order.createdAt || "";
      const timestamp = rawDate ? new Date(rawDate).getTime() : 0;
      map.set(id, {
        ...order,
        _id: id,
        status:
          order.status ||
          order.paymentResult?.status ||
          (order.isPaid ? "Paid" : "Confirmed"),
        createdAt: rawDate,
        formattedDate: formatOrderDate(rawDate),
        _timestamp: Number.isNaN(timestamp) ? 0 : timestamp,
        totalPrice: Number(order.totalPrice ?? order.itemsPrice ?? 0),
        orderItems: Array.isArray(order.orderItems) ? order.orderItems : [],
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
            setError(err.response?.data?.message || "Unable to load orders");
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
    <section className="space-y-8 pt-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-600">
            My Orders
          </p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">
            Order history
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-sm text-slate-500">Loading orders...</p>
        </div>
      ) : error && orders.length === 0 ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-lg font-semibold text-slate-950">
            No orders placed yet.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            Complete a purchase to see it here.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Shop now
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const orderId = String(order._id || order.id || "");
            const shortId = orderId.length > 6 ? orderId.slice(-6) : orderId;
            const totalAmt = Number(order.totalPrice ?? order.itemsPrice ?? 0);
            const itemsCount = Array.isArray(order.orderItems)
              ? order.orderItems.length
              : 0;
            const isPaid =
              Boolean(order.isPaid) ||
              String(order.status || "").toLowerCase().includes("paid") ||
              String(order.paymentResult?.status || "")
                .toLowerCase()
                .includes("paid");

            return (
              <div
                key={orderId}
                className="rounded-[2rem] bg-white p-6 shadow-soft"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-orange-600">
                      Order #{shortId}
                    </p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">
                      {order.status || "Confirmed"}
                    </p>
                  </div>
                  <div className="space-y-1 text-sm text-slate-500">
                    <p>Placed on {order.formattedDate || "Recent"}</p>
                    <p>Total: ₹{totalAmt.toLocaleString("en-IN")}</p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
                  <p>Paid: {isPaid ? "Yes" : "No"}</p>
                  <p>Items: {itemsCount}</p>
                  <Link
                    to={`/orders/${encodeURIComponent(orderId)}`}
                    state={{ order }}
                    className="rounded-full border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-900 transition hover:border-orange-300 hover:bg-orange-50"
                  >
                    View details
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