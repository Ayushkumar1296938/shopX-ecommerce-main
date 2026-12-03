import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import API from "../api";

const CATEGORIES = ["Projectors", "Projector Screens"];

const GARVIKS_PRESET = {
  name: "GARVIKS Full HD Home & Office Projector + 100-Inch Screen Kit",
  title: "GARVIKS Full HD Home & Office Projector + 100-Inch Screen Kit",
  brand: "GARVIKS",
  category: "Projectors",
  price: "14999",
  oldPrice: "19999",
  countInStock: "10",
  variant: "Full HD / 4500 Lumens",
  image:
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
  description:
    "High-brightness Garviks projector built for home entertainment, offices, and classrooms with crisp contrast, HDMI/USB connectivity, and keystone adjustment.",
  badge: "Popular Choice",
  savingsText: "Save ₹5,000",
  specKey1: "brightness",
  specVal1: "4500 Lumens",
  specKey2: "resolution",
  specVal2: "Full HD 1080p Support",
  specKey3: "connectivity",
  specVal3: "HDMI, USB, AV, Screen Mirror",
};

const AddProduct = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    title: "",
    brand: "GARVIKS",
    category: "Projectors",
    price: "",
    oldPrice: "",
    countInStock: "10",
    variant: "Standard",
    image: "",
    description: "",
    badge: "",
    savingsText: "",
    specKey1: "screenSizeOrResolution",
    specVal1: "",
    specKey2: "brightnessOrGain",
    specVal2: "",
    specKey3: "aspectOrMount",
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

  const applyGarviksPreset = () => {
    setErrorMsg("");
    setSuccessMsg("");
    setFormData(GARVIKS_PRESET);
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
          ? `Save ₹${(numericOldPrice - numericPrice).toLocaleString("en-IN")}`
          : "");

      const payload = {
        name: formData.name.trim(),
        title: formData.title.trim() || formData.name.trim(),
        brand: formData.brand.trim() || "GARVIKS",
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

      await API.post("/products", payload);
      setSuccessMsg("Product published successfully!");

      setTimeout(() => {
        navigate("/admin");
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
    <section className="mx-auto my-8 max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-9">
      <div className="mb-4">
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Admin Dashboard</span>
        </Link>
      </div>

      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
            GARVIKS ADMIN CONTROLS
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Add New Product
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Publish projectors or projection screens directly to the Garviks
            catalog.
          </p>
        </div>

        <button
          type="button"
          onClick={applyGarviksPreset}
          className="self-start rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-bold text-blue-800 transition hover:bg-blue-100 sm:self-auto"
        >
          Fill Garviks Sample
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
              placeholder="e.g. GARVIKS 100-Inch Matte White Projection Screen"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              placeholder="GARVIKS"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              Size / Variant Summary
            </label>
            <input
              type="text"
              name="variant"
              value={formData.variant}
              onChange={handleChange}
              placeholder="e.g. 100 inch (16:9) or Full HD"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              placeholder="14999"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              placeholder="19999"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              placeholder="10"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              placeholder="Popular Choice"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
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
              placeholder="Save ₹5,000"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Technical Specs */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-bold text-slate-800">
            Technical Specifications (Shown on Product Details)
          </p>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              name="specKey1"
              value={formData.specKey1}
              onChange={handleChange}
              placeholder="Spec 1 Name (e.g. screenSize)"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
            <input
              type="text"
              name="specVal1"
              value={formData.specVal1}
              onChange={handleChange}
              placeholder="Spec 1 Value (e.g. 100 Inch / Full HD)"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
            <input
              type="text"
              name="specKey2"
              value={formData.specKey2}
              onChange={handleChange}
              placeholder="Spec 2 Name (e.g. brightness)"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
            <input
              type="text"
              name="specVal2"
              value={formData.specVal2}
              onChange={handleChange}
              placeholder="Spec 2 Value (e.g. 4500 Lumens)"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
            <input
              type="text"
              name="specKey3"
              value={formData.specKey3}
              onChange={handleChange}
              placeholder="Spec 3 Name (e.g. mountType)"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
            <input
              type="text"
              name="specVal3"
              value={formData.specVal3}
              onChange={handleChange}
              placeholder="Spec 3 Value (e.g. Wall / Tripod / HDMI)"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 outline-none focus:border-blue-500"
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
              className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
            />
            <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-100 px-4 py-2.5 text-center text-xs font-bold text-slate-800 transition hover:bg-slate-200">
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
            placeholder="Enter projector brightness/resolution or projection screen size, fabric gain, and mount details..."
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
          />
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
            {errorMsg}
          </p>
        )}

        {successMsg && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || uploading}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving Product..." : "Publish Product"}
        </button>
      </form>
    </section>
  );
};

export default AddProduct;
