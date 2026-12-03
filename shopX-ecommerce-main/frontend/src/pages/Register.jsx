import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, User, Mail, Lock, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import API from "../api";

const isAdminAccount = (account) => {
  if (!account || typeof account !== "object") return false;
  return Boolean(
    account.isAdmin ||
      account.role === "admin" ||
      account.user?.isAdmin ||
      account.user?.role === "admin",
  );
};

const Register = () => {
  const navigate = useNavigate();
  const auth = useAuth() || {};

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {
      const cleanName = name.trim();
      const cleanEmail = email.trim();
      let resolvedUser = null;

      if (typeof auth.register === "function") {
        const regResult = await auth.register(cleanName, cleanEmail, password);
        resolvedUser =
          regResult?.user ||
          regResult ||
          auth.user ||
          JSON.parse(localStorage.getItem("user") || "null");
      } else {
        const response = await API.post("/auth/register", {
          name: cleanName,
          email: cleanEmail,
          password,
        });

        const payload = response.data?.data || response.data || {};
        const token = payload.token || response.data?.token;
        const userData = payload.user || payload;

        if (token) localStorage.setItem("token", token);
        if (userData) localStorage.setItem("user", JSON.stringify(userData));

        if (typeof auth.login === "function") {
          const loginResult = await auth.login(cleanEmail, password);
          resolvedUser =
            loginResult?.user ||
            loginResult ||
            auth.user ||
            userData;
        } else {
          if (typeof auth.setUser === "function") auth.setUser(userData);
          resolvedUser = userData;
        }
      }

      navigate(isAdminAccount(resolvedUser) ? "/admin" : "/shop");
    } catch (error) {
      const serverMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Registration failed. Please check your details.";
      setErrorMsg(serverMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto my-10 max-w-lg rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
      <div className="space-y-2 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <UserPlus className="h-5 w-5" />
        </div>

        <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
          GARVIKS Account
        </p>

        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Create Account
        </h1>

        <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
          Register to save projectors and projection screens and submit order
          inquiries faster.
        </p>
      </div>

      <form onSubmit={handleRegister} className="mt-7 space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700">
            Full Name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              required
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white"
              required
            />
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
        <span>
          Already registered?{" "}
          <Link to="/login" className="font-bold text-blue-600 hover:underline">
            User Login
          </Link>
        </span>

        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1 font-bold text-slate-700 hover:text-blue-600"
        >
          <Shield className="h-3.5 w-3.5 text-blue-600" />
          <span>Admin Login</span>
        </Link>
      </div>
    </section>
  );
};

export default Register;
