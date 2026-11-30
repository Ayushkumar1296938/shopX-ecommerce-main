import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth() || {};
  const location = useLocation();

  if (loading) {
    return (
      <div className="py-16 text-center text-sm font-semibold text-slate-600">
        Checking admin access...
      </div>
    );
  }

  const rawUser = user || getStoredUser();
  const activeUser = rawUser?.user || rawUser?.data?.user || rawUser;
  const roleValue = String(
    activeUser?.role || rawUser?.role || "",
  ).toLowerCase();

  const isAdmin = Boolean(
    activeUser &&
      (activeUser.isAdmin === true ||
        activeUser.isAdmin === "true" ||
        activeUser.isAdmin === 1 ||
        rawUser?.isAdmin === true ||
        rawUser?.isAdmin === "true" ||
        roleValue === "admin"),
  );

  if (!activeUser || !isAdmin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

export default AdminRoute;