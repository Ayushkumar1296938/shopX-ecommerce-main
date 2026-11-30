import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminLogin = () => {
  const { login, logout, loading, error } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  const redirectTo = location.state?.from?.pathname || "/admin/add-product";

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
          String(source.role || "").toLowerCase() === "admin"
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
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <p className="text-xs font-extrabold tracking-widest text-amber-700 uppercase">
          ADMIN PORTAL
        </p>
        <h1 className="mt-1 text-2xl font-black text-neutral-950">
          Admin Sign In
        </h1>

        {(authMsg || error) && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
            {authMsg || error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm outline-none focus:border-neutral-950"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-neutral-950 px-4 py-3 text-sm font-extrabold text-white transition hover:bg-neutral-800 disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign In to Admin"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;