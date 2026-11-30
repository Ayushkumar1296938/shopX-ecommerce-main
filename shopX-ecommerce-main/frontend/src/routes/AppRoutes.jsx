import { Component } from "react";
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
import TopBar from "../components/TopBar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Home from "../pages/Home";
import Shop from "../pages/Shop";
import ProductDetails from "../pages/ProductDetails";
import Cart from "../pages/Cart";
import Wishlist from "../pages/Wishlist";
import Login from "../pages/Login";
import Register from "../pages/Register";
import AdminLogin from "../pages/AdminLogin";
import Profile from "../pages/Profile";
import Orders from "../pages/Orders";
import OrderDetails from "../pages/OrderDetails";
import Checkout from "../pages/Checkout";
import OrderSuccess from "../pages/OrderSuccess";
import Categories from "../pages/Categories";
import Deals from "../pages/Deals";
import Pages from "../pages/Pages";
import Blog from "../pages/Blog";
import Contact from "../pages/Contact";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminRoute from "../components/AdminRoute";
import AddProduct from "../pages/AddProduct";

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage:
        error?.message || "Something went wrong while rendering this page.",
    };
  }

  componentDidCatch(error, info) {
    console.error("RouteErrorBoundary caught error:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto my-10 max-w-xl rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold tracking-widest text-red-600 uppercase">
            PAGE RENDER ERROR
          </p>
          <h2 className="mt-2 text-xl font-black text-slate-950">
            Unable to display this view
          </h2>
          {this.state.errorMessage && (
            <p className="mt-2 text-xs text-slate-600">
              {this.state.errorMessage}
            </p>
          )}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-full bg-slate-950 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
            >
              Try Again
            </button>
            <Link
              to="/"
              onClick={this.handleReset}
              className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
            >
              Go Home
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const Layout = () => (
  <div className="min-h-screen overflow-x-hidden bg-slate-50 text-slate-950">
    <TopBar />
    <Navbar />
    <main className="mx-auto w-full max-w-[1700px] px-4 pb-20 pt-4 sm:px-6 lg:px-8">
      <RouteErrorBoundary>
        <Outlet />
      </RouteErrorBoundary>
    </main>
    <Footer />
  </div>
);

const AppRoutes = () => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<Home />} />
      <Route path="shop" element={<Shop />} />
      <Route path="categories" element={<Categories />} />
      <Route path="deals" element={<Deals />} />
      <Route path="pages" element={<Pages />} />
      <Route path="blog" element={<Blog />} />
      <Route path="contact" element={<Contact />} />
      <Route path="product/:productId" element={<ProductDetails />} />
      <Route path="cart" element={<Cart />} />
      <Route path="wishlist" element={<Wishlist />} />
      <Route path="checkout" element={<Checkout />} />
      <Route path="order-success" element={<OrderSuccess />} />
      <Route
        path="profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />
      <Route
        path="orders/:orderId"
        element={
          <ProtectedRoute>
            <OrderDetails />
          </ProtectedRoute>
        }
      />
      <Route path="admin/login" element={<AdminLogin />} />
      <Route
        path="admin/add-product"
        element={
          <AdminRoute>
            <AddProduct />
          </AdminRoute>
        }
      />
      <Route path="login" element={<Login />} />
      <Route path="signup" element={<Register />} />
      <Route path="register" element={<Register />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;