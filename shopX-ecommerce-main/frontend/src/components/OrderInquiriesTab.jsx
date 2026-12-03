
import { useMemo, useState } from "react";
import {
  Clock,
  Package,
  Phone,
  Mail,
  MapPin,
  Tag,
  Eye,
  X,
  CheckCircle2,
  FileText,
} from "lucide-react";

const formatCurrency = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "—";
  return `₹${num.toLocaleString("en-IN")}`;
};

const formatOrderDateTime = (inquiry) => {
  const rawDate =
    inquiry?.orderedAt ||
    inquiry?.createdAt ||
    inquiry?.submittedAt ||
    inquiry?.date;
  if (!rawDate) return { dateStr: "Date not recorded", timeStr: "" };

  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) {
    return { dateStr: String(rawDate), timeStr: "" };
  }

  return {
    dateStr: d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    timeStr: d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
  };
};

const extractItems = (inquiry) => {
  const sourceList =
    (Array.isArray(inquiry?.items) && inquiry.items.length > 0 && inquiry.items) ||
    (Array.isArray(inquiry?.orderItems) &&
      inquiry.orderItems.length > 0 &&
      inquiry.orderItems) ||
    [];

  if (sourceList.length > 0) {
    return sourceList.map((item, idx) => ({
      id: item.productId || item.product || item._id || `${idx}`,
      name:
        item.name ||
        item.title ||
        item.productName ||
        inquiry.selectedProduct ||
        "GARVIKS Product",
      category: item.category || inquiry.category || "Projectors & Screens",
      variant: item.variant || item.selectedVariant || "Standard",
      quantity: Number(item.quantity ?? item.qty ?? 1) || 1,
      unitPrice: Number(item.unitPrice ?? item.price ?? 0) || 0,
    }));
  }

  const qty =
    Number(inquiry?.totalQuantity ?? inquiry?.quantity ?? inquiry?.qty ?? 1) || 1;
  const price = Number(inquiry?.unitPrice ?? inquiry?.price ?? 0) || 0;

  return [
    {
      id: inquiry?._id || inquiry?.id || "item-1",
      name:
        inquiry?.selectedProduct ||
        inquiry?.productName ||
        inquiry?.product?.name ||
        "GARVIKS Inquiry Item",
      category: inquiry?.category || "Projectors & Screens",
      variant: inquiry?.variant || inquiry?.selectedVariant || "Standard",
      quantity: qty,
      unitPrice: price,
    },
  ];
};

const resolveAddress = (inquiry) => {
  if (inquiry?.deliveryAddress) return inquiry.deliveryAddress;
  if (inquiry?.address) return inquiry.address;
  if (inquiry?.shippingAddress && typeof inquiry.shippingAddress === "object") {
    const { address, city, state, postalCode, country } = inquiry.shippingAddress;
    const joined = [address, city, state, postalCode, country]
      .filter(Boolean)
      .join(", ");
    if (joined) return joined;
  }
  return "Not specified";
};

const STATUS_STYLES = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  pending: "bg-amber-50 text-amber-800 border-amber-200",
  contacted: "bg-indigo-50 text-indigo-700 border-indigo-200",
  quoted: "bg-purple-50 text-purple-700 border-purple-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  closed: "bg-slate-100 text-slate-700 border-slate-200",
};

