import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";

const CATEGORIES = [
  "4K Projectors",
  "AV Receivers",
  "Soundbars",
  "Projectors",
  "Floor Rising Screens",
  "Drop Down Screens",
  "Fixed Frame Screens",
  "Cabinets",
  "Bundles",
  "Accessories",
];

const VIEWSONIC_PRESET = {
  name: "Viewsonic CPB701-4K - Home Cinema 3500 Lumens 4K Projector",
  title: "Viewsonic CPB701-4K - Home Cinema 3500 Lumens 4K Projector",
  brand: "ViewSonic",
  category: "4K Projectors",
  price: "128500",
  oldPrice: "199000",
  countInStock: "2",
  variant: "4K UHD / 3500 Lumens",
  badge: "Deal with GST Savings",
  savingsText: "Rs. 70,500.00 off",
  image:
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
  description:
    "3,500 ANSI lumens 4K UHD home cinema projector with HDR/HLG support, up to 240Hz refresh rate, 4.2ms low input lag, horizontal/vertical/4-corner keystone correction, and warping adjustment.",
  specKey1: "brightness",
  specVal1: "3500 ANSI Lumens",
  specKey2: "resolution",
  specVal2: "4K UHD (3840x2160)",
  specKey3: "refreshAndLag",
  specVal3: "Up to 240Hz / 4.2ms",
};

