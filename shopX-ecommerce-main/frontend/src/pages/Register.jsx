import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api";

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

      // If AuthContext.register expects (name, email, password) and handles API.post internally:
      if (typeof auth.register === "function") {
        await auth.register(cleanName, cleanEmail, password);
        navigate("/");
        return;
      }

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
        await auth.login(cleanEmail, password);
      } else if (typeof auth.setUser === "function") {
        auth.setUser(userData);
      }

      navigate("/");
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
    <section className="mx-auto max-w-2xl rounded-[2.5rem] bg-white p-8 shadow-soft sm:p-10">
      <div className="space-y-3 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-orange-600">
          Create account
        </p>
        <h1 className="text-4xl font-black text-slate-950">
          Register at ShopX
        </h1>
        <p className="mx-auto max-w-xl text-sm text-slate-500">
          Join now to save favorites, manage your cart, and checkout faster than
          ever.
        </p>
      </div>

      <form onSubmit={handleRegister} className="mt-10 grid gap-6">
        <label className="block text-sm font-semibold text-slate-700">
          Full name
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="mt-3 w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            required
          />
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          Email address
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            className="mt-3 w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            required
          />
        </label>

        <label className="block text-sm font-semibold text-slate-700">
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            className="mt-3 w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            required
          />
        </label>

        {errorMsg && (
          <p className="rounded-2xl bg-red-50 px-4 py-3 text-xs font-semibold text-red-600">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-[1.75rem] bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-semibold text-orange-600 hover:text-orange-500"
        >
          Sign in
        </Link>
      </p>
    </section>
  );
};

export default Register;