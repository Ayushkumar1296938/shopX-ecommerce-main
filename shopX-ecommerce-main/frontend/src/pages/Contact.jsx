import { useState } from "react";
import { Mail, Phone, MapPin, User, Send, CheckCircle2 } from "lucide-react";
import API from "../api";

const GARVIKS_DETAILS = {
  brand: "GARVIKS",
  contactPerson: "Rahul Gupta",
  email: "garviks@gmail.com",
  phone: "89296 83949",
  address: "Bholanath Nagar, Shahdara, Delhi",
};

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    topic: "Projector Inquiry",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      await API.post("/orders", {
        customerName: formData.name.trim(),
        mobileNumber: formData.mobile.trim(),
        email: formData.email.trim(),
        selectedProduct: formData.topic,
        deliveryAddress: GARVIKS_DETAILS.address,
        additionalRequirements: formData.message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Could not send inquiry right now. Please call or email us directly.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto my-10 max-w-[1380px] space-y-8 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
            GARVIKS Contact
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            We’re Here to Help
          </h1>
        </div>
        <p className="max-w-xl text-xs leading-relaxed text-slate-600 sm:text-sm">
          Reach out for projectors, projection screens, sizing guidance, coupon
          queries, or order follow-ups.
        </p>
      </div>

      {/* CONTACT CARDS */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <User className="h-4 w-4" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-wider text-blue-600 uppercase">
            Contact Person
          </p>
          <h2 className="mt-1.5 text-lg font-extrabold text-slate-900">
            {GARVIKS_DETAILS.contactPerson}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {GARVIKS_DETAILS.brand} — Projectors &amp; Screens
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Mail className="h-4 w-4" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-wider text-blue-600 uppercase">
            Email Support
          </p>
          <a
            href={`mailto:${GARVIKS_DETAILS.email}`}
            className="mt-1.5 block break-all text-base font-extrabold text-slate-900 hover:text-blue-600"
          >
            {GARVIKS_DETAILS.email}
          </a>
          <p className="mt-1 text-xs text-slate-500">
            Direct response for quotes &amp; inquiries
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Phone className="h-4 w-4" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-wider text-blue-600 uppercase">
            Phone / WhatsApp
          </p>
          <a
            href={`tel:${GARVIKS_DETAILS.phone.replace(/\s+/g, "")}`}
            className="mt-1.5 block text-lg font-extrabold text-slate-900 hover:text-blue-600"
          >
            {GARVIKS_DETAILS.phone}
          </a>
          <p className="mt-1 text-xs text-slate-500">
            Call for model &amp; screen recommendations
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <MapPin className="h-4 w-4" />
          </div>
          <p className="mt-4 text-xs font-bold tracking-wider text-blue-600 uppercase">
            Location
          </p>
          <h2 className="mt-1.5 text-base font-extrabold text-slate-900">
            {GARVIKS_DETAILS.address}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Delhi NCR &amp; Pan-India dispatch support
          </p>
        </div>
      </div>

      {/* DIRECT INQUIRY FORM */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-wider text-blue-600 uppercase">
            Send a Message
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            Request Details or Place an Inquiry
          </h2>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Share what projector or projection screen you need and our team
            will get back to you promptly.
          </p>
        </div>

        {submitted ? (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-xs text-emerald-900 sm:text-sm">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-bold">
                Thank you for reaching out! Our executive will get back to you
                soon.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({
                    name: "",
                    mobile: "",
                    email: "",
                    topic: "Projector Inquiry",
                    message: "",
                  });
                }}
                className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Send Another Inquiry
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Your Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter your name"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.mobile}
                  onChange={(e) =>
                    setFormData({ ...formData, mobile: e.target.value })
                  }
                  placeholder="10-digit mobile number"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Inquiry Type
              </label>
              <select
                value={formData.topic}
                onChange={(e) =>
                  setFormData({ ...formData, topic: e.target.value })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500"
              >
                <option value="Projector Inquiry">Projector Inquiry</option>
                <option value="Projector Screen Inquiry">
                  Projector Screen Inquiry
                </option>
                <option value="Projector + Screen Combo">
                  Projector + Screen Combo
                </option>
                <option value="Coupon / Bulk Pricing">
                  Coupon / Bulk Pricing
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Message / Requirements *
              </label>
              <textarea
                rows="3"
                required
                value={formData.message}
                onChange={(e) =>
                  setFormData({ ...formData, message: e.target.value })
                }
                placeholder="Tell us your preferred screen size, room setup, or quantity..."
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
              />
            </div>

            {errorMsg && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:text-sm"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? "Sending..." : "Send Inquiry"}</span>
            </button>
          </form>
        )}
      </div>
    </section>
  );
};

export default Contact;