const OrderInquiriesTab = ({ inquiries = [], onStatusChange }) => {
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [updatingId, setUpdatingId] = useState(null);

  const filteredInquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return inquiries.filter((inq) => {
      const st = String(inq?.status || "new").toLowerCase();
      if (statusFilter !== "ALL" && st !== statusFilter) return false;
      if (!q) return true;

      const listForSearch =
        Array.isArray(inq?.items) && inq.items.length > 0
          ? inq.items
          : Array.isArray(inq?.orderItems)
            ? inq.orderItems
            : [];

      const haystack = [
        inq?._id,
        inq?.customerName,
        inq?.name,
        inq?.shippingAddress?.fullName,
        inq?.mobileNumber,
        inq?.phone,
        inq?.shippingAddress?.phone,
        inq?.email,
        inq?.selectedProduct,
        inq?.productName,
        inq?.couponCode,
        resolveAddress(inq),
        ...listForSearch.map((i) => i.name || i.title),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [inquiries, searchQuery, statusFilter]);

  const handleSelectStatus = async (id, nextStatus) => {
    if (typeof onStatusChange !== "function") return;
    setUpdatingId(id);
    try {
      await onStatusChange(id, nextStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* HEADER + FILTERS */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">
            Customer Order Inquiries ({filteredInquiries.length})
          </h2>
          <p className="text-xs text-slate-500">
            View exact order time, total quantity, products, customer contact,
            and coupon details.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer, phone, product..."
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="new">New</option>
            <option value="pending">Pending</option>
            <option value="contacted">Contacted</option>
            <option value="quoted">Quoted</option>
            <option value="confirmed">Confirmed</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </div>

      {/* EMPTY STATE */}
      {filteredInquiries.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/60 px-6 py-14 text-center">
          <p className="text-sm font-bold text-slate-700">
            No order inquiries match the current filter.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            When a user submits an order inquiry, date/time, quantity, items,
            and contact details will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredInquiries.map((inq, index) => {
            const id = inq?._id || inq?.id || `inq-${index}`;
            const { dateStr, timeStr } = formatOrderDateTime(inq);
            const items = extractItems(inq);
            const totalQty =
              Number(inq?.totalQuantity ?? inq?.quantity) ||
              items.reduce((sum, item) => sum + item.quantity, 0);
            const estimatedTotal =
              Number(
                inq?.finalAmount ??
                  inq?.totalAmount ??
                  inq?.totalPrice ??
                  inq?.estimatedTotal ??
                  inq?.itemsPrice ??
                  0,
              ) ||
              items.reduce(
                (sum, item) => sum + item.quantity * item.unitPrice,
                0,
              );

            const statusKey = String(inq?.status || "new").toLowerCase();
            const badgeStyle =
              STATUS_STYLES[statusKey] ||
              "bg-slate-100 text-slate-700 border-slate-200";

            const customerName =
              inq?.customerName ||
              inq?.name ||
              inq?.shippingAddress?.fullName ||
              inq?.user?.name ||
              "Customer";
            const phone =
              inq?.mobileNumber ||
              inq?.phone ||
              inq?.mobile ||
              inq?.shippingAddress?.phone ||
              "N/A";
            const email = inq?.email || inq?.user?.email || "N/A";
            const address = resolveAddress(inq);

            return (
              <div
                key={id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:border-blue-200"
              >
                {/* TOP ROW: ORDER TIME + STATUS + ACTION */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="rounded-md bg-slate-900 px-2.5 py-1 font-mono font-bold text-white">
                      #{String(id).slice(-6).toUpperCase()}
                    </span>

                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                      <Clock className="h-3.5 w-3.5 text-blue-600" />
                      <span>
                        {dateStr}
                        {timeStr ? ` at ${timeStr}` : ""}
                      </span>
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${badgeStyle}`}
                    >
                      {statusKey}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {typeof onStatusChange === "function" && (
                      <select
                        value={statusKey}
                        disabled={updatingId === id}
                        onChange={(e) => handleSelectStatus(id, e.target.value)}
                        aria-label="Update inquiry status"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-blue-500 disabled:opacity-60"
                      >
                        <option value="new">New</option>
                        <option value="pending">Pending</option>
                        <option value="contacted">Contacted</option>
                        <option value="quoted">Quoted</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="closed">Closed</option>
                      </select>
                    )}

                    <button
                      type="button"
                      onClick={() => setSelectedInquiry(inq)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Full Details</span>
                    </button>
                  </div>
                </div>

                {/* MIDDLE GRID: ITEMS & QUANTITY + CUSTOMER INFO + PRICING */}
                <div className="mt-4 grid gap-4 lg:grid-cols-12">
                  {/* PRODUCTS & QUANTITIES */}
                  <div className="space-y-2 lg:col-span-6">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                        <Package className="h-3.5 w-3.5 text-blue-600" />
                        <span>Ordered Products ({totalQty} Qty)</span>
                      </span>
                    </div>

                    <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
                      {items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-slate-900">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {item.category}
                              {item.variant ? ` • ${item.variant}` : ""}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <span className="inline-block rounded-md bg-blue-100 px-2 py-0.5 font-bold text-blue-800">
                              Qty: {item.quantity}
                            </span>
                            {item.unitPrice > 0 && (
                              <p className="mt-0.5 font-semibold text-slate-700">
                                {formatCurrency(item.unitPrice)} each
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* CUSTOMER CONTACT & LOCATION */}
                  <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs lg:col-span-4">
                    <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                      Customer Details
                    </p>
                    <p className="text-sm font-extrabold text-slate-900">
                      {customerName}
                    </p>
                    <p className="flex items-center gap-1.5 font-semibold text-slate-700">
                      <Phone className="h-3.5 w-3.5 text-blue-600" />
                      <span>{phone}</span>
                    </p>
                    <p className="flex items-center gap-1.5 break-all text-slate-600">
                      <Mail className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{email}</span>
                    </p>
                    <p className="flex items-start gap-1.5 text-slate-600">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                      <span>{address}</span>
                    </p>
                  </div>

                  {/* TOTAL QUANTITY, COUPON & ESTIMATE */}
                  <div className="flex flex-col justify-between rounded-xl border border-slate-100 bg-slate-50/80 p-3 text-xs lg:col-span-2">
                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                        Summary
                      </p>
                      <p className="mt-1.5 font-bold text-slate-800">
                        Total Qty:{" "}
                        <span className="text-blue-600">{totalQty}</span>
                      </p>
                      <p className="mt-1 font-bold text-slate-800">
                        Amount:{" "}
                        <span className="text-slate-900">
                          {formatCurrency(estimatedTotal)}
                        </span>
                      </p>
                    </div>

                    {inq?.couponCode && (
                      <div className="mt-2 inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-bold text-emerald-800">
                        <Tag className="h-3 w-3" />
                        <span>{inq.couponCode}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* NOTES / REQUIREMENTS */}
                {(inq?.additionalRequirements || inq?.notes || inq?.message) && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50/70 px-3 py-2 text-xs text-slate-700">
                    <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                    <span>
                      <strong className="font-bold text-slate-900">
                        Requirement / Note:{" "}
                      </strong>
                      {inq.additionalRequirements || inq.notes || inq.message}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* FULL INQUIRY DETAIL MODAL */}
      {selectedInquiry && (() => {
        const { dateStr, timeStr } = formatOrderDateTime(selectedInquiry);
        const items = extractItems(selectedInquiry);
        const totalQty =
          Number(selectedInquiry?.totalQuantity ?? selectedInquiry?.quantity) ||
          items.reduce((sum, item) => sum + item.quantity, 0);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-2xs">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-xs font-bold tracking-wider text-blue-600 uppercase">
                    Order Inquiry Breakdown
                  </p>
                  <h3 className="mt-1 text-xl font-extrabold text-slate-900">
                    {selectedInquiry?.customerName ||
                      selectedInquiry?.name ||
                      selectedInquiry?.shippingAddress?.fullName ||
                      "Customer Inquiry"}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Submitted on {dateStr}
                    {timeStr ? ` at ${timeStr}` : ""}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                  aria-label="Close modal"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4 text-xs">
                <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                  <div>
                    <span className="font-bold text-slate-500">Mobile:</span>{" "}
                    <span className="font-semibold text-slate-900">
                      {selectedInquiry?.mobileNumber ||
                        selectedInquiry?.phone ||
                        selectedInquiry?.shippingAddress?.phone ||
                        "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Email:</span>{" "}
                    <span className="font-semibold text-slate-900">
                      {selectedInquiry?.email ||
                        selectedInquiry?.user?.email ||
                        "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">
                      Total Quantity:
                    </span>{" "}
                    <span className="font-bold text-blue-600">
                      {totalQty} units
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-500">Coupon:</span>{" "}
                    <span className="font-bold text-emerald-700">
                      {selectedInquiry?.couponCode || "None"}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="font-bold text-slate-500">
                      Delivery / Site Address:
                    </span>{" "}
                    <span className="font-semibold text-slate-900">
                      {resolveAddress(selectedInquiry)}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="mb-2 font-bold text-slate-700 uppercase">
                    Line Items
                  </p>
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-3"
                      >
                        <div>
                          <p className="font-bold text-slate-900">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.category} • Variant: {item.variant}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-slate-900">
                            Qty: {item.quantity}
                          </p>
                          {item.unitPrice > 0 && (
                            <p className="text-[11px] text-slate-600">
                              Subtotal:{" "}
                              {formatCurrency(item.quantity * item.unitPrice)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {(selectedInquiry?.additionalRequirements ||
                  selectedInquiry?.notes ||
                  selectedInquiry?.message) && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="font-bold text-slate-700">
                      Additional Requirements / Notes
                    </p>
                    <p className="mt-1 text-slate-700">
                      {selectedInquiry.additionalRequirements ||
                        selectedInquiry.notes ||
                        selectedInquiry.message}
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Done</span>
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default OrderInquiriesTab;