const AddProduct = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    title: "",
    brand: "",
    category: "4K Projectors",
    price: "",
    oldPrice: "",
    countInStock: "5",
    variant: "Standard",
    image: "",
    description: "",
    badge: "Deal with GST Savings",
    savingsText: "",
    specKey1: "",
    specVal1: "",
    specKey2: "",
    specVal2: "",
    specKey3: "",
    specVal3: "",
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const applyViewSonicPreset = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setFormData(VIEWSONIC_PRESET);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg("");
    setUploading(true);

    try {
      const uploadPayload = new FormData();
      uploadPayload.append("image", file);

      const { data } = await API.post("/products/upload", uploadPayload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const uploadedUrl =
        typeof data === "string"
          ? data
          : data?.image || data?.url || data?.filePath || "";

      if (uploadedUrl) {
        setFormData((prev) => ({ ...prev, image: uploadedUrl }));
      } else {
        setErrorMsg("Image uploaded, but no URL returned.");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Image upload failed.",
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name.trim() || !formData.price) {
      setErrorMsg("Product name and price are required.");
      return;
    }

    setSubmitting(true);

    try {
      const specs = {};
      if (formData.specKey1.trim() && formData.specVal1.trim()) {
        specs[formData.specKey1.trim()] = formData.specVal1.trim();
      }
      if (formData.specKey2.trim() && formData.specVal2.trim()) {
        specs[formData.specKey2.trim()] = formData.specVal2.trim();
      }
      if (formData.specKey3.trim() && formData.specVal3.trim()) {
        specs[formData.specKey3.trim()] = formData.specVal3.trim();
      }

      const numericPrice = Number(formData.price);
      const numericOldPrice = formData.oldPrice
        ? Number(formData.oldPrice)
        : undefined;
      const computedSavings =
        formData.savingsText.trim() ||
        (numericOldPrice && numericOldPrice > numericPrice
          ? `Rs. ${(numericOldPrice - numericPrice).toLocaleString("en-IN")}.00 off`
          : "");

      const payload = {
        name: formData.name.trim(),
        title: formData.title.trim() || formData.name.trim(),
        brand: formData.brand.trim() || "AV Shack",
        category: formData.category,
        price: numericPrice,
        oldPrice: numericOldPrice,
        countInStock: Number(formData.countInStock || 0),
        inStock: Number(formData.countInStock || 0) > 0,
        variant: formData.variant.trim(),
        image: formData.image.trim(),
        description: formData.description.trim(),
        badge: formData.badge.trim(),
        savingsText: computedSavings,
        specs,
      };

      const { data } = await API.post("/products", payload);
      setSuccessMsg("Product created successfully!");

      const createdId = data?._id || data?.id || data?.product?._id;
      setTimeout(() => {
        navigate(createdId ? `/product/${createdId}` : "/shop");
      }, 700);
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          "Failed to create product. Make sure you are logged in as Admin.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-extrabold tracking-[0.2em] text-amber-600 uppercase">
            ADMIN CONTROLS
          </p>
          <h1 className="mt-1 text-2xl font-black text-slate-950 sm:text-3xl">
            Add New Product
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Only admin accounts can publish new home cinema equipment to the
            store.
          </p>
        </div>

        <button
          type="button"
          onClick={applyViewSonicPreset}
          className="self-start rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-900 transition hover:bg-amber-100 sm:self-auto"
        >
          Fill ViewSonic CPB701-4K
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Viewsonic CPB701-4K - Home Cinema 3500 Lumens 4K Projector"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Brand
            </label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              placeholder="e.g. ViewSonic, BenQ, Epson, Denon"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Category *
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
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
              Default Variant / Spec Summary
            </label>
            <input
              type="text"
              name="variant"
              value={formData.variant}
              onChange={handleChange}
              placeholder="e.g. 4K UHD / 3500 Lumens"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Price (₹) *
            </label>
            <input
              type="number"
              name="price"
              min="1"
              value={formData.price}
              onChange={handleChange}
              placeholder="128500"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Compare-at / Old Price (₹)
            </label>
            <input
              type="number"
              name="oldPrice"
              min="0"
              value={formData.oldPrice}
              onChange={handleChange}
              placeholder="199000"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Stock Quantity *
            </label>
            <input
              type="number"
              name="countInStock"
              min="0"
              value={formData.countInStock}
              onChange={handleChange}
              placeholder="2"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Badge Label
            </label>
            <input
              type="text"
              name="badge"
              value={formData.badge}
              onChange={handleChange}
              placeholder="Deal with GST Savings"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Savings Text (Optional)
            </label>
            <input
              type="text"
              name="savingsText"
              value={formData.savingsText}
              onChange={handleChange}
              placeholder="Rs. 70,500.00 off"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
            />
          </div>
        </div>

        {/* Technical Specs */}
        <div className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
          <p className="text-xs font-bold text-slate-700">
            Technical Specifications (Shown on Product Details)
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              name="specKey1"
              value={formData.specKey1}
              onChange={handleChange}
              placeholder="Spec 1 Name (e.g. brightness)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-slate-950"
            />
            <input
              type="text"
              name="specVal1"
              value={formData.specVal1}
              onChange={handleChange}
              placeholder="Spec 1 Value (e.g. 3500 ANSI Lumens)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-slate-950"
            />
            <input
              type="text"
              name="specKey2"
              value={formData.specKey2}
              onChange={handleChange}
              placeholder="Spec 2 Name (e.g. resolution)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-slate-950"
            />
            <input
              type="text"
              name="specVal2"
              value={formData.specVal2}
              onChange={handleChange}
              placeholder="Spec 2 Value (e.g. 4K UHD 3840x2160)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-slate-950"
            />
            <input
              type="text"
              name="specKey3"
              value={formData.specKey3}
              onChange={handleChange}
              placeholder="Spec 3 Name (e.g. refreshAndLag)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-slate-950"
            />
            <input
              type="text"
              name="specVal3"
              value={formData.specVal3}
              onChange={handleChange}
              placeholder="Spec 3 Value (e.g. Up to 240Hz / 4.2ms)"
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs outline-none focus:border-slate-950"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700">
            Product Image URL or File Upload
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              placeholder="https://... or /uploads/..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
            />
            <label className="cursor-pointer rounded-xl border border-slate-300 bg-slate-100 px-4 py-3 text-center text-xs font-bold text-slate-800 transition hover:bg-slate-200">
              {uploading ? "Uploading..." : "Upload File"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Description
          </label>
          <textarea
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter technical specs, brightness, throw ratio, or receiver details..."
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-950 focus:bg-white"
          />
        </div>

        {errorMsg && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
            {errorMsg}
          </p>
        )}

        {successMsg && (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full rounded-xl bg-slate-950 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving Product..." : "Publish Product"}
        </button>
      </form>
    </section>
  );
};

export default AddProduct;