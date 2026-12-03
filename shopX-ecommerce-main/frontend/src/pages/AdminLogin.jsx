import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Shield, Lock, Mail, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const { login, logout, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const redirectTo = location.state?.from?.pathname || "/admin";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAuthMsg("");

    try {
      const data = await login(email.trim(), password);
      const source = data?.user || data?.data?.user || data || {};
      const hasAdmin = Boolean(
        source.isAdmin === true ||
          source.isAdmin === "true" ||
          source.isAdmin === 1 ||
          String(source.role || "").toLowerCase() === "admin",
      );

      if (!hasAdmin) {
        logout();
        setAuthMsg("This account does not have admin privileges.");
        return;
      }

      navigate(redirectTo, { replace: true });
    } catch (err) {
      setAuthMsg(err.response?.data?.message || "Admin login failed");
    }
  };

  return (
    <section className="mx-auto my-10 max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <Shield className="h-5 w-5" />
        </div>

        <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
          GARVIKS Admin Portal
        </p>

        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Admin Sign In
        </h1>

        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          Sign in to access the dashboard for projectors, projection screens,
          coupon codes, and customer inquiries.
        </p>
      </div>

      {(authMsg || error) && (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {authMsg || error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700">
            Admin Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email address"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          {loading ? "Signing in..." : "Sign In to Dashboard"}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <Link to="/" className="font-semibold hover:text-blue-600">
          ← Back to Home
        </Link>

        <Link
          to="/login"
          className="inline-flex items-center gap-1 font-bold text-blue-600 hover:underline"
        >
          <User className="h-3.5 w-3.5" />
          <span>User Login</span>
        </Link>
      </div>
    </section>
  );
};

export default AdminLogin;
